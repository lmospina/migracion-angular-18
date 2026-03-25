import { Router } from 'express';
import ofeController from '../sources/openFilesExternals/openFilesExternals.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';
import cnst from '../lib/Constants'

const router = Router();
const ofe: ofeController = new ofeController();
const wrap: object = { ctrl: ofe, file: 'ofe' };

// router.route('/generarPDF')
//     .get((req: any, res: any) => tcWrapper(ofe.generarPDF, wrap, req, res)());
 router.route('/getUrlExternalFiles')
    .get((req: any, res: any) => tcWrapper(ofe.getUrlExternalFiles, wrap, req, res)());

// router.route('/generarPDF')
//     .post((req: any, res: any) => tcWrapper(ofe.generarPDF, wrap, req, res)());

export default router;
