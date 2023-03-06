import {Request, Response, NextFunction} from 'express';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import KardexHelper from './kardex.helpers'

export default class KardexController {
    Error: Error;
    Global: Global;
    KardexHelper: any

    constructor () {
        this.Error = new Error();
        this.Global = new Global();
        this.KardexHelper = new KardexHelper()
    }

    /**
        * +Descripcion: permite listar las empresas
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarEmpresas(req:Request, res:Response){
        let response = await this.KardexHelper.listarEmpresas();
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: permite listar los centros de utilidad x empresa
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarCentrosUtilidadEmpresa(req:Request, res:Response){
        let response = await this.KardexHelper.listarCentrosUtilidadEmpresa(req.query);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: permite listar las bodegas x empresa y centro de utilidad
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarBodegasEmpresa(req:Request, res:Response){
        let response = await this.KardexHelper.listarBodegasEmpresa(req.query);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: permite listar las existencias de los prodcutos
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarExistenciasProducto(req:Request, res:Response){
        let response = await this.KardexHelper.listarExistenciasProducto(req.query);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: permite listar las homologaciones productos
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarHomologacionProductos(req:Request, res:Response){
        let response = await this.KardexHelper.listarHomologacionProductos(req.query);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: permite listar las homologaciones productos
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarProductosMovimientos(req:Request, res:Response){
        let response = await this.KardexHelper.listarProductosMovimientos(req.query);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }


    /**
        * +Descripcion: permite listar los lotes x cada producto
        * @returns {response {error: bool, payload: any[]}}
    */
    async consultarExistenciasProducto(req:Request, res:Response){
        let response = await this.KardexHelper.consultarExistenciasProducto(req.body);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: permite actualizar las existencias x producto y x lote
        * @returns {response {error: bool, payload: any[]}}
    */
    async actualizarExistenciasProductos(req:Request, res:Response){

        let fechaVencimiento = (req.body.filterfecha) ? req.body.filterfecha : false

        let obj = {
            data: req.body,
            fechaVencimiento: fechaVencimiento
        }
        let response = await this.KardexHelper.actualizarExistenciasProductos(obj);
        console.log("actualizarExistenciasProductos Controller ------------ ", response);
        
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: permite listar los logs de los cambios realizados x producto
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarMovimientosLogs(req:Request, res:Response){
        let response = await this.KardexHelper.listarMovimientosLogs(req.query);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }
    
    /**
        * +Descripcion: permite listar los logs de los cambios realizados x producto
        * @returns {response {error: bool, payload: any[]}}
    */
    async guardarExistenciaBodega(req:Request, res:Response){
        let response = await this.KardexHelper.guardarExistenciaBodega(req.body);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }


    /**
        * +Descripcion: permite listar los logs de los cambios realizados x producto
        * @returns {response {error: bool, payload: any[]}}
    */
    async obtenerMovimientosProductos(req:Request, res:Response){
        let movimientos_producto = await this.KardexHelper.obtenerMovimientosProductos(req.body);

        // var empresa_id = args.kardex.empresa_id;
        // var centro_utilidad_id = args.kardex.centro_utilidad;
        // var bodega_id = args.kardex.bodega_id;
        // var codigo_producto = args.kardex.codigo_producto;
        // var fecha_inicial = args.kardex.fecha_inicial;
        // var fecha_final = args.kardex.fecha_final;

        
        // if(response.error) throw response;
        // else res.send(this.Global.r(response));
    }


}