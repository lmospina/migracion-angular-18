import { Router } from 'express';
import KardexController from '../sources/kardex/kardex.controller';
import AuthenticationController from '../sources/authentication/authentication.controller';
import ProductosController from '../sources/productos/productos.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
// const OrdenesCompra:OrdenesCompraController = new OrdenesCompraController();
const Kardex: KardexController = new KardexController();
const Productos:ProductosController = new ProductosController();
const wrap:object = {ctrl: Kardex, file: 'Kardex'};
const Authentication: AuthenticationController = new AuthenticationController();

router.route('/listarEmpresas')
    .get((req: any, res: any) => tcWrapper(Kardex.listarEmpresas, wrap, req, res)());

router.route('/listarCentrosUtilidadEmpresa')
    .get((req: any, res: any) => tcWrapper(Kardex.listarCentrosUtilidadEmpresa, wrap, req, res)());

router.route('/listarBodegasEmpresa')
    .get((req: any, res: any) => tcWrapper(Kardex.listarBodegasEmpresa, wrap, req, res)());

router.route('/listarExistenciasProducto')
    .get((req: any, res: any) => tcWrapper(Kardex.listarExistenciasProducto, wrap, req, res)());
    
router.route('/listarHomologacionProductos')
    .get((req: any, res: any) => tcWrapper(Kardex.listarHomologacionProductos, wrap, req, res)());

router.route('/listarProductosMovimientos')
    .get((req: any, res: any) => tcWrapper(Kardex.listarProductosMovimientos, wrap, req, res)());

router.route('/consultarExistenciasProducto')
    .post((req: any, res: any) => tcWrapper(Kardex.consultarExistenciasProducto, wrap, req, res)());

router.route('/actualizarExistenciasProductos')
    .post((req: any, res: any) => tcWrapper(Kardex.actualizarExistenciasProductos, wrap, req, res)());

router.route('/listarMovimientosLogs')
    .get((req: any, res: any) => tcWrapper(Kardex.listarMovimientosLogs, wrap, req, res)());

router.route('/guardarExistenciaBodega')
    .post((req: any, res: any) => tcWrapper(Kardex.guardarExistenciaBodega, wrap, req, res)());

router.route('/listarMovimientosProductos')
    .get((req: any, res: any) => tcWrapper(Kardex.listarMovimientosProductos, wrap, req, res)());

router.route('/listarProductos')
    .get((req: any, res: any) => tcWrapper(Kardex.listarProductos, wrap, req, res)());

router.route('/consultarLogsLotes')
    .get((req: any, res: any) => tcWrapper(Kardex.consultarLogsLotes, wrap, req, res)());

router.route('/listarProductosUbicaciones')
    .get((req: any, res: any) => tcWrapper(Kardex.listarProductosUbicaciones, wrap, req, res)());

router.route('/validaProductos')
    .get((req: any, res: any) => tcWrapper(Kardex.validaProductos, wrap, req, res)());

router.route('/actualizarProductosUbicaciones')
    .post((req: any, res: any) => tcWrapper(Kardex.actualizarProductosUbicaciones, wrap, req, res)());

router.route('/actualizarValidarCantidadProducto')
    .post((req: any, res: any) => tcWrapper(Kardex.actualizarValidarCantidadProducto, wrap, req, res)());

router.route('/insertarProductoUbicacion')
    .post((req: any, res: any) => tcWrapper(Kardex.insertarProductoUbicacion, wrap, req, res)());

export default router;