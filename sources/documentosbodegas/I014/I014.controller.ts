import {Request, Response, NextFunction} from 'express';
import Global from '../../../global_helpers/global.helpers';
import I014Helper from './I014.helpers';

export default class I014Controller {

    Glb: Global;
    I014Helper: I014Helper;
    
    constructor() {
        this.Glb = new Global();
        this.I014Helper= new I014Helper();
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
        let response = await this.I014Helper.I014Query.listarClientes(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async listarRemisiones(req:Request, res:Response)
    {
        let data:any = req.query;
        let campos = [
            {op: 'tipo_documento', txt: 'tipo documento'},
            {op: 'documento', txt: 'documento'},
            {op: 'esTemporal', txt: 'es temporal'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.I014Helper.I014Query.listarRemisiones(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
    }
   
    async listarProductosRemision(req:Request, res:Response)
    {
        let data:any = req.query;
        let campos = [
            {op: 'prefijo', txt: 'prefijo'},
            {op: 'numero_doc', txt: 'numero_doc'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.I014Helper.I014Query.listarProductosRemision(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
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
        let response = await this.I014Helper.newDocTemporal(data);

        res.send(this.Glb.r({ error: false, payload: response }));

    }
   
    async consultarProductosDevueltos(req: Request, res: Response) 
    {
        let data: any = req.query;
        let campos = [
     
            {op: 'doc_tmp_id', txt: 'id del temporal'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.I014Helper.I014Query.consultarProductosDevueltos(data);

        res.send(this.Glb.r({ error: false, payload: response }));

    }
    
    async eliminarGetDocTemporal(req: Request, res: Response) 
    {
        let data: any = req.body;
        let campos = [
            {op: 'doc_tmp_id', txt: 'id del temporal'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.I014Helper.eliminarGetDocTemporal(data);

        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async crearDocumento(req: Request, res: Response) 
    {
        let data: any = req.body;
        let campos = [
            {op: 'doc_tmp_id', txt: 'id del temporal'},
            { op: 'tipo_id_tercero', txt: 'tipo identificacion del cliente' },
            { op: 'tercero_id', txt: 'identificacion del cliente' },
            {op: 'nombre_tercero', txt: 'nombre del tercero'},
            {op: 'prefijo_doc_cliente', txt: 'prefijo de documento'},
            {op: 'numero_doc_cliente', txt: 'numero de documento'},
            {op: 'valor_total', txt: 'valor total'},

        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.I014Helper.crearDocumento(data);

        res.send(this.Glb.r({ error: false, payload: response }));

    }
}

