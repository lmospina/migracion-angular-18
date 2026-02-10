import { Router } from 'express';
import documentosbodegasController from '../sources/documentosbodegas/documentosbodegas.controller';
import AuthenticationController from '../sources/authentication/authentication.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const documentosbodegas: documentosbodegasController = new documentosbodegasController();
const wrap: object = { ctrl: documentosbodegas, file: 'documentosbodegas' };
const Authentication: AuthenticationController = new AuthenticationController();

router.route('/consultarDocumentosUsuario')
    .get((req: any, res: any) => tcWrapper(documentosbodegas._consultarDocumentosUsuario, wrap, req, res)());

router.route('/listarEgresos')
    .get((req: any, res: any) => tcWrapper(documentosbodegas.listarEgresos, wrap, req, res)());

router.route('/listarCleintesBodegas')
    .get((req: any, res: any) => tcWrapper(documentosbodegas.listarCleintesBodegas, wrap, req, res)());

router.route('/listarTiposTerceros')
    .get((req: any, res: any) => tcWrapper(documentosbodegas.listarTiposTerceros, wrap, req, res)());

router.route('/listarProductosBodegas')
    .get((req: any, res: any) => tcWrapper(documentosbodegas.listarProductosBodegas, wrap, req, res)());

router.route('/listarLotesDocumentos')
    .get((req: any, res: any) => tcWrapper(documentosbodegas.listarLotesDocumentos, wrap, req, res)());

router.route('/listarProveedores')
    .get((req: any, res: any) => tcWrapper(documentosbodegas.listarProveedores, wrap, req, res)());

router.route('/listarProductosParaAsignar')
    .get((req: any, res: any) => tcWrapper(documentosbodegas.listarProductosParaAsignar, wrap, req, res)());

router.route('/listarProductosPorAutorizar')
    .get((req: any, res: any) => tcWrapper(documentosbodegas.listarProductosPorAutorizar, wrap, req, res)());

router.route('/listarGetDocTemporal')
    .get((req: any, res: any) => tcWrapper(documentosbodegas.listarGetDocTemporal, wrap, req, res)());

router.route('/listarGetItemsDocTemporal')
    .get((req: any, res: any) => tcWrapper(documentosbodegas.listarGetItemsDocTemporal, wrap, req, res)());
router.route('/listarTiposDocumentosBodegaEmpresa')
    .get((req: any, res: any) => tcWrapper(documentosbodegas.listarTiposDocumentosBodegaEmpresa, wrap, req, res)());

router.route('/listarDocumetosTemporales')
    .get((req: any, res: any) => tcWrapper(documentosbodegas.listarDocumetosTemporales, wrap, req, res)());

router.route('/eliminarGetDocTemporal')
    .post((req: any, res: any) => tcWrapper(documentosbodegas.eliminarGetDocTemporal, wrap, req, res)());

router.route('/newDocTemporal')
    .post((req: any, res: any) => tcWrapper(documentosbodegas.newDocTemporal, wrap, req, res)());

router.route('/newDocTemporalAlba')
    .post((req: any, res: any) => tcWrapper(documentosbodegas.newDocTemporalAlba, wrap, req, res)());

router.route('/agregarItem')
    .post((req: any, res: any) => tcWrapper(documentosbodegas.agregarItem, wrap, req, res)());

router.route('/eliminarItem')
    .post((req: any, res: any) => tcWrapper(documentosbodegas.eliminarItem, wrap, req, res)());

router.route('/listarProductosAdd')
    .get((req: any, res: any) => tcWrapper(documentosbodegas.listarProductosAdd, wrap, req, res)());

router.route('/crearDocumento')
    .post((req: any, res: any) => tcWrapper(documentosbodegas.crearDocumento, wrap, req, res)());

router.route('/generarPDfDocumentoBodega')
    .post((req: any, res: any) => tcWrapper(documentosbodegas.generarPDfDocumentoBodega, wrap, req, res)());

router.route('/insertItemFOC')
    .post((req: any, res: any) => tcWrapper(documentosbodegas.insertItemFOC, wrap, req, res)());

router.route('/deleteItemProductoFOC')
    .post((req: any, res: any) => tcWrapper(documentosbodegas.deleteItemProductoFOC, wrap, req, res)());

router.route('/deleteGetDocTemp')
    .post((req: any, res: any) => tcWrapper(documentosbodegas.deleteGetDocTemp, wrap, req, res)());

router.route('/newDocTemp')
    .post((req: any, res: any) => tcWrapper(documentosbodegas.newDocTemp, wrap, req, res)());

router.route('/addItemDocTemporal')
    .post((req: any, res: any) => tcWrapper(documentosbodegas.addItemDocTemporal, wrap, req, res)());

router.route('/addItemDocTemporalGlobal')
    .post((req: any, res: any) => tcWrapper(documentosbodegas.addItemDocTemporalGlobal, wrap, req, res)());

router.route('/eliminarProductoMovimientoBodegaTemporal')
    .post((req: any, res: any) => tcWrapper(documentosbodegas.eliminarProductoMovimientoBodegaTemporal, wrap, req, res)());

router.route('/execCrearDocumento')
    .post((req: any, res: any) => tcWrapper(documentosbodegas.execCrearDocumento, wrap, req, res)());

router.route('/listarDocumetosGenerados')
    .get((req: any, res: any) => tcWrapper(documentosbodegas.listarDocumetosGenerados, wrap, req, res)());

router.route('/isExistenciaBodega')
    .post((req: any, res: any) => tcWrapper(documentosbodegas.isExistenciaBodega, wrap, req, res)());

router.route('/crearHtmlAutorizacion')
    .get((req: any, res: any) => tcWrapper(documentosbodegas.crearHtmlAutorizacion, wrap, req, res)());
router.route('/imprimirTorre')
    .get((req: any, res: any) => tcWrapper(documentosbodegas.imprimirTorre, wrap, req, res)());

router.route('/listarParametrosRetencion')
    .get((req: any, res: any) => tcWrapper(documentosbodegas.listarParametrosRetencion, wrap, req, res)());

router.route('/consultarDetallePedidoClientes')
    .get((req: any, res: any) => tcWrapper(documentosbodegas.consultarDetallePedidoClientes, wrap, req, res)());

router.route('/unificarDetalleOrdenCompra')
    .post((req: any, res: any) => tcWrapper(documentosbodegas.unificarDetalleOrdenCompra, wrap, req, res)());

router.route('/integracionDocumentoDespachoAlba')
    .post((req: any, res: any) => tcWrapper(documentosbodegas.integracionDocumentoDespachoAlba, wrap, req, res)());
    

export default router;