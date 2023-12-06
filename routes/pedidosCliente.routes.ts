import { Router } from 'express';
import PedidosClienteController from '../sources/pedidosCliente/pedidosCliente.controller';
import E008Controller from '../sources/documentosbodegas/E008/E008.controller';
import PlanillasDespachoController from '../sources/planillasDespacho/planillasDespacho.controller';
import PedidosController from '../sources/pedidos/pedidos.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const PedidosCliente:PedidosClienteController = new PedidosClienteController();
const e008:E008Controller = new E008Controller();
const planillasDespacho:PlanillasDespachoController = new PlanillasDespachoController();
const pedidos:PedidosController = new PedidosController();
const wrap:object = {ctrl: PedidosCliente, file: 'PedidosCliente'};
const wrapE008:object = {ctrl: e008, file: 'PedidosCliente'};
const wrapPlanillasDespacho:object = {ctrl: planillasDespacho, file: 'PedidosCliente'};
const wrapPedidos:object = {ctrl: pedidos, file: 'PedidosCliente'};


router.route('/listarCotizaciones')
    .get((req:any, res:any) => tcWrapper(PedidosCliente.listarCotizaciones, wrap, req, res)());

router.route('/listarClientes')
    .get((req:any, res:any) => tcWrapper(PedidosCliente.listarClientes, wrap, req, res)());

router.route('/listarVendedores')
    .get((req:any, res:any) => tcWrapper(PedidosCliente.listarVendedores, wrap, req, res)());

router.route('/listarLaboratorios')
    .get((req:any, res:any) => tcWrapper(PedidosCliente.listarLaboratorios, wrap, req, res)());

router.route('/listarProductosClientes')
    .get((req:any, res:any) => tcWrapper(PedidosCliente.listarProductosClientes, wrap, req, res)());

router.route('/validacionViabilidadProducto')
    .get((req:any, res:any) => tcWrapper(PedidosCliente.validacionViabilidadProducto, wrap, req, res)());

router.route('/insertarCotizacion')
    .post((req:any, res:any) => tcWrapper(PedidosCliente.insertarCaberceraCotizacion, wrap, req, res)());

router.route('/insertarDetalleCotizacion')
    .post((req:any, res:any) => tcWrapper(PedidosCliente.insertarDetalleCotizacion, wrap, req, res)());

router.route('/consultarDetalleCotizacion')
    .get((req:any, res:any) => tcWrapper(PedidosCliente.consultarDetalleCotizacion, wrap, req, res)());

router.route('/validarDisponibilidad')
    .get((req:any, res:any) => tcWrapper(PedidosCliente.validarDisponibilidad, wrap, req, res)());

router.route('/modificarDetalleCotizacion')
    .post((req:any, res:any) => tcWrapper(PedidosCliente.modificarDetalleCotizacion, wrap, req, res)());

router.route('/eliminarProductoCotizacion')
    .post((req:any, res:any) => tcWrapper(PedidosCliente.eliminarProductoCotizacion, wrap, req, res)());

router.route('/listarPedidos')
    .get((req:any, res:any) => tcWrapper(PedidosCliente.listarPedidosClientes, wrap, req, res)());

router.route('/modificarEstadoCotizacion')
    .post((req:any, res:any) => tcWrapper(PedidosCliente.modificarEstadoCotizacion, wrap, req, res)());

router.route('/validarDetalleCotizacion')
    .get((req:any, res:any) => tcWrapper(PedidosCliente.validarDetalleCotizacion, wrap, req, res)());

router.route('/solicitarAutorizacion')
    .post((req:any, res:any) => tcWrapper(PedidosCliente.solicitarAutorizacion, wrap, req, res)());

router.route('/consultarEstadoCotizacion')
    .get((req:any, res:any) => tcWrapper(PedidosCliente.consultarEstadoCotizacion, wrap, req, res)());

