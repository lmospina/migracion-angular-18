import soap from 'soap'
import UrlsExternas from '../lib/UrlsExternas';

class Soap {


    constructor() {
    }


    obtenerURLSincronizarDocsDespacho(obj, usuarioId = "4608") {

        console.log('\n\nobj: ', obj);
        console.log('\n\nobj.pedido: ', obj.pedido);
        console.log('\n\nobj.pedido.identificacion_cliente: ', obj.pedido.identificacion_cliente);

        let respuesta: any = {
            url: "",
            usuarioId: usuarioId,
            documentoId: 0,
            bodegasDoc: 0
        };

        //Clinica Rey David

        if (([431, 1166]).includes(obj.documentoId) && parseInt(obj.tipoPedido) === 2) {
            respuesta.url = UrlsExternas.WS.DOCUMENTOS.SANTASOFIA.E008;
            respuesta.documentoId = 431;
        } else if (((obj.pedido.farmacia_id == 'FD') && ((['97', '98', '99', 'F1']).includes(obj.pedido.bodega_id))) || ((obj.pedido.identificacion_cliente === '900775143' && obj.pedido.tipo_id_cliente === "NIT"))) {
            respuesta.bodegasDoc = 'BF';
            respuesta.documentoId = 15;
            respuesta.usuarioId = '105';
            respuesta.url = UrlsExternas.WS.DOCUMENTOS.CARTAGENA.E008;
        } else if (parseInt(obj.tipoPedido) !== 1) {
            respuesta.url = UrlsExternas.WS.DOCUMENTOS.COSMITET.E008;
        } else {
            //Clinica las peñitas
            if ((obj.pedido.identificacion_cliente === '1083' && obj.pedido.tipo_id_cliente === "CC") || (obj.pedido.identificacion_cliente === '505' && obj.pedido.tipo_id_cliente === "AS")) {
                respuesta.url = UrlsExternas.WS.DOCUMENTOS.PENITAS.E008;
                //Clinica Santa Sofia
            } else if ((obj.pedido.identificacion_cliente === '254' && obj.pedido.tipo_id_cliente === "AS") || (obj.pedido.identificacion_cliente === '258' && obj.pedido.tipo_id_cliente === "AS") || (obj.pedido.identificacion_cliente === '900228989' && obj.pedido.tipo_id_cliente === "NIT") || (obj.pedido.identificacion_cliente === '259' && obj.pedido.tipo_id_cliente === "AS")) {
                // usuarioId="4769";
                respuesta.url = UrlsExternas.WS.DOCUMENTOS.SANTASOFIA.E008;
                //Clinica Cúcuta
            } else if ((obj.pedido.identificacion_cliente === '900470642' && obj.pedido.tipo_id_cliente === "NIT")) {
                respuesta.usuarioId = "1394";
                respuesta.url = UrlsExternas.WS.DOCUMENTOS.CUCUTA.E008;
            }
            //Cartagena
            // else if (obj.pedido.identificacion_cliente === '10490' && obj.pedido.tipo_id_cliente === "CE") {
            //     respuesta.url = UrlsExternas.WS.DOCUMENTOS.CARTAGENA.E008;
            //  }
        }
        console.log("veamos si escoge cartagena en respuesta >>> ", respuesta);
        return respuesta
    }

    async SOAPObternerTercero(URL, data) {
        let respuestaWS: any = await this.SOAPCall(URL, 'terceroClienteAdquiriente', {
            empresa_id: '1',
            numeroidentificacion: parseFloat(data.terceroId),
        });
        if (respuestaWS?.facturador?.identificacion)
            return respuestaWS.facturador;
        else
            throw { msg: 'El tercero cliente no fue encontrado en el ws' };
    }


    async sincronizarDocumentoDespacho(URL, data) {
        let result: any = await this.SOAPCall(URL, 'almacenarDocumentosEFC', data);
        console.log('respuestaWS ::::::::::::::', result);
        if (result.status["$value"] != 'success' && result.status["$value"] != 'failure') {//estaba como !success
            console.log("success diferente de 1 ------------------------------");
            throw { msg: /*result.return.descripcion["$value"]*/"Se ha generado un error sincronizando el documento", status: 403, obj: {} };
        } else if (result.status["$value"] === 'failure') {

            throw { msg: result.message["$value"], status: 403, obj: {} };
        } else {
            //obj.temporal = result.return.docTmpId["$value"];
            console.log("entra en el else (exito)  -----------------------------------");
            //Se guarda el resultado en log
            return { tipo: '0', resultadoEncabezado: result.message["$value"] };
        }
    }

    async sincronizarRemisionProductos(data) {
        let result: any = await this.SOAPCall(UrlsExternas.WS.DOCUMENTOS.DUMIAN.E008, 'almacenarRemisionMedicamentosInsumos', data);
        console.log('respuestaWS ::::::::::::::', result);
        if (result.success["$value"] !== '1') {
            //	if (result.message["$value"]!==undefined) {
            console.log("inicia resultado sincro remision: -------------------------- ");
            console.log(result);
            throw { msg: "Se ha generado un error sincronizando el documento. - " + result.message["$value"], status: 403, obj: {} };

        } else {
            console.log("else, exito.......................");
            console.log(result);
            return { tipo: '0', temporal: result.message["$value"], resultadoEncabezado: result.message["$value"] };
        }

    }

    // async sincronizarCuentasXpagarFi(obj)
    // {
    //     // var url = UrlsExternas.FI.DUSOFT_FI;
    //     // console.log("URL FINANCIERO >>>> ", url);

    //     obj.parametros = {
    //         function: obj.funcion,
    //         parametros: obj.param
    //     };


    //     let result:any = await this.SOAPCall(url, obj.funcion, obj);


    //     console.log('respuestaWS ::::::::::::::', result);
    //     if (result.success["$value"] !== '1') {
    //         //	if (result.message["$value"]!==undefined) {
    //         console.log("inicia resultado sincro remision: -------------------------- ");
    //         console.log(result);
    //         throw {msg: "Se ha generado un error sincronizando el documento. - " + result.message["$value"], status: 403, obj: {}};

    //     } else {
    //         console.log("else, exito.......................");
    //         console.log(result);
    //         return {tipo: '0', temporal: result.message["$value"], resultadoEncabezado: result.message["$value"]};
    //     }

    // }

    async SOAPCall(url, metodo, data, datosCabecera = null) {
        return new Promise((resolve, reject) => {
            soap.createClient(url, {}, function (err, client) {
                if (err) {
                    console.log('err [SOAPCall] ::::::::::::::::::::::::', err);
                    reject({ msg: `Error al crear el cliente SOAP [${metodo}]` });
                } else {
                    try {

                        if (datosCabecera != null) {
                            client.addSoapHeader(datosCabecera);
                        }

                        client[metodo](data, function (err, result) {
                            // console.log("result $$$$$$$$$ ", result);
                            console.log("\n\n📡 [SOAP DEBUG]");
                            console.log("Método:", metodo);
                            console.log("Datos enviados:", data);
                            console.log("Última petición SOAP XML >>>\n", client.lastRequest);
                            console.log("Resultado >>>", result);
                            console.log("Resultado >>>", err);
                            if (err) reject({ msg: `Error al llamar el servicio web SOAP [${metodo}]` });
                            else resolve(result);
                        });
                    } catch (error: any) {
                        console.log('error ::::::::::::::::::', error);
                        reject({ msg: error.msg ? error.msg : `Error en la llamada SOAP [${metodo}]` });
                    }
                }
            });
        }).catch(error => {
            throw error;
        });
    }
}

export default Soap;
