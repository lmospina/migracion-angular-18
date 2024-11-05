import { Router } from 'express';
import ParametrizacionProductosController from '../sources/parametrizacionProductos/parametrizacionProductos.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const ParametrizacionProductos:ParametrizacionProductosController = new ParametrizacionProductosController();
const wrap:object = {ctrl: ParametrizacionProductos, file: 'ParametrizacionProductosClientes'};


router.route('/listarContratos')
    .get((req:any, res:any) => tcWrapper(ParametrizacionProductos.listarContratos, wrap, req, res)());

router.route('/listarVendedor')
    .get((req:any, res:any) => tcWrapper(ParametrizacionProductos.listarVendedor, wrap, req, res)());

router.route('/listadoProductosContrato')
    .get((req:any, res:any) => tcWrapper(ParametrizacionProductos.listadoProductosContrato, wrap, req, res)());

router.route('/listarProductosAgregar')
    .get((req:any, res:any) => tcWrapper(ParametrizacionProductos.listarProductosAgregar, wrap, req, res)());

router.route('/listarTercero')
    .get((req:any, res:any) => tcWrapper(ParametrizacionProductos.listarTercero, wrap, req, res)());

router.route('/unidadNegocioActual')
    .get((req:any, res:any) => tcWrapper(ParametrizacionProductos.unidadNegocioActual, wrap, req,res )());

router.route('/unidadNegocio')
    .get((req:any, res:any) => tcWrapper(ParametrizacionProductos.unidadNegocio, wrap, req,res )());

router.route('/verificarEstado')
    .get((req:any, res:any) => tcWrapper(ParametrizacionProductos.verificarEstado, wrap, req,res )());

router.route('/actualizarContrato')
    .post((req:any, res:any) => tcWrapper(ParametrizacionProductos.actualizarContrato, wrap, req, res)());

router.route('/actualizarPrecioPactado')
    .post((req:any, res:any) => tcWrapper(ParametrizacionProductos.actualizarPrecioPactado, wrap, req, res)());

router.route('/removeProduct')
    .post((req:any, res:any) => tcWrapper(ParametrizacionProductos.removeProduct, wrap, req, res)());

router.route('/removeAllProducts')
    .post((req:any, res:any) => tcWrapper(ParametrizacionProductos.removeAllProducts, wrap, req, res)());

router.route('/agregarProducto')
    .post((req:any, res:any) => tcWrapper(ParametrizacionProductos.agregarProducto,wrap, req, res)());

router.route('/crearContrato')
    .post((req: any, res: any) => tcWrapper(ParametrizacionProductos.crearContrato, wrap, req, res)());

router.route('/agregarProductoFile')
    .post((req:any, res:any) => tcWrapper(ParametrizacionProductos.agregarProducto,wrap, req, res)());

router.route('/modificarEstado')
    .post((req:any, res: any) => tcWrapper(ParametrizacionProductos.modificarEstado, wrap, req, res)())

router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));


export default router;
