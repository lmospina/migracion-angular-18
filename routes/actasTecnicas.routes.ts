import { Router } from 'express';
import ActasTecnicasController from '../sources/actasTecnicas/actasTecnicas.controller';
import AuthenticationController from '../sources/authentication/authentication.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
// const OrdenesCompra:OrdenesCompraController = new OrdenesCompraController();
const ActasTecnicas: ActasTecnicasController = new ActasTecnicasController();
const wrap:object = {ctrl: ActasTecnicas, file: 'ActasTecnicas'};
const Authentication: AuthenticationController = new AuthenticationController();

// router.route('/ejemplo')
//     .get((req:any, res:any) => OrdenesCompra.ejemplo(req, res));


router.route('/listarProveedores')
    .get((req: any, res: any) => tcWrapper(ActasTecnicas.listarProveedores, wrap, req, res)());

router.route('/listarActasTecnicas')
    .get((req: any, res: any) => tcWrapper(ActasTecnicas.listarActasTecnicas, wrap, req, res)());

router.route('/listarDetalleOrden')
    .get((req: any, res: any) => tcWrapper(ActasTecnicas.listarDetalleOrden, wrap, req, res)());

router.route('/listarProducto')
    .get((req: any, res: any) => tcWrapper(ActasTecnicas.listarProducto, wrap, req, res)());

router.route('/guardarActa')
    .post((req: any, res: any) => tcWrapper(ActasTecnicas.guardarActa, wrap, req, res)());

router.route('/getProductoActaTecnica')
    .get((req: any, res: any) => tcWrapper(ActasTecnicas.getProductoActaTecnica, wrap, req, res)());

router.route('/generarPdf')
    .post((req: any, res: any) => tcWrapper(ActasTecnicas.generarPdf, wrap, req, res)());


// module.exports = router;
export default router;