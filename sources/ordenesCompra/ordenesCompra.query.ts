import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Settings from '../../lib/Settings';
import Constants from '../../lib/Constants';

class Query {

    Error: Error;
    Settings: any;
    Constants: any;
    Global: Global;
    knex: any = knex;

    constructor() {
        this.Error = new Error();
        this.Settings = Settings;
        this.Constants = Constants;
        this.Global = new Global();
    }


    async obtenerRegistrosRecepcion(fechaInicial: String, fechaFinal: String, filtro: String, page: number, pageSize: number) {

        const pagina = page || 1 // Puedes ajustar la variable según tu implementación
        const elementosPorPagina = pageSize  // Puedes ajustar la variable según tu implementación
        const offset = (pagina - 1) * elementosPorPagina

        let sql = `
            SELECT
                a.id,
                a.empresa_id,
                b.tipo_id_tercero AS tipo_id_empresa,
                b.id AS nit_empresa,
                b.razon_social AS nombre_empresa,
                a.codigo_proveedor_id,
                d.tipo_id_tercero AS tipo_id_proveedor,
                d.tercero_id AS tercero_id,
                d.nombre_tercero AS nombre_proveedor,
                d.direccion as direccion_proveedor,
                d.telefono AS telefono_proveedor,
                a.orden_pedido_id AS numero_orden,
                a.inv_transportador_id,
                e.descripcion AS nombre_transportadora,
                e.estado AS estado_transportadora,
                a.novedades_recepcion_id,
                f.codigo AS codigo_novedad,
                f.descripcion AS descripcion_novedad,
                f.estado AS estado_novedad,
                a.numero_guia,
                a.numero_factura,
                a.cantidad_cajas,
                a.cantidad_neveras,
                a.temperatura_neveras,
                a.contiene_medicamentos,
                a.contiene_dispositivos,
                a.estado,
                CASE
                    WHEN a.estado = '0' THEN 'Anulada'
                    WHEN a.estado = '1' THEN 'Activa'
                    WHEN a.estado = '2' THEN 'Finalizada'
                END AS descripcion_estado,
                TO_CHAR(a.fecha_recepcion, 'dd-mm-yyyy') AS fecha_recepcion,
                TO_CHAR(a.fecha_registro, 'dd-mm-yyyy') AS fecha_registro,
                TO_CHAR(a.hora_recepcion, 'HH24:MI:SS') AS hora_recepcion,
                a.observacion,
                (
                    SELECT
                        t.nombre_tercero
                    FROM
                        terceros t
                    WHERE
                        cop.tipo_id_tercero = t.tipo_id_tercero and cop.tercero_id = t.tercero_id
                ) AS destino
            FROM
                recepcion_mercancia AS a
            INNER JOIN
                empresas AS b
                    ON a.empresa_id = b.empresa_id
            INNER JOIN
                terceros_proveedores AS c
                    ON a.codigo_proveedor_id = c.codigo_proveedor_id
            INNER JOIN
                terceros AS d
                    ON c.tipo_id_tercero = d.tipo_id_tercero
                    AND c.tercero_id = d.tercero_id
            INNER JOIN
                inv_transportadoras AS e
                    ON a.inv_transportador_id = e.transportadora_id
            LEFT JOIN
                novedades_recepcion_mercancia AS f
                    ON a.novedades_recepcion_id = f.id
            LEFT JOIN compras_ordenes_pedidos cop on cop.orden_pedido_id = a.orden_pedido_id
            WHERE
                a.fecha_registro between :1 AND :2
                AND (
                    d.tercero_id ilike :3
                    OR d.nombre_tercero ilike :3
                    OR a.orden_pedido_id::varchar ilike :3
                    OR e.descripcion ilike :3
                    OR a.numero_guia ilike :3
                    OR a.numero_factura::varchar ilike :3
                )
            ORDER BY
                a.fecha_registro DESC
                limit ${elementosPorPagina}
                offset ${offset}`

        let query = knex.raw(sql, { 1: "" + fechaInicial + " 00:00:00", 2: "" + fechaFinal + " 23:59:00", 3: "%" + filtro + "%" });
        let result = await this.Global.builderSelectResponse(query, true)
        // console.log("obtenerRegistrosRecepcion Query ---------------------------------- ", query.toString())
        return this.Global.checkQueryAll(result)
    }

    async updateRecepcion(obj: any, transaccion = null) {
        let sql = " update recepcion_mercancia set temperatura_neveras = :2 where  id = :1 ; ";

        let query = knex.raw(sql, { 1: obj.recepcion_id, 2: obj.temperatura });
        if (transaccion)
            query.transacting(transaccion)
        // console.log("updateRecepcion Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query, true, transaccion);
        return this.Global.checkQueryAll(result, 'Se ha presentado un error al actualizar la recepcion de mercancia', null, null, transaccion);
    }

    async obtenerProductosRecepcion(recepcionId: String, ordenCompraId: String) {
        let sql = `
            SELECT
                a.id,
                a.recepcion_mercancia_id,
                b.orden_pedido_id AS numero_orden,
                a.codigo_producto,
                fc_descripcion_producto(a.codigo_producto) AS descripcion_producto,
                sum(d.numero_unidades::integer) AS cantidad_solicitada,
                sum(a.cantidad_recibida) AS cantidad_recibida,
                a.novedades_recepcion_id,
                e.codigo AS codigo_novedad,
                e.descripcion AS descripcion_novedad,
                e.estado AS estado_novedad,
                a.usuario_id,
                f.nombre AS nombre_usuario,
                a.fecha_registro,
                (SELECT
                    sum(a.cantidad_pendiente) AS cantidad_pendiente
                FROM
                    (SELECT
                        (copd.numero_unidades::integer - sum(recd.cantidad_recibida)) AS cantidad_pendiente
                    FROM recepcion_mercancia rec
                        INNER JOIN recepcion_mercancia_detalle recd ON rec.id =  recd.recepcion_mercancia_id
                        INNER JOIN compras_ordenes_pedidos cop on rec.orden_pedido_id = cop.orden_pedido_id
                        INNER JOIN compras_ordenes_pedidos_detalle copd on cop.orden_pedido_id = copd.orden_pedido_id
                        AND recd.codigo_producto = copd.codigo_producto
                    WHERE
                        rec.orden_pedido_id = :2
                        AND recd.codigo_producto = a.codigo_producto
                    GROUP BY copd.numero_unidades, rec.orden_pedido_id, recd.codigo_producto) AS a
                    ) AS cantidad_pendiente
            FROM recepcion_mercancia_detalle a
                INNER JOIN recepcion_mercancia b on a.recepcion_mercancia_id = b.id
                INNER JOIN compras_ordenes_pedidos c on b.orden_pedido_id = c.orden_pedido_id
                INNER JOIN compras_ordenes_pedidos_detalle d on c.orden_pedido_id = d.orden_pedido_id and a.codigo_producto = d.codigo_producto
                LEFT JOIN novedades_recepcion_mercancia e on a.novedades_recepcion_id = e.id
                INNER JOIN system_usuarios f on a.usuario_id = f.usuario_id
            WHERE
                a.recepcion_mercancia_id = :1
            GROUP BY a.id,
                a.recepcion_mercancia_id,
                b.orden_pedido_id,
                a.codigo_producto,
                fc_descripcion_producto(a.codigo_producto) ,
                a.cantidad_recibida,
                a.novedades_recepcion_id,
                e.codigo,
                e.descripcion,
                e.estado,
                a.usuario_id,
                f.nombre,
                a.fecha_registro`;

        const query_0 = knex.raw(sql, { 1: recepcionId, 2: ordenCompraId });
        // console.log(query_0.toString());
        const query = await query_0;
        return query;
    }

    async updateEstadoOrdenCompra(obj: any) {
        let sql_aux = " ";
        if (obj.estado === '3')
            sql_aux = " ,fecha_recibido = now() ";
        if (obj.estado === '4')
            sql_aux = " ,fecha_verificado = now() ";
        if (obj.estado === '6')
            sql_aux = " ,fecha_verificado = now() ";
        let sql = " UPDATE compras_ordenes_pedidos SET estado = :2 " + sql_aux + " WHERE orden_pedido_id = :1  ";
        const query_0 = knex.raw(sql, { 1: obj.idOrdenCompra, 2: obj.estado });
        // console.log("updateEstadoOrdenCompra query -------------------------- "/*,query_0.toString()*/);
        const query = await query_0;

        return query
    }

