import { Router } from 'express';
import AutorizacionesProductosController from '../sources/autorizacionesProductos/autorizacionesProductos.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const autorizacionesProductos:AutorizacionesProductosController = new AutorizacionesProductosController();
const wrap:object = {ctrl: autorizacionesProductos, file: 'auditoriaPedidos'};

router.route('/listarProductosBloqueados')
    .get((req:any, res:any) => tcWrapper(autorizacionesProductos.listarProductosBloqueados, wrap, req, res)());

router.route('/modificarAutorizacionProductos')
    .post((req:any, res:any) => tcWrapper(autorizacionesProductos.modificarAutorizacionProductos, wrap, req, res)());


router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

export default router;

