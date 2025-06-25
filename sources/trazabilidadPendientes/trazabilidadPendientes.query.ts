
import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

class Query {

    Error: Error;
    Glb: Global;
    knex: any = knex;

    constructor() {
        this.Error = new Error();
        this.Glb = new Global();
    }

    async listarPendientes(obj: any, transaccion = null) {

        console.log("OBJ DE LISTAR PENDIENTES °°°°°°°°°°°°°°°°°°°°°°°°°°°°°°°°°°", obj)
        let baseQuery = `
        select
        *
        from
        (
            SELECT
                DISTINCT HP.codigo_medicamento,
                w.tipo_producto_id,
                HF.fecha_formulacion as fecha_formula,
                HF.fecha_registro as fecha_form,
                (
                    select
                        descripcion
                    from
                        bodegas
                    where
                        l.empresa_id = empresa_id
                        and l.centro_utilidad = centro_utilidad
                        and l.bodega = bodega
                ) as bodegas,
                (
                    select
                        departamento
                    from
                        bodegas
                    where
                        l.empresa_id = empresa_id
                        and l.centro_utilidad = centro_utilidad
                        and l.bodega = bodega
                ) as departamento,
                (
                    select
                        sw_topes
                    from
                        centros_utilidad
                    where
                        l.empresa_id = empresa_id
                        and l.centro_utilidad = centro_utilidad
                ) as sw_topes,
                HF.NUMERO_FORMULA as formula_id,
                cast(HF.NUMERO_FORMULA as text) as formula_papel,
                HF.PACIENTE_ID as afiliado_id,
                HF.tipo_id_paciente,
                HF.evolucion_id,
                dest.franja_horaria_entrega as horario_entrega_farmacia,
                dest.dias_entrega as dias_entrega_farmacia,
                dest.direccion as direccion_farmacia,
                (
                    select
                        d.PRIMER_APELLIDO || ' ' || d.SEGUNDO_APELLIDO || ' ' || d.PRIMER_NOMBRE || ' ' || d.SEGUNDO_NOMBRE
                    from
                        PACIENTES as d
                    where
                        d.TIPO_ID_PACIENTE = HF.TIPO_ID_PACIENTE
                        AND d.PACIENTE_ID = HF.PACIENTE_ID
                ) AS paciente,
                HP.codigo_medicamento,
                fc_descripcion_producto_alterno_pendientes(HP.CODIGO_MEDICAMENTO) AS producto,
                case
                    when HP.sw_estado = '0' THEN HP.cantidad
                    ELSE(
                        CASE
                            WHEN HP.sw_estado = '1' THEN (
                                select
                                    cantidad
                                from
                                    bodegas_documentos_d
                                where
                                    numeracion = e.numeracion
                                    and bodegas_doc_id = e.bodegas_doc_id
                                    and codigo_formulado = HP.CODIGO_MEDICAMENTO
                                limit
                                    1
                            )
                            ELSE HP.cantidad
                        END
                    )
                END AS cantidad,
                h.plan_descripcion as plan,
                '' as observacion,
                case
                    when HP.sw_estado = '0' then 'PENDIENTE'
                    ELSE(
                        CASE
                            WHEN HP.sw_estado = '1' THEN 'ENTREGADO'
                            ELSE (case when HP.sw_estado = '3' then 'CONFRONTADO FORMULA'
                                ELSE (CASE WHEN HP.sw_estado = '4' then  'ERROR AL FORMULAR' ELSE 'NO RECLAMA' END) END)
                        END
                    )
                END AS sw_estado,
                cast(e.fecha_registro as text) AS fecha_despacho,
                (
                    select
                        nombre
                    from
                        system_usuarios
                    where
                        usuario_id = HP.usuario_id
                ) as usuario,
                to_char(HP.fecha_registro, 'YYYY-MM-DD HH24:MI:SS') as fecha_pendiente,
                to_char(e.fecha_registro, 'YYYY-MM-DD HH24:MI:SS') as fecha_entrega,
                case
                    when w.sw_pos = '0' then 'POS'
                    else 'NO POS'
                end as pos,
                case
                    when HP.sw_domicilio = true then 'DOMICILIO'
                    else 'FARMACIA'
                end as entrega,
                w.codigo_cum,
                w.producto_id,
                pr.descripcion  as presentacion,
                cana.descripcion  as cod_anatofarmacologico,
                tdp.id as id_tramite_pendiente,
                tdp.pedido_duana,
                vopmc.id_orden_pedido_final as pedido_multiple,
			    tdp.pedido_farmacia,
			    tdp.orden_compra,
			    tdp.en_farmacia,
			    tdp.empresa_id_traslado,
			    tdp.prefijo_traslado,
			    tdp.numero_traslado,
			    tdp.pdf_agotado,
                tdp.empresa_id_traslado || tdp.prefijo_traslado || tdp.numero_traslado as traslado_id,
			    vop.estado AS estado_pedido_duana,
			    spbp.estado AS estado_pedido_farmacia,
			    cop.estado as estado_orden_compra,
			    ibmtf.sw_estado as estado_traslado,
                HP.hc_pendiente_dispensacion_id AS id_pendiente,
                TRUE AS from_hc_pendiente,
                ibmdf.estado as estado_separacion,
                to_char(fp.fecha_registro, 'YYYY-MM-DD HH24:MI:SS') as fecha_registro2,
                df.dias_entrega,
                df.franja_horaria_entrega,
                df.direccion_domicilio,
                df.id as id_domicilio,
                pcte.residencia_telefono as telefono_domicilio,
                byvc.barrio as barrio_domicilio,
                CASE
				    WHEN HP.sw_domicilio = false THEN dest.lat_long
				    ELSE byvc."lat/long"
				END AS latitud_longitud,
                ne.novedad_entrega,
                CASE
			        WHEN EXISTS (
			            SELECT 1
			            FROM novedades_entrega ne
			            WHERE ne.codigo_medicamento = HP.codigo_medicamento
			              AND ne.formula_id = HF.NUMERO_FORMULA
			        ) THEN true
			        ELSE false
			    END AS tiene_novedad_entrega,
                fp.id as id_firma_paciente,
                CASE
                    WHEN vop.estado = '3' OR spbp.estado = '3' THEN
                        'EN DESPACHO'
                    WHEN dest.id_estado_sms = 4 AND fp.id IS NULL THEN
                        CASE
                            WHEN HP.sw_domicilio THEN 'PDT ENTREGA DOMICILIO'
                            ELSE 'PDT RECOGER EN FCIA'
                        END
                    ELSE (
                        SELECT descripcion
                        FROM estados_sms
                        WHERE id = dest.id_estado_sms
                    )
                END AS estado_sms
            FROM
                HC_PENDIENTES_POR_DISPENSAR AS HP
                INNER JOIN HC_FORMULACION_ANTECEDENTES AS HF ON (
                    HF.EVOLUCION_ID = HP.EVOLUCION_ID
                    and HP.CODIGO_MEDICAMENTO = HF.CODIGO_MEDICAMENTO
                )
                left join dispensacion_estados as dest on HF.evolucion_id = dest.evolucion_id
                INNER JOIN hc_formulacion_despachos_medicamentos_pendientes k ON HF.evolucion_id = k.evolucion_id
                AND CASE
                    WHEN '${obj.centroUtilidad}' != '' then k.BODEGAS_DOC_ID = (
                        SELECT
                            t.bodegas_doc_id
                        FROM
                            bodegas_doc_numeraciones AS t
                        WHERE
                            t.empresa_id = '${obj.empresa}'
                            AND (CASE WHEN '${obj.centroUtilidad}' = '' THEN true ELSE t.centro_utilidad = '${obj.centroUtilidad}' END)
                            AND (CASE WHEN '${obj.bodega}' = '' THEN true ELSE t.bodega = '${obj.bodega}' END)
                    )
                    ELSE TRUE
                END
                INNER JOIN bodegas_doc_numeraciones l ON l.bodegas_doc_id = HP.bodegas_doc_id
                INNER JOIN eps_afiliados_datos d ON HF.paciente_id = d.afiliado_id
                AND HF.tipo_id_paciente = d.afiliado_tipo_id
                inner JOIN inventarios_productos w on w.codigo_producto = HP.codigo_medicamento
                LEFT JOIN inv_med_cod_anatofarmacologico cana ON cana.cod_anatomofarmacologico = w.cod_anatofarmacologico
                LEFT JOIN inv_presentacioncomercial pr ON pr.presentacioncomercial_id = w.presentacioncomercial_id
                left JOIN eps_afiliados f ON f.afiliado_tipo_id = d.afiliado_tipo_id
                AND f.afiliado_id = d.afiliado_id
                AND eps_afiliacion_id =(
                    select
                        epa.eps_afiliacion_id
                    FROM
                        eps_afiliados epa
                    WHERE
                        epa.afiliado_id = HF.paciente_id
                        AND epa.afiliado_tipo_id = HF.tipo_id_paciente
                        and eps_punto_atencion_id != ''
                    order by
                        1 desc
                    limit
                        1
                )
                left JOIN planes_rangos g ON g.plan_id = f.plan_atencion
                AND g.tipo_afiliado_id = f.tipo_afiliado_atencion
                AND g.rango = f.rango_afiliado_atencion
                left JOIN planes h ON h.plan_id = g.plan_id
                INNER join bodegas_documentos e on e.bodegas_doc_id = HP.bodegas_doc_id
                and e.numeracion = HP.numeracion
                LEFT JOIN tramites_dispensacion_pendientes tdp ON HP.codigo_medicamento = tdp.codigo_medicamento
			    AND HF.NUMERO_FORMULA = tdp.formula_id
                LEFT JOIN (
                    SELECT
                        vop.pedido_cliente_id,
                        vop.estado,
                        vop.venta_orden_pedido_estado_id
                    FROM
                        ventas_ordenes_pedidos_estado vop

                    INNER JOIN (
                        SELECT
                            pedido_cliente_id,
                            MAX(venta_orden_pedido_estado_id) AS max_id
                        FROM
                            ventas_ordenes_pedidos_estado
                        GROUP BY
                            pedido_cliente_id
                    ) latest ON vop.pedido_cliente_id = latest.pedido_cliente_id
                            AND vop.venta_orden_pedido_estado_id = latest.max_id
                ) vop ON tdp.pedido_duana = vop.pedido_cliente_id
			    LEFT JOIN (
                    SELECT
                        spbp.solicitud_prod_a_bod_ppal_id,
                        spbp.estado,
                        spbp.solicitud_prod_a_bod_ppal_est_id
                    FROM
                        solicitud_productos_a_bodega_principal_estado spbp
                    INNER JOIN (
                        SELECT
                            solicitud_prod_a_bod_ppal_id,
                            MAX(solicitud_prod_a_bod_ppal_est_id) AS max_id
                        FROM
                            solicitud_productos_a_bodega_principal_estado
                        GROUP BY
                            solicitud_prod_a_bod_ppal_id
                    ) latest ON spbp.solicitud_prod_a_bod_ppal_id = latest.solicitud_prod_a_bod_ppal_id
                            AND spbp.solicitud_prod_a_bod_ppal_est_id = latest.max_id
                ) spbp ON tdp.pedido_farmacia = spbp.solicitud_prod_a_bod_ppal_id
			    LEFT JOIN compras_ordenes_pedidos cop ON tdp.orden_compra = cop.orden_pedido_id
			    LEFT JOIN inv_bodegas_movimiento_traslados_farmacia ibmtf ON tdp.numero_traslado = ibmtf.numero
                AND tdp.empresa_id_traslado = ibmtf.empresa_id
			    AND tdp.prefijo_traslado = ibmtf.prefijo
                LEFT JOIN pacientes pcte ON HF.PACIENTE_ID = pcte.paciente_id and HF.tipo_id_paciente = pcte.tipo_id_paciente
                LEFT JOIN inv_bodegas_movimiento_tmp_despachos_farmacias AS ibmdf ON spbp.solicitud_prod_a_bod_ppal_id = ibmdf.solicitud_prod_a_bod_ppal_id
                --LEFT JOIN novedades_entrega AS ne ON HP.codigo_medicamento = ne.codigo_medicamento AND HF.NUMERO_FORMULA = ne.formula_id
                LEFT JOIN (
				    SELECT DISTINCT ON (codigo_medicamento, formula_id)
				        codigo_medicamento,
				        formula_id,
				        novedad_entrega,
                        fecha_registro
				    FROM novedades_entrega
				    ORDER BY codigo_medicamento, formula_id, fecha_registro DESC -- Trae la más reciente
				) ne ON ne.codigo_medicamento = HP.codigo_medicamento
				    AND ne.formula_id = HF.NUMERO_FORMULA
                left join firma_paciente fp on
                    HF.evolucion_id = fp.evolucion_id
                    and HF.tipo_id_paciente = fp.tipo_id_paciente
                    and HF.paciente_id = fp.paciente_id
                    and fp.bodegas_doc_id = HP.bodegas_doc_id
                    and fp.numeracion = HP.numeracion
                left join domicilios_formula df on tdp.detalles_domicilio = df.id
                left join ventas_ordenes_pedido_multiple_clientes vopmc on tdp.pedido_duana = vopmc.id_orden_pedido_destino
                left join barrios_y_veredas_cali byvc on  df.id_barrio_domicilio = byvc.id
            WHERE
                CAST(HP.fecha_registro AS DATE) BETWEEN
                    COALESCE(NULLIF('${obj.fechaInicial}', '')::DATE, DATE '1900-01-01')
                    AND COALESCE(NULLIF('${obj.fechaFinal}', '')::DATE, DATE '2999-12-31')
                AND CAST(e.fecha_registro AS DATE) BETWEEN
                    COALESCE(NULLIF('${obj.fechaInicial}', '')::DATE, DATE '1900-01-01')
                    AND COALESCE(NULLIF('${obj.fechaFinal}', '')::DATE, DATE '2999-12-31')
                AND (
                    CASE
                        WHEN '${obj.estadoFormula}' = '1' THEN HP.sw_estado = '1' AND fp.id IS NOT NULL
                        WHEN '${obj.estadoFormula}' = '0' THEN (HP.sw_estado = '0' OR HP.sw_estado = '1') AND fp.id IS NULL
                        WHEN '${obj.estadoFormula}' = '2' THEN HP.sw_estado = '1'
                        ELSE TRUE
                    END
                )
                and (
                    select
                        sw_topes
                    from
                        centros_utilidad
                    where
                        l.empresa_id = empresa_id
                        and l.centro_utilidad = centro_utilidad
                ) = '1'
            union
            select
                distinct b.codigo_medicamento,
                w.tipo_producto_id,
                c.fecha_formulacion as fecha_formula,
                c.fecha_registro as fecha_form,
                (
                    select
                        descripcion
                    from
                        bodegas
                    where
                        a.empresa_id = empresa_id
                        and a.centro_utilidad = centro_utilidad
                        and a.bodega = bodega
                ) as bodegas,
                (
                    select
                        departamento
                    from
                        bodegas
                    where
                        a.empresa_id = empresa_id
                        and a.centro_utilidad = centro_utilidad
                        and a.bodega = bodega
                ) as departamento,
                 (
                    select
                        sw_topes
                    from
                        centros_utilidad
                    where
                        a.empresa_id = empresa_id
                        and a.centro_utilidad = centro_utilidad
                ) as sw_topes,
                c.NUMERO_FORMULA as formula_id,
                cast(c.NUMERO_FORMULA as text) as formula_papel,
                a.PACIENTE_ID as afiliado_id,
                a.tipo_id_paciente,
               	a.evolucion_id,
                a.franja_horaria_entrega as horario_entrega_farmacia,
                a.dias_entrega as dias_entrega_farmacia,
                a.direccion as direccion_farmacia,
                (
                    select
                        d.PRIMER_APELLIDO || ' ' || d.SEGUNDO_APELLIDO || ' ' || d.PRIMER_NOMBRE || ' ' || d.SEGUNDO_NOMBRE
                    from
                        PACIENTES as d
                    where
                        d.TIPO_ID_PACIENTE = a.TIPO_ID_PACIENTE
                        AND d.PACIENTE_ID = a.PACIENTE_ID
                ) AS paciente,
                b.codigo_medicamento,
                fc_descripcion_producto_alterno_pendientes(b.CODIGO_MEDICAMENTO) AS producto,
                b.cantidad,
                h.plan_descripcion as plan,
                '' as observacion,
                case
                    when b.sw_estado = '0' then 'PENDIENTE'
                    ELSE(
                        CASE
                            WHEN b.sw_estado = '1' THEN 'ENTREGADO'
                            ELSE( case when b.sw_estado = '3' then 'CONFRONTADO FORMULA' ELSE (case when b.sw_estado = '4' then 'ERROR AL FORMULAR' else 'NO RECLAMA' end) end)
                        END
                    )
                END AS sw_estado,
                '' AS fecha_despacho,
                (
                    select
                        nombre
                    from
                        system_usuarios
                    where
                        usuario_id = b.usuario_id
                ) as usuario,
                to_char(b.fecha_registro, 'YYYY-MM-DD HH24:MI:SS') as fecha_pendiente,
                '' as fecha_entrega,
                case
                    when w.sw_pos = '0' then 'POS'
                    else 'NO POS'
                end as pos,
                case
                    when b.sw_domicilio = true then 'DOMICILIO'
                    else 'FARMACIA'
                end as entrega,
                w.codigo_cum,
                w.producto_id,
                pr.descripcion  as presentacion,
                cana.descripcion  as cod_anatofarmacologico,
                tdp.id as id_tramite_pendiente,
                tdp.pedido_duana,
                vopmc.id_orden_pedido_final as pedido_multiple,
			    tdp.pedido_farmacia,
			    tdp.orden_compra,
			    tdp.en_farmacia,
			    tdp.empresa_id_traslado,
			    tdp.prefijo_traslado,
			    tdp.numero_traslado,
			    tdp.pdf_agotado,
                tdp.empresa_id_traslado || tdp.prefijo_traslado || tdp.numero_traslado as traslado_id,
			    vop.estado AS estado_pedido_duana,
			    spbp.estado AS estado_pedido_farmacia,
			    cop.estado as estado_orden_compra,
			    ibmtf.sw_estado as estado_traslado,
                b.hc_pendiente_dispensacion_id AS id_pendiente,
                TRUE AS from_hc_pendiente,
                ibmdf.estado as estado_separacion,
                to_char(fp.fecha_registro, 'YYYY-MM-DD HH24:MI:SS') as fecha_registro2,
                df.dias_entrega,
                df.franja_horaria_entrega,
                df.direccion_domicilio,
                df.id as id_domicilio,
                pcte.residencia_telefono as telefono_domicilio,
                byvc.barrio as barrio_domicilio,
                CASE
				    WHEN b.sw_domicilio = false THEN a.lat_long
				    ELSE byvc."lat/long"
				END AS latitud_longitud,
                ne.novedad_entrega,
                CASE
			        WHEN EXISTS (
			            SELECT 1
			            FROM novedades_entrega ne
			            WHERE ne.codigo_medicamento = b.codigo_medicamento
			              AND ne.formula_id = c.NUMERO_FORMULA
			        ) THEN true
			        ELSE false
			    END AS tiene_novedad_entrega,
                fp.id as id_firma_paciente,
                CASE
                    WHEN vop.estado = '3' OR spbp.estado = '3' THEN
                        'EN DESPACHO'
                    WHEN a.id_estado_sms = 4 AND fp.id IS NULL THEN
                        CASE
                            WHEN b.sw_domicilio THEN 'PDT ENTREGA DOMICILIO'
                            ELSE 'PDT RECOGER EN FCIA'
                        END
                    ELSE (
                        SELECT descripcion
                        FROM estados_sms
                        WHERE id = a.id_estado_sms
                    )
                END AS estado_sms
            from
                dispensacion_estados as a
                inner join HC_PENDIENTES_POR_DISPENSAR as b on (
                    a.evolucion_id = b.evolucion_id
                    and b.sw_estado not in ('2')
                    and b.bodegas_doc_id is null --and todo_pendiente =1
                )
                inner join HC_FORMULACION_ANTECEDENTES as c on (c.evolucion_id = b.evolucion_id and c.codigo_medicamento = b.codigo_medicamento)
                inner join eps_afiliados_datos e ON c.paciente_id = e.afiliado_id
                AND c.tipo_id_paciente = e.afiliado_tipo_id
                inner JOIN inventarios_productos w on w.codigo_producto = b.codigo_medicamento
                LEFT JOIN inv_med_cod_anatofarmacologico cana ON cana.cod_anatomofarmacologico = w.cod_anatofarmacologico
                LEFT JOIN inv_presentacioncomercial pr ON pr.presentacioncomercial_id = w.presentacioncomercial_id
                left JOIN eps_afiliados f ON f.afiliado_tipo_id = e.afiliado_tipo_id
                AND f.afiliado_id = e.afiliado_id
                AND eps_afiliacion_id =(
                    select
                        epa.eps_afiliacion_id
                    FROM
                        eps_afiliados epa
                    WHERE
                        epa.afiliado_id = c.paciente_id
                        AND epa.afiliado_tipo_id = c.tipo_id_paciente
                        and eps_punto_atencion_id != ''
                    order by
                        1 desc
                    limit
                        1
                )
                left JOIN planes_rangos g ON g.plan_id = f.plan_atencion
                AND g.tipo_afiliado_id = f.tipo_afiliado_atencion
                AND g.rango = f.rango_afiliado_atencion
                left JOIN planes h ON h.plan_id = g.plan_id
                LEFT JOIN tramites_dispensacion_pendientes tdp ON b.codigo_medicamento = tdp.codigo_medicamento
			    AND c.NUMERO_FORMULA = tdp.formula_id
                LEFT JOIN (
                    SELECT
                        vop.pedido_cliente_id,
                        vop.estado,
                        vop.venta_orden_pedido_estado_id
                    FROM
                        ventas_ordenes_pedidos_estado vop
                    INNER JOIN (
                        SELECT
                            pedido_cliente_id,
                            MAX(venta_orden_pedido_estado_id) AS max_id
                        FROM
                            ventas_ordenes_pedidos_estado
                        GROUP BY
                            pedido_cliente_id
                    ) latest ON vop.pedido_cliente_id = latest.pedido_cliente_id
                            AND vop.venta_orden_pedido_estado_id = latest.max_id
                ) vop ON tdp.pedido_duana = vop.pedido_cliente_id
			    LEFT JOIN (
                    SELECT
                        spbp.solicitud_prod_a_bod_ppal_id,
                        spbp.estado,
                        spbp.solicitud_prod_a_bod_ppal_est_id
                    FROM
                        solicitud_productos_a_bodega_principal_estado spbp
                    INNER JOIN (
                        SELECT
                            solicitud_prod_a_bod_ppal_id,
                            MAX(solicitud_prod_a_bod_ppal_est_id) AS max_id
                        FROM
                            solicitud_productos_a_bodega_principal_estado
                        GROUP BY
                            solicitud_prod_a_bod_ppal_id
                    ) latest ON spbp.solicitud_prod_a_bod_ppal_id = latest.solicitud_prod_a_bod_ppal_id
                            AND spbp.solicitud_prod_a_bod_ppal_est_id = latest.max_id
                ) spbp ON tdp.pedido_farmacia = spbp.solicitud_prod_a_bod_ppal_id
                LEFT JOIN compras_ordenes_pedidos cop ON tdp.orden_compra = cop.orden_pedido_id
			    LEFT JOIN inv_bodegas_movimiento_traslados_farmacia ibmtf ON tdp.numero_traslado = ibmtf.numero
                AND tdp.empresa_id_traslado = ibmtf.empresa_id
			    AND tdp.prefijo_traslado = ibmtf.prefijo
                LEFT JOIN pacientes pcte ON a.PACIENTE_ID = pcte.paciente_id and a.tipo_id_paciente = pcte.tipo_id_paciente
                LEFT JOIN inv_bodegas_movimiento_tmp_despachos_farmacias AS ibmdf ON spbp.solicitud_prod_a_bod_ppal_id = ibmdf.solicitud_prod_a_bod_ppal_id
                --LEFT JOIN novedades_entrega AS ne ON b.codigo_medicamento = ne.codigo_medicamento AND c.NUMERO_FORMULA = ne.formula_id
                LEFT JOIN (
				    SELECT DISTINCT ON (codigo_medicamento, formula_id)
				        codigo_medicamento,
				        formula_id,
				        novedad_entrega,
                        fecha_registro
				    FROM novedades_entrega
				    ORDER BY codigo_medicamento, formula_id, fecha_registro DESC -- Trae la más reciente
				) ne ON ne.codigo_medicamento = b.codigo_medicamento
				    AND ne.formula_id = c.NUMERO_FORMULA
                left join firma_paciente fp on
                    a.evolucion_id = fp.evolucion_id
                    and a.tipo_id_paciente = fp.tipo_id_paciente
                    and a.paciente_id = fp.paciente_id
                    and fp.bodegas_doc_id = b.bodegas_doc_id
                    and fp.numeracion = b.numeracion
                left join domicilios_formula df on tdp.detalles_domicilio = df.id
                left join ventas_ordenes_pedido_multiple_clientes vopmc on tdp.pedido_duana = vopmc.id_orden_pedido_destino
                left join barrios_y_veredas_cali byvc on  df.id_barrio_domicilio = byvc.id
            where
                CAST(b.fecha_registro AS DATE) BETWEEN
                    COALESCE(NULLIF('${obj.fechaInicial}', '')::DATE, DATE '1900-01-01')
                    AND COALESCE(NULLIF('${obj.fechaFinal}', '')::DATE, DATE '2999-12-31')
                AND CASE
                    WHEN '${obj.empresa}' IS NOT NULL THEN a.empresa_id = '${obj.empresa}'
                    ELSE TRUE
                END
                AND (CASE WHEN '${obj.centroUtilidad}' = '' THEN true ELSE a.centro_utilidad = '${obj.centroUtilidad}' END)
				AND (CASE WHEN '${obj.bodega}' = '' THEN true ELSE a.bodega = '${obj.bodega}' END)
                and case
                    when '${obj.estadoFormula}' = '1' then b.sw_estado = '1' AND fp.id IS NOT NULL
                    else (
                        case
                            when '${obj.estadoFormula}' = '0' THEN (b.sw_estado = '0' OR b.sw_estado = '1') AND fp.id IS NULL
                            else (
                                case
                                    when '${obj.estadoFormula}' = '2' then b.sw_estado = '1'
                                    else true
                                end
                            )
                        end
                    )
                end
                and (
                    select
                        sw_topes
                    from
                        centros_utilidad
                    where
                        a.empresa_id = empresa_id
                        and a.centro_utilidad = centro_utilidad
                ) = '1'
            union
            select
                c.codigo_medicamento,
                w.tipo_producto_id,
                a.fecha_formula,
                a.fecha_registro as fecha_form,
                (
                    select
                        descripcion
                    from
                        bodegas
                    where
                        a.empresa_id = empresa_id
                        and a.centro_utilidad = centro_utilidad
                        and a.bodega = bodega
                ) as bodegas,
                (
                    select
                        departamento
                    from
                        bodegas
                    where
                        a.empresa_id = empresa_id
                        and a.centro_utilidad = centro_utilidad
                        and a.bodega = bodega
                ) as departamento,
                (
                    select
                        sw_topes
                    from
                        centros_utilidad
                    where
                        a.empresa_id = empresa_id
                        and a.centro_utilidad = centro_utilidad
                ) as sw_topes,
                a.formula_id,
                CAST (a.formula_papel AS text) as formula_papel,
                ead.paciente_id as afiliado_id,
	            ead.tipo_id_paciente,
                NULL AS evolucion_id,
                a.franja_horaria_entrega as horario_entrega_farmacia,
                a.dias_entrega as dias_entrega_farmacia,
                a.direccion as direccion_farmacia,
                ead.primer_apellido || ' ' || ead.segundo_apellido || ' ' || ead.primer_nombre || ' ' || ead.segundo_nombre as paciente,
                c.codigo_medicamento,
                fc_descripcion_producto_alterno_pendientes(c.codigo_medicamento) as producto,
                c.cantidad,
                p.plan_descripcion as plan,
                a.observacion,
                case
                    when c.sw_estado = '0' then 'PENDIENTE'
                    ELSE(
                        CASE
                            WHEN c.sw_estado = '1' THEN 'ENTREGADO'
                            ELSE 'NO RECLAMA'
                        END
                    )
                END AS sw_estado,
                cast(bdd.fecha_registro as text) as fecha_despacho,
                (
                    select
                        nombre
                    from
                        system_usuarios
                    where
                        usuario_id = c.usuario_id
                ) as usuario,
                to_char(c.fecha_registro, 'YYYY-MM-DD HH24:MI:SS') as fecha_pendiente,
                to_char(bdd.fecha_registro, 'YYYY-MM-DD HH24:MI:SS') as fecha_entrega,
                case
                    when w.sw_pos = '0' then 'POS'
                    else 'NO POS'
                end as pos,
                case
                    when c.sw_domicilio = true then 'DOMICILIO'
                    else 'FARMACIA'
                end as entrega,
                w.codigo_cum,
                w.producto_id,
                pr.descripcion  as presentacion,
                cana.descripcion  as cod_anatofarmacologico,
                tdp.id as id_tramite_pendiente,
                tdp.pedido_duana,
                vopmc.id_orden_pedido_final as pedido_multiple,
			    tdp.pedido_farmacia,
			    tdp.orden_compra,
			    tdp.en_farmacia,
			    tdp.empresa_id_traslado,
			    tdp.prefijo_traslado,
			    tdp.numero_traslado,
			    tdp.pdf_agotado,
                tdp.empresa_id_traslado || tdp.prefijo_traslado || tdp.numero_traslado as traslado_id,
			    vop.estado AS estado_pedido_duana,
			    spbp.estado AS estado_pedido_farmacia,
			    cop.estado as estado_orden_compra,
			    ibmtf.sw_estado as estado_traslado,
                c.esm_pendiente_dispensacion_id AS id_pendiente,
                FALSE AS from_hc_pendiente,
                ibmdf.estado as estado_separacion,
                to_char(fp.fecha_registro, 'YYYY-MM-DD HH24:MI:SS') as fecha_registro2,
                df.dias_entrega,
                df.franja_horaria_entrega,
                df.direccion_domicilio,
                df.id as id_domicilio,
                ead.residencia_telefono as telefono_domicilio,
                byvc.barrio as barrio_domicilio,
                CASE
				    WHEN c.sw_domicilio = false THEN a.lat_long
				    ELSE byvc."lat/long"
				END AS latitud_longitud,
                ne.novedad_entrega,
                CASE
			        WHEN EXISTS (
			            SELECT 1
			            FROM novedades_entrega ne
			            WHERE ne.codigo_medicamento = c.codigo_medicamento
			              AND ne.formula_id = a.formula_id
			        ) THEN true
			        ELSE false
			    END AS tiene_novedad_entrega,
                fp.id as id_firma_paciente,
                CASE
                    WHEN vop.estado = '3' OR spbp.estado = '3' THEN
                        'EN DESPACHO'
                    WHEN a.id_estado_sms = 4 AND fp.id IS NULL THEN
                        CASE
                            WHEN c.sw_domicilio THEN 'PDT ENTREGA DOMICILIO'
                            ELSE 'PDT RECOGER EN FCIA'
                        END
                    ELSE (
                        SELECT descripcion
                        FROM estados_sms
                        WHERE id = a.id_estado_sms
                    )
                END AS estado_sms
            from
                esm_formula_externa a
                INNER JOIN esm_pendientes_por_dispensar c ON a.formula_id = c.formula_id
                LEFT JOIN planes p ON a.plan_id = p.plan_id
                INNER JOIN pacientes ead ON a.paciente_id = ead.paciente_id
                AND a.tipo_id_paciente = ead.tipo_id_paciente
                inner JOIN inventarios_productos w on w.codigo_producto = c.codigo_medicamento
                LEFT JOIN inv_med_cod_anatofarmacologico cana ON cana.cod_anatomofarmacologico = w.cod_anatofarmacologico
                LEFT JOIN inv_presentacioncomercial pr ON pr.presentacioncomercial_id = w.presentacioncomercial_id
                LEFT JOIN bodegas_documentos bdd on bdd.bodegas_doc_id = c.bodegas_doc_id
                and bdd.numeracion = c.numeracion
                INNER JOIN public.esm_formula_externa_medicamentos d ON c.formula_id = d.formula_id
                and c.codigo_medicamento = d.codigo_producto
                LEFT JOIN tramites_dispensacion_pendientes tdp ON c.codigo_medicamento  = tdp.codigo_medicamento
			    AND a.formula_id  = tdp.formula_id
			    LEFT JOIN (
                    SELECT
                        vop.pedido_cliente_id,
                        vop.estado,
                        vop.venta_orden_pedido_estado_id
                    FROM
                        ventas_ordenes_pedidos_estado vop
                    INNER JOIN (
                        SELECT
                            pedido_cliente_id,
                            MAX(venta_orden_pedido_estado_id) AS max_id
                        FROM
                            ventas_ordenes_pedidos_estado
                        GROUP BY
                            pedido_cliente_id
                    ) latest ON vop.pedido_cliente_id = latest.pedido_cliente_id
                            AND vop.venta_orden_pedido_estado_id = latest.max_id
                ) vop ON tdp.pedido_duana = vop.pedido_cliente_id
			    LEFT JOIN (
                    SELECT
                        spbp.solicitud_prod_a_bod_ppal_id,
                        spbp.estado,
                        spbp.solicitud_prod_a_bod_ppal_est_id
                    FROM
                        solicitud_productos_a_bodega_principal_estado spbp
                    INNER JOIN (
                        SELECT
                            solicitud_prod_a_bod_ppal_id,
                            MAX(solicitud_prod_a_bod_ppal_est_id) AS max_id
                        FROM
                            solicitud_productos_a_bodega_principal_estado
                        GROUP BY
                            solicitud_prod_a_bod_ppal_id
                    ) latest ON spbp.solicitud_prod_a_bod_ppal_id = latest.solicitud_prod_a_bod_ppal_id
                            AND spbp.solicitud_prod_a_bod_ppal_est_id = latest.max_id
                ) spbp ON tdp.pedido_farmacia = spbp.solicitud_prod_a_bod_ppal_id
			    LEFT JOIN compras_ordenes_pedidos cop ON tdp.orden_compra = cop.orden_pedido_id
			    LEFT JOIN inv_bodegas_movimiento_traslados_farmacia ibmtf ON tdp.numero_traslado = ibmtf.numero
                AND tdp.empresa_id_traslado = ibmtf.empresa_id
			    AND tdp.prefijo_traslado = ibmtf.prefijo
                LEFT JOIN inv_bodegas_movimiento_tmp_despachos_farmacias AS ibmdf ON spbp.solicitud_prod_a_bod_ppal_id = ibmdf.solicitud_prod_a_bod_ppal_id
                --LEFT JOIN novedades_entrega AS ne ON c.codigo_medicamento = ne.codigo_medicamento AND c.formula_id = ne.formula_id
                LEFT JOIN (
				    SELECT DISTINCT ON (codigo_medicamento, formula_id)
				        codigo_medicamento,
				        formula_id,
				        novedad_entrega,
                        fecha_registro
				    FROM novedades_entrega
				    ORDER BY codigo_medicamento, formula_id, fecha_registro DESC -- Trae la más reciente
				) ne ON ne.codigo_medicamento = c.codigo_medicamento
				    AND ne.formula_id = c.formula_id
                left join esm_firma_paciente fp on
                    a.formula_id = fp.formula_id
                    and a.paciente_id = fp.paciente_id
                    and fp.bodegas_doc_id = c.bodegas_doc_id
                    and fp.numeracion = c.numeracion
                left join domicilios_formula df on tdp.detalles_domicilio = df.id
                left join ventas_ordenes_pedido_multiple_clientes vopmc on tdp.pedido_duana = vopmc.id_orden_pedido_destino
                left join barrios_y_veredas_cali byvc on  df.id_barrio_domicilio = byvc.id
            where
                d.sw_ocultar = '0'
                AND CAST(c.fecha_registro AS DATE) BETWEEN
                COALESCE(NULLIF('${obj.fechaInicial}', '')::DATE, DATE '1900-01-01')
                AND COALESCE(NULLIF('${obj.fechaFinal}', '')::DATE, DATE '2999-12-31')
                and c.sw_estado <= '1'
                AND CASE
                    WHEN '${obj.empresa}' IS NOT NULL THEN a.empresa_id = '${obj.empresa}'
                    ELSE TRUE
                END
                AND (CASE WHEN '${obj.centroUtilidad}' = '' THEN true ELSE a.centro_utilidad = '${obj.centroUtilidad}' END)
				AND (CASE WHEN '${obj.bodega}' = '' THEN true ELSE a.bodega = '${obj.bodega}' END)
                AND c.esm_pendiente_dispensacion_id in (
                    SELECT
                        DISTINCT ON (esm.codigo_medicamento) esm.esm_pendiente_dispensacion_id
                    FROM
                        (
                            SELECT
                                _a.*
                            FROM
                                esm_pendientes_por_dispensar as _a
                            where
                                _a.formula_id = a.formula_id
                            ORDER BY
                                _a.bodegas_doc_id DESC,
                                _a.fecha_registro DESC
                        ) as esm
                    ORDER BY
                        esm.codigo_medicamento
                )
                and case
                    when '${obj.estadoFormula}' = '1' then c.sw_estado = '1' AND fp.id IS NOT NULL
                    else (
                        case
                            when '${obj.estadoFormula}' = '0' THEN (c.sw_estado = '0' OR c.sw_estado = '1') AND fp.id IS NULL
                            else (
                                case
                                    when '${obj.estadoFormula}' = '2' then c.sw_estado = '1'
                                    else true
                                end
                            )
                        end
                    )
                end
                and (
                    select
                        sw_topes
                    from
                        centros_utilidad
                    where
                        a.empresa_id = empresa_id
                        and a.centro_utilidad = centro_utilidad
                ) = '1'
        ) as a
        `;

        if (obj.estadoFormula == "2") {
            baseQuery += ` where a.tiene_novedad_entrega = true`;
        }

        const queryFinal = `
            ${baseQuery}
            order by a.fecha_pendiente DESC;
        `;

        const query = knex.raw(queryFinal);
        console.log("listarPendientes Query ------------------------ ", query.toString());
        return await this.Glb.rawSelectResponse(query);
    }

