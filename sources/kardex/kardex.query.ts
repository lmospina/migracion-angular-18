import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Stns from '../../lib/Settings';
import Cnts from '../../lib/Constants';
import Settings from '../../lib/Settings';
import Constants from '../../lib/Constants';
import { addMonths } from 'date-fns';
// import { formatDate } from '@angular/common';

class Query {

    Error: Error;
    Settings: any;
    Constants: any;
    Global: Global;
    result: any
    knex: any = knex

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
        console.log("listarBodegasEmpresa Query ---------------------------------- "/*, query_0.toString()*/);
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
                    "b"."torre",
                    b.torre  ||'-'|| b.picking as ubicacion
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
                    id: knex.raw('(SELECT id+1 FROM log_lotes_productos order by id desc limit 1)'),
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
                id: knex.raw('(SELECT id+1 FROM log_lotes_productos order by id desc limit 1)'),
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



    async listarMovimientosProductos(obj: any){

        let sql = `SELECT * ,
                0 as cantidad_salidas,
                0 as cantidad_entradas
            FROM
            (
            (
                select
                d.tipo_doc_general_id as tipo_documento,
                case when e.inv_tipo_movimiento IN ('E','T')  THEN 'EGRESO'  ELSE 'INGRESO' END as tipo,
                e.inv_tipo_movimiento as tipo_movimiento,
                to_char(a.fecha_registro,'YYYY-MM-DD HH24:MI:SS') as fecha,
                a.fecha_registro,
                a.prefijo,
                a.numero,
                b.cantidad,
                b.lote,
                --b.fecha_vencimiento,
                to_char(b.fecha_vencimiento, 'YYYY-MM-DD') as fecha_vencimiento,
                case WHEN (b.cantidad > 0) THEN
                round(b.total_costo/b.cantidad)
                ELSE 0  END as costo,
                g.usuario,
                g.nombre,
                null as bodegas_doc_id,
                a.observacion,
                '' as factura,
                CASE WHEN d.tipo_doc_general_id = 'E008' THEN TRUNC(b.valor_unitario::numeric,2) ELSE 0 END  as valor
                from inv_bodegas_documentos c
                inner join inv_bodegas_movimiento a  on c.documento_id = a.documento_id and c.empresa_id = a.empresa_id and c.centro_utilidad = a.centro_utilidad and c.bodega = a.bodega
                inner join inv_bodegas_movimiento_d b on a.empresa_id = b.empresa_id  and a.prefijo = b.prefijo and a.numero=b.numero
                inner join documentos d on c.documento_id = d.documento_id AND c.empresa_id = d.empresa_id
                inner join tipos_doc_generales e on d.tipo_doc_general_id = e.tipo_doc_general_id
                inner join system_usuarios as g on a.usuario_id = g.usuario_id
                where a.fecha_registro BETWEEN :5 and :6
                and a.empresa_id = :1
                and a.centro_utilidad = :2
                and a.bodega = :3
                and b.codigo_producto = :4
            )
            UNION ALL
            (
                select
                c.tipo_doc_bodega_id as tipo_documento,
                case when d.cargo = 'IMD'  then 'EGRESO' when d.cargo = 'DIMD' then 'INGRESO' else '..' end as tipo,
                case when d.cargo = 'IMD'  then 'C' when d.cargo = 'DIMD' then 'D' else '..' end as tipo_movimiento,
                to_char(a.fecha_registro,'YYYY-MM-DD HH24:MI:SS') as fecha,
                a.fecha_registro,
                c.prefijo,
                a.numeracion as numero,
                b.cantidad,
                b.lote,
                --b.fecha_vencimiento,
                to_char(b.fecha_vencimiento, 'YYYY-MM-DD') as fecha_vencimiento,
                b.total_costo as costo,
                e.usuario,
                e.nombre,
                a.bodegas_doc_id,
                'Cuenta No.' || d.numerodecuenta as observacion,
                '' as factura,
                0 as valor
                from bodegas_documentos a
                inner join bodegas_documentos_d b on a.bodegas_doc_id = b.bodegas_doc_id and a.numeracion = b.numeracion
                inner join bodegas_doc_numeraciones c on a.bodegas_doc_id = c.bodegas_doc_id
                inner join cuentas_detalle d on b.consecutivo = d.consecutivo
                inner join system_usuarios e on a.usuario_id = e.usuario_id
                where a.fecha_registro between :5 and :6
                and c.empresa_id = :1
                and c.centro_utilidad = :2
                and c.bodega = :3
                and b.codigo_producto = :4
            )
            UNION ALL
            (
                select
                d.tipo_doc_general_id as tipo_documento,
                'INGRESO' as tipo,
                e.inv_tipo_movimiento as tipo_movimiento,
                to_char(b.fecha_registro,'YYYY-MM-DD HH24:MI:SS') as fecha,
                b.fecha_registro,
                b.prefijo,
                b.numero,
                c.cantidad,
                c.lote,
                --c.fecha_vencimiento,
                to_char(c.fecha_vencimiento, 'YYYY-MM-DD') as fecha_vencimiento,
                round(c.total_costo/c.cantidad) as costo,
                f.usuario,
                f.nombre,
                NULL as bodegas_doc_id,
                'BODEGA ORIGEN ['||a.centro_utilidad_destino ||']['|| a.bodega_destino ||'] ' || b.observacion as observacion,
                '' as factura,
                0 as valor
                from inv_bodegas_movimiento_traslados a
                inner join inv_bodegas_movimiento b on a.empresa_id = b.empresa_id and a.prefijo = b.prefijo and a.numero = b.numero
                inner join inv_bodegas_movimiento_d c on b.empresa_id = c.empresa_id and b.prefijo = c.prefijo and b.numero = c.numero
                inner join documentos d on b.documento_id = d.documento_id and b.empresa_id = d.empresa_id
                inner join tipos_doc_generales e on d.tipo_doc_general_id = e.tipo_doc_general_id
                inner join system_usuarios f on b.usuario_id = f.usuario_id
                where b.fecha_registro between :5 and :6
                and a.empresa_id = :1
                and a.centro_utilidad_destino = :2
                and a.bodega_destino = :3
                and c.codigo_producto = :4
            )
            UNION ALL
            (
                select
                c.tipo_doc_bodega_id as tipo_documento,
                CASE WHEN c.tipo_movimiento IN ('E','T')  THEN 'EGRESO'  ELSE 'INGRESO' END as tipo,
                c.tipo_movimiento,
                to_char(a.fecha_registro,'YYYY-MM-DD HH24:MI:SS') as fecha,
                a.fecha_registro,
                c.prefijo,
                a.numeracion as numero,
                b.cantidad,
                b.lote,
                --b.fecha_vencimiento,
                to_char(b.fecha_vencimiento, 'YYYY-MM-DD') as fecha_vencimiento,
                b.total_costo as costo,
                d.usuario,
                d.nombre,
                a.bodegas_doc_id,
                a.observacion,
                '' as factura,
                0 as valor
                from bodegas_documentos a
                inner join bodegas_documentos_d b on a.bodegas_doc_id = b.bodegas_doc_id and a.numeracion = b.numeracion
                inner join bodegas_doc_numeraciones c on a.bodegas_doc_id = c.bodegas_doc_id
                inner join system_usuarios d on a.usuario_id = d.usuario_id
                where a.fecha_registro between :5 and :6
                and c.empresa_id = :1
                and c.centro_utilidad = :2
                and c.bodega = :3
                and b.codigo_producto = :4
                and b.consecutivo NOT IN ( select consecutivo from cuentas_detalle where empresa_id = :1 AND centro_utilidad = :2 AND bodega = :3 AND consecutivo IS NOT NULL AND b.consecutivo = consecutivo)
            )
            ) AS DATOS ORDER BY DATOS.fecha_registro DESC`

        let parametros = {1:obj.empresaSeleccionada, 2:obj.centroUtilidadSeleccionado, 3:obj.bodegaSeleccionada, 4:obj.codigoProducto, 5:obj.fechaInicial+' 00:00:00', 6:obj.fechaFinal+' 23:59:59'}

        let empresaSeleccionada = obj.empresaSeleccionada

        let that = this

        const query_0 = knex.raw(sql, parametros)
        // console.log("listarMovimientosProductos Query ---------------------------------- ", query_0.toString());
        let movimientos_producto = await that.Global.rawSelectResponse(query_0)

        let i = movimientos_producto.payload.length
        let params = movimientos_producto.payload
        // let lengthDatos = params.length
        let count = params.length- 1;
        let item: any

        if (movimientos_producto.payload.length > 0) {

            const existencia_inicial = await that.obtenerExistenciaInicial(obj)
            
            let stock_actual = 0

            if (existencia_inicial.error) {
                return {error: true, msg: 'Error Calculando la Existencia Inicial del Producto'}
            }else{
                if (existencia_inicial.payload.length > 0) {
                    stock_actual = parseInt(existencia_inicial.payload[0]['existencia_inicial'])
                }

                

                while (count >= 0) {
                    let llave = Object.keys(params)[count];

                    item = params[llave];
                    console.log("item.prefijo ----------------------------- ", item.prefijo);
                    console.log("item.tipo_documento ----------------------------- ", item.tipo_documento);
                    console.log('stock_actual inicio :::::::::::::::::::::::::::::::', stock_actual);
                    count--

                    let cantidad = parseInt(item.cantidad);

                    if (item.tipo === "EGRESO") {
                        stock_actual -= cantidad;
                    } else {
                        stock_actual += cantidad;
                    }
                    item.stock_actual = stock_actual;

                    const detalle_movimiento = await that.obtenerDetalleMovimientosProducto(empresaSeleccionada, item.tipo_documento, item.prefijo, item.numero)

                    if (detalle_movimiento.error) {
                        return {error: true, msg: 'Error Seleccionando el detalle del Movimiento'}
                    }else{

                        if (detalle_movimiento.payload.length > 0) {

                            item.detalle = detalle_movimiento.payload[0];
                        }else{
                            item.detalle = null
                        }


                        if (--i === 0) {
                            var obj2 = {movimientos_producto: movimientos_producto};
                            // return {error: false, payload: movimientos_producto}
                            return movimientos_producto
                        }
                    }
                }
            }
        }else{
            return {error: true, msg: 'No existen movimientos'}
        }
    }


