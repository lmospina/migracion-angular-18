import {Request, Response, NextFunction} from 'express';
import OrdenesComprasHelper from './ordenesCompra.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

export default class OrdenesComprasController {
    OrdenesComprasHelper: any;
    Error: any;
    Global: any;

    constructor () {
        this.OrdenesComprasHelper = new OrdenesComprasHelper();
        this.Error = new Error();
        this.Global = new Global();
    }
    
    ejemplo(req:Request, res:Response){
        res.send({message:"funciona ************"});
    }

    async obtenerRegistrosRecepcion(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        const fechaInit = req.query.fechaini;
        const fechaFinal = req.query.fechafin;
        const filtro = req.query.filtro;
        try{
            const registroRecepcion = await this.OrdenesComprasHelper.obtenerRegistrosRecepcion(fechaInit, fechaFinal, filtro);
            registroRecepcion.newToken = newToken;
            res.send(registroRecepcion);
            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

    async registrarRecepcionMercancia(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        const obj = req.query;
        try{
            const registroRecepcion = await this.OrdenesComprasHelper.registrarRecepcionMercancia(obj);
            registroRecepcion.newToken = newToken;
            res.send(registroRecepcion);
            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

    async obtenerProductosRecepcion(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        const recepcionId = req.query.recepcionId;
        const ordenCompraId = req.query.ordenCompraId;
        try{
            const registroRecepcion = await this.OrdenesComprasHelper.obtenerProductosRecepcion(recepcionId, ordenCompraId);
            registroRecepcion.newToken = newToken;
            res.send(registroRecepcion);
            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

    async modificarProductoRecepcion(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        var data = {
            recepcionId: req.query.recepcionId,
            codigo_producto: req.query.codigo_producto,
            novedad: req.query.novedad,
            cantidadRecibida: req.query.cantidadRecibida,
            cantidadPendiente: req.query.cantidadPendiente
        };
        try{
            const registroRecepcion = await this.OrdenesComprasHelper.modificarProductoRecepcion(data);
            registroRecepcion.newToken = newToken;
            res.send(registroRecepcion);
            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

    async finalizarProductoRecepcion(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        var data = {
            recepcionId: req.query.recepcionId, 
            cantidadPendiente: req.query.cantidadPendiente,
            ordenCompraId: req.query.ordenCompraId
        };
        try{
            const registroRecepcion = await this.OrdenesComprasHelper.finalizarProductoRecepcion(data);
            registroRecepcion.newToken = newToken;
            res.send(registroRecepcion);
            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

    async listarProveedores(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        var data = req.query['obj'];
        try{
            const registroRecepcion = await this.OrdenesComprasHelper.listarProveedores(data);
            registroRecepcion.newToken = newToken;
            res.send(registroRecepcion);
            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

    async listarTransportadoras(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        var data = req.query['obj'];
        try{
            const registroRecepcion = await this.OrdenesComprasHelper.listarTransportadoras(data);
            registroRecepcion.newToken = newToken;
            res.send(registroRecepcion);
            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

    async listarNovedades(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        try{
            const registroRecepcion = await this.OrdenesComprasHelper.listarNovedades();
            registroRecepcion.newToken = newToken;
            res.send(registroRecepcion);
            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

    async listarOrdenesCompras(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        var data = {
            bloquearestado: req.query.bloquearestado,
            empresaId: req.query.empresaId,
            centroUtilidad: req.query.centroUtilidad,
            filtro: req.query.filtro,
            codigo_proveedor_id: req.query.codigo_proveedor_id
          };
        try{
            const registroRecepcion = await this.OrdenesComprasHelper.listarOrdenesCompras(data);
            registroRecepcion.newToken = newToken;
            res.send(registroRecepcion);
            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

    async listarOrdenes(req:Request, res:Response){
        console.log("listarOrdenes Controller ---------------------------------------------- ", req.query);
        const newToken = res.getHeader("newToken");
        var data = {
            fechaInicial: req.query.fechaInicial,
            fechaFinal: req.query.fechaFinal,
            tipoBusqueda: req.query.tipoBusqueda,
            terminoBusqueda: req.query.terminoBusqueda
          };
          console.log(" Controller ------------------------ ", data);
          
        try{
            const registroRecepcion = await this.OrdenesComprasHelper.listarOrdenes(data);
            registroRecepcion.newToken = newToken;
            res.send(registroRecepcion);
            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

    async listarUndNegocios(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        try{
            const registroRecepcion = await this.OrdenesComprasHelper.listarUndNegocios();
            registroRecepcion.newToken = newToken;
            res.send(registroRecepcion);
            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

    async listarBodegas(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        try{
            const registroRecepcion = await this.OrdenesComprasHelper.listarBodegas();
            registroRecepcion.newToken = newToken;
            res.send(registroRecepcion);
            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

    async listarLaboratorios(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        var data = req.query['obj'];
        try{
            const registroRecepcion = await this.OrdenesComprasHelper.listarLaboratorios(data);
            registroRecepcion.newToken = newToken;
            res.send(registroRecepcion);
            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }



//-----Nuevos controller

    async listaDetalleOrdenCompra(req:Request, res:Response){
        const newToken = res.getHeader("newToken");        
        var data = {
            numeroOrden: req.query.numeroOrden
        };
        try{
            const registroRecepcion = await this.OrdenesComprasHelper.listaDetalleOrdenCompra(data);
            registroRecepcion.newToken = newToken;
            res.send(registroRecepcion);
            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

    async listarAllProductsOrdenes(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        var data = {
            empresaId: req.query.empresaId,
            tipoBusqueda: req.query.tipoBusqueda,
            terminoBusqueda: req.query.terminoBusqueda,
            laboratorioId: req.query.laboratorioId,
            proveedorId: req.query.proveedorId
        };
        try{
            const registroRecepcion = await this.OrdenesComprasHelper.listarAllProductsOrdenes(data);
            registroRecepcion.newToken = newToken;
            res.send(registroRecepcion);
            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

    async insertarOrdenCompraDetalle(req:Request, res:Response){
        const newToken = res.getHeader("newToken");        
        var data = {
            //ordenPedidoId: req.query.orden_pedido_id,
            codigoProveedorId: req.query.codigoProveedorId,
            empresaId: req.query.empresaId,
            fechaOrden: req.query.fechaOrden,
            usuarioId: req.query.usuarioId,
            estado: req.query.estado,
            negocioSeleccionado: req.query.negocioSeleccionado,
            observacion: req.query.observacion,
            empresaIdPedido: req.query.empresaIdPedido,
            centroUtilidadPedido: req.query.centroUtilidadPedido,
            bodegaPedido: req.query.bodegaPedido,
            terceroId: req.query.terceroId,
            tipoTerceroId: req.query.tipoTerceroId
        }
        try{
            const registroRecepcion = await this.OrdenesComprasHelper.insertarOrdenCompraDetalle(data);
            registroRecepcion.newToken = newToken;
            res.send(registroRecepcion);
            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

    async insertarProductoOrdenCompra(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        console.log("insertarProductoOrdenCompra Controller ------------------------------ ",req.query);        
        var data = {
            ordenPedidoId: req.query.ordenPedidoId,
            productoId: req.query.productoId,
            cantidad: req.query.cantidad,
            valor: req.query.valor,
            iva: req.query.iva
        }
        try{
            const registroRecepcion = await this.OrdenesComprasHelper.insertarProductoOrdenCompra(data);
            registroRecepcion.newToken = newToken;
            res.send(registroRecepcion);
            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

    async updateProductoOrdenCompra(req:Request, res:Response){
        const newToken = res.getHeader("newToken");        
        var data = {
            itemId: req.query.itemId,
            ordenPedidoId: req.query.ordenPedidoId,
            codigoProducto: req.query.codigoProducto,
            ultimaCompra: req.query.ultimaCompra,
            cantidadSolicitada: req.query.cantidadSolicitada
        };
        console.log("updateProductoOrdenCompra Controller ----------------------------- ", data);        
        try{
            const registroRecepcion = await this.OrdenesComprasHelper.updateProductoOrdenCompra(data);
            registroRecepcion.newToken = newToken;
            res.send(registroRecepcion);
            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

    async eliminarProductoOrdenCompra(req:Request, res:Response){
        const newToken = res.getHeader("newToken");        
        var data = {
            itemId: req.query.itemId,
            ordenPedidoId: req.query.ordenPedidoId,
            codigoProducto: req.query.codigoProducto            
        };
        try{
            const registroRecepcion = await this.OrdenesComprasHelper.eliminarProductoOrdenCompra(data);
            registroRecepcion.newToken = newToken;
            res.send(registroRecepcion);
            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

    async listaProductOrdenes(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        //console.log("listarAllProductsOrdenes  ", req.query);
        var data = {
            empresaId: req.query.empresaId,
            // tipoBsuqueda: req.query.tipoBusqueda,
            terminoBusqueda: req.query.terminoBusqueda,
            laboratorioId: req.query.laboratorioId,
            proveedorId: req.query.proveedorId
        };
        try{
            const registroRecepcion = await this.OrdenesComprasHelper.listaProductOrdenes(data);
            registroRecepcion.newToken = newToken;
            res.send(registroRecepcion);
            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

}