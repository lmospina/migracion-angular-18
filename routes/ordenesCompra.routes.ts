import { Router } from 'express';
import OrdenesCompraController from '../sources/ordenesCompra/ordenesCompra.controller';
import AuthenticationController from '../sources/authentication/authentication.controller';

const router = Router();
const OrdenesCompra:OrdenesCompraController = new OrdenesCompraController();
const Authentication:AuthenticationController = new AuthenticationController();

router.route('/ejemplo')
    .get((req:any, res:any) => OrdenesCompra.ejemplo(req, res));

router.route('/obtenerRegistrosRecepcion')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => OrdenesCompra.obtenerRegistrosRecepcion(req, res)); 

router.route('/obtenerProductosRecepcion')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => OrdenesCompra.obtenerProductosRecepcion(req, res)); 

router.route('/modificarProductoRecepcion')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => OrdenesCompra.modificarProductoRecepcion(req, res)); 

router.route('/finalizarProductoRecepcion')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => OrdenesCompra.finalizarProductoRecepcion(req, res)); 

router.route('/registrarRecepcionMercancia')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => OrdenesCompra.registrarRecepcionMercancia(req, res)); 

router.route('/listarProveedores')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => OrdenesCompra.listarProveedores(req, res));
    
router.route('/listarTransportadoras')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => OrdenesCompra.listarTransportadoras(req, res));

router.route('/listarNovedades')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => OrdenesCompra.listarNovedades(req, res));

// router.route('/listaDetalleOrdenCompraProductos')
//     .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
//     (req:any, res:any) => OrdenesCompra.listaDetalleOrdenCompraProductos(req, res));

router.route('/listarOrdenesCompras')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => OrdenesCompra.listarOrdenesCompras(req, res));

router.route('/listarOrdenes')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => OrdenesCompra.listarOrdenes(req, res));

router.route('/listarUndNegocios')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => OrdenesCompra.listarUndNegocios(req, res));

router.route('/listarBodegas')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => OrdenesCompra.listarBodegas(req, res));

router.route('/listarLaboratorios')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => OrdenesCompra.listarLaboratorios(req, res));

router.route('/listarAllProductsOrdenes')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => OrdenesCompra.listarAllProductsOrdenes(req, res));

//-----Nuevas rutas

router.route('/listaDetalleOrdenCompra')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => OrdenesCompra.listaDetalleOrdenCompra(req, res));

router.route('/listaProductOrdenes')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => OrdenesCompra.listaProductOrdenes(req, res));

router.route('/insertarOrdenCompraDetalle')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => OrdenesCompra.insertarOrdenCompraDetalle(req, res));

router.route('/insertarProductoOrdenCompra')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => OrdenesCompra.insertarProductoOrdenCompra(req, res));

router.route('/updateProductoOrdenCompra')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => OrdenesCompra.updateProductoOrdenCompra(req, res));  

router.route('/eliminarProductoOrdenCompra')
    .get((req:any, res:any, next:any) => Authentication.validarSesion(req,res,next),
    (req:any, res:any) => OrdenesCompra.eliminarProductoOrdenCompra(req, res));

router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

// module.exports = router;
export default router;