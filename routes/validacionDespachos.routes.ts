import { Router } from 'express';
import express from 'express';
import ValidacionDespachosController from '../sources/validacionDespachos/validacionDespachos.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';
import multer from 'multer';
import cnst from '../lib/Constants'

const uploadFile = multer.diskStorage({
    destination: function (req: Request, file: any, cb: any) {
        cb(null, cnst.rutaUploadFiles)
    },
    filename: function(req: Request, file: any, cb: any){
        cb(null, file.originalname)
    }
})

const router = Router();
const validacionD:ValidacionDespachosController = new ValidacionDespachosController();
const wrap:object = {ctrl: validacionD, file: 'validacionD'};

const upload = multer({
    storage: uploadFile, 
    limits: {
        fieldSize: 10 * 1024 * 1024, // 10 MB (ajusta según tus necesidades)
    }
})

router.route('/listarTransportadoras')
    .get((req:any, res:any) => tcWrapper(validacionD.listarTransportadoras, wrap, req, res)());

router.route('/listarRegistroEntrada')
    .get((req:any, res:any) => tcWrapper(validacionD.listarRegistroEntrada, wrap, req, res)());

router.route('/listarTerceros')
    .get((req:any, res:any) => tcWrapper(validacionD.listarTerceros, wrap, req, res)());

router.route('/listarPrefijosEspecialEmpresa')
    .get((req:any, res:any) => tcWrapper(validacionD.listarPrefijosEspecialEmpresa, wrap, req, res)());

router.route('/listarCiudadesPais')
    .get((req:any, res:any) => tcWrapper(validacionD.listarCiudadesPais, wrap, req, res)());

router.route('/listarRegistroSalida')
    .get((req:any, res:any) => tcWrapper(validacionD.listarRegistroSalida, wrap, req, res)());

router.route('/listarEmpresas')
    .get((req:any, res:any) => tcWrapper(validacionD.listarEmpresas, wrap, req, res)());

router.route('/consultarDocumentosUsuario')
    .get((req:any, res:any) => tcWrapper(validacionD.consultarDocumentosUsuario, wrap, req, res)());

router.route('/listarImagenes')
    .get((req:any, res:any) => tcWrapper(validacionD.listarImagenes, wrap, req, res)());

router.route('/listarCentrosUtilidadbodega')
    .get((req:any, res:any) => tcWrapper(validacionD.listarCentrosUtilidadbodega, wrap, req, res)());

router.route('/listarClientesCiudad')
    .get((req:any, res:any) => tcWrapper(validacionD.listarClientesCiudad, wrap, req, res)());

router.route('/documentosDespachosPorCliente')
    .get((req:any, res:any) => tcWrapper(validacionD.documentosDespachosPorCliente, wrap, req, res)());

router.route('/documentosDespachosPorFarmacia')
    .get((req:any, res:any) => tcWrapper(validacionD.documentosDespachosPorFarmacia, wrap, req, res)());

router.route('/listarDespachosAprobados')
    .post((req:any, res:any) => tcWrapper(validacionD.listarDespachosAprobados, wrap, req, res)());

router.route('/validarExistenciaDocumento')
    .post((req:any, res:any) => tcWrapper(validacionD.validarExistenciaDocumento, wrap, req, res)());

router.route('/consultarDocumentosPlanillaDespachoDetalle')
    .post((req:any, res:any) => tcWrapper(validacionD.consultarDocumentosPlanillaDespachoDetalle, wrap, req, res)());

router.route('/registroEntrada')
    .post((req:any, res:any) => tcWrapper(validacionD.registroEntrada, wrap, req, res)());

router.route('/modificarRegistroEntradaBodega')
    .post((req:any, res:any) => tcWrapper(validacionD.modificarRegistroEntradaBodega, wrap, req, res)());

router.route('/registroSalidaBodega')
    .post((req:any, res:any) => tcWrapper(validacionD.registroSalidaBodega, wrap, req, res)());

router.route('/registrarAprobacion')
    .post((req:any, res:any) => tcWrapper(validacionD.registrarAprobacion, wrap, req, res)());

router.route('/uploadFile')
    .post( upload.array('files'), (req:any, res:any) =>tcWrapper(validacionD.uploadFile, wrap, req, res)())

router.route('/eliminarImagen')
    .post((req:any, res:any) => tcWrapper(validacionD.eliminarImagen, wrap, req, res)());


router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

// module.exports = router;
    export default router;
