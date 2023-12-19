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

    async listaClientes(data:any){
        let validacion = this.Glb.validarCampos(data, [{op: 'empresaId', txt: 'empresa'},]);
        if(validacion) throw {error: true, msg: validacion};
        let  clientes = this.tsHlp.listaClientes(data.empresaId, data.terminoBusqueda);
        return clientes;
    }

    async listaVendedores(){
        let  clientes = await this.tsHlp.listarVendedores();
        return clientes;
    }

    async obtenerClientePorId(tipo_id_tercero:string, tercero_id:string){
        let  tercero = await this.tsHlp.obtenerClientePorId(tipo_id_tercero, tercero_id);
        return tercero;
    }

    async listarLaboratorios(){
        let  clientes = await this.tsHlp.listarLaboratorios();
        return clientes;
    }



    async listarOperariosBodega(req:Request, res:Response){
        let data:any = req.query;
        let validacion = this.Glb.validarCampos(data, [{op: 'estadoRegistro', txt: 'estado registro'},]);
        if(validacion) throw {error: true, msg: validacion};
        let payload = await this.tsHlp.tsQry.listarOperariosBodega(data.estadoRegistro, data.terminoBusqueda);
        res.send(this.Glb.r({error:false, payload}));
    }
}
