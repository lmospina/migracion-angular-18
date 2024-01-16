import { Router } from 'express';
import ValidacionDespachosController from '../sources/validacionDespachos/validacionDespachos.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const validacionD:ValidacionDespachosController = new ValidacionDespachosController();
const wrap:object = {ctrl: validacionD, file: 'validacionD'};

router.route('/listarTransportadoras')
    .get((req:any, res:any) => tcWrapper(validacionD.listarTransportadoras, wrap, req, res)());

router.route('/listarRegistroEntrada')
    .get((req:any, res:any) => tcWrapper(validacionD.listarRegistroEntrada, wrap, req, res)());

router.route('/listarTerceros')
    .get((req:any, res:any) => tcWrapper(validacionD.listarTerceros, wrap, req, res)());

router.route('/listarPrefijosEspecialEmpresa')
    .get((req:any, res:any) => tcWrapper(validacionD.listarPrefijosEspecialEmpresa, wrap, req, res)());

router.route('/listarCiudadesPais')
    .get((req:any, res:any) => tcWrapper(validacionD.listarCiudadesPais, wrap, req, res)());

router.route('/listarRegistroSalida')
    .get((req:any, res:any) => tcWrapper(validacionD.listarRegistroSalida, wrap, req, res)());

router.route('/listarEmpresas')
    .get((req:any, res:any) => tcWrapper(validacionD.listarEmpresas, wrap, req, res)());

router.route('/listarDespachosAprobados')
    .post((req:any, res:any) => tcWrapper(validacionD.listarDespachosAprobados, wrap, req, res)());

router.route('/consultarDocumentosPlanillaDespachoDetalle')
    .post((req:any, res:any) => tcWrapper(validacionD.consultarDocumentosPlanillaDespachoDetalle, wrap, req, res)());

router.route('/registroEntrada')
    .post((req:any, res:any) => tcWrapper(validacionD.registroEntrada, wrap, req, res)());

router.route('/modificarRegistroEntradaBodega')
    .post((req:any, res:any) => tcWrapper(validacionD.modificarRegistroEntradaBodega, wrap, req, res)());

router.route('/registroSalidaBodega')
    .post((req:any, res:any) => tcWrapper(validacionD.registroSalidaBodega, wrap, req, res)());


router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

// module.exports = router;
    export default router;
