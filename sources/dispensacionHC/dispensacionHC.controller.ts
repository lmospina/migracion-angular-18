import {Request, Response, NextFunction} from 'express';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import HcHelper from './dispensacionHC.helpers';
import { boolean } from 'zod';


export default class dispensacionHCController {

    Error: any;
    Glb: Global;
    hcHelper: HcHelper;
    

    constructor() {
        this.Error = new Error();
        this.Glb = new Global();
        this.hcHelper = new HcHelper();

    }

    async listarFarmaciasApoyo(req:Request, res:Response){

        let data:any = req.query;

        let response = await this.hcHelper.hcQuery.listarFarmaciasApoyo(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async listarTipoDocumento(req:Request, res:Response){

        let data:any = req.query;
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.hcHelper.hcQuery.listarTipoDocumento(data);
        res.send(this.Glb.r({error: false, payload:response}));

        
    }
   
    async esUsuarioFarmaciaApoyo(req:Request, res:Response){

        let data:any = req.query;
        let campos = [
            {op: 'usuarioId', txt: 'usuario'},
        ];
        
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.hcHelper.esUsuarioFarmaciaApoyo(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
        
    }
    
    async esFormulaFarmaciaApoyo(req:Request, res:Response){

        let data:any = req.query;
        let campos = [
            {op: 'usuarioId', txt: 'usuario'},
            {op: 'evolucion_id', txt: 'evolucion'},
        ];
        
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.hcHelper.esFormulaFarmaciaApoyo(data);
        res.send(this.Glb.r({error: false, payload:response}));
        
    }

    async listarFormulas(req:Request, res:Response){

        let data:any = req.query;
        let campos :any = [];
        
        if ( ('esListarSoloPendiente' in data && data.esListarSoloPendiente === "true")) {
            console.log("XDXDXDXDXDXDXDXDXDXDXDXDXDXDXDXD");
            
            campos = [
                {op: 'empresaId', txt: 'empresa'},
                {op: 'usuarioId', txt: 'usuario'},
                {op: 'fechaInicial', txt: 'fecha Inicial'},
                {op: 'fechaFinal', txt: 'fecha Final'},
            ];
        } else {
            console.log("*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*");
            campos = [
                {op: 'empresaId', txt: 'empresa'},
                {op: 'tipoBusqueda', txt: 'tipo de busqueda'},
                {op: 'filtroBusqueda', txt: 'valor buscado'},
                {op: 'usuarioId', txt: 'usuario'},
            ];
        }
       
        
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.hcHelper.listarFormulas(data);
        res.send(this.Glb.r({error: false, payload:response}));

        // console.log("data >>>>>>> ", data);
        
        // res.send(this.Glb.r({error: false, payload:'prueba'}));        
    }


    async listarMedicamentosFormulados(req:Request, res:Response){
        let data:any = req.query;
        let campos = [
            {op: 'evolucion_id', txt: 'evolucion'},
            {op: 'esPendiente', txt: 'pendiente'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.hcHelper.hcQuery.listarMedicamentosFormulados(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }
    
    async consultarProductoTemporal(req:Request, res:Response){
        let data:any = req.query;
        let campos = [
            {op: 'evolucion_id', txt: 'evolucion'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.hcHelper.hcQuery.consultarProductoTemporal(data,1);
        res.send(this.Glb.r({error: false, payload:response}));
    }
    
    async eliminarTemporalFormula(req:Request, res:Response){
        let data:any = req.body;
        console.log("veamos si lo trae por favor ", data);
        
        let campos = [
            {op: 'evolucion_id', txt: 'evolucion'},
            {op: 'codigo_producto', txt: 'codigo producto'},
            {op: 'hc_dispen_tmp_id', txt: 'id dispensacion'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.hcHelper.eliminarTemporalFormula(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }
    
    async cantidadProductoTemporal(req:Request, res:Response){
        let data:any = req.query;        
        let campos = [
            {op: 'evolucion_id', txt: 'evolucion'},
            {op: 'codigo_producto', txt: 'codigo producto'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.hcHelper.hcQuery.cantidadProductoTemporal(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }
   
    async existenciasBodegas(req:Request, res:Response){
        let data:any = req.query;        
        let campos = [
            {op: 'evolucion_id', txt: 'evolucion'},
            {op: 'codigo_producto', txt: 'codigo producto'},
            {op: 'codigoFormaFarmacologica', txt: 'codigo de forma farmacologica'},
            {op: 'tipoPacienteId', txt: 'tipo de documento del paciente'},
            {op: 'pacienteId', txt: 'documento del paciente'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.hcHelper.existenciasBodegas(data);

        if (response.status == 204) {
            res.status(201).send(this.Glb.r({error:false,msg: 'Este medicamento fue despachado hace menos de 25 dias.', payload:response}));
        } else {
            res.send(this.Glb.r({error: false, payload:response}));
        }
    }
    
    async validarTiempoDispensacion(req:Request, res:Response){
        let data:any = req.query;        
        let campos = [
            {op: 'evolucion_id', txt: 'evolucion'},
            {op: 'codigo_producto', txt: 'codigo producto'},
            {op: 'codigoFormaFarmacologica', txt: 'codigo de forma farmacologica'},
            {op: 'tipoPacienteId', txt: 'tipo de documento del paciente'},
            {op: 'pacienteId', txt: 'documento del paciente'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.hcHelper.validarTiempoDispensacion(data);

        // console.log("response >>> ", response);
        if (response.status == 204) {
            res.status(201).send(this.Glb.r({error:false,msg: 'Este medicamento fue despachado hace menos de 25 dias.', payload:response}));
        } else {
            res.send(this.Glb.r({error: false, payload:response}));
        }
    }
    
    async autorizarDispensacionMedicamento(req:Request, res:Response){
        let data:any = req.body;        
        let campos = [
            {op: 'evolucion_id', txt: 'evolucion'},
            {op: 'codigo_producto', txt: 'codigo producto'},
            {op: 'observacion', txt: 'observacion'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        
        var parametros = {
            evolucion_id: data.evolucion_id,
            usuario: data.usuarioId,
            observacion: data.observacion,
            producto: data.codigo_producto,
            autorizado: '1'
        };        
        let response = await this.hcHelper.hcQuery.autorizarDispensacionMedicamento(parametros);
        res.send(this.Glb.r({error: false, payload:response}));
    }
    
    async listarMedicamentosFormuladosPendientes(req:Request, res:Response){
        let data:any = req.query;        
        let campos = [
            {op: 'evolucion_id', txt: 'evolucion'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        var parametros = {
            evolucion_id: data.evolucion_id,
            pendieteReal: true
        }; 
        let response = await this.hcHelper.hcQuery.listarMedicamentosPendientesPorDispensar(parametros);
        res.send(this.Glb.r({error: false, payload:response}));
    }
    
    async temporalLotes(req:Request, res:Response){
        let data:any = req.body;
        let campos = [
            {op: 'evolucion', txt: 'evolucion'},
            {op: 'detalle', txt: 'detalle'},
            {op: 'codigoProducto', txt: 'codigo producto'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};


        let response = await this.hcHelper.temporalLotes(data);
        res.send(this.Glb.r({error: false, payload: {response: response, msg:'Se almacena el temporal satisfactoriamente'}}));
    }
   
    async listarTipoFormula(req:Request, res:Response){
        let data:any = req.query;

        let response = await this.hcHelper.hcQuery.listarTipoFormula(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }
  
    async guardarTodoPendiente(req:Request, res:Response){
        let data:any = req.body;
        let campos = [
            {op: 'evolucion_id', txt: 'evolucion'},
            {op: 'tipoFormula', txt: 'tipo formula'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        console.log("data -*-**-*-*-*-*--**--**-*->>>>>> ", data);
        

        let response = await this.hcHelper.guardarTodoPendiente(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }
   
    async dispensacionNormal(req:Request, res:Response){
        let data:any = req.body;
        let campos = [
            {op: 'evolucion_id', txt: 'evolucion'},
            {op: 'variable', txt: 'variable'},
            {op: 'tipoFormula', txt: 'tipo formula'},
            {op: 'tipoEstadoFormula', txt: 'tipo estado formula'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        
        let response = await this.hcHelper.dispensacionNormal(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }
    
    async dispensacionPendientes(req:Request, res:Response){
        let data:any = req.body;
        let campos = [
            {op: 'evolucion_id', txt: 'evolucion'},
            {op: 'variable', txt: 'variable'},
            {op: 'tipoFormula', txt: 'tipo formula'},
            // {op: 'tipoEstadoFormula', txt: 'tipo estado formula'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.hcHelper.dispensacionPendientes(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async listarFormulasPendientes(req:Request, res:Response){
        let data:any = req.query;
        console.log("data en listarFormulasPendientes >>>>>>>>> ", data);
        
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'tipoBusqueda', txt: 'tipo de busqueda'},
            {op: 'filtroBusqueda', txt: 'valor buscado'},
            // {op: 'tipoEstadoFormula', txt: 'tipo estado formula'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.hcHelper.hcQuery.listarFormulasPendientes(data);
        res.send(this.Glb.r({error: false, payload:response}));
        // res.send(this.Glb.r({error: false, payload:{}}));
    }
   
    async descartarProductoPendiente(req:Request, res:Response){
        let data:any = req.body;
        console.log("data en listarFormulasPendientes >>>>>>>>> ", data);
        
        let campos = [
            {op: 'evolucion_id', txt: 'evolucion'},
            {op: 'identificadorProductoPendiente', txt: 'identificador del pendiente'},
            {op: 'tipoJustificacion', txt: 'justificacion'},
            // {op: 'tipoEstadoFormula', txt: 'tipo estado formula'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.hcHelper.descartarProductoPendiente(data);
        res.send(this.Glb.r({error: false, payload:response}));
        // res.send(this.Glb.r({error: false, payload:{}}));
    }
    
    async listarFormulasDomicilios(req:Request, res:Response){
        let data:any = req.query;
        console.log("data en listarFormulasDomicilios >>>>>>>>> ", data);
        
        // let campos = [
        //     {op: 'tipoBusqueda', txt: 'tipo de busqueda'},
        //     {op: 'filtroBusqueda', txt: 'valor buscado'},
        // ];
        // let validacion = this.Glb.validarCampos(data, campos);
        // if(validacion) throw {msg: validacion};

        let response = await this.hcHelper.hcQuery.listarFormulasDomicilios(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async consultarMovimientoFormulasPaciente (req:Request, res:Response)
    {
        let data:any = req.query;
        console.log("data en consultarMovimientoFormulasPaciente >>>>>>>>> ", data);
        
        let campos = [
            {op: 'tipoPacienteId', txt: 'tipo de documento del paciente'},
            {op: 'pacienteId', txt: 'documento del paciente'},
        ];
       
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        
        let response = await this.hcHelper.consultarMovimientoFormulasPaciente(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }
   
    async cancelarDomicilioJustify (req:Request, res:Response)
    {
        let data:any = req.body;
        console.log("data en cancelarDomicilioJustify >>>>>>>>> ", data);
        
        let campos = [
            {op: 'evolucion_id', txt: 'evolucion'},
            {op: 'pacienteId', txt: 'documento del paciente'},
            {op: 'observacion', txt: 'observacion'},
            // {op: 'domicilio', txt: 'domicilio'},
        ];
       
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        
        let response = await this.hcHelper.hcQuery.cancelarDomicilioJustify(data);
        res.send(this.Glb.r({error: false, payload:response}));
        // res.send(this.Glb.r({error: false, payload:{}}));
    }

    async asignarPendientesFarmaciaApoyo (req:Request, res:Response){
        let data:any = req.body;
        console.log("data en asignarPendientesFarmaciaApoyo >>>>>>>>> ", data);
        
        let campos = [
            {op: 'evolucion_id', txt: 'evolucion'},
            {op: 'farmaciaApoyo', txt: 'farmacia'},
            {op: 'empresaId', txt: 'empresa'},
        ];
       
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        
        let response = await this.hcHelper.asignarPendientesFarmaciaApoyo(data);
        res.send(this.Glb.r({error: false, payload:response}));
        // res.send(this.Glb.r({error: false, payload:{}}));
    }
    
    async obtenerBodegasFD (req:Request, res:Response){
        let data:any = req.query;
        
        let response = await this.hcHelper.hcQuery.obtenerBodegasFD(data);
        res.send(this.Glb.r({error: false, payload:response}));
        // res.send(this.Glb.r({error: false, payload:{}}));
    }

    /**
     * NO SE VA A USAR
     * PERO SE DEJA POR SI SE NECESITA EN FUTURO
     * @param req 
     * @param res 
     */
    async registrarEvento(req:Request, res:Response)
    {
        let data:any = req.body;
        let campos = [
            {op: 'evolucion_id', txt: 'evolucion'},
            {op: 'tipoPacienteId', txt: 'tipo de documento del paciente'},
            {op: 'pacienteId', txt: 'documento del paciente'},
            {op: 'fecha', txt: 'fecha'},
            {op: 'observacion', txt: 'observacion'},
        ];
       
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.hcHelper.registrarEvento(data);
        res.send(this.Glb.r({error: false, payload:response}));

    }

    async ajustarNumeroEntregaFormula(req:Request, res:Response)
    {
        let data:any = req.body;
        let campos = [
            {op: 'evolucion_id', txt: 'evolucion'},
            {op: 'numero_entrega', txt: 'numero de entrega'},
            {op: 'ParametrizacionUsuario', txt: 'parametrizacion de usuario'},

        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.hcHelper.ajustarNumeroEntregaFormula(data);
        res.send(this.Glb.r({error: false, payload:response}));

    }
    
    async generarPDfPendientes(req:Request, res:Response)
    {
        let data:any = req.body;
        let campos = [
            {op: 'evolucion_id', txt: 'evolucion'},
            {op: 'tipoPacienteId', txt: 'tipo de documento del paciente'},
            {op: 'pacienteId', txt: 'documento del paciente'},

        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        
        data.serverUrl = this.Glb.getReqReferer(req);
        let response = await this.hcHelper.generarPDfPendientes(data);
        res.send(this.Glb.r({error: false, payload:response}));

    }

    async listarMedicamentosDispensados(req:Request, res:Response)
    {
        let data:any = req.query;
        let campos = [
            {op: 'evolucion_id', txt: 'evolucion'},

        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        
        data.serverUrl = this.Glb.getReqReferer(req);
        let response = await this.hcHelper.listarMedicamentosDispensados(data);
        res.send(this.Glb.r({error: false, payload:response}));

    }
    
    async listarTodoMedicamentosDispensados(req:Request, res:Response)
    {
        let data:any = req.body;
        let campos = [
            {op: 'evolucion_id', txt: 'evolucion'},

        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        
        data.serverUrl = this.Glb.getReqReferer(req);
        let response = await this.hcHelper.listarTodoMedicamentosDispensados(data);
        res.send(this.Glb.r({error: false, payload:response}));

    }
    
    async buscarBarrios(req:Request, res:Response)
    {
        let data:any = req.query;
        // let campos = [
        //     {op: 'evolucion_id', txt: 'evolucion'},
        // ];

        let response = await this.hcHelper.hcQuery.buscarBarrios(data);
        res.send(this.Glb.r({error: false, payload:response}));

    }

    async listarMedicamentosBloqueados(req:Request, res:Response)
    {
        let data:any = req.query;
        let campos = [
            {op: 'evolucion_id', txt: 'evolucion'},

        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};        
        let response = await this.hcHelper.hcQuery.listarMedicamentosBloqueados(data);
        res.send(this.Glb.r({error: false, payload:response}));

    }
    
    async listarFormulaUtimaEntrega(req:Request, res:Response)
    {
        let data:any = req.query;
        let campos = [
            {op: 'tipoBusqueda', txt: 'tipo Busqueda'},
            {op: 'filtroBusqueda', txt: 'filtro Busqueda'},
            {op: 'fechaInicial', txt: 'fecha Inicial'},
            {op: 'fechaFinal', txt: 'fecha Final'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};        
        let response = await this.hcHelper.listarFormulaUtimaEntrega(data);
        res.send(this.Glb.r({error: false, payload:response}));

    }
    
    async anularEntrega(req:Request, res:Response)
    {
        let data:any = req.body;
        let campos = [
            {op: 'evolucion_id', txt: 'evolucion_id'},
            {op: 'bodegas_doc_id', txt: 'bodegas_doc_id'},
            {op: 'numeracion', txt: 'numeracion'},
            {op: 'codigo_producto', txt: 'codigo_producto'},
            {op: 'observacion', txt: 'observacion'},
            {op: 'lote', txt: 'lote'},
            {op: 'fecha_vencimiento', txt: 'fecha vencimiento'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};        
        let response = await this.hcHelper.anularEntrega(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }
  
    async sincronizarDispensadosCosmitet(req:Request, res:Response)
    {
        let data:any = req.body;
        let campos = [
            {op: 'evolucion_id', txt: 'evolucion_id'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        
        data.serverUrl = this.Glb.getReqReferer(req);
        let response = await this.hcHelper.sincronizarDispensadosCosmitet(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async listarDispensadosSincronizar(req:Request, res:Response)
    {
        let data:any = req.query;
        // let campos = [
        //     {op: 'evolucion_id', txt: 'evolucion_id'},
        // ];
        // let validacion = this.Glb.validarCampos(data, campos);
        // if(validacion) throw {msg: validacion};
        
        data.serverUrl = this.Glb.getReqReferer(req);
        if('generarPdf' in data ) data.generarPdf = !(data.generarPdf === 'false');
        let response = await this.hcHelper.listarDispensadosSincronizar(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }
    
    async SincronizarFormulaDispensada(req:Request, res:Response)
    {
        let data:any = req.body;
        // let campos = [
        //     {op: 'evolucion_id', txt: 'evolucion_id'},
        // ];
        // let validacion = this.Glb.validarCampos(data, campos);
        // if(validacion) throw {msg: validacion};
        
        data.serverUrl = this.Glb.getReqReferer(req);
        let response = await this.hcHelper.SincronizarFormulaDispensada(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async eliminarTmpFormula(req:Request, res:Response)
    {
        let data:any = req.body;
        let campos = [
            {op: 'evolucion_id', txt: 'evolucion_id'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        
        data.serverUrl = this.Glb.getReqReferer(req);
        let response = await this.hcHelper.hcQuery.eliminarTmpFormula(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }

}