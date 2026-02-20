import { Router } from 'express';
import PqrsController from '../sources/pqrs/pqrs.controllers';
import tcWrapper from '../global_helpers/middlewares/errorHandler';
import multer from 'multer';

const router = Router();
const pqrs: PqrsController = new PqrsController();
const wrap: object = { ctrl: pqrs, file: 'pqrs' };
const upload = multer();


// Obtener datos iniciales
router.route('/datos-iniciales/:empresa_id')
    .get((req: any, res: any) => tcWrapper(pqrs.obtenerDatosIniciales, wrap, req, res)());

// Crear caso
router.route('/crearCaso')
    .post(
        upload.single('archivo'),
        (req: any, res: any) => tcWrapper(pqrs.crearCaso, wrap, req, res)()
    );

// Crear caso servicio al cliente
router.route('/crearCasoSc')
    .post(
        upload.single('archivo'),
        (req: any, res: any) => tcWrapper(pqrs.crearCasoSc, wrap, req, res)()
    );

router.route('/generarPDF')
    .get((req: any, res: any) => tcWrapper(pqrs.generarPDF, wrap, req, res)());

router.route('/validarDocumentos')
    .get((req: any, res: any) => tcWrapper(pqrs.validarDocumentos, wrap, req, res)());

//descargarArchivo
router.route('/descargarArchivo')
    .get((req: any, res: any) => tcWrapper(pqrs.descargarArchivo, wrap, req, res)());

// Listar casos
router.route('/listarCasos')
    .get((req: any, res: any) => tcWrapper(pqrs.listarCasos, wrap, req, res)());

// Listar categoria servicio al cliente
router.route('/ListarCategoriaSc')
    .get((req: any, res: any) => tcWrapper(pqrs.ListarCategoriaSc, wrap, req, res)());
// Listar farmacias
router.route('/listarFarmacia')
    .get((req: any, res: any) => tcWrapper(pqrs.listarFarmacia, wrap, req, res)());

// Listar paciente
router.route('/listarPaciente')
    .get((req: any, res: any) => tcWrapper(pqrs.listarPaciente, wrap, req, res)());

// Listar clientes
router.route('/listarCliente')
    .get((req: any, res: any) => tcWrapper(pqrs.listarCliente, wrap, req, res)());

// Listar documentos prefijos
router.route('/listarDocumentos')
    .get((req: any, res: any) => tcWrapper(pqrs.listarDocumentos, wrap, req, res)());

    // Listar productos
router.route('/listarProducto')
    .get((req: any, res: any) => tcWrapper(pqrs.listarProducto, wrap, req, res)());

   // Listar productos de documento seleccionado
router.route('/ListarProductosDoc')
    .get((req: any, res: any) => tcWrapper(pqrs.ListarProductosDoc, wrap, req, res)());

        // Listar opciones de novedades
router.route('/listarNovedades')
    .get((req: any, res: any) => tcWrapper(pqrs.listarNovedades, wrap, req, res)());

router.route('/listarAreaEmpresa')
    .get((req: any, res: any) => tcWrapper(pqrs.listarAreaEmpresa, wrap, req, res)());

router.route('/listarPrioridad')
    .get((req: any, res: any) => tcWrapper(pqrs.listarPrioridad, wrap, req, res)());

// Obtener detalle de caso
router.route('/obtenerDetalleCaso')
    .get((req: any, res: any) => tcWrapper(pqrs.obtenerDetalleCaso, wrap, req, res)());

// Actualizar caso
router.route('/actualizarCaso')
    .post((req: any, res: any) => tcWrapper(pqrs.actualizarCaso, wrap, req, res)());

router.route('/generarPDF')
    .post((req: any, res: any) => tcWrapper(pqrs.generarPDF, wrap, req, res)());

export default router;
