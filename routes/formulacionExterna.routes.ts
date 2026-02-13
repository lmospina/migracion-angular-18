import { Router } from 'express';
import tcWrapper from '../global_helpers/middlewares/errorHandler';
import formulacionExternaController from '../sources/formulacionExterna/formulacionExterna.controller';
import multer from 'multer';
import cnst from '../lib/Constants'
import path from 'path';

const router = Router();
const formulacionExterna: formulacionExternaController = new formulacionExternaController();
const wrap: object = { ctrl: formulacionExterna, file: 'formulacionExterna' };
const uploadFile = multer.diskStorage({
    destination: function (req: Request, file: any, cb: any) {
        cb(null, cnst.rutaUploadDocumentosRepositorio);
    },

    filename: function (req: Request, file: any, cb: any) {
        cb(null, file.originalname);
    },
});
const upload = multer({
    storage: uploadFile,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB real para archivos
    },
});

router.route('/esUsuarioFarmaciaApoyo')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.esUsuarioFarmaciaApoyo, wrap, req, res)());

router.route('/esFormulaFarmaciaApoyo')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.esFormulaFarmaciaApoyo, wrap, req, res)());

router.route('/buscarFormulas')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.buscarFormulas, wrap, req, res)());

router.route('/listarFarmaciasApoyo')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.listarFarmaciasApoyo, wrap, req, res)());

router.route('/obtenerRangos')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.obtenerRangos, wrap, req, res)())

router.route('/listarTiposPlanes')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.listarTiposPlanes, wrap, req, res)())

router.route('/listarMedicamentosPendientesPorDispensar')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.listarMedicamentosPendientesPorDispensar, wrap, req, res)());

router.route('/obtenerDispensacionMedicamentosTmp')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.obtenerDispensacionMedicamentosTmp, wrap, req, res)());

router.route('/eliminarDispensacionMedicamentoTmp')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.eliminarDispensacionMedicamentoTmp, wrap, req, res)());

router.route('/eliminarMedicamentoTmp')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.eliminarMedicamentoTmp, wrap, req, res)());

router.route('/obtenerLotesDeProducto')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.obtenerLotesDeProducto, wrap, req, res)());

router.route('/insertarDispensacionMedicamentoTmp')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.insertarDispensacionMedicamentoTmp, wrap, req, res)());

router.route('/verificarLoteEstaInsertado')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.verificarLoteEstaInsertado, wrap, req, res)());

router.route('/updateAutorizacionPorMedicamento')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.updateAutorizacionPorMedicamento, wrap, req, res)());

router.route('/inactivarPendiente')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.inactivarPendiente, wrap, req, res)());

router.route('/buscarProductosPorPrincipioActivo')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.buscarProductosPorPrincipioActivo, wrap, req, res)());

router.route('/cambiarCodigoPendiente')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.cambiarCodigoPendiente, wrap, req, res)());

router.route('/generarEntregaPendientes')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.generarEntregaPendientes, wrap, req, res)());

router.route('/generarEntrega')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.generarEntrega, wrap, req, res)());

router.route('/guardarNuevaCantidadPendiente')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.guardarNuevaCantidadPendiente, wrap, req, res)());

router.route('/insertarLlamadaPacientes')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.insertarLlamadaPacientes, wrap, req, res)());

router.route('/listarLlamadasPacientes')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.listarLlamadasPacientes, wrap, req, res)());

router.route('/asignarPendientesFarmaciaApoyo')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.asignarPendientesFarmaciaApoyo, wrap, req, res)());

router.route('/obtenerAfiliado')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.obtenerAfiliado, wrap, req, res)());

router.route('/obtenerProfesionales')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.obtenerProfesionales, wrap, req, res)());

router.route('/obtenerMunicipios')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.obtenerMunicipios, wrap, req, res)());

router.route('/obtenerFormulasHC')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.obtenerFormulasHc, wrap, req, res)());

router.route('/obtenerFormulaExternaTmp')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.obtenerFormulaExternaTmp, wrap, req, res)());

router.route('/consultaExisteFormula')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.consultaExisteFormula, wrap, req, res)());

router.route('/consultaExisteFormulaTmp')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.consultaExisteFormulaTmp, wrap, req, res)());

router.route('/insertarFormulaTmp')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.insertarFormulaTmp, wrap, req, res)());

router.route('/eliminarDispensacionMedicamentoTmpPorFormula')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.eliminarDispensacionMedicamentoTmpPorFormula, wrap, req, res)());

router.route('/eliminarFormulaExternaTmp')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.eliminarFormulaExternaTmp, wrap, req, res)());

