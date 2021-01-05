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

router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

export default router;
