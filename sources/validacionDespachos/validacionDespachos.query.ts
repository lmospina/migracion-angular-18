import knex from '../../config/db_connection';
import Global from '../../global_helpers/global.helpers';
import Sttgs from '../../lib/Settings';
import Cnts from '../../lib/Constants';

class ValidacionDespachosQuery {

    Glb: Global;
    knex: any = knex;

    constructor() {
        this.Glb = new Global();
    }

    async listarTransportadoras(obj:any){
        let sql = `select
                a.transportadora_id,
                a.descripcion,
                a.placa_vehiculo as placa,
                COALESCE(a.sw_solicitar_guia,
                '') as sw_solicitar_guia,
                a.estado
            from
                inv_transportadoras a
            where
                a.estado=  '1'`

        let query = knex.raw(sql)
        let result = await this.Glb.builderSelectResponse(query, true);
        console.log("listarTransportadoras Query ---------------------------------- ", query.toString());
        return this.Glb.checkQueryAll(result);
    }

}

export default ValidacionDespachosQuery;
