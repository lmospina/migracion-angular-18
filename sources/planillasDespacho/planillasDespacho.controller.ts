import {Request, Response, NextFunction} from 'express';
import PlanillasDespachoHelper from './planillasDespacho.helpers';
import PlanillasDespachoQuery from './planillasDespacho.query';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

/**
    * +Descripcion: genera el pdf de la planilla de despacho de un pedido
    * @returns {response {error: bool, payload: any[]}}
*/
export default class PlanillasDespachoController {
    pdHelper: PlanillasDespachoHelper;
    pdQuery: PlanillasDespachoQuery;
    Error: Error;
    Glb: Global;

    constructor () {
        this.pdHelper = new PlanillasDespachoHelper();
        this.pdQuery = new PlanillasDespachoQuery();
        this.Error = new Error();
        this.Glb = new Global();
    }

    /**
        * +Descripcion: Generar Reporte Planilla Despacho Farmacia
        * @returns {response {error: bool, payload: any[]}}
    */
     async reportePlanillaDespachoPedido(req:Request, res:Response){
        let data:any = req.query;
        console.log('reportePlanillaDespachoPedido ==========>', data);
        let campos = [{op: 'empresaId', txt: 'empresa'},{op: 'prefijo', txt: 'prefijo'},{op: 'numero', txt: 'numero'},];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        data.serverUrl = this.Glb.getReqReferer(req);
        let response = await this.pdHelper.reportePlanillaDespachoPedido(data);
        res.send(this.Glb.r(response));
    }
    
    /**
        * +Descripcion: Consulta el detalle de la planilla despacho
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarDocumentosPlanillaDespachoDetalle(req:Request, res:Response){
        let data:any = req.body;
        let campos = [
            {op: 'planilla_id', txt: 'Platilla id'},
            {op: 'tercero', txt: 'Tercero id y tipo tercero'},
            {op: 'registro_salida_bodega_id', txt: 'Registro salida id'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        var planilla_id = data.planilla_id;
        var termino_busqueda = data.termino_busqueda;
        var obj = data.tercero;
        obj.registro_salida_bodega_id = data.registro_salida_bodega_id;

        if (data.tercero !== undefined) {
            obj = data.tercero;
        }
        if (data.modificar !== undefined) {
            obj.modificar = data.modificar;
        }
        let response = await this.pdQuery.consultarDocumentosPlanillaDespachoDetalle(data.planilla_id, data.termino_busqueda, obj);
        res.send(this.Glb.r(response));
    }

    /**
        * +Descripcion: Lista las planillas despachos
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarPlanillasDespachos(req:Request, res:Response){        
        let data:any = req.query;
        let campos = [
            {op: 'fechaInicial', txt: 'Fecha Inicial'},
            {op: 'fechaFinal', txt: 'Fecha Final'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.pdQuery.listarPlanillasDespachos(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    /**
        * +Descripcion: Lista las transportadoras
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarTransportadoras(req:Request, res:Response){        
        let response = await this.pdHelper.listarTransportadoras(req.query);
        res.send(this.Glb.r({ error: false, payload: response.rows }));
    }

    /**
        * +Descripcion: Lista los documentos de plantillas despacho
        * @returns {response {error: bool, payload: any[]}}
    */
    async consultarDocumentosPlanillaDespacho(req:Request, res:Response){
        let data:any = req.query;
        let campos = [
            {op: 'planillaId', txt: 'Plantilla Id'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.pdHelper.consultarDocumentosPlanillaDespacho(data.planillaId, data.terminoBusquda);
        res.send(this.Glb.r({ error: false, payload: response.rows }));
    }
    
    /**
        * +Descripcion: Lista las farmacias
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarCentrosUtilidadbodega(req:any, res:any){
        // let gblQry:GlobalQry = this.gblQry();
        var data: any = req.query
        let campos = [
            {op: 'terminoBusqueda', txt: 'Filtro de busqueda'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.pdHelper.listarCentrosUtilidadbodega(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

}
