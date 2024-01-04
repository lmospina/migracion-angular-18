import { Router } from 'express';
import ParametrizacionProductosController from '../sources/parametrizacionProductos/parametrizacionProductos.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const ParametrizacionProductos:ParametrizacionProductosController = new ParametrizacionProductosController();
const wrap:object = {ctrl: ParametrizacionProductos, file: 'ParametrizacionProductos'};


router.route('/listarContratos')
    .get((req:any, res:any) => tcWrapper(ParametrizacionProductos.listarContratos, wrap, req, res)());

    router.route('/actualizarContrato')
    .post((req:any, res:any) => tcWrapper(ParametrizacionProductos.actualizarContrato, wrap, req, res)());

    router.route('/listarVendedor')
    .get((req:any, res:any) => tcWrapper(ParametrizacionProductos.listarVendedor, wrap, req, res)());

    router.route('/listadoProductosContrato')
     .get((req:any, res:any) => tcWrapper(ParametrizacionProductos.listadoProductosContrato, wrap, req, res)());


router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

// module.exports = router;
    export default router;
