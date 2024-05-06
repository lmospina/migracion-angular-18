import { Request, Response } from 'express';
import sDocHelper from "./sincronizacionDocumentos.helpers";
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';


export default class sincronizacionDocumentosController {

    sDocHelper: sDocHelper;
    Error: any;
    Glb: Global;
    
    constructor() {
        this.sDocHelper = new sDocHelper();
        this.Error = new Error();
        this.Glb = new Global();
    }

    async pruebas(req: Request, res: Response) {
        let data: any = req.body
        let campos = [
            // {op: 'totalDescuento', txt: 'Total Descuento'},
        ]
        // let validacion = this.Global.validarCampos(data, campos);
        // if(validacion) throw {msg: validacion};
        // let error = await this.facturacionProveedoresHelpers.ingresarFactura(data);
        console.log("purebas!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!");
        
        let response =true;
        res.send(this.Glb.r({error: false, payload:response}));
    }
    
    async sincronizarDocumentos(req: Request, res: Response) {
        let data: any = req.body
        let campos = [
            // {op: 'totalDescuento', txt: 'Total Descuento'},
        ]
        // let validacion = this.Global.validarCampos(data, campos);
        // if(validacion) throw {msg: validacion};
        let response = await this.sDocHelper.sincronizarDocumentos(data);
        
        res.send(this.Glb.r({error: false, payload:response}));
    }



}