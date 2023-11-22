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

router.route('/asignarResponsable')
    .post((req:any, res:any) => tcWrapper(asignacionPedidos.asignarResponsable, wrap, req, res)());




router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

export default router;
