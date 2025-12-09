import {Request, Response, NextFunction} from 'express';
import Global from '../../../global_helpers/global.helpers';
import I015Helper from './I015.helpers';

export default class I015Controller {

    Glb: Global;
    I015Helper: I015Helper;
    
    constructor() {
        this.Glb = new Global();
        this.I015Helper= new I015Helper();
    }

    async listarBodegas(req:Request, res:Response)
    {
        let data:any = req.query;

        // console.log("data en listarBodegas >>>>>>>>>>> ", data);
        
        let campos = [
            // {op: 'termino_busqueda', txt: 'termino busqueda'},
            // {op: 'esTemporal', txt: 'es temporal'},
        ];
        // let validacion = this.Glb.validarCampos(data, campos);
        // if(validacion) throw {msg: validacion};
        let response = await this.I015Helper.I015Query.listarBodegas(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
    }
    
    async listarTraslados(req:Request, res:Response)
    {
        let data:any = req.query;

        // // console.log("data en listarBodegas >>>>>>>>>>> ", data);
        
        let campos = [
            {op: 'empresa_id', txt: 'empresa origen'},
            {op: 'centro_utilidad', txt: 'centro utilidad origen'},
            {op: 'bodega', txt: 'bodega origen'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.I015Helper.I015Query.listarTraslados(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
    }
    
    async listarProductosTraslados(req:Request, res:Response)
    {
        let data:any = req.query;
        
        let campos = [
            {op: 'numero', txt: 'numero'},
            {op: 'prefijo', txt: 'prefijo'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.I015Helper.I015Query.listarProductosTraslados(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
    }
 
    async listarProductosValidados(req:Request, res:Response)
    {
        let data:any = req.query;
        
        let campos = [
            {op: 'doc_tmp_id', txt: 'id documento temporal'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.I015Helper.I015Query.listarProductosValidados(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
    }
    
    async guardarNewDocTmp(req:Request, res:Response)
    {
        let data:any = req.body;

        // console.log("data en guardarNewDocTmp >>>>>>>>>>> ", data);
        
        let campos = [
            {op: 'bodega_doc_id', txt: 'bodega_doc_id'},
            {op: 'observacion', txt: 'observacion'},
            {op: 'numero_documento', txt: 'numero documento'},
            {op: 'prefijo_documento', txt: 'prefijo documento'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.I015Helper.guardarNewDocTmp(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
    }
    
    async guardarProductoTmp(req:Request, res:Response)
    {
        let data:any = req.body;

        // console.log("data en guardarProductoTmp >>>>>>>>>>> ", data);
        
        let campos = [
            {op: 'codigo_producto', txt: 'codigo producto'},
            {op: 'cantidad', txt: 'cantidad'},
            {op: 'cantidad_enviada', txt: 'cantidad enviada'},
            {op: 'lote', txt: 'lote'},
            {op: 'total_costo', txt: 'total costo'},
            {op: 'fechaVencimiento', txt: 'fecha Vencimiento'},
            {op: 'item_id', txt: 'id item'},
            {op: 'doc_tmp_id', txt: 'id documento'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.I015Helper.guardarProductoTmp(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async eliminarItem(req:Request, res:Response)
    {
        let data:any = req.body;
        // console.log("data en guardarProductoTmp >>>>>>>>>>> ", data);

        let campos = [
            {op: 'doc_tmp_id', txt: 'id documento temporal'},
            {op: 'item_id', txt: 'id item'},
            {op: 'item_id_compras', txt: 'item_id_compras'},
            {op: 'cantidad_enviada', txt: 'cantidad'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.I015Helper.eliminarItem(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
    }
    
    async eliminarGetDocTemporal(req:Request, res:Response)
    {
        let data:any = req.body;
        // console.log("data en guardarProductoTmp >>>>>>>>>>> ", data);

        let campos = [
            {op: 'doc_tmp_id', txt: 'id documento temporal'},
            {op: 'numero_documento', txt: 'numero documento'},
            {op: 'prefijo_documento', txt: 'prefijo documento'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.I015Helper.eliminarGetDocTemporal(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
    }
    
    async crearDocumento(req:Request, res:Response)
    {
        let data:any = req.body;
        // console.log("data en crearDocumento >>>>>>>>>>> ", data);

        let campos = [
            {op: 'doc_tmp_id', txt: 'id documento temporal'},
            {op: 'bodega_origen', txt: 'bodega origen'},
            {op: 'numero_documento', txt: 'numero documento'},
            {op: 'prefijo_documento', txt: 'prefijo documento'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.I015Helper.crearDocumento(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
    }
    

    }

