import { Router } from 'express';
import tcWrapper from '../../global_helpers/middlewares/errorHandler';
import I008Controller from '../../sources/documentosbodegas/I008/I008.controller';


const router = Router();
const I008:I008Controller = new I008Controller();
const wrap:object = {ctrl: I008, file: 'I008'};


router.route('/listarTraslados')
    .get((req:any, res:any) => tcWrapper(I008.listarTraslados, wrap, req, res)());

router.route('/listarProductosTraslados')
    .get((req:any, res:any) => tcWrapper(I008.listarProductosTraslados, wrap, req, res)());

router.route('/listarProductosValidados')
    .get((req:any, res:any) => tcWrapper(I008.listarProductosValidados, wrap, req, res)());

router.route('/nuevoDocTemporal')
    .post((req:any, res:any) => tcWrapper(I008.nuevoDocTemporal, wrap, req, res)());

router.route('/agregarItem')
    .post((req:any, res:any) => tcWrapper(I008.agregarItem, wrap, req, res)());

router.route('/eliminarItem')
    .post((req:any, res:any) => tcWrapper(I008.eliminarItem, wrap, req, res)());

router.route('/crearDocumento')
    .post((req:any, res:any) => tcWrapper(I008.crearDocumento, wrap, req, res)());

router.route('/eliminarDocTmp')
    .post((req:any, res:any) => tcWrapper(I008.eliminarDocTmp, wrap, req, res)());

router.route('/consultarTrasladoPorDocumento')
    .get((req:any, res:any) => tcWrapper(I008.consultarTrasladoPorDocumento, wrap, req, res)());

router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));


export default router;
