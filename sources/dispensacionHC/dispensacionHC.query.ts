import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';


class Query {

    Error: Error;
    Glb: Global;

    constructor() {
        this.Error = new Error();
        this.Glb = new Global();
    }


    async listarTipoDocumento(data: any){

        let sql = `select
        "descripcion" as "viewValue",
        "tipo_id_tercero" as "id"
    from
        "tipo_id_terceros"
    order by
        "tipo_id_tercero" asc`;
        const query = knex.raw(sql, {});
        let result =  await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al listar los tipos de documentos', null, null);
    }
    
}

export default Query;