    async contarPendientes(obj: any, transaccion = null) {
        const sql = `
        select
        count(distinct a.afiliado_id) as total_pacientes,
        count(distinct a.formula_id) as total_formulas,
	    COUNT(DISTINCT CASE WHEN sw_estado = '0' THEN a.formula_id ELSE NULL END) AS total_formulas_pendientes,
        SUM(CASE WHEN sw_estado = '0' THEN 1 ELSE 0 END) AS total_pendientes,
    	SUM(CASE WHEN sw_estado = '1' THEN 1 ELSE 0 END) AS total_entregados,
        SUM(CASE WHEN is_domicilio = true and sw_estado = '0' THEN 1 ELSE 0 END) AS total_domicilios_pdte,
        SUM(CASE WHEN is_domicilio = FALSE  and sw_estado = '0' THEN 1 ELSE 0 END) AS total_entrega_farmacia_pdte,
        SUM(CASE WHEN is_domicilio = true and sw_estado = '1' THEN 1 ELSE 0 END) AS total_entregas_domicilios,
        SUM(CASE WHEN is_domicilio = FALSE  and sw_estado = '1' THEN 1 ELSE 0 END) AS total_entregas_farmacia,
        COALESCE(SUM(a.cantidad), 0) AS total_unidades
        from (
            select
            *
            from
            (
                SELECT
                    DISTINCT HP.codigo_medicamento,
                    (
                        select
                            descripcion
                        from
                            bodegas
                        where
                            l.empresa_id = empresa_id
                            and l.centro_utilidad = centro_utilidad
                            and l.bodega = bodega
                    ) as bodegas,
                    HF.NUMERO_FORMULA as formula_id,
                    HF.PACIENTE_ID as afiliado_id,
                    HP.cantidad as cantidad,
                    HP.sw_estado,
                    HP.sw_domicilio AS is_domicilio
                FROM
                    HC_PENDIENTES_POR_DISPENSAR AS HP
                    INNER JOIN HC_FORMULACION_ANTECEDENTES AS HF ON (
                        HF.EVOLUCION_ID = HP.EVOLUCION_ID
                        and HP.CODIGO_MEDICAMENTO = HF.CODIGO_MEDICAMENTO
                    )
                    INNER JOIN bodegas_doc_numeraciones l ON l.bodegas_doc_id = HP.bodegas_doc_id
                    INNER join bodegas_documentos e on e.bodegas_doc_id = HP.bodegas_doc_id
                    and e.numeracion = HP.numeracion
                    INNER JOIN hc_formulacion_despachos_medicamentos_pendientes k ON HF.evolucion_id = k.evolucion_id
                    AND CASE
                        WHEN '${obj.centroUtilidad}' != '' then k.BODEGAS_DOC_ID = (
                            SELECT
                                t.bodegas_doc_id
                            FROM
                                bodegas_doc_numeraciones AS t
                            WHERE
                                t.empresa_id = '${obj.empresa}'
                                AND (CASE WHEN '${obj.centroUtilidad}' = '' THEN true ELSE t.centro_utilidad = '${obj.centroUtilidad}' END)
                                AND (CASE WHEN '${obj.bodega}' = '' THEN true ELSE t.bodega = '${obj.bodega}' END)
                        )
                        ELSE TRUE
                    END
                WHERE
                    CAST(HP.fecha_registro AS DATE) BETWEEN
                        COALESCE(NULLIF('${obj.fechaInicial}', '')::DATE, DATE '1900-01-01')
                        AND COALESCE(NULLIF('${obj.fechaFinal}', '')::DATE, DATE '2999-12-31')
                    AND CAST(e.fecha_registro AS DATE) BETWEEN
                        COALESCE(NULLIF('${obj.fechaInicial}', '')::DATE, DATE '1900-01-01')
                        AND COALESCE(NULLIF('${obj.fechaFinal}', '')::DATE, DATE '2999-12-31')
                union
                select
                    distinct b.codigo_medicamento,
                    (
                        select
                            descripcion
                        from
                            bodegas
                        where
                            a.empresa_id = empresa_id
                            and a.centro_utilidad = centro_utilidad
                            and a.bodega = bodega
                    ) as bodegas,
                    c.NUMERO_FORMULA as formula_id,
                    a.PACIENTE_ID as afiliado_id,
                    b.cantidad,
                    b.sw_estado,
                    b.sw_domicilio AS is_domicilio
                from
                    dispensacion_estados as a
                    inner join HC_PENDIENTES_POR_DISPENSAR as b on (
                        a.evolucion_id = b.evolucion_id
                        and b.sw_estado not in ('2')
                        and b.bodegas_doc_id is null --and todo_pendiente =1
                    )
                    inner join HC_FORMULACION_ANTECEDENTES as c on (c.evolucion_id = b.evolucion_id and c.codigo_medicamento = b.codigo_medicamento)
                where
                    CAST(b.fecha_registro AS DATE) BETWEEN
                        COALESCE(NULLIF('${obj.fechaInicial}', '')::DATE, DATE '1900-01-01')
                        AND COALESCE(NULLIF('${obj.fechaFinal}', '')::DATE, DATE '2999-12-31')
                    AND CASE
                        WHEN '${obj.empresa}' IS NOT NULL THEN a.empresa_id = '${obj.empresa}'
                        ELSE TRUE
                    END
                    AND (CASE WHEN '${obj.centroUtilidad}' = '' THEN true ELSE a.centro_utilidad = '${obj.centroUtilidad}' END)
                    AND (CASE WHEN '${obj.bodega}' = '' THEN true ELSE a.bodega = '${obj.bodega}' END)
                union
                select
                    c.codigo_medicamento,
                    (
                        select
                            descripcion
                        from
                            bodegas
                        where
                            a.empresa_id = empresa_id
                            and a.centro_utilidad = centro_utilidad
                            and a.bodega = bodega
                    ) as bodegas,
                    a.formula_id,
                    ead.afiliado_id,
                    c.cantidad,
                    c.sw_estado,
                    c.sw_domicilio AS is_domicilio
                from
                    esm_formula_externa a
                    INNER JOIN esm_pendientes_por_dispensar c ON a.formula_id = c.formula_id
                    INNER JOIN eps_afiliados_datos ead ON a.paciente_id = ead.afiliado_id
                    AND a.tipo_id_paciente = ead.afiliado_tipo_id
                    INNER JOIN public.esm_formula_externa_medicamentos d ON c.formula_id = d.formula_id
                    and c.codigo_medicamento = d.codigo_producto
                where
                    d.sw_ocultar = '0'
                    AND CAST(c.fecha_registro AS DATE) BETWEEN
                    COALESCE(NULLIF('${obj.fechaInicial}', '')::DATE, DATE '1900-01-01')
                    AND COALESCE(NULLIF('${obj.fechaFinal}', '')::DATE, DATE '2999-12-31')
                    and c.sw_estado <= '1'
                    AND CASE
                        WHEN '${obj.empresa}' IS NOT NULL THEN a.empresa_id = '${obj.empresa}'
                        ELSE TRUE
                    END
                    AND (CASE WHEN '${obj.centroUtilidad}' = '' THEN true ELSE a.centro_utilidad = '${obj.centroUtilidad}' END)
                    AND (CASE WHEN '${obj.bodega}' = '' THEN true ELSE a.bodega = '${obj.bodega}' END)
                    AND c.esm_pendiente_dispensacion_id in (
                        SELECT
                            DISTINCT ON (esm.codigo_medicamento) esm.esm_pendiente_dispensacion_id
                        FROM
                            (
                                SELECT
                                    _a.*
                                FROM
                                    esm_pendientes_por_dispensar as _a
                                where
                                    _a.formula_id = a.formula_id
                                ORDER BY
                                    _a.bodegas_doc_id DESC,
                                    _a.fecha_registro DESC
                            ) as esm
                        ORDER BY
                            esm.codigo_medicamento
                    )
            ) as a
            order by
            a.bodegas,
            a.formula_id
        ) as a;
        `
        const query = knex.raw(sql);
        console.log("Totales pendientes Query ------------------------ ", query.toString());
        return await this.Glb.rawSelectResponse(query);
    }

