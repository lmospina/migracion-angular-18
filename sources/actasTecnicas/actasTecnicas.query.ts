import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Settings from '../../lib/Settings';
import Constants from '../../lib/Constants';

class Query {

    Error: Error;
    Settings: any;
    Constants: any;
    Glb: Global;

    constructor() {
        this.Error = new Error();
        this.Settings = Settings;
        this.Constants = Constants;
        this.Glb = new Global();
    }

    async listarProveedores(obj) {

        var sql = `select
        b.codigo_proveedor_id,
        a.tipo_id_tercero,
        a.tercero_id,
        a.nombre_tercero as nombre_proveedor,
        a.direccion,
        a.telefono
    from
        terceros a
    inner join
            terceros_proveedores b
                on
        a.tipo_id_tercero = b.tipo_id_tercero
        and a.tercero_id = b.tercero_id
        and b.empresa_id = :1
        where \n`;
        if ((obj.proveedor != null && obj.proveedor != undefined) && (obj.proveedor != '' && obj.proveedor != 'null')) {
            sql += `a.tipo_id_tercero ilike :2
            or a.tercero_id ilike :2
            or a.nombre_tercero ilike :2
            or a.direccion ilike :2
            or a.telefono ilike :2`
        } else {
            sql += `true \n`
        }

        sql += ` order by 4
    LIMIT 30
    `
        const query = knex.raw(sql, { 1: obj.empresaId, 2: '%'+obj.proveedor+'%' });
        let result = await this.Glb.builderSelectResponse(query);
        result = await this.Glb.query({result});
        return result;
    }

    async listarActasTecnicas(obj) {

        var terminoBusqueda = 'true';
        var codigoProveedor = 'true';

        if (obj.termino != null && obj.termino != 'null' && obj.termino != '') {
            terminoBusqueda=  "a.orden_pedido_id = "+obj.termino;
        }

        if (obj.codigoProveedor != null && obj.codigoProveedor != 'null' &&  obj.codigoProveedor != '') {
            codigoProveedor =  "a.codigo_proveedor_id = "+obj.codigoProveedor;
        }

        var sql = `
        select
            a.orden_pedido_id as numero_orden,
            c.tipo_id_tercero,
            c.tercero_id,
            c.nombre_tercero,
            b.codigo_proveedor_id,
            a.observacion as observaciones,
            TO_CHAR(a.fecha_registro,
            'DD-MM-YYYY hh:mm:ss pm') as fecha_registro
        from
            compras_ordenes_pedidos as a
        inner join
            terceros_proveedores as b
                on a.codigo_proveedor_id = b.codigo_proveedor_id
                and b.empresa_id = '${obj.empresaId}'
        inner join
            terceros as c
                on b.tipo_id_tercero = c.tipo_id_tercero
                and b.tercero_id = c.tercero_id
                where ${terminoBusqueda}
                and ${codigoProveedor}
                order by numero_orden desc
                limit 50`
        const query = knex.raw(sql);
        let result = await this.Glb.builderSelectResponse(query);
        result = await this.Glb.query({result});
        return result;


    }

    async obtenerRegistrosRecepcion(fechaInicial: String, fechaFinal: String, filtro: String) {
        var sql = `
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
                TO_CHAR(a.fecha_registro, 'dd-mm-yyyy') AS fecha_registro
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
                a.fecha_registro DESC LIMIT '25'
                
        `;
        const query_0 = knex.raw(sql, { 1: "" + fechaInicial + " 00:00:00", 2: "" + fechaFinal + " 23:59:00", 3: "%" + filtro + "%" });
        console.log(query_0.toString());
        const query = await query_0;
        return query;
    }

