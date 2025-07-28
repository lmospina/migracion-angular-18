import { Router } from 'express';
import OrdenesCompraController from '../sources/ordenesCompra/ordenesCompra.controller';
import AuthenticationController from '../sources/authentication/authentication.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';
import multer from 'multer'
import cnst from '../lib/Constants'

const uploadFileNovedaOc = multer.diskStorage({
    destination: function (req: Request, file: any, cb: any) {
        cb(null, cnst.rutaUploadNovedadesOc)
    },
    filename: function (req: Request, file: any, cb: any) {
        cb(null, file.originalname)
    }
})

const router = Router();
const OrdenesCompra: OrdenesCompraController = new OrdenesCompraController();
const wrap: object = { ctrl: OrdenesCompra, file: 'OrdenesCompra' };
const Authentication: AuthenticationController = new AuthenticationController();
// const uploadFileNovedaOc = multer({storage: storage})
const novedadOc = multer({ storage: uploadFileNovedaOc })

router.route('/ejemplo')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.ejemplo, wrap, req, res)());

router.route('/obtenerRegistrosRecepcion')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.obtenerRegistrosRecepcion, wrap, req, res)());

router.route('/obtenerProductosRecepcion')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.obtenerProductosRecepcion, wrap, req, res)());

router.route('/listarProveedores')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.listarProveedores, wrap, req, res)());

router.route('/listar')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.listar, wrap, req, res)());

router.route('/listarOrdenesCompraProveedor')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.listarOrdenesCompraProveedor, wrap, req, res)());

router.route('/listarTransportadoras')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.listarTransportadoras, wrap, req, res)());

router.route('/listarNovedades')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.listarNovedades, wrap, req, res)());

router.route('/listarOrdenesCompras')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.listarOrdenesCompras, wrap, req, res)());

router.route('/listarOrdenes')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.listarOrdenes, wrap, req, res)());

router.route('/listarUndNegocios')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.listarUndNegocios, wrap, req, res)());

router.route('/listarBodegas')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.listarBodegas, wrap, req, res)());

router.route('/listarLaboratorios')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.listarLaboratorios, wrap, req, res)());

router.route('/listarAllProductsOrdenes')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.listarAllProductsOrdenes, wrap, req, res)());

router.route('/listarProductosRecepcionMercancia')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.listarProductosRecepcionMercancia, wrap, req, res)());

router.route('/insertarRecepcionMercancia')
    .post((req: any, res: any) => tcWrapper(OrdenesCompra.insertarRecepcionMercancia, wrap, req, res)());

router.route('/modificarProductosRecepcionMercancia')
    .post((req: any, res: any) => tcWrapper(OrdenesCompra.modificarProductosRecepcionMercancia, wrap, req, res)());

router.route('/finalizarRecepcionMercancia')
    .post((req: any, res: any) => tcWrapper(OrdenesCompra.finalizarRecepcionMercancia, wrap, req, res)());

//-----Nuevas rutas

router.route('/listaDetalleOrdenCompra')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.listaDetalleOrdenCompra, wrap, req, res)());

router.route('/listaProductOrdenes')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.listaProductOrdenes, wrap, req, res)());

router.route('/insertarOrdenCompraDetalle')
    .post((req: any, res: any) => tcWrapper(OrdenesCompra.insertarOrdenCompraDetalle, wrap, req, res)());

router.route('/insertarProductoOrdenCompra')
    .post((req: any, res: any) => tcWrapper(OrdenesCompra.insertarProductoOrdenCompra, wrap, req, res)());

router.route('/updateDetalleOrdenCompra')
    .post((req: any, res: any) => tcWrapper(OrdenesCompra.updateDetalleOrdenCompra, wrap, req, res)());

router.route('/eliminarProductoOrdenCompra')
    .post((req: any, res: any) => tcWrapper(OrdenesCompra.eliminarProductoOrdenCompra, wrap, req, res)());

