import {Request, Response, NextFunction} from 'express';
import E008Helper from './E008.helpers';
import Error from '../../../global_helpers/error/error.helpers';
import Global from '../../../global_helpers/global.helpers';

export default class E008Controller {
    E008Helper: any;
    Err: any;
    Glb: any;

    constructor () {
        this.E008Helper = new E008Helper();
        this.Err = new Error();
        this.Glb = new Global();
    }


    /**
        * +Descripcion: Actualizar estado del pedidos
        * @returns {response {error: bool, payload: any[]}}
    */
     async imprimirDocumentoDespacho(req:Request, res:Response){
        let data:any = req.query;
        let campos = [{op: 'empresaId', txt: 'empresa'}, {op: 'estado', txt: 'estado'}, {op: 'numeroPedido', txt: 'numero pedido'}, {op: 'usuarioId', txt: 'usuario'}];
        console.log('actualizarEstadoPedidoValidacion ==========>', data);
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.pfHelper.actualizarEstadoPedido(data.empresaId, data.numeroPedido, data.estado, data.usuarioId, data.validacion);
        res.send(this.Glb.r(response));
    }
}
