import { Router } from 'express';
import PlanillasDespachoController from '../sources/planillasDespacho/planillasDespacho.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const planillasDespacho:PlanillasDespachoController = new PlanillasDespachoController();
const wrap:object = {ctrl: planillasDespacho, file: 'planillasDespacho'};

router.route('/reportePlanillaDespachoPedido')
    .get((req:any, res:any) => tcWrapper(planillasDespacho.reportePlanillaDespachoPedido, wrap, req, res)());

router.route('/listarPlanillasDespachos')
    .get((req:any, res:any) => tcWrapper(planillasDespacho.listarPlanillasDespachos, wrap, req, res)());

router.route('/listarTransportadoras')
    .get((req:any, res:any) => tcWrapper(planillasDespacho.listarTransportadoras, wrap, req, res)());

router.route('/consultarDocumentosPlanillaDespacho')
    .get((req:any, res:any) => tcWrapper(planillasDespacho.consultarDocumentosPlanillaDespacho, wrap, req, res)());

router.route('/listarCentrosUtilidadbodega')
    .get((req:any, res:any) => tcWrapper(planillasDespacho.listarCentrosUtilidadbodega, wrap, req, res)());

router.route('/listarClientesCiudad')
    .get((req:any, res:any) => tcWrapper(planillasDespacho.listarClientesCiudad, wrap, req, res)());

router.route('/listarDocumentosOtrasSalidas')
    .get((req:any, res:any) => tcWrapper(planillasDespacho.listarDocumentosOtrasSalidas, wrap, req, res)());

router.route('/documentosDespachosPorFarmacia')
    .get((req:any, res:any) => tcWrapper(planillasDespacho.documentosDespachosPorFarmacia, wrap, req, res)());

router.route('/documentosDespachosPorCliente')
    .get((req:any, res:any) => tcWrapper(planillasDespacho.documentosDespachosPorCliente, wrap, req, res)());

router.route('/listarNumeroPrefijoOtrasSalidas')
    .get((req:any, res:any) => tcWrapper(planillasDespacho.listarNumeroPrefijoOtrasSalidas, wrap, req, res)());

router.route('/listarFarmaciasTerceros')
    .get((req:any, res:any) => tcWrapper(planillasDespacho.listarFarmaciasTerceros, wrap, req, res)());

router.route('/listarCentrosUtilidadbodegaClientes')
    .get((req:any, res:any) => tcWrapper(planillasDespacho.listarCentrosUtilidadbodegaClientes, wrap, req, res)());

router.route('/listarFarmaciasTercerosBodegas')
    .get((req:any, res:any) => tcWrapper(planillasDespacho.listarFarmaciasTercerosBodegas, wrap, req, res)());

router.route('/consultarCantidadCajaNevera')
    .get((req:any, res:any) => tcWrapper(planillasDespacho.consultarCantidadCajaNevera, wrap, req, res)());

router.route('/listarRutas')
    .get((req:any, res:any) => tcWrapper(planillasDespacho.listarRutas, wrap, req, res)());

router.route('/generarPlanillaDespacho')
    .post((req:any, res:any) => tcWrapper(planillasDespacho.generarPlanillaDespacho, wrap, req, res)());

router.route('/ingresarDocumentosPlanillaDespacho')
    .post((req:any, res:any) => tcWrapper(planillasDespacho.ingresarDocumentosPlanillaDespacho, wrap, req, res)());

router.route('/modificarLioDocumento')
    .post((req:any, res:any) => tcWrapper(planillasDespacho.modificarLioDocumento, wrap, req, res)());

router.route('/gestionarLios')
    .post((req:any, res:any) => tcWrapper(planillasDespacho.gestionarLios, wrap, req, res)());

router.route('/eliminarDocumentoPlanilla')
    .post((req:any, res:any) => tcWrapper(planillasDespacho.eliminarDocumentoPlanilla, wrap, req, res)());

router.route('/reportePlanillaDespacho')
    .post((req:any, res:any) => tcWrapper(planillasDespacho.reportePlanillaDespacho, wrap, req, res)());

router.route('/despacharPlanilla')
    .post((req:any, res:any) => tcWrapper(planillasDespacho.despacharPlanilla, wrap, req, res)());

router.route('/modificarDocumentoPlanilla')
    .post((req:any, res:any) => tcWrapper(planillasDespacho.modificarDocumentoPlanilla, wrap, req, res)());

router.route('/modificarPlanilla')
    .post((req:any, res:any) => tcWrapper(planillasDespacho.modificarPlanilla, wrap, req, res)());

router.route('/insertarRutas')
    .post((req:any, res:any) => tcWrapper(planillasDespacho.insertarRutas, wrap, req, res)());

router.route('/desactivarEstadoRutas')
    .post((req:any, res:any) => tcWrapper(planillasDespacho.desactivarEstadoRutas, wrap, req, res)());


router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

// module.exports = router;
    export default router;
