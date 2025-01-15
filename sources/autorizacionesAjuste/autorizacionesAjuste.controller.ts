import { Request, Response, NextFunction } from 'express';
import AutorizacionesAjusteHlp from '../autorizacionesAjuste/autorizacionesAjuste.helpers';

export default class AutorizacionesAjusteController {
    apHlp: AutorizacionesAjusteHlp;

    constructor() {
        this.apHlp = new AutorizacionesAjusteHlp();
    }


    /**
        * +Descripcion: Obtiene toda información del tempotal clientes incluido el detalle
        * @returns {response {error: bool, payload: any[]}}
    */


    async obtenerDocumentosPorAutorizar(req:Request, res:Response){
        let data:any = req.query;
        console.log('data :::::::::::', data);
        let validacion = this.apHlp.query.Glb.validarCampos(data, [{op: 'empresaId', txt: 'empresa'}, {op: 'centroUtilidadId', txt: 'centro utilidad'}, {op: 'bodegaId', txt: 'bodega'}]);
        if(validacion) throw {msg: validacion};

        let payload =await this.apHlp.query.obtenerDocumentosPorAutorizar(data)

        res.send(this.apHlp.query.Glb.r({payload}));
    }

    async obtenerPermisoAutorizacionAjuste(req:Request, res:Response){
        let data:any = req.query;
        console.log('data :::::::::::', data);
        let validacion = this.apHlp.query.Glb.validarCampos(data, [{op: 'empresaId', txt: 'empresa'}, {op: 'centroUtilidadId', txt: 'centro utilidad'}]);
        if(validacion) throw {msg: validacion};

        let payload =await this.apHlp.query.obtenerPermisoAutorizacionAjuste(data)

        res.send(this.apHlp.query.Glb.r({payload}));
    }

    async autorizarDocumento(req:Request, res:Response){
        let data:any = req.body;
        console.log('data :::::::::::::::::::::::::::::::::::::::::::::::::::', data);
        let validacion = this.apHlp.query.Glb.validarCampos(data, [{op: 'doc_tmp_id', txt: 'docTmpId'}]);
        if(validacion) throw {msg: validacion};

        let payload =await this.apHlp.query.autorizarDocumento(data)

        res.send(this.apHlp.query.Glb.r({payload}));
    }

    async consultarItemsDocumento(req:Request, res:Response){
        let data:any = req.query;
        console.log('data :::::::::::', data);
        let validacion = this.apHlp.query.Glb.validarCampos(data, [{op: 'empresaId', txt: 'empresa'}]);
        if(validacion) throw {msg: validacion};

        let payload =await this.apHlp.query.consultarItemsDocumento(data)

        res.send(this.apHlp.query.Glb.r({payload}));
    }


}
