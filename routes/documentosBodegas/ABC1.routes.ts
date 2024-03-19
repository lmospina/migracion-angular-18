import { Router } from 'express';
import tcWrapper from '../../global_helpers/middlewares/errorHandler';
import ABC1Controller from '../../sources/documentosbodegas/ABC1/ABC1.controller'


const router = Router();
const ABC1:ABC1Controller = new ABC1Controller();
const wrap:object = {ctrl: ABC1, file: 'ABC1'};


router.route('/listarAgrupar')
    .get((req:any, res:any) => tcWrapper(ABC1.listarAgrupar, wrap, req, res)());

router.route('/generarReporteFactura')
    .get((req:any, res:any) => tcWrapper(ABC1.generarReporteFactura, wrap, req, res)());


router.route('/bajaCosto')
    .post((req:any, res:any) => tcWrapper(ABC1.bajaCosto, wrap, req, res)());

router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

export default router;
