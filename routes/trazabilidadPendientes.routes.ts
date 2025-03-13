import { Router } from 'express';
import trazabilidadPendientesController from '../sources/trazabilidadPendientes/trazabilidadPendientes.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const TrazabilidadPendientes: trazabilidadPendientesController = new trazabilidadPendientesController();
const wrap: object = { ctrl: TrazabilidadPendientes, file: 'TrazabilidadPendientes' };

router.route('/listarPendientes')
    .get((req: any, res: any) => tcWrapper(TrazabilidadPendientes.listarPendientes, wrap, req, res)());

router.route('/contarPendientes')
    .get((req: any, res: any) => tcWrapper(TrazabilidadPendientes.contarPendientes, wrap, req, res)());

router.route('/obtenerTopMedicamentos')
    .get((req: any, res: any) => tcWrapper(TrazabilidadPendientes.obtenerTopMedicamentos, wrap, req, res)());

router.route('/obtenerTopBarriosDomicilio')
    .get((req: any, res: any) => tcWrapper(TrazabilidadPendientes.obtenerTopBarriosDomicilio, wrap, req, res)());

    router.route('/obtenerTopFarmaciasDomicilio')
    .get((req: any, res: any) => tcWrapper(TrazabilidadPendientes.obtenerTopFarmaciasDomicilio, wrap, req, res)());

router.route('/obtenerNovedadesEntrega')
    .get((req: any, res: any) => tcWrapper(TrazabilidadPendientes.obtenerNovedadesEntrega, wrap, req, res)());

router.route('/listarTrasladosId')
    .get((req: any, res: any) => tcWrapper(TrazabilidadPendientes.listarTrasladosId, wrap, req, res)());

router.route('/listarPedidosDuana')
    .get((req: any, res: any) => tcWrapper(TrazabilidadPendientes.listarPedidosDuana, wrap, req, res)());

router.route('/listarPedidosFarmacia')
    .get((req: any, res: any) => tcWrapper(TrazabilidadPendientes.listarPedidosFarmacia, wrap, req, res)());

router.route('/listarOrdenes')
    .get((req: any, res: any) => tcWrapper(TrazabilidadPendientes.listarOrdenes, wrap, req, res)());

router.route('/guardarTramitePendiente')
    .post((req: any, res: any) => tcWrapper(TrazabilidadPendientes.guardarTramitePendiente, wrap, req, res)());

router.route('/actualizarTramitePendiente/:id')
    .put((req: any, res: any) => tcWrapper(TrazabilidadPendientes.actualizarTramitePendiente, wrap, req, res)());

router.route('/cargarArchivoAgotado/:id')
    .put((req: any, res: any) => tcWrapper(TrazabilidadPendientes.cargarArchivoAgotado, wrap, req, res)());

router.route('/cambiarEstadoPendiente/:id')
    .put((req: any, res: any) => tcWrapper(TrazabilidadPendientes.cambiarEstadoPendiente, wrap, req, res)());

router.route('/generarPDFUltimaEntrega')
    .post((req: any, res: any) => tcWrapper(TrazabilidadPendientes.generarPDfUltimaEntrega, wrap, req, res)());

router.route('/envioSms')
    .post((req: any, res: any) => tcWrapper(TrazabilidadPendientes.envioSms, wrap, req, res)());

router.route('*')
    .get((req: any, res: any) => res.send('Ruta inexistente'));


export default router;
