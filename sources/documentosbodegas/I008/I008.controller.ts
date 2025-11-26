import { Request, Response, NextFunction } from 'express';
import Global from '../../../global_helpers/global.helpers';
import I008Helper from './I008.helpers';
import Error from '../../../global_helpers/error/error.helpers';

export default class I008Controller {

    Glb: Global
    I008Helper: I008Helper
    Error: Error;

    constructor() {
        this.I008Helper = new I008Helper();
        this.Error = new Error();
        this.Glb = new Global();
    }

    async listarTraslados(req: Request, res: Response) {
        let data: any = req.query

        let response = await this.I008Helper.I008Query.listarTraslados(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async listarProductosTraslados(req: Request, res: Response) {
        let data: any = req.query
        this.Glb.validacionCampos(data, [
            { op: 'numero', txt: 'Numero del traslado' },
            { op: 'prefijo', txt: 'Prefijo del traslado' },
        ])

        let response = await this.I008Helper.I008Query.listarProductosTraslados(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async listarProductosValidados(req: Request, res: Response) {
        let data: any = req.query
        this.Glb.validacionCampos(data, [
            { op: 'numero_doc', txt: 'Numero del documento' },
        ])

        let response = await this.I008Helper.I008Query.listarProductosValidados(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async nuevoDocTemporal(req: Request, res: Response) {
        let data: any = req.body
        this.Glb.validacionCampos(data, [
            { op: 'observacion', txt: 'Observacion' },
        ])

        let response = await this.I008Helper.nuevoDocTemporal(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async agregarItem(req: Request, res: Response) {
        let data: any = req.body
        this.Glb.validacionCampos(data, [
            {op: 'codProducto', txt: 'codigo producto'},
            {op: 'docTmpId', txt: 'Documento temporal id' },
            {op: 'fechaVencimiento', txt: 'fecha vencimiento'},
            {op: 'lote', txt: 'lote'},
            {op: 'item_id', txt: 'id del item'},
            { op: 'total_costo', txt: 'numero total costo' },
            { op: 'cantidad', txt: 'cantidad' },
            { op: 'cantidad_enviada', txt: 'cantidad enviada' }
        ])

        let response = await this.I008Helper.agregarItem(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async eliminarItem(req: Request, res: Response) {
        let data: any = req.body
        this.Glb.validacionCampos(data, [
            {op: 'item_id', txt: 'id del item'}
        ])

        let response = await this.I008Helper.eliminarItem(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async crearDocumento(req: Request, res: Response) {
        let data: any = req.body
        this.Glb.validacionCampos(data, [
            {op: 'docTmpId', txt: 'Documento temporal id' },
        ])
        data.serverUrl = this.Glb.getReqReferer(req);
        let response = await this.I008Helper.crearDocumento(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async eliminarDocTmp(req: Request, res: Response) {
        let data: any = req.body
        this.Glb.validacionCampos(data, [
            {op: 'docTmpId', txt: 'Documento temporal id' },
        ])
        let response = await this.I008Helper.eliminarDocTmp(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async consultarTrasladoPorDocumento(req: Request, res: Response) {
        let data: any = req.query
        this.Glb.validacionCampos(data, [
            { op: 'doc_tmp_id', txt: 'Id del documento temporal' },
        ])

        let response = await this.I008Helper.consultarTrasladoPorDocumento(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }


    // async listarProductosRecepcionMercancia(req:Request, res:Response){
    //     let data: any = req.query
    //     let campos = [
    //         {op: 'recepcion_id', txt: 'Recepcion ID'},
    //         {op: 'numero_orden', txt: 'Numero Orden de Compra'},
    //     ]
    //     let validacion = this.Global.validarCampos(data, campos)
    //     if(validacion) throw {msg: validacion}
    //     let response = await this.OrdenesComprasQuery.listarProductosRecepcionMercancia(data)
    //     res.send(this.Global.r({ error: false, payload: response }));
    // }

    // async modificarProductosRecepcionMercancia(req:Request, res:Response){
    //     let data: any = req.body
    //     let campos = [
    //         {op: 'recepcion_mercancia', txt: 'Recepcion ID'},
    //         {op: 'producto_mercancia', txt: 'Producto'},
    //     ]
    //     let validacion = this.Global.validarCampos(data, campos)
    //     if(validacion) throw {msg: validacion}
    //     let response = await this.OrdenesComprasHelper.modificarProductosRecepcionMercancia(data)
    //     res.send(this.Global.r({ error: false, payload: response }));
    // }

}
