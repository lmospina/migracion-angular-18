import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Settings from '../../lib/Settings';
import Cnts from '../../lib/Constants';

class Query {
    Error: Error;
    Settings: any;
    Cnts: any;
    Global: Global;

    constructor() {
        this.Error = new Error();
        this.Settings = Settings;
        this.Cnts = Cnts;
        this.Global = new Global();
    }
    async listarContratos(empresaId: string, bodegaId: string, terminoBusqueda: string, tipoBusqueda: number){
        let parametros = {1: empresaId,2: bodegaId};
        let filtroContratos= "", filtroEstadoContratos = "";
        if (tipoBusqueda === 0) {
            filtroContratos = ` AND (a.tercero_id::varchar  ${Cnts.db.LIKE} :5) `;
            parametros["5"] = '%' + terminoBusqueda + '%';
        }
            console.log('**********llega al query******');
        let sql = `
            a.contrato_cliente_id,
            a.descripcion,
            a.tercero_id,
            from vnts_contratos_clienteBusqueda
            ${filtroContratos} ${filtroEstadoContratos}`;
        const query = knex.select(knex.raw(sql)).
        limit(Cnts.db.limit).
        orderBy("a.contrato_cliente_id", "desc").as("a");
        console.log("Query de listar_contratos*******************************", this.Global.sql(query));

        return await this.Global.rawSelectResponse(sql);
    }
}
export default Query;