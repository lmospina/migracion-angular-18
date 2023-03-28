import {Request, Response, NextFunction} from 'express';
import CPHelpers from './codificacionProductos.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

export default class CodificacionProductosController {
    CPHelpers: any;
    Error: any;
    Global: any;

    constructor () {
        this.CPHelpers = new CPHelpers();
        this.Error = new Error();
        this.Global = new Global();
    }
    
    ejemplo(req:Request, res:Response){
        res.send({message:"funciona ************"});
    }

    // async listarFacturas(req:Request, res:Response){
    //     const newToken = res.getHeader("newToken");
    //     console.log("listarFacturas  ", req.query);
    //     var data = req.query;
    //     try{
    //         const registroRecepcion = await this.CodificacionProductosHelper.listarFacturas(data);
    //         registroRecepcion.newToken = newToken;
    //         res.send(registroRecepcion);
    //         return true;
    //     }catch(err){
    //         const response = { error: true, payload:err, newToken: newToken};
    //         res.send(response);
    //         return false;
    //     }
    // }

    /**
        * +Descripcion: permite listar las existencias de los prodcutos
        * @returns {response {error: bool, payload: any[]}}
    */
     async listaProductosCreadosBuscados(req:Request, res:Response){
        let response = await this.CPHelpers.listaProductosCreadosBuscados(req.query);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

}