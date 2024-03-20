import {Request, Response} from 'express';
import Global from '../../../global_helpers/global.helpers';
import ABC1Helper from "./ABC1.helpers";


export default class ABC1Controller {
    Glb: Global;
    ABC1Helper: ABC1Helper;
    
    constructor() {
        this.Glb = new Global();
        this.ABC1Helper= new ABC1Helper();  
    }

    
    async listarAgrupar(req:Request, res:Response)
    {
        let data:any = req.query;
        let campos = [
            {op: 'fechaInicial', txt: 'fecha Inicial'},
            {op: 'fechaFinal', txt: 'fecha Final'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.ABC1Helper.listarAgrupar(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }
  
    async generarReporteFactura(req:Request, res:Response)
    {
        let data:any = req.query;        
        let campos = [
            {op: 'titulo', txt: 'titulo'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.ABC1Helper.generarReporteFactura(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }
    
    async bajaCosto(req:Request, res:Response)
    {
        let data:any = req.body;
        console.log("data en bajaCosto >>>> ", data);
        
        let campos = [
            {op: 'producto_id', txt: 'producto'},
            {op: 'tipo_doc_general_id', txt: 'tipo docucmento'},
            {op: 'nuevo_precio', txt: 'nuevo precio'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.ABC1Helper.bajaCosto(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }
}