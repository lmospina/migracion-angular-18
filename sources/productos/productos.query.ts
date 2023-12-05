import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Settings from '../../lib/Settings';
import Cnts from '../../lib/Constants';

class Query {

    Error: Error;
    Settings: any;
    Cnts: any;
    Glb: any;

    constructor() {
        this.Error = new Error();
        this.Settings = Settings;
        this.Cnts = Cnts;
        this.Glb = new Global();
    }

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



}

export default Query;
