import { Router } from 'express';
import FacturacionDespachosController from '../sources/facturacionDespachos/facturacionDespachos.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const facturacionDespachos:FacturacionDespachosController = new FacturacionDespachosController();
const wrap:object = {ctrl: facturacionDespachos, file: 'facturacionDespachos'};

router.route('/listarTiposTerceros')
    .get((req:any, res:any) => tcWrapper(facturacionDespachos.listarTiposTerceros, wrap, req, res)());

router.route('/listarClientes')
    .get((req:any, res:any) => tcWrapper(facturacionDespachos.listarClientes, wrap, req, res)());

router.route('/listarPedidosClientes')
    .get((req:any, res:any) => tcWrapper(facturacionDespachos.listarPedidosClientes, wrap, req, res)());

router.route('/imprimirDocumentoDespacho')
    .get((req:any, res:any) => tcWrapper(facturacionDespachos.imprimirDocumentoDespacho, wrap, req, res)());

router.route('/generarPdfPedido')
    .post((req:any, res:any) => tcWrapper(facturacionDespachos.generarPdfPedido, wrap, req, res)());

router.route('/generarFacturaIndividual')
    .post((req:any, res:any) => tcWrapper(facturacionDespachos.generarFacturaIndividual, wrap, req, res)());

router.route('/generarFacturacionGrupalPlano')
    .post((req:any, res:any) => tcWrapper(facturacionDespachos.generarFacturacionGrupalPlano, wrap, req, res)());
    

router.route('/generarFacturaAgrupada')
    .post((req:any, res:any) => tcWrapper(facturacionDespachos.generarFacturaAgrupada, wrap, req, res)());

router.route('/procesarDespachos')
    .post((req:any, res:any) => tcWrapper(facturacionDespachos.procesarDespachos, wrap, req, res)());

router.route('/consultarDocumentosPorTipo')
    .get((req:any, res:any) => tcWrapper(facturacionDespachos.consultarDocumentosPorTipo, wrap, req, res)());

router.route('/listarFacturasGeneradas')
    .get((req:any, res:any) => tcWrapper(facturacionDespachos.listarFacturasGeneradas, wrap, req, res)());

router.route('/inahilitarDespachoFactura')
    .post((req:any, res:any) => tcWrapper(facturacionDespachos.inahilitarDespachoFactura, wrap, req, res)());

router.route('/procesosFacturacion')
    .get((req:any, res:any) => tcWrapper(facturacionDespachos.procesosFacturacion, wrap, req, res)());

router.route('/listarFacturasConsumoBarranquillaTemporales')
    .get((req:any, res:any) => tcWrapper(facturacionDespachos.listarFacturasConsumoBarranquillaTemporales, wrap, req, res)());

router.route('/listarProductosConsumo')
    .get((req:any, res:any) => tcWrapper(facturacionDespachos.listarProductosConsumo, wrap, req, res)());

router.route('/generarFacturasAgrupadasEnProceso')
    .post((req:any, res:any) => tcWrapper(facturacionDespachos.generarFacturasAgrupadasEnProceso, wrap, req, res)());

router.route('/subirArchivo')
    .post((req:any, res:any) => tcWrapper(facturacionDespachos.subirArchivo, wrap, req, res)());

router.route('/subirArchivoGrupal')
    .post((req:any, res:any) => tcWrapper(facturacionDespachos.subirArchivoGrupal, wrap, req, res)());

router.route('/mofidicarProductosTemporalFactFarmacias')
    .post((req:any, res:any) => tcWrapper(facturacionDespachos.mofidicarProductosTemporalFactFarmacias, wrap, req, res)());

router.route('/eliminararProductoTemporalFactFarmacias')
    .post((req:any, res:any) => tcWrapper(facturacionDespachos.eliminararProductoTemporalFactFarmacias, wrap, req, res)());
    

router.route('/eliminarTemporalFacturaConsumoBarranquilla')
    .post((req:any, res:any) => tcWrapper(facturacionDespachos.eliminarTemporalFacturaConsumoBarranquilla, wrap, req, res)());

router.route('/imprimirCsv')
    .get((req:any, res:any) => tcWrapper(facturacionDespachos.imprimirCsv, wrap, req, res)());

router.route('/listarClientesGeneral')
    .get((req:any, res:any) => tcWrapper(facturacionDespachos.listarClientesGeneral, wrap, req, res)());

router.route('/listarFacturasTemporales')
    .get((req:any, res:any) => tcWrapper(facturacionDespachos.listarFacturasTemporales, wrap, req, res)());


router.route('/listarDocumentosPorFacturar')
    .get((req:any, res:any) => tcWrapper(facturacionDespachos.listarDocumentosPorFacturar, wrap, req, res)());

router.route('/consultarDetalleTemporalFacturaConsumo')
    .get((req:any, res:any) => tcWrapper(facturacionDespachos.consultarDetalleTemporalFacturaConsumo, wrap, req, res)());

router.route('/obtenerDetallePorFacturar')
    .get((req:any, res:any) => tcWrapper(facturacionDespachos.obtenerDetallePorFacturar, wrap, req, res)());

router.route('/eliminarProductoTemporalFacturaConsumo')
    .post((req:any, res:any) => tcWrapper(facturacionDespachos.eliminarProductoTemporalFacturaConsumo, wrap, req, res)());

router.route('/eliminarTotalTemporalFacturaConsumo')
    .post((req:any, res:any) => tcWrapper(facturacionDespachos.eliminarTotalTemporalFacturaConsumo, wrap, req, res)());

router.route('/generarTemporalFacturaConsumo')
    .post((req:any, res:any) => tcWrapper(facturacionDespachos.generarTemporalFacturaConsumo, wrap, req, res)());

router.route('/generarFacturaXConsumo')
    .post((req:any, res:any) => tcWrapper(facturacionDespachos.generarFacturaXConsumo, wrap, req, res)());

router.route('/guardarFirma')
    .post((req:any, res:any) => tcWrapper(facturacionDespachos.guardarFirma, wrap, req, res)());


router.route('/obtenerPedidosClientes')
    .get((req:any, res:any) => tcWrapper(facturacionDespachos.obtenerPedidosClientes, wrap, req, res)());

router.route('/generarReporteFacturaGeneradaDian')
    .get((req:any, res:any) => tcWrapper(facturacionDespachos.generarReporteFacturaGeneradaDian, wrap, req, res)());

router.route('/generarReporteFacturaGenerada')
    .get((req:any, res:any) => tcWrapper(facturacionDespachos.generarReporteFacturaGenerada, wrap, req, res)());

router.route('/generarSincronizacionDianIndividual')
    .post((req:any, res:any) => tcWrapper(facturacionDespachos.generarSincronizacionDianIndividual, wrap, req, res)());

router.route('/generarSincronizacionDianMultiple')
    .post((req:any, res:any) => tcWrapper(facturacionDespachos.generarSincronizacionDianMultiple, wrap, req, res)());

router.route('/generarSincronizacionDianGrupoConsumo')
    .post((req:any, res:any) => tcWrapper(facturacionDespachos.generarSincronizacionDianGrupoConsumo, wrap, req, res)());

    


router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

export default router;

