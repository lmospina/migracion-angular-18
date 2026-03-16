import { Router } from 'express';
import PqrsController from '../sources/pqrs/pqrs.controllers';
import tcWrapper from '../global_helpers/middlewares/errorHandler';
import multer from 'multer';
import cnst from '../lib/Constants'

const router = Router();
const pqrs: PqrsController = new PqrsController();
const wrap: object = { ctrl: pqrs, file: 'pqrs' };
const uploadFile = multer.diskStorage({
    destination: function (req: Request, file: any, cb: any) {
        cb(null, cnst.rutaUploadDocumentosPqrs);
    },
    filename: function (req: Request, file: any, cb: any) {
        cb(null, file.originalname);
    },
});
const upload = multer({
    storage: uploadFile,
    limits:{
        fileSize: 3 * 1024 * 1024,
    }
});

router.route('/crearCaso')
    .post(upload.single('archivo'), (req: any, res: any) => tcWrapper(pqrs.crearCaso, wrap, req, res)());

router.route('/generarPDF')
    .get((req: any, res: any) => tcWrapper(pqrs.generarPDF, wrap, req, res)());

router.route('/validarDocumentos')
    .get((req: any, res: any) => tcWrapper(pqrs.validarDocumentos, wrap, req, res)());

router.route('/descargarArchivo')
    .get((req: any, res: any) => tcWrapper(pqrs.descargarArchivo, wrap, req, res)());

router.route('/listarCasos')
    .get((req: any, res: any) => tcWrapper(pqrs.listarCasos, wrap, req, res)());

router.route('/ListarCategoriaSc')
    .get((req: any, res: any) => tcWrapper(pqrs.ListarCategoriaSc, wrap, req, res)());

router.route('/listarFarmacia')
    .get((req: any, res: any) => tcWrapper(pqrs.listarFarmacia, wrap, req, res)());

router.route('/listarPaciente')
    .get((req: any, res: any) => tcWrapper(pqrs.listarPaciente, wrap, req, res)());

router.route('/listarCliente')
    .get((req: any, res: any) => tcWrapper(pqrs.listarCliente, wrap, req, res)());

router.route('/listarDocumentos')
    .get((req: any, res: any) => tcWrapper(pqrs.listarDocumentos, wrap, req, res)());

router.route('/listarProducto')
    .get((req: any, res: any) => tcWrapper(pqrs.listarProducto, wrap, req, res)());

router.route('/ListarProductosDoc')
    .get((req: any, res: any) => tcWrapper(pqrs.ListarProductosDoc, wrap, req, res)());

router.route('/listarNovedades')
    .get((req: any, res: any) => tcWrapper(pqrs.listarNovedades, wrap, req, res)());

router.route('/listarAreaEmpresa')
    .get((req: any, res: any) => tcWrapper(pqrs.listarAreaEmpresa, wrap, req, res)());

router.route('/listarPrioridad')
    .get((req: any, res: any) => tcWrapper(pqrs.listarPrioridad, wrap, req, res)());

router.route('/obtenerDetalleCaso')
    .get((req: any, res: any) => tcWrapper(pqrs.obtenerDetalleCaso, wrap, req, res)());

router.route('/actualizarCaso')
    .post((req: any, res: any) => tcWrapper(pqrs.actualizarCaso, wrap, req, res)());

router.route('/generarPDF')
    .post((req: any, res: any) => tcWrapper(pqrs.generarPDF, wrap, req, res)());

export default router;
