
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
        const sql = `
        select
        *
        from
        (
            SELECT
                DISTINCT HP.codigo_medicamento,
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
                HF.NUMERO_FORMULA as formula_id,
                cast(HF.NUMERO_FORMULA as text) as formula_papel,
                HF.PACIENTE_ID as afiliado_id,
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
                FC_DESCRIPCION_PRODUCTO_ALTERNO(HP.CODIGO_MEDICAMENTO) AS producto,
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
                HP.fecha_pendiente as fecha_pendiente,
                cast(e.fecha_registro as text) as fecha_entrega,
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
                cana.descripcion  as cod_anatofarmacologico
            FROM
                HC_PENDIENTES_POR_DISPENSAR AS HP
                INNER JOIN HC_FORMULACION_ANTECEDENTES AS HF ON (
                    HF.EVOLUCION_ID = HP.EVOLUCION_ID
                    and HP.CODIGO_MEDICAMENTO = HF.CODIGO_MEDICAMENTO
                )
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
                WHERE
                CAST(HP.fecha_registro AS DATE) BETWEEN
                    COALESCE(NULLIF('${obj.fechaInicial}', '')::DATE, DATE '1900-01-01')
                    AND COALESCE(NULLIF('${obj.fechaFinal}', '')::DATE, DATE '2999-12-31')
                AND CAST(e.fecha_registro AS DATE) BETWEEN
                    COALESCE(NULLIF('${obj.fechaInicial}', '')::DATE, DATE '1900-01-01')
                    AND COALESCE(NULLIF('${obj.fechaFinal}', '')::DATE, DATE '2999-12-31')
                AND (
                    CASE
                        WHEN '${obj.estadoFormula}' = '1' THEN HP.sw_estado = '1'
                        WHEN '${obj.estadoFormula}' = '0' THEN HP.sw_estado = '0'
                        WHEN '${obj.estadoFormula}' = '2' THEN HP.sw_estado = '2'
                        ELSE TRUE
                    END
                )
            union
            select
                distinct b.codigo_medicamento,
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
                c.NUMERO_FORMULA as formula_id,
                cast(c.NUMERO_FORMULA as text) as formula_papel,
                a.PACIENTE_ID as afiliado_id,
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
                FC_DESCRIPCION_PRODUCTO_ALTERNO(b.CODIGO_MEDICAMENTO) AS producto,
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
                b.fecha_registro as fecha_pendiente,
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
                cana.descripcion  as cod_anatofarmacologico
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
                    when '${obj.estadoFormula}' = '1' then b.sw_estado = '1'
                    else (
                        case
                            when '${obj.estadoFormula}' = '0' then b.sw_estado = '0'
                            else (
                                case
                                    when '${obj.estadoFormula}' = '2' then b.sw_estado = '2'
                                    else true
                                end
                            )
                        end
                    )
                end
            union
            select
                c.codigo_medicamento,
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
                a.formula_id,
                CAST (a.formula_papel AS text) as formula_papel,
                ead.afiliado_id,
                ead.primer_apellido || ' ' || ead.segundo_apellido || ' ' || ead.primer_nombre || ' ' || ead.segundo_nombre as paciente,
                c.codigo_medicamento,
                fc_descripcion_producto(c.codigo_medicamento) as producto,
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
                c.fecha_registro as fecha_pendiente,
                cast(bdd.fecha_registro as text) as fecha_entrega,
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
                cana.descripcion  as cod_anatofarmacologico
            from
                esm_formula_externa a
                INNER JOIN esm_pendientes_por_dispensar c ON a.formula_id = c.formula_id
                LEFT JOIN planes p ON a.plan_id = p.plan_id
                INNER JOIN eps_afiliados_datos ead ON a.paciente_id = ead.afiliado_id
                AND a.tipo_id_paciente = ead.afiliado_tipo_id
                inner JOIN inventarios_productos w on w.codigo_producto = c.codigo_medicamento
                LEFT JOIN inv_med_cod_anatofarmacologico cana ON cana.cod_anatomofarmacologico = w.cod_anatofarmacologico
                LEFT JOIN inv_presentacioncomercial pr ON pr.presentacioncomercial_id = w.presentacioncomercial_id
                LEFT JOIN bodegas_documentos bdd on bdd.bodegas_doc_id = c.bodegas_doc_id
                and bdd.numeracion = c.numeracion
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
                and case
                    when '${obj.estadoFormula}' = '1' then c.sw_estado = '1'
                    else (
                        case
                            when '${obj.estadoFormula}' = '0' then c.sw_estado = '0'
                            else (
                                case
                                    when '${obj.estadoFormula}' = '2' then c.sw_estado = '2'
                                    else true
                                end
                            )
                        end
                    )
                end
        ) as a
        order by
        a.bodegas,
        a.formula_id;
        `;

        const query = knex.raw(sql);
        console.log("listarPendientes Query ------------------------ ", query.toString());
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
            .limit(1000);

        if (transaccion) query.transacting(transaccion);
        console.log("Query de listarOrdenes", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al obtener los traslados', null, null, transaccion);
    }
}

export default Query;
