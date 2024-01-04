import {Request, Response, NextFunction} from 'express';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import KardexHelper from './kardex.helpers'
import KardexQuery from './kardex.query'

export default class KardexController {
    Error: Error;
    Global: Global;
    KardexHelper: any
    KardexQuery: any

    constructor () {
        this.Error = new Error();
        this.Global = new Global();
        this.KardexHelper = new KardexHelper()
        this.KardexQuery = new KardexQuery()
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
    async listarMovimientosProductos(req:Request, res:Response){        
        let movimientos_producto = await this.KardexHelper.listarMovimientosProductos(req.query);
        if(movimientos_producto.error) throw movimientos_producto;
        else res.send(this.Global.r(movimientos_producto));
    }

    /**
        * +Descripcion: Lista los productos para modulo de auditoria x descripcion, molecula o codigo
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarProductos(req:Request, res:Response){        
        let response = await this.KardexQuery.buscarProductos(req.query);
        res.send(this.Global.r({ error: false, payload: response }));
    }

    /**
        * +Descripcion: Lista los productos para modulo de auditoria x descripcion, molecula o codigo
        * @returns {response {error: bool, payload: any[]}}
    */
    async consultarLogsLotes(req:Request, res:Response){        
        let response = await this.KardexQuery.consultarLogsLotes(req.query);
        res.send(this.Global.r({ error: false, payload: response }));
    }

}