router.route('/consultarCabeceraCotizacion')
    .get((req:any, res:any) => tcWrapper(PedidosCliente.consultarCabeceraCotizacion, wrap, req, res)());

router.route('/consultarCotizacion')
    .get((req:any, res:any) => tcWrapper(PedidosCliente.consultarCotizacion, wrap, req, res)());

router.route('/consultarPedidoMultipleCliente')
    .get((req:any, res:any) => tcWrapper(PedidosCliente.consultarPedidoMultipleCliente, wrap, req, res)());

router.route('/observacionCarteraCotizacion')
    .post((req:any, res:any) => tcWrapper(PedidosCliente.observacionCarteraCotizacion, wrap, req, res)());


router.route('/confirmacionExistenciaPedido')
    .get((req:any, res:any) => tcWrapper(PedidosCliente.confirmacionExistenciaPedido, wrap, req, res)());

router.route('/validarDisponibilidadCotizacion')
    .get((req:any, res:any) => tcWrapper(PedidosCliente.validarDisponibilidadCotizacion, wrap, req, res)());


router.route('/generarPedido')
    .post((req:any, res:any) => tcWrapper(PedidosCliente.generarPedido, wrap, req, res)());

router.route('/listarPedidosPendientesByProducto')
    .get((req:any, res:any) => tcWrapper(PedidosCliente.listarPedidosPendientesByProducto, wrap, req, res)());

router.route('/actualizarCabeceraCotizacion')
    .post((req:any, res:any) => tcWrapper(PedidosCliente.actualizarCabeceraCotizacion, wrap, req, res)());

router.route('/generarPedidoMultiple')
    .post((req:any, res:any) => tcWrapper(PedidosCliente.generarPedidoMultiple, wrap, req, res)());

router.route('/generarPdfCotizacion')
    .post((req: any, res: any) => tcWrapper(PedidosCliente.generarPdfCotizacion, wrap, req, res)());


router.route('/generarPdfPedido')
    .post((req: any, res: any) => tcWrapper(PedidosCliente.generarPdfPedido, wrap, req, res)());

router.route('/consultarPedido')
    .get((req:any, res:any) => tcWrapper(PedidosCliente.consultarPedido, wrap, req, res)());

router.route('/consultarDetallePedido')
    .get((req:any, res:any) => tcWrapper(PedidosCliente.consultarDetallePedido, wrap, req, res)());

router.route('/modificarDetallePedido')
    .post((req:any, res:any) => tcWrapper(PedidosCliente.modificarDetallePedido, wrap, req, res)());

router.route('/observacionCarteraPedido')
    .post((req:any, res:any) => tcWrapper(PedidosCliente.observacionCarteraPedido, wrap, req, res)());

router.route('/eliminarProductoPedido/:id')
    .put((req:any, res:any) => tcWrapper(PedidosCliente.eliminarProductoPedido, wrap, req, res)());

router.route('/listarFacturasPedido')
    .get((req:any, res:any) => tcWrapper(PedidosCliente.listarFacturasPedido, wrap, req, res)());

router.route('/actualizarEstadoPedidoValidacion/:id')
    .put((req:any, res:any) => tcWrapper(PedidosCliente.actualizarEstadoPedidoValidacion, wrap, req, res)());

router.route('/consultarLogs')
    .get((req:any, res:any) => tcWrapper(pedidos.consultarLogs, wrapPedidos, req, res)());

router.route('/cargarPoductosPlano')
    .post((req:any, res:any) => tcWrapper(PedidosCliente.cargarPoductosPlano, wrap, req, res)());



router.route('/reportePlanillaDespachoPedido')
    .get((req:any, res:any) => tcWrapper(planillasDespacho.reportePlanillaDespachoPedido, wrapPlanillasDespacho, req, res)());

router.route('/imprimirDocumentoDespacho')
    .get((req:any, res:any) => tcWrapper(e008.imprimirDocumentoDespacho, wrapE008, req, res)());






router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente PedidosCliente'));

// module.exports = router;
    export default router;
