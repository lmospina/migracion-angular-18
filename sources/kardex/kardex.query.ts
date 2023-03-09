import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Stns from '../../lib/Settings';
import Cnts from '../../lib/Constants';
import Settings from '../../lib/Settings';
import Constants from '../../lib/Constants';

class Query {

    Error: Error;
    Settings: any;
    Constants: any;
    Global: Global;
    result: any

    constructor() {
        this.Error = new Error();
        this.Settings = Settings;
        this.Constants = Constants;
        this.Global = new Global();
    }

    async listarEmpresas(){
        let sql = `SELECT btrim(razon_social,'.') as descripcion, empresa_id as id FROM empresas WHERE sw_activa = '1' ORDER BY razon_social`

        const query_0 = knex.raw(sql)
        console.log("listarEmpresas Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarCentrosUtilidadEmpresa(obj: any){
        let sql = `SELECT centro_utilidad as id, descripcion FROM centros_utilidad WHERE  empresa_id = :1`

        let parametros = {1: obj.empresaSeleccionada}
        const query_0 = knex.raw(sql, parametros)
        console.log("listarCentrosUtilidadEmpresa Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarBodegasEmpresa(obj: any){
        let sql = `SELECT  bodega as id, descripcion FROM bodegas WHERE empresa_id = :1 AND centro_utilidad = :2`

        let parametros = {1: obj.empresaSeleccionada, 2: obj.centroUtilidadSeleccionado}
        const query_0 = knex.raw(sql, parametros)
        console.log("listarBodegasEmpresa Query ---------------------------------- ", query_0.toString());
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarExistenciasProducto(obj: any){

        let filtro = ''

        if (obj.empresaSeleccionada != '') {
            filtro = 'and "c"."empresa_id" = :1'
        }

        let sql = `select
                    "a"."existencia",
                    "b"."codigo_producto",
                    "b"."descripcion" as "producto",
                    "b"."cantidad",
                    "b"."codigo_alterno",
                    "b"."contenido_unidad_venta",
                    "c"."empresa_id",
                    "c"."razon_social",
                    "d"."descripcion" as "centro",
                    "e"."descripcion" as "bodega",
                    fc_descripcion_producto(b.codigo_producto) as descripcion_producto,
                    "b"."tipo_producto_id",
                    "f"."descripcion"
                from
                    "existencias_bodegas" as "a"
                inner join
                    "inventarios_productos" as "b"
                        on "a"."codigo_producto" = "b"."codigo_producto"
                inner join
                    "empresas" as "c"
                        on "a"."empresa_id" = "c"."empresa_id"
                inner join
                    "centros_utilidad" as "d"
                        on "a"."centro_utilidad" = "d"."centro_utilidad"
                        and "a"."empresa_id" = "d"."empresa_id"
                inner join
                    "bodegas" as "e"
                        on "e"."centro_utilidad" = "d"."centro_utilidad"
                        and "e"."empresa_id" = "d"."empresa_id"
                        and "e"."bodega" = "a"."bodega"
                inner join 
                    "inv_tipo_producto" as "f"
                        on "f"."tipo_producto_id" = "b"."tipo_producto_id"
                where
                    (
                        "a"."estado" = '1'
                        and "a"."existencia" > '0'
                        ${filtro}
                    )
                    and (
                        fc_descripcion_producto(b.codigo_producto) ilike :2
                        or "b"."codigo_producto" ilike :3
                    ) limit '50'`

        let parametros = {1: obj.empresaSeleccionada, 2: obj.filtroBusqueda+"%", 3: "%"+obj.filtroBusqueda+"%"}

        const query_0 = knex.raw(sql, parametros)
        console.log("listarExistenciasProducto Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarHomologacionProductos(obj: any){
        let sql = `select
                    "a".*,
                    "b"."torre"
                from
                    "homologacion_medipol" as "a"
                inner join
                    "param_torreproducto" as "b"
                        on "b"."codigo_producto" = "a"."codigo_duana"
                where
                    "b"."empresa_id" = :1
                    and (
                        "a"."codigo_medipol" ilike :2
                        or "a"."descripcion_medipol" ilike :2
                        or "a"."codigo_duana" ilike :2
                        or a.descripcion_duana ilike :2
                    ) limit '50'`

        let parametros = {1: obj.empresaId, 2: "%"+obj.filtroBusqueda+"%"}

        const query_0 = knex.raw(sql, parametros)
        console.log("listarHomologacionProductos Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarProductosMovimientos(obj: any){
        let filtro: any

        if (obj.tipoBusqueda == '1') {
            filtro = 'fc_descripcion_producto(b.codigo_producto) ilike :4'
        }else if (obj.tipoBusqueda == '2') {
            filtro = '"e"."descripcion" ilike :4'
        }else{
            filtro = '"a"."codigo_producto" ilike :4'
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
                    "g"."valor_pactado",
                    "c"."precio_regulado",
                    fc_descripcion_producto(b.codigo_producto)||' - '||"e"."descripcion" as descripcion_producto,
                    'dft_action' as opciones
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
                    "contratacion_produc_prov_detalle" as "g"
                        on "b"."codigo_producto" = "g"."codigo_producto"
                        and "a"."empresa_id" = "g"."empresa_id"
                where
                    (
                        "a"."empresa_id" = :1
                        and "a"."centro_utilidad" = :2
                        and "a"."bodega" = :3
                    )
                    and (
                        ${filtro}
                    ) limit '50'`

        let parametros = {1: obj.empresa_Id, 2: obj.centroUtilidad_Id, 3: obj.bodega_Id, 4: '%'+obj.filtroBusqueda+'%', 5: obj.tipoBusqueda}

        const query_0 = knex.raw(sql, parametros)
        console.log("listarProductosMovimientos Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async consultarExistenciasProducto(obj: any){

        let sqlAux: any = '';
        let vencimiento: any = '';
        let excluirTempotal: any= '';
        let parametros = {1: obj.empresaSeleccionada, 2: obj.codigoProducto, 3: obj.centroUtilidadSeleccionado, 4: obj.bodegaSeleccionada}

        try {
            if(obj.filtro.activos){
                sqlAux = "and a.existencia_actual > 0\
                        and a.estado = '1'";
                
                //El producto no ha sido autorizado
                if(obj.filtro.estadoAprobacion !== '1'){
                    sqlAux += "  and d.estado = '1'";
                }
            }
        } catch (error) {
            // No se definio activos y estadoAprobacion
        }

        try {
                if(obj.filtro.codigoLote && obj.filtro.fechaVencimiento){
                    sqlAux += "and a.lote = :5\
                            and a.fecha_vencimiento = :6 " + "::DATE ";

                    parametros['5'] = obj.filtro.codigoLote;
                    parametros['6'] = obj.filtro.fechaVencimiento;
                }
        } catch (error) {
            // No se definio codigoLote y fechaVencimiento
        }

        try {
                if(obj.filtro.tmp_id && obj.filtro.usuario_id){
                    excluirTempotal = " and (aa.doc_tmp_id , aa.usuario_id) NOT IN ((" + obj.filtro.tmp_id + ", " + obj.filtro.usuario_id + ")) ";
                }
        } catch (error) {
            // No se definio tmp_id y usuario_id
        }

        try {
                if(!obj.filtro.filterVencimiento){
                    vencimiento = "and to_char(a.fecha_vencimiento, 'yyyy-mm-dd')::DATE > to_char(now(), 'yyyy-mm-dd')::DATE ";
                }
        } catch (error) {
                // No se definio filterVencimiento
        }

        let sql = `select
                        (to_char(a.fecha_vencimiento, 'yyyy-mm-dd')::DATE > to_char(now(), 'yyyy-mm-dd')::DATE) as x,
                        to_char(now(), 'yyyy-mm-dd')::DATE as nowwww,
                        a.fecha_vencimiento::varchar as fb,
                        a.empresa_id,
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
                                    select sum(cantidad) 
                                    from inv_bodegas_movimiento_tmp_d aa  
                                    inner join inv_bodegas_movimiento_tmp ibd on aa.usuario_id = ibd.usuario_id and aa.doc_tmp_id = ibd.doc_tmp_id 
                                    inner join inv_bodegas_documentos ib on ib.bodegas_doc_id = ibd.bodegas_doc_id and aa.empresa_id = ib.empresa_id and aa.centro_utilidad = ib.centro_utilidad and aa.bodega = ib.bodega 
                                    inner join documentos d on d.documento_id = ib.documento_id 
                                    where d.tipo_doc_general_id = 'E008' and aa.codigo_producto = a.codigo_producto and aa.lote = a.lote and aa.fecha_vencimiento = a.fecha_vencimiento and aa.empresa_id = a.empresa_id and aa.centro_utilidad = a.centro_utilidad and aa.bodega = a.bodega ${excluirTempotal})::integer, 0)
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
                        ${vencimiento}
                        and a.codigo_producto = :2
                        ${sqlAux}
                    order by
                        a.existencia_actual desc,
                        a.fecha_registro desc,
                        fecha_vencimiento desc`;

        const query_0 = knex.raw(sql, parametros)
        console.log("consultarExistenciasProducto Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async actualizarExistenciasProductos(obj: any){

        const __validarExistenciasProducto = await this.__validarExistenciasProducto(obj)
        if (!__validarExistenciasProducto.error) {
            var insertarLogLotesProductos = await this.insertarLogLotesProductos(obj)
            if (!insertarLogLotesProductos.error) {
                const __actualizarExistenciasProducto = await this.__actualizarExistenciasProducto(obj)
                console.log("__actualizarExistenciasProducto result -------------- ", __actualizarExistenciasProducto);
                if (!__actualizarExistenciasProducto.error) {
                    return __actualizarExistenciasProducto
                }else {
                    return __actualizarExistenciasProducto
                }
            }else {
                return insertarLogLotesProductos
            }
        }else {
            return __validarExistenciasProducto
        }
        
        // const query_0 = knex.raw(sql, parametros)
        // console.log("actualizarExistenciasProductos Query ---------------------------------- ", query_0.toString());
        // return await this.Global.rawSelectResponse(query_0);
    }

    async __validarExistenciasProducto(params){
        let existencias = params.data.existencias
        let totalExistencias = 0

        existencias.forEach(item => {
            let cantidadNueva = parseInt(item.cantidad_nueva)
            if (isNaN(cantidadNueva)) {
                item.cantidad_nueva = 0
                cantidadNueva = 0
            }
            totalExistencias += cantidadNueva;
        })

        const response = await this.consultarStockProductoKardex(params.data, {activo:false, validarBodega:true, fechaVencimiento:params.fechaVencimiento})
        if(parseInt(response.payload[0].existencia) !== totalExistencias || isNaN(totalExistencias) || isNaN(response.payload[0].existencia)){
            console.log("La cantidad total no es valida");
            return {error: true, msg: 'La cantidad total no es valida'}
       } else {
           return response
       }

    }

    async consultarStockProductoKardex(params: any, obj: any){
        let vencimiento = "";
        if(obj.fechaVencimiento){
            vencimiento = "and to_char(d.fecha_vencimiento, 'yyyy-mm-dd')::DATE > to_char(now(), 'yyyy-mm-dd')::DATE ";
        }

        let  sql = `select
                    coalesce(SUM(d.existencia_actual::integer), 0) as existencia,
                    c.estado
                from
                    existencias_bodegas a\
                inner join inventarios b on
                    a.codigo_producto = b.codigo_producto
                    and a.empresa_id = b.empresa_id\
                inner join inventarios_productos c on
                    b.codigo_producto = c.codigo_producto\
                inner join existencias_bodegas_lote_fv d on
                    a.codigo_producto = d.codigo_producto
                    and a.empresa_id = d.empresa_id
                    and a.centro_utilidad = d.centro_utilidad
                    and a.bodega = d.bodega
                    and a.estado = d.estado\
                where
                    a.empresa_id = :1 
                    ${vencimiento}
                    and a.codigo_producto = :2
                    and a.estado = '1'
                    and a.centro_utilidad = :3
                    and a.bodega = :4
                group by
                    2`

        let parametros = {1: params.empresaSeleccionada, 2: params.codigoProducto, 3: params.centroUtilidadSeleccionado, 4: params.bodegaSeleccionada}
    
        const query_0 = knex.raw(sql, parametros)
        console.log("consultarStockProductoKardex Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async insertarLogLotesProductos(obj: any){
        let params = obj.data
        let lengthDatos = params.existencias.length

        if (params.existencias) {
            let index = 0
            let count = 0
            let item: any
            // params.existencias.forEach(async item => {   
            while (count < lengthDatos) {  

                let llave = Object.keys(params.existencias)[count];
                // let result: any
                item = params.existencias[llave];
                count++

                let parametros = {
                    id: knex.raw('(SELECT COUNT(*) + 1 + ' + index + ' FROM log_lotes_productos)'),
                    codigo_producto: params.codigoProducto,
                    lote: item.lote,
                    accion_id: 0,
                    cantidad_suma: (item.cantidad_nueva > item.existencia_actual) ? item.cantidad_nueva - item.existencia_actual : 0,
                    cantidad_resta: (item.cantidad_nueva < item.existencia_actual) ? item.existencia_actual - item.cantidad_nueva : 0,
                    cantidad_antes: item.existencia_actual,
                    fecha_registro: 'now()',
                    usuario: params.usuarioId,
                    empresa_id: params.empresaSeleccionada,
                    centro_utilidad: params.centroUtilidadSeleccionado,
                    bodega: params.bodegaSeleccionada,
                    cantidad_nueva: item.cantidad_nueva,
                    fecha_vencimiento: item.fecha_vencimiento
                }

                if (item.cantidad_nueva != item.existencia_actual) {
                    index++
                    const query_0 = knex("log_lotes_productos").insert(parametros);
                    const query = await this.Global.rawSelectResponse(query_0);
                    if (query.error) {
                        return {error: true, msg: 'fallo al insertar en log_lotes_productos'}
                    }else{
                        this.result =  {error: false, payload: []};
                    }
                }
                
                if(count == lengthDatos){
                    return this.result
                }
            }            
        }else {
            let parametros = {
                id: knex.raw('(SELECT COUNT(*) + 1 FROM log_lotes_productos)'),
                codigo_producto: params.codigoProducto,
                lote: params.filtro.codigoLote,
                accion_id: 1,
                cantidad_suma: 0,
                cantidad_resta: 0,
                cantidad_antes: 0,
                fecha_registro: 'now()',
                usuario: params.usuarioId,
                empresa_id: params.empresaSeleccionada,
                centro_utilidad: params.centroUtilidadSeleccionado,
                bodega: params.bodegaSeleccionada,
                cantidad_nueva: 0,
                fecha_vencimiento: params.filtro.fechaVencimiento
            }
            const query_0 = knex("log_lotes_productos").insert(parametros);
            // console.log("insertarLogLotesProductos false ------------------ ", query_0.toString());            
            return await this.Global.rawSelectResponse(query_0);
        }
            
    }

    async __actualizarExistenciasProducto(obj: any){

        let params = obj.data
        let lengthDatos = params.existencias.length
        let count = 0
        let item: any
        
        while (count < lengthDatos) {

            let llave = Object.keys(params.existencias)[count];
            // let result: any
            item = params.existencias[llave];
            count++

            var sql = `UPDATE existencias_bodegas_lote_fv SET
                    lote = :1, existencia_actual = :2 
                    WHERE empresa_id = :3 AND centro_utilidad = :4 AND codigo_producto = :5 AND bodega = :6 AND
                    lote = :7 AND fecha_vencimiento = :8`

            let parametros = {1: item.lote, 2: item.cantidad_nueva, 3: params.empresaSeleccionada, 4: params.centroUtilidadSeleccionado, 
                                5:params.codigoProducto, 6:params.bodegaSeleccionada, 7: item.lote, 8: item.fecha_vencimiento}

            if (item.cantidad_nueva != item.existencia_actual) {
                const query_0 = knex.raw(sql, parametros)
                console.log("__actualizarExistenciasProducto Query ---------------------------------- "/*, query_0.toString()*/);
                const query = await this.Global.rawSelectResponse(query_0);
                if (query.error) {
                    return {error: true, msg: 'fallo al actualizar en existencias_bodegas_lote_fv'}
                }else{
                    this.result =  {error: false, payload: []};
                }                
            }

            if(count == lengthDatos){
                return this.result
            }
            
        }
    }

    async listarMovimientosLogs(obj: any){
        let sql = `select
                    a.id,
                    a.codigo_producto,
                    a.lote,
                    a.accion_id,
                    a.cantidad_antes::varchar,
                    to_char(a.fecha_registro,
                        'dd-MM-yyyy HH:MI:ss')as fecha_registro,
                    a.fecha_registro as fechaRegistro,
                    case
                        when a.cantidad_nueva::varchar is null or a.accion_id = 1 then a.lote
                        when a.cantidad_nueva::varchar is not null and a.accion_id = 0 then a.cantidad_nueva::varchar
                    end as actual,
                    b.nombre,
                    a.fecha_vencimiento as fechaVencimiento,
                    to_char(a.fecha_vencimiento,
                        'dd-MM-yyyy')as fecha_vencimiento
                from
                    log_lotes_productos as a
                inner join system_usuarios as b
                    on
                    b.usuario_id = a.usuario
                where
                    a.codigo_producto = :1
                    and empresa_id = :2
                    and centro_utilidad = :3
                    and bodega = :4
                order by
                    7 desc`

        let parametros = {1: obj.codigoProducto, 2: obj.empresaSeleccionada, 3: obj.centroUtilidadSeleccionado, 4: obj.bodegaSeleccionada}

        const query_0 = knex.raw(sql, parametros)
        console.log("listarMovimientosLogs Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async guardarExistenciaBodega(obj: any){

        var __existencias: any

        let params = {
            data: {
                empresaSeleccionada: obj.empresaSeleccionada,
                centroUtilidadSeleccionado: obj.centroUtilidadSeleccionado,
                bodegaSeleccionada: obj.bodegaSeleccionada,
                codigoProducto: obj.codigoProducto,
                filtro: {fechaVencimiento: obj.filtro.fechaVencimiento, codigoLote: obj.filtro.codigoLote},
                existencias: false,
                usuarioId: obj.usuarioId
            }
        }

        const response = await this.consultarExistenciasProducto(obj)
        __existencias = response

        if (!__existencias.error) {
            if (__existencias.payload > 0) {
                return {error: true, msg: 'no se puede insertar debido a que ya existe el lote con los mismos parametros'}
            }else{
                const result = await this.insertarLogLotesProductos(params)
                if (!result.error) {
                    const result = await this.insertarExistenciaBodega(obj)
                    if (!result.error) {
                        return result
                    }else{
                        return {error: true, msg: 'fallo al insertar en existencias_bodegas_lote_fv'}
                    }
                    
                }else {
                    return {error: true, msg: 'fallo al insertar en log_lotes_productos'}
                }
            }            
        }else{
            return response
        }
    }

    async insertarExistenciaBodega(obj: any){
        let sql = `INSERT INTO existencias_bodegas_lote_fv
                    (empresa_id, centro_utilidad, codigo_producto, bodega, fecha_vencimiento, lote, existencia_inicial, existencia_actual)
                    VALUES ( :1, :2, :3, :4, :5, :6, 0, 0 )`
        
        let parametros = {1: obj.empresaSeleccionada, 2: obj.centroUtilidadSeleccionado, 3: obj.codigoProducto, 4: obj.bodegaSeleccionada, 5: obj.filtro.fechaVencimiento, 6: obj.filtro.codigoLote}

        const query_0 = knex.raw(sql, parametros)
        console.log("insertarExistenciaBodega Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }



    async obtenerMovimientosProductos(obj: any){

        let sql = ``

        let parametros = {}

        const query_0 = knex.raw(sql, parametros)
        console.log("obtenerMovimientosProductos Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);

    }

}

export default Query;