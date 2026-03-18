import {Request, Response, NextFunction} from 'express';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import firmaPacienteHelper from './firmaPaciente.helpers';


export default class firmaPacienteController {

    Error: any;
    Glb: Global;
    firmaPacienteHelper: firmaPacienteHelper;
    

    constructor() {
        this.Error = new Error();
        this.Glb = new Global();
        this.firmaPacienteHelper = new firmaPacienteHelper();

    }


    async buscarFormula(req:Request, res:Response){

        let data:any = req.query;
        let campos = [
            {op: 'tipoBusqueda', txt: 'tipo formula'},
            {op: 'filtroBusqueda', txt: 'valor de Busqueda'},
            
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.firmaPacienteHelper.buscarFormula(data);
        res.send(this.Glb.r({error: false, payload:response}));

        
    }
    
    async verNovedadesEntrega(req:Request, res:Response){

        let data:any = req.body;
        let campos = [
            {op: 'formula_id', txt: 'numero de formula'},
            {op: 'productos', txt: 'detalle de la formula'},
            
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.firmaPacienteHelper.fpQuery.verNovedadesEntrega(data);
        res.send(this.Glb.r({error: false, payload:response}));

        
    }
    
    async traerMunicipioFarmacia(req:Request, res:Response){

        let data:any = req.query;
        // console.log("req en traerMunicipioFarmacia >>>>>>>>>>>>>>>>>>>>>>>> ",req);
        
        let response = await this.firmaPacienteHelper.fpQuery.traerMunicipioFarmacia(data);
        res.send(this.Glb.r({error: false, payload:response}));

        
    }
  
    async ingresarNovedadEntrega(req:Request, res:Response){

        let data:any = req.body;
        // console.log("req en ingresarNovedadEntrega >>>>>>>>>>>>>>>>>>>>>>>> ",req);
        
        let campos = [
            {op: 'formula_id', txt: '# de formula'},
            {op: 'nombre', txt: 'nombre paciente'},
            {op: 'telefono', txt: 'telefono'},
            // {op: 'evolucion_id', txt: 'evolucion'},
            {op: 'novedad_entrega', txt: 'novedad entrega'},
            // {op: 'entrega_exitosa', txt: 'entrega exitosa'},
            {op: 'codigo_medicamento', txt: 'codigo medicamento'},
            {op: 'evidencia_novedad', txt: 'evidencia novedad'},
            
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.firmaPacienteHelper.ingresarNovedadEntrega(data);
        res.send(this.Glb.r({error: false, payload:response}));

        
    }
    
    async guardarFirma(req:Request, res:Response){

        let data:any = req.body;
        // console.log("req en guardarFirma >>>>>>>>>>>>>>>>>>>>>>>> ",data);
        
        let campos = [
            {op: 'nombre_paciente', txt: 'nombre del paciente'},
            // {op: 'tipo_formula_hc', txt: 'tipo de formula'},
            // {op: 'evolucion_id', txt: 'evolucion'},
            {op: 'numero_formula', txt: 'numero de formula'},
            // {op: 'numero_telefono', txt: 'numero de telefono'},
            {op: 'tipo_id_paciente', txt: 'tipo de identificacion'},
            {op: 'paciente_id', txt: '# de identificacion'},
            {op: 'firma', txt: 'firma'},
            // {op: 'necesita_autorizacion', txt: 'validanecesita autorizacion'},
            
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        data.serverUrl = this.Glb.getReqReferer(req);

        let response = await this.firmaPacienteHelper.guardarFirma(data);
        res.send(this.Glb.r({error: false, payload:response}));
        
    }

}