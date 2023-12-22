import { Router } from 'express';
import RotulosController from '../sources/rotulos/rotulos.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const rotulos:RotulosController = new RotulosController();
const wrap:object = {ctrl: rotulos, file: 'rotulos'};

router.route('/listarClientes')
    .get((req:any, res:any) => tcWrapper(rotulos.listarClientes, wrap, req, res)());

router.route('/consultarDocumentosUsuario')
    .get((req:any, res:any) => tcWrapper(rotulos.consultarDocumentosUsuario, wrap, req, res)());

router.route('/verificarDocumentos')
    .post((req:any, res:any) => tcWrapper(rotulos.verificarDocumentos, wrap, req, res)());

router.route('/generarRotuloCaja')
    .post((req:any, res:any) => tcWrapper(rotulos.generarRotuloCaja, wrap, req, res)());





router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

// module.exports = router;
    export default router;