    async registrarRecepcionMercancia(obj: any) {
        var temperatura = (obj.temperatura === '') ? obj.temperatura : null;
        var medicamentos = (obj.medicamentos === 'true') ? '1' : '0';
        var dispositivos = (obj.dispositivos === 'true') ? '1' : '0';
        var sql = (obj.status == 0) ? "BEGIN;\n" : "";
        sql += `
            INSERT INTO 
                recepcion_mercancia (
                empresa_id,
                codigo_proveedor_id,
                orden_pedido_id,
                inv_transportador_id,
                novedades_recepcion_id,
                numero_guia,
                numero_factura,
                cantidad_cajas,
                cantidad_neveras,
                temperatura_neveras,
                contiene_medicamentos,
                contiene_dispositivos,
                usuario_id,
                fecha_recepcion,
                hora_recepcion,
                observacion) 
            VALUES 
                ( :1, :2, :3, :4, :5, :6, :7, :8, :9, :10, :11, :12, :13, :14, :15, :16 ) 
            RETURNING 
                id;`;

        var parametros = {
            1: obj.empresaId,
            2: obj.proveedor,
            3: obj.ordenCompraId,
            4: obj.transportador,
            5: obj.novedad,
            6: obj.guiaId,
            7: obj.facturaId,
            8: obj.cntCajas,
            9: obj.cntNeveras,
            10: temperatura,
            11: medicamentos,
            12: dispositivos,
            13: obj.usuarioId,
            14: obj.fecha,
            15: obj.horaIngreso,
            16: obj.observaciones
        };
        const query_0 = knex.raw(sql, parametros);
        console.log(query_0.toString());
        const query = await query_0;
        this.actualizarEstadoOrdenCompra(obj.ordenCompraId, '3');
        return query;
    }

    async actualizarEstadoOrdenCompra(ordenCompra: any, estado: String) {
        var sql_aux = " ";

        if (estado === '3')
            sql_aux = " ,fecha_recibido = now() ";
        if (estado === '4')
            sql_aux = " ,fecha_verificado = now() ";
        if (estado === '6')
            sql_aux = " ,fecha_verificado = now() ";
        var sql = " UPDATE compras_ordenes_pedidos SET estado = :2 " + sql_aux + " WHERE orden_pedido_id = :1  ";
        const query_0 = knex.raw(sql, { 1: ordenCompra, 2: estado });
        console.log(query_0.toString());
        const query = await query_0;
    }