router.route('/actualizarFormulaTmp')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.actualizarFormulaTmp, wrap, req, res)());

router.route('/insertarDiagnosticoTmp')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.insertarDiagnosticoTmp, wrap, req, res)());

router.route('/obtenerDiagnosticosFormula')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.obtenerDiagnosticosFormula, wrap, req, res)())

router.route('/obtenerDiagnosticosFormulaTmp')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.obtenerDiagnosticosFormulaTmp, wrap, req, res)())

router.route('/eliminarDiagnosticoTmp')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.eliminarDiagnosticoTmp, wrap, req, res)())

router.route('/buscarProductos')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.buscarProductos, wrap, req, res)());

router.route('/insertarMedicamentoTmp')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.insertarMedicamentoTmp, wrap, req, res)());

router.route('/marcarMedicamento')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.marcarMedicamento, wrap, req, res)());

router.route('/imprimirMedicamentosDispensados')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.imprimirMedicamentosDispensados, wrap, req, res)());

router.route('/imprimirTodoDispensado')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.imprimirTodoDispensado, wrap, req, res)());

router.route('/imprimirPendientesDispensados')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.imprimirPendientesDispensados, wrap, req, res)());

router.route('/imprimirMedicamentosPendientesPorDispensar')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.imprimirMedicamentosPendientesPorDispensar, wrap, req, res)());

router.route('/imprimirMedicamentosPendientesDispensados')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.imprimirMedicamentosPendientesDispensados, wrap, req, res)());

router.route('/obtenerDiagnosticosFormula')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.obtenerDiagnosticosFormula, wrap, req, res)());

router.route('/obtenerMedicamentosTmp')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.obtenerMedicamentosTmp, wrap, req, res)());

router.route('/consultarBarrios')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.consultarBarrios, wrap, req, res)());

router.route('/listarMedicamentosBloqueados')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.listarMedicamentosBloqueados, wrap, req, res)())

router.route('/validaTodoPendiente')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.validaTodoPendiente, wrap, req, res)())

router.route('/buscarDispensacionesRealizadas')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.buscarDispensacionesRealizadas, wrap, req, res)())

router.route('/sincronizarDispensacionAnterior')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.sincronizarDispensacionAnterior, wrap, req, res)());

router.route('/obtenerPlanes')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.obtenerPlanes, wrap, req, res)());

router.route('/obtenerGeneros')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.obtenerGeneros, wrap, req, res)());

router.route('/obtenerEstratos')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.obtenerEstratos, wrap, req, res)());

router.route('/obtenerZonasResidencia')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.obtenerZonasResidencia, wrap, req, res)());

router.route('/obtenerEstadosCiviles')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.obtenerEstadosCiviles, wrap, req, res)());

router.route('/obtenerTiposProfesionales')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.obtenerTiposProfesionales, wrap, req, res)());

router.route('/obtenerEspecialidadesProfesional')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.obtenerEspecialidadesProfesional, wrap, req, res)());

router.route('/obtenerTiposAfiliado')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.obtenerTiposAfiliado, wrap, req, res)());

router.route('/obtenerBodegas')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.obtenerBodegas, wrap, req, res)());

router.route('/obtenerDepartamentos')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.obtenerDepartamentos, wrap, req, res)());

router.route('/listarMunicipiosPorDepartamento')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.listarMunicipiosPorDepartamento, wrap, req, res)());

router.route('/obtenerPaciente')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.obtenerPaciente, wrap, req, res)());

router.route('/obtenerPdfAutorizacion')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.obtenerPdfAutorizacion, wrap, req, res)());

router.route('/obtenerSubplanes')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.obtenerSubplanes, wrap, req, res)());

router.route('/consultarMedicamentoFormula')
    .get((req: any, res: any) => tcWrapper(formulacionExterna.consultarMedicamentoFormula, wrap, req, res)());

router.route('/insertarPaciente')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.insertarPaciente, wrap, req, res)());

router.route('/crearProfesional')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.crearProfesional, wrap, req, res)());

router.route('/actualizarPaciente')
    .post((req: any, res: any) => tcWrapper(formulacionExterna.actualizarPaciente, wrap, req, res)());

router.route('/uploadFile')
    .post(
        upload.fields([
            { name: 'boucher', maxCount: 1 },
            { name: 'derechos', maxCount: 1 },
            { name: 'formula', maxCount: 1 },
            { name: 'otro', maxCount: 1 },
        ]),
        (req: any, res: any) => tcWrapper(formulacionExterna.uploadFile, wrap, req, res)()
    );

router.route('*')
    .get((req: any, res: any) => res.send('Ruta inexistente'));



// module.exports = router;
export default router;
