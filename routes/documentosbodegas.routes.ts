import { Router } from 'express';
import documentosbodegasController from '../sources/documentosbodegas/documentosbodegas.controller';
import AuthenticationController from '../sources/authentication/authentication.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const documentosbodegas: documentosbodegasController = new documentosbodegasController();
const wrap: object = { ctrl: documentosbodegas, file: 'documentosbodegas' };
const Authentication: AuthenticationController = new AuthenticationController();

router.route('/consultarDocumentosUsuario')
    .get((req: any, res: any) => tcWrapper(documentosbodegas.consultarDocumentosUsuario, wrap, req, res)());


export default router;