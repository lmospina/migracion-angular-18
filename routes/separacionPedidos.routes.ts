import { Router } from 'express';
import SeparacionPedidosController from '../sources/separacionPedidos/separacionPedidos.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const separacionPedidos:SeparacionPedidosController = new SeparacionPedidosController();
const wrap:object = {ctrl: separacionPedidos, file: 'separacionPedidos'};

router.route('/listaPedidosClientesOperarioBodega')
    .get((req:any, res:any) => tcWrapper(separacionPedidos.listaPedidosClientesOperarioBodega, wrap, req, res)());

router.route('/listaPedidosFarmaciasOperarioBodega')
    .get((req:any, res:any) => tcWrapper(separacionPedidos.listaPedidosFarmaciasOperarioBodega, wrap, req, res)());


router.route('/consultarDocumentoTemporalClientes')
    .get((req:any, res:any) => tcWrapper(separacionPedidos.consultarDocumentoTemporalClientes, wrap, req, res)());

router.route('/consultarDocumentoTemporalFarmacias')
    .get((req:any, res:any) => tcWrapper(separacionPedidos.consultarDocumentoTemporalFarmacias, wrap, req, res)());

router.route('/consultarDisponibilidadProducto')
    .get((req:any, res:any) => tcWrapper(separacionPedidos.consultarDisponibilidadProducto, wrap, req, res)());

router.route('/eliminarProductoDocumentoTemporal')
    .post((req:any, res:any) => tcWrapper(separacionPedidos.eliminarProductoDocumentoTemporal, wrap, req, res)());


router.route('/documentoTemporalClientes')
    .post((req:any, res:any) => tcWrapper(separacionPedidos.documentoTemporalClientes, wrap, req, res)());

router.route('/documentoTemporalFarmacias')
    .post((req:any, res:any) => tcWrapper(separacionPedidos.documentoTemporalFarmacias, wrap, req, res)());



router.route('/detalleDocumentoTemporalConValidacionCantidadIngresada')
    .post((req:any, res:any) => tcWrapper(separacionPedidos.detalleDocumentoTemporalConValidacionCantidadIngresada, wrap, req, res)());

router.route('/obtenerDetallePedidoOperarioBodegaClientes')
    .get((req:any, res:any) => tcWrapper(separacionPedidos.obtenerDetallePedidoOperarioBodegaClientes, wrap, req, res)());

router.route('/obtenerDetallePedidoOperarioBodegaFarmacias')
    .get((req:any, res:any) => tcWrapper(separacionPedidos.obtenerDetallePedidoOperarioBodegaFarmacias, wrap, req, res)());

router.route('/consultarDocumentosUsuario')
    .get((req:any, res:any) => tcWrapper(separacionPedidos.consultarDocumentosUsuario, wrap, req, res)());

router.route('/obtenerJustificaciones')
    .get((req:any, res:any) => tcWrapper(separacionPedidos.obtenerJustificaciones, wrap, req, res)());

router.route('/eliminarDocumentoTemporalClientes')
    .post((req:any, res:any) => tcWrapper(separacionPedidos.eliminarDocumentoTemporalClientes, wrap, req, res)());

router.route('/eliminarDocumentoTemporalFarmacias')
    .post((req:any, res:any) => tcWrapper(separacionPedidos.eliminarDocumentoTemporalFarmacias, wrap, req, res)());

router.route('/finalizarDocumentoTemporalClientes')
    .post((req:any, res:any) => tcWrapper(separacionPedidos.finalizarDocumentoTemporalClientes, wrap, req, res)());

router.route('/finalizarDocumentoTemporalFarmacias')
    .post((req:any, res:any) => tcWrapper(separacionPedidos.finalizarDocumentoTemporalFarmacias, wrap, req, res)());



router.route('/justificacionPendientes')
    .post((req:any, res:any) => tcWrapper(separacionPedidos.justificacionPendientes, wrap, req, res)());







router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

export default router;