    async obtenerExistenciaInicial(obj:any){
        var d = new Date(obj.fechaInicial)
        var d = addMonths(d, -1)
        let mes = d.getMonth()+1
        let año = d.getFullYear().toString()
        let lapso:String

        if (mes == 10 || mes == 11 || mes == 12) {
            lapso = año+mes
        }else{
            lapso = año+'0'+mes
        }

        let sql = `select
                        existencia_final as existencia_inicial
                    from
                        inv_bodegas_movimiento_cierres_por_lapso
                    where
                        lapso = :5
                        and empresa_id = :1
                        and centro_utilidad = :2
                        and bodega = :3
                        and codigo_producto = :4`

        let parametros = {1:obj.empresaSeleccionada, 2:obj.centroUtilidadSeleccionado, 3:obj.bodegaSeleccionada, 4:obj.codigoProducto, 5:lapso}

        const query_0 = knex.raw(sql, parametros)
        console.log("obtenerExistenciaInicial Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }


    async obtenerDetalleMovimientosProducto(empresa_id, tipo_documento_bodega, prefijo, numero){

        let sql = "";

        switch (tipo_documento_bodega)
        {
            case 'I001':

                sql = " SELECT \
                        a.tipo_id_tercero || ' ' || a.tercero_id || ' : '|| b.nombre_tercero as proveedor ,\
                        a.documento_compra as facturacompra ,\
                        a.fecha_doc_compra as fechafactura \
                        FROM inv_bodegas_movimiento_compras_directas a\
                        inner join terceros b on a.tipo_id_tercero = b.tipo_id_tercero and a.tercero_id = b.tercero_id\
                        WHERE a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3 ; ";
                break;

            case 'I002':

                sql = " SELECT \
                        a.orden_pedido_id as ordenpedido,\
                        d.tipo_id_tercero || ' ' || d.tercero_id || ' : '|| d.nombre_tercero as proveedor\
                        FROM inv_bodegas_movimiento_ordenes_compra a\
                        inner join compras_ordenes_pedidos b on a.orden_pedido_id = b.orden_pedido_id \
                        inner join terceros_proveedores c on b.codigo_proveedor_id = c.codigo_proveedor_id and c.empresa_id = '"+empresa_id+"'\
                        inner join terceros d on c.tipo_id_tercero = d.tipo_id_tercero and c.tercero_id = d.tercero_id\
                        WHERE a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3 ; ";

                break;

            case 'I003':

                sql = " SELECT \
                        a.fecha_selectivo as fechaselectivo,\
                        a.coordinador_auxiliar as coordinadorauxiliar,\
                        c.descripcion||'-'||d.descripcion as nombreestablecimiento,\
                        a.control_interno as auditorcontrolinterno\
                        FROM inv_bodegas_movimiento_ajustes a\
                        INNER JOIN inv_bodegas_movimiento b ON (a.empresa_id = b.empresa_id) AND (a.prefijo = b.prefijo) AND (a.numero = b.numero)\
                        INNER JOIN bodegas c ON (b.empresa_id = c.empresa_id) AND (b.centro_utilidad = c.centro_utilidad) AND (b.bodega = c.bodega)\
                        INNER JOIN centros_utilidad d ON (c.empresa_id = d.empresa_id) AND (c.centro_utilidad = d.centro_utilidad)\
                        WHERE a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3 ;";
                break;

            case 'I005':

                sql = " SELECT '(' || b.tipo_aprovechamiento_id || ') ' || b.descripcion as tipoaprovechamiento \
                        FROM inv_bodegas_movimiento_aprovechamientos a\
                        inner join inv_bodegas_tipos_aprovechamiento b on a.tipo_aprovechamiento_id = b.tipo_aprovechamiento_id\
                        WHERE a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3 ;";

                break;

            case 'I006':

                sql = " SELECT \
                        a.tipo_id_tercero || ' ' || a.tercero_id || ' : '|| b.nombre_tercero as terceroprestamo,\
                        a.prefijo_prestamo || '-' || a.numero_prestamo as documentoprestamo\
                        FROM inv_bodegas_movimiento_ing_dev_prestamos a\
                        inner join terceros b on a.tipo_id_tercero =  b.tipo_id_tercero and a.tercero_id = b.tercero_id\
                        WHERE a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3 ;";

                break;

            case 'I007':

                sql = " SELECT \
                        a.tipo_id_tercero || ' ' || a.tercero_id || ' : '|| b.nombre_tercero as proveedorprestamo,\
                        '(' || c.tipo_prestamo_id || ') ' || c.descripcion as motivoprestamo\
                        FROM inv_bodegas_movimiento_prestamos a\
                        inner join terceros b on a.tipo_id_tercero = b.tipo_id_tercero and a.tercero_id = b.tercero_id\
                        inner join inv_bodegas_tipos_prestamos  c on a.tipo_prestamo_id = c.tipo_prestamo_id\
                        WHERE a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3  ;";
                break;

            case 'I008':

                sql = " SELECT \
                        c.razon_social as empresadespacha,\
                        b.prefijo||'-'||b.numero as documentodespacha,\
                        b.solicitud_prod_a_bod_ppal_id as pedido,\
                        d.observacion as observaciondocumento\
                        FROM inv_bodegas_movimiento_ingresosdespachos_farmacias a\
                        inner join inv_bodegas_movimiento_despachos_farmacias as b ON a.empresa_despacho = b.empresa_id AND a.prefijo_despacho = b.prefijo AND a.numero_despacho = b.numero\
                        inner join inv_bodegas_movimiento as d ON b.empresa_id = d.empresa_id AND b.prefijo = d.prefijo AND b.numero = d.numero\
                        inner join empresas as c ON b.empresa_id = c.empresa_id\
                        WHERE a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3 ; ";

                break;

            case 'I011':

                sql = " SELECT \
                        emp.empresa_id || ' - ' || emp.razon_social as farmacia,\
                        ' ' || a.prefijo_doc_farmacia || '-' || a.numero_doc_farmacia as documentodevolucion\
                        FROM inv_bodegas_movimiento_devolucion_farmacia a\
                        inner join empresas emp on a.farmacia_id = emp.empresa_id\
                        WHERE a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3";

                break;

            case 'I012':

                sql = " SELECT \
                        b.tipo_id_tercero || ' ' || b.tercero_id || ' : '|| b.nombre_tercero as cliente,\
                        a.prefijo_doc_cliente || '-' || a.numero_doc_cliente as numerofactura \
                        FROM inv_bodegas_movimiento_devolucion_cliente a \
                        inner join terceros as b on  a.tipo_id_tercero = b.tipo_id_tercero AND a.tercero_id = b.tercero_id  \
                        WHERE a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3 ; ";
                break;

            case 'I014':

                sql = " SELECT \
                        b.tipo_id_tercero || ' ' || b.tercero_id || ' : '|| b.nombre_tercero as cliente,\
                        a.prefijo_doc_cliente || '-' || a.numero_doc_cliente as numeroremision \
                        FROM inv_bodegas_movimiento_devolucion_cliente a \
                        inner join terceros as b on  a.tipo_id_tercero = b.tipo_id_tercero AND a.tercero_id = b.tercero_id  \
                        WHERE a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3 ; ";
                break;

            case 'I013':

                sql = " SELECT \
                        pac.primer_nombre|| ' ' ||pac.segundo_nombre|| ' ' ||pac.primer_apellido|| ' ' ||pac.segundo_apellido || ' : ' as paciente,\
                        '(' || a.formula_papel || ') ' as numeroformula \
                        FROM inv_bodegas_movimiento_devoluciones_formula_medica a \
                        inner join esm_formula_externa b on a.formula_id = b.formula_id \
                        inner join pacientes pac on b.tipo_id_paciente = pac.tipo_id_paciente AND b.paciente_id = pac.paciente_id \
                        WHERE a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3 ;";
                break;

            case 'I015':

                sql = " SELECT \
                        e.razon_social||'-'||d.descripcion||'-'||c.descripcion as farmaciaorigen,\
                        '(' || a.prefijo_doc_farmacia || '-' || a.numero_doc_farmacia || ') ' as documentotranslado\
                        FROM inv_bodegas_movimiento_ingresos_traslados_farmacia a\
                        inner JOIN inv_bodegas_movimiento as b ON (a.farmacia_id = b.empresa_id) AND (a.prefijo_doc_farmacia = b.prefijo) AND (a.numero_doc_farmacia = b.numero)\
                        inner JOIN bodegas as c ON (b.empresa_id = c.empresa_id) AND (b.centro_utilidad = c.centro_utilidad) AND (b.bodega = c.bodega)\
                        inner JOIN centros_utilidad as d ON (c.empresa_id = d.empresa_id) AND (c.centro_utilidad = d.centro_utilidad) \
                        inner JOIN empresas as e ON (d.empresa_id = e.empresa_id)\
                        WHERE a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3 ;";
                break;

            case 'T001':
                sql = " SELECT \
                        ('[' || b.empresa_id || ']' || '[' || b.centro_utilidad || ']' || '[' || b.bodega || '] : ' || b.descripcion) as bodegadestino,\
                        (CASE WHEN a.usuario_id IS NULL THEN 'SIN CONFIRMAR' ELSE c.nombre || ' [' || to_char(a.fecha_confirmacion, 'YYYY-MM-DD HH24:MI:SS') || ']' END) as confirmacion\
                        FROM inv_bodegas_movimiento_traslados a\
                        inner join bodegas as b on a.empresa_id = b.empresa_id and a.centro_utilidad_destino = b.centro_utilidad and a.bodega_destino = b.bodega\
                        LEFT JOIN system_usuarios as c ON (a.usuario_id = c.usuario_id)\
                        WHERE a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3";
                break;

            case 'T002':

                sql = " SELECT \
                        ('[' || b.empresa_id || ']' || '[' || b.centro_utilidad || ']' || '[' || b.bodega || '] : ' || b.descripcion) as bodegadestino,\
                        (CASE WHEN a.usuario_id IS NULL THEN 'SIN CONFIRMAR' ELSE c.nombre || ' [' || to_char(a.fecha_confirmacion, 'YYYY-MM-DD HH24:MI:SS') || ']' END) as confirmacion,\
                        d.orden_requisicion_id as ordenrequisicion,\
                        f.tipo_id_tercero || ' ' || f.tercero_id || '-' || f.nombre_tercero as esm,\
                        g.descripcion as fuerza,\
                        CASE WHEN d.sw_bodegamindefensa = '1' THEN 'PRODUCTOS DE MINDEFENSA' ELSE 'PRODUCTOS DE OPERADOR LOGISTICO' END as bodega, \
                        d.sw_bodegamindefensa,\
                        d.sw_entregado_off   \
                        FROM inv_bodegas_movimiento_traslados a\
                        inner join bodegas b on a.empresa_id = b.empresa_id and a.centro_utilidad_destino = b.centro_utilidad and a.bodega_destino = b.bodega\
                        inner join inv_bodegas_movimiento_traslados_esm d on a.empresa_id = d.empresa_id AND a.prefijo = d.prefijo AND a.numero = d.numero\
                        inner join esm_orden_requisicion e on d.orden_requisicion_id = e.orden_requisicion_id \
                        inner join terceros f on e.tercero_id = f.tercero_id AND e.tipo_id_tercero = f.tipo_id_tercero\
                        inner join esm_tipos_fuerzas g e.tipo_fuerza_id = g.tipo_fuerza_id \
                        left join system_usuarios as c ON (a.usuario_id = c.usuario_id),\
                        WHERE a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3 ;";
                break;

            case 'T003':

                sql = " SELECT \
                        ('[' || b.empresa_id || ']' || '[' || b.centro_utilidad || ']' || '[' || b.bodega || '] : ' || b.descripcion) as bodegadestino,\
                        c.nombre  as usuariodevuelve\
                        FROM inv_bodegas_movimiento_traslados_esm_devoluciones a\
                        inner join bodegas b on a.empresa_id = b.empresa_id and a.centro_utilidad_destino = b.centro_utilidad and a.bodega_destino = b.bodega\
                        LEFT JOIN system_usuarios as c ON (a.usuario_id = c.usuario_id),\
                        WHERE a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3;";
                break;

            case 'T004':

                sql = " SELECT \
                        ('[' || b.empresa_id || ']' || '[' || b.centro_utilidad || ']' || '[' || b.bodega || '] : ' || b.descripcion) as bodegadestino,\
                        a.prefijo_documento_devolucion || ' ' ||a.numero_documento_devolucion  as documentodevolucion\
                        FROM inv_bodegas_movimiento_traslados_esm_despacho_devolucion a\
                        inner join bodegas b on a.empresa_id = b.empresa_id and a.centro_utilidad_destino = b.centro_utilidad and a.bodega_destino = b.bodega\
                        WHERE a.empresa_id = :1  AND a.prefijo = :2 AND a.numero = :3 ;";
                break;

            case 'E001':
                sql = " SELECT '(' || b.tipo_perdida_id || ') ' || b.descripcion as tipoperdida \
                        FROM inv_bodegas_movimiento_perdidas a\
                        inner join inv_bodegas_tipos_perdidas b on a.tipo_perdida_id = b.tipo_perdida_id\
                        WHERE a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3 ; ";
                break;

            case 'E002':

                sql = " SELECT \
                        a.tipo_id_tercero || ' ' || a.tercero_id || ' : '|| b.nombre_tercero as entidadbeneficiaria,\
                        '(' || c.tipo_prestamo_id || ') ' || c.descripcion as motivoprestamo\
                        FROM inv_bodegas_movimiento_prestamos a\
                        inner join terceros b on a.tipo_id_tercero = b.tipo_id_tercero and a.tercero_id = b.tercero_id\
                        inner join inv_bodegas_tipos_prestamos c on a.tipo_prestamo_id = c.tipo_prestamo_id\
                        WHERE a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3 ;";
                break;
            case 'E003':

                sql = " SELECT \
                        a.fecha_selectivo as fechaselectivo,\
                        a.coordinador_auxiliar as coordinadorauxiliar,\
                        c.descripcion||'-'||d.descripcion as nombreestablecimiento,\
                        a.control_interno as auditorcontrolinterno\
                        FROM inv_bodegas_movimiento_ajustes as a\
                        inner join inv_bodegas_movimiento as b ON (a.empresa_id = b.empresa_id) AND (a.prefijo = b.prefijo) AND (a.numero = b.numero)\
                        inner join bodegas as c ON (b.empresa_id = c.empresa_id) AND (b.centro_utilidad = c.centro_utilidad) AND (b.bodega = c.bodega)\
                        inner join centros_utilidad as d ON (c.empresa_id = d.empresa_id) AND (c.centro_utilidad = d.centro_utilidad)\
                        WHERE a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3 ; ";
                break;

            case 'E004':

                sql = " SELECT \
                        a.tipo_id_tercero || ' ' || a.tercero_id || ' : '|| b.nombre_tercero as tercerorecibe,\
                        a.prefijo_prestamo || '-' || a.numero_prestamo as documentoprestamo\
                        FROM inv_bodegas_movimiento_eg_dev_prestamos a \
                        inner join terceros b on  a.tipo_id_tercero = b.tipo_id_tercero and a.tercero_id = b.tercero_id\
                        WHERE a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3 ; ";
                break;

            case 'E006':

                sql = " SELECT b.departamento || ' : ' || b.descripcion as departamento \
                        FROM inv_bodegas_movimiento_consumo a \
                        inner join departamentos b on a.departamento = b.departamento \
                        WHERE a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3 ;";
                break;

            case 'E007':

                sql = " SELECT \
                        b.departamento || ' : ' || b.descripcion as departamento, \
                        a.tipo_id_tercero || ' ' || a.tercero_id || ' : '|| d.nombre_tercero as tercero, \
                        '(' || a.tipo_id_tercero || ') ' || c.descripcion as conceptoegreso \
                        FROM inv_bodegas_movimiento_conceptos_egresos a \
                        inner join departamentos b on a.departamento = b.departamento \
                        inner join inv_bodegas_conceptos_egresos c on a.concepto_egreso_id = c.concepto_egreso_id \
                        inner join terceros d on a.tipo_id_tercero = d.tipo_id_tercero and a.tercero_id = d.tercero_id \
                        WHERE a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3; ";
                break;

            case 'E008':

                sql = " select * from\
                        (\
                        (   \
                            SELECT  'CLIENTES'  as tipodespacho,\
                            a.tipo_id_tercero || ' ' || a.tercero_id || ' : '|| b.nombre_tercero as farmaciacliente,\
                            a.pedido_cliente_id as numeropedido,\
                            b.direccion as direccion,\
                            b.telefono  as telefono,\
                            a.observacion as observacion \
                            FROM inv_bodegas_movimiento_despachos_clientes a\
                            inner join terceros b on a.tipo_id_tercero = b.tipo_id_tercero and a.tercero_id = b.tercero_id\
                            WHERE   a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3\
                        ) \
                        UNION ALL\
                        (    \
                            SELECT  'FARMACIAS'  as tipodespacho,\
                            e.empresa_id || ' - '|| e.razon_social ||' ::: '||c.descripcion as farmaciacliente,\
                            a.solicitud_prod_a_bod_ppal_id as numeropedido,\
                            e.direccion as direccion,\
                            e.telefonos as telefono,\
                            a.observacion as observacion \
                            FROM  inv_bodegas_movimiento_despachos_farmacias a\
                            inner JOIN solicitud_productos_a_bodega_principal b ON (a.solicitud_prod_a_bod_ppal_id = b.solicitud_prod_a_bod_ppal_id)\
                            inner JOIN bodegas as c ON (b.farmacia_id = c.empresa_id) AND (b.centro_utilidad = c.centro_utilidad) AND (b.bodega = c.bodega)\
                            JOIN centros_utilidad as d ON (c.centro_utilidad = d.centro_utilidad) AND (c.empresa_id = d.empresa_id)\
                            JOIN empresas as e ON (d.empresa_id = e.empresa_id)\
                            WHERE a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3\
                        )   \
                        )as x ; ";
                break;

            case 'E012':

                sql = " SELECT \
                        b.tipo_id_tercero || ' ' || b.tercero_id || ' : '|| b.nombre_tercero as proveedor,\
                        a.codigo_proveedor_id as \"CODIGO DEL PROVEEDOR\",\
                        a.numero_factura as \"NUMERO DE FACTURA\"\
                        FROM inv_bodegas_movimiento_devolucion_proveedor a\
                        inner JOIN terceros_proveedores c ON (a.codigo_proveedor_id = c.codigo_proveedor_id) AND (c.empresa_id = '"+ empresa_id+"')\
                        inner JOIN terceros b ON (c.tipo_id_tercero = b.tipo_id_tercero) AND (c.tercero_id = b.tercero_id) \
                        WHERE  a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3; ";
                break;

            case 'E016':

                sql = " SELECT \
                        b.tipo_id_tercero || ' ' || b.tercero_id || ' : '|| b.nombre_tercero as esm,\
                        '(' || a.orden_requisicion_id || ') ' as numeroRequisicion,\
                        '' || c.descripcion || ' ' as tipoFuerza,\
                        '' || a.direccion || ' ' as direccion,\
                        '' || a.empresa_transportadora || ' ' as empresaTransportadora,\
                        '' || a.numero_guia || ' ' as numeroGuia,\
                        CASE WHEN sw_bodegamindefensa = '1' THEN 'PRODUCTOS DE MINDEFENSA' ELSE 'PRODUCTOS DE OPERADOR LOGISTICO' END as bodega,\
                        a.sw_bodegamindefensa,\
                        a.sw_entregado_off      \
                        FROM inv_bodegas_movimiento_despacho_campania a \
                        inner join terceros b on a.tercero_id = b.tercero_id AND a.tipo_id_tercero = b.tipo_id_tercero\
                        inner join esm_tipos_fuerzas c on a.tipo_fuerza_id = c.tipo_fuerza_id     \
                        WHERE a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3 ; ";
                break;

            case 'E017':

                sql = " SELECT \
                        d.razon_social||'-'||c.descripcion||'-'||b.descripcion as farmaciadestino,\
                        CASE WHEN a.sw_estado = '1' THEN 'PENDIENTE POR RECIBIR TOTALMENTE' ELSE 'RECIBIDO TOTALMENTE' END as estadodocumento\
                        FROM inv_bodegas_movimiento_traslados_farmacia as a\
                        LEFT JOIN bodegas as b ON (a.farmacia_id = b.empresa_id) AND (a.centro_utilidad = b.centro_utilidad) AND (a.bodega = b.bodega)\
                        LEFT JOIN centros_utilidad as c ON (b.empresa_id = c.empresa_id) AND (b.centro_utilidad = c.centro_utilidad)\
                        LEFT JOIN empresas as d ON (c.empresa_id = d.empresa_id)\
                        WHERE a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3 ;";
                break;

            case 'E018':

                sql = " SELECT \
                        b.plan_descripcion as plan,\
                        c.descripcion_tipo_formula as tipoDispensacion,\
                        a.requisicion AS codigoSolicitud   \
                        FROM inv_bodegas_movimiento_distribucion a\
                        inner join JOIN planes b ON(a.plan_id = b.plan_id)\
                        inner join JOIN esm_tipos_formulas as c ON (a.tipo_formula_id = c.tipo_formula_id)\
                        WHERE a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3 ;";
                break;
        }

        if (!sql) {
            console.log("entra aqui si no encuentra el tipo documento ------------------ ", tipo_documento_bodega);

            return {error: false, payload: []}
        }

        let parametros = {1:empresa_id, 2:prefijo, 3:numero}

        const query_0 = knex.raw(sql, parametros)
        // console.log("obtenerDetalleMovimientosProducto Query ---------------------------------- ", query_0.toString());
        return await this.Global.rawSelectResponse(query_0);
    }


    async buscarProductos(obj:any){

        const pagina = obj.page || 1; // Puedes ajustar la variable según tu implementación
        const elementosPorPagina = obj.pageSize || 17; // Puedes ajustar la variable según tu implementación
        const offset = (pagina - 1) * elementosPorPagina;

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
            ${and}
            limit ${elementosPorPagina}
            offset ${offset}`


        let query =  knex.raw(sql);
        // console.log("buscarProductos Query ---------------------------------- "/*, query.toString()*/);
        let result = await this.Global.rawSelectResponse(query);
        return this.Global.checkQueryAll(result);
    }


    async consultarLogsLotes(obj){
        let sql = ` SELECT
                        a.codigo_producto,
                        a.lote,
                        CASE WHEN accion_id = 0
                             THEN 'Modificar'
                             ELSE 'Crear'
                        END as accion,
                        to_char(a.fecha_registro, 'YYYY-MM-DD HH24:MI:SS') as fecha_registro,
                        a.cantidad_suma,
                        a.cantidad_resta,
                        a.cantidad_nueva,
                        to_char(a.fecha_vencimiento, 'YYYY-MM-DD') as fecha_vencimiento,
                        c.nombre
                    FROM log_lotes_productos as a
                    INNER JOIN system_usuarios as c
                        ON a.usuario = c.usuario_id
                    WHERE
                        a.codigo_producto = '${obj.codigoProducto}'
                        AND a.empresa_id = '${obj.empresaId}'
                        AND a.centro_utilidad = '${obj.centroUtilidadId}'
                        AND a.bodega = '${obj.bodegaId}'
                        AND a.fecha_registro BETWEEN '${obj.fechaInicial}' AND '${obj.fechaFinal}'`;

        var query = knex.raw(sql);
        // console.log("consultarLogsLotes Query ---------------------------------- "/*, query.toString()*/);
        let result = await this.Global.rawSelectResponse(query);
        return this.Global.checkQueryAll(result);
    }

    async listarProductosUbicaciones(obj:any){
        const pagina = obj.page || 1 // Puedes ajustar la variable según tu implementación
        const elementosPorPagina =obj. pageSize  // Puedes ajustar la variable según tu implementación
        const offset = (pagina - 1) * elementosPorPagina

        let filtro = ``

        if (obj.tipo == '1') {
            filtro = `and a.descripcion ilike :4`
        }else if (obj.tipo == '2'){
            filtro = `and a.codigo_producto ilike :4`
        }

        let sql = `select
                a.*,
                b.nombre,
                c.fecha_registro,
                c.cantidad,
                a.torre  ||'-'|| a.picking as ubicacion
            from
                param_torreproducto as a
            inner join system_usuarios as b
                on a.usuario_registro = b.usuario_id
            left join cantidad_productos_torre as c
                on a.empresa_id = c.empresa_id
                and a.centro_utilidad = c.centro_utilidad
                and a.bodega = c.bodega
                and a.id_param_torreproducto = c.id_param_torreproducto
                and a.codigo_producto = c.codigo_producto
            where a.empresa_id = :1
                and a.centro_utilidad = :2
                and a.bodega = :3
                ${filtro}
                limit ${elementosPorPagina}
                offset ${offset}`


        var query = knex.raw(sql, {1: obj.empresaId, 2: obj.centroUtilidadId, 3: obj.bodegaId, 4: '%'+obj.terminoBusqueda+'%'});
        console.log("listarProductosUbicaciones Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query , true);
        return this.Global.checkQueryAll(result);
    }

    async actualizarProductosUbicaciones(obj: any, transaccion = null){
        let query = knex('param_torreproducto')
                .where('id_param_torreproducto', obj.id_param_torreproducto)
                .where('empresa_id', obj.empresaId)
                .where('centro_utilidad', obj.centroUtilidadId)
                .where('bodega', obj.bodegaId)
                .where('codigo_producto', obj.codigoProducto)
            .update({
                dueno_torre: obj.duenoTorre,
                torre: obj.ubicacion,
                nivel: obj.nivel,
                rack: obj.rack,
                picking: obj.picking,
                estiba: obj.estiba,
                validar: obj.verificar
            })

        if (transaccion)
            query.transacting(transaccion)

        // console.log("actualizarProductosUbicaciones Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query, true, transaccion)
        return await this.Global.checkQueryAll(result, 'Error al actualizar el producto en param_torreproducto', null, null, transaccion)
    }

    async validarProducto(obj: any){
        let sql = `select
                *
            from
                cantidad_productos_torre a
            where a.codigo_producto = :1
                and a.id_param_torreproducto = :2
                and a.empresa_id = :3
                and a.centro_utilidad = :4
                and a.bodega = :5`

        var query = knex.raw(sql, {1: obj.codigoProducto, 2: obj.id_param_torreproducto, 3: obj.empresaId, 4: obj.centroUtilidadId, 5: obj.bodegaId});
        // console.log("validarProducto Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query , true);
        return this.Global.checkQueryAll(result);
    }

    async insertarProductoTorreCantidad(obj: any, transaccion = null){
        let query = knex('cantidad_productos_torre')
            .insert({
                // id: knex.raw('max(id)+1'),
                empresa_id: obj.empresaId,
                centro_utilidad: obj.centroUtilidadId,
                bodega: obj.bodegaId,
                codigo_producto: obj.codigoProducto,
                id_param_torreproducto: obj.id_param_torreproducto,
                fecha_registro: 'now()',
                usuario: obj.usuarioId,
                cantidad: obj.cantidad,
            });

        if (transaccion)
            query.transacting(transaccion)

        // console.log("insertarProductoTorreCantidad Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query, true, transaccion)
        return await this.Global.checkQueryAll(result, 'Error al insertar producto en cantidad_productos_torre', null, null, transaccion)
    }

    async actualizarProductoCantidad(obj: any, transaccion = null){
        let query = knex('cantidad_productos_torre')
                .where('id_param_torreproducto', obj.id_param_torreproducto)
                .where('empresa_id', obj.empresaId)
                .where('centro_utilidad', obj.centroUtilidadId)
                .where('bodega', obj.bodegaId)
                .where('codigo_producto', obj.codigoProducto)
            .update({
                cantidad: obj.cantidad
            })

        if (transaccion)
            query.transacting(transaccion)

        // console.log("actualizarProductosUbicaciones Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query, true, transaccion)
        return await this.Global.checkQueryAll(result, 'Error al actualizar el producto en cantidad_productos_torre', null, null, transaccion)
    }

    async obtenerIdTorreProducto(obj: any, transaccion = null) {
        let query = knex('param_torreproducto')
            .where('torre', obj.torreActual)
            .where('empresa_id', obj.empresaId)
            .where('centro_utilidad', obj.centroUtilidadId)
            .where('bodega', obj.bodegaId)
            .where('codigo_producto', obj.codigoProducto)
            .select('id_param_torreproducto')

        if (transaccion)
            query.transacting(transaccion);
        // console.log("obtenerIdTorreProducto Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query, true, transaccion)
        return await this.Global.checkQueryAll(result, 'Error al obtener id del producto en param_torreproducto', null, null, transaccion)
    }

    async actualizarValidarCantidadProducto(obj: any, transaccion = null){
        let query = knex('param_torreproducto')
                .where('id_param_torreproducto', obj.id_param_torreproducto)
                .where('empresa_id', obj.empresaId)
                .where('centro_utilidad', obj.centroUtilidadId)
                .where('bodega', obj.bodegaId)
                .where('codigo_producto', obj.codigoProducto)
            .update({
                validar: obj.verificar
            })

        if (transaccion)
            query.transacting(transaccion)

        // console.log("actualizarValidarCantidadProducto Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query, true, transaccion)
        return await this.Global.checkQueryAll(result, 'Error al actualizar la validacion de la cantidad', null, null, transaccion)
    }

    async validaProductos(obj:any){
        let sql = `select
                i.*,
                fc_descripcion_producto(i.codigo_producto) as descripcion
            from
                inventarios i
            where
                i.empresa_id = :1
                and i.codigo_producto = :2;`

        var query = knex.raw(sql, {1: obj.empresaId, 2: obj.codigoProducto});
        // console.log("validarProducto Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query , true);
        return this.Global.checkQueryAll(result, 'No se encuentra codigo producto');
    }

    async insertarProductoUbicacion(obj: any, transaccion = null){
        let query = knex('param_torreproducto')
            .returning("id_param_torreproducto")
            .insert({
                codigo_producto: obj.codigoProducto,
                empresa_id: obj.empresaId,
                torre: obj.torre,
                dueno_torre: obj.duenoTorre,
                usuario_registro: obj.usuarioId,
                fecha_registro: 'now()',
                nivel: obj.nivel,
                rack: obj.rack,
                descripcion: obj.descripcion,
                picking: obj.picking,
                estiba: obj.estiba,
                centro_utilidad: obj.centroUtilidadId,
                validar: obj.verificar,
                bodega: obj.bodegaId,
            });

        if (transaccion)
            query.transacting(transaccion)

        // console.log("insertarProductoUbicacion Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query, true, transaccion)
        return await this.Global.checkQueryAll(result, 'Error al insertar producto en cantidad_productos_torre', null, null, transaccion)
    }

}

export default Query;
