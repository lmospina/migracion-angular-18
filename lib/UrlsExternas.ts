import Settings from './Settings';

// const certicamara = Settings.prod ? "https://v4.certifactura.co":"https://preproduccionv4.certifactura.co";
const CERTICAMARA2 = (Settings.prod) ? "https://vp.certifactura.co" : "https://devv5.certifactura.co";
const FINANCIERODUANA = (Settings.prod) ? "https://fi.duanaltda.com/SinergiasFinanciero3-ejb" : "https://duana-fidev.duanaltda.com/SinergiasFinanciero3-ejb";
const COSMITET = (Settings.prod) ? "https://dusoft.cosmitet.net/dusoft/ws/" : "https://dusoftimp.cosmitet.net/andres.benitez/asistencial/ws/"
const CARTAGENA = (Settings.prod) ? "https://dusoft.clinicaelbosque.net/ws/" : "https://migracion.cosmitet.net/jose.rojas/asistencial/ws/";
const DUMIAN = (Settings.prod) ? "https://dusoft.cosmitet.net/dusoft/ws/" : "https://migracion.cosmitet.net/jhonny.benavides/asistencial/ws/";
const PENITAS = (Settings.prod) ? "https://dusoft.clipesincelejo.com/ws/" : "https://dusoftimp.cosmitet.net/implementacion/sincelejo/asistencial/ws/";
const SANTASOFIA = (Settings.prod) ? "https://dusoft.clinicasantasofia.com/ws/" : "https://dusoftimp.cosmitet.net/implementacion/buenaventura/asistencial/ws/";
const CUCUTA = (Settings.prod) ? "http://10.200.1.22/MD/asistencial/ws/" : "http://10.200.1.22/MD/ws/DocumentosEFC/WebServices.php?wsdl";
const SERVICIOREMISIONES = (Settings.prod) ? "ws_remision_medicamentos_insumos.php?wsdl" : "FacturacionClienteRemision/WebServices.php?wsdl";
const FINANCIEROCOSMITET = (Settings.prod) ? "https://fi.dc.cosmitet.net/SinergiasFinanciero3-ejb" : "http://devcosmitet.fidev.cosmitet.net/SinergiasFinanciero3-ejb";
// const FORMULAS_DISPENSADAS = (Settings.prod) ? "https://dusoft.cosmitet.net/dusoft/ws/" : "https://migracion.cosmitet.net/jose.rojas/asistencial/ws/";
const FORMULAS_DISPENSADAS = (Settings.prod) ? "https://dusoft.cosmitet.net/dusoft/ws/" : "https://migracion.cosmitet.net/oscar.clavijo/asistencial/ws/";
const   DIAS_HABILES_URL =   "https://dusoftv1.duanaltda.com/classes/CalculoFechas/";


const fi = (Settings.prod) ? "http://10.90.0.2/APP/APP_2023/" : "http://10.90.0.2/APP/PRUEBAS_ANDRES_GONZALEZ/";

