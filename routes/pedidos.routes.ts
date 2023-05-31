import { Router } from 'express';
import PedidosController from '../sources/pedidos/pedidos.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const pedidos:PedidosController = new PedidosController();
const wrap:object = {ctrl: pedidos, file: 'pedidos'};

router.route('/consultarLogs')
    .get((req:any, res:any) => tcWrapper(pedidos.consultarLogs, wrap, req, res)());

router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente pedidos'));

// module.exports = router;
    export default router;
