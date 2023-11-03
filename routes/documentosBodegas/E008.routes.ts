import { Router } from 'express';
import E008Controller from '../../sources/documentosbodegas/E008/E008.controller';
import tcWrapper from '../../global_helpers/middlewares/errorHandler';

const router = Router();
const e008Controller:E008Controller = new E008Controller();
const wrap:object = {ctrl: E008Controller, file: 'planillasDespacho'};

router.route('/reportePlanillaDespachoPedido')
    .get((req:any, res:any) => tcWrapper(E008Controller.imprimirDocumentoDespacho, wrap, req, res)());


router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

// module.exports = router;
    export default router;