const UrlsExternas = {
    WS: {
        FINANCIERO_DUANA: {
            TERCEROS: `${FINANCIERODUANA}/getTercerosClienteWS/getTercerosClienteWS?wsdl`,
        },
        DOCUMENTOS: {
            COSMITET: {
                E008: `${COSMITET}DocumentosEFC/WebServices.php?wsdl`
            },
            CARTAGENA: {
                E008: `${CARTAGENA}DocumentosEFC/WebServices.php?wsdl`
            },
            PENITAS: {
                E008: `${PENITAS}DocumentosEFC/WebServices.php?wsdl`
            },
            DUMIAN: {
                E008: `${DUMIAN}${SERVICIOREMISIONES}`
            },
            SANTASOFIA: {
                E008: `${SANTASOFIA}DocumentosEFC/WebServices.php?wsdl`
            },
            CUCUTA: {
                E008: `${CUCUTA}DocumentosEFC/WebServices.php?wsdl`
            }
        },
        FINANCIERO: {
            DUANA: `${FINANCIERODUANA}/getGestionInformacionContableWS/getGestionInformacionContableWS?wsdl`,
            COSMITET: `${FINANCIEROCOSMITET}/getGestionInformacionContableWS/getGestionInformacionContableWS?wsdl`
        },
        financieroDuanaNotaDebitoCuentasPorPagar: `${FINANCIERODUANA}/gestionNotasDebitoWS/gestionNotasDebitoWS?wsdl`,
        financieroCosmitetNotaDebitoCuentasPorPagar: `${FINANCIEROCOSMITET}/gestionNotasDebitoWS/gestionNotasDebitoWS?wsdl`,
        financieroDuanaNotaCreditoCuentasPorPagar: `${FINANCIERODUANA}/gestionNotasCreditoWS/gestionNotasCreditoWS?wsdl`,
        financieroCosmitetNotaCreditoCuentasPorPagar: `${FINANCIEROCOSMITET}/gestionNotasCreditoWS/gestionNotasCreditoWS?wsdl`,

    },
    FACTURACION_ELECTRONICA: {
        SHA1: (Settings.prod) ? 'Basic RjAwMDFEWUxUREE6M2EzOWE3ZGQ4NzMyMjM1ZTVmYjMyODJkOGMwNDBiMmFkMDQxNjU2MQ==' : 'Basic RjAxNzFEWURVQU5BWTozYTM5YTdkZDg3MzIyMzVlNWZiMzI4MmQ4YzA0MGIyYWQwNDE2NTYx',
        BASE64: 'Basic RjAxNzFEWURVQU5BWTo3QTM3OTAwN0Q1NThGRDY4NThCNDY3RTAyMUY3NUY3NDQzMTVEMzhB',
        NUEVA_FACTURA: (Settings.prod) ? `${CERTICAMARA2}/servicios/recepcion/rest/emitir` : `${CERTICAMARA2}/servicios/recepcionPrueba/rest/emitir`,
        CONSULTA_DOCUMENTOS: `${CERTICAMARA2}/consultaDocumentos/documentos`,
        // NOTA_CREDITO: `${certicamara}/CertiFacturaServicios/ServiciosEmitirNotaCreditoElectronica?wsdl`,
        // NOTA_DEBITO: `${certicamara}/CertiFacturaServicios/ServiciosEmitirNotaDebitoElectronica?wsdl`,
        // ADQUIRIENTE: `${certicamara}/CertiFacturaServicios/ServiciosAdquiriente?wsdl`,
        // FACTURA: `${certicamara}/CertiFacturaServicios/ServiciosEmitirFacturaElectronica?wsdl`,
        // CONSULTA_FACTURA: `${certicamara}/consulta-documentos/consulta-documentos.wsdl`,

    },
    DISPENSACION_HC: {
        FECHA_MAXIMA: `${DIAS_HABILES_URL}wsCalculoFecha.php?wsdl`,
        FORMULAS_DISPENSADAS: `${FORMULAS_DISPENSADAS}DispensacionFormulas/WebServices.php?wsdl`,
    },
    FORMULACION_EXTERNA: {
        User: "admin",
        Password: "9TvzPQmt5WvHnxBFa8ehC7LyhJGtw",
        SHA1: "Basic YWRtaW46OVR2elBRbXQ1V3ZIbnhCRmE4ZWhDN0x5aEpHdHdF",
        URL_COSMITET: (Settings.prod) ? "https://dusoft.cosmitet.net/dusoft/ws/DispensacionFormulasExternas/WebServices.php?wsdl" : "https://migracion.cosmitet.net/jose.rojas/asistencial/ws/DispensacionFormulasExternas/WebServices.php?wsdl"
    }
    // FI:{
    //     DUSOFT_FI: `${fi}wsSincronizacionDusoftFI.php?wsdl`
    // },




}

export default UrlsExternas;
