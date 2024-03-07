import knex from '../../config/db_connection';
import Global from '../../global_helpers/global.helpers';
// import Stns from '../../lib/Settings';
import Cnts from '../../lib/Constants'


export default class GlobalQry {

    Glb: Global;
    knex: any = knex;

    constructor() {
        this.Glb = new Global();
    }

    async obtenerVariableSystem(variable:string, modulo:string|number = null, validar:boolean = true) {
        var sql = "a.valor FROM system_modulos_variables as a ";
        var query = knex.select(knex.raw(sql));
        query.where('a.variable', variable);
        if(modulo) query.andWhere('a.modulo', modulo)
        console.log("Query de obtenerVariableSystem", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, validar ? 'Error al obtener la variable del sistema' : null, 'valor');
    }

    async consultarParametrosRetencion(obj) {
        var query = knex.select('*')
        .from('vnts_bases_retenciones')
        .where(function () {
            this.andWhere("estado", '1')
                .andWhere(knex.raw("anio = TO_CHAR(NOW(),'YYYY')"))
                .andWhere("empresa_id", obj.empresaId);
        });
        console.log("Query de consultarParametrosRetencion", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al consultar parametros retención', true);
    }

    async listarCentrosUtilidadbodega(obj){
        let where = ""
        let parametros = {}
        if(obj.estado === '3'){
            where = "where a.empresa_id in ('FD','99','01') AND b.estado ='1' AND b.descripcion " + Cnts.db.LIKE + " :1 "
            parametros = {1: "%" + obj.terminoBusqueda + "%"}
        } else {
            where = "where b.estado ='1' and b.descripcion " + Cnts.db.LIKE + " :1 "
            parametros = {1: "%" + obj.terminoBusqueda + "%"}
        }

        let sql = " select \
                a.tipo_pais_id,\
                a.tipo_dpto_id,\
                a.tipo_mpio_id,\
                a.empresa_id,\
                b.centro_utilidad as centro_utilidad_id, \
                b.descripcion,\
                b.bodega,\
                b.ubicacion,\
                a.telefono,\
                false as check\
            from centros_utilidad a \
            INNER JOIN bodegas b ON (a.centro_utilidad = b.centro_utilidad and a.empresa_id = b.empresa_id)" + where +" order By b.descripcion ASC"

        let query =  knex.raw(sql, parametros)
        console.log("Query de listarCentrosUtilidadbodega ---------------------- ", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

}
