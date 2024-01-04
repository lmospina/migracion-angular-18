import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Settings from '../../lib/Settings';
import Cnts from '../../lib/Constants';

class Query {

    Error: Error;
    Settings: any;
    Cnts: any;
    Glb: any;

    constructor() {
        this.Error = new Error();
        this.Settings = Settings;
        this.Cnts = Cnts;
        this.Glb = new Global();
    }
}

export default Query;
