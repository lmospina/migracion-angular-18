import { Router } from 'express';
import tcWrapper from '../../global_helpers/middlewares/errorHandler';
import I012Controller from '../../sources/documentosbodegas/I012/I012.controller';

const router = Router();
const I012:I012Controller = new I012Controller();
const wrap:object = {ctrl: I012, file: 'I012'};

router.route('/listarClientes')
    .get((req:any, res:any) => tcWrapper(I012.listarClientes, wrap, req, res)());

router.route('/listarFacturas')
    .get((req:any, res:any) => tcWrapper(I012.listarFacturas, wrap, req, res)());

router.route('/listarProductosFacturas')
    .get((req:any, res:any) => tcWrapper(I012.listarProductosFacturas, wrap, req, res)());

router.route('/consultarProductosDevueltos')
    .get((req:any, res:any) => tcWrapper(I012.consultarProductosDevueltos, wrap, req, res)());

router.route('/eliminarItem')
    .post((req:any, res:any) => tcWrapper(I012.eliminarItem, wrap, req, res)());

router.route('/parametrosRetencion')
    .get((req:any, res:any) => tcWrapper(I012.parametrosRetencion, wrap, req, res)());

router.route('/crearDocumento')
    .post((req:any, res:any) => tcWrapper(I012.crearDocumento, wrap, req, res)());
    
router.route('/agregarItem')
    .post((req:any, res:any) => tcWrapper(I012.agregarItem, wrap, req, res)());
    
router.route('/newDocTemporal')
    .post((req:any, res:any) => tcWrapper(I012.newDocTemporal, wrap, req, res)());
    
router.route('/eliminarGetDocTemporal')
    .post((req:any, res:any) => tcWrapper(I012.eliminarGetDocTemporal, wrap, req, res)());

router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

export default router;
