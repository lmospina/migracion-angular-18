import Settings  from './Settings';

// const certicamara = Settings.prod ? "https://v4.certifactura.co":"https://preproduccionv4.certifactura.co";
const certicamara2 = Settings.prod ? "https://vp.certifactura.co":"https://devv5.certifactura.co";
const UrlsExternas:any = {
    FACTURACION_ELECTRONICA:{

        SHA1: (Settings.prod) ? 'Basic RjAwMDFEWUxUREE6M2EzOWE3ZGQ4NzMyMjM1ZTVmYjMyODJkOGMwNDBiMmFkMDQxNjU2MQ==' : 'Basic RjAxNzFEWURVQU5BWTozYTM5YTdkZDg3MzIyMzVlNWZiMzI4MmQ4YzA0MGIyYWQwNDE2NTYx',
        BASE64: 'Basic RjAxNzFEWURVQU5BWTo3QTM3OTAwN0Q1NThGRDY4NThCNDY3RTAyMUY3NUY3NDQzMTVEMzhB',
        NUEVA_FACTURA:(Settings.prod) ? `${certicamara2}/servicios/recepcion/rest/emitir` : `${certicamara2}/servicios/recepcionPrueba/rest/emitir`,
        CONSULTA_DOCUMENTOS: `${certicamara2}/consultaDocumentos/documentos`,
        // NOTA_CREDITO: `${certicamara}/CertiFacturaServicios/ServiciosEmitirNotaCreditoElectronica?wsdl`,
        // NOTA_DEBITO: `${certicamara}/CertiFacturaServicios/ServiciosEmitirNotaDebitoElectronica?wsdl`,
        // ADQUIRIENTE: `${certicamara}/CertiFacturaServicios/ServiciosAdquiriente?wsdl`,
        // FACTURA: `${certicamara}/CertiFacturaServicios/ServiciosEmitirFacturaElectronica?wsdl`,
        // CONSULTA_FACTURA: `${certicamara}/consulta-documentos/consulta-documentos.wsdl`,

    }
}

export default UrlsExternas;
