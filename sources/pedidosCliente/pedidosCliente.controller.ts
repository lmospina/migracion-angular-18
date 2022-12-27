import {Request, Response, NextFunction} from 'express';
import PedidosClienteHelper from './pedidosCliente.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import { glob } from '../../global_helpers/glob';

export default class PedidosClienteController {
    PedidosClienteHelper: any;
    Error: any;
    Global: any;

    constructor () {
        this.PedidosClienteHelper = new PedidosClienteHelper();
        this.Error = new Error();
        this.Global = new Global();
    }

    async listarCotizaciones(req:Request, res:Response){
        let data:any = req.query;
        console.log(data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'fechaInicial', txt: 'fecha inicial'},
            {op: 'fechaFinal', txt: 'fecha final'},
            {op: 'tipoBusqueda', txt: 'tipo busqueda'},
            {op: 'bodegaId', txt: 'bodega'},
        ];
        let validacion = this.Global.validarCampos(data, campos);
        if(validacion){
            res.status(402).send({error:true, payload: {msg: validacion}});
            return;
        }
        console.log('PASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSO');


        res.send(this.Global.r({}));
        return true;
    }



}
