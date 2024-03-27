import {Request, Response, NextFunction} from 'express';
import Global from '../../../global_helpers/global.helpers';
import E017Helper from './E017.helpers';

export default class E017Controller {
    
    Glb: Global;
    E017Helper: E017Helper;

    constructor() {
        this.Glb = new Global();
        this.E017Helper = new E017Helper();

    }


    async listarBodegas(req:Request, res:Response)
    {
        
        let data:any = req.query;
        let campos = [
            {op: 'esTemporal', txt: 'es temporal'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.E017Helper.E017Query.listarBodegas(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
    }
 
    async consultarProductosTraslados(req:Request, res:Response)
    {
        
        let data:any = req.query;
        let campos = [
            {op: 'doc_tmp_id', txt: 'id del temporal'},

        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.E017Helper.E017Query.consultarProductosTraslados(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
    }
    
    async agregarItem(req:Request, res:Response)
    {
        
        let data:any = req.body;
        let campos = [
            {op: 'doc_tmp_id', txt: 'doc tmp id'},
            {op: 'cantidad', txt: 'cantidad'},
            {op: 'total_costo', txt: 'total costo'},
            {op: 'fecha_vencimiento', txt: 'fecha vencimiento'},
            {op: 'lote', txt: 'lote'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.E017Helper.agregarItem(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
    }
    
    async newDocTemporal(req:Request, res:Response)
    {
        
        let data:any = req.body;
        let campos = [
            {op: 'observacion', txt: 'observacion'},
            {op: 'bodegas_doc_id', txt: 'id del documento de bodega'},
            {op: 'bodega_seleccionada', txt: 'bodega destino'},
            
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.E017Helper.newDocTemporal(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
    }
   
    async crearDocumento(req:Request, res:Response)
    {
        
        let data:any = req.body;
        let campos = [
            {op: 'docTmpId', txt: 'doc tmp id'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.E017Helper.crearDocumento(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
    }


}