import {Request, Response, NextFunction} from 'express';
import pfHelper from './pedidosFarmacias.helpers';
// import PedidosClienteQuery from './pedidosCliente.query';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import { glob } from '../../global_helpers/glob';


export default class PedidosFarmaciasController {
    pfHelper: pfHelper;
    Error: Error;
    Glb: Global;

    constructor () {
        this.pfHelper = new pfHelper();
        this.Error = new Error();
        this.Glb = new Global();
    }

    /**
        * +Descripcion: Lista los pedidos pendientes x Farmacia
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarPedidosPendientesByProducto(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarPedidosPendientesByProducto Farmacias ==========>', data);
        let campos = [
            {op: 'empresaSeleccionada', txt: 'empresa'},
            {op: 'codigoProducto', txt: 'codigo producto'},
            {op: 'bodegaSeleccionada', txt: 'bodega'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.pfHelper.listarPedidosPendientesByProducto(data);
        res.send(this.Glb.r(response));
    }


    /**
        * +Descripcion: Lista los pedidos pendientes x Farmacia
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarPedidos(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarPedidosPendientesByProducto Farmacias ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'empresaIdSeleccionada', txt: 'empresa seleccionada'},
            {op: 'filtro', txt: 'filtro'},
            {op: 'paginaActual', txt: 'pagina'},
            {op: 'urgenciaId', txt: 'urgencia', strict: false},
        ];
        data.urgenciaId = parseInt(data.urgenciaId);8
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.pfHelper.listarPedidos(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }


    /**
        * +Descripcion: Consulta los tipos de urgencia
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarTiposUrgencia(req:Request, res:Response){
        let data:any = req.query;
        console.log('consultarTiposUrgencia ==========>', data);
        let response = await this.pfHelper.consultarTiposUrgencia();
        res.send(this.Glb.r({error:false, payload: response}));
    }


    /**
        * +Descripcion: obtiene la lista de labtoratorios
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarLaboratorios(req:Request, res:Response){
        let response = await this.pfHelper.tercerosController.listarLaboratorios();
        if(response.error) throw response;
        else res.send(this.Glb.r(response));
    }


    /**
        * +Descripcion: Lista los pedidos pendientes x Farmacia
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarProductos(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarProductos Farmacias ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'centroUtilidadId', txt: 'centro de utilidad'},
            {op: 'bodegaId', txt: 'bodega'},
            {op: 'empresaDestino', txt: 'empresa destino'},
            {op: 'centroUtilidadDestino', txt: 'centro utilidad destino'},
            {op: 'bodegaDestino', txt: 'bodega destino'},
            {op: 'terminoBusqueda', txt: 'termino busqueda'},
            {op: 'tipoProductoId', txt: 'tipo producto', strict: false},
            {op: 'tipoBusqueda', txt: 'tipo busqueda'},
            {op: 'tipoPedido', txt: 'tipo pedido'},
            {op: 'pagina', txt: 'pagina'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.pfHelper.listarProductosFarmacia(data.empresaId, data.centroUtilidadId, data.bodegaId, data.empresaDestino, data.centroUtilidadDestino, data.bodegaDestino, data.tipoPedido, data.terminoBusqueda, data.tipoProductoId, data.tipoBusqueda, data.pagina, {});
        if(response.error) throw response;
        res.send(this.Glb.r({error: false, payload:response.payload}));
    }


    /**
        * +Descripcion: Permite buscar si algun usuario a guardado un producto en un temporal
        * @returns {response {error: bool, payload: any[]}}
    */
     async buscarUsuarioBloqueo(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarProductos Farmacias ==========>', data);
        let campos = [
            {op: 'farmaciaId', txt: 'farmacia'},
            {op: 'centroUtilidadId', txt: 'centro de utilidad farmacia'},
            {op: 'codigoProducto', txt: 'codigo producto'},
            {op: 'empresaOrigenProducto', txt: 'empresa origen'},
            {op: 'centroUtilidadOrigenProducto', txt: 'centro utilidad origen'},
            {op: 'bodegaOrigenProducto', txt: 'bodega origen'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.pfHelper.buscarUsuarioBloqueo(data.farmaciaId, data.centroUtilidadId, data.codigoProducto, data.empresaOrigenProducto, data.centroUtilidadOrigenProducto, data.bodegaOrigenProducto);
        if(response.error) throw response;
        res.send(this.Glb.r({error: false, payload:response.payload}));
    }





}
