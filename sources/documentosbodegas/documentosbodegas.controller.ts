import { Request, Response, NextFunction } from 'express';
import  documentosBodegasHelpers  from './documentosBodegas.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

export default class documentosbodegasController {

    documentosBodegasHelpers: any;
    Error: any;
    Global: any;


    constructor() {
        this.documentosBodegasHelpers = new documentosBodegasHelpers();
        this.Error = new Error();
        this.Global = new Global();
    }

    async consultarDocumentosUsuario(req: Request, res: Response)
    {
        console.log("consultarDocumentosUsuario >> documentosbodegasController ");

        const newToken = res.getHeader("newToken");

        try {
            const lista_documentos_usuario = await this.documentosBodegasHelpers.consultarDocumentosUsuario();
            lista_documentos_usuario.newToken = newToken;
            console.log("lista_documentos_usuario >> documentosbodegasController ", lista_documentos_usuario);
            res.send(lista_documentos_usuario);
            return true;
        } catch (err) {
            const response = { error: true, payload: err, newToken: newToken };
            res.send(response);
            return false;
        }

        
    }
}
