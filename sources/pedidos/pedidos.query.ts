import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Stns from '../../lib/Settings';
import Cnts from '../../lib/Constants';
import { query } from 'express';

class PedidosQuery {

    Error: Error;
    Settings: any;
    Cnts: any;
    Glb: Global;
    knex: any = knex;

    constructor() {
        this.Error = new Error();
        this.Cnts = Cnts;
        this.Glb = new Global();
    }

    /**
        * Descripcion: Metodo encargado de traer el id de la planilla por documento
        * @param {numeroPedido} any{} : numero del pedido
        * @param {tipoPedido} any{} : tipo del pedido
        * @param {empresaId} any{} : empresa del pedido
        * @returns {response {error: bool, payload: any[]}}
    */
    async consultarLogs(obj:any){
        var sql = " SELECT a.*, b.nombre, \
                CASE  WHEN a.codigo_producto != '0' THEN fc_descripcion_producto(a.codigo_producto) else 'N/A' END as descripcion_producto,\
                CASE  WHEN a.accion = '0' THEN 'Modificado' WHEN a.accion = '1' THEN 'Eliminado' else 'Pedido Anulado' END as descripcion_accion, \
                to_char(a.fecha, 'yyyy-mm-dd hh:mi:ss AM') as fecha_registro\
                FROM logs_pedidos as a\
                INNER JOIN system_usuarios b ON a.usuario_responsable = b.usuario_id\
                WHERE a.pedido = :1\
                AND a.tipo_pedido = :2\
                AND a.empresa_id = :3 ORDER BY a.codigo_producto, a.fecha ASC ";
        let query  = knex.raw(sql, {1:obj.numeroPedido, 2:obj.tipoPedido, 3:obj.empresaId});
        return await this.Glb.builderSelectResponse(query);
    }


    /**
        * Descripcion: Metodo encargado de traer el id de la planilla por documento
        * @param {numeroPedido} any{} : numero del pedido
        * @param {tipoPedido} any{} : tipo del pedido
        * @param {empresaId} any{} : empresa del pedido
        * @returns {response {error: bool, payload: any[]}}
    */
     async insertarAutoriacionesFarmacia(numeroPedido:string, transaccion = null){
        let tipoPedido = '1';
        var sql = `
        INSERT INTO autorizaciones_productos_pedidos(
            tipo_pedido,
            pedido_id,
            codigo_producto,
            fecha_solicitud,
            empresa_id,
        estado)
        select :2 as tipo_pedido, spd.solicitud_prod_a_bod_ppal_id as pedido_id, spd.codigo_producto, CURRENT_TIMESTAMP as fecha_solicitud,sp.empresa_destino, '0' as estado
        from solicitud_productos_a_bodega_principal_detalle spd
        inner join solicitud_productos_a_bodega_principal sp on sp.solicitud_prod_a_bod_ppal_id = spd.solicitud_prod_a_bod_ppal_id
        inner join inventarios_productos ip on ip.codigo_producto = spd.codigo_producto
        left join autorizaciones_productos_pedidos as au on au.codigo_producto = spd.codigo_producto and au.pedido_id = spd.solicitud_prod_a_bod_ppal_id  and au.empresa_id = spd.farmacia_id  and au.tipo_pedido = :2
        where spd.solicitud_prod_a_bod_ppal_id = :1 and au.autorizaciones_productos_pedidos_id is null and ip.estado  = '0' `;
        let query  = knex.raw(sql, {1: numeroPedido, 2: tipoPedido});
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }


