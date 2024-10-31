import { Router } from 'express';
import tcWrapper from '../../global_helpers/middlewares/errorHandler';
import I003Controller from '../../sources/documentosbodegas/I003/I003.controller'

const router = Router();
const I003:I003Controller = new I003Controller();
const wrap:object = {ctrl: I003, file: 'I003'};

router.route('/newDocTemporal')
    .post((req:any, res:any) => tcWrapper(I003.newDocTemporal, wrap, req, res)());

router.route('/agregarItem')
    .post((req:any, res:any) => tcWrapper(I003.agregarItem, wrap, req, res)());

router.route('/verificarAutorizacion')
    .get((req:any, res:any) => tcWrapper(I003.verificarAutorizacion, wrap, req, res)())

router.route('/eliminarAutorizacionCI/:id')
    .put((req:any, res:any) => tcWrapper(I003.eliminarAutorizacionCI, wrap, req, res)())
// router.route('/getTipoProducto')
//     .get((req:any, res:any) => tcWrapper(I003.getTipoProducto, wrap, req, res)());

router.route('/crearDocumento')
    .post((req:any, res:any) => tcWrapper(I003.crearDocumento, wrap, req, res)());

router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

export default router;

//EDITAR Y CREAR CONTROLLER, HELPER Y QUERY
