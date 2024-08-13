import { Router } from 'express';
import trazabilidadPendientesController from '../sources/trazabilidadPendientes/trazabilidadPendientes.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const TrazabilidadPendientes:trazabilidadPendientesController = new trazabilidadPendientesController();
const wrap:object = {ctrl: TrazabilidadPendientes, file: 'TrazabilidadPendientes'};

router.route('/listarPendientes')
    .get((req:any, res:any) => tcWrapper(TrazabilidadPendientes.listarPendientes, wrap, req, res)());


router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));


export default router;
