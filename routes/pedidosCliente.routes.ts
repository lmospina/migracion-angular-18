import { Router } from 'express';
import PedidosClienteController from '../sources/pedidosCliente/pedidosCliente.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const PedidosCliente:PedidosClienteController = new PedidosClienteController();
const wrap:object = {ctrl: PedidosCliente, file: 'PedidosCliente'};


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





router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

// module.exports = router;
    export default router;
