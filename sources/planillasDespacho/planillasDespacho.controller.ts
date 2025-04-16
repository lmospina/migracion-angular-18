import {Request, Response, NextFunction} from 'express';
import PlanillasDespachoHelper from './planillasDespacho.helpers';
import PlanillasDespachoQuery from './planillasDespacho.query';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import { glob } from '../../global_helpers/glob';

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
        let response = await this.pdHelper.listarPlanillasDespachos(data);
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
        let response = await this.pdHelper.consultarDocumentosPlanillaDespacho(data.planillaId, data.terminoBusquda, data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }
    
    /**
        * +Descripcion: Lista las farmacias
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarCentrosUtilidadbodega(req:any, res:any){
        var data: any = req.query
        let response = await this.pdHelper.listarCentrosUtilidadbodega(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

        /**
        * +Descripcion: Lista los Clientes
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarClientesCiudad(req:any, res:any){
        var data: any = req.query
        let response = await this.pdHelper.listarClientesCiudad(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }
    
    /**
        * +Descripcion: Lista las otras empresas
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarDocumentosOtrasSalidas(req:any, res:any){
        var data: any = req.query
        let response = await this.pdHelper.listarDocumentosOtrasSalidas(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }
    
    /**
        * +Descripcion: Lista las farmacias
        * @returns {response {error: bool, payload: any[]}}
    */
    async documentosDespachosPorFarmacia(req:any, res:any){
        var data: any = req.query
        let campos = [
            {op: 'farmacia_id', txt: 'Farmacia Id'},
            {op: 'centro_utilidad_id', txt: 'Centro de Utilidad Id'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.pdHelper.documentosDespachosPorFarmacia(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    /**
        * +Descripcion: Lista los despachos x cliente
        * @returns {response {error: bool, payload: any[]}}
    */
    async documentosDespachosPorCliente(req:any, res:any){
        var data: any = req.query
        let campos = [
            {op: 'tipo_id', txt: 'Tipo Id'},
            {op: 'tercero_id', txt: 'Tercero Id'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.pdHelper.documentosDespachosPorCliente(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    /**
        * +Descripcion: Lista los prefijos de otras empresas
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarNumeroPrefijoOtrasSalidas(req:any, res:any){
        var data: any = req.query
        let campos = [
            {op: 'prefijo', txt: 'Prefijo'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.pdHelper.listarNumeroPrefijoOtrasSalidas(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }
            
    /**
        * +Descripcion: Lista las otras empresas
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarFarmaciasTerceros(req:any, res:any){
        var data: any = req.query
        let response = await this.pdHelper.listarFarmaciasTerceros(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }
    
    /**
     * +Descripcion: Lista las otras empresas
     * @returns {response {error: bool, payload: any[]}}
    */
   async listarCentrosUtilidadbodegaClientes(req:any, res:any){
       var data: any = req.query
       let response = await this.pdHelper.listarCentrosUtilidadbodegaClientes(data);
       res.send(this.Glb.r({ error: false, payload: response }));
    }
        
    /**
     * +Descripcion: Lista las otras empresas
     * @returns {response {error: bool, payload: any[]}}
     */
    async listarFarmaciasTercerosBodegas(req:any, res:any){
        var data: any = req.query
        let response = await this.pdHelper.listarFarmaciasTercerosBodegas(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }
        
    /**
     * +Descripcion: Lista las otras empresas
     * @returns {response {error: bool, payload: any[]}}
     */
    async consultarCantidadCajaNevera(req:any, res:any){
        var data: any = req.query
        let campos = [
            {op: 'prefijo', txt: 'Prefijo'},
            {op: 'numero', txt: 'Numero'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.pdHelper.consultarCantidadCajaNevera(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }
        
    /**
     * +Descripcion: Lista las otras empresas
     * @returns {response {error: bool, payload: any[]}}
     */
    async generarPlanillaDespacho(req:any, res:any){
        var data: any = req.body
        let campos = [
            {op: 'transportador_id', txt: 'Transportadora'},
            {op: 'nombre_conductor', txt: 'Nombre Conductor'},
            {op: 'observacion', txt: 'Observacion'},
            {op: 'numero_placa_externo', txt: 'Numero de placa'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.pdHelper.ingresar_planilla_despacho(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }
        
    /**
     * +Descripcion: Lista las otras empresas
     * @returns {response {error: bool, payload: any[]}}
     */
    async ingresarDocumentosPlanillaDespacho(req:any, res:any){
        var data: any = req.body
        let campos = [
            {op: 'planilla_id', txt: 'Plantilla Id'},
            {op: 'numero', txt: 'Numero'},
            // {op: 'tipo', txt: 'tipo'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.pdHelper.ingresar_documentos_planilla(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }
        
    /**
     * +Descripcion: Lista las otras empresas
     * @returns {response {error: bool, payload: any[]}}
     */
    async modificarLioDocumento(req:any, res:any){
        var data: any = req.body
        let campos = [
            {op: 'documentos', txt: 'Documentos'},
            {op: 'numeroGuia', txt: 'Numero de Guia'},
            {op: 'observacion', txt: 'Observacion'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.pdHelper.modificarLioDocumento(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }
        
    /**
     * +Descripcion: Lista las otras empresas
     * @returns {response {error: bool, payload: any[]}}
     */
    async gestionarLios(req:any, res:any){
        var data: any = req.body
        let campos = [
            {op: 'documentos', txt: 'Documentos'},
            {op: 'numeroGuia', txt: 'Numero de Guia'},
            {op: 'observacion', txt: 'Observacion'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.pdHelper.gestionarLios(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }
        
    /**
     * +Descripcion: Lista las otras empresas
     * @returns {response {error: bool, payload: any[]}}
     */
    async eliminarDocumentoPlanilla(req:any, res:any){
        var data: any = req.body
        // let campos = [
        //     {op: 'documentos', txt: 'Documentos'},
        //     {op: 'numeroGuia', txt: 'Numero de Guia'},
        //     {op: 'observacion', txt: 'Observacion'},
        // ]
        // let validacion = this.Glb.validarCampos(data, campos)
        // if(validacion) throw {msg: validacion}
        let response = await this.pdHelper.eliminarDocumentoPlanilla(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }
        
    /**
     * +Descripcion: Lista las otras empresas
     * @returns {response {error: bool, payload: any[]}}
     */
    async reportePlanillaDespacho(req:any, res:any){
        var data: any = req.body
        let campos = [
            {op: 'planilla_id', txt: 'Plantilla Id'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.pdHelper.reportePlanillaDespacho(data);
        res.send(this.Glb.r(response));
    }
        
    /**
     * +Descripcion: Lista las otras empresas
     * @returns {response {error: bool, payload: any[]}}
     */
    async despacharPlanilla(req:any, res:any){
        var data: any = req.body
        let campos = [
            {op: 'planilla_id', txt: 'Plantilla Id'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.pdHelper.despacharPlanilla(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }
        
    /**
     * +Descripcion: Lista las otras empresas
     * @returns {response {error: bool, payload: any[]}}
     */
    async modificarDocumentoPlanilla(req:any, res:any){
        var data: any = req.body
        let campos = [
            {op: 'planilla_id', txt: 'Plantilla Id'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.pdHelper.modificarDocumentoPlanilla(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }
        
    /**
     * +Descripcion: Actualizar plantailla temporal
     * @returns {response {error: bool, payload: any[]}}
     */
    async modificarPlanilla(req:any, res:any){
        let trx = await this.pdQuery.knex.transaction();
        glob.trx = trx;
        var data: any = req.body
        let campos = [
            {op: 'transportador_id', txt: 'Tranportador'},
            {op: 'nombre_conductor', txt: 'Nombre conductor'},
            {op: 'observacion', txt: 'Observacion'},
            {op: 'numero_placa_externo', txt: 'Numero de Placa'},
            {op: 'tipo_planilla', txt: 'Tipo plantilla'},
            {op: 'numeroPlanilla', txt: 'Numero plantilla'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.pdQuery.modificarPlanilla(data, trx);
        // trx.rollback();
        trx.commit();
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async insertarRutas(req:any, res:any){
        var data: any = req.body
        // let campos = [
        //     {op: 'planilla_id', txt: 'Plantilla Id'},
        // ]
        // let validacion = this.Glb.validarCampos(data, campos)
        // if(validacion) throw {msg: validacion}
        let response = await this.pdHelper.insertarRutas(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async desactivarEstadoRutas(req:any, res:any){
        var data: any = req.body
        // let campos = [
        //     {op: 'planilla_id', txt: 'Plantilla Id'},
        // ]
        // let validacion = this.Glb.validarCampos(data, campos)
        // if(validacion) throw {msg: validacion}
        let response = await this.pdHelper.desactivarEstadoRutas(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async listarRutas(req:any, res:any){
        var data: any = req.query
        // let campos = [
        //     {op: 'planilla_id', txt: 'Plantilla Id'},
        // ]
        // let validacion = this.Glb.validarCampos(data, campos)
        // if(validacion) throw {msg: validacion}
        let response = await this.pdQuery.listarRutas(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

}
