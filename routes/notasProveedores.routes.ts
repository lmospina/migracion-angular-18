import { Router } from 'express';
import notasProveedoresController from '../sources/notasProveedores/notasProveedores.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const notasProveedores:notasProveedoresController = new notasProveedoresController();
const wrap:object = {ctrl: notasProveedores, file: 'notasProveedores'};


router.route('/listarNotasProveedor')
    .get((req:any, res:any) => tcWrapper(notasProveedores.listarNotasProveedor, wrap, req, res)());

router.route('/parametrosRetencion')
    .post((req:any, res:any) => tcWrapper(notasProveedores.parametrosRetencion, wrap, req, res)());

router.route('/crearNotaTemporal')
    .post((req:any, res:any) => tcWrapper(notasProveedores.crearNotaTemporal, wrap, req, res)());

router.route('/agregarDetalleTemporal')
    .post((req:any, res:any) => tcWrapper(notasProveedores.agregarDetalleTemporal, wrap, req, res)());

router.route('/eliminarProductoTemporal')
    .post((req:any, res:any) => tcWrapper(notasProveedores.eliminarProductoTemporal, wrap, req, res)());

router.route('/crearNota')
    .post((req:any, res:any) => tcWrapper(notasProveedores.crearNota, wrap, req, res)());

router.route('/verNotasFactura')
    .post((req:any, res:any) => tcWrapper(notasProveedores.verNotasFactura, wrap, req, res)());

router.route('/imprimirNota')
    .post((req:any, res:any) => tcWrapper(notasProveedores.imprimirNota, wrap, req, res)());

// router.route('/despacharPlanilla')
//     .post((req:any, res:any) => tcWrapper(planillasDespacho.despacharPlanilla, wrap, req, res)());


router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

// module.exports = router;
export default router;
