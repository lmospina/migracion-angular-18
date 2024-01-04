import { Router } from 'express';
import ValidacionDespachosController from '../sources/validacionDespachos/validacionDespachos.controller';
// import TercerosController from '../sources/terceros/terceros.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const validacionD:ValidacionDespachosController = new ValidacionDespachosController();
// const terceros:TercerosController = new TercerosController();
const wrap:object = {ctrl: validacionD, file: 'validacionD'};

router.route('/listarTransportadoras')
    .get((req:any, res:any) => tcWrapper(validacionD.listarTransportadoras, wrap, req, res)());

router.route('/listarRegistroEntrada')
    .get((req:any, res:any) => tcWrapper(validacionD.listarRegistroEntrada, wrap, req, res)());

router.route('/listarTerceros')
    .get((req:any, res:any) => tcWrapper(validacionD.listarTerceros, wrap, req, res)());

router.route('/listarPrefijosEspecialEmpresa')
    .get((req:any, res:any) => tcWrapper(validacionD.listarPrefijosEspecialEmpresa, wrap, req, res)());

router.route('/registroEntrada')
    .post((req:any, res:any) => tcWrapper(validacionD.registroEntrada, wrap, req, res)());


router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

// module.exports = router;
    export default router;
