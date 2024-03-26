import { Router } from 'express';
import tcWrapper from '../../global_helpers/middlewares/errorHandler';
import E017Controller from '../../sources/documentosbodegas/E017/E017.controller';

const router = Router();
const E017:E017Controller = new E017Controller();
const wrap:object = {ctrl: E017, file: 'E017'};


router.route('/listarBodegas')
    .get((req: any, res: any) => tcWrapper(E017.listarBodegas, wrap, req, res)());

router.route('/consultarProductosTraslados')
    .get((req: any, res: any) => tcWrapper(E017.consultarProductosTraslados, wrap, req, res)());

router.route('/agregarItem')
    .post((req: any, res: any) => tcWrapper(E017.agregarItem, wrap, req, res)());

router.route('/newDocTemporal')
    .post((req: any, res: any) => tcWrapper(E017.newDocTemporal, wrap, req, res)());

router.route('/crearDocumento')
    .post((req: any, res: any) => tcWrapper(E017.crearDocumento, wrap, req, res)());

router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));


export default router;
