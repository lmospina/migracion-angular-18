import { Router } from 'express';
import ValidacionDespachosController from '../sources/validacionDespachos/validacionDespachos.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const validacionD:ValidacionDespachosController = new ValidacionDespachosController();
const wrap:object = {ctrl: validacionD, file: 'validacionD'};

router.route('/listarTransportadoras')
    .get((req:any, res:any) => tcWrapper(validacionD.listarTransportadoras, wrap, req, res)());


router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

// module.exports = router;
    export default router;
