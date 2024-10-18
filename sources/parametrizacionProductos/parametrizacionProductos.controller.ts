import {Request, Response, NextFunction} from 'express';
import ParametrizacionProductosHelper from './parametrizacionProductos.helpers';
import Global from '../../global_helpers/global.helpers';
import Error from '../../global_helpers/error/error.helpers'
import ParametrizacionProductosQuery from '../parametrizacionProductos/parametrizacionProductos.query';
import { log } from 'console';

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
        // console.log('listarContratos ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            // {op: 'terminoBusqueda', txt: 'busqueda'},
            {op: 'bodegaId', txt: 'bodega'},
        ];
        let validacion = this.Global.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.ParametrizacionProductosHelper.listarContratos(data.empresaId, data.bodegaId, data.terminoBusqueda, data.tipoBusqueda, data);
        res.send(this.Global.r({response}));
    }

    async actualizarContrato(req:Request, res:Response){
        let obj:any = req.body;
        
        // console.log("Cotroler para act contrato", obj);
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
        
        await this.ParametrizacionProductosHelper.actualizarContrato(obj)
        res.send(this.Global.r({error:false}));
    }

    async listarVendedor(req:Request, res:Response){
        await this.ParametrizacionProductosHelper.tcrsCtl().listaVendedores(req, res)
    }

    async listadoProductosContrato(req:Request, res:Response){
        let data:any = req.query;
        let response = await this.ParametrizacionProductosHelper.listadoProductosContrato(data.contratoId);
        res.send(this.Global.r({response}));
    }

    async listarProductosAgregar(req:Request, res:Response){
        let obj:any = req.query;

        let response = await this.ParametrizacionProductosHelper.listarProductosAgregar(obj)
        res.send(this.Global.r({response}));
        // console.log('obj controller listarProductosAgregar**************', obj);
    }

    async unidadNegocioActual(req:Request, res:Response){
        let obj:any = req.query;

        let response = await this.ParametrizacionProductosHelper.unidadNegocioActual(obj);
        res.send(this.Global.r({response}));
    }

    async unidadNegocio(req:Request, res:Response){
        let obj:any = req.query;

        let response = await this.ParametrizacionProductosHelper.unidadNegocio(obj);
        res.send(this.Global.r({response}));
    }

    async listarTercero(req: Request, res: Response){
        let obj: any = req.query;

        let response = await this.ParametrizacionProductosHelper.listarTercero(obj);
        res.send(this.Global.r({response}));
        
    }

    async verificarEstado(req: Request, res: Response){
        let obj: any = req.query;

        // console.log('verificarEstado controller', obj);
        
        let response = await this.ParametrizacionProductosHelper.verificarEstado(obj);
        res.send(this.Global.r({response}));
    }

    async actualizarPrecioPactado(req:Request, res:Response){
        let obj:any = req.body;

        let ip = req.socket.remoteAddress;
        if (ip.startsWith('::ffff:')) {
          ip = ip.replace('::ffff:', '');
        }
        obj['ip'] = ip;

        let response = await this.ParametrizacionProductosHelper.actualizarPrecioPactado(obj);
        res.send(this.Global.r({response}));
        // console.log('obj controller actualizarPrecioPactado ******************>>>>>>>', obj);
    }

    async agregarProducto(req:Request, res: Response){
        let obj:any = req.body;
        
        let ip = req.socket.remoteAddress;
        if (ip.startsWith('::ffff:')) {
          ip = ip.replace('::ffff:', '');
        }
        obj['ip'] = ip;

        let response = await this.ParametrizacionProductosHelper.agregarProducto(obj);
        res.send(this.Global.r({response}));
        // console.log('obj controller agregarProducto**************', obj);
    }

    async modificarEstado(req: Request, res: Response){
        let obj:any = req.body;

        let response = await this.ParametrizacionProductosHelper.modificarEstado(obj);
        res.send(this.Global.r({response}));
    }

    async agregarProductoFile(req:Request, res: Response){
        let obj:any = req.body;

        let ip = req.socket.remoteAddress;
        if (ip.startsWith('::ffff:')) {
          ip = ip.replace('::ffff:', '');
        }
        obj['ip'] = ip;

        let response = await this.ParametrizacionProductosHelper.agregarProductoFile(obj);
        res.send(this.Global.r({response}));
        // console.log('obj controller agregarProducto**************', obj);
    }

    async removeProduct(req:Request, res:Response){
        let obj: any = req.body;
        let response = await this.ParametrizacionProductosHelper.removeProduct(obj);
        res.send(this.Global.r({response}));
        // console.log('removeProduct controller  **************', obj);
    }

    async removeAllProducts(req:Request, res:Response){
        let obj: any = req.body;
        let response = await this.ParametrizacionProductosHelper.removeAllProducts(obj);
        res.send(this.Global.r({response}));
    }

    async crearContrato(req: Request, res: Response){
        let obj: any = req.body;
        let response = await this.ParametrizacionProductosHelper.crearContrato(obj);
        res.send(this.Global.r({response}));

        // console.log('LLEGUEEE AL CONTROLLERRR WOOOO', obj);
        
    }

}
