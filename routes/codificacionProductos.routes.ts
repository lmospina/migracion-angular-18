import { Router } from 'express';
import AuthenticationController from '../sources/authentication/authentication.controller';
import CodificacionProductosController from '../sources/codificacionProductos/codificacionProductos.controller'

const router = Router();
const Authentication:AuthenticationController = new AuthenticationController();
const codificacionProductos: CodificacionProductosController = new CodificacionProductosController()

//RUTA DEL BUILD
// router.route('/')
//     .get((req:any, res:any) => Authentication.frontEnd(req, res));

// router.route('/forgot-password')
//     .get((req:any, res:any) => Authentication.forgotPassword(req, res));

// router.route('/enviarClaveTemporal')
//     .get((req:any, res:any) => Authentication.enviarClaveTemporal(req, res));

// router.route('/ClaveTemporalCambiarPassword')
//     .post((req:any, res:any) => Authentication.ClaveTemporalCambiarPassword(req, res));

// router.route('/cambiarPassword')
//     .post((req:any, res:any) => Authentication.cambiarPassword(req, res));

// router.route('/login')
//     .post((req:any, res:any) => Authentication.login(req, res));

// router.route('/logout')
//     .get((req:any, res:any) => Authentication.logout(req, res));

// router.route('/register')
//     .get((req:any, res:any) => Authentication.register(req, res));

// router.route('/obtenerEmpresas')
//     .get((req:any, res:any) => Authentication.obtenerEmpresasUsuario(req, res));

// router.route('/obtenerCentrosUtilidadEmpresa')
//     .get((req:any, res:any) => Authentication.obtenerCentrosUtilidadEmpresa(req, res));

// router.route('/obtenerBodegasEmpresaCentroUtilidad')
//     .get((req:any, res:any) => Authentication.obtenerBodegasEmpresaCentroUtilidad(req, res));

router.route('/listaProductosCreadosBuscados')
    .get((req:any, res:any) => codificacionProductos.listaProductosCreadosBuscados(req, res));

router.route('/listarGrupos')
    .get((req:any, res:any) => codificacionProductos.listarGrupos(req, res));

router.route('/listarUnidadMedida')
    .get((req:any, res:any) => codificacionProductos.listarUnidadMedida(req, res));

router.route('/listarPresentacionComerc')
    .get((req:any, res:any) => codificacionProductos.listarPresentacionComerc(req, res));

router.route('/listarClases')
    .get((req:any, res:any) => codificacionProductos.listarClases(req, res));

router.route('/listarSubClases')
    .get((req:any, res:any) => codificacionProductos.listarSubClases(req, res));

router.route('/listarConsecutivoProducto')
    .get((req:any, res:any) => codificacionProductos.listarConsecutivoProducto(req, res));

router.route('/listarViasAdministracion')
    .get((req:any, res:any) => codificacionProductos.listarViasAdministracion(req, res));

router.route('/listarTitularInvima')
    .get((req:any, res:any) => codificacionProductos.listarTitularInvima(req, res));

router.route('/listarTipoProducto')
    .get((req:any, res:any) => codificacionProductos.listarTipoProducto(req, res));

router.route('/listarTratamientosEspci')
    .get((req:any, res:any) => codificacionProductos.listarTratamientosEspci(req, res));

router.route('/listarEstadoInvima')
    .get((req:any, res:any) => codificacionProductos.listarEstadoInvima(req, res));

router.route('/listarPerfilTerapeutico')
    .get((req:any, res:any) => codificacionProductos.listarPerfilTerapeutico(req, res));

router.route('/listarCUNSCP')
    .get((req:any, res:any) => codificacionProductos.listarCUNSCP(req, res));

router.route('/listarPrincipiosActivos')
    .get((req:any, res:any) => codificacionProductos.listarPrincipiosActivos(req, res));

router.route('/listarLogsProductos')
    .get((req:any, res:any) => codificacionProductos.listarLogsProductos(req, res));

router.route('/listarPaises')
    .get((req:any, res:any) => codificacionProductos.listarPaises(req, res));

router.route('/listarFabricante')
    .get((req:any, res:any) => codificacionProductos.listarFabricante(req, res));
    
