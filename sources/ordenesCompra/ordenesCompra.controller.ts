import {Request, Response, NextFunction} from 'express';
import OrdenesComprasHelper from './ordenesCompra.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import winston  from 'winston';

export default class OrdenesComprasController {
    OrdenesComprasHelper: any;
    Error: any;
    Global: any;
    logConfiguration: any;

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
        console.log("listarProveedores controller ------------------------------ ",req.query);

        var data = {
            filtro: req.query.obj,
            empresaId: req.query.empresaId
        }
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
        const newToken = res.getHeader("newToken");
        let hola:any = {};
        // console.log('console', hola.yeison.mancilla);
        var data = {
            fechaInicial: req.query.fechaInicial,
            fechaFinal: req.query.fechaFinal,
            tipoBusqueda: req.query.tipoBusqueda,
            terminoBusqueda: req.query.terminoBusqueda,
            empresaId: req.query.empresaId
          };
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
            const registroRecepcion = await this.OrdenesComprasHelper.listarUndNegocios(req.query);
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
            const registroRecepcion = await this.OrdenesComprasHelper.listarBodegas(req.query.obj);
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

    async updateDetalleOrdenCompra(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        var data = {
            itemId: req.query.itemId,
            ordenPedidoId: req.query.ordenPedidoId,
            codigoProducto: req.query.codigoProducto,
            ultimaCompra: req.query.ultimaCompra,
            cantidadSolicitada: req.query.cantidadSolicitada
        };
        try{
            const registroRecepcion = await this.OrdenesComprasHelper.updateDetalleOrdenCompra(data);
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

    //Realiza la peticion enviar correo
    async enviarCorreo(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        let to = req.query.to;
        let ruta_archivo = req.query.ruta_archivo;
        let nombre_archivo = req.query.nombre_archivo;
        let subject = req.query.subject;
        let mensaje = req.query.mensaje;
        let emailContestar = req.query.emailContestar;
        // console.log("envioCorreo controller --------------------------- ", to);
        try{
            const envioCorreo = await this.Global.enviarCorreo(to, ruta_archivo, nombre_archivo, subject, mensaje, emailContestar);
            envioCorreo.newToken = newToken;
            res.send(envioCorreo);
            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }

    }

    async generarPdf(req:Request, res:Response){
        console.log('generarPdf Controller ------------------ ', req.query.data);
        const obj = {
            name: 'PruebaPdfHtml',
            html: `<h2>Esto es una prueba de texto</h2>`,
            data: { info: req.query.info }
        };
        const respuesta = await this.Global.generatePdf(obj);
        // console.log('respuesta generarPdf : -------------- ', respuesta);
        res.set('Content-Type', 'text/html');
        res.write('<h3>Esto es una prueba!!</h3>');
        res.end();
    }

    async updateEstadoOrdenCompra(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        const obj = {
            idOrdenCompra: req.query.idOrdenCompra,
            estado: req.query.estado
        }
        try{
            const updateEstadoOC = await this.OrdenesComprasHelper.updateEstadoOrdenCompra(obj);
            updateEstadoOC.newToken = newToken;
            res.send(updateEstadoOC);
            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

    async insertarOrdenCompraLogs(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        var obj = {
            accion: req.query.accion,
            actual: req.query.actual,
            anterior: req.query.anterior,
            detalle: req.query.detalle,
            fecha: req.query.fecha,
            orden_compra_id: req.query.orden_compra_id,
            tabla: req.query.tabla,
            usuario_id: req.query.usuario_id,
            codigo_Producto: req.query.codigo_Producto
        }
        try{
            const insertOCLogs = await this.OrdenesComprasHelper.insertarOrdenCompraLogs(obj);
            insertOCLogs.newToken = newToken;
            res.send(insertOCLogs);
            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

    async listarLogsOrdenesCompras(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        var data = {
            numeroOrden: req.query.obj
        }
        try{
            const listarLogsOC = await this.OrdenesComprasHelper.listarLogsOrdenesCompras(data);
            listarLogsOC.newToken = newToken;
            res.send(listarLogsOC);
            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

    async listarOrdenCompra(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        var data = {
            numeroOrden: req.query.numeroOrden,
            empresaId: req.query.empresaId
        }
        try{
            const ListarOC = await this.OrdenesComprasHelper.listarOrdenCompra(data);
            ListarOC.newToken = newToken;
            res.send(ListarOC);
            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

    async subirArchivoOrdenes(req:Request, res:Response){
        
        const newToken = res.getHeader("newToken");
        try{
            const listarBodegasPedidos = await this.OrdenesComprasHelper.listarBodegasPedidos({sw_modulo: '1'});
            listarBodegasPedidos.newToken = newToken;
            // res.send(listarBodegasPedidos);
            // console.log("listarBodegasPedidos Controlles respuesta ------------ ",listarBodegasPedidos.payload.rows );
            
            let parametros = {cabecera: req.body.cabecera, ordenes: req.body.datos, empresa_id: req.body.empresa_id, usuario_id: req.body.usuario_id,
                bodegasPedidos: listarBodegasPedidos.payload.rows, index:0}
            const gestionarOrdenesAgrupadas = await this.OrdenesComprasHelper.gestionarOrdenesAgrupadas(parametros)
            gestionarOrdenesAgrupadas.newToken = newToken;
            res.send(gestionarOrdenesAgrupadas);

            return true;
        }catch(err){
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

    // async generarPdf(req:Request, res:Response){
    //     console.log('generarPdf Controller ------------------ ', req.query.data);
    //     const obj = {
    //         name: 'PruebaPdfHtml',
    //         html: `<h2>Esto es una prueba de texto</h2>`,
    //         data: { info: req.query.info }
    //     };
    //     const respuesta = await this.Global.generatePdf(obj);
    //     // console.log('respuesta generarPdf : -------------- ', respuesta);
    //     res.set('Content-Type', 'text/html');
    //     res.write('<h3>Esto es una prueba!!</h3>');
    //     res.end();
    // }

}

