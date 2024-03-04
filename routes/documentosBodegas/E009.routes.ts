import { Router } from 'express';
import tcWrapper from '../../global_helpers/middlewares/errorHandler';
import E009Controller from '../../sources/documentosbodegas/E009/E009.controller'

const router = Router();
const E009:E009Controller = new E009Controller();
const wrap:object = {ctrl: E009, file: 'E009'};



router.route('/listarBodegas')
    .get((req:any, res:any) => tcWrapper(E009.listarBodegas, wrap, req, res)());

router.route('/consultarDetalleDevolucion')
    .get((req:any, res:any) => tcWrapper(E009.consultarDetalleDevolucion, wrap, req, res)());

router.route('/listarBodegaId')
    .get((req:any, res:any) => tcWrapper(E009.listarBodegaId, wrap, req, res)());

router.route('/newDocTemporal')
    .post((req:any, res:any) => tcWrapper(E009.newDocTemporal, wrap, req, res)());

router.route('/agregarItem')
    .post((req:any, res:any) => tcWrapper(E009.agregarItem, wrap, req, res)());

router.route('/getTipoProducto')
    .get((req:any, res:any) => tcWrapper(E009.getTipoProducto, wrap, req, res)());

router.route('/crearDocumento')
    .post((req:any, res:any) => tcWrapper(E009.crearDocumento, wrap, req, res)());

router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

export default router;
