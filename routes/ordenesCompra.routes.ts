import { Router } from 'express';
import OrdenesCompraController from '../sources/ordenesCompra/ordenesCompra.controller';
import AuthenticationController from '../sources/authentication/authentication.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const OrdenesCompra:OrdenesCompraController = new OrdenesCompraController();
const wrap:object = {ctrl: OrdenesCompra, file: 'OrdenesCompra'};
const Authentication:AuthenticationController = new AuthenticationController();

router.route('/ejemplo')
    .get((req:any, res:any) => tcWrapper(OrdenesCompra.ejemplo, wrap, req, res)());

router.route('/obtenerRegistrosRecepcion')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => tcWrapper(OrdenesCompra.obtenerRegistrosRecepcion, wrap, req, res)());

router.route('/obtenerProductosRecepcion')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => tcWrapper(OrdenesCompra.obtenerProductosRecepcion, wrap, req, res)());

router.route('/modificarProductoRecepcion')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => tcWrapper(OrdenesCompra.modificarProductoRecepcion, wrap, req, res)());

router.route('/finalizarProductoRecepcion')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => tcWrapper(OrdenesCompra.finalizarProductoRecepcion, wrap, req, res)());

router.route('/registrarRecepcionMercancia')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => tcWrapper(OrdenesCompra.registrarRecepcionMercancia, wrap, req, res)());

router.route('/listarProveedores')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => tcWrapper(OrdenesCompra.listarProveedores, wrap, req, res)());

router.route('/listarTransportadoras')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => tcWrapper(OrdenesCompra.listarTransportadoras, wrap, req, res)());

router.route('/listarNovedades')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => tcWrapper(OrdenesCompra.listarNovedades, wrap, req, res)());

// router.route('/listaDetalleOrdenCompraProductos')
//     .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
//     (req:any, res:any) => OrdenesCompra.listaDetalleOrdenCompraProductos(req, res));

router.route('/listarOrdenesCompras')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => tcWrapper(OrdenesCompra.listarOrdenesCompras, wrap, req, res)());

router.route('/listarOrdenes')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => tcWrapper(OrdenesCompra.listarOrdenes, wrap, req, res)());

router.route('/listarUndNegocios')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => tcWrapper(OrdenesCompra.listarUndNegocios, wrap, req, res)());

router.route('/listarBodegas')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => tcWrapper(OrdenesCompra.listarBodegas, wrap, req, res)());

router.route('/listarLaboratorios')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => tcWrapper(OrdenesCompra.listarLaboratorios, wrap, req, res)());

router.route('/listarAllProductsOrdenes')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => tcWrapper(OrdenesCompra.listarAllProductsOrdenes, wrap, req, res)());

//-----Nuevas rutas

router.route('/listaDetalleOrdenCompra')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => tcWrapper(OrdenesCompra.listaDetalleOrdenCompra, wrap, req, res)());

router.route('/listaProductOrdenes')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => tcWrapper(OrdenesCompra.listaProductOrdenes, wrap, req, res)());

router.route('/insertarOrdenCompraDetalle')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => tcWrapper(OrdenesCompra.insertarOrdenCompraDetalle, wrap, req, res)());

router.route('/insertarProductoOrdenCompra')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) =>tcWrapper(OrdenesCompra.insertarProductoOrdenCompra, wrap, req, res)());

router.route('/updateProductoOrdenCompra')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => tcWrapper(OrdenesCompra.updateProductoOrdenCompra, wrap, req, res)());

router.route('/eliminarProductoOrdenCompra')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) =>tcWrapper(OrdenesCompra.eliminarProductoOrdenCompra, wrap, req, res)());

router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

// module.exports = router;
    export default router;
