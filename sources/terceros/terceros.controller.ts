import {Request, Response, NextFunction} from 'express';
import TercerosHelper from './terceros.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

export default class TercerosController {
    tsHlp: TercerosHelper;
    Error: Error;
    Glb: Global;

    constructor () {
        this.tsHlp = new TercerosHelper();
        this.Error = new Error();
        this.Glb = new Global();
    }

    async listaClientes(req:Request, res:Response){
        let data:any = req.query;
        console.log('listaClientes :::::::::::::::::::::::::', data);

        let validacion = this.Glb.validarCampos(data, [{op: 'empresaId', txt: 'empresa'},]);
        if(validacion) throw {error: true, msg: validacion};
        if(data.empresa) data.empresaId = data.empresa;
        let payload = await this.tsHlp.tsQry.listaClientes(data.empresaId, data.terminoBusqueda);
        res.send(this.Glb.r({payload}));
    }

    async listaVendedores(req:Request, res:Response){
        let  payload = await this.tsHlp.tsQry.listarVendedores();
        res.send(this.Glb.r({payload}));
    }



    async listarLaboratorios(req:Request, res:Response){
        let  payload = await this.tsHlp.tsQry.listarLaboratorios();
        res.send(this.Glb.r({payload}));
    }


    async listarTiposTerceros(req:Request, res:Response){
        let  payload = await this.tsHlp.tsQry.listarTiposTerceros();
        res.send(this.Glb.r({payload}));
    }



    async listarOperariosBodega(req:Request, res:Response){
        let data:any = req.query;
        let validacion = this.Glb.validarCampos(data, [{op: 'estadoRegistro', txt: 'estado registro'},]);
        if(validacion) throw {error: true, msg: validacion};
        let payload = await this.tsHlp.tsQry.listarOperariosBodega(data.estadoRegistro, data.terminoBusqueda);
        res.send(this.Glb.r({error:false, payload}));
    }
}
