import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Settings from '../../lib/Settings';
import Constants from '../../lib/Constants';

class TestQuery {

    Error: Error;
    Settings: any;
    Constants: any;
    Glb: any;

    constructor() {
        this.Error = new Error();
        this.Settings = Settings;
        this.Constants = Constants;
        this.Glb = new Global();
    }



}

export default TestQuery;
