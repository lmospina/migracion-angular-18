import { Router } from 'express';
import tcWrapper from '../../global_helpers/middlewares/errorHandler';
import I014Controller from '../../sources/documentosbodegas/I014/I014.controller';


const router = Router();
const I014:I014Controller = new I014Controller();
const wrap:object = {ctrl: I014, file: 'I014'};

router.route('/listarClientes')
    .get((req:any, res:any) => tcWrapper(I014.listarClientes, wrap, req, res)());
    
router.route('/listarRemisiones')
    .get((req:any, res:any) => tcWrapper(I014.listarRemisiones, wrap, req, res)());
    
router.route('/listarProductosRemision')
    .get((req:any, res:any) => tcWrapper(I014.listarProductosRemision, wrap, req, res)());
    
router.route('/newDocTemporal')
    .post((req:any, res:any) => tcWrapper(I014.newDocTemporal, wrap, req, res)());
    
router.route('/consultarProductosDevueltos')
    .get((req:any, res:any) => tcWrapper(I014.consultarProductosDevueltos, wrap, req, res)());
    
router.route('/eliminarGetDocTemporal')
    .post((req:any, res:any) => tcWrapper(I014.eliminarGetDocTemporal, wrap, req, res)());
    
router.route('/crearDocumento')
    .post((req:any, res:any) => tcWrapper(I014.crearDocumento, wrap, req, res)());
    
router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));


export default router;
