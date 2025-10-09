import { Router } from 'express';
// import documentosbodegasController from '../sources/documentosbodegas/documentosbodegas.controller';
import dispensacionHCController from '../sources/dispensacionHC/dispensacionHC.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';


const router = Router();
const dispensacionHC: dispensacionHCController = new dispensacionHCController();
const wrap: object = { ctrl: dispensacionHC, file: 'dispensacionHC' };

router.route('/listarTipoDocumento')
    .get((req: any, res: any) => tcWrapper(dispensacionHC.listarTipoDocumento, wrap, req, res)());
    
router.route('/listarFarmaciasApoyo')
        .get((req: any, res: any) => tcWrapper(dispensacionHC.listarFarmaciasApoyo, wrap, req, res)());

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

router.route('/validarTiempoDispensacion')
    .get((req: any, res: any) => tcWrapper(dispensacionHC.validarTiempoDispensacion, wrap, req, res)());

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

router.route('/listarFormulasPendientes')
    .get((req: any, res: any) => tcWrapper(dispensacionHC.listarFormulasPendientes, wrap, req, res)());

router.route('/descartarProductoPendiente')
    .post((req: any, res: any) => tcWrapper(dispensacionHC.descartarProductoPendiente, wrap, req, res)());

router.route('/listarFormulasDomicilios')
    .get((req: any, res: any) => tcWrapper(dispensacionHC.listarFormulasDomicilios, wrap, req, res)());

router.route('/consultarMovimientoFormulasPaciente')
    .get((req: any, res: any) => tcWrapper(dispensacionHC.consultarMovimientoFormulasPaciente, wrap, req, res)());

router.route('/cancelarDomicilioJustify')
    .post((req: any, res: any) => tcWrapper(dispensacionHC.cancelarDomicilioJustify, wrap, req, res)());

router.route('/asignarPendientesFarmaciaApoyo')
    .post((req: any, res: any) => tcWrapper(dispensacionHC.asignarPendientesFarmaciaApoyo, wrap, req, res)());

router.route('/obtenerBodegasFD')
    .get((req: any, res: any) => tcWrapper(dispensacionHC.obtenerBodegasFD, wrap, req, res)());

router.route('/registrarEvento')
    .post((req: any, res: any) => tcWrapper(dispensacionHC.registrarEvento, wrap, req, res)());

router.route('/ajustarNumeroEntregaFormula')
    .post((req: any, res: any) => tcWrapper(dispensacionHC.ajustarNumeroEntregaFormula, wrap, req, res)());

router.route('/generarPDfPendientes')
    .post((req: any, res: any) => tcWrapper(dispensacionHC.generarPDfPendientes, wrap, req, res)());

router.route('/listarMedicamentosDispensados')
    .get((req: any, res: any) => tcWrapper(dispensacionHC.listarMedicamentosDispensados, wrap, req, res)());

router.route('/listarTodoMedicamentosDispensados')
    .post((req: any, res: any) => tcWrapper(dispensacionHC.listarTodoMedicamentosDispensados, wrap, req, res)());

router.route('/buscarBarrios')
    .get((req: any, res: any) => tcWrapper(dispensacionHC.buscarBarrios, wrap, req, res)());

router.route('/listarMedicamentosBloqueados')
    .get((req: any, res: any) => tcWrapper(dispensacionHC.listarMedicamentosBloqueados, wrap, req, res)());

router.route('/listarFormulaUtimaEntrega')
    .get((req: any, res: any) => tcWrapper(dispensacionHC.listarFormulaUtimaEntrega, wrap, req, res)());

router.route('/anularEntrega')
    .post((req: any, res: any) => tcWrapper(dispensacionHC.anularEntrega, wrap, req, res)());

router.route('/sincronizarDispensadosCosmitet')
    .post((req: any, res: any) => tcWrapper(dispensacionHC.sincronizarDispensadosCosmitet, wrap, req, res)());

router.route('/listarDispensadosSincronizar')
    .get((req: any, res: any) => tcWrapper(dispensacionHC.listarDispensadosSincronizar, wrap, req, res)());

router.route('/SincronizarFormulaDispensada')
    .post((req: any, res: any) => tcWrapper(dispensacionHC.SincronizarFormulaDispensada, wrap, req, res)());

router.route('/eliminarTmpFormula')
    .post((req: any, res: any) => tcWrapper(dispensacionHC.eliminarTmpFormula, wrap, req, res)());

// router.route('/listarTotalDispensacionesFormula')
//     .get((req: any, res: any) => tcWrapper(dispensacionHC.listarTotalDispensacionesFormula, wrap, req, res)());

router.route('*')
    .get((req: any, res: any) => res.send('Ruta inexistente'));

// module.exports = router;
export default router;