    async obtenerTopFarmaciasDomicilio(obj: any, transaccion = null) {
        const sql = ` select
            COUNT(a.bodegas)::INTEGER as value,
            a.bodegas as name,
            a.dpto
        from
            (
            select
                *
            from
                (
                select
                    distinct HP.codigo_medicamento,
                    (
                    select
                        descripcion
                    from
                        bodegas
                    where
                        l.empresa_id = empresa_id
                        and l.centro_utilidad = centro_utilidad
                        and l.bodega = bodega
                            ) as bodegas,
                    (
                    select
                        departamento
                    from
                        bodegas
                    where
                        l.empresa_id = empresa_id
                        and l.centro_utilidad = centro_utilidad
                        and l.bodega = bodega
                            ) as dpto,
                    HF.NUMERO_FORMULA as formula_id,
                    tdp.detalles_domicilio,
                    byvc.id as id_barrio,
                    case
                        when byvc.ciudad is null then byvc.barrio
                        else byvc.barrio || ' - ' || byvc.ciudad
                    end as barrio
                from
                    HC_PENDIENTES_POR_DISPENSAR as HP
                inner join HC_FORMULACION_ANTECEDENTES as HF on
                    (
                                HF.EVOLUCION_ID = HP.EVOLUCION_ID
                        and HP.CODIGO_MEDICAMENTO = HF.CODIGO_MEDICAMENTO
                            )
                inner join bodegas_doc_numeraciones l on
                    l.bodegas_doc_id = HP.bodegas_doc_id
                inner join bodegas_documentos e on
                    e.bodegas_doc_id = HP.bodegas_doc_id
                    and e.numeracion = HP.numeracion
                inner join hc_formulacion_despachos_medicamentos_pendientes k on
                    HF.evolucion_id = k.evolucion_id
                    and case
                        when '' != '' then k.BODEGAS_DOC_ID = (
                        select
                            t.bodegas_doc_id
                        from
                            bodegas_doc_numeraciones as t
                        where
                            t.empresa_id = 'FD'
                            and (case
                                when '' = '' then true
                                else t.centro_utilidad = ''
                            end)
                                and (case
                                    when '' = '' then true
                                    else t.bodega = ''
                                end)
                                )
                        else true
                    end
                left join tramites_dispensacion_pendientes tdp on
                    HP.codigo_medicamento = tdp.codigo_medicamento
                    and HF.NUMERO_FORMULA = tdp.formula_id
                left join domicilios_formula df on
                    tdp.detalles_domicilio = df.id
                left join barrios_y_veredas_cali byvc on
                    df.id_barrio_domicilio = byvc.id
                where
                    cast(HP.fecha_registro as DATE) between
                                coalesce(nullif('${obj.fechaInicial}', '')::DATE, DATE '1900-01-01')
                                and coalesce(nullif('${obj.fechaFinal}', '')::DATE, DATE '2999-12-31')
                    and cast(e.fecha_registro as DATE) between
                                coalesce(nullif('${obj.fechaInicial}', '')::DATE, DATE '1900-01-01')
                                and coalesce(nullif('${obj.fechaFinal}', '')::DATE, DATE '2999-12-31')
                    and HP.sw_estado = '0'
            union
                select
                    distinct b.codigo_medicamento,
                    (
                    select
                        descripcion
                    from
                        bodegas
                    where
                        a.empresa_id = empresa_id
                        and a.centro_utilidad = centro_utilidad
                        and a.bodega = bodega
                            ) as bodegas,
                    (
                    select
                        departamento
                    from
                        bodegas
                    where
                        a.empresa_id = empresa_id
                        and a.centro_utilidad = centro_utilidad
                        and a.bodega = bodega
                            ) as dpto,
                    c.NUMERO_FORMULA as formula_id,
                    tdp.detalles_domicilio,
                    byvc.id as id_barrio,
                    case
                        when byvc.ciudad is null then byvc.barrio
                        else byvc.barrio || ' - ' || byvc.ciudad
                    end as barrio
                from
                    dispensacion_estados as a
                inner join HC_PENDIENTES_POR_DISPENSAR as b on
                    (
                                a.evolucion_id = b.evolucion_id
                        and b.sw_estado not in ('2')
                            and b.bodegas_doc_id is null
                            --and todo_pendiente =1
                            )
                inner join HC_FORMULACION_ANTECEDENTES as c on
                    (c.evolucion_id = b.evolucion_id
                        and c.codigo_medicamento = b.codigo_medicamento)
                left join tramites_dispensacion_pendientes tdp on
                    b.codigo_medicamento = tdp.codigo_medicamento
                    and c.NUMERO_FORMULA = tdp.formula_id
                left join domicilios_formula df on
                    tdp.detalles_domicilio = df.id
                left join barrios_y_veredas_cali byvc on
                    df.id_barrio_domicilio = byvc.id
                where
                    cast(b.fecha_registro as DATE) between
                                coalesce(nullif('${obj.fechaInicial}', '')::DATE, DATE '1900-01-01')
                                and coalesce(nullif('${obj.fechaFinal}', '')::DATE, DATE '2999-12-31')
                    and case
                        when 'FD' is not null then a.empresa_id = 'FD'
                        else true
                    end
                    and (case
                        when '' = '' then true
                        else a.centro_utilidad = ''
                    end)
                    and (case
                        when '' = '' then true
                        else a.bodega = ''
                    end)
                    and b.sw_estado = '0'
            union
                select
                    c.codigo_medicamento,
                    (
                    select
                        descripcion
                    from
                        bodegas
                    where
                        a.empresa_id = empresa_id
                        and a.centro_utilidad = centro_utilidad
                        and a.bodega = bodega
                            ) as bodegas,
                    (
                    select
                        departamento
                    from
                        bodegas
                    where
                        a.empresa_id = empresa_id
                        and a.centro_utilidad = centro_utilidad
                        and a.bodega = bodega
                            ) as dpto,
                    a.formula_id,
                    tdp.detalles_domicilio,
                    byvc.id as id_barrio,
                    case
                        when byvc.ciudad is null then byvc.barrio
                        else byvc.barrio || ' - ' || byvc.ciudad
                    end as barrio
                from
                    esm_formula_externa a
                inner join esm_pendientes_por_dispensar c on
                    a.formula_id = c.formula_id
                inner join eps_afiliados_datos ead on
                    a.paciente_id = ead.afiliado_id
                    and a.tipo_id_paciente = ead.afiliado_tipo_id
                inner join public.esm_formula_externa_medicamentos d on
                    c.formula_id = d.formula_id
                    and c.codigo_medicamento = d.codigo_producto
                left join tramites_dispensacion_pendientes tdp on
                    c.codigo_medicamento = tdp.codigo_medicamento
                    and a.formula_id = tdp.formula_id
                left join domicilios_formula df on
                    tdp.detalles_domicilio = df.id
                left join barrios_y_veredas_cali byvc on
                    df.id_barrio_domicilio = byvc.id
                where
                    d.sw_ocultar = '0'
                    and cast(c.fecha_registro as DATE) between
                            coalesce(nullif('${obj.fechaInicial}', '')::DATE, DATE '1900-01-01')
                            and coalesce(nullif('${obj.fechaFinal}', '')::DATE, DATE '2999-12-31')
                    and c.sw_estado <= '1'
                    and case
                        when 'FD' is not null then a.empresa_id = 'FD'
                        else true
                    end
                    and (case
                        when '' = '' then true
                        else a.centro_utilidad = ''
                    end)
                    and (case
                        when '' = '' then true
                        else a.bodega = ''
                    end)
                    and c.esm_pendiente_dispensacion_id in (
                    select
                        distinct on
                        (esm.codigo_medicamento) esm.esm_pendiente_dispensacion_id
                    from
                        (
                        select
                            _a.*
                        from
                            esm_pendientes_por_dispensar as _a
                        where
                            _a.formula_id = a.formula_id
                        order by
                            _a.bodegas_doc_id desc,
                            _a.fecha_registro desc
                                    ) as esm
                    order by
                        esm.codigo_medicamento
                            )
                    and c.sw_estado = '0'
                    ) as a
            order by
                a.bodegas,
                a.formula_id
                ) as a
        group by
            a.bodegas,
            a.dpto
        order by
            value desc
        limit 10;`

        const query = knex.raw(sql);
        console.log("Top entregas en farmacia Query ------------------------ ", query.toString());
        return await this.Glb.rawSelectResponse(query);
    }

