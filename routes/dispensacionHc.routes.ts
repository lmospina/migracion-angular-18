import { Router } from 'express';
// import documentosbodegasController from '../sources/documentosbodegas/documentosbodegas.controller';
import dispensacionHCController from '../sources/dispensacionHC/dispensacionHC.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';


const router = Router();
const dispensacionHC: dispensacionHCController = new dispensacionHCController();
const wrap: object = { ctrl: dispensacionHC, file: 'dispensacionHC' };

router.route('/listarTipoDocumento')
    .get((req: any, res: any) => tcWrapper(dispensacionHC.listarTipoDocumento, wrap, req, res)());
    
router.route('/esUsuarioFarmaciaApoyo')
        .get((req: any, res: any) => tcWrapper(dispensacionHC.esUsuarioFarmaciaApoyo, wrap, req, res)());

router.route('/esFormulaFarmaciaApoyo')
        .get((req: any, res: any) => tcWrapper(dispensacionHC.esFormulaFarmaciaApoyo, wrap, req, res)());

router.route('/listarFormulas')
    .get((req: any, res: any) => tcWrapper(dispensacionHC.listarFormulas, wrap, req, res)());

router.route('/listarMedicamentosFormulados')
    .get((req: any, res: any) => tcWrapper(dispensacionHC.listarMedicamentosFormulados, wrap, req, res)());

router.route('/consultarProductoTemporal')
    .get((req: any, res: any) => tcWrapper(dispensacionHC.consultarProductoTemporal, wrap, req, res)());

router.route('/eliminarTemporalFormula')
    .post((req: any, res: any) => tcWrapper(dispensacionHC.eliminarTemporalFormula, wrap, req, res)());

router.route('/cantidadProductoTemporal')
    .get((req: any, res: any) => tcWrapper(dispensacionHC.cantidadProductoTemporal, wrap, req, res)());

router.route('/existenciasBodegas')
    .get((req: any, res: any) => tcWrapper(dispensacionHC.existenciasBodegas, wrap, req, res)());

router.route('/autorizarDispensacionMedicamento')
    .post((req: any, res: any) => tcWrapper(dispensacionHC.autorizarDispensacionMedicamento, wrap, req, res)());

router.route('/listarMedicamentosFormuladosPendientes')
    .get((req: any, res: any) => tcWrapper(dispensacionHC.listarMedicamentosFormuladosPendientes, wrap, req, res)());

router.route('/temporalLotes')
    .post((req: any, res: any) => tcWrapper(dispensacionHC.temporalLotes, wrap, req, res)());

router.route('/listarTipoFormula')
    .get((req: any, res: any) => tcWrapper(dispensacionHC.listarTipoFormula, wrap, req, res)());

router.route('/guardarTodoPendiente')
    .post((req: any, res: any) => tcWrapper(dispensacionHC.guardarTodoPendiente, wrap, req, res)());

router.route('/dispensacionNormal')
    .post((req: any, res: any) => tcWrapper(dispensacionHC.dispensacionNormal, wrap, req, res)());

router.route('/dispensacionPendientes')
    .post((req: any, res: any) => tcWrapper(dispensacionHC.dispensacionPendientes, wrap, req, res)());

router.route('*')
    .get((req: any, res: any) => res.send('Ruta inexistente'));

// module.exports = router;
export default router;
