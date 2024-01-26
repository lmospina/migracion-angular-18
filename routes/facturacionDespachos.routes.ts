import { Router } from 'express';
import FacturacionDespachosController from '../sources/facturacionDespachos/facturacionDespachos.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const facturacionDespachos:FacturacionDespachosController = new FacturacionDespachosController();
const wrap:object = {ctrl: facturacionDespachos, file: 'auditoriaPedidos'};

router.route('/listarTiposTerceros')
    .get((req:any, res:any) => tcWrapper(facturacionDespachos.listarTiposTerceros, wrap, req, res)());

router.route('/listarClientes')
    .get((req:any, res:any) => tcWrapper(facturacionDespachos.listarClientes, wrap, req, res)());

router.route('/listarPedidosClientes')
    .get((req:any, res:any) => tcWrapper(facturacionDespachos.listarPedidosClientes, wrap, req, res)());


router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

export default router;