    async obtenerTopBarriosDomicilio(obj: any, transaccion = null) {
        const sql = `
        select COUNT(a.id_barrio)::INTEGER AS value, a.barrio as name
        from(
            select
            *
            from
            (
                SELECT
                    DISTINCT HP.codigo_medicamento,
                    (
                        select
                            descripcion
                        from
                            bodegas
                        where
                            l.empresa_id = empresa_id
                            and l.centro_utilidad = centro_utilidad
                            and l.bodega = bodega
                    ) as bodegas,
                    HF.NUMERO_FORMULA as formula_id,
                    tdp.detalles_domicilio,
                    byvc.id as id_barrio,
                    CASE
		                WHEN byvc.ciudad IS NULL THEN byvc.barrio
		                ELSE byvc.barrio || ' - ' || byvc.ciudad
		            END AS barrio
                FROM
                    HC_PENDIENTES_POR_DISPENSAR AS HP
                    INNER JOIN HC_FORMULACION_ANTECEDENTES AS HF ON (
                        HF.EVOLUCION_ID = HP.EVOLUCION_ID
                        and HP.CODIGO_MEDICAMENTO = HF.CODIGO_MEDICAMENTO
                    )
                    INNER JOIN bodegas_doc_numeraciones l ON l.bodegas_doc_id = HP.bodegas_doc_id
                    INNER join bodegas_documentos e on e.bodegas_doc_id = HP.bodegas_doc_id
                    and e.numeracion = HP.numeracion
                    INNER JOIN hc_formulacion_despachos_medicamentos_pendientes k ON HF.evolucion_id = k.evolucion_id
                    AND CASE
                        WHEN '${obj.centroUtilidad}' != '' then k.BODEGAS_DOC_ID = (
                            SELECT
                                t.bodegas_doc_id
                            FROM
                                bodegas_doc_numeraciones AS t
                            WHERE
                                t.empresa_id = '${obj.empresa}'
                                AND (CASE WHEN '${obj.centroUtilidad}' = '' THEN true ELSE t.centro_utilidad = '${obj.centroUtilidad}' END)
                                AND (CASE WHEN '${obj.bodega}' = '' THEN true ELSE t.bodega = '${obj.bodega}' END)
                        )
                        ELSE TRUE
                    end
                    LEFT JOIN tramites_dispensacion_pendientes tdp ON HP.codigo_medicamento = tdp.codigo_medicamento
                            AND HF.NUMERO_FORMULA = tdp.formula_id
                    left join domicilios_formula df on tdp.detalles_domicilio = df.id
	                left join barrios_y_veredas_cali byvc on  df.id_barrio_domicilio = byvc.id
                WHERE
                    CAST(HP.fecha_registro AS DATE) BETWEEN
                        COALESCE(NULLIF('${obj.fechaInicial}', '')::DATE, DATE '1900-01-01')
                        AND COALESCE(NULLIF('${obj.fechaFinal}', '')::DATE, DATE '2999-12-31')
                    AND CAST(e.fecha_registro AS DATE) BETWEEN
                        COALESCE(NULLIF('${obj.fechaInicial}', '')::DATE, DATE '1900-01-01')
                        AND COALESCE(NULLIF('${obj.fechaFinal}', '')::DATE, DATE '2999-12-31')
                    AND HP.sw_estado = '0'
                union
                select
                    distinct b.codigo_medicamento,
                    (
                        select
                            descripcion
                        from
                            bodegas
                        where
                            a.empresa_id = empresa_id
                            and a.centro_utilidad = centro_utilidad
                            and a.bodega = bodega
                    ) as bodegas,
                    c.NUMERO_FORMULA as formula_id,
                    tdp.detalles_domicilio,
                    byvc.id as id_barrio,
                    CASE
		                WHEN byvc.ciudad IS NULL THEN byvc.barrio
		                ELSE byvc.barrio || ' - ' || byvc.ciudad
		            END AS barrio
                from
                    dispensacion_estados as a
                    inner join HC_PENDIENTES_POR_DISPENSAR as b on (
                        a.evolucion_id = b.evolucion_id
                        and b.sw_estado not in ('2')
                        and b.bodegas_doc_id is null --and todo_pendiente =1
                    )
                    inner join HC_FORMULACION_ANTECEDENTES as c on (c.evolucion_id = b.evolucion_id and c.codigo_medicamento = b.codigo_medicamento)
                    LEFT JOIN tramites_dispensacion_pendientes tdp ON b.codigo_medicamento = tdp.codigo_medicamento
                            AND c.NUMERO_FORMULA = tdp.formula_id
                    left join domicilios_formula df on tdp.detalles_domicilio = df.id
	                left join barrios_y_veredas_cali byvc on  df.id_barrio_domicilio = byvc.id
                where
                    CAST(b.fecha_registro AS DATE) BETWEEN
                        COALESCE(NULLIF('${obj.fechaInicial}', '')::DATE, DATE '1900-01-01')
                        AND COALESCE(NULLIF('${obj.fechaFinal}', '')::DATE, DATE '2999-12-31')
                    AND CASE
                        WHEN '${obj.empresa}' IS NOT NULL THEN a.empresa_id = '${obj.empresa}'
                        ELSE TRUE
                    END
                    AND (CASE WHEN '${obj.centroUtilidad}' = '' THEN true ELSE a.centro_utilidad = '${obj.centroUtilidad}' END)
                    AND (CASE WHEN '${obj.bodega}' = '' THEN true ELSE a.bodega = '${obj.bodega}' END)
                    and b.sw_estado = '0'
                union
                select
                    c.codigo_medicamento,
                    (
                        select
                            descripcion
                        from
                            bodegas
                        where
                            a.empresa_id = empresa_id
                            and a.centro_utilidad = centro_utilidad
                            and a.bodega = bodega
                    ) as bodegas,
                    a.formula_id,
                    tdp.detalles_domicilio,
                    byvc.id as id_barrio,
                    CASE
		                WHEN byvc.ciudad IS NULL THEN byvc.barrio
		                ELSE byvc.barrio || ' - ' || byvc.ciudad
		            END AS barrio
                from
                    esm_formula_externa a
                    INNER JOIN esm_pendientes_por_dispensar c ON a.formula_id = c.formula_id
                    INNER JOIN eps_afiliados_datos ead ON a.paciente_id = ead.afiliado_id
                    AND a.tipo_id_paciente = ead.afiliado_tipo_id
                    INNER JOIN public.esm_formula_externa_medicamentos d ON c.formula_id = d.formula_id
                    and c.codigo_medicamento = d.codigo_producto
                    LEFT JOIN tramites_dispensacion_pendientes tdp ON c.codigo_medicamento  = tdp.codigo_medicamento
                            AND a.formula_id  = tdp.formula_id
                    left join domicilios_formula df on tdp.detalles_domicilio = df.id
	                left join barrios_y_veredas_cali byvc on  df.id_barrio_domicilio = byvc.id
                where
                    d.sw_ocultar = '0'
                    AND CAST(c.fecha_registro AS DATE) BETWEEN
                    COALESCE(NULLIF('${obj.fechaInicial}', '')::DATE, DATE '1900-01-01')
                    AND COALESCE(NULLIF('${obj.fechaFinal}', '')::DATE, DATE '2999-12-31')
                    and c.sw_estado <= '1'
                    AND CASE
                        WHEN '${obj.empresa}' IS NOT NULL THEN a.empresa_id = '${obj.empresa}'
                        ELSE TRUE
                    END
                    AND (CASE WHEN '${obj.centroUtilidad}' = '' THEN true ELSE a.centro_utilidad = '${obj.centroUtilidad}' END)
                    AND (CASE WHEN '${obj.bodega}' = '' THEN true ELSE a.bodega = '${obj.bodega}' END)
                    AND c.esm_pendiente_dispensacion_id in (
                        SELECT
                            DISTINCT ON (esm.codigo_medicamento) esm.esm_pendiente_dispensacion_id
                        FROM
                            (
                                SELECT
                                    _a.*
                                FROM
                                    esm_pendientes_por_dispensar as _a
                                where
                                    _a.formula_id = a.formula_id
                                ORDER BY
                                    _a.bodegas_doc_id DESC,
                                    _a.fecha_registro DESC
                            ) as esm
                        ORDER BY
                            esm.codigo_medicamento
                    )
                    and c.sw_estado = '0'
            ) as a
            order by
            a.bodegas,
            a.formula_id
        ) as a
        group by a.barrio
        ORDER by value DESC
        LIMIT 10;
        `
        const query = knex.raw(sql);
        console.log("Top medicamentos pendientes Query ------------------------ ", query.toString());
        return await this.Glb.rawSelectResponse(query);
    }

