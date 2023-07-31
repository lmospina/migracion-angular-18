import pedidosQuery from './pedidos.query';
import Error from '../../global_helpers/error/error.helpers';
// import Redis from '../../config/redis';
// import { createRequire } from "module";
// const require = createRequire(import.meta.url);
// const { promisify } = require('util');
import Global from '../../global_helpers/global.helpers';


class PlanillasDespachoHelper {
    pQuery: pedidosQuery;
    Error: Error;
    Glb: Global;

    constructor() {
        this.pQuery = new pedidosQuery();
        this.Error = new Error();
        this.Glb = new Global();
    }

    async consultarLogs(obj:any){
        const result = await this.pQuery.consultarLogs(obj);
        if(result.error) throw {error:true,  msg: 'Error al consultar autorizacion'};
        return result;
    }

    async __guardarAutorizacionFarmacia(numeroPedido:string, trx = null){
        const bloqueados = await this.pQuery.insertarAutoriacionesFarmacia(numeroPedido, trx);
        console.log('bloqueados ******************************************************++', bloqueados);

        return true;
    }
}

export default PlanillasDespachoHelper;
