import {Request, Response, NextFunction} from 'express';
import ParametrizacionProductosHelper from './parametrizacionProductos.helpers';
import Global from '../../global_helpers/global.helpers';
import Error from '../../global_helpers/error/error.helpers'
import pnpsQry from '../parametrizacionProductos/parametrizacionProductos.query';

export default class ParametrizacionProductosController {
    Error: any;
    Glb: Global;
    pnpsHlp: ParametrizacionProductosHelper;

    constructor () {
        this.Error = new Error();
        this.Glb = new Global();
        this.pnpsHlp = new ParametrizacionProductosHelper();
    }
    async listarContratos(req:Request, res:Response){

        let data:any = req.query;
        console.log("source listarcontrato ////////////", data);
        let campos = [
            //  {op: 'tipoBusqueda', txt: 'tipo busqueda'},
            {op: 'terminoBusqueda', txt: 'terminoBusqueda'},
            {op: 'empresaId', txt: 'empresa'},
            {op: 'centroUtilidadId', txt: 'utilidad'},
            {op: 'bodegaId', txt: 'bodega'},
            {op: 'usuarioId', txt: 'usuario id'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
       // if(validacion) throw {msg: validacion};
        //, data.tipoBusqueda
        let response = await this.pnpsHlp.listarContratos(data.empresaId, data.bodegaId, data.terminoBusqueda);
        console.log("****response******", data.terminoBusqueda);
        res.send(this.Glb.r(response));
    }

    async actualizarContrato(req:Request, res:Response){
        let data:any = req.body;
        console.log("Cotroler para act contrato", data);
       /* let datos = [
            {op: 'nombre_vendedor', txt: 'nombre_vendedor'},
            {op: 'valor_contrato', txt: 'valor_contrato'},
            {op: 'dias_plazo', txt: 'dias_plazo'},
            {op: 'porcentaje_genericos', txt: 'porcentaje_genericos'},
            {op: 'porcentaje_marcas', txt: 'porcentaje_marcas'},
            {op: 'porcentajes_insumos', txt: 'porcentajes_insumos'},
            {op: 'descripcion_contrato', txt: 'descripcion_contrato'},
            {op: 'condiciones_cliente', txt: 'condiciones_cliente'},
            {op: 'observaciones', txt: 'observaciones'}
        ]
        console.log("..........actualizarContrato............", datos);
        let validacion = this.Glb.validarCampos(data, datos);
        if(validacion) throw {msg: validacion};*/

        await this.pnpsHlp.pnpsQry.actualizarContrato(data)
        res.send(this.Glb.r({error:false}));
    }

    async listarVendedor(req:Request, res:Response){
        await this.pnpsHlp.tcrsCtl().listaVendedores(req, res)
    }

    async listadoProductosContrato(req:Request, res:Response){
        let data:any = req.query;
        let response = await this.pnpsHlp.pnpsQry.listadoProductosContrato(data.contraroId);
        console.log("Listar productos.................controller response", response);
        if(response.error) throw response;
        else res.send(this.Glb.r(response));
    }
}
