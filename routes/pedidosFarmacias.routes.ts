import { Router } from 'express';
import PedidosFarmaciasController from '../sources/pedidosFarmacias/pedidosFarmacias.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const PedidosFarmacias:PedidosFarmaciasController = new PedidosFarmaciasController();
const wrap:object = {ctrl: PedidosFarmacias, file: 'PedidosFarmacias'};

router.route('/listarPedidosPendientesByProducto')
    .get((req:any, res:any) => tcWrapper(PedidosFarmacias.listarPedidosPendientesByProducto, wrap, req, res)());

router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

// module.exports = router;
    export default router;