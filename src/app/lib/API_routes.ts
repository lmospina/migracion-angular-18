import Constants from './Constants';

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
        listarRecepciones: `${Constants.BASEURLAPI}ordenesCompra/obtenerRegistrosRecepcion`,
        listarProductosRecepciones: `${Constants.BASEURLAPI}ordenesCompra/obtenerProductosRecepcion`,
        modificarProductoRecepcion: `${Constants.BASEURLAPI}ordenesCompra/modificarProductoRecepcion`,
        finalizarProductoRecepcion: `${Constants.BASEURLAPI}ordenesCompra/finalizarProductoRecepcion`,
        registrarRecepcionMercancia: `${Constants.BASEURLAPI}ordenesCompra/registrarRecepcionMercancia`,
        listarProveedores: `${Constants.BASEURLAPI}ordenesCompra/listarProveedores`,
        listarTransportadoras: `${Constants.BASEURLAPI}ordenesCompra/listarTransportadoras`,
        listarNovedades: `${Constants.BASEURLAPI}ordenesCompra/listarNovedades`,
        listarOrdenesCompras: `${Constants.BASEURLAPI}ordenesCompra/listarOrdenesCompras`,
        listarOrdenes: `${Constants.BASEURLAPI}ordenesCompra/listarOrdenes`,
        listarUndNegocios: `${Constants.BASEURLAPI}ordenesCompra/listarUndNegocios`,
        listarBodegas: `${Constants.BASEURLAPI}ordenesCompra/listarBodegas`,
        listarLaboratorios: `${Constants.BASEURLAPI}ordenesCompra/listarLaboratorios`,        
        listarAllProductsOrdenes: `${Constants.BASEURLAPI}ordenesCompra/listarAllProductsOrdenes`,
        //--ingresado nuevos
        listaDetalleOrdenCompra: `${Constants.BASEURLAPI}ordenesCompra/listaDetalleOrdenCompra`,
        listaProductOrdenes: `${Constants.BASEURLAPI}ordenesCompra/listaProductOrdenes`,
        insertarOrdenCompraDetalle: `${Constants.BASEURLAPI}ordenesCompra/insertarOrdenCompraDetalle`,
        insertarProductoOrdenCompra: `${Constants.BASEURLAPI}ordenesCompra/insertarProductoOrdenCompra`,
        updateProductoOrdenCompra: `${Constants.BASEURLAPI}ordenesCompra/updateProductoOrdenCompra`,
        eliminarProductoOrdenCompra: `${Constants.BASEURLAPI}ordenesCompra/eliminarProductoOrdenCompra`,
    }

} 

export default ApiRoutes;