    async listarProveedores(obj: any) {
        let sql = `select
                        "ter" .*,
                        "p" .*,
                        "ter"."nombre_tercero" as "nombre_proveedor",
                        i.observacion_contrato
                    from
                        "terceros" as "ter"
                    inner join
                            "terceros_proveedores" as "p"
                                on
                        "ter"."tipo_id_tercero" = "p"."tipo_id_tercero"
                        and "ter"."tercero_id" = "p"."tercero_id"
                        and p.empresa_id = (
                        select
                            empresa_id
                        from
                            unidades_negocio
                        where
                            codigo_unidad_negocio = (
                            select
                                codigo_unidad_negocio
                            from
                                unidades_negocio
                            where
                                empresa_id = :2
                                and estado = '1'
                                    )
                                )
                    left join
                        (
                            select
                                bb.codigo_proveedor_id,
                                bb.observaciones as observacion_contrato
                            from
                                contratacion_produc_proveedor bb
                        ) as i
                        on p.codigo_proveedor_id = i.codigo_proveedor_id
                    where
                        (
                            "ter"."tipo_id_tercero" ilike :1
                            or "ter"."tercero_id" ilike :1
                            or "ter"."nombre_tercero" ilike :1
                            or "ter"."direccion" ilike :1
                            or "ter"."telefono" ilike :1
                        )
                    order by
                        "ter"."nombre_tercero" asc`;


        const query_0 = knex.raw(sql, { 1: "%" + obj.filtro + "%", 2: "" + obj.empresaId + "" });
        // console.log("listarProveedores Query ------------------- ", query_0.toString());
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarTransportadoras(obj: string) {
        let sql = `
            SELECT
                a.transportadora_id AS id,
                a.descripcion,
                a.placa_vehiculo AS placa,
                COALESCE(a.sw_solicitar_guia,'') AS sw_solicitar_guia,
                a.estado
            FROM inv_transportadoras a
            WHERE a.estado =  '1' AND descripcion ILIKE '%${obj}%'`
        // LIMIT 20`;

        const query_0 = knex.raw(sql);
        // console.log("listarTransportadoras ------------------------- ", query_0.toString());
        const query = await query_0;
        return query;
    }

    async listarNovedades() {
        let sql = `
            SELECT
                a.id,
                a.codigo,
                a.descripcion,
                a.estado,
                a.fecha_registro
            FROM novedades_recepcion_mercancia a
            WHERE a.estado='1'`;

        const query_0 = knex.raw(sql);
        // console.log("listarNovedades Query -------------------- "/*,query_0.toString()*/);
        // const query = await query_0;
        // return query;
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarOrdenesCompras(obj: any) {
        // console.log("CodigoProveedor.....", obj.codigo_proveedor_id);
        let where = `(
                SELECT
                    (copdt.total_unidades - copdt.total_unidades_recibidas) AS pendientes
                FROM (
                    SELECT
                        SUM(copd.numero_unidades) AS total_unidades,
                        SUM(COALESCE(copd.numero_unidades_recibidas,0)) AS total_unidades_recibidas
                    FROM
                        compras_ordenes_pedidos_detalle copd
                    WHERE
                        copd.orden_pedido_id = a.orden_pedido_id
                    ) AS copdt
                ) > 0
                AND a.orden_pedido_id::varchar ILIKE '%${obj.filtro}%'`;

        if (obj.bloquearestado === true) {
            where = `
                a.orden_pedido_id NOT IN (
                    SELECT
                        orden_pedido_id
                    FROM
                        compras_ordenes_pedidos
                    WHERE
                        estado = '0'
                )
                AND a.empresa_id_pedido = '${obj.empresaId}'
                AND a.centro_utilidad_pedido = '${obj.centroUtilidad}'`;
        }

        let sql = `
            SELECT
                a.orden_pedido_id AS numero_orden,
                a.empresa_id,
                d.tipo_id_tercero AS tipo_id_empresa,
                d.id AS nit_empresa,
                d.razon_social AS nombre_empresa,
                a.codigo_proveedor_id,
                c.tipo_id_tercero AS tipo_id_proveedor,
                c.tercero_id AS nit_proveedor,
                c.nombre_tercero AS nombre_proveedor,
                c.direccion AS direccion_proveedor,
                c.telefono AS telefono_proveedor,
                a.estado,
                CASE
                    WHEN a.estado = '0' THEN 'Ingresada en bodega'
                    WHEN a.estado = '1' THEN 'Activa'
                    WHEN a.estado = '2' THEN 'Anulado'
                    WHEN a.estado = '3' THEN 'Recibida en bodega'
                    WHEN a.estado = '4' THEN 'Verificada en bodega'
                END AS descripcion_estado,
                a.sw_orden_compra_finalizada,
                CASE
                    WHEN a.sw_orden_compra_finalizada = '0' THEN 'En Proceso ...'
                    WHEN a.sw_orden_compra_finalizada = '1' THEN 'Finalizada'
                END AS estado_digitacion,
                a.observacion,
                f.codigo_unidad_negocio,
                f.imagen,
                f.descripcion AS descripcion_unidad_negocio,
                a.usuario_id,
                e.nombre AS nombre_usuario,
                TO_CHAR(a.fecha_orden,'dd-mm-yyyy') AS fecha_registro,
                coalesce(To_char(a.fecha_recibido,'dd-mm-yyyy'),'') AS fecha_recibido,
                coalesce(To_char(a.fecha_verificado,'dd-mm-yyyy'),'') AS fecha_verificado,
                CASE
                    WHEN COALESCE (g.orden_pedido_id,0) = 0 then 0 else 1
                END AS tiene_ingreso_temporal,
                a.fecha_ingreso
                FROM
                    compras_ordenes_pedidos a
                    INNER JOIN
                        terceros_proveedores b on a.codigo_proveedor_id = b.codigo_proveedor_id
                    INNER JOIN
                        terceros c on b.tipo_id_tercero = c.tipo_id_tercero and b.tercero_id=c.tercero_id
                    INNER JOIN
                        empresas d on a.empresa_id = d.empresa_id
                    INNER JOIN
                        system_usuarios e on a.usuario_id = e.usuario_id
                    LEFT JOIN
                        unidades_negocio f on a.codigo_unidad_negocio = f.codigo_unidad_negocio
                    LEFT JOIN (
                        SELECT
                            aa.orden_pedido_id
                        FROM
                            inv_bodegas_movimiento_tmp_ordenes_compra aa
                        ) AS g on a.orden_pedido_id = g.orden_pedido_id
                WHERE
                    ${where}
                    AND a.codigo_proveedor_id = :1
                ORDER BY 1 DESC
                LIMIT 10`;

        const query_0 = knex.raw(sql, { 1: obj.codigo_proveedor_id });
        // console.log("listarOrdenesCompras Query ------------------------ "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    //-----Se le realizan cambios
    async listarOrdenes(obj: any) {
        let sql = `
        select
        "a".*,
        (SELECT
            count(bbb.item_id)
        FROM
            compras_ordenes_pedidos_detalle aaa
        INNER JOIN
            novedades_ordenes_compras bbb
                ON aaa.item_id = bbb.item_id
        WHERE
            aaa.orden_pedido_id = a.numero_orden)::integer as total_novedades,
        (SELECT
            count(ccc.id)
        FROM
            compras_ordenes_pedidos_detalle aaa
        INNER JOIN
            novedades_ordenes_compras bbb
                ON aaa.item_id = bbb.item_id
        INNER JOIN
            archivos_novedades_ordenes_compras ccc
                ON bbb.id = ccc.novedad_orden_compra_id
        WHERE
            aaa.orden_pedido_id = a.numero_orden        )::integer as total_archivos
    from
        (select
            "a"."orden_pedido_id" as "numero_orden",
            case
                when coalesce(( select
                        orden_pedido_id
                    from
                        inv_recepciones_parciales
                    where
                        orden_pedido_id = a.orden_pedido_id limit 1),
                    0)= 0 then 0
                when coalesce(( select
                        orden_pedido_id
                    from
                        inv_bodegas_movimiento_tmp_ordenes_compra
                    where
                        orden_pedido_id = a.orden_pedido_id limit 1),
                    0)= 0 then 0
                else 1
            end as estado_ingreso,
            "a"."empresa_id",
            to_char(fecha_ingreso,
                'DD-MM-YYYY') as fecha_ingreso,
            "d"."tipo_id_tercero" as "tipo_id_empresa",
            REGEXP_REPLACE("m"."id", '', '', 'g') as "nit_empresa",
            "d"."razon_social" as "nombre_empresa",
            "a"."codigo_proveedor_id",
            "c"."tipo_id_tercero" as "tipo_id_proveedor",
            "c"."tercero_id" as "nit_proveedor",
            "c"."nombre_tercero" as "nombre_proveedor",
            "c"."direccion" as "direccion_proveedor",
            "c"."telefono" as "telefono_proveedor",
            "a"."estado",
            CASE
                    WHEN a.estado = '0' THEN 'INGRESADA EN BODEGA'
                    WHEN a.estado = '1' THEN 'ACTIVA'
                    WHEN a.estado = '2' THEN 'ANULADO'
                    WHEN a.estado = '3' THEN 'RECIBIDA EN BODEGA'
                    WHEN a.estado = '4' THEN 'VERIFICADA EN BODEGA'
                    WHEN a.estado = '5' THEN 'BLOQUEADA'
                    WHEN a.estado = '6' THEN 'VERIFICADO CON PDT'
            end as descripcion_estado,
            a.sw_orden_compra_finalizada,
            case
                when a.sw_orden_compra_finalizada = '0' then 'En Proceso ...'
                when a.sw_orden_compra_finalizada = '1' then 'Finalizada'
            end as estado_digitacion,
            "a"."observacion",
            "f"."codigo_unidad_negocio",
            "f"."imagen",
            "f"."descripcion" as "descripcion_unidad_negocio",
            "a"."usuario_id",
            "e"."nombre" as "nombre_usuario",
            To_char(a.fecha_orden,
                'dd-mm-yyyy') as fecha_registro,
            coalesce(To_char(a.fecha_recibido,
                'dd-mm-yyyy'),
                '') as fecha_recibido,
            coalesce(To_char(a.fecha_verificado,
                'dd-mm-yyyy'),
                '') as fecha_verificado,
            case
                when coalesce (g.orden_pedido_id,
                0)= 0 then 0
                else 1
            end as tiene_ingreso_temporal,
            coalesce(case
                    when (date_part('day',
                    age(now(),
                    a.fecha_orden)) > 5)
                    and (a.fecha_ingreso is null) then '1'
                end ,
                '0') as alerta_ingreso,
            "h"."descripcion" as "nombre_bodega",
            td.direccion as direccion_destino,
            td.nombre_tercero as nombre_destino,
            "i"."observacion_contrato",
            'dft_action' as opciones
        from
            "compras_ordenes_pedidos" as "a"
        inner join
            "terceros_proveedores" as "b"
                on "a"."codigo_proveedor_id" = "b"."codigo_proveedor_id"
                and b.empresa_id = :4
        inner join
            "terceros" as "c"
                on "b"."tipo_id_tercero" = "c"."tipo_id_tercero"
                and "b"."tercero_id" = "c"."tercero_id"
        inner join
            "empresas" as "d"
                on "a"."empresa_id" = "d"."empresa_id"
        inner join
            "system_usuarios" as "e"
                on "a"."usuario_id" = "e"."usuario_id"
        left join
            "unidades_negocio" as "f"
                on "a"."codigo_unidad_negocio" = "f"."codigo_unidad_negocio"
		left join "terceros" AS "td"
                        on "a"."tipo_id_tercero" = "td"."tipo_id_tercero"
                        and "a"."tercero_id" = "td"."tercero_id"
		left join "empresas" as "m"
                on "f"."empresa_id" = "m"."empresa_id"
		left join (
                   select
                   		"bb"."codigo_proveedor_id",
	               		"bb"."observaciones" as "observacion_contrato"
                   from
                       "contratacion_produc_proveedor" as "bb" ) as "i"
              on "a"."codigo_proveedor_id" = "i"."codigo_proveedor_id"
        left join
            (
                select
                    "aa"."orden_pedido_id"
                from
                    "inv_bodegas_movimiento_tmp_ordenes_compra" as "aa"
            ) as "g"
                on "a"."orden_pedido_id" = "g"."orden_pedido_id"
        left join
            "bodegas" as "h"
                on "h"."empresa_id" = "a"."empresa_id_pedido"
                and "h"."centro_utilidad" = "a"."centro_utilidad_pedido"
                and "h"."bodega" = "a"."bodega_pedido"
        where
            "a"."fecha_orden" between (:1) and (:2)
            and "a"."sw_unificada" = '0'
            and (`;
        if (obj.tipoBusqueda == 4) {
            sql += `date_part('day',age(now(), a.fecha_orden)) > 5
                        AND a.fecha_ingreso IS NULL
                        AND (
                            c.tercero_id ilike :3
                            OR c.nombre_tercero ilike :3
                            OR d.razon_social ilike :3
                            OR a.orden_pedido_id::varchar ilike :3
                        )`;
        }
        if (obj.tipoBusqueda == 3) {
            sql += `d.razon_social ilike :3`;
        }
        if (obj.tipoBusqueda == 2) {
            sql += `c.tercero_id ilike :3
                         OR c.nombre_tercero ilike :3`;
        }
        if (obj.tipoBusqueda == 1) {
            sql += `a.orden_pedido_id::varchar ilike :3`;
        }
        sql += `)
                ORDER BY 1 DESC LIMIT '50') AS "a"`;

        const query_0 = knex.raw(sql, { 1: "" + obj.fechaInicial + " 00:00:00", 2: "" + obj.fechaFinal + " 23:59:00", 3: "%" + obj.terminoBusqueda + "%", 4: "" + obj.empresaId + "" });
        // const query = await query_0;
        console.log("listarOrdenes Query --------------------------------------------------- ", query_0.toString());
        return await this.Global.rawSelectResponse(query_0);
    }



    async listarUndNegocios(obj: any) {

        let filtro = ``;



        if (obj.unidad_negocio != undefined) {
            filtro = `and codigo_unidad_negocio = :2`
        } else {
            filtro = `and empresa_id = :1`
        }
        let sql = `
        SELECT
        codigo_unidad_negocio,
        descripcion,
        imagen
        FROM
        unidades_negocio
        WHERE
        estado = '1'
        ${filtro}
        ORDER BY
        codigo_unidad_negocio asc`;

        const query_0 = knex.raw(sql, { 1: "" + obj.empresaId + "", 2: obj.unidad_negocio });
        // console.log("listarUndNegocios --------"/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarBodegas(obj: string) {
        let sql = `
            SELECT
                tipo_id_tercero,
                tercero_id,
                direccion,
                nombre_tercero,
                telefono
            FROM
                terceros
            WHERE tercero_id ILIKE '%${obj}%'
            or nombre_tercero ILIKE '%${obj}%'`;

        const query_0 = knex.raw(sql);
        // console.log("listarBodegas Query ---------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarLaboratorios(filtro: string) {
        let sql = `
            SELECT
                laboratorio_id,
                descripcion
            FROM
                inv_laboratorios
            WHERE
                estado = '1'
                AND descripcion ilike '%${filtro}%'`;

        const query_0 = knex.raw(sql);
        // console.log("listarLaboratorios query ----------------------- "/*,query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }




    //------Nuevos Query

    async listaDetalleOrdenCompra(obj: any) {
        let sql = `
            select
                *
            from
                (
                    select
                    a.item_id,
                    h.item_id_compras,
                    e.orden_pedido_id as numero_orden,
                    a.codigo_producto,
                    fc_descripcion_producto(a.codigo_producto) as descripcion_producto,
                    a.numero_unidades :: integer as cantidad_solicitada,
                    a.numero_unidades_recibidas :: integer as cantidad_recibida,
                    (a.numero_unidades - coalesce(a.numero_unidades_recibidas, 0)) :: integer as cantidad_pendiente,
                    a.valor,
                    a.porc_iva,
                    (a.numero_unidades :: integer * a.valor) as subtotal,
                    ((a.porc_iva / 100) * (a.numero_unidades :: integer * a.valor)) as valor_iva,
                    ((a.numero_unidades :: integer * a.valor) + ((a.porc_iva / 100) * (a.numero_unidades :: integer * a.valor))) as total,
                    e.estado,
                    f.politicas_producto,
                    prodfoc.sw_autorizado,
                    e.observacion,
                    a.numero_unidades,
                    numero_unidades_recibidas,
                    a.lote_temp,
                    a.fecha_vencimiento_temp,
                    e.empresa_id_pedido,
                    e.centro_utilidad_pedido,
                    e.bodega_pedido,
                    e.codigo_unidad_negocio,
                    un.descripcion,
                    e.codigo_unidad_negocio || ' - ' || un.descripcion as descripcion_un,
                    e.tipo_id_tercero,
                    e.tercero_id,
                    tt.nombre_tercero || ' - ' || tt.direccion as descripcion_bdga,
                    e.codigo_proveedor_id,
                    t.nombre_tercero,
                    f.condicion1,
                    f.condicion2,
                    f.negociacion
                from
                    compras_ordenes_pedidos e
                inner join unidades_negocio as un
                    on e.codigo_unidad_negocio = un.codigo_unidad_negocio
                inner join terceros_proveedores as tp
                    on tp.codigo_proveedor_id = e.codigo_proveedor_id
                inner join terceros as t
                    on t.tercero_id = tp.tercero_id
                    and t.tipo_id_tercero = tp.tipo_id_tercero
                left join compras_ordenes_pedidos_detalle a
                    on a.orden_pedido_id = e.orden_pedido_id
                    and a.estado = '1'
                left join terceros as tt
                	on tt.tipo_id_tercero = e.tipo_id_tercero
                	and tt.tercero_id = e.tercero_id
                left join
                    inv_bodegas_movimiento_tmp_ordenes_compra as g
                        on(a.orden_pedido_id = g.orden_pedido_id)
                left join
                    inv_bodegas_movimiento_tmp_d as h
                        on(h.usuario_id = g.usuario_id
                        and h.doc_tmp_id = g.doc_tmp_id
                        and a.codigo_producto = h.codigo_producto
                        and a.item_id = h.item_id_compras)
                left join
                    (select
                        a.codigo_proveedor_id ,
                        b.codigo_producto ,
                        c.politica as politicas_producto,
                        b.valor_pactado,
                        b.condicion1,
                        b.condicion2,
	                    b.negociacion
                    from
                        contratacion_produc_proveedor a
                    inner join
                        contratacion_produc_prov_detalle b
                            on
                        a.contratacion_prod_id = b.contratacion_prod_id
                    left join
                        contratacion_produc_proveedor_politicas c
                            on
                        b.contrato_produc_prov_det_id = c.contrato_produc_prov_det_id) as f
                            on
                        e.codigo_proveedor_id = f.codigo_proveedor_id
                        and a.codigo_producto = f.codigo_producto
                    left join
                        compras_ordenes_pedidos_productosfoc prodfoc
                        on(e.orden_pedido_id = prodfoc.orden_pedido_id
                            and a.codigo_producto = prodfoc.codigo_producto
                            and prodfoc.empresa_id = e.empresa_id
                            and prodfoc.sw_autorizado = '0'
                            and a.item_id = prodfoc.item_id)) as a
                where
                    a.numero_orden = :1
                    --and (a.codigo_producto ilike '%%' or a.descripcion_producto ilike '%%');
                    `

        let parametros = {
            1: "" + obj.numeroOrden + ""
            // 1: "234138"
        };

        const query_0 = knex.raw(sql, parametros);
        // console.log("consultaDetalleOrdenCompra Query ------------------------- ", query_0.toString());
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarAllProductsOrdenes(obj: any) {

        let sql = `
            SELECT
                e.descripcion AS descripcion_grupo,
                d.descripcion AS descripcion_clase,
                c.descripcion AS descripcion_subclase,
                a.codigo_producto,
                fc_descripcion_producto(a.codigo_producto) AS descripcion_producto,
                a.porc_iva AS iva,
                e.sw_medicamento,
                CASE
                    WHEN COALESCE (aa.valor_pactado,
                    0)=0 then round((b.costo_ultima_compra)/((COALESCE(a.porc_iva,
                    0)/100)+1),
                    2)::FLOAT
                    else aa.valor_pactado::FLOAT
                END AS costo_ultima_compra,
                CASE
                    WHEN COALESCE (aa.valor_pactado,
                    0)=0 then 0
                    else 1
                END AS tiene_valor_pactado,
                null as cantidad,
                trim(a.cantidad) as cantidades,
                f.descripcion AS presentacion,
                a.sw_regulado,
                b.precio_regulado,
                to_char(b.precio_regulado,
                    'LFM9,999,999,999.00') as precio_regulado_str,
                a.estado_invima as codigo_invima,
                ei.estado as estado_invima,
                a.estado
            FROM
                inventarios_productos AS a
            INNER JOIN
                inventarios AS b
                    on a.codigo_producto = b.codigo_producto
            INNER JOIN
                inv_subclases_inventarios AS c
                    on a.subclase_id = c.subclase_id
                    and a.clase_id = c.clase_id
                    and a.grupo_id = c.grupo_id
            INNER JOIN
                inv_clases_inventarios AS d
                    on c.clase_id = d.clase_id
                    and c.grupo_id = d.grupo_id
            INNER JOIN
                inv_grupos_inventarios AS e
                    ON d.grupo_id = e.grupo_id
            INNER JOIN
                inv_presentacioncomercial AS f
                    ON a.presentacioncomercial_id = f.presentacioncomercial_id
            LEFT JOIN
                (
                    SELECT
                        b.codigo_producto,
                        b.valor_pactado
                    FROM
                        contratacion_produc_proveedor AS a
                    INNER JOIN
                        contratacion_produc_prov_detalle AS b
                            ON a.contratacion_prod_id = b.contratacion_prod_id
                    WHERE
                        a.empresa_id = :1
                        and a.codigo_proveedor_id = :4
                ) AS aa
                ON a.codigo_producto = aa.codigo_producto
            LEFT JOIN
                estados_invima as ei
                on ei.id = a.estado_invima
            WHERE
                b.empresa_id = :1
                `;
        if (obj.laboratorioId != "" && obj.laboratorioId != undefined && obj.laboratorioId != null) {
            sql += `AND a.clase_id = :3`;
        } if (obj.tipoBusqueda == "1" || obj.tipoBusqueda == undefined) {
            sql += `
                AND(
                    a.descripcion ilike :2 OR
                    a.codigo_producto ilike :2)
                    LIMIT '25'`;
        } if (obj.tipoBusqueda == "2") {
            sql += `
                AND(
                    c.descripcion ilike :2)
                    LIMIT '25'`;
        }



        let parametros = {
            1: "" + obj.empresaId + "",
            2: "%" + obj.terminoBusqueda + "%",
            3: "" + obj.laboratorioId + "",
            4: "" + obj.proveedorId + ""
        };

        const query_0 = knex.raw(sql, parametros);
        // console.log("listarAllProductsOrdenes Query ---------------------------"/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async insertarOrdenCompraDetalle(obj: any) {
        let sql = `select
        max(orden_pedido_id) +1 as orden_pedido_id
        from compras_ordenes_pedidos`;

        const query_0 = knex.raw(sql)
        const query = await query_0
        let ordenPedidoId = query.rows[0].orden_pedido_id


        let sql2 = `INSERT INTO
                        compras_ordenes_pedidos (
                            orden_pedido_id,
                            codigo_proveedor_id,
                            empresa_id,
                            fecha_orden,
                            usuario_id,
                            estado,
                            codigo_unidad_negocio,
                            observacion,
                            empresa_id_pedido,
                            centro_utilidad_pedido,
                            bodega_pedido`
        if (obj.terceroId != undefined) {
            sql2 += `,
                                    tercero_id,
                                    tipo_id_tercero)
                                VALUES(:1, :2, :3, :4, :5, :6, :7, :8, :9, :10, :11, :12, :13)`;
        } else {
            sql2 += `)
                                VALUES(:1, :2, :3, :4, :5, :6, :7, :8, :9, :10, :11)`
        }

        let parametros = {
            1: ordenPedidoId,
            2: obj.codigoProveedorId,
            3: obj.empresaId,
            4: obj.fechaOrden,
            5: obj.usuarioId,
            6: obj.estado,
            7: obj.negocioSeleccionado,
            8: obj.observacion,
            9: obj.empresaIdPedido,
            10: obj.centroUtilidadPedido,
            11: obj.bodegaPedido,
            12: obj.terceroId,
            13: obj.tipoTerceroId
        }

        const query_1 = knex.raw(sql2, parametros);
        // console.log("insertarOrdenCompraDetalle Query ------------------------------------ "/*, query_1.toString()*/);;
        const query1 = await query_1;


        return ordenPedidoId;
    }

    async insertarProductoOrdenCompra(obj: any, transaccion = null) {

        let sql = `INSERT INTO
                        compras_ordenes_pedidos_detalle (
                            orden_pedido_id,
                            codigo_producto,
                            numero_unidades,
                            valor,
                            porc_iva,
                            estado,
                            lote_temp,
                            fecha_vencimiento_temp)
                        VALUES ( :1, :2, :3, :4, :5, 1, :6, :7 );`

        let parametros = {
            1: obj.ordenPedidoId,
            2: obj.productoId,
            3: obj.cantidad,
            4: obj.valor,
            5: obj.iva,
            6: null,
            7: null
        }

        let query = knex.raw(sql, parametros)
        if (transaccion)
            query.transacting(transaccion);
        let result = await this.Global.builderSelectResponse(query, true, transaccion);
        return this.Global.checkQueryAll(result, 'Error al insertar detalle de la orden de compra', null, null, transaccion);
         
    }

    async updateDetalleOrdenCompra(obj: any) {
        let sql = `
            UPDATE
                compras_ordenes_pedidos_detalle
            SET numero_unidades = :4,
                valor = :5
            where item_id = :1
                and orden_pedido_id = :2
                and codigo_producto = :3`;

        let parametros = {
            1: obj.itemId,
            2: obj.ordenPedidoId,
            // 2: "234138",
            3: obj.codigoProducto,
            4: obj.cantidadSolicitada,
            5: obj.ultimaCompra
        }

        const query_0 = knex.raw(sql, parametros);
        // console.log("updateDetalleOrdenCompra Query ------------------------- "/*, query_0.toString()*/);
        const query = await query_0;

        return query;
    }

    async eliminarProductoOrdenCompra(obj: any) {

        let sql = `
            DELETE
            FROM compras_ordenes_pedidos_detalle
            WHERE item_id = :1
               AND orden_pedido_id = :2
               AND codigo_producto = :3`

        let parametros = {
            1: obj.itemId,
            2: obj.ordenPedidoId,
            // 2: "234138",
            3: obj.codigoProducto
        };

        const query_0 = knex.raw(sql, parametros);
        // console.log("eliminarProductoOrdenCompra Query ------------------------- "/*, query_0.toString()*/);
        const query = await query_0;
        return query;
    }

    async insertarOrdenCompraLogs(obj: any) {

        let codigo_producto = "";

        if (obj.codigo_Producto == undefined) {
            codigo_producto = null
        } else {
            codigo_producto = obj.codigo_Producto
        }

        let sql = `
            INSERT INTO
                log_ordenes_compra(
                    accion,
                    actual,
                    anterior,
                    detalle,
                    fecha,
                    orden_compra_id,
                    tabla,
                    usuario_id,
                    codigo_producto)
                VALUES ( :1, :2, :3, :4, current_timestamp, :6, :7, :8, :9 )`

        let parametros = { 1: obj.accion, 2: obj.actual, 3: obj.anterior, 4: obj.detalle, 5: obj.fecha, 6: obj.orden_compra_id, 7: obj.tabla, 8: obj.usuario_id, 9: codigo_producto }

        const query_0 = knex.raw(sql, parametros);
        // console.log("insertarOrdenCompraLogs Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarLogsOrdenesCompras(obj: any) {
        let sql = `
            select
                "orden_compra_id",
                "codigo_producto",
                case
                    when a.codigo_producto != '' then a.codigo_producto
                    else 'N/A'
                end as producto,
                case
                    when accion = '0' then 'DELETE'
                    when accion = '1' then 'INSERT'
                    when accion = '2' then 'UPDATE'
                end as accion,
                "detalle",
                "b"."nombre",
                to_char(fecha,
                    'dd-MM-yyyy HH:MI:ss')as fecha,
                "tabla",
                replace(replace(replace(replace(anterior, '{', ''),'}', ''), '"', ''),':', ' : ') as anterior,
                replace(replace(replace(replace(actual, '{', ''),'}', ''), '"', ''),':', ' : ') as actual,
                (
                select
                    su.nombre
                from
                    system_usuarios as su
                where
                    su.usuario_id = a.usuario_id ) as usuario
            from
                "log_ordenes_compra" as "a"
            inner join
                    "system_usuarios" as "b"
                        on
                "a"."usuario_id" = "b"."usuario_id"
            where
                "a"."orden_compra_id" = :1`

        let parametros = { 1: obj.numeroOrden };

        const query_0 = knex.raw(sql, parametros);
        // console.log("listarLogsOrdenesCompras Query ---------------------------------- "/*, query_0.toString()*/);

        return await this.Global.rawSelectResponse(query_0);
    }

    async listarOrdenCompra(obj: any) {
        let sql = `SELECT
                a.orden_pedido_id as numero_orden,
                a.empresa_id,
                a.codigo_proveedor_id,
                a.tipo_id_tercero as tipo_id_destino,
                a.tercero_id as id_destino,
                td.direccion as direccion_destino,
                td.nombre_tercero as nombre_destino,
                e.tipo_id_tercero,
                e.tercero_id,
                e.nombre_tercero,
                e.direccion,
                e.telefono,
                a.codigo_unidad_negocio,
                d.descripcion,
                d.imagen,
                a.estado,
                j.id as nit,
                CASE
                    WHEN a.estado = '0' THEN 'Ingresada en bodega'
                    WHEN a.estado = '1' THEN 'Activa'
                    WHEN a.estado = '2' THEN 'Anulado'
                    WHEN a.estado = '3' THEN 'Recibida en bodega'
                    WHEN a.estado = '4' THEN 'Verificada en bodega'
                    WHEN a.estado = '5' THEN 'Bloqueada'
                    WHEN a.estado = '6' THEN 'Verificado con Pdt'
                END as descripcion_estado,
                a.sw_orden_compra_finalizada,
                CASE
                    WHEN a.sw_orden_compra_finalizada = '0' THEN 'En Proceso ...'
                    WHEN a.sw_orden_compra_finalizada = '1' THEN 'Finalizada'
                END as estado_digitacion,
                i.observacion_contrato,
                a.observacion,
                a.usuario_id,
                c.nombre,
                h.subtotal,
                h.valor_iva,
                h.total,
                To_char(a.fecha_orden,
                'dd-mm-yyyy') as fecha_registro,
                coalesce(To_char(a.fecha_recibido,
                'dd-mm-yyyy'),
                '') as fecha_recibido,
                coalesce(To_char(a.fecha_verificado,
                'dd-mm-yyyy'),
                '') as fecha_verificado,
                CASE
                    WHEN COALESCE (g.orden_pedido_id,
                    0) = 0 then 0
                    else 1
                end as tiene_ingreso_temporal,
                k.bodega as bodega_destino,
                k.empresa_id as empresa_destino,
                k.centro_utilidad as centro_utilidad_destino,
                l.descripcion as descripcion_bodega_destino,
                l.ubicacion as ubicacion_bodega_destino,
                m.id as unidad_negocio_nit
            FROM
                compras_ordenes_pedidos a
            INNER JOIN
                empresas j
                    ON j.empresa_id=a.empresa_id
            inner join
                terceros_proveedores b
                    on a.codigo_proveedor_id = b.codigo_proveedor_id
                    and b.empresa_id  = :2
            inner join
                terceros e
                    on b.tipo_id_tercero = e.tipo_id_tercero
                    and b.tercero_id = e.tercero_id
            inner join
                system_usuarios c
                    on a.usuario_id = c.usuario_id
            left join
                unidades_negocio d
                    on a.codigo_unidad_negocio = d.codigo_unidad_negocio
            left join
                empresas as m
                    on d.empresa_id = m.empresa_id
            left join
                (
                    select
                        aa.orden_pedido_id
                    from
                        inv_bodegas_movimiento_tmp_ordenes_compra aa
                ) as g
                    on a.orden_pedido_id = g.orden_pedido_id
            left join
                (
            select
                aa.numero_orden,
                SUM(subtotal) AS subtotal,
                SUM(valor_iva) AS valor_iva,
                SUM(total) AS total
            from
                (                        select
                    a.orden_pedido_id as numero_orden,
                    (a.numero_unidades::integer * a.valor) as subtotal,
                    ((a.porc_iva / 100) * (a.numero_unidades::integer * a.valor)) as valor_iva,
                    ((a.numero_unidades::integer * a.valor) + ((a.porc_iva / 100) * (a.numero_unidades::integer * a.valor))) as total
                from
                    compras_ordenes_pedidos_detalle as a                    ) aa
            GROUP BY
                1                ) as h
                    on a.orden_pedido_id = h.numero_orden
            left join
                (
                    select
                        bb.codigo_proveedor_id,
                        bb.observaciones as observacion_contrato
                    from
                        contratacion_produc_proveedor bb
                ) as i
                    on a.codigo_proveedor_id = i.codigo_proveedor_id
            left join
                compras_ordenes_destino k
                    on k.orden_compra_id = a.orden_pedido_id
            left join
                bodegas l
                    on l.bodega = k.bodega
                    and l.empresa_id = k.empresa_id
                    and l.centro_utilidad = k.centro_utilidad
            left join
                terceros td
                    on a.tipo_id_tercero = td.tipo_id_tercero
                    and a.tercero_id = td.tercero_id
            WHERE
                a.orden_pedido_id = :1`;

        let parametros = { 1: obj.numeroOrden, 2: obj.empresaId };

        const query_0 = knex.raw(sql, parametros);
        // console.log("listarOrdenCompra Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarBodegasPedidos(obj: any) {

        let estado = '1';

        let sql = `select
                "a"."empresa_id",
                "a"."centro_utilidad" as "centro_utilidad_id",
                "a"."bodega" as "bodega_id",
                "a"."orden",
                "a"."tercero_id",
                "a"."codigo_unidad_negocio",
                "a"."codigo_proveedor_id",
                "a"."bodegas_doc_id"
            from
                "bodegas_pedidos" as "a"
            where
                "a"."estado" = :1
                and "a"."sw_modulo" = :2
            order by
                orden desc`;

        let parametros = {
            1: estado,
            2: obj.sw_modulo
        }

        const query_0 = knex.raw(sql, parametros);
        // console.log("listarBodegasPedidos Query ------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async obtenerProveedorPorCodigo(obj: any) {
        let sql = ` select
            a.codigo_proveedor_id,
            b.tipo_id_tercero,
            b.tercero_id,
            b.nombre_tercero as nombre_proveedor,
            b.direccion,
            b.telefono
            from terceros_proveedores a
            inner join terceros b on a.tipo_id_tercero = b.tipo_id_tercero and a.tercero_id = b.tercero_id
            where a.codigo_proveedor_id = :1
            and a.empresa_id = :2` ;

        let parametros = {
            1: obj.codigo_proveedor_id,
            2: obj.empresa_id
        }

        const query_0 = knex.raw(sql, parametros);
        console.log("obtenerProveedorPorCodigo Query ------------------------- ", query_0.toString());
        const query = await query_0
        return query;

    }


    async agruparOrdenes(params: any) {

        let that = this;
        let ordenes = {};
        let obj = { datos: params.ordenes, ordenes: ordenes, empresa_id: params.empresa_id, usuario_id: params.usuario_id, tercero: params.tercero };

        const ordenesAgrupadas = await this.__agruparOrdenes(obj)

        return ordenesAgrupadas;

    }

    async __agruparOrdenes(params: any) {

        let lengthDatos = params.datos.length
        let count = 0
        let tercero = params.tercero;

        while (count < lengthDatos) {

            count++

            params.orden = params.datos[0];

            params.orden.__rownum__ = params.datos.indexOf(params.orden);
            params.orden.empresa_id = params.empresa_id;

            let ordenValidada = await this.__validarFilaOrden(params);

            let _orden = params.ordenes[params.orden.codigo_proveedor + "_" + params.orden.unidad_negocio];
            params.orden = ordenValidada;


            //Valida si no existe el grupo de codigo_proveedor y unidad de negocio, para crearlo
            if (!_orden) {
                _orden = {};
                _orden.detalle = [];
                _orden.proveedor_id = ordenValidada.proveedor_id;
                _orden.proveedor_tipo_id = ordenValidada.proveedor_tipo_id;
                _orden.codigo_unidad_negocio = ordenValidada.codigo_unidad;
                _orden.empresa_id = params.empresa_id;
                _orden.usuario_id = params.usuario_id;
                _orden.observacion = params.orden.observacion;
                _orden.codigo_proveedor = params.orden.codigo_proveedor;
                _orden.nombre_proveedor = params.orden.nombre_proveedor;

                params.ordenes[params.orden.codigo_proveedor + "_" + params.orden.unidad_negocio] = _orden;
            }

            params.ordenes[params.orden.codigo_proveedor + "_" + params.orden.unidad_negocio].tipo_id_tercero = (tercero != null)? tercero.tipo_id_tercero:null;
            params.ordenes[params.orden.codigo_proveedor + "_" + params.orden.unidad_negocio].tercero_id = (tercero != null)? tercero.tercero_id:null;

            params.ordenes[params.orden.codigo_proveedor + "_" + params.orden.unidad_negocio].detalle.push(params.orden);
            params.datos.splice(0, 1);

            if (count == lengthDatos) {
                return params.ordenes
            }
        }
    }



    async __validarFilaOrden(params: any) {
        if (!params.orden.codigo_proveedor || params.orden.unidad_negocio === undefined || params.orden.unidad_negocio === null || !params.orden.codigo_producto ||
            !params.orden.costo || !params.orden.cantidad || !params.orden.observacion) {
            return { error: true, msj: "Los campos son requeridos para todas las filas, producto " + params.orden.codigo_producto };
        }

        let error = " Codigo producto: " + params.orden.codigo_producto + " y codigo proveedor: " + params.orden.codigo_proveedor;

        let costo = params.orden.costo;
        let cantidad = params.orden.cantidad;
        let reg = /^-?\d+\.?,?\d*$/;

        if (!reg.test(costo) || !reg.test(cantidad) || parseInt(costo) <= 0 || parseInt(cantidad) <= 0) {
            return { error: true, msj: "La cantidad o costo no son validos." + error };
        }

        const obj = {
            empresa_id: params.orden.empresa_id,
            unidad_negocio: params.orden.unidad_negocio
        }

        let uniada_negocio = await this.listarUndNegocios(obj);
        uniada_negocio = uniada_negocio.payload

        if (uniada_negocio.length === 0) {
            throw "No se encontro la unidad de negocio" + error;
        } else {
            params.orden.codigo_unidad = uniada_negocio[0].codigo_unidad_negocio;
            const obj2 = {
                codigo_proveedor_id: params.orden.codigo_proveedor,
                empresa_id: params.empresa_id
            }
            let obtenerProveedor = await this.obtenerProveedorPorCodigo(obj2);
            obtenerProveedor = obtenerProveedor.rows
            if (obtenerProveedor.length === 0) {
                throw "No se encontro el proveedor" + error;
            } else {
                params.orden.proveedor_id = obtenerProveedor[0].tercero_id;
                params.orden.proveedor_tipo_id = obtenerProveedor[0].tipo_id_tercero;
                params.orden.nombre_proveedor = obtenerProveedor[0].nombre_proveedor;
                return params.orden
            }
        }

    }

    async __gestionarOrdenesAgrupadas(params: any, transaccion = null) {

        let lengthParams = Object.keys(params.ordenes).length
        let encabezado;
        let count = 0


        while (count < lengthParams) {


            let ordenes = params.ordenes;

            let llave = Object.keys(ordenes)[count];
            encabezado = ordenes[llave];
            let empresaPedido = null;
            let centroPedido = null;
            let bodegaPedido = null;

            if (params.bodegasPedidos.map((item) => { return item.empresa_id }).includes(encabezado.empresa_id)) {
                let obj = params.bodegasPedidos.filter(item => item.empresa_id == encabezado.empresa_id);
                empresaPedido = encabezado.empresa_id;
                centroPedido = obj[0].centro_utilidad_id;
                bodegaPedido = obj[0].bodega_id;
            }

            let parametros = {
                negocioSeleccionado: encabezado.codigo_unidad_negocio,
                codigoProveedorId: encabezado.codigo_proveedor,
                empresaId: encabezado.empresa_id,
                observacion: encabezado.observacion,
                usuarioId: encabezado.usuario_id,
                estado: '1',
                fechaOrden: 'now()',
                empresaIdPedido: empresaPedido,
                centroUtilidadPedido: centroPedido,
                bodegaPedido: bodegaPedido,
                terminar_orden: false,
                tercero_id : encabezado.tercero_id|| null,
                tipo_id_tercero : encabezado.tipo_id_tercero||null,
            }

            const ordenCompraId = await this.insertarOrdenCompra(parametros, transaccion);
            encabezado.ordenId = ordenCompraId[0].orden_pedido_id;

            let detalle = { encabezado: encabezado };

            const __gestionarDetalleOrdenesAgrupadas = await this.__gestionarDetalleOrdenesAgrupadas(detalle, transaccion)
            count++
            if (count == lengthParams) {
                return __gestionarDetalleOrdenesAgrupadas;
            }
        }

    }

    async __gestionarDetalleOrdenesAgrupadas(params: any, transaccion =null) {

        let lengthParams = Object.keys(params.encabezado.detalle).length
        let count = 0;


        while (count => lengthParams) {

            let producto = params.encabezado.detalle[count];
            let respuestaInsert: any;

            let parametros = {
                empresaId: params.encabezado.empresa_id, proveedorId: params.encabezado.codigo_proveedor, laboratorioId: "", terminoBusqueda: producto.codigo_producto,
                tipoBusqueda: 1
            }

            const _producto = await this.listarAllProductsOrdenes(parametros);

            let _productoLength = _producto.payload.length

            if (_productoLength === 0) {
                throw "El producto no pudo ser registrado " + producto.codigo_producto + "-" + (producto.__rownum__ + 1);
            } else {
                producto.iva = _producto.payload[0].iva;

                let parametros2 = {
                    ordenPedidoId: params.encabezado.ordenId,
                    productoId: producto.codigo_producto,
                    cantidad: producto.cantidad,
                    valor: producto.costo || producto.valor_unitario,
                    iva: producto.iva,
                }

                respuestaInsert = await this.insertarProductoOrdenCompra(parametros2, transaccion)
            }

            count++

            if (count == lengthParams) {
                return respuestaInsert
            }

        }
    }

    async insertarOrdenCompra(params: any, transaccion = null) {

        let sql = `select
                        max(orden_pedido_id) +1 as orden_pedido_id
                    from compras_ordenes_pedidos`;

        // const query_0 = knex.raw(sql)
        // const query = await query_0
        // let ordenPedidoId = query.rows[0].orden_pedido_id

        let sql2 = `INSERT INTO
                        compras_ordenes_pedidos (
                            orden_pedido_id,
                            codigo_proveedor_id,
                            empresa_id,
                            fecha_orden,
                            usuario_id,
                            estado,
                            codigo_unidad_negocio,
                            observacion,
                            empresa_id_pedido,
                            centro_utilidad_pedido,
                            bodega_pedido,
                            tercero_id,
                            tipo_id_tercero)
                        VALUES((${sql}), :2, :3, :4, :5, :6, :7, :8, :9, :10, :11, :12, :13) RETURNING orden_pedido_id`

        let parametros = {
             2: params.codigoProveedorId, 3: params.empresaId, 4: params.fechaOrden, 5: params.usuarioId, 6: params.estado,
            7: params.negocioSeleccionado, 8: params.observacion, 9: params.empresaIdPedido, 10: params.centroUtilidadPedido, 11: params.bodegaPedido,
            12: params.tercero_id, 13: params.tipo_id_tercero
        }

        let query_1 = knex.raw(sql2, parametros)
        console.log("insertarOrdenCompraDetalle Query ------------------------------------ ",query_1.toString());

        if (transaccion)
            query_1.transacting(transaccion);
        let result = await this.Global.builderSelectResponse(query_1, true, transaccion);
         return this.Global.checkQueryAll(result, 'Error al insertar la cabecera de la orden de compra', null, null, transaccion);
    }

    async listarObservaciones() {
        let sql = ` select * from observaciones_ordenes_compras`;

        const query_0 = knex.raw(sql);
        // console.log("listarObservaciones Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarDetalleOrdenCompraConNovedades(obj: any) {
        let busqueda: any = ''
        if (obj.termino_busqueda == 'undefined') {
            busqueda = ''
        } else {
            busqueda = obj.termino_busqueda
        }

        let sql = `
                select
                *
                from
                    (                    select
                    a.item_id,
                    a.orden_pedido_id as numero_orden,
                    a.codigo_producto,
                    fc_descripcion_producto(a.codigo_producto) as descripcion_producto,
                    a.numero_unidades::integer as cantidad_solicitada,
                    a.valor,
                    a.porc_iva,
                    (a.numero_unidades::integer * a.valor) as subtotal,
                    ((a.porc_iva/100) * (a.numero_unidades::integer * a.valor) ) as valor_iva,
                    ( (a.numero_unidades::integer * a.valor) +  ((a.porc_iva/100) * (a.numero_unidades::integer * a.valor) )) as total,
                    a.estado,
                    f.politicas_producto,
                    b.id as novedad_id,
                    b.descripcion as descripcion_novedad,
                    c.id as id_observacion,
                    c.codigo as codigo_observacion,
                    c.descripcion as descripcion_observacion,
                    d.cantidad_archivos,
                    coalesce(g.total_novedades,
                    0) as total_novedades,
                    b.descripcion_entrada,
                    'dft_action' as opciones,
                    (c.id||' - '||c.descripcion) as novedad
                from
                    compras_ordenes_pedidos_detalle a
                inner join
                    compras_ordenes_pedidos e
                        on a.orden_pedido_id  = e.orden_pedido_id
                left join
                    novedades_ordenes_compras b
                        on a.item_id = b.item_id
                left join
                    observaciones_ordenes_compras c
                        on b.observacion_orden_compra_id = c.id
                left join
                    (
                        select
                            a.novedad_orden_compra_id,
                            count(a.*) as cantidad_archivos
                        from
                            archivos_novedades_ordenes_compras a
                        group by
                            1
                    ) as d
                        on b.id = d.novedad_orden_compra_id
                left join
                    (
                        select
                            a.codigo_proveedor_id ,
                            b.codigo_producto ,
                            c.politica as politicas_producto
                        from
                            contratacion_produc_proveedor a
                        inner join
                            contratacion_produc_prov_detalle b
                                on a.contratacion_prod_id = b.contratacion_prod_id
                        left join
                            contratacion_produc_proveedor_politicas c
                                on b.contrato_produc_prov_det_id = c.contrato_produc_prov_det_id
                        ) as f
                            on e.codigo_proveedor_id = f.codigo_proveedor_id
                            and a.codigo_producto = f.codigo_producto
                    left join
                        (
                            select
                                count(a.item_id) as total_novedades,
                                a.item_id
                            from
                                novedades_ordenes_compras a
                            group by
                                2
                        ) as g
                            on g.item_id = a.item_id
                        ) AS a
                where
                    a.numero_orden = :1
                    and a.estado = '1'
                    and (
                        a.codigo_producto ilike :2
                        or                  a.descripcion_producto ilike :2
                    )
                order by
                    19 desc`;

        let parametros = { 1: obj.numero_orden, 2: "%" + busqueda + "%", }

        const query_0 = knex.raw(sql, parametros);
        // console.log("listarDetalleOrdenCompraConNovedades Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarNovedadPorObservacion(obj: any) {
        let sql = ` SELECT  * FROM novedades_ordenes_compras a WHERE a.id = :1 and observacion_orden_compra_id = :2 `

        let parametros = { 1: obj.novedadId, 2: obj.observacionId }
        const query_0 = knex.raw(sql, parametros);
        return await this.Global.rawSelectResponse(query_0);
    }


    async guardarNovedades(obj: any) {
        let lengthDatos = obj.productos.length
        let count = 0

        while (count => lengthDatos) {

            let insertarNovedadProducto: any = ''
            let updateNovedadProducto: any = ''

            let item = obj.productos[count]

            let data = {
                novedadId: item.novedad_id,
                observacionId: obj.observacionId
            }

            const listarNovedadPorObservacion = await this.listarNovedadPorObservacion(data)

            if (listarNovedadPorObservacion.payload.length === 0) {
                let obj1 = {
                    itemId: item.item_id, observacionId: obj.observacionId, descripcionNovedad: obj.descripcionNovedad, usuarioId: obj.usuarioId, descripcionEntrada: obj.descripcionEntrada
                }
                insertarNovedadProducto = await this.insertarNovedadProducto(obj1)
                obj.guardarNovedades.push(insertarNovedadProducto.payload[0])
            } else {
                let obj2 = {
                    novedadId: item.novedad_id, observacionId: obj.observacionId, descripcionNovedad: obj.descripcionNovedad, usuarioId: obj.usuarioId, descripcionEntrada: obj.descripcionEntrada
                }
                updateNovedadProducto = await this.updateNovedadProducto(obj2)
                obj.guardarNovedades.push(updateNovedadProducto.payload[0])
            }

            count++

            if (count == lengthDatos && insertarNovedadProducto != '' || count == lengthDatos && updateNovedadProducto != '') {
                return { error: false, payload: obj.guardarNovedades }
            } else if (insertarNovedadProducto.error == true) {
                return insertarNovedadProducto
            } else if (updateNovedadProducto.error == true) {
                return updateNovedadProducto
            }
        }
    }

    async insertarNovedadProducto(obj: any) {
        let sql = `INSERT INTO novedades_ordenes_compras (item_id, observacion_orden_compra_id, descripcion, usuario_id, descripcion_entrada)
                    VALUES ( :1, :2, :3, :4, :5 ) RETURNING id as novedad_id`;

        let parametros = { 1: obj.itemId, 2: obj.observacionId, 3: obj.descripcionNovedad, 4: obj.usuarioId, 5: obj.descripcionEntrada }
        const query_0 = knex.raw(sql, parametros);
        // console.log("insertarNovedadProducto Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async insertarArchivoNovedadProducto(obj: any) {
        let sql = `INSERT INTO archivos_novedades_ordenes_compras (novedad_orden_compra_id, nombre_archivo, descripcion_archivo, usuario_id, fecha_registro, pdf_base64)
                    VALUES ( :1, :2, :3, :4, now(), :5)`

        let parametros = { 1: obj.novedadId, 2: obj.nameFile, 3: obj.nameFile, 4: obj.usuarioId, 5: obj.files }

        const query_0 = knex.raw(sql, parametros)
        // console.log("insertarArchivoNovedadProducto Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async updateNovedadProducto(obj: any) {
        let sql = `UPDATE novedades_ordenes_compras SET
                    observacion_orden_compra_id = :2, descripcion = :3, usuario_id = :4, descripcion_entrada = :5  WHERE id = :1 returning id as novedad_id `;

        let parametros = { 1: obj.novedadId, 2: obj.observacionId, 3: obj.descripcionNovedad, 4: obj.usuarioId, 5: obj.descripcionEntrada }
        const query_0 = knex.raw(sql, parametros)
        // console.log("updateNovedadProducto Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async eliminarRegistroNovedad(obj: any) {
        if (obj.novedadId != 0 && obj.novedadId != null) {
            const archivos = await this.listarArchivoNovedadProducto(obj)
            if (archivos.payload.length > 0) {
                const result = await this.eliminarArchivosNovedad(archivos.payload)
            }
            const result = await this.eliminarNovedad(obj)
            return result
        }

    }

    async listarArchivoNovedadProducto(obj: any) {
        // console.log("\n\nlistarArchivoNovedadProducto Query ---------------------------- ", obj);
        let sql = `SELECT id, novedad_orden_compra_id, nombre_archivo, descripcion_archivo, 'dft_action' as opciones FROM archivos_novedades_ordenes_compras a WHERE a.novedad_orden_compra_id = :1 `

        let parametros = { 1: obj.novedadId }

        const query_0 = knex.raw(sql, parametros)
        // console.log("listarArchivoNovedadProducto Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarArchivosOrden(obj: any) {
        const sql = `
        SELECT
            ccc.nombre_archivo,
            doc.descripcion,
            ccc.id
        FROM
            compras_ordenes_pedidos_detalle AS aaa
        INNER JOIN
            novedades_ordenes_compras AS bbb
            ON aaa.item_id = bbb.item_id
        INNER JOIN
            archivos_novedades_ordenes_compras AS ccc
            ON bbb.id = ccc.novedad_orden_compra_id
        LEFT JOIN
            observaciones_ordenes_compras AS doc
            ON bbb.observacion_orden_compra_id = doc.id
        WHERE
            aaa.orden_pedido_id = :1
        `;

        let parametros = { 1: obj.numeroOrden }
        const query_0 = knex.raw(sql, parametros)

        console.log("listarArchivosOrden Query ---------------------------------- ", query_0.toString());
        return await this.Global.rawSelectResponse(query_0)
    }

    async traerPDFArchivo(obj: any){
        const sql = `
        SELECT pdf_base64
        FROM
            archivos_novedades_ordenes_compras
        WHERE
            id = :1
        `;

        let parametros = { 1: obj.idArchivo }
        const query_0 = knex.raw(sql, parametros)

        console.log("listarArchivosOrden Query ---------------------------------- ", query_0.toString());
        return await this.Global.rawSelectResponse(query_0)
    }


    async eliminarArchivosNovedad(obj: any) {
        obj.forEach(async (item) => {
            let sql = `DELETE FROM archivos_novedades_ordenes_compras WHERE id = :1 and novedad_orden_compra_id = :2`;
            let parametros = { 1: item.id, 2: item.novedad_orden_compra_id }
            const query_0 = knex.raw(sql, parametros)
            // console.log("eliminarArchivosNovedad Query ---------------------------------- "/*, query_0.toString()*/);
            return await this.Global.rawSelectResponse(query_0)
        })
    }

    async eliminarNovedad(obj: any) {
        let sql = `DELETE FROM novedades_ordenes_compras WHERE id = :1`

        let parametros = { 1: obj.novedadId }

        const query_0 = knex.raw(sql, parametros)
        // console.log("eliminarNovedad Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }


    async listarOrdenesCompraPendientesByProducto(obj: any) {
        let sql = `select
                    a.codigo_proveedor_id,
                    a.orden_pedido_id as numero_orden_compra,
                    b.numero_unidades::bigint as cantidad_solicitada,
                    ((b.numero_unidades)-coalesce(b.numero_unidades_recibidas, 0))::bigint as cantidad_pendiente,
                    d.tipo_id_tercero,
                    d.tercero_id,
                    d.nombre_tercero,
                    e.usuario,
                    a.fecha_registro
                from
                    compras_ordenes_pedidos a
                inner join compras_ordenes_pedidos_detalle b on
                    a.orden_pedido_id = b.orden_pedido_id
                inner join terceros_proveedores c on
                    a.codigo_proveedor_id = c.codigo_proveedor_id
                    and c.empresa_id = :1
                inner join terceros d on
                    c.tipo_id_tercero = d.tipo_id_tercero
                    and c.tercero_id = d.tercero_id
                inner join system_usuarios e on
                    a.usuario_id = e.usuario_id
                where
                    a.empresa_id = :1
                    and a.codigo_proveedor_id not in (1685, 55)
                    and b.codigo_producto = :2
                    and b.numero_unidades <> coalesce(b.numero_unidades_recibidas, 0)
                    and a.estado in('1', '6', '3', '4')
                    --and a.fecha_registro between (current_date - interval '3 month') and (current_date)`

        let parametros = { 1: obj.empresaSeleccionada, 2: obj.codigoProducto }
        const query_0 = knex.raw(sql, parametros)
        console.log("listarOrdenesCompraPendientesByProducto Query ---------------------------------- ", query_0.toString());
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarOrdenCompraProveedor(obj: any) {

        // console.log("listarOrdenCompraProveedor query -------------------------- ", obj);

        let and = ''

        if (obj.valida != null) {
            and = `a.orden_pedido_id::text = '${obj.termino_busqueda}'`
        } else {
            and = `a.orden_pedido_id::text ilike '%${obj.termino_busqueda}%'`
        }

        let where = `(SELECT (copdt.total_unidades - copdt.total_unidades_recibidas) as pendientes
                    FROM (
                    SELECT SUM(copd.numero_unidades) as total_unidades,
                    SUM(COALESCE(copd.numero_unidades_recibidas,0)) as total_unidades_recibidas
                    FROM compras_ordenes_pedidos_detalle copd
                    WHERE copd.orden_pedido_id = a.orden_pedido_id
                    ) as copdt ) > 0
                    --AND a.orden_pedido_id::text ilike '%${obj.termino_busqueda}%'
                    ${and}
                    AND a.estado NOT IN ('2', '5') `;
        if (obj.bloquearestado === 'true') {
            where = `a.orden_pedido_id NOT IN
                    (SELECT orden_pedido_id
                    FROM compras_ordenes_pedidos
                    WHERE estado = '0' )
                    and a.empresa_id_pedido = '${obj.empresaId}'
                    AND a.estado NOT IN ('2', '0')`
            if (obj.centroUtilidad)
                where += `and a.centro_utilidad_pedido = '${obj.centroUtilidad}'`;
        }
        if (obj.filtraUnidadNegocio !== undefined) {
            where += ` AND a.codigo_unidad_negocio = '${obj.filtraUnidadNegocio}`;
        }

        let sql = `
            SELECT
                a.orden_pedido_id as numero_orden,
                a.orden_pedido_id::text as descripcion,
                a.empresa_id,
                d.tipo_id_tercero as tipo_id_empresa,
                d.id as nit_empresa,
                d.razon_social as nombre_empresa,
                a.codigo_proveedor_id,
                c.tipo_id_tercero as tipo_id_proveedor,
                c.tercero_id as nit_proveedor,
                c.nombre_tercero as nombre_proveedor,
                c.direccion as direccion_proveedor,
                c.telefono as telefono_proveedor,
                a.estado,
                a.fecha_ingreso,
                --h.id,
                CASE WHEN a.estado = '0' THEN 'Ingresada en bodega'
                        WHEN a.estado = '1' THEN 'Activa'
                        WHEN a.estado = '2' THEN 'Anulado'
                        WHEN a.estado = '3' THEN 'Recibida en bodega'
                        WHEN a.estado = '4' THEN 'Verificada en bodega' END as descripcion_estado,
                a.sw_orden_compra_finalizada,
                CASE WHEN a.sw_orden_compra_finalizada = '0' THEN 'En Proceso ...'
                        WHEN a.sw_orden_compra_finalizada = '1' THEN 'Finalizada' END as estado_digitacion,
                a.observacion,
                i.observacion_contrato,
                f.codigo_unidad_negocio,
                f.imagen,
                f.descripcion as descripcion_unidad_negocio,
                a.usuario_id,
                e.nombre as nombre_usuario,
                To_char(a.fecha_orden,'dd-mm-yyyy') as fecha_registro,
                coalesce(To_char(a.fecha_recibido,'dd-mm-yyyy'),'') as fecha_recibido,
                coalesce(To_char(a.fecha_verificado,'dd-mm-yyyy'),'') as fecha_verificado,
                CASE WHEN COALESCE (g.orden_pedido_id,0)=0 then 0 else 1 end as tiene_ingreso_temporal,
                a.fecha_ingreso
            FROM compras_ordenes_pedidos a
            inner join terceros_proveedores b on a.codigo_proveedor_id = b.codigo_proveedor_id
            inner join terceros c on  b.tipo_id_tercero = c.tipo_id_tercero and b.tercero_id=c.tercero_id
            inner join empresas d on a.empresa_id = d.empresa_id
            inner join system_usuarios e on a.usuario_id = e.usuario_id
            left join unidades_negocio f on a.codigo_unidad_negocio = f.codigo_unidad_negocio
            --left join recepcion_mercancia as h on a.orden_pedido_id = h.orden_pedido_id
            left join (
                select aa.orden_pedido_id from inv_bodegas_movimiento_tmp_ordenes_compra aa
            ) as g on a.orden_pedido_id = g.orden_pedido_id
            left join (
                select
                    bb.codigo_proveedor_id,
                    bb.observaciones as observacion_contrato
                from
                    contratacion_produc_proveedor bb
            ) as i
                on a.codigo_proveedor_id = i.codigo_proveedor_id
            WHERE ${where} AND a.codigo_proveedor_id = ${obj.codigo_proveedor_id}
            order by 1 DESC
            limit 200`;

        const query_0 = knex.raw(sql)
        console.log("listarOrdenCompraProveedor Query ---------------------------------- ", query_0.toString());
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarDetalleOrdenCompra(obj: any) {
        let sql = `select
                *
            from
                (                    select
                    a.item_id,
                    h.item_id_compras,
                    a.orden_pedido_id as numero_orden,
                    a.codigo_producto,
                    fc_descripcion_producto(a.codigo_producto) as descripcion_producto,
                    a.numero_unidades::integer as cantidad_solicitada,
                    a.numero_unidades_recibidas::integer as cantidad_recibida,
                    (a.numero_unidades - coalesce(a.numero_unidades_recibidas,
                    0))::integer as cantidadPendiente,
                    a.valor,
                    a.valor as valor_unitario,
                    a.porc_iva,
                    (a.numero_unidades::integer * a.valor) as subtotal,
                    ((a.porc_iva/100) * (a.numero_unidades::integer * a.valor) ) as valor_iva,
                    ( (a.numero_unidades::integer * a.valor) +  ((a.porc_iva/100) * (a.numero_unidades::integer * a.valor) )) as total,
                    a.estado,
                    f.politicas_producto,
                    prodfoc.sw_autorizado,
                    CASE
                        WHEN COALESCE (f.valor_pactado,
                        0)=0 then 0
                        else 1
                    end as tiene_valor_pactado,
                    CASE
                        WHEN h.item_id is null then FALSE
                        else TRUE
                    end as tmp,
                    a.numero_unidades ,
                    numero_unidades_recibidas,
                    a.lote_temp ,
                    a.fecha_vencimiento_temp                    ,
                    c.estado = '1' as estadoProducto,
                    0 as validadetalle
                from
                    compras_ordenes_pedidos_detalle a
                inner join
                    compras_ordenes_pedidos e
                        on a.orden_pedido_id  = e.orden_pedido_id
                JOIN
                    inventarios_productos as c
                        ON (
                            a.codigo_producto=c.codigo_producto
                        )
                left join
                    inv_bodegas_movimiento_tmp_ordenes_compra as g
                        on (
                            a.orden_pedido_id=g.orden_pedido_id
                        )
                left join
                    inv_bodegas_movimiento_tmp_d as h
                        on (
                            h.usuario_id=g.usuario_id
                            and h.doc_tmp_id=g.doc_tmp_id
                            and a.codigo_producto=h.codigo_producto
                            and a.item_id=h.item_id_compras
                        )
                left join
                    (
                        select
                            a.codigo_proveedor_id ,
                            b.codigo_producto ,
                            c.politica as politicas_producto,
                            b.valor_pactado
                        from
                            contratacion_produc_proveedor a
                        inner join
                            contratacion_produc_prov_detalle b
                                on a.contratacion_prod_id = b.contratacion_prod_id
                        left join
                            contratacion_produc_proveedor_politicas c
                                on b.contrato_produc_prov_det_id = c.contrato_produc_prov_det_id
                        ) as f
                            on e.codigo_proveedor_id = f.codigo_proveedor_id
                            and a.codigo_producto = f.codigo_producto
                    left join
                        compras_ordenes_pedidos_productosfoc prodfoc
                            on                     (
                                e.orden_pedido_id=prodfoc.orden_pedido_id
                                and a.codigo_producto=prodfoc.codigo_producto
                                AND prodfoc.empresa_id = e.empresa_id
                                and prodfoc.sw_autorizado = '0'
                                and a.item_id=prodfoc.item_id
                            )
                        ) AS a
                where
                    a.numero_orden = '${obj.ordenCompra}'
                    and a.estado = '1'
                    and (
                        a.codigo_producto ilike '%%'
                        or                  a.descripcion_producto ilike '%%'
                    )
                    AND (
                        a.numero_unidades - COALESCE(numero_unidades_recibidas,0)
                    ) != 0`;

        const query_0 = knex.raw(sql)
        // console.log("listarDetalleOrdenCompra Query ---------------------------------- ", query_0.toString());
        return await this.Global.rawSelectResponse(query_0);
    }

    async consultarProductosBloqueo() {
        let sql = `select codigo_producto from compras_bloqueo_productos`;
        let query = knex.raw(sql)
        let result = await this.Global.builderSelectResponse(query, true);
        // console.log("consultarProductosBloqueo Query ---------------------------------- ", query.toString());
        return this.Global.checkQueryAll(result);
    }

    async insertarDetalleOrdenCompra(obj: any, transaccion = null) {

        let sql = `INSERT INTO
            compras_ordenes_pedidos_detalle (
                orden_pedido_id,
                codigo_producto,
                numero_unidades,
                valor,
                porc_iva,
                estado,
                lote_temp,
                fecha_vencimiento_temp)
            VALUES ( '${obj.numeroOrden}', '${obj.codProducto}', ${obj.cantidadSolicitada}, ${obj.valor}, ${obj.iva}, 1, `;
        if (obj.lote !== undefined) {
            sql += `'${obj.lote}', `;
        } else {
            sql += `NULL, `;
        }

        if (obj.fecha_vencimiento !== undefined) {
            sql += `'${obj.fecha_vencimiento}'`;
        } else {
            sql += `NULL`;
        }
        sql += ` );`;

        let query = knex.raw(sql)
        if (transaccion)
            query.transacting(transaccion);
        let result = await this.Global.builderSelectResponse(query, true, transaccion);
        // console.log("insertarDetalleOrdenCompra Query ---------------------------------- ", query.toString());
        return this.Global.checkQueryAll(result, 'Error al insertar detalle del pedido', null, null, transaccion);
    }

    async updateItemDetalleOrdenCompra(obj: any, transaccion = null) {

        let sql = `UPDATE  compras_ordenes_pedidos_detalle SET numero_unidades = (numero_unidades - ${obj.cantidadSolicitada} ) \
            where orden_pedido_id = '${obj.numeroPedido}' and codigo_producto = '${obj.codProducto}' and (numero_unidades - ${obj.cantidadSolicitada}) > 0 and item_id = ${obj.itemId}`;

        let query = knex.raw(sql)
        if (transaccion)
            query.transacting(transaccion);
        let result = await this.Global.builderSelectResponse(query, true, transaccion);
        // console.log("updateItemDetalleOrdenCompra Query ---------------------------------- ", query.toString());
        return this.Global.checkQueryAll(result, 'Error al actualizar el numero de unidades del producto', null, null, transaccion);
    }

    async consultaDetalleOrdenCompra(obj: any) {
        let where = "";
        let join = "";
        let select = "";
        if (obj.filtro !== '' && obj.filtro !== 'undefined' && obj.filtro !== undefined) {
            where = " AND (a.numero_unidades - COALESCE(numero_unidades_recibidas,0)) != 0 ";
            join = "JOIN inventarios_productos as c ON (a.codigo_producto=c.codigo_producto)";
            select = ",c.estado = '1' as estadoProducto";
        }

        let sql = `select * from (
                select
                a.item_id,
                h.item_id_compras,
                a.orden_pedido_id as numero_orden,
                a.codigo_producto,
                fc_descripcion_producto(a.codigo_producto) as descripcion_producto,
                a.numero_unidades::integer as cantidad_solicitada,
                a.numero_unidades_recibidas::integer as cantidad_recibida,
                (a.numero_unidades - coalesce(a.numero_unidades_recibidas, 0))::integer as cantidadPendiente,
                a.valor,
                a.porc_iva,
                (a.numero_unidades::integer * a.valor) as subtotal,
                ((a.porc_iva/100) * (a.numero_unidades::integer * a.valor) ) as valor_iva,
                ( (a.numero_unidades::integer * a.valor) +  ((a.porc_iva/100) * (a.numero_unidades::integer * a.valor) )) as total,
                a.estado,
                f.politicas_producto,
                prodfoc.sw_autorizado,
                CASE WHEN COALESCE (f.valor_pactado,0)=0 then 0 else 1 end as tiene_valor_pactado,
                CASE WHEN h.item_id is null then FALSE else TRUE end as tmp,a.numero_unidades ,numero_unidades_recibidas,
                a.lote_temp	,
                a.fecha_vencimiento_temp
                ${select}
                from compras_ordenes_pedidos_detalle a
                inner join compras_ordenes_pedidos e on a.orden_pedido_id  = e.orden_pedido_id
                ${join}
                left join inv_bodegas_movimiento_tmp_ordenes_compra as g on (a.orden_pedido_id=g.orden_pedido_id)
            left join inv_bodegas_movimiento_tmp_d as h on (h.usuario_id=g.usuario_id and h.doc_tmp_id=g.doc_tmp_id and a.codigo_producto=h.codigo_producto and a.item_id=h.item_id_compras)
                left join (
                    select a.codigo_proveedor_id ,  b.codigo_producto , c.politica as politicas_producto, b.valor_pactado
                    from contratacion_produc_proveedor a
                    inner join contratacion_produc_prov_detalle b on a.contratacion_prod_id = b.contratacion_prod_id
                    left join contratacion_produc_proveedor_politicas c on b.contrato_produc_prov_det_id = c.contrato_produc_prov_det_id
                ) as f on e.codigo_proveedor_id = f.codigo_proveedor_id and a.codigo_producto = f.codigo_producto
                left join compras_ordenes_pedidos_productosfoc prodfoc on
                (e.orden_pedido_id=prodfoc.orden_pedido_id and a.codigo_producto=prodfoc.codigo_producto AND prodfoc.empresa_id = e.empresa_id
                and prodfoc.sw_autorizado = '0' and a.item_id=prodfoc.item_id)
            ) AS a where a.numero_orden = '${obj.numeroOrden}' and a.estado = '1' and ( a.codigo_producto ilike '%${obj.terminoBusqueda}%' or
            a.descripcion_producto ilike '%${obj.terminoBusqueda}%' ) ${where}`;


        let query = knex.raw(sql)
        let result = await this.Global.builderSelectResponse(query, true);
        // console.log("consultaDetalleOrdenCompra Query ---------------------------------- ", query.toString());
        return this.Global.checkQueryAll(result, 'Error al obtener detalle orden compra');
    }

    async insertarBodegaMovimientoTmpProducto(obj: any, transaccion = null) {
        let sql = `insert into
            inv_bodegas_movimiento_tmp_d (
                    usuario_id,
                    doc_tmp_id,
                    empresa_id,
                    centro_utilidad,
                    bodega,
                    codigo_producto,
                    cantidad,
                    porcentaje_gravamen,
                    total_costo,
                    fecha_vencimiento,
                    lote,
                    total_costo_pedido,
                    valor_unitario,
                    item_id_compras
                    )
            values( :1, :2, :3, :4, :5, :6, :7, :8, :9, :10, :11, :13, :14, :15) `

        let parametros = {
            1: obj.usuarioId,
            2: obj.docTmpId,
            3: obj.empresaId,
            4: obj.centroUtilidadId,
            5: obj.bodegaId,
            6: obj.codProducto,
            7: obj.cantidadSolicitada,
            8: obj.iva,
            9: obj.total_costo,
            10: obj.fechaVencimiento,
            11: obj.lote,
            // 12: obj.localProd,
            13: obj.totalCostoPed,
            14: obj.valorUnitario,
            15: obj.itemIdCompras
        };

        let query = knex.raw(sql, parametros)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Global.builderSelectResponse(query, true, transaccion);
        // console.log("insertarBodegaMovimientoTmpProducto Query ---------------------------------- "/*, query.toString()*/);
        return this.Global.checkQueryAll(result, 'Error al actualizar el numero de unidades del producto', null, null, transaccion);
    }


    async raw_detalle_orden_compra(obj: any, transaccion = null) {
        let sql = ` SELECT codigo_producto , sum(numero_unidades) FROM  compras_ordenes_pedidos_detalle WHERE orden_pedido_id = ${obj.ordenPedidoId} group by codigo_producto `
        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Global.builderSelectResponse(query, true, transaccion);
        return this.Global.checkQueryAll(result, 'Error al obtener detalle orden compra raw', null, null, transaccion);
    }

    async listarAutorizacionCompras(obj: any) {

        // if (autorizacion.filtro === '1' && autorizacion.terminoBusqueda !== '') {
        //     this.where(G.knex.raw("a.descripcion :: varchar"), G.constants.db().LIKE, "%" + autorizacion.terminoBusqueda + "%");
        // } else if (autorizacion.filtro === '0' && autorizacion.terminoBusqueda !== '') {
        //     this.where(G.knex.raw("b.orden_pedido_id :: varchar"), G.constants.db().LIKE, "%" + autorizacion.terminoBusqueda + "%");
        // }

        let where = ``

        if (obj.filtro === '1' && obj.terminoBusqueda !== '') {
            where = `and a.descripcion ilike (%'${obj.terminoBusqueda}'%)`
        } else if (obj.filtro === '0' && obj.terminoBusqueda !== '') {
            where = `and b.orden_pedido_id ilike (%'${obj.terminoBusqueda}'%)`
        }

        let estado = '0';
        let sql = `select
            "b"."codigo_producto",
            "b"."doc_tmp_id",
            "b"."empresa_id",
            "b"."centro_utilidad",
            "b"."bodega",
            "b"."orden_pedido_id",
            "b"."usuario_id",
            "b"."justificacion_ingreso",
            to_char("b"."fecha_ingreso", 'YYYY-MM-DD') as fecha_ingreso,
            "b"."cantidad",
            "b"."lote",
            to_char("b"."fecha_vencimiento", 'YYYY-MM-DD') as fecha_vencimiento,
            "b"."porcentaje_gravamen",
            "b"."total_costo",
            "b"."local_prod",
            "b"."sw_autorizado",
            "b"."item_id",
            "b"."sw_no_autoriza",
            "b"."valor_unitario_compra",
            "b"."valor_unitario_factura",
            fc_descripcion_producto(b.codigo_producto) as producto,
            "c"."nombre" as "usuario_ingreso",
            "b"."observacion_autorizacion",
            "b"."usuario_id_autorizador",
            "b"."usuario_id_autorizador_2",
            "d"."nombre" as "nombre_autorizador",
            "e"."nombre" as "nombre_autorizador2",
            'zzz' as opcion
        from
            "inventarios_productos" as "a"
        inner join
            "compras_ordenes_pedidos_productosfoc" as "b"
                on "a"."codigo_producto" = "b"."codigo_producto"
        inner join
            "system_usuarios" as "c"
                on "b"."usuario_id" = "c"."usuario_id"
        left join
            "system_usuarios" as "d"
                on "b"."usuario_id_autorizador" = "d"."usuario_id"
        left join
            "system_usuarios" as "e"
                on "b"."usuario_id_autorizador_2" = "e"."usuario_id"
        where
            "b"."empresa_id" = '${obj.empresa}'
            ${where}
            and "b"."sw_autorizado" = '${estado}'`

        let query = knex.raw(sql)
        let result = await this.Global.builderSelectResponse(query, true);
        // console.log("listarAutorizacionCompras Query ---------------------------------- "/*, query.toString()*/);
        return this.Global.checkQueryAll(result);
    }

    async ingresarBodegaMovimientoTmpOrden(datos: any, transaccion = null) {
        let sql = ` insert into
            inv_bodegas_movimiento_tmp_d (
                    usuario_id,
                    doc_tmp_id,
                    empresa_id,
                    centro_utilidad,
                    bodega,
                    codigo_producto,
                    cantidad,
                    porcentaje_gravamen,
                    total_costo,
                    fecha_vencimiento,
                    lote,
                    total_costo_pedido,
                    valor_unitario,
                    item_id_compras
                    )
            values( ${datos.usuario_id}, ${datos.docTmpId}, '${datos.empresaId}', '${datos.centroUtilidadId}', '${datos.bodegaId}',
                '${datos.codProducto}', ${datos.cantidad}, ${datos.porcentajeGravamen}, ${datos.totalCosto}, '${datos.fechaVencimiento}',
                '${datos.lote}', ${datos.totalCostoPed}, ${datos.valorUnitario}, ${datos.itemIdCompras})`

        let query = knex.raw(sql)
        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Global.builderSelectResponse(query, true, transaccion);
        // console.log("ingresarBodegaMovimientoTmpOrden Query ---------------------------------- ",result/*, query.toString()*/);
        return this.Global.checkQueryAll(result, 'Error al insertar el movimiento temporal', null, null, transaccion);
    }


    async modificarAutorizacionOrdenCompras(datos: any, transaccion = null) {

        let sql = ` update compras_ordenes_pedidos_productosfoc set
                usuario_id_autorizador = ${datos.usuarioAutorizador},
                sw_autorizado = '${datos.swAutorizado}',
                observacion_autorizacion = '${datos.observacion}',
                usuario_id_autorizador_2 = ${datos.usuarioAutorizador2 || null},
                sw_no_autoriza = '${datos.swNoAutoriza == null ? '' : datos.swNoAutoriza}'
            where empresa_id = '${datos.empresaId}'
                and centro_utilidad = '${datos.centroUtilidadId}'
                and bodega = '${datos.bodegaId}'
                and orden_pedido_id = ${datos.orden}
                and codigo_producto = '${datos.codProducto}'
                and lote = '${datos.lote}' `

        let query = knex.raw(sql)
        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Global.builderSelectResponse(query, true, transaccion);
        // console.log("modificarAutorizacionOrdenCompras Query ---------------------------------- ", query.toString());
        return this.Global.checkQueryAll(result, 'Error al actualizar la autorizacion de la orden de compra', null, null, transaccion);
    }


    async listarOrdenesCompraProveedor(parametros: any) {
        let where = " (SELECT (copdt.total_unidades - copdt.total_unidades_recibidas) as pendientes\
                    FROM (\
                    SELECT SUM(copd.numero_unidades) as total_unidades, \
                    SUM(COALESCE(copd.numero_unidades_recibidas,0)) as total_unidades_recibidas\
                    FROM compras_ordenes_pedidos_detalle copd \
                    WHERE copd.orden_pedido_id = a.orden_pedido_id \
                    ) as copdt ) > 0 AND a.orden_pedido_id::text ilike '%"+ parametros.termino_busqueda + "%' AND a.estado NOT IN ('2', '5', '4') \
                ";
        if (parametros.bloquearestado == true) {
            where = " a.estado <> '0' \
                and a.empresa_id_pedido = '"+ parametros.empresaId + "'  \
            ";
            if (parametros.centroUtilidad)
                where += " and a.centro_utilidad_pedido = '" + parametros.centroUtilidad + "' ";
        }

        let join = "";
        if (parametros.filtraUnidadNegocio != undefined) {
            where += " AND a.codigo_unidad_negocio = '" + parametros.filtraUnidadNegocio + "'  ";
        }

        let sql = " \
            SELECT \
                a.orden_pedido_id as numero_orden,\
                a.orden_pedido_id::varchar as descripcion,\
                a.empresa_id,\
                d.tipo_id_tercero as tipo_id_empresa,\
                d.id as nit_empresa,\
                d.razon_social as nombre_empresa,\
                a.codigo_proveedor_id,\
                c.tipo_id_tercero as tipo_id_proveedor,\
                c.tercero_id as nit_proveedor,\
                c.nombre_tercero as nombre_proveedor,\
                c.direccion as direccion_proveedor,\
                c.telefono as telefono_proveedor,\
                a.estado,\
                a.fecha_ingreso,\
                CASE WHEN a.estado = '0' THEN 'Ingresada en bodega' \
                        WHEN a.estado = '1' THEN 'Activa' \
                        WHEN a.estado = '2' THEN 'Anulado' \
                        WHEN a.estado = '3' THEN 'Recibida en bodega' \
                        WHEN a.estado = '4' THEN 'Verificada en bodega' END as descripcion_estado, \
                a.sw_orden_compra_finalizada,\
                CASE WHEN a.sw_orden_compra_finalizada = '0' THEN 'En Proceso ...' \
                        WHEN a.sw_orden_compra_finalizada = '1' THEN 'Finalizada' END as estado_digitacion, \
                a.observacion,\
                f.codigo_unidad_negocio,\
                f.imagen,\
                f.descripcion as descripcion_unidad_negocio,\
                a.usuario_id,\
                e.nombre as nombre_usuario,\
                To_char(a.fecha_orden,'dd-mm-yyyy') as fecha_registro,\
                coalesce(To_char(a.fecha_recibido,'dd-mm-yyyy'),'') as fecha_recibido,\
                coalesce(To_char(a.fecha_verificado,'dd-mm-yyyy'),'') as fecha_verificado,\
                CASE WHEN COALESCE (g.orden_pedido_id,0)=0 then 0 else 1 end as tiene_ingreso_temporal, \
                a.fecha_ingreso\
            FROM compras_ordenes_pedidos a\
            inner join terceros_proveedores b on a.codigo_proveedor_id = b.codigo_proveedor_id  \
            inner join terceros c on  b.tipo_id_tercero = c.tipo_id_tercero and b.tercero_id=c.tercero_id \
            inner join empresas d on a.empresa_id = d.empresa_id\
            inner join system_usuarios e on a.usuario_id = e.usuario_id\
            left join unidades_negocio f on a.codigo_unidad_negocio = f.codigo_unidad_negocio \
            left join (\
                select aa.orden_pedido_id from inv_bodegas_movimiento_tmp_ordenes_compra aa\
            ) as g on a.orden_pedido_id = g.orden_pedido_id\
            WHERE "+ where + " AND a.codigo_proveedor_id = :1  AND a.fecha_registro >= '2022-01-01'\
            order by 1 DESC ";

        let query = knex.raw(sql, { 1: parametros.codigo_proveedor_id });
        // console.log("listarOrdenesCompraProveedor Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query, true);
        return this.Global.checkQueryAll(result);
    }

    async validarRecepcionMe(obj: any) {
        let sql = " SELECT\
                a.estado,\
                b.estado AS estado_recepcion,\
                a.*\
            FROM\
                compras_ordenes_pedidos AS a\
            LEFT JOIN\
                recepcion_mercancia AS b\
                ON a.orden_pedido_id = b.orden_pedido_id\
            WHERE\
                a.orden_pedido_id = :1 AND\
                (\
                    SELECT\
                        (copdt.total_unidades - copdt.total_unidades_recibidas) as pendientes\
                    FROM(\
                        SELECT\
                            SUM(copd.numero_unidades) as total_unidades,\
                            SUM(COALESCE(copd.numero_unidades_recibidas, 0)) as total_unidades_recibidas\
                        FROM\
                            compras_ordenes_pedidos_detalle copd \
                        WHERE\
                            copd.orden_pedido_id = :1\
                    ) as copdt\
                ) > 0";

        let query = knex.raw(sql, { 1: obj.orden_compra.numero_orden });
        // console.log("validarRecepcionMe Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query, true);
        return this.Global.checkQueryAll(result, 'Ya se ingreso la recepcion de esta orden de compra');
    }


    async insertarRecepcionMercancia(obj: any, transaccion = null) {
        if (obj.novedad == undefined || obj.novedad == '') {
            obj.novedad = { id: null };
        }

        if (obj.temperatura_neveras == '') {
            obj.temperatura_neveras = null;
        }

        obj.contiene_medicamentos = (obj.contiene_medicamentos) ? '1' : '0';
        obj.contiene_dispositivos = (obj.contiene_dispositivos) ? '1' : '0';

        let sql = " insert into recepcion_mercancia (\
                empresa_id,\
                codigo_proveedor_id,\
                orden_pedido_id,\
                inv_transportador_id,\
                novedades_recepcion_id,\
                numero_guia,\
                numero_factura,\
                cantidad_cajas,\
                cantidad_neveras,\
                temperatura_neveras,\
                contiene_medicamentos,\
                contiene_dispositivos,\
                usuario_id,\
                fecha_recepcion,\
                hora_recepcion,\
                observacion\
            ) values ( :1, :2, :3, :4, :5, :6, :7, :8, :9, :10, :11, :12, :13, :14, :15, :16 ) returning id; ";

        let parametros = {
            1: obj.empresaId,
            2: obj.proveedor.codigo_proveedor_id,
            3: obj.orden_compra.numero_orden,
            4: obj.transportadora.id,
            5: obj.novedad.id,
            6: obj.numero_guia,
            7: obj.numero_factura,
            8: obj.cantidad_cajas,
            9: obj.cantidad_neveras,
            10: obj.temperatura_neveras,
            11: obj.contiene_medicamentos,
            12: obj.contiene_dispositivos,
            13: obj.usuarioId,
            14: obj.fecha_ingreso,
            15: obj.hora_ingreso,
            16: obj.observacion
        };

        let query = knex.raw(sql, parametros);
        if (transaccion)
            query.transacting(transaccion)
        // console.log("insertarRecepcionMercancia Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query, true, transaccion);
        return this.Global.checkQueryAll(result, 'Se ha presentado un error al insertar la recepcion de mercancia', null, null, transaccion);
    }

    async actualizarEstadoOrdenCompra(obj: any, transaccion = null) {

        let sql_aux = " ";

        if (obj.estado == '3')
            sql_aux = " ,fecha_recibido = now() ";
        if (obj.estado == '4')
            sql_aux = " ,fecha_verificado = now() ";

        if (obj.estado == '6')
            sql_aux = " ,fecha_verificado = now() ";

        let sql = " UPDATE compras_ordenes_pedidos SET estado = :2 " + sql_aux + " WHERE orden_pedido_id = :1  ";

        let query = knex.raw(sql, { 1: obj.numero_orden, 2: obj.estado })
        if (transaccion)
            query.transacting(transaccion)
        // console.log("actualizarEstadoOrdenCompra Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query, true, transaccion);
        return this.Global.checkQueryAll(result, 'Se ha presentado un error al actualizar el estado de la Orden de Compra', null, null, transaccion);


    }

    async consultarDetalleOrdenCompra(parametros: any) {
        let where = "";
        let join = "";
        let select = "";
        if (parametros.filtro !== '' && parametros.filtro !== 'undefined' && parametros.filtro !== undefined) {

            where = " AND (a.numero_unidades - COALESCE(numero_unidades_recibidas,0)) != 0 ";
            join = "JOIN inventarios_productos as c ON (a.codigo_producto=c.codigo_producto)";
            select = ",c.estado = '1' as estadoProducto";
        }

        let sql = " select * from (\
                        select\
                        a.item_id, \
                        h.item_id_compras,\
                        a.orden_pedido_id as numero_orden,\
                        a.codigo_producto,\
                        fc_descripcion_producto(a.codigo_producto) as descripcion_producto,\
                        a.numero_unidades::integer as cantidad_solicitada,\
                        a.numero_unidades_recibidas::integer as cantidad_recibida,\
                        (a.numero_unidades - coalesce(a.numero_unidades_recibidas, 0))::integer as cantidadPendiente,\
                        a.valor,\
                        a.porc_iva,\
                        (a.numero_unidades::integer * a.valor) as subtotal,\
                        ((a.porc_iva/100) * (a.numero_unidades::integer * a.valor) ) as valor_iva,\
                        ( (a.numero_unidades::integer * a.valor) +  ((a.porc_iva/100) * (a.numero_unidades::integer * a.valor) )) as total,\
                        a.estado,\
                        f.politicas_producto,\
                        prodfoc.sw_autorizado,\
                        CASE WHEN COALESCE (f.valor_pactado,0)=0 then 0 else 1 end as tiene_valor_pactado,\
                        CASE WHEN h.item_id is null then FALSE else TRUE end as tmp,a.numero_unidades ,numero_unidades_recibidas,\
                        a.lote_temp	,\
                        a.fecha_vencimiento_temp,\
                        '' estado_nuevo\
                        "+ select + "\
                        from compras_ordenes_pedidos_detalle a\
                        inner join compras_ordenes_pedidos e on a.orden_pedido_id  = e.orden_pedido_id \
                        "+ join + "\
                        left join inv_bodegas_movimiento_tmp_ordenes_compra as g on (a.orden_pedido_id=g.orden_pedido_id)\
                left join inv_bodegas_movimiento_tmp_d as h on (h.usuario_id=g.usuario_id and h.doc_tmp_id=g.doc_tmp_id and a.codigo_producto=h.codigo_producto and a.item_id=h.item_id_compras)\
                        left join (\
                            select a.codigo_proveedor_id ,  b.codigo_producto , c.politica as politicas_producto, b.valor_pactado\
                            from contratacion_produc_proveedor a \
                            inner join contratacion_produc_prov_detalle b on a.contratacion_prod_id = b.contratacion_prod_id\
                            left join contratacion_produc_proveedor_politicas c on b.contrato_produc_prov_det_id = c.contrato_produc_prov_det_id \
                        ) as f on e.codigo_proveedor_id = f.codigo_proveedor_id and a.codigo_producto = f.codigo_producto\
                        left join compras_ordenes_pedidos_productosfoc prodfoc on \
                        (e.orden_pedido_id=prodfoc.orden_pedido_id and a.codigo_producto=prodfoc.codigo_producto AND prodfoc.empresa_id = e.empresa_id   \
                        and prodfoc.sw_autorizado = '0' and a.item_id=prodfoc.item_id) \
                    ) AS a where a.numero_orden = :1 and a.estado = '1' and ( a.codigo_producto "+ Constants.db.LIKE + " :2 or\
                    a.descripcion_producto "+ Constants.db.LIKE + " :2 ) " + where;

        let query = knex.raw(sql, { 1: parametros.numero_orden, 2: "%" + parametros.termino_busqueda + "%" });
        // console.log("consultarDetalleOrdenCompra Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query, true);
        return this.Global.checkQueryAll(result, 'Error en la consulta de la Orden de compra');
    }

    async insertarProductosRecepcionMercancia(obj: any, params: any, transaccion = null) {

        let query = knex("recepcion_mercancia_detalle").returning("id").insert(obj.map(recepcion => {
            return {
                recepcion_mercancia_id: params.numero_recepcion,
                novedades_recepcion_id: params.novedades_recepcion_id,
                codigo_producto: recepcion.codigo_producto,
                cantidad_recibida: params.cantidad_recibida,
                usuario_id: params.usuario_id,
            }
        }))

        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Global.builderSelectResponse(query, true, transaccion)
        // console.log("insertarProductosRecepcionMercancia Query ---------------------------------- "/*, query.toString()*/)
        return await this.Global.checkQueryAll(result, 'Se ha presentado un error al insertar la imagen cargada.', null, null, transaccion)
    }


    async listarProductosRecepcionMercancia(obj: any) {
        console.log("obj >>>>> ", obj);
        


        var subquery= `select
                           sum ((a.numero_unidades) - (a.cantidad_recibida)) as t
                        from
                            (
                            select
                                (copd.numero_unidades::integer) as numero_unidades,
                                sum(recd.cantidad_recibida) as cantidad_recibida
                            from
                                recepcion_mercancia_detalle recd
                            inner join recepcion_mercancia rec on
                                recd.recepcion_mercancia_id = rec.id
                            inner join compras_ordenes_pedidos cop on
                                rec.orden_pedido_id = cop.orden_pedido_id
                            inner join compras_ordenes_pedidos_detalle copd on
                                cop.orden_pedido_id = copd.orden_pedido_id
                                and recd.codigo_producto = copd.codigo_producto
                            where
                                rec.orden_pedido_id = :2
                                AND recd.codigo_producto = a.codigo_producto
                            group by
                                1
                                ) as a`

        let sql = " select \
                a.id,\
                a.recepcion_mercancia_id,\
                b.orden_pedido_id as numero_orden,\
                a.codigo_producto,\
                fc_descripcion_producto(a.codigo_producto) as descripcion_producto,\
                sum(d.numero_unidades::integer) as cantidad_solicitada,   \
                (a.cantidad_recibida) as cantidad_recibida,   \
                a.novedades_recepcion_id,\
                e.codigo as codigo_novedad,\
                e.descripcion as descripcion_novedad,\
                e.estado as estado_novedad,\
                a.usuario_id,\
                f.nombre as nombre_usuario,\
                a.fecha_registro,\
                ("+subquery+")as cantidad_pendiente   \
                from recepcion_mercancia_detalle a\
                inner join recepcion_mercancia b on a.recepcion_mercancia_id = b.id\
                inner join compras_ordenes_pedidos c on b.orden_pedido_id = c.orden_pedido_id\
                inner join compras_ordenes_pedidos_detalle d on c.orden_pedido_id = d.orden_pedido_id and a.codigo_producto = d.codigo_producto\
                left join novedades_recepcion_mercancia e on a.novedades_recepcion_id = e.id\
                inner join system_usuarios f on a.usuario_id = f.usuario_id\
                where a.recepcion_mercancia_id = :1 \
                 GROUP BY a.id,\
                a.recepcion_mercancia_id,\
                b.orden_pedido_id ,\
                a.codigo_producto,\
                fc_descripcion_producto(a.codigo_producto) ,\
                a.cantidad_recibida,\
                a.novedades_recepcion_id,\
                e.codigo,\
                e.descripcion , \
                e.estado,\
                a.usuario_id, \
                f.nombre,\
                a.fecha_registro;"

        const query = knex.raw(sql, { 1: obj.recepcion_id, 2: obj.numero_orden })
        console.log("listarProductosRecepcionMercancia Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query, true);
        return this.Global.checkQueryAll(result);
    }

    async modificarProductosRecepcionMercancia(recepcion_id: any, producto_mercancia: any, transaccion = null) {

        if (producto_mercancia.novedad == undefined || producto_mercancia.novedad == '') {
            producto_mercancia.novedad = { id: null };
        }

        let sql = " update recepcion_mercancia_detalle \
                set novedades_recepcion_id = :3, \
                cantidad_recibida = :4, \
                cantidad_pendiente = :5 \
                where  recepcion_mercancia_id = :1 \
                and codigo_producto =  :2 RETURNING cantidad_pendiente ; ";

        let parametros = {
            1: recepcion_id,
            2: producto_mercancia.codigo_producto,
            3: producto_mercancia.novedad.id,
            4: producto_mercancia.cantidad_recibida,
            5: producto_mercancia.cantidad_pendiente
        };
        let query = knex.raw(sql, parametros);
        if (transaccion)
            query.transacting(transaccion)
        // console.log("modificarProductosRecepcionMercancia Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query, true, transaccion);
        return this.Global.checkQueryAll(result, 'Se ha presentado un error al actualizar las cantidades del producto ' + producto_mercancia.codigo_producto, null, null, transaccion);
    }

    async finalizarRecepcionMercancia(obj: any, transaccion = null) {
        let sql = " update recepcion_mercancia set estado = '2' where  id = :1 ; ";

        let query = knex.raw(sql, { 1: obj.recepcion_id });
        if (transaccion)
            query.transacting(transaccion)
        // console.log("finalizarRecepcionMercancia Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query, true, transaccion);
        return this.Global.checkQueryAll(result, 'Se ha presentado un error al actualizar la recepcion de mercancia', null, null, transaccion);
    }

    async consultarOrdenCompra(numero_orden, empresaId) {
        let sql = " SELECT \
            a.orden_pedido_id as numero_orden,\
            a.empresa_id,\
            a.codigo_proveedor_id,\
            a.tipo_id_tercero as tipo_id_destino,\
            a.tercero_id as id_destino,\
            td.direccion as direccion_destino,\
            td.nombre_tercero as nombre_destino,\
            e.tipo_id_tercero,\
            e.tercero_id,\
            e.nombre_tercero,\
            e.direccion,\
            e.telefono,\
            a.codigo_unidad_negocio,\
            d.descripcion,\
            d.imagen,\
            a.estado, \
            j.id as nit,\
            CASE WHEN a.estado = '0' THEN 'Ingresada en bodega' \
                WHEN a.estado = '1' THEN 'Activa' \
                WHEN a.estado = '2' THEN 'Anulado' \
                WHEN a.estado = '3' THEN 'Recibida en bodega' \
                WHEN a.estado = '4' THEN 'Verificada en bodega' \
                WHEN a.estado = '5' THEN 'Bloqueada'\
                WHEN a.estado = '6' THEN 'Verificado con Pdt' END as descripcion_estado,\
            a.sw_orden_compra_finalizada,\
            CASE WHEN a.sw_orden_compra_finalizada = '0' THEN 'En Proceso ...'\
                WHEN a.sw_orden_compra_finalizada = '1' THEN 'Finalizada' END as estado_digitacion,\
            i.observacion_contrato,\
            a.observacion,\
            a.usuario_id,\
            c.nombre,\
            h.subtotal,\
            h.valor_iva,\
            h.total,\
            To_char(a.fecha_orden, 'dd-mm-yyyy') as fecha_registro,\
            coalesce(To_char(a.fecha_recibido,'dd-mm-yyyy'),'') as fecha_recibido,\
            coalesce(To_char(a.fecha_verificado,'dd-mm-yyyy'),'') as fecha_verificado,\
            CASE WHEN COALESCE (g.orden_pedido_id, 0) = 0 then 0 else 1 end as tiene_ingreso_temporal, \
            k.bodega as bodega_destino,\
            k.empresa_id as empresa_destino,\
            k.centro_utilidad as centro_utilidad_destino,\
            l.descripcion as descripcion_bodega_destino,\
            l.ubicacion as ubicacion_bodega_destino,\
            m.id as unidad_negocio_nit\
            FROM compras_ordenes_pedidos a \
            INNER JOIN empresas j ON j.empresa_id=a.empresa_id \
            inner join terceros_proveedores b on a.codigo_proveedor_id = b.codigo_proveedor_id   and b.empresa_id  = '"+ empresaId + "'\
            inner join terceros e on b.tipo_id_tercero = e.tipo_id_tercero and b.tercero_id = e.tercero_id\
            inner join system_usuarios c on a.usuario_id = c.usuario_id\
            left join unidades_negocio d on a.codigo_unidad_negocio = d.codigo_unidad_negocio\
            left join empresas as m on d.empresa_id = m.empresa_id\
            left join (\
                select aa.orden_pedido_id from inv_bodegas_movimiento_tmp_ordenes_compra aa\
            ) as g on a.orden_pedido_id = g.orden_pedido_id\
            left join (\
                select aa.numero_orden, SUM(subtotal) AS subtotal, SUM(valor_iva) AS valor_iva, SUM(total) AS total  from (\
                    select\
                    a.orden_pedido_id as numero_orden,\
                    (a.numero_unidades::integer * a.valor) as subtotal,\
                    ((a.porc_iva / 100) * (a.numero_unidades::integer * a.valor)) as valor_iva,\
                    ((a.numero_unidades::integer * a.valor) + ((a.porc_iva / 100) * (a.numero_unidades::integer * a.valor))) as total\
                    from compras_ordenes_pedidos_detalle as a\
                ) aa GROUP BY 1\
            ) as h on a.orden_pedido_id = h.numero_orden\
            left join (\
                select bb.codigo_proveedor_id, bb.observaciones as observacion_contrato from contratacion_produc_proveedor bb\
            ) as i on a.codigo_proveedor_id = i.codigo_proveedor_id\
            left join compras_ordenes_destino k on k.orden_compra_id = a.orden_pedido_id\
            left join bodegas l on l.bodega = k.bodega and l.empresa_id = k.empresa_id and l.centro_utilidad = k.centro_utilidad\
            left join terceros td on a.tipo_id_tercero = td.tipo_id_tercero and a.tercero_id = td.tercero_id \
            WHERE a.orden_pedido_id = :1 ";

        let query = knex.raw(sql, { 1: numero_orden });
        // console.log("consultarOrdenCompra Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query, true);
        return this.Global.checkQueryAll(result);
    }

    async modificarObservacion(numero_orden, observacion, transaccion = null) {

        var sql = "  update compras_ordenes_pedidos set observacion = :2 where orden_pedido_id = :1 and (estado= '1' or estado = '3' or estado = '4' or estado = '6') ";

        let query = knex.raw(sql, { 1: numero_orden, 2: observacion });
        if (transaccion)
            query.transacting(transaccion)
        // console.log("finalizarRecepcionMercancia Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query, true, transaccion);
        return this.Global.checkQueryAll(result, 'Se ha presentado un error al actualizar la recepcion de mercancia', null, null, transaccion);
    }

    async listOrdenCompraDestino_1(parametros: any, transaccion = null) {
        let sql = " SELECT td.nombre_tercero as nombre_destino \
            FROM compras_ordenes_pedidos a\
            left join terceros td on a.tipo_id_tercero = td.tipo_id_tercero and a.tercero_id = td.tercero_id \
            WHERE orden_pedido_id = :1 ";

        let query = knex.raw(sql, { 1: parametros.orden_compra_id });
        // console.log("listOrdenCompraDestino_1 Query ---------------------------------- ", this.Global.sql(query));
        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Global.builderSelectResponse(query, true, transaccion);
        // return this.Global.checkQueryAll(result);
        return this.Global.query({ result, transaccion });
    }

    async updateDestinoOrden(parametros: any, transaccion = null) {
        let accion = '';
        let sql = " SELECT tipo_id_tercero,tercero_id FROM compras_ordenes_pedidos WHERE orden_pedido_id = :1 ";
        let dato = {};

        let query_0 = knex.raw(sql, { 1: parametros.ordenCompraId });
        let result_0 = await this.Global.builderSelectResponse(query_0, true);
        let resultado = await this.Global.checkQueryAll(result_0);

        dato = resultado[0];
        accion = '2';
        sql = "UPDATE compras_ordenes_pedidos set tipo_id_tercero = :2, tercero_id = :3 WHERE orden_pedido_id = :1 ";

        let query = knex.raw(sql, { 1: parametros.ordenCompraId, 2: parametros.tipo_id_tercero, 3: parametros.tercero_id });

        let resultReturn = {
            accion: null,
            anterior: null
        }
        resultReturn.accion = accion;
        resultReturn.anterior = dato;

        if (transaccion)
            query.transacting(transaccion)
        // console.log("updateDestinoOrden Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query, true, transaccion);
        let resultado1 = this.Global.checkQueryAll(result, 'Se ha presentado un error al actualizar el destino de la orden de compra', null, null, transaccion);

        return resultReturn
    }

    async borrarBodegaOrden(orden, transaccion = null) {
        let sql = " UPDATE compras_ordenes_pedidos set tipo_id_tercero = null, tercero_id = null WHERE orden_pedido_id = :1 ";

        let query = knex.raw(sql, { 1: orden });
        if (transaccion)
            query.transacting(transaccion)
        // console.log("updateDestinoOrden Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query, true, transaccion);
        return this.Global.checkQueryAll(result, 'Se ha presentado un error al quitar el destino de la orden de compra', null, null, transaccion);

    }
}


export default Query;
