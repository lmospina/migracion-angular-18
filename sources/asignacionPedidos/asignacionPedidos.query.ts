import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Sttgs from '../../lib/Settings';
import Cnts from '../../lib/Constants';

class AsignacionPedidosQuery {

    Error: Error;
    Glb: any;
    knex: any = knex;

    constructor() {
        this.Error = new Error();
        this.Glb = new Global();
    }

    async ValidacionReguladoProductoPedido(){

    }

}

export default AsignacionPedidosQuery;
