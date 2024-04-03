import { Router } from 'express';
import tcWrapper from '../../global_helpers/middlewares/errorHandler';
import I011Controller from '../../sources/documentosbodegas/I011/I011.controller';


const router = Router();
const I011:I011Controller = new I011Controller();
const wrap:object = {ctrl: I011, file: 'I011'};


router.route('/listarBodegas')
    .get((req:any, res:any) => tcWrapper(I011.listarBodegas, wrap, req, res)());

router.route('/listarEmpresas')
    .get((req:any, res:any) => tcWrapper(I011.listarEmpresas, wrap, req, res)());

router.route('/listarDevoluciones')
    .get((req:any, res:any) => tcWrapper(I011.listarDevoluciones, wrap, req, res)());

router.route('/consultarDetalleDevolucion')
    .get((req:any, res:any) => tcWrapper(I011.consultarDetalleDevolucion, wrap, req, res)());

router.route('/listarNovedades')
    .get((req:any, res:any) => tcWrapper(I011.listarNovedades, wrap, req, res)());

router.route('/consultarProductosValidados')
    .get((req:any, res:any) => tcWrapper(I011.consultarProductosValidados, wrap, req, res)());

router.route('/eliminarGetDocTemporal')
    .post((req:any, res:any) => tcWrapper(I011.eliminarGetDocTemporal, wrap, req, res)());

router.route('/newDocTemporal')
    .post((req:any, res:any) => tcWrapper(I011.newDocTemporal, wrap, req, res)());

router.route('/agregarItem')
    .post((req:any, res:any) => tcWrapper(I011.agregarItem, wrap, req, res)());

router.route('/eliminarItem')
    .post((req:any, res:any) => tcWrapper(I011.eliminarItem, wrap, req, res)());

router.route('/crearDocumento')
    .post((req:any, res:any) => tcWrapper(I011.crearDocumento, wrap, req, res)());

// router.route('/listarProductosRecepcionMercancia')
//     .get((req:any, res:any) => tcWrapper(OrdenesCompra.listarProductosRecepcionMercancia, wrap, req, res)());

// router.route('/insertarRecepcionMercancia')
//     .post((req:any, res:any) => tcWrapper(OrdenesCompra.insertarRecepcionMercancia, wrap, req, res)());

    
router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));


export default router;
