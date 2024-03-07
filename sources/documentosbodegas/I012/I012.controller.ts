import {Request, Response, NextFunction} from 'express';
import Global from '../../../global_helpers/global.helpers';
import I012Helper from './I012.helpers';


export default class I012Controller {

    Glb: Global;
    I012Helper: I012Helper;
    
    constructor() {
        this.Glb = new Global();
        this.I012Helper= new I012Helper();
    }

    async listarClientes(req:Request, res:Response)
    {
        let data:any = req.query;
        let campos = [
            {op: 'termino_busqueda', txt: 'termino busqueda'},
            {op: 'esTemporal', txt: 'es temporal'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.I012Helper.I012Query.listarClientes(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
    }
   
    async listarFacturas(req:Request, res:Response)
    {
        let data:any = req.query;
        let campos = [
            {op: 'tipo_documento', txt: 'tipo documento'},
            {op: 'documento', txt: 'documento'},
            {op: 'esTemporal', txt: 'es temporal'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.I012Helper.I012Query.listarFacturas(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
    }
    
    async listarProductosFacturas(req:Request, res:Response)
    {
        
        let data:any = req.query;
        let campos = [
            {op: 'prefijo', txt: 'prefijo'},
            {op: 'numero_doc', txt: 'numero documento'},
            // {op: 'esTemporal', txt: 'es temporal'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.I012Helper.I012Query.listarProductosFacturas(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
    }
  
    async consultarProductosDevueltos(req:Request, res:Response)
    {
        
        let data:any = req.query;
        let campos = [
            {op: 'numero_doc', txt: 'numero documento'},
            // {op: 'esTemporal', txt: 'es temporal'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.I012Helper.I012Query.consultarProductosDevueltos(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
    }
  
    async eliminarItem(req:Request, res:Response)
    {
        
        let data:any = req.body;
        let campos = [
            {op: 'item_id', txt: 'id del item'},
            {op: 'item_id_compras', txt: 'id del item compras'},
            {op: 'cantidad', txt: 'cantidad'},
            {op: 'codigo_producto', txt: 'codigo producto'},
            {op: 'fechaVencimiento', txt: 'fecha vencimiento'},
            {op: 'lote', txt: 'lote'},
            {op: 'prefijo', txt: 'prefijo'},
            {op: 'numero_doc', txt: 'numero documento'},
            // {op: 'tipoDocumento', txt: 'tipo dcumento'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.I012Helper.eliminarItem(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
    }
  
    async parametrosRetencion(req:Request, res:Response)
    {
        
        let data:any = req.query;
        let campos = [
            {op: 'anio', txt: 'año'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.I012Helper.I012Query.parametrosRetencion(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async crearDocumento(req:Request, res:Response)
    {
        
        let data:any = req.body;
        let campos = [
            // {op: 'prefijoDocumento', txt: 'prefijo del documento' },
            // {op: 'numeracionDocumento', txt: 'numeracion del documento' },
            {op: 'tipo_id_tercero', txt: 'tipo identificacion del cliente' },
            {op: 'tercero_id', txt: 'identificacion del cliente' },
            {op: 'prefijo_doc_cliente', txt: 'prefijo de documento del cliente' },
            {op: 'numero_doc_cliente', txt: 'numero de documento del cliente' },
            {op: 'doc_tmp_id', txt: 'Documento temporal id' },
            {op: 'valorTotalFactura', txt: 'valor de la factura ' },

        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.I012Helper.crearDocumento(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async agregarItem(req: Request, res: Response) {

        let data: any = req.body;        
        let campos = [
            {op: 'codigo_producto', txt: 'codigo producto'},
            {op: 'doc_tmp_id', txt: 'Documento temporal id' },
            {op: 'fechaVencimiento', txt: 'fecha vencimiento'},
            {op: 'lote', txt: 'lote'},
            {op: 'item_id', txt: 'id del item'},
            { op: 'totalCosto', txt: 'numero total costo' },
            { op: 'valorU', txt: 'valor unitario' },
            { op: 'totalCostoPedido', txt: 'total costo del opedido' },
            { op: 'prefijo', txt: 'prefijo' },
            { op: 'numero_doc', txt: 'numero documento ' },

        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.I012Helper.agregarItem(data);

        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async newDocTemporal(req: Request, res: Response) 
    {
        let data: any = req.body;
        let campos = [
            { op: 'bodegas_doc_id', txt: 'documento bodega' },
            { op: 'observacion', txt: 'observacion' },
            { op: 'abreviatura', txt: 'abreviatura' },
            { op: 'tipo_id_tercero', txt: 'tipo identificacion del cliente' },
            { op: 'tercero_id', txt: 'identificacion del cliente' },
            { op: 'prefijo_factura', txt: 'prefijo factura' },
            { op: 'numero_factura', txt: 'numero factura' },

        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.I012Helper.newDocTemporal(data);

        res.send(this.Glb.r({ error: false, payload: response }));

    }
    
    async eliminarGetDocTemporal(req: Request, res: Response) 
    {
        let data: any = req.body;
        let campos = [
            {op: 'doc_tmp_id', txt: 'Documento temporal id' },
            { op: 'prefijo', txt: 'prefijo' },
            { op: 'numero_doc', txt: 'numero documento ' },
            { op: 'listado', txt: 'lista de productos ' },
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.I012Helper.eliminarGetDocTemporal(data);

        res.send(this.Glb.r({ error: false, payload: response }));

    }
    
}