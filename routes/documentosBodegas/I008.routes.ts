import { Router } from 'express';
import tcWrapper from '../../global_helpers/middlewares/errorHandler';
import I008Controller from '../../sources/documentosbodegas/I008/I008.controller';


const router = Router();
const I008:I008Controller = new I008Controller();
const wrap:object = {ctrl: I008, file: 'I008'};


router.route('/listarTraslados')
    .get((req:any, res:any) => tcWrapper(I008.listarTraslados, wrap, req, res)());

// router.route('/listarProductosRecepcionMercancia')
//     .get((req:any, res:any) => tcWrapper(OrdenesCompra.listarProductosRecepcionMercancia, wrap, req, res)());

// router.route('/insertarRecepcionMercancia')
//     .post((req:any, res:any) => tcWrapper(OrdenesCompra.insertarRecepcionMercancia, wrap, req, res)());

    
router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));


export default router;
