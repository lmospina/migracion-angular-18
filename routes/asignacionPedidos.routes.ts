import { Router } from 'express';
import AsignacionPedidosController from '../sources/asignacionPedidos/asignacionPedidos.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const asignacionPedidos:AsignacionPedidosController = new AsignacionPedidosController();
const wrap:object = {ctrl: asignacionPedidos, file: 'asignacionPedidos'};

router.route('/consultarTiposUrgencia')
    .get((req:any, res:any) => tcWrapper(asignacionPedidos.consultarTiposUrgencia, wrap, req, res)());

router.route('/listarPedidosClientes')
    .get((req:any, res:any) => tcWrapper(asignacionPedidos.listarPedidosClientes, wrap, req, res)());

router.route('/listarOperariosBodega')
    .get((req:any, res:any) => tcWrapper(asignacionPedidos.listarOperariosBodega, wrap, req, res)());

router.route('/asignarResponsableCliente')
    .post((req:any, res:any) => tcWrapper(asignacionPedidos.asignarResponsableCliente, wrap, req, res)());

router.route('/desasignarPedidoCliente')
    .post((req:any, res:any) => tcWrapper(asignacionPedidos.desasignarPedidoCliente, wrap, req, res)());


router.route('/listarPedidosFarmacias')
    .get((req:any, res:any) => tcWrapper(asignacionPedidos.listarPedidosFarmacias, wrap, req, res)());

router.route('/asignarResponsableFarmacias')
    .post((req:any, res:any) => tcWrapper(asignacionPedidos.asignarResponsableFarmacias, wrap, req, res)());

router.route('/eliminarResponsablesPedidoFarmacia')
    .post((req:any, res:any) => tcWrapper(asignacionPedidos.eliminarResponsablesPedidoFarmacia, wrap, req, res)());

router.route('/listaIndicadoresPedidos')
    .get((req:any, res:any) => tcWrapper(asignacionPedidos.listaIndicadoresPedidos, wrap, req, res)());



router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

export default router;
