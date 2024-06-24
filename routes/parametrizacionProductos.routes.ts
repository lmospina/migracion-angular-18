import { Router } from 'express';
import ParametrizacionProductosController from '../sources/parametrizacionProductos/parametrizacionProductos.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const ParametrizacionProductos:ParametrizacionProductosController = new ParametrizacionProductosController();
const wrap:object = {ctrl: ParametrizacionProductos, file: 'ParametrizacionProductosClientes'};

router.route('/listarContratos')
    .get((req:any, res:any) => tcWrapper(ParametrizacionProductos.listarContratos, wrap, req, res)());


router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));


export default router;
