import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Settings from '../../lib/Settings';
import Cnts from '../../lib/Constants';

class CiudadesQuery {

    Error: Error;
    Glb: Global;
    knex: any = knex;

    constructor() {
        this.Error = new Error();
        this.Glb = new Global();
    }

    async listarCiudadesPais(obj:any){
        var sql = `select 
                c.tipo_pais_id as pais_id,
                c.pais as nombre_pais,
                b.tipo_dpto_id as departamento_id,
                b.departamento as nombre_departamento,
                a.tipo_mpio_id as id,
                a.municipio as descripcion
                from tipo_mpios a 
                inner join tipo_dptos b on a.tipo_pais_id = b.tipo_pais_id and a.tipo_dpto_id = b.tipo_dpto_id
                inner join tipo_pais c on b.tipo_pais_id = c.tipo_pais_id 
                where c.tipo_pais_id = '${obj.pais_id}'`

        let query = knex.raw(sql)
        let result = await this.Glb.builderSelectResponse(query, true);
        // console.log("listarCiudadesPais Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.checkQueryAll(result);
    }

}

export default CiudadesQuery;
