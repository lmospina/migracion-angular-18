import {Request, Response} from 'express';
import Global from '../../../global_helpers/global.helpers';
import E003Helper from "./E003.helpers";


export default class E003Controller {
    Glb: Global;
    E003Helper: E003Helper;

    constructor() {
        this.Glb = new Global();
        this.E003Helper= new E003Helper();

    }

    async newDocTemporal(req:Request, res:Response)
    {
        let data: any = req.body;
        console.log("data en newDocTemporal >>> ",data);

        let campos = [
            {op: 'controlInterno', txt: 'control interno' },
            {op: 'fechaSelectivo', txt: 'fecha selectivo' },
            {op: 'bodegas_doc_id', txt: 'bodegas doc id' },
            {op: 'coordinadorAuxiliar', txt: 'coordinador auxiliar' },
        ]
        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        var response = await this.E003Helper.newDocTemporal(data);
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
            {op: 'justificacion', txt: 'justificacion'},
            {op: 'bodegas_doc_id', txt: 'bodegas doc id'}
        ]
        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        var response = await this.E003Helper.agregarItem(data);
        res.send(this.Glb.r({error: false, payload:response}));

    }

    async verificarAutorizacion(req:Request, res:Response)
    {

        let data: any = req.query;
        console.log("data en agregarItem >>> ",data);

        let campos = [
            {op: 'doc_tmp_id', txt: 'Documento temporal id'},
        ]

        var response = await this.E003Helper.verificarAutorizacion(data);
        res.send(this.Glb.r({error: false, payload:response}));

    }

    async eliminarAutorizacionCI(req:Request, res:Response)
    {
        let data: any = req.params.id;

        let campos = [
            {op: 'doc_tmp_id', txt: 'Documento temporal id'},
        ]
        console.log("CONTROLLER --> ", req)
        var response = await this.E003Helper.eliminarAutorizacionCI(data);
        res.send(this.Glb.r({error: false, payload:response}));

    }

    // async getTipoProducto(req:Request, res:Response)
    // {
    //     let data: any = req.query;
    //     var response = await this.E003Helper.E003Query.getTipoProducto(data);
    //     res.send(this.Glb.r({error: false, payload:response}));
    // }

    // async crearDocumento(req:Request, res:Response)
    // {

    //     let data: any = req.body;
    //     console.log("data en agregarItem >>> ",data);

    //     let campos = [
    //         {op: 'docTmpId', txt: 'Documento temporal id'},
    //         {op: 'bodega_seleccionada', txt: 'bodega seleccionada' },
    //         {op: 'productos', txt: 'lista de productos' },
    //     ]
    //     let validacion = this.Glb.validarCampos(data, campos);
    //     if (validacion) throw { msg: validacion };
    //     var response = await this.E003Helper.crearDocumento(data);
    //     res.send(this.Glb.r({error: false, payload:response}));

    // }


}
