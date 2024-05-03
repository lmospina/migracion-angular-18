import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Settings from '../../lib/Settings';
import Cnts from '../../lib/Constants';

class SeparacionPedidosQuery {

    Error: Error;
    Glb: Global;

    constructor() {
        this.Error = new Error();
        this.Glb = new Global();
    }


    async listaPedidosClientesOperarioBodega(usuarioId, terminoBusquda){
        let query = knex("solicitud_productos_a_bodega_principal_estado").
        where("solicitud_prod_a_bod_ppal_id", usuarioId).
        whereRaw("(sw_terminado is null or sw_terminado = '0')").del();
        if(usuarioId || usuarioId == '0')
            query.where("estado", usuarioId);

        console.log('listaPedidosClientesOperarioBodega :::::::::::::::::::::::::::', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query , true);
        return this.Glb.checkQueryAll(result);
    }



}

export default SeparacionPedidosQuery;
