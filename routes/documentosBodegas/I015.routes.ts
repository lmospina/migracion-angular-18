import { Router } from 'express';
import tcWrapper from '../../global_helpers/middlewares/errorHandler';
import I015Controller from '../../sources/documentosbodegas/I015/I015.controller';

const router = Router();
const I015:I015Controller = new I015Controller();
const wrap:object = {ctrl: I015, file: 'I015'};


router.route('/listarBodegas')
    .get((req: any, res: any) => tcWrapper(I015.listarBodegas, wrap, req, res)());

router.route('/listarTraslados')
    .get((req: any, res: any) => tcWrapper(I015.listarTraslados, wrap, req, res)());

router.route('/listarProductosTraslados')
    .get((req: any, res: any) => tcWrapper(I015.listarProductosTraslados, wrap, req, res)());

router.route('/listarProductosValidados')
    .get((req: any, res: any) => tcWrapper(I015.listarProductosValidados, wrap, req, res)());

router.route('/guardarNewDocTmp')
    .post((req: any, res: any) => tcWrapper(I015.guardarNewDocTmp, wrap, req, res)());

router.route('/guardarProductoTmp')
    .post((req: any, res: any) => tcWrapper(I015.guardarProductoTmp, wrap, req, res)());

router.route('/eliminarItem')
    .post((req: any, res: any) => tcWrapper(I015.eliminarItem, wrap, req, res)());

router.route('/eliminarGetDocTemporal')
    .post((req: any, res: any) => tcWrapper(I015.eliminarGetDocTemporal, wrap, req, res)());

router.route('/crearDocumento')
    .post((req: any, res: any) => tcWrapper(I015.crearDocumento, wrap, req, res)());

router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));


export default router;
