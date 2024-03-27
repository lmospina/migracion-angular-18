import Settings  from './Settings';

// const certicamara = Settings.prod ? "https://v4.certifactura.co":"https://preproduccionv4.certifactura.co";
const CERTICAMARA_2 = Settings.prod ? "https://vp.certifactura.co":"https://devv5.certifactura.co";
const FINANCIERO_DUANA = Settings.prod ? "https://fi.duanaltda.com/SinergiasFinanciero3-ejb" : "https://devduana.fidev.cosmitet.net/SinergiasFinanciero3-ejb";
const UrlsExternas = {
    FINANCIERO_DUANA: {
        TERCEROS: `${FINANCIERO_DUANA}/getTercerosClienteWS/getTercerosClienteWS?wsdl`,
    },
    FACTURACION_ELECTRONICA:{
        SHA1: (Settings.prod) ? 'Basic RjAwMDFEWUxUREE6M2EzOWE3ZGQ4NzMyMjM1ZTVmYjMyODJkOGMwNDBiMmFkMDQxNjU2MQ==' : 'Basic RjAxNzFEWURVQU5BWTozYTM5YTdkZDg3MzIyMzVlNWZiMzI4MmQ4YzA0MGIyYWQwNDE2NTYx',
        BASE64: 'Basic RjAxNzFEWURVQU5BWTo3QTM3OTAwN0Q1NThGRDY4NThCNDY3RTAyMUY3NUY3NDQzMTVEMzhB',
        NUEVA_FACTURA:(Settings.prod) ? `${CERTICAMARA_2}/servicios/recepcion/rest/emitir` : `${CERTICAMARA_2}/servicios/recepcionPrueba/rest/emitir`,
        CONSULTA_DOCUMENTOS: `${CERTICAMARA_2}/consultaDocumentos/documentos`,
        // NOTA_CREDITO: `${certicamara}/CertiFacturaServicios/ServiciosEmitirNotaCreditoElectronica?wsdl`,
        // NOTA_DEBITO: `${certicamara}/CertiFacturaServicios/ServiciosEmitirNotaDebitoElectronica?wsdl`,
        // ADQUIRIENTE: `${certicamara}/CertiFacturaServicios/ServiciosAdquiriente?wsdl`,
        // FACTURA: `${certicamara}/CertiFacturaServicios/ServiciosEmitirFacturaElectronica?wsdl`,
        // CONSULTA_FACTURA: `${certicamara}/consulta-documentos/consulta-documentos.wsdl`,

    }
}

export default UrlsExternas;
