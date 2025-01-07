import { Router } from 'express';
import tcWrapper from '../../global_helpers/middlewares/errorHandler';
import T001Controller from '../../sources/documentosbodegas/T001/T001.controller';


const router = Router();
const T001:T001Controller = new T001Controller();
const wrap:object = {ctrl: T001, file: 'T001'};


// router.route('/consultarProductosValidados')
//     .get((req:any, res:any) => tcWrapper(T001.consultarProductosValidados, wrap, req, res)());

// router.route('/eliminarGetDocTemporal')
//     .post((req:any, res:any) => tcWrapper(T001.eliminarGetDocTemporal, wrap, req, res)());

router.route('/obtenerCentrosUtilidadEmpresa')
    .get((req:any, res:any) => tcWrapper(T001.obtenerCentrosUtilidadEmpresa, wrap, req, res)());

router.route('/obtenerBodegasEmpresaCentroUtilidad')
    .get((req:any, res:any) => tcWrapper(T001.obtenerBodegasEmpresaCentroUtilidad, wrap, req, res)());

router.route('/listarProductos')
    .get((req:any, res:any) => tcWrapper(T001.listarProductos, wrap, req, res)());

router.route('/isExistenciaEnBodegaDestino')
    .get((req:any, res:any) => tcWrapper(T001.isExistenciaEnBodegaDestino, wrap, req, res)());

router.route('/listarProductosTemporal')
    .get((req:any, res:any) => tcWrapper(T001.listarProductosTemporal, wrap, req, res)());

router.route('/newDocTemporal')
    .post((req:any, res:any) => tcWrapper(T001.newDocTemporal, wrap, req, res)());

router.route('/addItemDocTemporal')
    .post((req:any, res:any) => tcWrapper(T001.addItemDocTemporal, wrap, req, res)());

router.route('/actualizarProductoTemporal')
    .post((req:any, res:any) => tcWrapper(T001.actualizarProductoTemporal, wrap, req, res)());

router.route('/eliminarProductoTemporal')
    .post((req:any, res:any) => tcWrapper(T001.eliminarProductoTemporal, wrap, req, res)());

router.route('/eliminarDocumentoTemporal')
    .post((req:any, res:any) => tcWrapper(T001.eliminarDocumentoTemporal, wrap, req, res)());

router.route('/crearDocumento')
    .post((req:any, res:any) => tcWrapper(T001.crearDocumento, wrap, req, res)());

router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));


export default router;
