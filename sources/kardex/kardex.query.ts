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
        let sql = `SELECT razon_social as descripcion, empresa_id as id FROM empresas WHERE sw_activa = '1' ORDER BY razon_social`

        const query_0 = knex.raw(sql)
        console.log("listarEmpresas Query ---------------------------------- "/*, query_0.toString()*/);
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
        console.log("listarExistenciasProducto Query ---------------------------------- ", query_0.toString());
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
                    ) limit '25'`

        let parametros = {1: obj.empresaId, 2: "%"+obj.filtroBusqueda+"%"}

        const query_0 = knex.raw(sql, parametros)
        console.log("listarHomologacionProductos Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

}

export default Query;