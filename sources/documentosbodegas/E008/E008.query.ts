import knex from '../../../config/db_connection';
import Error from '../../../global_helpers/error/error.helpers';
import Global from '../../../global_helpers/global.helpers';
import Settings from '../../../lib/Settings';
import Constants from '../../../lib/Constants';

class E008Query {

    Error: Error;
    Sttgs: any;
    Cnts: any;
    Glb: any;

    constructor() {
        this.Error = new Error();
        this.Sttgs = Settings;
        this.Cnts = Constants;
        this.Glb = new Global();
    }



}

export default E008Query;
