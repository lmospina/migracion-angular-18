import { Router } from 'express';
import notasProveedoresController from '../sources/notasProveedores/notasProveedores.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const notasProveedores:notasProveedoresController = new notasProveedoresController();
const wrap:object = {ctrl: notasProveedores, file: 'notasProveedores'};


router.route('/listarNotasProveedor')
    .get((req:any, res:any) => tcWrapper(notasProveedores.listarNotasProveedor, wrap, req, res)());

router.route('/crearNotaTemporal')
    .post((req:any, res:any) => tcWrapper(notasProveedores.crearNotaTemporal, wrap, req, res)());

// router.route('/despacharPlanilla')
//     .post((req:any, res:any) => tcWrapper(planillasDespacho.despacharPlanilla, wrap, req, res)());


router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

// module.exports = router;
export default router;
