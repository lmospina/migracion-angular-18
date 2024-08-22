import { Router } from 'express';
import trazabilidadPendientesController from '../sources/trazabilidadPendientes/trazabilidadPendientes.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const TrazabilidadPendientes:trazabilidadPendientesController = new trazabilidadPendientesController();
const wrap:object = {ctrl: TrazabilidadPendientes, file: 'TrazabilidadPendientes'};

router.route('/listarPendientes')
    .get((req:any, res:any) => tcWrapper(TrazabilidadPendientes.listarPendientes, wrap, req, res)());

router.route('/listarTrasladosId')
    .get((req:any, res:any) => tcWrapper(TrazabilidadPendientes.listarTrasladosId, wrap, req, res)());

router.route('/listarPedidosDuana')
    .get((req:any, res:any) => tcWrapper(TrazabilidadPendientes.listarPedidosDuana, wrap, req, res)());

router.route('/listarPedidosFarmacia')
    .get((req:any, res:any) => tcWrapper(TrazabilidadPendientes.listarPedidosFarmacia, wrap, req, res)());

router.route('/listarOrdenes')
    .get((req:any, res:any) => tcWrapper(TrazabilidadPendientes.listarOrdenes, wrap, req, res)());
router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));


export default router;
