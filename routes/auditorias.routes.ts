import { Router } from 'express';
import ProductosController from '../sources/productos/productos.controller';
import AuditoriasController from '../sources/auditorias/auditorias.controller'
import AuthenticationController from '../sources/authentication/authentication.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';
import multer from 'multer'
import cnst from '../lib/Constants'

const router = Router();
const Productos:ProductosController = new ProductosController();
const Auditorias:AuditoriasController = new AuditoriasController();
const wrap:object = {ctrl: Auditorias, file: 'Auditorias'};
const Authentication:AuthenticationController = new AuthenticationController();


// router.route('/listarProductos')
//     .get((req:any, res:any) => Productos.listarProductos(req, res));

// router.route('/consultarLogsLotes')
//     .get((req:any, res:any) => Productos.consultarLogsLotes(req, res));

// router.route('/actulizaEstadoProducto')
//     .post((req:any, res:any) => codificacionProductos.actulizaEstadoProducto(req, res));

router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

export default router;