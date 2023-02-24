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
    

}

export default Query;