import { Router } from 'express';
import tcWrapper from '../global_helpers/middlewares/errorHandler';
import AutorizacionesAjusteController from '../sources/autorizacionesAjuste/autorizacionesAjuste.controller';

const router = Router();
const autorizacionesAjuste:AutorizacionesAjusteController = new AutorizacionesAjusteController();
const wrap:object = {ctrl: autorizacionesAjuste, file: 'autorizacionesAjuste'};

router.route('/obtenerDocumentosPorAutorizar')
    .get((req:any, res:any) => tcWrapper(autorizacionesAjuste.obtenerDocumentosPorAutorizar, wrap, req, res)());
router.route('/obtenerPermisoAutorizacionAjuste')
    .get((req:any, res:any) => tcWrapper(autorizacionesAjuste.obtenerPermisoAutorizacionAjuste, wrap, req, res)());
router.route('/consultarItemsDocumento')
    .get((req:any, res:any) => tcWrapper(autorizacionesAjuste.consultarItemsDocumento, wrap, req, res)());
router.route('/autorizarDocumento')
    .post((req:any, res:any) => tcWrapper(autorizacionesAjuste.autorizarDocumento, wrap, req, res)());

router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

export default router;