router.route('/updateEstadoOrdenCompra')
    .post((req: any, res: any) => tcWrapper(OrdenesCompra.updateEstadoOrdenCompra, wrap, req, res)());

router.route('/insertarOrdenCompraLogs')
    .post((req: any, res: any) => tcWrapper(OrdenesCompra.insertarOrdenCompraLogs, wrap, req, res)());

router.route('/listarLogsOrdenesCompras')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.listarLogsOrdenesCompras, wrap, req, res)());

router.route('/generarPdf')
    .post((req: any, res: any) => tcWrapper(OrdenesCompra.generarPdf, wrap, req, res)());

router.route('/listarOrdenCompra')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.listarOrdenCompra, wrap, req, res)());

router.route('/subirArchivoOrdenes')
    .post((req: any, res: any) => tcWrapper(OrdenesCompra.subirArchivoOrdenes, wrap, req, res)())

router.route('/listarObservaciones')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.listarObservaciones, wrap, req, res)())

router.route('/listarDetalleOrdenCompraConNovedades')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.listarDetalleOrdenCompraConNovedades, wrap, req, res)())

router.route('/eliminarNovedad')
    .post((req: any, res: any) => tcWrapper(OrdenesCompra.eliminarNovedad, wrap, req, res)())

router.route('/gestionarNovedades')
    .post((req: any, res: any) => tcWrapper(OrdenesCompra.guardarNovedades, wrap, req, res)())

router.route('/cargarArchivoNovedades')
    .post((req: any, res: any) => tcWrapper(OrdenesCompra.cargarArchivoNovedades, wrap, req, res)())

router.route('/listarArchivoNovedadProducto')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.listarArchivoNovedadProducto, wrap, req, res)())

router.route('/listarArchivosOrden')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.listarArchivosOrden, wrap, req, res)())

router.route('/traerPDFArchivo')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.traerPDFArchivo, wrap, req, res)())

router.route('/enviarCorreo')
    .post((req: any, res: any) => tcWrapper(OrdenesCompra.enviarCorreo, wrap, req, res)())

router.route('/listarOrdenesCompraPendientesByProducto')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.listarOrdenesCompraPendientesByProducto, wrap, req, res)())

router.route('/listarOrdenCompraProveedor')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.listarOrdenCompraProveedor, wrap, req, res)())

router.route('/listarDetalleOrdenCompra')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.listarDetalleOrdenCompra, wrap, req, res)())

router.route('/listarAutorizacionCompras')
    .get((req: any, res: any) => tcWrapper(OrdenesCompra.listarAutorizacionCompras, wrap, req, res)())

router.route('/insertarDetalleOrdenCompra')
    .post((req: any, res: any) => tcWrapper(OrdenesCompra.insertarDetalleOrdenCompra, wrap, req, res)())

router.route('/insertarBodegaMovimientoTmpProducto')
    .post((req: any, res: any) => tcWrapper(OrdenesCompra.insertarBodegaMovimientoTmpProducto, wrap, req, res)())

router.route('/ingresarBodegaMovimientoTmpOrden')
    .post((req: any, res: any) => tcWrapper(OrdenesCompra.ingresarBodegaMovimientoTmpOrden, wrap, req, res)())

router.route('/modificarAutorizacionCompras')
    .post((req: any, res: any) => tcWrapper(OrdenesCompra.modificarAutorizacionCompras, wrap, req, res)())

router.route('/modificarObservacion')
    .post((req: any, res: any) => tcWrapper(OrdenesCompra.modificarObservacion, wrap, req, res)())

router.route('/guardarBodega')
    .post((req: any, res: any) => tcWrapper(OrdenesCompra.guardarBodega, wrap, req, res)())

router.route('/updateRecepcion')
    .post((req: any, res: any) => tcWrapper(OrdenesCompra.updateRecepcion, wrap, req, res)())

router.route('*')
    .get((req: any, res: any) => res.send('Ruta inexistente'));

// module.exports = router;
export default router;
