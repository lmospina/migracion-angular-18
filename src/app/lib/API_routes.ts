import Constants from './Constants';

var path = "apiRoutes/";

const ApiRoutes = {

    authentication : {
        login: `${Constants.BASEURLAPI}authentication/login`,
        logout: `${Constants.BASEURLAPI}authentication/logout`,
        obtenerEmpresasUsuario: `${Constants.BASEURLAPI}authentication/obtenerEmpresas`,
        obtenerCentrosUtilidadEmpresa: `${Constants.BASEURLAPI}authentication/obtenerCentrosUtilidadEmpresa`,
        obtenerBodegasEmpresaCentroUtilidad: `${Constants.BASEURLAPI}authentication/obtenerBodegasEmpresaCentroUtilidad`,
        enviarClaveTemporal: `${Constants.BASEURLAPI}authentication/enviarClaveTemporal`,
        ClaveTemporalCambiarPassword: `${Constants.BASEURLAPI}authentication/ClaveTemporalCambiarPassword`,
        cambiarPassword: `${Constants.BASEURLAPI}authentication/cambiarPassword`
    },

    ordenesCompra : {
        listarRecepciones: `${Constants.BASEURLAPI}${path}ordenesCompra/obtenerRegistrosRecepcion`,
        listarProductosRecepciones: `${Constants.BASEURLAPI}${path}ordenesCompra/obtenerProductosRecepcion`,
        modificarProductoRecepcion: `${Constants.BASEURLAPI}${path}ordenesCompra/modificarProductoRecepcion`,
        finalizarProductoRecepcion: `${Constants.BASEURLAPI}${path}ordenesCompra/finalizarProductoRecepcion`,
        registrarRecepcionMercancia: `${Constants.BASEURLAPI}${path}ordenesCompra/registrarRecepcionMercancia`,
        listarProveedores: `${Constants.BASEURLAPI}${path}ordenesCompra/listarProveedores`,
        listarTransportadoras: `${Constants.BASEURLAPI}${path}ordenesCompra/listarTransportadoras`,
        listarNovedades: `${Constants.BASEURLAPI}${path}ordenesCompra/listarNovedades`,
        listarOrdenesCompras: `${Constants.BASEURLAPI}${path}ordenesCompra/listarOrdenesCompras`,
        listarOrdenes: `${Constants.BASEURLAPI}${path}ordenesCompra/listarOrdenes`,
        listarUndNegocios: `${Constants.BASEURLAPI}${path}ordenesCompra/listarUndNegocios`,
        listarBodegas: `${Constants.BASEURLAPI}${path}ordenesCompra/listarBodegas`,
        listarLaboratorios: `${Constants.BASEURLAPI}${path}ordenesCompra/listarLaboratorios`,        
        listarAllProductsOrdenes: `${Constants.BASEURLAPI}${path}ordenesCompra/listarAllProductsOrdenes`,
        //--ingresado nuevos
        listaDetalleOrdenCompra: `${Constants.BASEURLAPI}${path}ordenesCompra/listaDetalleOrdenCompra`,
        listaProductOrdenes: `${Constants.BASEURLAPI}${path}ordenesCompra/listaProductOrdenes`,
        insertarOrdenCompraDetalle: `${Constants.BASEURLAPI}${path}ordenesCompra/insertarOrdenCompraDetalle`,
        insertarProductoOrdenCompra: `${Constants.BASEURLAPI}${path}ordenesCompra/insertarProductoOrdenCompra`,
        updateDetalleOrdenCompra: `${Constants.BASEURLAPI}${path}ordenesCompra/updateDetalleOrdenCompra`,
        eliminarProductoOrdenCompra: `${Constants.BASEURLAPI}${path}ordenesCompra/eliminarProductoOrdenCompra`,
        updateEstadoOrdenCompra: `${Constants.BASEURLAPI}${path}ordenesCompra/updateEstadoOrdenCompra`,
        insertarOrdenCompraLogs: `${Constants.BASEURLAPI}${path}ordenesCompra/insertarOrdenCompraLogs`,
        listarLogsOrdenesCompras: `${Constants.BASEURLAPI}${path}ordenesCompra/listarLogsOrdenesCompras`,
        generarPdf: `${Constants.BASEURLAPI}${path}ordenesCompra/generarPdf`,
        enviarCorreo: `${Constants.BASEURLAPI}${path}ordenesCompra/enviarCorreo`
    }

} 

export default ApiRoutes;