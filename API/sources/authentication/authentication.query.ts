import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';

class Query {
    Error: Error;

    constructor() {
        this.Error = new Error();
    }

    async verifyCredentials(obj: any) {
        const query = await knex.select()
            .from('system_usuarios')
            .where({ usuario: obj.userName, passwd: obj.password });

        return query;
    }
}
export default Query;
