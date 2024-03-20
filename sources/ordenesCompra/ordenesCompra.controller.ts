import {Request, Response, NextFunction, Application} from 'express';
import OrdenesComprasHelper from './ordenesCompra.helpers';
import OrdenesComprasQuery from './ordenesCompra.query';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import winston  from 'winston';

export default class OrdenesComprasController {
    OrdenesComprasHelper: any;
    OrdenesComprasQuery: any
    Error: any;
    Global: any;
    logConfiguration: any;

    constructor () {
        this.OrdenesComprasHelper = new OrdenesComprasHelper();
        this.OrdenesComprasQuery = new OrdenesComprasQuery()
        this.Error = new Error();
        this.Global = new Global();
    }

    ejemplo(req:Request, res:Response){
        res.send({message:"funciona ************"});
    }

    async obtenerRegistrosRecepcion(req:Request, res:Response){
        let data = req.query
        let response  = await this.OrdenesComprasQuery.obtenerRegistrosRecepcion(data.fechaIni, data.fechaFin, data.filtro, data.page, data.pageSize)
        res.send(this.Global.r({ error: false, payload: response }));
    }

    async listar(req:Request, res:Response){
        let data = req.query
        let response  = await this.OrdenesComprasHelper.listar(data.terminoBusqueda, data.empresaId)
        res.send(this.Global.r({ error: false, payload: response }));
    }

    async listarOrdenesCompraProveedor(req:Request, res:Response){
        var data: any = req.query
        let campos = [
            {op: 'proveedorId', txt: 'Codigo Proveedor Id'},
            // {op: 'terminoBusqueda', txt: 'Filtro de busqueda'},
        ]
        let validacion = this.Global.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.OrdenesComprasHelper.listarOrdenesCompraProveedor(data);
        res.send(this.Global.r({ error: false, payload: response }));
    }

    /**
        * +Descripcion: Lista las salidas x descripcion, molecula o codigo
        * @returns {response {error: bool, payload: any[]}}
    */
    // async listarImagenes(req:Request, res:Response){        
    //     let response = await this.vdQry.listarImagenes(req.query);
    //     res.send(this.Global.r({ error: false, payload: response }));
    // }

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
        var data = {
            filtro: req.query.obj,
            empresaId: req.query.empresaId
        }
        const response = await this.OrdenesComprasHelper.listarProveedores(data);
        res.send(this.Global.r(response));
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
        const registroRecepcion = await this.OrdenesComprasHelper.listarNovedades();
        res.send(this.Global.r(registroRecepcion));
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
        const response = await this.OrdenesComprasHelper.listarOrdenesCompras(data);
        res.send(this.Global.r(response));
    }

    async listarOrdenes(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        var data = {
            fechaInicial: req.query.fechaInicial,
            fechaFinal: req.query.fechaFinal,
            tipoBusqueda: req.query.tipoBusqueda,
            terminoBusqueda: req.query.terminoBusqueda,
            empresaId: req.query.empresaId
        }        
        const response = await this.OrdenesComprasHelper.listarOrdenes(data); 
        res.send(this.Global.r(response));
    }

    async listarUndNegocios(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        const response = await this.OrdenesComprasHelper.listarUndNegocios(req.query);
        console.log("controller --------------------- ", req.query);
        
        res.send(this.Global.r(response));
    }

    async listarBodegas(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        const response = await this.OrdenesComprasHelper.listarBodegas(req.query.obj);
        res.send(this.Global.r(response));
    }

    async listarLaboratorios(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        var data = req.query['obj'];
        const response = await this.OrdenesComprasHelper.listarLaboratorios(data);
        res.send(this.Global.r(response));
    }



