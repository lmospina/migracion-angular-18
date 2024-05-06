import { Router } from "express";
import tcWrapper from '../global_helpers/middlewares/errorHandler';
import sincronizacionDocumentosController from "../sources/sincronizacionDocumentos/sincronizacionDocumentos.controller";

const router = Router();
const sincronizacionDocumentos:sincronizacionDocumentosController = new sincronizacionDocumentosController();
const wrap:object = {ctrl: sincronizacionDocumentos, file: 'SincronizacionDocumentos'};


router.route('/sincronizarDocumentos')
    .post((req: any, res: any) => tcWrapper(sincronizacionDocumentos.sincronizarDocumentos, wrap, req, res)());

router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente PedidosCliente'));


export default router;