    async obtenerTopMedicamentos(obj: any, transaccion = null) {
        const sql = `
        select COUNT(a.codigo_medicamento) as veces_pedido, a.producto, a.codigo_medicamento
        from(
            select
            *
            from
            (
                SELECT
                    DISTINCT HP.codigo_medicamento,
                    (
                        select
                            descripcion
                        from
                            bodegas
                        where
                            l.empresa_id = empresa_id
                            and l.centro_utilidad = centro_utilidad
                            and l.bodega = bodega
                    ) as bodegas,
                    HF.NUMERO_FORMULA as formula_id,
                    fc_descripcion_producto_alterno_pendientes(HP.CODIGO_MEDICAMENTO) AS producto
                FROM
                    HC_PENDIENTES_POR_DISPENSAR AS HP
                    INNER JOIN HC_FORMULACION_ANTECEDENTES AS HF ON (
                        HF.EVOLUCION_ID = HP.EVOLUCION_ID
                        and HP.CODIGO_MEDICAMENTO = HF.CODIGO_MEDICAMENTO
                    )
                    INNER JOIN bodegas_doc_numeraciones l ON l.bodegas_doc_id = HP.bodegas_doc_id
                    INNER join bodegas_documentos e on e.bodegas_doc_id = HP.bodegas_doc_id
                    and e.numeracion = HP.numeracion
                    INNER JOIN hc_formulacion_despachos_medicamentos_pendientes k ON HF.evolucion_id = k.evolucion_id
                    AND CASE
                        WHEN '${obj.centroUtilidad}' != '' then k.BODEGAS_DOC_ID = (
                            SELECT
                                t.bodegas_doc_id
                            FROM
                                bodegas_doc_numeraciones AS t
                            WHERE
                                t.empresa_id = '${obj.empresa}'
                                AND (CASE WHEN '${obj.centroUtilidad}' = '' THEN true ELSE t.centro_utilidad = '${obj.centroUtilidad}' END)
                                AND (CASE WHEN '${obj.bodega}' = '' THEN true ELSE t.bodega = '${obj.bodega}' END)
                        )
                        ELSE TRUE
                    END
                WHERE
                    CAST(HP.fecha_registro AS DATE) BETWEEN
                        COALESCE(NULLIF('${obj.fechaInicial}', '')::DATE, DATE '1900-01-01')
                        AND COALESCE(NULLIF('${obj.fechaFinal}', '')::DATE, DATE '2999-12-31')
                    AND CAST(e.fecha_registro AS DATE) BETWEEN
                        COALESCE(NULLIF('${obj.fechaInicial}', '')::DATE, DATE '1900-01-01')
                        AND COALESCE(NULLIF('${obj.fechaFinal}', '')::DATE, DATE '2999-12-31')
                    AND HP.sw_estado = '0'
                union
                select
                    distinct b.codigo_medicamento,
                    (
                        select
                            descripcion
                        from
                            bodegas
                        where
                            a.empresa_id = empresa_id
                            and a.centro_utilidad = centro_utilidad
                            and a.bodega = bodega
                    ) as bodegas,
                    c.NUMERO_FORMULA as formula_id,
                    fc_descripcion_producto_alterno_pendientes(b.CODIGO_MEDICAMENTO) AS producto
                from
                    dispensacion_estados as a
                    inner join HC_PENDIENTES_POR_DISPENSAR as b on (
                        a.evolucion_id = b.evolucion_id
                        and b.sw_estado not in ('2')
                        and b.bodegas_doc_id is null --and todo_pendiente =1
                    )
                    inner join HC_FORMULACION_ANTECEDENTES as c on (c.evolucion_id = b.evolucion_id and c.codigo_medicamento = b.codigo_medicamento)
                where
                    CAST(b.fecha_registro AS DATE) BETWEEN
                        COALESCE(NULLIF('${obj.fechaInicial}', '')::DATE, DATE '1900-01-01')
                        AND COALESCE(NULLIF('${obj.fechaFinal}', '')::DATE, DATE '2999-12-31')
                    AND CASE
                        WHEN '${obj.empresa}' IS NOT NULL THEN a.empresa_id = '${obj.empresa}'
                        ELSE TRUE
                    END
                    AND (CASE WHEN '${obj.centroUtilidad}' = '' THEN true ELSE a.centro_utilidad = '${obj.centroUtilidad}' END)
                    AND (CASE WHEN '${obj.bodega}' = '' THEN true ELSE a.bodega = '${obj.bodega}' END)
                    and b.sw_estado = '0'
                union
                select
                    c.codigo_medicamento,
                    (
                        select
                            descripcion
                        from
                            bodegas
                        where
                            a.empresa_id = empresa_id
                            and a.centro_utilidad = centro_utilidad
                            and a.bodega = bodega
                    ) as bodegas,
                    a.formula_id,
                    fc_descripcion_producto_alterno_pendientes(c.codigo_medicamento) as producto
                from
                    esm_formula_externa a
                    INNER JOIN esm_pendientes_por_dispensar c ON a.formula_id = c.formula_id
                    INNER JOIN eps_afiliados_datos ead ON a.paciente_id = ead.afiliado_id
                    AND a.tipo_id_paciente = ead.afiliado_tipo_id
                    INNER JOIN public.esm_formula_externa_medicamentos d ON c.formula_id = d.formula_id
                    and c.codigo_medicamento = d.codigo_producto
                where
                    d.sw_ocultar = '0'
                    AND CAST(c.fecha_registro AS DATE) BETWEEN
                    COALESCE(NULLIF('${obj.fechaInicial}', '')::DATE, DATE '1900-01-01')
                    AND COALESCE(NULLIF('${obj.fechaFinal}', '')::DATE, DATE '2999-12-31')
                    and c.sw_estado <= '1'
                    AND CASE
                        WHEN '${obj.empresa}' IS NOT NULL THEN a.empresa_id = '${obj.empresa}'
                        ELSE TRUE
                    END
                    AND (CASE WHEN '${obj.centroUtilidad}' = '' THEN true ELSE a.centro_utilidad = '${obj.centroUtilidad}' END)
                    AND (CASE WHEN '${obj.bodega}' = '' THEN true ELSE a.bodega = '${obj.bodega}' END)
                    AND c.esm_pendiente_dispensacion_id in (
                        SELECT
                            DISTINCT ON (esm.codigo_medicamento) esm.esm_pendiente_dispensacion_id
                        FROM
                            (
                                SELECT
                                    _a.*
                                FROM
                                    esm_pendientes_por_dispensar as _a
                                where
                                    _a.formula_id = a.formula_id
                                ORDER BY
                                    _a.bodegas_doc_id DESC,
                                    _a.fecha_registro DESC
                            ) as esm
                        ORDER BY
                            esm.codigo_medicamento
                    )
                    and c.sw_estado = '0'
            ) as a
            order by
            a.bodegas,
            a.formula_id
        ) as a
        --where a.departamento = '017' --Para que la consulta funcione solo con magisterio, ferrocarriles, puertos cali, jamundí
        group by a.producto, a.codigo_medicamento
        ORDER by veces_pedido DESC
        LIMIT 20;
        `
        const query = knex.raw(sql);
        console.log("Top medicamentos pendientes Query ------------------------ ", query.toString());
        return await this.Glb.rawSelectResponse(query);
    }

