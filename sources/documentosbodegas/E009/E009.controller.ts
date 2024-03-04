import {Request, Response} from 'express';
import Global from '../../../global_helpers/global.helpers';
import E009Helper from "./E009.helpers";


export default class E009Controller {
    Glb: Global;
    E009Helper: E009Helper;
    
    constructor() {
        this.Glb = new Global();
        this.E009Helper= new E009Helper();
        
    }
    
    async listarBodegas(req:Request, res:Response)
    {
        let data:any = req.query;
        let response = await this.E009Helper.E009Query.listarBodegas(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }
    
    async consultarDetalleDevolucion(req:Request, res:Response)
    {
        let data:any = req.query;
        let campos = [
            {op: 'doc_tmp_id', txt: 'Documento temporal id'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.E009Helper.E009Query.consultarDetalleDevolucion(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async listarBodegaId(req:Request, res:Response)
    {
        let data:any = req.query;
        let campos = [
            {op: 'bodega', txt: 'bodega'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.E009Helper.E009Query.listarBodegaId(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async newDocTemporal(req:Request, res:Response)
    {
        
        let data: any = req.body;
        console.log("data en newDocTemporal >>> ",data);
        
        let campos = [            
            {op: 'abreviatura', txt: 'abreviatura' },
            {op: 'bodegas_doc_id', txt: 'bodegas doc id' },
            {op: 'bodega_seleccionada', txt: 'bodega seleccionada' },
            {op: 'observacion', txt: 'observacion' },

        ]
        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        var response = await this.E009Helper.newDocTemporal(data);
        res.send(this.Glb.r({error: false, payload:response}));

    }

    async agregarItem(req:Request, res:Response)
    {
        
        let data: any = req.body;
        console.log("data en agregarItem >>> ",data);
        
        let campos = [            
            {op: 'doc_tmp_id', txt: 'Documento temporal id'},
            {op: 'codigo_producto', txt: 'codigo producto' },
            {op: 'cantidad', txt: 'cantidad' },
            {op: 'lote', txt: 'lote' },
            {op: 'fecha_vencimiento', txt: 'fecha vencimiento' },
            {op: 'total_costo', txt: 'total costo' },

        ]
        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        var response = await this.E009Helper.agregarItem(data);
        res.send(this.Glb.r({error: false, payload:response}));

    }

    async getTipoProducto(req:Request, res:Response)
    {
        let data: any = req.query;
        var response = await this.E009Helper.E009Query.getTipoProducto(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async crearDocumento(req:Request, res:Response)
    {
        
        let data: any = req.body;
        console.log("data en agregarItem >>> ",data);
        
        let campos = [
            {op: 'docTmpId', txt: 'Documento temporal id'},
            {op: 'bodega_seleccionada', txt: 'bodega seleccionada' },
            {op: 'productos', txt: 'lista de productos' },
        ]
        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        var response = await this.E009Helper.crearDocumento(data);
        res.send(this.Glb.r({error: false, payload:response}));

    }


}