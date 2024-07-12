import { Router } from 'express';
import E008Controller from '../../sources/documentosbodegas/E008/E008.controller';
import tcWrapper from '../../global_helpers/middlewares/errorHandler';

const router = Router();
const e008Controller:E008Controller = new E008Controller();
const wrap:object = {ctrl: e008Controller, file: 'E008'};

router.route('/imprimirDocumentoDespacho')
    .get((req:any, res:any) => tcWrapper(e008Controller.imprimirDocumentoDespacho, wrap, req, res)());

router.route('/detalleDocumentoAuditado')
    .get((req:any, res:any) => tcWrapper(e008Controller.detalleDocumentoAuditado, wrap, req, res)());


router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

// module.exports = router;
export default router;