    async listarTrasladosId(transaccion = null) {
        var query = knex('inv_bodegas_movimiento_traslados_farmacia')
            .select('empresa_id', 'prefijo', 'numero')
            .select(knex.raw('empresa_id || prefijo || numero AS traslado_id'))
            .where({
                empresa_id: 'FD',
                prefijo: 'ETF'
            })
            .orderBy('numero', 'desc')
            .limit(1000);

        if (transaccion) query.transacting(transaccion);
        // console.log("Query de obtenerTraslados", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al obtener los traslados', null, null, transaccion);
    }

    async obtenerNovedadesEntrega(obj, transaccion = null) {
        var query = knex('novedades_entrega')
            .select('novedad_entrega', 'evidencia_novedad', 'fecha_registro')
            .where({
                codigo_medicamento: obj.codigo_medicamento,
                formula_id: obj.formula_id
            })
            .orderBy('fecha_registro', 'desc');

        if (transaccion) query.transacting(transaccion);
        // console.log("Query de obtenerTraslados", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al obtener las novedades', null, null, transaccion);
    }

    async listarPedidosDuana(transaccion = null) {
        var query = knex('ventas_ordenes_pedidos')
            .select('pedido_cliente_id AS pedido_id_duana')
            .orderBy('pedido_cliente_id', 'desc')
            .limit(1000);

        if (transaccion) query.transacting(transaccion);
        console.log("Query de listarPedidosDuana", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al obtener los traslados', null, null, transaccion);
    }

    async listarPedidosFarmacia(transaccion = null) {
        var query = knex('solicitud_productos_a_bodega_principal')
            .select('solicitud_prod_a_bod_ppal_id AS pedido_id_farmacia')
            .orderBy('solicitud_prod_a_bod_ppal_id', 'desc')
            .limit(1000);

        if (transaccion) query.transacting(transaccion);
        console.log("Query de listarPedidosFarmacia", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al obtener los traslados', null, null, transaccion);
    }

    async listarOrdenes(transaccion = null) {
        var query = knex('compras_ordenes_pedidos')
            .select('orden_pedido_id AS orden_id')
            .orderBy('orden_pedido_id', 'desc')
            .limit(3000);

        if (transaccion) query.transacting(transaccion);
        console.log("Query de listarOrdenes", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al obtener los traslados', null, null, transaccion);
    }

    async guardarTramitePendiente(obj: any, transaccion = null) {
        const sanitizedObj = {
            codigo_medicamento: obj.codigo_medicamento,
            formula_id: obj.formula_id,
            empresa_id_traslado: obj.empresa_id_traslado,
            prefijo_traslado: obj.prefijo_traslado,
            numero_traslado: obj.numero_traslado || null,
            pedido_duana: obj.pedido_duana || null,
            pedido_farmacia: obj.pedido_farmacia || null,
            orden_compra: obj.orden_compra || null,
            en_farmacia: obj.en_farmacia
        };

        var query = knex('tramites_dispensacion_pendientes').insert(sanitizedObj);

        if (transaccion) query.transacting(transaccion);
        console.log("Query de listarOrdenes", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al guardar tramite', null, null, transaccion);
    }

    async actualizarTramitePendiente(obj: any, transaccion = null) {
        const sanitizedObj = {
            empresa_id_traslado: obj.empresa_id_traslado,
            prefijo_traslado: obj.prefijo_traslado,
            numero_traslado: obj.numero_traslado || null,
            pedido_duana: obj.pedido_duana || null,
            pedido_farmacia: obj.pedido_farmacia || null,
            orden_compra: obj.orden_compra || null,
            en_farmacia: obj.en_farmacia
        };

        const query = knex('tramites_dispensacion_pendientes')
            .where('id', obj.id)
            .update(sanitizedObj);

        if (transaccion) query.transacting(transaccion);

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar trámite pendiente', null, null, transaccion);
    }

    async cargarArchivoAgotado(obj: any, transaccion = null) {
        console.log("OBJ PENDIENTE AGOTADO-----------------------------------", obj)
        const query = knex('tramites_dispensacion_pendientes');
        if (obj.id != 'null') {
            query.where('id', obj.id)
                .update({
                    pdf_agotado: obj.pdfBase64
                });
        } else {
            query.insert({
                codigo_medicamento: obj.codigo_medicamento,
                formula_id: obj.formula_id,
                pdf_agotado: obj.pdfBase64
            });
        }

        if (transaccion) query.transacting(transaccion);

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al cargar archivo', null, null, transaccion);
    }

    async cambiarEstadoPendiente(obj: any, transaccion = null) {

        console.log(obj)

        if (obj.isFromHc) {
            const query = knex('hc_pendientes_por_dispensar')
                .where('hc_pendiente_dispensacion_id', obj.id)
                .update({
                    sw_estado: '2'
                });

            if (transaccion) query.transacting(transaccion);

            let result = await this.Glb.builderSelectResponse(query, true, transaccion);
            return this.Glb.checkQueryAll(result, 'Error al descartar pendiente', null, null, transaccion);

        } else {

            const query = knex('esm_pendientes_por_dispensar')
                .where('esm_pendiente_dispensacion_id ', obj.id)
                .update({
                    sw_estado: '2'
                });

            if (transaccion) query.transacting(transaccion);

            let result = await this.Glb.builderSelectResponse(query, true, transaccion);
            return this.Glb.checkQueryAll(result, 'Error al descartar pendiente', null, null, transaccion);
        }
    }

    async obtenerCabeceraFormula(formula_id: any, transaccion = null) {

        const columnas = [
            "FR.formula_papel",
            "FR.formula_id",
            knex.raw("to_char(\"FR\".\"fecha_formula\", 'yyyy-mm-dd') AS fecha_formula"),
            "FR.hora_formula",
            "FR.tipo_id_tercero",
            "FR.tercero_id",
            "FR.tipo_id_tercero",
            "FR.tercero_id",
            "FR.tipo_id_paciente",
            "FR.paciente_id",
            "FR.plan_id",
            "FR.rango",
            "FR.tipo_afiliado_id",
            "FR.semanas_cotizadas",
            "FR.usuario_id",
            "su.nombre",
            knex.raw("to_char(\"FR\".\"fecha_registro\", 'yyyy-mm-dd') AS fecha_registro"),
            "PROF.nombre AS profesional",
            "TIPOPROF.descripcion as descripcion_profesional",
            knex.raw("\"PAC\".\"primer_nombre\" || ' ' ||  \"PAC\".\"segundo_nombre\" || ' ' || \"PAC\".\"primer_apellido\" || ' ' || \"PAC\".\"segundo_apellido\" AS nombre_paciente"),
            "PAC.sexo_id",
            knex.raw("CASE WHEN \"PAC\".\"sexo_id\" = 'F' THEN 'FEMENINO' ELSE 'MASCULINO' END AS sexo_id"),
            knex.raw("edad(\"PAC\".\"fecha_nacimiento\") as edad"),
            "PLAN.plan_descripcion",
            "tipos.descripcion_tipo_formula",
            "EPS.eps_tipo_afiliado_id",
            "AFI.descripcion_eps_tipo_afiliado as vinculacion",
            "TIPOP.descripcion AS tipo_plan"
        ];

        const query = knex.select(columnas)
            .from('esm_formula_externa AS FR')
            .leftJoin('eps_afiliados AS EPS', function () {
                this.on("EPS.afiliado_id", "FR.paciente_id")
                    .andOn("EPS.afiliado_tipo_id", "FR.tipo_id_paciente")
                    .andOn("EPS.plan_atencion", "FR.plan_id");
            })
            .leftJoin("eps_tipos_afiliados AS AFI", function () {
                this.on("EPS.eps_tipo_afiliado_id", "AFI.eps_tipo_afiliado_id");
            })
            .leftJoin("planes_rangos AS PLAR", function () {
                this.on("EPS.plan_atencion", "PLAR.plan_id")
                    .andOn("EPS.tipo_afiliado_atencion", "PLAR.tipo_afiliado_id")
                    .andOn("EPS.rango_afiliado_atencion", "PLAR.rango");
            })
            .leftJoin("planes AS PLA", function () {
                this.on("PLAR.plan_id", "PLA.plan_id");
            })
            .leftJoin("tipos_planes AS TIPOP", function () {
                this.on("PLA.sw_tipo_plan", "TIPOP.sw_tipo_plan");
            })
            .leftJoin('profesionales AS PROF', function () {
                this.on("FR.tipo_id_tercero", "PROF.tipo_id_tercero")
                    .andOn("FR.tercero_id", "PROF.tercero_id");
            })
            .leftJoin("tipos_profesionales AS TIPOPROF", function () {
                this.on("PROF.tipo_profesional", "TIPOPROF.tipo_profesional");
            })
            .leftJoin("pacientes AS PAC", function () {
                this.on("FR.tipo_id_paciente", "PAC.tipo_id_paciente")
                    .andOn("FR.paciente_id", "PAC.paciente_id");
            })
            .leftJoin("planes_rangos AS PLANR", function () {
                this.on("FR.plan_id", "PLANR.plan_id")
                    .andOn("FR.rango", "PLANR.rango")
                    .andOn("FR.tipo_afiliado_id", "PLANR.tipo_afiliado_id");
            })
            .leftJoin("planes AS PLAN", function () {
                this.on("PLANR.plan_id", "PLAN.plan_id");
            })
            .leftJoin("esm_tipos_formulas AS tipos", function () {
                this.on("FR.tipo_formula", "tipos.tipo_formula_id");
            })
            .leftJoin("system_usuarios AS su", function () {
                this.on("su.usuario_id", "FR.usuario_id");
            })
            .where("FR.formula_id", formula_id);

        if (transaccion) query.transacting(transaccion);

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al obtener la fórmula externa', null, null, transaccion);

    }

    async obtenerDespachoMedicamentosPendientes(formula_id: number, imprimir_actual: boolean, transaccion = null) {
        const date = new Date();
        const fecha_hoy = date.getFullYear() + '-' + ("0" + (date.getMonth() + 1)).slice(-2) + '-' + ("0" + date.getDate()).slice(-2);

        const columnas = [
            "ip.producto_id AS codigo_producto",
            knex.raw("to_char(\"d\".\"fecha_registro\", 'yyyy-mm-dd') AS fecha_registro"),
            knex.raw("round(dd.cantidad) AS numero_unidades"),
            knex.raw("to_char(dd.fecha_vencimiento, 'YYYY-mm-dd') as fecha_vencimiento"),
            "dd.lote",
            knex.raw("fc_descripcion_producto_alterno(dd.codigo_producto) AS descripcion_prod"),
            "dd.sw_pactado",
            "dd.total_costo",
            "d.numeracion",
            "d.bodegas_doc_id"
        ];

        const subquery = knex.select()
            .from("esm_formulacion_despachos_medicamentos_pendientes")
            .where('formula_id', formula_id)
            .orderBy("numeracion", "desc")
            .limit(1)
            .as('tmp');

        const query = knex.select(columnas)
            .from(subquery)
            .innerJoin("bodegas_documentos AS d", function () {
                this.on("tmp.bodegas_doc_id", "d.bodegas_doc_id")
                    .andOn("tmp.numeracion", "d.numeracion");
            })
            .innerJoin("bodegas_documentos_d AS dd", function () {
                this.on("d.bodegas_doc_id", "dd.bodegas_doc_id")
                    .andOn("d.numeracion", "dd.numeracion");
            })
            .innerJoin("inventarios_productos AS ip", function () {
                this.on("ip.codigo_producto", "dd.codigo_producto");
            })
            .where(function () {
                if (imprimir_actual) {
                    this.where(knex.raw("tmp.formula_id = ?", [formula_id]))
                        .andWhere(knex.raw("to_char(d.fecha_registro, 'YYYY-mm-dd') = ?", [fecha_hoy]));
                } else {
                    this.where(knex.raw("tmp.formula_id = ?", [formula_id]));
                }
            });
        console.log("\n\n\n\n\n\n QUERY DE PENDIENTES ENTREGADOS ", query.toString())
        if (transaccion) query.transacting(transaccion);

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        if (result.payload.length === 0) {
            return [];
        }
        return this.Glb.checkQueryAll(result, 'Error al obtener el despacho de medicamentos pendientes', null, null, transaccion);
    }

    async obtenerFirmaPaciente(obj: any, transaccion = null) {
        const columnas = [
            "efp.dataurl"
        ];

        const query = knex.select(columnas)
            .from('esm_firma_paciente as efp')
            .where('efp.formula_id', obj.formula_id)
            .andWhere('efp.bodegas_doc_id', obj.bodegasDocId)
            .andWhere('efp.numeracion', obj.numeracion);

        if (transaccion) query.transacting(transaccion);
        console.log("\n\n\n\n\n\n QUERY DE FIRMA PACIENTES ", query.toString())
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        console.log(result)
        if (result.payload.length === 0) {
            return [];
        }

        return this.Glb.checkQueryAll(result, 'Error al obtener la firma del paciente', null, null, transaccion);
    }

}
export default Query;