    /**
        * Descripcion: Metodo encargado de traer el id de la planilla por documento
        * @param {numeroPedido} any{} : numero del pedido
        * @param {tipoPedido} any{} : tipo del pedido
        * @param {empresaId} any{} : empresa del pedido
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarVerificacionProductos(numeroPedido:string, codigoProducto:number, tipoPedido:number,estadoActual:boolean, pagina = 1){
        let sql = "";
        let limite = estadoActual===true ? 1 : Cnts.db.limit;
        let offsett = estadoActual===true ? 0 : (pagina - 1) * Cnts.db.limit;

        if (tipoPedido === 0) {
            sql = ` a.pedido_id,a.codigo_producto,fc_descripcion_producto(a.codigo_producto) AS descripcion_producto,
                    a.estado,a.autorizaciones_productos_pedidos_id,
                    case when a.estado='0'
                        then 'Por Verificar' when (a.estado='1')
                        then 'Aprobado'
                        else 'Denegado' end AS estado_verificado,
                    to_char(a.fecha_verificacion, 'DD-MM-YYYY HH12:MI:SS AM') AS fecha_verificacion,
                    a.usuario_id,e.nombre,d.numero_unidades
                    FROM
                        autorizaciones_productos_pedidos AS a
                    INNER JOIN ventas_ordenes_pedidos AS b ON (a.pedido_id=b.pedido_cliente_id)
                    INNER JOIN ventas_ordenes_pedidos_d AS d ON (b.pedido_cliente_id=d.pedido_cliente_id AND a.codigo_producto=d.codigo_producto)
                    LEFT JOIN system_usuarios AS e ON (a.usuario_id=e.usuario_id)
                    WHERE
                    a.pedido_id = :1 AND a.tipo_pedido = :2 AND
                    a.codigo_producto = :3
                    ORDER BY a.fecha_verificacion DESC
                    `;
        } else {
            sql = ` a.autorizaciones_productos_pedidos_id,a.tipo_pedido,
                    a.pedido_id,a.codigo_producto,
                    a.estado,
                    case when a.estado='0'
                        then 'Por Verificar' when (a.estado='1')
                        then 'Aprobado'
                        else 'Denegado' end AS estado_verificado,
                    to_char(a.fecha_solicitud, 'DD-MM-YYYY HH12:MI:SS AM') AS fecha_solicitud,a.usuario_id AS usuario_verifica,
                    to_char(a.fecha_verificacion, 'DD-MM-YYYY HH12:MI:SS AM') AS fecha_verificacion,
                    a.usuario_id,
                    a.empresa_id,fc_descripcion_producto(a.codigo_producto) AS descripcion_producto,
                    d.descripcion AS nombre_tercero, '' AS tipo_id_tercero, '' AS tercero_id,
                    (SELECT count(pedido_id)
                        FROM autorizaciones_productos_pedidos
                        WHERE pedido_id = a.pedido_id AND
                            empresa_id=a.empresa_id AND
                        tipo_pedido=a.tipo_pedido AND estado = '0' ) AS poraprobacion,
                    b.fecha_registro AS fechaPedido,c.cantidad_solic AS numero_unidades,e.nombre
                    FROM autorizaciones_productos_pedidos  AS a
                    INNER JOIN solicitud_productos_a_bodega_principal AS b ON (a.pedido_id=b.solicitud_prod_a_bod_ppal_id)
                    INNER JOIN solicitud_productos_a_bodega_principal_detalle AS c ON (c.solicitud_prod_a_bod_ppal_id=b.solicitud_prod_a_bod_ppal_id and a.codigo_producto=c.codigo_producto)
                    INNER JOIN bodegas AS d ON (b.farmacia_id=d.empresa_id AND b.centro_utilidad=d.centro_utilidad AND b.bodega=d.bodega)
                    LEFT JOIN system_usuarios AS e ON (a.usuario_id=e.usuario_id)
                    WHERE
                        a.pedido_id = :1 AND a.tipo_pedido = :2
                        AND a.codigo_producto = :3
                        ORDER BY a.fecha_verificacion DESC
                        `;
        }

        var query = knex.select(knex.raw(sql, {1: numeroPedido, 2: tipoPedido, 3: codigoProducto})).
            limit(limite).
            offset(offsett);

        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }


    //------------------------------------------------------------------------------------------------
    //Productos
    //------------------------------------------------------------------------------------------------

    async validarUnidadMedidaProducto(codigoProducto: string, cantidad: number){

        let sql = `select case when ( :1 % coalesce(unidad_medida, 1)) = 0 then '1' else '0' end as valido, unidad_medida from
                    inventarios_productos where codigo_producto = :2 `;
        let query = knex.raw(sql, {1 : cantidad, 2 : codigoProducto});

        return await this.Glb.rawSelectResponse(query);
    }

    /**
        * Descripcion: Valida que un codigo producto se encuentre en inventarios_productos
        * @param {codigoProducto} string : codigo producto o codigos proeductos sperados por coma para el in
        * @param {multiple} boolean : Incidca si viene un codigo producto o varios
        * @return {response {error: bool, payload: any[]}}
    */
    async validarProducto(codigoProducto: string,  multiple = false){
        var sql = " select a. *, fc_descripcion_producto(a.codigo_producto) as descripcion_producto from inventarios_productos a where a.codigo_producto " + (multiple ? `in (${codigoProducto})` : `= '${codigoProducto}'`);
        let query = knex.raw(sql);
        return await this.Glb.builderSelectResponse(query);
    }