//-----Nuevos controller

    async listaDetalleOrdenCompra(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        var data = {
            numeroOrden: req.query.numeroOrden
        };
        const response = await this.OrdenesComprasHelper.listaDetalleOrdenCompra(data);
        res.send(this.Global.r(response));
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
        const response = await this.OrdenesComprasHelper.listarAllProductsOrdenes(data);
        res.send(this.Global.r(response));
    }

    async insertarOrdenCompraDetalle(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        let terceroId;
        let tipoTerceroId;
        if (req.body.terceroId == undefined) {
            terceroId = null
            tipoTerceroId = null
        }else{
            terceroId = req.body.terceroId
            tipoTerceroId = req.body.tipoTerceroId
        }
        
        var data = {
            //ordenPedidoId: req.query.orden_pedido_id,
            codigoProveedorId: req.body.codigoProveedorId,
            empresaId: req.body.empresaId,
            fechaOrden: req.body.fechaOrden,
            usuarioId: req.body.usuarioId,
            estado: req.body.estado,
            negocioSeleccionado: req.body.negocioSeleccionado,
            observacion: req.body.observacion,
            empresaIdPedido: req.body.empresaIdPedido,
            centroUtilidadPedido: req.body.centroUtilidadPedido,
            bodegaPedido: req.body.bodegaPedido,
            terceroId: terceroId,
            tipoTerceroId: tipoTerceroId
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
            ordenPedidoId: req.body.ordenPedidoId,
            productoId: req.body.productoId,
            cantidad: req.body.cantidad,
            valor: req.body.valor,
            iva: req.body.iva
        }
        const response = await this.OrdenesComprasHelper.insertarProductoOrdenCompra(data);
        res.send(this.Global.r(response));
    }

    async updateDetalleOrdenCompra(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        var data = {
            itemId: req.body.itemId,
            ordenPedidoId: req.body.ordenPedidoId,
            codigoProducto: req.body.codigoProducto,
            ultimaCompra: req.body.ultimaCompra,
            cantidadSolicitada: req.body.cantidadSolicitada,
            vista: req.body.vista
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
            itemId: req.body.itemId,
            ordenPedidoId: req.body.ordenPedidoId,
            codigoProducto: req.body.codigoProducto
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
        var data = {
            empresaId: req.query.empresaId,
            // tipoBsuqueda: req.query.tipoBusqueda,
            terminoBusqueda: req.query.terminoBusqueda,
            laboratorioId: req.query.laboratorioId,
            proveedorId: req.query.proveedorId
        };
        const response = await this.OrdenesComprasHelper.listaProductOrdenes(data);
        res.send(this.Global.r(response));
    }

    //Realiza la peticion enviar correo
    async enviarCorreo(req:Request, res:Response){
        let to = req.body.to;
        let ruta_archivo = req.body.ruta_archivo;
        let nombre_archivo = req.body.nombre_archivo;
        let subject = req.body.subject;
        let mensaje = req.body.mensaje;
        let emailContestar = req.body.emailContestar;    

        const response = await this.Global.enviarCorreo(to, ruta_archivo, nombre_archivo, subject, mensaje, emailContestar);
        res.send(this.Global.r(response));
    }


    async generarPdf(req:Request, res:Response){
        console.log("pruebas --------------------- ");
        
        req.body.helpers = {formatMoney: this.Global.formatMoney}
        const obj = {
            name: req.body.name,
            html: req.body.htmlUrl,
            data: { info: req.body.data },
            helpers: req.body.helpers,
            makeHtml: req.body.makeHtml
        };
        const response = await this.Global.generatePdf(obj)
        res.send(this.Global.r(response));
    }

    async updateEstadoOrdenCompra(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        const obj = {
            idOrdenCompra: req.body.idOrdenCompra,
            estado: req.body.estado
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
            accion: req.body.accion,
            actual: req.body.actual,
            anterior: req.body.anterior,
            detalle: req.body.detalle,
            fecha: req.body.fecha,
            orden_compra_id: req.body.orden_compra_id,
            tabla: req.body.tabla,
            usuario_id: req.body.usuario_id,
            codigo_Producto: req.body.codigo_Producto
        }
        const response = await this.OrdenesComprasHelper.insertarOrdenCompraLogs(obj);
        res.send(this.Global.r(response));
    }

    async listarLogsOrdenesCompras(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        var data = {
            numeroOrden: req.query.obj
        }
        const response = await this.OrdenesComprasHelper.listarLogsOrdenesCompras(data);
        res.send(this.Global.r(response));
    }

    async listarOrdenCompra(req:Request, res:Response){
        const newToken = res.getHeader("newToken");
        var data = {
            numeroOrden: req.query.numeroOrden,
            empresaId: req.query.empresaId
        }
        const response = await this.OrdenesComprasHelper.listarOrdenCompra(data);
        res.send(this.Global.r(response));
    }

    async subirArchivoOrdenes(req:Request, res:Response){
        
        const newToken = res.getHeader("newToken");
        const listarBodegasPedidos = await this.OrdenesComprasHelper.listarBodegasPedidos({sw_modulo: '1'});
        // res.send(this.Global.r(listarBodegasPedidos));
            
        let parametros = {cabecera: req.body.cabecera, ordenes: req.body.datos, empresa_id: req.body.empresa_id, usuario_id: req.body.usuario_id,
            bodegasPedidos: listarBodegasPedidos.payload, index:0}

        
        const gestionarOrdenesAgrupadas = await this.OrdenesComprasHelper.gestionarOrdenesAgrupadas(parametros)
        res.send(this.Global.r(gestionarOrdenesAgrupadas));
    }

    async listarObservaciones(req:Request, res:Response){
        const response = await this.OrdenesComprasHelper.listarObservaciones();
        res.send(this.Global.r(response));
    }

    async listarDetalleOrdenCompraConNovedades(req:Request, res:Response){        
        var data = {
            numero_orden: req.query.numeroOrden,
            termino_busqueda: req.query.terminoBusqueda
        }
        const response = await this.OrdenesComprasHelper.listarDetalleOrdenCompraConNovedades(data);
        res.send(this.Global.r(response));
    }

    async eliminarNovedad(req:Request, res:Response){
        let data = {
            novedadId: req.body.novedadId
        }
        const response = await this.OrdenesComprasHelper.eliminarNovedad(data)
        res.send(this.Global.r(response))
    }

    async cargarArchivoNovedades(req:Request, res:Response){
        console.log("cargarArchivoNovedades Controller ----------- ", req.body);
        
        const response = await this.OrdenesComprasHelper.insertarArchivoNovedadProducto(req.body);
        res.send(this.Global.r(response));
    }

    async guardarNovedades(req:Request, res:Response){
        let data = {
            novedadId: req.body.ordenes_compras.novedad_id,
            observacionId: req.body.ordenes_compras.observacion_id,
            descripcionNovedad: req.body.ordenes_compras.descripcion,
            usuarioId: req.body.usuarioId,
            descripcionEntrada: req.body.ordenes_compras.descripcionEntrada,
            productos: req.body.ordenes_compras.productos,
            guardarNovedades: []
        }
        const response = await this.OrdenesComprasHelper.guardarNovedades(data)
        res.send(this.Global.r(response))
    }

    async listarArchivoNovedadProducto(req:Request, res:Response){
        const response = await this.OrdenesComprasHelper.listarArchivoNovedadProducto(req.query);
        res.send(this.Global.r(response)); 
    }


    async listarOrdenesCompraPendientesByProducto(req:Request, res:Response){
        const response = await this.OrdenesComprasHelper.listarOrdenesCompraPendientesByProducto(req.query);
        res.send(this.Global.r(response)); 
    }

    async listarOrdenCompraProveedor(req:Request, res:Response){
        const response = await this.OrdenesComprasHelper.listarOrdenCompraProveedor(req.query);
        res.send(this.Global.r(response)); 
    }

    async listarDetalleOrdenCompra(req:Request, res:Response){
        const response = await this.OrdenesComprasHelper.listarDetalleOrdenCompra(req.query);
        res.send(this.Global.r(response)); 
    }

    async insertarDetalleOrdenCompra(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            {op: 'numeroOrden', txt: 'Numero orden pedido Id'},
            {op: 'codProducto', txt: 'Codigo producto'},
            {op: 'cantidadSolicitada', txt: 'cantidad solicitada'},
            {op: 'valor', txt: 'valor'},
            {op: 'iva', txt: 'iva'},
        ]
        let validacion = this.Global.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let error = await this.OrdenesComprasHelper.insertarDetalleOrdenCompra(data);
        res.send(this.Global.r({error}));
    }

    async insertarBodegaMovimientoTmpProducto(req:Request, res:Response){
        let data: any = req.body
        // let campos = [
        //     {op: 'numeroOrden', txt: 'Numero orden pedido Id'},
        //     {op: 'codProducto', txt: 'Codigo producto'},
        //     {op: 'cantidadSolicitada', txt: 'cantidad solicitada'},
        //     {op: 'valor', txt: 'valor'},
        //     {op: 'iva', txt: 'iva'},
        // ]
        // let validacion = this.Global.validarCampos(data, campos);
        // if(validacion) throw {msg: validacion};
        let error = await this.OrdenesComprasHelper.insertarBodegaMovimientoTmpProducto(data);
        res.send(this.Global.r({error}));
    }

    async listarAutorizacionCompras(req:Request, res:Response){
        let response = await this.OrdenesComprasQuery.listarAutorizacionCompras(req.query);
        res.send(this.Global.r({ error: false, payload: response }));        
    }

    async ingresarBodegaMovimientoTmpOrden(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            {op: 'orden', txt: 'Numero orden pedido Id'},
            {op: 'codProducto', txt: 'Codigo producto'},
            {op: 'lote', txt: 'Lote'},
            {op: 'cantidad', txt: 'Canitdad'},
            {op: 'porcentajeGravamen', txt: 'Porcentaje Gravamen'},
            {op: 'totalCosto', txt: 'Total costo'},
            {op: 'fechaVencimiento', txt: 'Fecha de vencimiento'},
        ]
        let validacion = this.Global.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let error = await this.OrdenesComprasHelper.ingresarBodegaMovimientoTmpOrden(data)
        res.send(this.Global.r({error}))
    }

    async modificarAutorizacionCompras(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            {op: 'orden', txt: 'Numero orden pedido Id'},
            {op: 'codProducto', txt: 'Codigo producto'},
            {op: 'lote', txt: 'Lote'},
        ]
        let validacion = this.Global.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let error = await this.OrdenesComprasHelper.modificarAutorizacionOrdenCompras(data)
        res.send(this.Global.r({error}))
    }
    
    async insertarRecepcionMercancia(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            {op: 'transportadora', txt: 'Transportadora'},
            {op: 'numero_guia', txt: 'Numero de Guia'},
            {op: 'fecha_ingreso', txt: 'Fecha de Ingreso'},
            {op: 'hora_ingreso', txt: 'Hora de Ingreso'},
            {op: 'proveedor', txt: 'Proveedor'},
            {op: 'orden_compra', txt: 'Orden de Compra'},
        ]
        let validacion = this.Global.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.OrdenesComprasHelper.insertarRecepcionMercancia(data)
        res.send(this.Global.r({ error: false, payload: response }));
    }
    
    async listarProductosRecepcionMercancia(req:Request, res:Response){
        let data: any = req.query
        let campos = [
            {op: 'recepcion_id', txt: 'Recepcion ID'},
            {op: 'numero_orden', txt: 'Numero Orden de Compra'},
        ]
        let validacion = this.Global.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.OrdenesComprasQuery.listarProductosRecepcionMercancia(data)
        res.send(this.Global.r({ error: false, payload: response }));
    }
    
    async modificarProductosRecepcionMercancia(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            {op: 'recepcion_mercancia', txt: 'Recepcion ID'},
            {op: 'producto_mercancia', txt: 'Producto'},
        ]
        let validacion = this.Global.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.OrdenesComprasHelper.modificarProductosRecepcionMercancia(data)
        res.send(this.Global.r({ error: false, payload: response }));
    }
}

