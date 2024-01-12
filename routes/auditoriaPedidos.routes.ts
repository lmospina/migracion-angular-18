import { Router } from 'express';
import AuditoriaPedidosController from '../sources/auditoriaPedidos/auditoriaPedidos.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const auditoriaPedidos:AuditoriaPedidosController = new AuditoriaPedidosController();
const wrap:object = {ctrl: auditoriaPedidos, file: 'auditoriaPedidos'};

router.route('/consultarDocumentosTemporalesClientes')
    .get((req:any, res:any) => tcWrapper(auditoriaPedidos.consultarDocumentosTemporalesClientes, wrap, req, res)());

router.route('/consultarDocumentosUsuario')
    .get((req:any, res:any) => tcWrapper(auditoriaPedidos.consultarDocumentosUsuario, wrap, req, res)());

router.route('/consultarDocumentoTemporalClientes')
    .get((req:any, res:any) => tcWrapper(auditoriaPedidos.consultarDocumentoTemporalClientes, wrap, req, res)());

router.route('/actualizarTipoDocumentoTemporalClientes')
    .post((req:any, res:any) => tcWrapper(auditoriaPedidos.actualizarTipoDocumentoTemporalClientes, wrap, req, res)());

router.route('/consultarProductosAuditados')
    .get((req:any, res:any) => tcWrapper(auditoriaPedidos.consultarProductosAuditados, wrap, req, res)());

router.route('/auditoriaProductosClientes')
    .post((req:any, res:any) => tcWrapper(auditoriaPedidos.auditoriaProductosClientes, wrap, req, res)());

router.route('/buscarItemsTemporal')
    .post((req:any, res:any) => tcWrapper(auditoriaPedidos.buscarItemsTemporal, wrap, req, res)());

router.route('/consultarDisponibilidadProducto')
    .get((req:any, res:any) => tcWrapper(auditoriaPedidos.consultarDisponibilidadProducto, wrap, req, res)());

router.route('/eliminarProductoDocumentoTemporal')
    .post((req:any, res:any) => tcWrapper(auditoriaPedidos.eliminarProductoDocumentoTemporal, wrap, req, res)());

router.route('/detalleDocumentoTemporalConValidacionCantidadIngresada')
    .post((req:any, res:any) => tcWrapper(auditoriaPedidos.detalleDocumentoTemporalConValidacionCantidadIngresada, wrap, req, res)());

router.route('/obtenerJustificaciones')
    .get((req:any, res:any) => tcWrapper(auditoriaPedidos.obtenerJustificaciones, wrap, req, res)());

router.route('/auditarProductoDocumentoTemporal')
    .post((req:any, res:any) => tcWrapper(auditoriaPedidos.auditarProductoDocumentoTemporal, wrap, req, res)());

router.route('/generarDocumentoDespachoClientes')
    .post((req:any, res:any) => tcWrapper(auditoriaPedidos.generarDocumentoDespachoClientes, wrap, req, res)());










router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

export default router;

