import {Request, Response, NextFunction} from 'express';
import ParametrizacionProductosHelper from './parametrizacionProductos.helpers';
import Global from '../../global_helpers/global.helpers';
import Error from '../../global_helpers/error/error.helpers'
import ParametrizacionProductosQuery from '../parametrizacionProductos/parametrizacionProductos.query';

export default class ParametrizacionProductosController {
    ParametrizacionProductosHelper: ParametrizacionProductosHelper;
    ParametrizacionProductosQuery: ParametrizacionProductosQuery;
    Error: any;
    Global: any;

        /**
        * +Descripcion: permite listar las empresas
        * @returns {response {error: bool, payload: any[]}}
    */

    constructor () {
        this.ParametrizacionProductosHelper = new ParametrizacionProductosHelper();
        this.ParametrizacionProductosQuery = new ParametrizacionProductosQuery();
        this.Error = new Error();
        this.Global = new Global();
    }

    async listarContratos(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarContratos ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            //{op: 'tipoBusqueda', txt: 'tipo busqueda'},
            {op: 'bodegaId', txt: 'bodega'},
        ];
        let validacion = this.Global.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.ParametrizacionProductosHelper.listarContratos(data.empresaId, data.bodegaId, data.terminoBusqueda, data.tipoBusqueda, data);
        res.send(this.Global.r({response}));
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

        await this.ParametrizacionProductosHelper.ParametrizacionProductosQuery.actualizarContrato(data)
        res.send(this.Global.r({error:false}));
    }

    async listarVendedor(req:Request, res:Response){
        await this.ParametrizacionProductosHelper.tcrsCtl().listaVendedores(req, res)
    }

    async listadoProductosContrato(req:Request, res:Response){
        let data:any = req.query;
        let response = await this.ParametrizacionProductosHelper.listadoProductosContrato(data.contraroId);
        console.log("Listar productos.................controller response", response);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

}