router.route('/insertSubclaseMolecula')
    .post((req:any, res:any) => codificacionProductos.insertSubclaseMolecula(req, res));
    
router.route('/insertSubclaseInsumo')
    .post((req:any, res:any) => codificacionProductos.insertSubclaseInsumo(req, res));

router.route('/insertGrupo')
    .post((req:any, res:any) => codificacionProductos.insertGrupo(req, res));

router.route('/insertLaboratorio')
    .post((req:any, res:any) => codificacionProductos.insertLaboratorio(req, res));

router.route('/listarLaboratoriosClase')
    .get((req:any, res:any) => codificacionProductos.listarLaboratoriosClase(req, res));

router.route('/listarMoleculaSubclase')
    .get((req:any, res:any) => codificacionProductos.listarMoleculaSubclase(req, res));

router.route('/listarInsumosSubclase')
    .get((req:any, res:any) => codificacionProductos.listarInsumosSubclase(req, res));

router.route('/validaGrupo')
    .get((req:any, res:any) => codificacionProductos.validaGrupo(req, res));

router.route('/validaClaseSub')
    .get((req:any, res:any) => codificacionProductos.validaClaseSub(req, res));

router.route('/validaLaboratorio')
    .get((req:any, res:any) => codificacionProductos.validaLaboratorio(req, res));

router.route('/validaSubClaseMolecula')
    .get((req:any, res:any) => codificacionProductos.validaSubClaseMolecula(req, res));

router.route('/actualizaSubcalseMolecula')
    .post((req:any, res:any) => codificacionProductos.actualizaSubcalseMolecula(req, res));

router.route('/actualizaSubcalseInsumos')
    .post((req:any, res:any) => codificacionProductos.actualizaSubcalseInsumos(req, res));

router.route('/actualizaClaseLaboratorio')
    .post((req:any, res:any) => codificacionProductos.actualizaClaseLaboratorio(req, res));

router.route('/actualizaEstadoSubclase')
    .post((req:any, res:any) => codificacionProductos.actualizaEstadoSubclase(req, res));

router.route('/actualizaGrupo')
    .post((req:any, res:any) => codificacionProductos.actualizaGrupo(req, res));

router.route('/eliminarGrupo')
    .post((req:any, res:any) => codificacionProductos.eliminarGrupo(req, res));

router.route('/actualizaEstadoLaboratorio')
    .post((req:any, res:any) => codificacionProductos.actualizaEstadoLaboratorio(req, res));

router.route('/listarGruposClasificacion')
    .get((req:any, res:any) => codificacionProductos.listarGruposClasificacion(req, res));

router.route('/validarFabricante')
    .get((req:any, res:any) => codificacionProductos.validarFabricante(req, res));

router.route('/listarIdFabricante')
    .get((req:any, res:any) => codificacionProductos.listarIdFabricante(req, res));

router.route('/listarUnidadDosificacion')
    .get((req:any, res:any) => codificacionProductos.listarUnidadDosificacion(req, res));

router.route('/listaTiposRiesgos')
    .get((req:any, res:any) => codificacionProductos.listaTiposRiesgos(req, res));

router.route('/insertFabricante')
    .post((req:any, res:any) => codificacionProductos.insertFabricante(req, res));

router.route('/insertFactorConversional')
    .post((req:any, res:any) => codificacionProductos.insertFactorConversional(req, res));

router.route('/eliminarFactorCon')
    .post((req:any, res:any) => codificacionProductos.eliminarFactorCon(req, res));

router.route('/insertInsumo')
    .post((req:any, res:any) => codificacionProductos.insertInsumo(req, res));

router.route('/actualizaInsumo')
    .post((req:any, res:any) => codificacionProductos.actualizaInsumo(req, res));

router.route('/insertMedicamento')
    .post((req:any, res:any) => codificacionProductos.insertMedicamento(req, res));

router.route('/actualizaMedicamento')
    .post((req:any, res:any) => codificacionProductos.actualizaMedicamento(req, res));

router.route('/actulizaEstadoProducto')
    .post((req:any, res:any) => codificacionProductos.actulizaEstadoProducto(req, res));

router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

// module.exports = router;
export default router;