    async consultarPrecioReguladoProducto(empresaId: string, codigoProducto: string, contratoId: number | string, consolidado = false, terminoBusqueda = ''){

        let sql = `SELECT c.contrato_cliente_id,
                            a.codigo_producto,
                            a.precio_regulado,
                            b.sw_regulado,
                            c.empresa_id,
                            COALESCE (d.precio_pactado,0) as precio_pactado,
                            a.costo_ultima_compra,
                            split_part(coalesce(fc_precio_producto_contrato_cliente( :3, a.codigo_producto, ` + (consolidado == true ? `a.empresa_id` : `:1`) + ` ),'0'), '@', 1) as precio_producto,
                            a.empresa_id as empresa
                    FROM inventarios a  INNER JOIN inventarios_productos b
                    ON a.codigo_producto = b.codigo_producto
                    LEFT JOIN vnts_contratos_clientes c
                    ON c.empresa_id = a.empresa_id AND c.contrato_cliente_id = :3
                    LEFT JOIN vnts_contratos_clientes_productos d
                    ON d.contrato_cliente_id = c.contrato_cliente_id AND d.codigo_producto = a.codigo_producto
                    WHERE ` + (consolidado == true ? ` (a.empresa_id, b.codigo_producto) IN ` + terminoBusqueda  : ` a.empresa_id = :1 AND  b.codigo_producto = :2 ` );

        let query = knex.raw(sql, {1: empresaId, 2: codigoProducto, 3: contratoId})
        return await this.Glb.rawSelectResponse(query);
    }

    /**
        * +Descripcion:  Consultar stock producto o existencias empresa de un producto
        * @param {empresaId} string : empresa en la cual se va a validar el stock
        * @param {bodegaId} string : bodega en la cual se va a validar el stock
        * @param {codigoProducto} string : codigo de elcual se va a validar el stock
        * @param {filtro} {}any : objeto del cual se obtienen propiedades pata aplcar filtro
        * @returns {response {error: bool, payload: any[]}}
    */
    async consultarStockProducto(empresaId: string, bodegaId: string, codigoProducto: string, filtro: any){

        let sqlAux = "";
        if(filtro.activo)
            sqlAux = " and c.estado = '1'";
        if(filtro.validarBodega)
            sqlAux += " and a.centro_utilidad = '1' and a.bodega = '03' ";

        let sql = " select COALESCE(SUM(a.existencia::integer), 0) as existencia, c.estado from existencias_bodegas a\
                    inner join inventarios b on a.codigo_producto = b.codigo_producto and a.empresa_id = b.empresa_id\
                    inner join inventarios_productos c on b.codigo_producto = c.codigo_producto\
                    where a.empresa_id = :1  and a.codigo_producto = :2 and a.bodega = :3 and a.estado = '1'" +sqlAux +" group by 2";
        let query =  knex.raw(sql, {1 : empresaId, 2 : codigoProducto, 3 : bodegaId});
        let result = await this.Glb.rawSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }


    /**
        * +Descripcion: [copia consultarStockProducto] Consultar stock producto o existencias empresa de varios prodcutos
        * @param {empresaId} string : str con los productos cancantenos de la siguiente forma (empresa_id, codigo_producto, bodega),(emp ..
        * @param {filtro} {}any : objeto del cual se obtienen propiedades pata aplcar filtro
        * @returns {response {error: bool, payload: any[]}}
    */
    async consultarStockProductos(empresaId: string, bodegaId: string, str: string, filtro: any){
        let sqlAux = ``;
        if(filtro.activo)
            sqlAux = ` and c.estado = '1'`;
        if(filtro.validarBodega)
            sqlAux += ` and a.centro_utilidad = '1' and a.bodega = '03' `;

        let sql = ` select COALESCE(SUM(a.existencia::integer), 0) as existencia, a.codigo_producto, c.estado
                    from existencias_bodegas a
                    inner join inventarios b on a.codigo_producto = b.codigo_producto and a.empresa_id = b.empresa_id
                    inner join inventarios_productos c on b.codigo_producto = c.codigo_producto
                    where a.codigo_producto in (${str}) and a.empresa_id = :1 and a.bodega = :3 and a.estado = '1' ${sqlAux} group by 2, 3`;
        let query =  knex.raw(sql, {1 : empresaId, 3 : bodegaId});

        let result = await this.Glb.rawSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }


    /**
        * +Descripcion:  Consultar stock producto en farmacias
        * @param {empresaId} string : empresa en la cual se va a validar el stock
        * @param {codigoProducto} string : codigo de elcual se va a validar el stock
        * @returns {response {error: bool, payload: any[]}}
    */
    async consultarStockProductoFarmacia(empresaId: string, codigoProducto: string){
        let sql = " select COALESCE(SUM(existencia::integer),0) as existencia from existencias_bodegas where \
                codigo_producto = :1 and empresa_id = :2";
        let query =  knex.raw(sql, {2 : empresaId, 1 : codigoProducto});
        let result = await this.Glb.rawSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }


