import PlanillasDespachoQuery from './planillasDespacho.query';
import Error from '../../global_helpers/error/error.helpers';
// import Redis from '../../config/redis';
// import { createRequire } from "module";
// const require = createRequire(import.meta.url);
// const { promisify } = require('util');
import Global from '../../global_helpers/global.helpers';


class PlanillasDespachoHelper {
    pdQuery: PlanillasDespachoQuery;
    Error: Error;
    Glb: any;

    constructor() {
        this.pdQuery = new PlanillasDespachoQuery();
        this.Error = new Error();
        this.Glb = new Global();
    }

    async ConsultarIdPlanilla(data:any){
        const result = await this.pdQuery.ConsultarIdPlanilla(data);
        if(result.error) throw {error:true,  msg: 'Error al consultar la planilla'};
        return result.payload.length ?  result.payload[0].inv_planillas_despacho_id : null;
    }

    async consultarPlanillaDespacho(planillaId:string|number){
        const result = await this.pdQuery.consultarPlanillaDespacho(planillaId);
        if(result.error) throw {error:true,  msg: 'Error al consultar planilla'};
        if(!result.payload.length) throw {error:true,  msg: 'No se encontro la planilla'};
        return result.payload;
    }

    async consultarDocumentosPlanillaDespacho(planillaId:string|number, terminoBusquda:string|number){
        const result = await this.pdQuery.consultarDocumentosPlanillaDespacho(planillaId, terminoBusquda);
        if(result.error) throw {error:true,  msg: 'error al consultar los documentos'};
        return result.payload;
    }







    async reportePlanillaDespachoPedido(data: any){
        let planillaId = await this.ConsultarIdPlanilla(data);
        if(!planillaId) throw {error:true,  msg: 'No cuenta con planilla de despacho'};
        let planilla = await this.consultarPlanillaDespacho(planillaId);
        let documetos = await this.consultarDocumentosPlanillaDespacho(planillaId, '');
        console.log('idPlanilla ***********************************', documetos);
        return {error: false, payload: true};

    }

}

export default PlanillasDespachoHelper;
