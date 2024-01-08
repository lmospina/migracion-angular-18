import {Request, Response, NextFunction} from 'express';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import HcHelper from './dispensacionHC.helpers';


export default class dispensacionHCController {

    Error: any;
    Glb: Global;
    chHelper: HcHelper;
    

    constructor() {
        this.Error = new Error();
        this.Glb = new Global();
        this.chHelper = new HcHelper();

    }

    async listarTipoDocumento(req:Request, res:Response){

        let data:any = req.query;
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.chHelper.hcQuery.listarTipoDocumento(data);
        res.send(this.Glb.r({error: false, payload:response}));

        
    }
   
    async esUsuarioFarmaciaApoyo(req:Request, res:Response){

        let data:any = req.query;
        let campos = [
            {op: 'usuarioId', txt: 'usuario'},
        ];
        
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.chHelper.hcQuery.esUsuarioFarmaciaApoyo(data);
        console.log("\n\n\n\n\n\n\nEncontramoes el problema?>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> ", response, "<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<\n\n\n\n\n\n\n" );
        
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
        let response = await this.chHelper.esFormulaFarmaciaApoyo(data);
        res.send(this.Glb.r({error: false, payload:response}));
        
    }

    async listarFormulas(req:Request, res:Response){

        let data:any = req.query;
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'tipoBusqueda', txt: 'tipo de busqueda'},
            {op: 'filtroBusqueda', txt: 'valor buscado'},
            {op: 'usuarioId', txt: 'usuario'},
        ];
        
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.chHelper.listarFormulas(data);
        res.send(this.Glb.r({error: false, payload:response}));

        // console.log("data >>>>>>> ", data);
        
        // res.send(this.Glb.r({error: false, payload:'prueba'}));        
    }


    async listarMedicamentosFormulados(req:Request, res:Response){
        let data:any = req.query;
        let campos = [
            {op: 'evolucion_id', txt: 'evolucion'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.chHelper.hcQuery.listarMedicamentosFormulados(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }
    
    async consultarProductoTemporal(req:Request, res:Response){
        let data:any = req.query;
        let campos = [
            {op: 'evolucion_id', txt: 'evolucion'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.chHelper.hcQuery.consultarProductoTemporal(data,1);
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

        let response = await this.chHelper.eliminarTemporalFormula(data);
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

        let response = await this.chHelper.hcQuery.cantidadProductoTemporal(data);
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

        let response = await this.chHelper.existenciasBodegas(data);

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
        let response = await this.chHelper.hcQuery.autorizarDispensacionMedicamento(parametros);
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
        let response = await this.chHelper.hcQuery.listarMedicamentosPendientesPorDispensar(parametros);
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


        let response = await this.chHelper.temporalLotes(data);
        res.send(this.Glb.r({error: false, payload: {response: response, msg:'Se almacena el temporal satisfactoriamente'}}));
    }
   
    async listarTipoFormula(req:Request, res:Response){
        let data:any = req.query;

        let response = await this.chHelper.hcQuery.listarTipoFormula(data);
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
        

        let response = await this.chHelper.guardarTodoPendiente(data);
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

        console.log("dispensacionNormal - data XD>>>XD>>>XD>>>XD>>>XD>>>XD>>>XD>>>XD>>> ", data);
        

        let response = await this.chHelper.dispensacionNormal(data);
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

        console.log("dispensacionPendientes - data XD>>>XD>>>XD>>>XD>>>XD>>>XD>>>XD>>>XD>>> ", data);
        

        let response = await this.chHelper.dispensacionPendientes(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }
    

}