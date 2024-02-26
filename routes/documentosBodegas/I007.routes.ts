import { Router } from 'express';
import tcWrapper from '../../global_helpers/middlewares/errorHandler';
import I007Controller from '../../sources/documentosbodegas/I007/I007.controller';

const router = Router();
const I007:I007Controller = new I007Controller();
const wrap:object = {ctrl: I007, file: 'I007'};

router.route('/listarTerceros')
    .get((req:any, res:any) => tcWrapper(I007.listarTerceros, wrap, req, res)());

router.route('/listarPrestamos')
    .get((req:any, res:any) => tcWrapper(I007.listarPrestamos, wrap, req, res)());

router.route('/listarPrefijosIngresos')
    .get((req:any, res:any) => tcWrapper(I007.listarPrefijosIngresos, wrap, req, res)());

router.route('/validarIngresoProveedor')
    .get((req:any, res:any) => tcWrapper(I007.validarIngresoProveedor, wrap, req, res)());

router.route('/crearDocumento')
    .post((req:any, res:any) => tcWrapper(I007.crearDocumento, wrap, req, res)());

router.route('/newDocTemporal')
    .post((req:any, res:any) => tcWrapper(I007.newDocTemporal, wrap, req, res)());

router.route('/agregarItem')
    .post((req:any, res:any) => tcWrapper(I007.agregarItem, wrap, req, res)());


router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

// module.exports = router;
export default router;