    /**
        * +Descripcion:  Consultar stock productos en farmacia
        * @param {empresaId} string : empresa en la cual se va a validar el stock
        * @param {codigoProducto} string : codigo de elcual se va a validar el stock
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarStockProductosFarmacia(empresaId: string, str: string){
        let sql = `select codigo_producto, COALESCE(SUM(existencia::integer),0) as existencia from existencias_bodegas where
                codigo_producto in (${str}) and empresa_id = :1 GROUP BY 1`;
        let query =  knex.raw(sql, {1: empresaId});
        console.log('consultarStockProductosFarmacia ::::::::::::::::::::', query.toString());
        let result = await this.Glb.rawSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    /**
        * +Descripcion:  Valida la unidad de medida de un producto
        * @param {codigoProducto} string : codigo producto a validar
        * * @param {cantidad} string : codigo de elcual se va a validar el stock
        * @returns {response {error: bool, payload: any[]}}
    */
     async validarUnidadMedidaDescipcionProducto(codigoProducto: string, cantidad: string){
        let sql = "select case when ( :1 % coalesce(unidad_medida, 1)) = 0 then '1' else '0' end as valido, unidad_medida,tipo_producto_id,fc_descripcion_producto(codigo_producto) as descripcion_producto  from\
               inventarios_productos where codigo_producto = :2 ";
        let query = knex.raw(sql, {1: parseInt(cantidad), 2: codigoProducto});
        let result = await this.Glb.rawSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'No se ha enontrado el producto al valdar la cantidad.');
    }


    /**
        * +Descripcion:  Valida la unidad de medida de un producto
        * @param {codigoProducto} string : codigo producto a validar
        * * @param {cantidad} string : codigo de elcual se va a validar el stock
        * @returns {response {error: bool, payload: any[]}}
    */
    async validarUnidadMedidaDescipcionProductoConsolidado(codigoProducto: string){
        let sql = "select distinct codigo_producto, unidad_medida,tipo_producto_id,fc_descripcion_producto(codigo_producto) as descripcion_producto  from\
               inventarios_productos where codigo_producto in (" + codigoProducto + ") ";
        let query = knex.raw(sql);
        let result = await this.Glb.rawSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'No se ha enontrado el producto al valdar la cantidad.');
    }



    async buscar_productos(obj:any){

        let and = ''

        if (obj.tipoBusqueda == 0) {
            and = `and (
                fc_descripcion_producto(b.codigo_producto) ilike '%${obj.terminoBusqueda}%'
            )`
        }else if (obj.tipoBusqueda == 1){
            and = `and (
                e.descripcion ilike '%${obj.terminoBusqueda}%'
            )`
        }else if (obj.tipoBusqueda == 2){
            and = `and (
                "a"."codigo_producto" ilike '%${obj.terminoBusqueda}%'
            )`
        }

        let sql = `select
            "a"."empresa_id",
            "a"."centro_utilidad",
            "a"."bodega",
            "f"."descripcion" as "descripcion_laboratorio",
            "e"."descripcion" as "descripcion_molecula",
            "b"."codigo_producto",
            fc_descripcion_producto(b.codigo_producto) as nombre_producto,
            "b"."unidad_id",
            "b"."estado",
            "b"."codigo_invima",
            "b"."contenido_unidad_venta",
            "b"."sw_control_fecha_vencimiento",
            "b"."codigo_cum",
            "a"."existencia_minima",
            "a"."existencia_maxima",
            a.existencia :: integer  as existencia,
            "c"."existencia" as "existencia_total",
            "c"."costo_anterior",
            "c"."costo",
            CASE
                WHEN c.costo > 0 THEN ROUND(((c.precio_venta/c.costo)-1) * 100)
                ELSE NULL
            END as porcentaje_utilidad,
            "c"."costo_penultima_compra",
            "c"."costo_ultima_compra",
            "c"."precio_venta_anterior",
            "c"."precio_venta",
            "c"."precio_minimo",
            "c"."precio_maximo",
            "c"."sw_vende",
            "c"."grupo_contratacion_id",
            "c"."nivel_autorizacion_id",
            "b"."grupo_id",
            "b"."clase_id",
            "b"."subclase_id",
            "b"."porc_iva",
            "b"."tipo_producto_id",
            0 as valor_pactado,
            "c"."precio_regulado",
            "x"."codigo" as "codigo_riesgo"
        from
            "existencias_bodegas" as "a"
        inner join
            "inventarios_productos" as "b"
                on "a"."codigo_producto" = "b"."codigo_producto"
        inner join
            "inventarios" as "c"
                on "b"."codigo_producto" = "c"."codigo_producto"
                and "a"."empresa_id" = "c"."empresa_id"
        inner join
            "inv_tipo_producto" as "d"
                on "b"."tipo_producto_id" = "d"."tipo_producto_id"
        inner join
            "inv_subclases_inventarios" as "e"
                on "b"."grupo_id" = "e"."grupo_id"
                and "b"."clase_id" = "e"."clase_id"
                and "b"."subclase_id" = "e"."subclase_id"
        inner join
            "inv_clases_inventarios" as "f"
                on "e"."grupo_id" = "f"."grupo_id"
                and "e"."clase_id" = "f"."clase_id"
        left join
            "inv_tipos_riesgos_insumos" as "x"
                on "b"."tipo_riesgo_id" = "x"."id"
        where
            (
                "a"."empresa_id" = '${obj.empresaId}'
                and "a"."centro_utilidad" = '${obj.centroUtilidadId}'
                and "a"."bodega" = '${obj.bodegaId}'
            )
            ${and}`

        let query =  knex.raw(sql);
        let result = await this.Glb.rawSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }



    async consultarExistenciasProducto(empresaId, centroUtilidadId, bodegaId, codigoProducto, filtro, transaccion = null){
        let sqlAux: any = '';
        let vencimiento: any = '';
        let excluirTempotal: any= '';
        let parametros = {1: empresaId, 3: centroUtilidadId, 4: bodegaId}

        if(filtro.activos){
            sqlAux = `and a.existencia_actual > 0 and a.estado = '1'`;
            //El producto no ha sido autorizado
            if(filtro.estadoAprobacion !== '1')
                sqlAux += "  and d.estado = '1'";
        }
        if(filtro.codigoLote && filtro.fechaVencimiento){
            sqlAux += "and a.lote = :5 and a.fecha_vencimiento = :6 " + "::DATE ";
            parametros['5'] = filtro.codigoLote;
            parametros['6'] = filtro.fechaVencimiento;
        }
        if( ('tmpId' in filtro && 'usuarioId' in filtro != null ) && (filtro.tmpId != null && filtro.usuarioId != null))
            {excluirTempotal = " and (aa.doc_tmp_id , aa.usuario_id) NOT IN ((" + filtro.tmpId + ", " +filtro.usuarioId + ")) ";}
        if(!filtro.filterVencimiento)
            vencimiento = "and to_char(a.fecha_vencimiento, 'yyyy-mm-dd')::DATE > to_char(now(), 'yyyy-mm-dd')::DATE ";

        let sql = `select
                        (to_char(a.fecha_vencimiento, 'yyyy-mm-dd')::DATE >= to_char(now(), 'yyyy-mm-dd')::DATE) as x,
                        to_char(now(), 'yyyy-mm-dd')::DATE as nowwww,
                        a.fecha_vencimiento::varchar as fb,
                        a.empresa_id,
                        ${filtro?.meses ? '(EXTRACT(YEAR FROM age(a.fecha_vencimiento, CURRENT_DATE)) * 12 + EXTRACT(MONTH FROM age(a.fecha_vencimiento, CURRENT_DATE))) AS meses_restantes,' : ''}
                        a.centro_utilidad,
                        a.bodega as bodega_id,
                        a.codigo_producto,
                        fc_descripcion_producto(a.codigo_producto) as descripcion_producto,
                        a.lote,
                        to_char(a.fecha_vencimiento, 'dd-mm-yyyy') as fecha_vencimiento,
                        a.existencia_actual,
                        d.estado,
                        a.existencia_actual - (
                            coalesce(
                            (
                                select
                                sum(cantidad)
                            from
                                inv_bodegas_movimiento_tmp_d aa
                                inner join login_empresas as le on le.login_id = aa.usuario_id
                                and le.empresa_id = aa.empresa_id
                                inner join inv_bodegas_movimiento_tmp bb on bb.doc_tmp_id = aa.doc_tmp_id
                            where
                                aa.codigo_producto = a.codigo_producto
                                and aa.lote = a.lote
                                and aa.fecha_vencimiento = a.fecha_vencimiento
                                and aa.empresa_id = a.empresa_id
                                and aa.centro_utilidad = a.centro_utilidad
                                and aa.bodega = a.bodega
                                and bb.bodegas_doc_id not in (select bodegas_doc_id from documentos d inner join inv_bodegas_documentos ibd on ibd.documento_id = d.documento_id where d.tipo_doc_general_id  = 'I002' and ibd.empresa_id = a.empresa_id)
                                and(
                                    (
                                        aa.empresa_id = '03'
                                        and le.rol_id in ('9', '6', '8')
                                    )
                                    or (
                                        aa.empresa_id = 'EC'
                                        and le.rol_id in ('44', '55')
                                    )
                                ) ${excluirTempotal})::integer, 0)
                        ) as disponible,
                        0 as cantidad_nueva,
                        0 as cantidad_restar
                    from
                        existencias_bodegas_lote_fv a
                    inner join existencias_bodegas b on
                        a.empresa_id = b.empresa_id
                        and a.centro_utilidad = b.centro_utilidad
                        and a.bodega = b.bodega
                        and a.codigo_producto = b.codigo_producto
                        and a.centro_utilidad = :3
                        and a.bodega = :4
                    inner join inventarios c on
                        b.codigo_producto = c.codigo_producto
                        and b.empresa_id = c.empresa_id
                    inner join inventarios_productos d on
                        c.codigo_producto = d.codigo_producto
                    where
                        a.empresa_id = :1
                        ${vencimiento} and `
                        + (codigoProducto ? `a.codigo_producto ${Array.isArray(codigoProducto) ? `in ('` + codigoProducto.join(`','`) + `')` : `= '` + codigoProducto + `'`}`  : ``) +
                        (filtro.codigosMultiples ? filtro.codigosMultiples : '') +
                        `${sqlAux}
                    order by
                        a.existencia_actual desc,
                        a.fecha_registro desc,
                        fecha_vencimiento desc`;

        const query = knex.raw(sql, parametros);
        console.log("consultarExistenciasProducto Query ---------------------------------- ", query.toString());
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({result, transaccion});
    }

    async consultarCantidadTotalPendienteProducto(empresaId, bodegaId, codigoProducto, fechaRegistroPedido){
        let sql = `select coalesce(sum(cantidad_total_pendiente), 0) as cantidad_total_pendiente
                from (
                  select b.codigo_producto, coalesce(SUM( b.cantidad_pendiente),0) AS cantidad_total_pendiente
                  from solicitud_productos_a_bodega_principal a
                  inner join solicitud_productos_a_bodega_principal_detalle b ON a.solicitud_prod_a_bod_ppal_id = b.solicitud_prod_a_bod_ppal_id
                  where a.empresa_destino = :1 and b.codigo_producto = :2 and a.bodega_destino = :4 and b.cantidad_pendiente > 0
                  and a.estado <> '11' and a.fecha_registro < :3 GROUP BY 1
                  union
                  SELECT
                  b.codigo_producto,
                  coalesce(SUM((b.numero_unidades - b.cantidad_despachada)),0) as cantidad_total_pendiente
                  FROM ventas_ordenes_pedidos a
                  inner join ventas_ordenes_pedidos_d b ON a.pedido_cliente_id = b.pedido_cliente_id
                  where a.estado <> '11' and a.empresa_id = :1 and b.codigo_producto = :2 and a.bodega_destino = :4 and (b.numero_unidades - b.cantidad_despachada) > 0
                  and a.fecha_registro < :3 and a.estado = '1' GROUP BY 1
                ) as a`;
        const query = knex.raw(sql, {1: empresaId, 2: codigoProducto, 3: fechaRegistroPedido, 4 : bodegaId})
        let result =  await this.Glb.rawSelectResponse(query);
        return this.Glb.checkQueryAll(result, null, 'cantidad_total_pendiente');
    }


    async validarProductoInventarioConCosto(empresaId, codigoProducto){
        let query = knex.select('*').from('inventarios').where('empresa_id', empresaId).where('costo', '>', 0);
        if(Array.isArray(codigoProducto)) query.whereIn('codigo_producto', codigoProducto);
        else query.where('codigo_producto', codigoProducto);
        let result =  await this.Glb.rawSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async validarProductoInventariosProductosConCosto(empresaId, codigoProducto){
        let query = knex.select(['ip.*', knex.raw('fc_descripcion_producto(i.codigo_producto)'), "i.precio_regulado"])
            .from('inventarios as i')
            .innerJoin("inventarios_productos as ip", "i.codigo_producto", "ip.codigo_producto")
            .where('empresa_id', empresaId).where('i.costo', '>', 0)
        if(Array.isArray(codigoProducto)) query.whereIn('i.codigo_producto', codigoProducto);
        else query.where('i.codigo_producto', codigoProducto);
        let result =  await this.Glb.rawSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }



}
export default PedidosQuery;

