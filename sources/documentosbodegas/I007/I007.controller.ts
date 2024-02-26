import {Request, Response, NextFunction} from 'express';
import Global from '../../../global_helpers/global.helpers';
import I007Helper from './I007.helpers';


export default class I007Controller {
    
    Glb: Global;
    I007Helper: I007Helper;
    
    constructor() {
        this.Glb = new Global();
        this.I007Helper= new I007Helper();
        
    }

    async listarTerceros(req:Request, res:Response)
    {
        let data:any = req.query;
        let campos = [
            {op: 'termino_busqueda', txt: 'termino busqueda'},
            {op: 'esTemporal', txt: 'es temporal'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.I007Helper.I007Query.listarTerceros(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }
    
    async listarPrestamos(req:Request, res:Response)
    {
        let data:any = req.query;        
        let response = await this.I007Helper.I007Query.listarPrestamos(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }
    
    async listarPrefijosIngresos(req:Request, res:Response)
    {
        let data:any = req.query;        
        let response = await this.I007Helper.I007Query.listarPrefijosIngresos(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }
   
    async validarIngresoProveedor(req:Request, res:Response)
    {
        let data:any = req.query;
        let campos = [
            {op: 'prefijo', txt: 'prefijo'},
            {op: 'numero_ingreso', txt: 'factura'},
            {op: 'tipo_id_tercero', txt: 'tipo de identifcacion del tercero'},
            {op: 'tercero_id', txt: 'identificacion del tercero'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.I007Helper.validarIngresoProveedor(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async crearDocumento(req:Request, res:Response)
    {

        let data: any = req.body;
        console.log("data en crearDocumento >>> ",data);
        
        let campos = [
            {op: 'docTmpId', txt: 'Documento temporal id' },
            {op: 'tipo_id_tercero', txt: 'tipo de identifcacion del tercero'},
            {op: 'tercero_id', txt: 'identificacion del tercero'},
            // {op: 'esBonificado', txt: 'bonificado'},
            {op: 'prestamo_id', txt: 'identificacion del tercero'},
            // { op: 'ordenPedidoId', txt: 'Orden pedido id' },
            // { op: 'bodegas_pedidos', txt: 'bodegas pedidos' },
        ]
        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        var response = await this.I007Helper.crearDocumento(data);
        res.send(this.Glb.r({error: false, payload:response}));

    }
    
    async agregarItem(req:Request, res:Response)
    {
        
        let data: any = req.body;
        console.log("data en agregarItem >>> ",data);
        
        let campos = [
            {op: 'doc_tmp_id', txt: 'Documento temporal id' },
        ]
        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        var response = await this.I007Helper.agregarItem(data);
        res.send(this.Glb.r({error: false, payload:response}));

    }
   
    async newDocTemporal(req:Request, res:Response)
    {
        
        let data: any = req.body;
        console.log("data en newDocTemporal >>> ",data);
        
        let campos = [
            {op: 'tipo_id_tercero', txt: 'tipo id tercero' },
            {op: 'tercero_id', txt: 'tercero id' },
            {op: 'observacion', txt: 'observacion' },
            {op: 'prestamo', txt: 'prestamo' },
            {op: 'bodegas_doc_id', txt: 'bodegas doc id' },

        ]
        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        var response = await this.I007Helper.newDocTemporal(data);
        res.send(this.Glb.r({error: false, payload:response}));

    }

}