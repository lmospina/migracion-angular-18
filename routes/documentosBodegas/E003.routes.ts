import { Router } from 'express';
import tcWrapper from '../../global_helpers/middlewares/errorHandler';
import E003Controller from '../../sources/documentosbodegas/E003/E003.controller'

const router = Router();
const E003:E003Controller = new E003Controller();
const wrap:object = {ctrl: E003, file: 'E003'};

router.route('/newDocTemporal')
    .post((req:any, res:any) => tcWrapper(E003.newDocTemporal, wrap, req, res)());

router.route('/agregarItem')
    .post((req:any, res:any) => tcWrapper(E003.agregarItem, wrap, req, res)());

router.route('/verificarAutorizacion')
    .get((req:any, res:any) => tcWrapper(E003.verificarAutorizacion, wrap, req, res)())

router.route('/eliminarAutorizacionCI/:id')
    .put((req:any, res:any) => tcWrapper(E003.eliminarAutorizacionCI, wrap, req, res)())
// router.route('/getTipoProducto')
//     .get((req:any, res:any) => tcWrapper(E003.getTipoProducto, wrap, req, res)());

// router.route('/crearDocumento')
//     .post((req:any, res:any) => tcWrapper(E003.crearDocumento, wrap, req, res)());

router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

export default router;
