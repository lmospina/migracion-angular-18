import { Router } from 'express';
import PedidosFarmaciasController from '../sources/pedidosFarmacias/pedidosFarmacias.controller';
import PedidosController from '../sources/pedidos/pedidos.controller';
import PlanillasDespachoController from '../sources/planillasDespacho/planillasDespacho.controller';
import E008Controller from '../sources/documentosbodegas/E008/E008.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const PedidosFarmacias:PedidosFarmaciasController = new PedidosFarmaciasController();
const pedidos:PedidosController = new PedidosController();
const planillasDespacho:PlanillasDespachoController = new PlanillasDespachoController();
const e008:E008Controller = new E008Controller();
const wrap:object = {ctrl: PedidosFarmacias, file: 'PedidosFarmacias'};
const wrapPedidos:object = {ctrl: pedidos, file: 'PedidosFarmacias'};
const wrapPlanillasDespacho:object = {ctrl: planillasDespacho, file: 'PedidosFarmacias'};
const wrapE008:object = {ctrl: e008, file: 'PedidosFarmacias'};



router.route('/listarLaboratorios')
    .get((req:any, res:any) => tcWrapper(PedidosFarmacias.listarLaboratorios, wrap, req, res)());


router.route('/listarPedidosPendientesByProducto')
    .get((req:any, res:any) => tcWrapper(PedidosFarmacias.listarPedidosPendientesByProducto, wrap, req, res)());

router.route('/consultarTiposUrgencia')
    .get((req:any, res:any) => tcWrapper(PedidosFarmacias.consultarTiposUrgencia, wrap, req, res)());

router.route('/listarPedidos')
    .get((req:any, res:any) => tcWrapper(PedidosFarmacias.listarPedidos, wrap, req, res)());

router.route('/listarPedidosTemporales')
    .get((req:any, res:any) => tcWrapper(PedidosFarmacias.listarPedidosTemporales, wrap, req, res)());

router.route('/listarProductos')
    .get((req:any, res:any) => tcWrapper(PedidosFarmacias.listarProductos, wrap, req, res)());

router.route('/listarProductos')
    .get((req:any, res:any) => tcWrapper(PedidosFarmacias.listarProductos, wrap, req, res)());

router.route('/buscarUsuarioBloqueo')
    .get((req:any, res:any) => tcWrapper(PedidosFarmacias.buscarUsuarioBloqueo, wrap, req, res)());

router.route('/guardarPedidoTemporal')
    .post((req:any, res:any) => tcWrapper(PedidosFarmacias.guardarPedidoTemporal, wrap, req, res)());

router.route('/ingresarDetallePedidoTemporal')
    .post((req:any, res:any) => tcWrapper(PedidosFarmacias.ingresarDetallePedidoTemporal, wrap, req, res)());

router.route('/consultarPedidoFarmaciaTemporal')
    .get((req:any, res:any) => tcWrapper(PedidosFarmacias.consultarPedidoFarmaciaTemporal, wrap, req, res)());

router.route('/listarDetallePedidoTemporal')
    .get((req:any, res:any) => tcWrapper(PedidosFarmacias.listarDetallePedidoTemporal, wrap, req, res)());

router.route('/eliminarRegistroDetalleTemporal')
    .post((req:any, res:any) => tcWrapper(PedidosFarmacias.eliminarRegistroDetalleTemporal, wrap, req, res)());

router.route('/eliminarPedidoTemporal')
    .post((req:any, res:any) => tcWrapper(PedidosFarmacias.eliminarPedidoTemporal, wrap, req, res)());

router.route('/actualizarCabeceraTemporal')
    .post((req:any, res:any) => tcWrapper(PedidosFarmacias.actualizarCabeceraTemporal, wrap, req, res)());

router.route('/generarPedidoFarmacia')
    .post((req:any, res:any) => tcWrapper(PedidosFarmacias.generarPedidoFarmacia, wrap, req, res)());

router.route('/generarPdf')
    .get((req:any, res:any) => tcWrapper(PedidosFarmacias.generarPdfPedido, wrap, req, res)());

router.route('/consultarPedido')
    .get((req:any, res:any) => tcWrapper(PedidosFarmacias.consultarPedido, wrap, req, res)());

router.route('/consultarDetallePedido')
    .get((req:any, res:any) => tcWrapper(PedidosFarmacias.consultarDetallePedido, wrap, req, res)());

router.route('/actualizarCantidadesDetallePedido')
    .post((req:any, res:any) => tcWrapper(PedidosFarmacias.actualizarCantidadesDetallePedido, wrap, req, res)());

router.route('/eliminarProductoDetallePedido')
    .post((req:any, res:any) => tcWrapper(PedidosFarmacias.eliminarProductoDetallePedido, wrap, req, res)());

router.route('/cargarPoductosPlano')
    .post((req:any, res:any) => tcWrapper(PedidosFarmacias.cargarPoductosPlano, wrap, req, res)());

router.route('/actualizarEstadoPedidoFarmacia/:id')
    .put((req:any, res:any) => tcWrapper(PedidosFarmacias.actualizarEstadoPedidoFarmacia, wrap, req, res)());

router.route('/consultarLogs')
    .get((req:any, res:any) => tcWrapper(pedidos.consultarLogs, wrapPedidos, req, res)());

router.route('/reportePlanillaDespachoPedido')
    .get((req:any, res:any) => tcWrapper(planillasDespacho.reportePlanillaDespachoPedido, wrapPlanillasDespacho, req, res)());

router.route('/imprimirDocumentoDespacho')
    .get((req:any, res:any) => tcWrapper(e008.imprimirDocumentoDespacho, wrapE008, req, res)());



















router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

// module.exports = router;
    export default router;