    async listarDetalleOrden(data: any) {

        let sql = `
        select
            "a"."empresa_id_pedido",
            "a"."centro_utilidad_pedido",
            "a"."bodega_pedido",
            "b"."orden_pedido_id",
            "b"."codigo_producto",
            fc_descripcion_producto_alterno(b.codigo_producto) AS descripcion,
            "b"."numero_unidades",
            "b"."valor",
            "b"."porc_iva",
            "b"."fecha_vencimiento_temp",
            "b"."lote_temp",
            "b"."item_id",
            c.cantidad,
            CASE
                WHEN c.acta_tecnica_id is not null THEN '1'
                ELSE '0'
            END AS estado_acta,
            acta_tecnica_id
        from
            "compras_ordenes_pedidos_detalle" as "b"
            inner join "compras_ordenes_pedidos" as "a" on "b"."orden_pedido_id" = "a"."orden_pedido_id"
            left join esm_acta_tecnica c on "c"."orden_pedido_id" = "a"."orden_pedido_id" and "b"."codigo_producto" = "c"."codigo_producto"
        where(
            "b"."orden_pedido_id" = :1
        ) order by b.codigo_producto`;

        const query = knex.raw(sql, { 1: data.ordenPedido });
        console.log("consulta en listarDetalleOrden ---->>>> ", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        result = await this.Glb.query({result});
        return result;
    }

    async actualizarRegistroInvima(obj: any, transaccion = null){
        let query = knex("inventarios_productos").
            where("codigo_producto", obj.codigo_producto).
            update({codigo_invima: obj.nuevoRegistroSanitario});
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        result = await this.Glb.query({result, cero: 'Error al actualizar codigo invima.'});
        return result;
    }

    async listarProducto(obj: any) {

        var sql = `select
            fc_descripcion_producto_alterno(a.codigo_producto) as descripcion_producto,
            b.descripcion as nombre_generico,
            c.descripcion || ' x ' || a.cantidad as presentacion_comercial,
            d.descripcion as fabricante,
            e.numero_unidades as cantidad,
            a.codigo_invima as codigo_invima,
            e.numero_unidades - coalesce((select sum(x.cantidad) from esm_acta_tecnica x where x.codigo_producto = a.codigo_producto and x.orden_pedido_id = :1), 0) as cantidad_restante
        from
            inventarios_productos as a
            inner join inv_subclases_inventarios as b on a.grupo_id = b.grupo_id
            and a.clase_id = b.clase_id
            and a.subclase_id = b.subclase_id
            inner join inv_presentacioncomercial as c on a.presentacioncomercial_id = c.presentacioncomercial_id
            inner join inv_fabricantes as d on d.fabricante_id = a.fabricante_id
            inner join compras_ordenes_pedidos_detalle as e on e.codigo_producto = a.codigo_producto
            and e.orden_pedido_id = :1
        where
            (a.codigo_producto = :2)`;


        const query = knex.raw(sql, { 1: obj.ordenPedido, 2: obj.codigoProducto });
        console.log("consulta en listarProducto ---->>>> ***", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        result = await this.Glb.query({result});
        return result;
    }


    async guardarActa(obj: any, transaccion = null) {
        console.log("\--------------------------------------------------------------------n\n\n >>> ", obj, " <<<\n\n\n\n\n--------------------------------------------------------------------");
        let temperatura = (obj.temperatura != '') ? obj.temperatura : null;

        let sql = `
        insert into esm_acta_tecnica(
            empresa_id,
            centro_utilidad,
            bodega,
            usuario_id,
            orden_pedido_id,
            codigo_producto,
            lote,
            fecha_vencimiento,
            numero_factura,
            numero_remision,
            registro_sanitario,
            argumentacion_doble_muestreo,
            total_corrugadas,
            unidad_corrugadas,
            unidad_corrugadas_a_muestrear,
            corrugadas_a_muestrear,
            sw_concepto_calidad,
            observacion,
            responsable_realiza,
            responsable_verifica,
            cantidad,
            c_nc_lote,
            c_nc_vencimiento,
            prefijo,
            numero,
            unidades_a_muestrear,
            unidades_adicionales_a_muestrear,
            relacion_defectos,
            cantidad_defectusos,
            maximo_permitido,
            observacion_defectuosos,
            observacion_calidad,
            fabricante,
            temperatura
        ) values (
            :1,
            :2,
            :3,
            :4,
            :5,
            :6,
            :7,
            :8,
            :9,
            :10,
            :11,
            :12,
            :13,
            :14,
            :15,
            :16,
            :17,
            :18,
            :19,
            :20,
            :21,
            :22,
            :23,
            :24,
            :25,
            :26,
            :27,
            :28,
            :29,
            :30,
            :31,
            :32,
            :33,
            :34
        ) RETURNING acta_tecnica_id;`;

        let parametros = {
            1: obj.empresa,
            2: obj.centro_utilidad,
            3: obj.bodega,
            4: obj.usuario_id,
            5: obj.orden_pedido_id,
            6: obj.codigo_producto,
            7: obj.lote,
            8: obj.fecha_vencimiento,
            9: obj.numero_factura,
            10: obj.numero_remision,
            11: obj.registro_sanitario,
            12: obj.argumentacion_doble_muestreo,
            13: obj.total_corrugadas,
            14: obj.unidad_corrugadas,
            15: obj.unidad_corrugadas_a_muestrear,
            16: obj.corrugadas_a_muestrear,
            17: obj.sw_concepto_calidad,
            18: obj.observacion,
            19: obj.responsable_realiza,
            20: obj.responsable_verifica,
            21: obj.cantidad,
            22: obj.c_nc_lote,
            23: obj.c_nc_vencimiento,
            24: obj.prefijo,
            25: obj.numero,
            26: obj.unidades_a_muestrear,
            27: obj.unidades_adicionales_a_muestrear,
            28: obj.relacion_defectos,
            29: ((obj.cantidad_defectusos != '')?obj.cantidad_defectusos:0),
            30: ((obj.maximo_permitido != '')?obj.maximo_permitido:0),
            31: obj.observacion_defectuosos,
            32: obj.observacion_calidad,
            33: obj.fabricante,
            34: temperatura
        }

        const query = knex.raw(sql, parametros);
        console.log("consulta en guardarActa ---->>>> ***", query.toString());
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        result = await this.Glb.query({result, cero: 'Error al insertar acta tecnica', value: 'acta_tecnica_id'});
        return result;
    }


    async evalucacionVisual(obj: any, transaccion = null) {
        var query = knex("esm_acta_tecnica_evaluacion_visual").insert(obj.evaluaciones.map(obj => ({
            acta_tecnica_id: obj.acta_tecnica_id,
            evaluacion_visual_id: obj.evaluacion_visual_id,
            observaciones: obj.observacionEvaluacion,
            sw_cumple: obj.sw_cumple ? 1 : 0  
        })));
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        result = await this.Glb.query({result, cero: 'Error al insertar acta tecnica'});
        if(result != obj.evaluaciones.length) throw {msg: `Error al ingresar evaluaciones`};
        return result;
    }


    async getProductoActaTecnica (obj){
        let sql = `
        select
            orden_pedido_id,
            b.descripcion as nombre_bodega,
            fc_descripcion_producto_alterno(a.codigo_producto) as descripcion_producto,
            d.descripcion || ' x ' || a.cantidad as presentacion_comercial,
            f.descripcion as origen,
            e.descripcion as nombre_generico,
            g.tipo_id_tercero,
            g.id,
            g.razon_social,
            a.*,
            to_char(a.fecha_vencimiento, 'YYYY-MM-DD') AS fecha_vencimiento,
            case
                WHEN a.relacion_defectos is null
                or a.relacion_defectos = '' THEN 'N/A'
                else a.relacion_defectos
            end as relacion_defectos2,
            (
                SELECT
                    sw_cumple
                FROM
                    esm_acta_tecnica_evaluacion_visual as b
                where
                    b.acta_tecnica_id = a.acta_tecnica_id
                    AND evaluacion_visual_id = 1
                limit
                    1
            ) as uno,
            (
                SELECT
                    sw_cumple
                FROM
                    esm_acta_tecnica_evaluacion_visual as b
                where
                    b.acta_tecnica_id = a.acta_tecnica_id
                    AND evaluacion_visual_id = 2
                limit
                    1
            ) as dos,
            (
                SELECT
                    sw_cumple
                FROM
                    esm_acta_tecnica_evaluacion_visual as b
                where
                    b.acta_tecnica_id = a.acta_tecnica_id
                    AND evaluacion_visual_id = 3
                limit
                    1
            ) as tres,
            (
                SELECT
                    sw_cumple
                FROM
                    esm_acta_tecnica_evaluacion_visual as b
                where
                    b.acta_tecnica_id = a.acta_tecnica_id
                    AND evaluacion_visual_id = 4
                limit
                    1
            ) as cuatro,
            (
                SELECT
                    observaciones
                FROM
                    esm_acta_tecnica_evaluacion_visual as b
                where
                    b.acta_tecnica_id = a.acta_tecnica_id
                    AND observaciones <> ''
                limit
                    1
            ) as observacion_visual,
            TO_CHAR(a.fecha_registro, 'DD-MM-YYYY hh:mm pm') as fecha_registro
        from
            esm_acta_tecnica as a
            inner join bodegas as b on (
                a.empresa_id = b.empresa_id
                and a.centro_utilidad = b.centro_utilidad
                and a.bodega = b.bodega
            )
            INNER JOIN inventarios_productos as c on (a.codigo_producto = c.codigo_producto)
            inner join inv_presentacioncomercial as d on (
                c.presentacioncomercial_id = d.presentacioncomercial_id
            )
            inner join inv_subclases_inventarios as e on (
                e.grupo_id = c.grupo_id
                and e.clase_id = c.clase_id
                and e.subclase_id = c.subclase_id
            )
            INNER JOIN inv_fabricantes as f on (f.fabricante_id = c.fabricante_id)
            left join empresas as g on g.empresa_id = a.empresa_id
        WHERE
            true
            and a.orden_pedido_id = :1
            and a.codigo_producto :: text = :2
            and a.acta_tecnica_id = :3
        order by
            a.acta_tecnica_id`;
        const query = knex.raw(sql, { 1: obj.ordenPedido, 2: obj.codigoProducto, 3: obj.actaTecnicaId });
        console.log("consulta en guardarActa ---->>>> ***", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        result = await this.Glb.query({result, cero: 'Error al obtener el detalle del acta tecnica para imprimir.'});
        return result;
    
    }



}


export default Query;
