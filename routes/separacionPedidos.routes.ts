import { Router } from 'express';
import SeparacionPedidosController from '../sources/separacionPedidos/separacionPedidos.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const separacionPedidos:SeparacionPedidosController = new SeparacionPedidosController();
const wrap:object = {ctrl: separacionPedidos, file: 'separacionPedidos'};

router.route('/listaPedidosClientesOperarioBodega')
    .get((req:any, res:any) => tcWrapper(separacionPedidos.listaPedidosClientesOperarioBodega, wrap, req, res)());

router.route('/consultarDocumentoTemporalClientes')
    .get((req:any, res:any) => tcWrapper(separacionPedidos.consultarDocumentoTemporalClientes, wrap, req, res)());

router.route('/consultarDisponibilidadProducto')
    .get((req:any, res:any) => tcWrapper(separacionPedidos.consultarDisponibilidadProducto, wrap, req, res)());

router.route('/eliminarProductoDocumentoTemporal')
    .get((req:any, res:any) => tcWrapper(separacionPedidos.eliminarProductoDocumentoTemporal, wrap, req, res)());



router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

export default router;
