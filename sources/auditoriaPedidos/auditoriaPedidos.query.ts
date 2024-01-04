import knex from '../../config/db_connection';
import Global from '../../global_helpers/global.helpers';
import Sttgs from '../../lib/Settings';
import Cnts from '../../lib/Constants';

class AuditoriaPedidosQuery {

    Glb: Global;
    knex: any = knex;

    constructor() {
        this.Glb = new Global();
    }


}

export default AuditoriaPedidosQuery;
