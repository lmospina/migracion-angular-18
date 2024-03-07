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


router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

// module.exports = router;
    export default router;
