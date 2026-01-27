import DocumentosBodegasQuery from '../documentosbodegas/documentosBodegas.query'
import Error from '../../global_helpers/error/error.helpers';
import Redis from '../../config/redis';
import Global from '../../global_helpers/global.helpers';
import fcProveedores from './facturacionProveedores.query';
// import pedidosFarmaciasQuery from '../pedidosFarmacias/pedidosFarmacias.query';
import { format } from 'date-fns';
import UrlsExternas from '../../lib/UrlsExternas';
import sDocHelper from '../sincronizacionDocumentos/sincronizacionDocumentos.helpers';


class facturacionProveedoresHelpers {
    dsbsQry: DocumentosBodegasQuery;
    fcProveedores: fcProveedores;
    sDocHelper: sDocHelper;
    //   pedidosFarmaciasQuery: any;
    Error: Error;
    redis_client: any;
    Global: Global;

    constructor() {
        this.dsbsQry = new DocumentosBodegasQuery();
        this.fcProveedores = new fcProveedores();
        this.sDocHelper = new sDocHelper();
        // this.pedidosFarmaciasQuery = new pedidosFarmaciasQuery();
        this.Error = new Error();
        this.redis_client = new Redis().redis_client;
        this.Global = new Global();

    }

    async ingresarFactura(obj) {

        let trx = await this.Global.crearTrx();
        try {

            let parametros = {
                numero_factura: obj.numeroFactura,
                empresa_id: obj.empresaId,
                empresaId: obj.empresaId,
                centro_utilidad: obj.centroUtilidadId,
                bodega: obj.bodegaId,
                codigo_proveedor_id: obj.recepciones[0].codigo_proveedor_id,
                observaciones: ' ' + obj.descripcionFactura + ' ' + obj.descripcionFija,
                valor_descuento: obj.totalDescuento,
                fecha_factura: obj.fechaFactura,
                fecha_radicacion_factura: obj.fechaRadicacion,
                fecha_vencimiento: obj.fechaVencimiento,
                fecha: obj.fechaFactura,
                numero_orden: obj.recepciones[0].orden_pedido_id,
                usuario_id: obj.usuarioId,
                usuario: obj.usuarioId,
                terminoBusqueda: "",
                fechaInicio: "",
                fechaFin: "",
                filtro: {},
                anio: "",
                porc_ica: 0,
                porc_rtf: 0,
                porc_rtiva: 0,
                serverUrl: obj.serverUrl,
                nombreUsuario: obj.nombreUsuario
                // protocol,
            }

            let result = await this.dsbsQry.listarParametrosRetencion(parametros)
            let parametroRetencion = result[0];

            let result2 = await this.fcProveedores.consultarTerceroProveedor(parametros)
            console.log("result2 ------------------------------ ", result2);
            let result3 = await this.__impuestoProveedor(parametroRetencion, result2[0], {})

            const verificarICD = obj.recepciones[0].prefijo == 'ICD';
            const verificarBodegaDuana = obj.bodega == '03';

            parametros.porc_ica = result3.ica;
            parametros.porc_rtf = result3.rtf;
            parametros.porc_rtiva = (verificarICD || verificarBodegaDuana) ? 0 : result3.iva;
            await this.fcProveedores.ingresarFacturaCabecera(parametros, trx)

            await this.__ingresarFacturaDetalle(0, obj.recepciones, parametros, trx)
            trx.commit();

            // return that.c_SincronizacionDoc.sincronizarDocumentos(req, res);
            let reportefacturacion = await this.__reporteFactura(parametros)
            return reportefacturacion

        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }






    async ingresar_factura(obj) {
        let trx = await this.Global.crearTrx();
        console.log("obj >>>>>>>>>>>>>>>> ", obj);

        try {

            let parametros = {
                numero_factura: obj.numeroFactura,
                empresa_id: obj.empresaId,
                empresaId: obj.empresaId,
                centro_utilidad: obj.centroUtilidadId,
                bodega: obj.bodegaId,
                codigo_proveedor_id: obj.recepciones[0].codigo_proveedor_id,
                observaciones: ' ' + obj.descripcionFactura + ' ' + obj.descripcionFija,
                valor_descuento: obj.totalDescuento,
                fecha_factura: obj.fechaFactura,
                fecha_radicacion_factura: obj.fechaRadicacion,
                fecha_vencimiento: obj.fechaVencimiento,
                fecha: obj.fechaFactura,
                numero_orden: obj.recepciones[0].orden_pedido_id,
                usuario_id: obj.usuarioId,
                usuario: obj.usuarioId,
                terminoBusqueda: "",
                fechaInicio: "",
                fechaFin: "",
                filtro: {},
                anio: "",
                porc_ica: 0,
                porc_rtf: 0,
                porc_rtiva: 0,
                serverUrl: obj.serverUrl,
                nombreUsuario: obj.nombreUsuario
                // protocol,
            }

            let result = await this.dsbsQry.listarParametrosRetencion(parametros)
            let parametroRetencion = result[0];

            let result2 = await this.fcProveedores.consultarTerceroProveedor(parametros)
            let result3 = await this.__impuestoProveedor(parametroRetencion, result2[0], {})

            const verificarICD = obj.recepciones[0].prefijo == 'ICD';
            const verificarBodegaDuana = obj.bodega == '03';

            parametros.porc_ica = result3.ica;
            parametros.porc_rtf = result3.rtf;
            parametros.porc_rtiva = (verificarICD || verificarBodegaDuana) ? 0 : result3.iva;

            await this.fcProveedores.ingresarFacturaCabecera(parametros, trx)

            await this.__ingresar_FacturaDetalle(obj.recepciones, parametros, trx)
            trx.commit();
            var documentos =
            {
                codigoProveedor: obj.recepciones[0].codigo_proveedor_id,
                documentoNumero: obj.numeroFactura,
                servicio: 11
            }

            var data_sincronizar = {
                documentos: [documentos],
                empresaId: obj.empresaId,
                centroUtilidadId: obj.centroUtilidadId,
                bodegaId: obj.bodegaId,
                usuarioId: obj.usuarioId,
                nombreUsuario: obj.nombreUsuario
            }


            // trx.commit();
            try {
                await this.sDocHelper.sincronizarDocumentos(data_sincronizar);

            } catch (error) {
                console.log("error al sincronizar!!!!");
            }

            let reportefacturacion = await this.__reporteFactura(parametros)
            return reportefacturacion;

        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

    __impuestoProveedor(impuesto, impuestoProveedor, resultado) {
        resultado.rtf = 0;
        resultado.ica = 0;
        resultado.iva = 0;
        if (impuesto.sw_rtf == '2' || impuesto.sw_rtf == '3')
            resultado.rtf = impuestoProveedor.porcentaje_rtf;//impuestoProveedor.porcentaje_rtf
        if (impuesto.sw_ica == '2' || impuesto.sw_ica == '3')
            resultado.ica = impuestoProveedor.porcentaje_ica;//impuestoProveedor.porcentaje_ica
        // if (impuesto.sw_reteiva == '2' || impuesto.sw_reteiva == '3')
        if ((impuesto.sw_reteiva == '2' || impuesto.sw_reteiva == '3') && (impuestoProveedor != '0' && impuestoProveedor != 0))
            resultado.iva = impuestoProveedor.porcentaje_reteiva;//impuestoProveedor.porcentaje_reteiva
        return resultado;
    }

    async __ingresarFacturaDetalle(index, detalle, parametros, transaction = null) {
        var trx = (transaction != null) ? transaction : await this.Global.crearTrx();
        var recepcioParId = 0
        let productos
        let lengthDatos = detalle.length
        let count = 0


        while (count <= lengthDatos) {
            productos = detalle[count]

            productos.recepcion_parcial_id = productos.recepcion_parcial;

            let resultado = await this.fcProveedores.detalleRecepcionParcial(productos)
            let result = await this.__insertarDetalle(productos, parametros, trx)
            let resultU = await this.fcProveedores.updateEstadoRecepcionParcial(productos, trx)

            count++
            if (count == lengthDatos) {
                return
            }
            // if (resultU < 1) {
            //   let resultE = await this.__eliminarFactura(productos)
            //   return
            // }
        }
    }

    async __ingresar_FacturaDetalle(detalle, parametros, transaction = null) {
        var trx = (transaction != null) ? transaction : await this.Global.crearTrx();
        let recepciones = detalle;
        var recepcionParcialId = 0;

        for (const recepcion of recepciones) {
            recepcion.recepcion_parcial_id = ('recepcion_parcial' in recepcion) ? recepcion.recepcion_parcial : recepcion.recepcion_parcial_id;

            let productos = await this.fcProveedores.detalleRecepcionParcial(recepcion);

            if (recepcionParcialId !== productos[0].recepcion_parcial_id) {
                recepcionParcialId = productos[0].recepcion_parcial_id;
                let result = await this.__insertar_detalle(productos, parametros, trx);
            }
            let resultU = await this.fcProveedores.updateEstadoRecepcionParcial(recepcion, trx)

        };
        return true;
    }

    async __eliminarFactura(parametros) {
        let resultED = await this.fcProveedores.eliminarFacturaDetalle(parametros)

        if (resultED > 0) {
            let resultEC = await this.fcProveedores.eliminarFactura(parametros)

            return resultEC
        }
    }

    async __insertarDetalle(productos, parametros, transaccion = null) {
        productos.numero_factura = parametros.numero_factura
        productos.codigo_proveedor_id = parametros.codigo_proveedor_id;

        let result = await this.fcProveedores.ingresarFacturaDetalle(productos, transaccion)

        return result
    }

    async __insertar_detalle(productos, parametros, transaccion = null) {

        // var sql = ``;

        for (const producto of productos) {
            producto.numero_factura = parametros.numero_factura;
            producto.codigo_proveedor_id = parametros.codigo_proveedor_id;
            // sql = await this.fcProveedores.ingresar_factura_detalle(producto, false, sql, transaccion);
        };

        // var resultadoDetalle = await this.fcProveedores.ingresar_factura_detalle(null, true, sql, transaccion);
        var resultadoDetalle = await this.fcProveedores.ingresar_factura_detalle(productos, transaccion);
        return { result: resultadoDetalle };

    }

    async reporteFactura(obj) {
        let parametros = {
            numero_factura: obj.numero_factura,
            empresa_id: obj.empresaId,
            empresaId: obj.empresaId,
            centro_utilidad: obj.centroUtilidadId,
            bodega: obj.bodegaId,
            codigo_proveedor_id: obj.codigo_proveedor_id,
            // observaciones: ' ' + obj.descripcionFactura + ' ' + obj.descripcionFija,
            valor_descuento: obj.valor_descuento,
            fecha_factura: obj.fecha_factura_n,
            fecha_radicacion_factura: obj.fecha_radicacion_n,
            fecha_vencimiento: obj.fecha_vencimiento,
            fecha: obj.fecha_factura_n,
            // numero_orden: obj.recepciones[0].orden_pedido_id,
            usuario_id: obj.usuarioId,
            usuario: obj.usuarioId,
            terminoBusqueda: "",
            fechaInicio: "",
            fechaFin: "",
            filtro: {},
            anio: "",
            porc_ica: 0,
            porc_rtf: 0,
            porc_rtiva: 0,
            serverUrl: obj.serverUrl,
            nombreUsuario: obj.nombreUsuario
            // protocol,
        }

        var response = await this.__reporteFactura(parametros);
        return response;
    }

    async __reporteFactura(parametros) {
        let datosSolicitudPago
        var cabeceraFactura;
        var detalleFactura = [];
        var impuestos;
        var detalleFacturaBonificado;
        var esBonificado;
        var valores;
        var datos = {
            cabecera: null,
            impuestos: null,
            detalle: null,
            detalleBonificados: null,
            esBonificado: null,
            usuario: null,
            valores: null,
            datosSolicitudPago: null,
            serverUrl: null,
            nombreUsuario: null
        }
        var info_nota = {};

        let resultado = await this.fcProveedores.consultarFacturaProveedor(parametros);
        cabeceraFactura = resultado;
        parametros.anio = cabeceraFactura[0].anio_factura;
        console.log("veammos eñ parametros >>> ", parametros);

        let result = await this.dsbsQry.listarParametrosRetencion(parametros)
        impuestos = result;

        let result2 = await this.fcProveedores.consultarFacturaProveedorDetalle(parametros)
        detalleFactura = result2;

        let result3 = await this.fcProveedores.consultarFacturaProveedorDetalleBonificado(parametros)
        detalleFacturaBonificado = result3;

        esBonificado = false;
        if (detalleFacturaBonificado != null && detalleFacturaBonificado != undefined && detalleFacturaBonificado.length !== 0) {
            esBonificado = true;
        }

        var valores2 = {
            Total: 0,
            porcIva: 0,
            SubTotal: 0,
            Iva: 0,
            Cantidad: 0,
            _subTotal: 0,
            _iva: 0,
            impuesto_cree: 0
        };

        cabeceraFactura[0].porcentajeRtf = ('porcentajeRtf' in cabeceraFactura[0]) ? cabeceraFactura[0].porcentajeRtf : parseFloat(cabeceraFactura[0].porcentajertf);
        cabeceraFactura[0].porcentajeIca = ('porcentajeIca' in cabeceraFactura[0]) ? cabeceraFactura[0].porcentajeRtf : parseFloat(cabeceraFactura[0].porcentajeica);
        cabeceraFactura[0].porcentajeReteiva = ('porcentajeReteiva' in cabeceraFactura[0]) ? cabeceraFactura[0].porcentajeRtf : parseFloat(cabeceraFactura[0].porcentajereteiva);
        cabeceraFactura[0].porcentajeCree = ('porcentajeCree' in cabeceraFactura[0]) ? cabeceraFactura[0].porcentajeRtf : parseFloat(cabeceraFactura[0].porcentajecree);
        let result4 = await this.__impuestos(detalleFactura, impuestos[0], valores2, cabeceraFactura[0])
        valores = result4;

        datos.cabecera = cabeceraFactura[0];
        datos.impuestos = impuestos[0];
        datos.detalle = detalleFactura;

        datos.detalleBonificados = detalleFacturaBonificado;
        datos.esBonificado = esBonificado;
        // datos['serverUrl'] = parametros.protocol + '://' + parametros.host + "/";
        datos.serverUrl = parametros.serverUrl
        datos.usuario = parametros.usuario;
        datos.valores = valores[0];
        let result5: any[] = []


        if (datos.cabecera.valor_nota > 0) {
            if (cabeceraFactura.length > 1) {
                for (const element of cabeceraFactura) {
                    const resultado = await this.fcProveedores.consultarNotaFacturaProveedor(element);
                    result5.push(...resultado); // usa spread si prb2 es un array de objetos
                }
            } else {
                result5 = await this.fcProveedores.consultarNotaFacturaProveedor(datos.cabecera)
            }
        } else {
            result5 = []
        }

        if (result5.length > 0) {

            let solicitudesPorNota = [];

            // result5.map(async item => {
            //   solicitudesPorNota.push(
            //     await this.obtenerValoresNota(item, datos, true)
            //   )
            // })

            for (const item of result5) {
                solicitudesPorNota.push(
                    await this.obtenerValoresNota(item, datos, true)
                )
            }

            let valoresNotaUnificados = await this.unificarValoresNota(solicitudesPorNota)
            datosSolicitudPago = await this.obtenerValoresSolicitudPago(valoresNotaUnificados, datos, true)

        } else {
            datosSolicitudPago = await this.obtenerValoresSolicitudPago(result5, datos)
        }

        datos.datosSolicitudPago = datosSolicitudPago

        let resultReporte = await this.__generarReporteFactura(datos)
        return resultReporte

    }

    async __generarReporteFactura(rows) {
        const browser = await this.Global.generateBrowser();
        let urlHtml = ''

        if (rows.esBonificado == true) {
            urlHtml = './sources/documentosbodegas/reports/facturaBonificados.html'
        } else {
            urlHtml = './sources/documentosbodegas/reports/factura.html'
        }

        let obj = {
            cabecera: rows.cabecera,
            detalle: rows.detalle,
            detalleFacturaBonificado: rows.detalleBonificados,
            esBonificado: rows.esBonificado,
            valores: rows.valores,
            datosSolicitudPago: rows.datosSolicitudPago,
            fecha_actual: this.Global.dateFrmt2(new Date()),
            usuario_imprime: rows.usuario,
            serverUrl: rows.serverUrl
        }

        try {
            let data = {
                name: this.Global.ramdom(5) + "_" + this.Global.dateFrmt1(new Date()),
                html: urlHtml, //-----------------
                helpers: { formatMoney: this.Global.formatMoney },
                fechaActual: this.Global.dateFrmt2(new Date()),
                data: { info: obj },
                makeHtml: true,
                serverUrl: obj.serverUrl,
                margin: "7px",
                footer: {
                    contents: {
                        default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>{{page}}/{{pages}}</p>`
                    }
                },
            }
            console.log("BROWSER", browser)
            const response = await this.Global.generatePdfNew(data, {}, browser);
            await browser.close();
            return response;
        } catch (error) {
            console.log("algo esta mal >>> ", error);
            await browser.close();
        }
    }

    async unificarValoresNota(arrayValoresNota) {
        let datosNota = {
            prefijoNota: arrayValoresNota[0].prefijoNota,
            numeroNota: arrayValoresNota[0].numeroNota,
            valorNota: 0,
            subtotalNota: 0,
            ivaNota: 0
        }
        arrayValoresNota.map(valor => {
            datosNota.subtotalNota += (!valor.suma && valor.subtotalNota > 0) ? valor.subtotalNota * -1 : valor.subtotalNota;
            datosNota.ivaNota += (!valor.suma && valor.ivaNota > 0) ? valor.ivaNota * -1 : valor.ivaNota;
            datosNota.valorNota += (!valor.suma && valor.valorNota > 0) ? valor.valorNota * -1 : valor.valorNota;
        })
        return datosNota;
    }

    async obtenerValoresSolicitudPago(valoresNotaUnificados, datos, obtenerValoresNota = false) {
        //verifica si hay una nota y de ser el caso, opera su valor como es requerido con los de la factura
        var iva_nota = (obtenerValoresNota) ? valoresNotaUnificados.ivaNota : 0;
        var subtotal_nota = (obtenerValoresNota) ? parseFloat(valoresNotaUnificados.subtotalNota) : 0;
        var valorNota = (obtenerValoresNota) ? valoresNotaUnificados.valorNota : 0;
        var iva_solicitud_pago = datos.valores._iva + iva_nota; //se suma sea debito o crédito, porque si es crédito el valor será negativo y por tanto se hará la resta
        var subtotal_solicitud_pago = datos.valores._subTotal + subtotal_nota; //se suma sea debito o crédito, porque si es crédito el valor será negativo y por tanto se hará la resta
        subtotal_solicitud_pago = subtotal_solicitud_pago < 0 ? 0 : subtotal_solicitud_pago;
        // console.log("valoresNotaUnificados = ",valoresNotaUnificados, "obtenerValoresNota = ", obtenerValoresNota);
        var datosSolicitudPago = {
            subtotalNota: subtotal_nota,
            subtotal: subtotal_solicitud_pago,
            iva: iva_solicitud_pago,
            rtFte: (datos.valores.valorRetFte > 0) ? ((subtotal_solicitud_pago * parseFloat(datos.cabecera.porcentajeRtf)) / 100) : 0,

            rtIca: (datos.valores.valorRetIca > 0) ? ((subtotal_solicitud_pago * parseFloat(datos.cabecera.porcentajeIca)) / 1000) : 0,
            rtIva: (datos.valores.valorRetIva > 0) ? ((iva_solicitud_pago * parseFloat(datos.cabecera.porcentajeReteiva)) / 100) : 0,
            valorDescuento: (datos.cabecera.descuento > 0) ? ((subtotal_solicitud_pago * datos.cabecera.descuento) / 100) : 0,
            valorNota: (subtotal_nota <= 0) ? subtotal_nota * -1 : subtotal_nota,
            total: null
        }
        // console.log("------------------------------------ datosSolicitudPago = ",datosSolicitudPago," datos.valores.valorRetFte = ",datos.valores.valorRetFte);
        // console.log("-------------------------subtotal_solicitud_pago = ",subtotal_solicitud_pago," datos.cabecera.porcentajeRtf = ",datos.cabecera.porcentajeRtf);
        datosSolicitudPago.total = ((datosSolicitudPago.subtotal + datosSolicitudPago.iva) - datosSolicitudPago.valorDescuento) - (datosSolicitudPago.rtFte + datosSolicitudPago.rtIca + datosSolicitudPago.rtIva);
        datosSolicitudPago.total = datosSolicitudPago.total < 0 ? 0 : datosSolicitudPago.total;
        // console.log("datosSolicitudPago = ",datosSolicitudPago);
        return datosSolicitudPago;
    }

    async obtenerValoresNota(nota, datos, obtenerValoresNota) {

        nota = (Array.isArray(nota[0])) ? nota : [nota];
        console.log("nota >>> ", nota);

        var iva_nota = parseFloat("0");
        var subtotal_nota = parseFloat("0");
        var valor_nota = parseFloat("0");
        var suma = (nota[0].prefijo == 'NDC' || nota[0].prefijo == 'NDD' || nota[0].prefijo == 'EDP') ? false : true;//var suma = (nota[0].prefijo == 'NDD')?true:false;

        if (obtenerValoresNota) {
            nota.map(item => {
                console.log("este es item = ", item);
                item.porcentaje_gravamen = parseFloat(item.porcentaje_gravamen);
                if (item.porcentaje_gravamen > 0) {
                    //sacar el iva de total_costo
                    const operadorSacarBase = (parseFloat(item.porcentaje_gravamen) / 100) + 1;
                    //iva_nota +=  Math.abs(parseFloat(item.total_costo) - (parseFloat(item.total_costo) * (((item.porcentaje_gravamen == 0 ? 0.00 : item.porcentaje_gravamen)/100) + 1)));
                    //subtotal_nota += parseFloat(item.total_costo) - iva_nota;//item.total_costo / operadorSacarBase;
                    //iva_nota += parseFloat(item.total_costo) - subtotal;//item.total_costo - subtotal_nota;
                    let sub_to = Math.round(parseFloat(item.total_costo) / operadorSacarBase);
                    let nota_va = Math.round(parseFloat(item.total_costo) - sub_to);
                    subtotal_nota += sub_to;
                    iva_nota += nota_va;
                    // console.log("subtotal_nota {==============================================} ", sub_to);
                    // console.log("iva_nota {==============================================} ", nota_va);
                    // console.log("item.porcentaje_gravamen = ",item.porcentaje_gravamen," item.total_costo = ",item.total_costo);
                    // console.log("operadorSacarBase = ",operadorSacarBase, subtotal_nota, iva_nota );

                    //subtotal = 248992 total_costo = 296300.48 || iva_nota = 296300.48 - ;
                } else {
                    subtotal_nota += parseFloat(item.total_costo);
                }
                // console.log("valor_nota ================================ ",valor_nota);
                // console.log("le va a sumar item.total_costo que es igual a = ",item.total_costo);
                valor_nota = valor_nota + parseFloat(item.total_costo); //esto incluye iva
                //valor_nota = valor_nota + subtotal_nota;
                //valor_nota = valor_nota + parseFloat(item.valor_unitario * Number(item.cantidad));
                //VALOR NOTA DEBE IR SIN IVA, SUMAR VALOR UNITARIO POR CANTIDAD Y NO TOTAL COSTO
                // console.log("y ahora valor_nota = ",valor_nota);
            })
        }

        var datosNota = {
            prefijoNota: nota[0].prefijo,
            numeroNota: nota[0].numero,
            subtotalNota: subtotal_nota,
            ivaNota: iva_nota,
            valorNota: valor_nota,
            suma
        }

        console.log("valores nota ------------------------", datosNota)

        return datosNota;
    }

    async __impuestos(detalle, impuesto, valores, cabecera) {

        let producto
        let lengthDatos = detalle.length
        let count = 0

        while (count <= lengthDatos) {

            producto = detalle[count]

            if (!producto) {

                if (impuesto.sw_rtf === '2' || impuesto.sw_rtf === '3') {
                    if (valores._subTotal >= parseFloat(impuesto.base_rtf)) {
                        valores.valorRetFte = valores._subTotal * (cabecera.porcentajeRtf / 100);
                    } else {
                        valores.valorRetFte = 0;
                    }
                }
                if (impuesto.sw_ica === '2' || impuesto.sw_ica === '3') {
                    if (valores._subTotal >= parseFloat(impuesto.base_ica)) {
                        valores.valorRetIca = valores._subTotal * (cabecera.porcentajeIca / 1000);
                    } else {
                        valores.valorRetIca = 0;
                    }
                }
                if (impuesto.sw_reteiva == '1') {
                    valores.valorRetIva = 0;
                }
                if (impuesto.sw_reteiva === '2' || impuesto.sw_reteiva === '3') {

                    if (valores._iva >= parseFloat(impuesto.base_reteiva)) {
                        valores.valorRetIva = valores._iva * (cabecera.porcentajeReteiva / 100);
                    } else {
                        valores.valorRetIva = 0;
                    }
                }
                if (cabecera.porcentajeCree > 0) {
                    valores.impuesto_cree = ((cabecera.porcentajeCree / 100) * valores._subTotal);
                } else {
                    valores.impuesto_cree = 0;
                }

                valores.total = (((((valores._subTotal + valores._iva) - valores.valorRetFte) - valores.valorRetIca) - valores.valorRetIva) - valores.impuesto_cree);
                return [valores]

            }

            count++
            valores.Total = valores.Total + (producto.valor * parseInt(producto.cantidad));
            valores.porcIva = (producto.porc_iva / 100) + 1;
            valores.SubTotal += (producto.valor * parseInt(producto.cantidad));
            valores.TotalF = (producto.valor * parseInt(producto.cantidad)) + ((producto.valor * parseInt(producto.cantidad)) * (producto.porc_iva / 100));
            valores.Iva = valores.Iva + (valores.SubTotal - (valores.SubTotal / parseFloat(valores.porcIva)));
            valores.Cantidad += parseInt(producto.cantidad);
            valores._subTotal += (producto.valor * parseInt(producto.cantidad)) / ((producto.porc_iva / 100) + 1);
            valores._iva += (producto.valor * parseInt(producto.cantidad)) - (producto.valor * parseInt(producto.cantidad)) / ((producto.porc_iva / 100) + 1);
            // valores._iva += ((producto.valor * parseInt(producto.cantidad))*(producto.porc_iva / 100));

            console.log("valores ------------------------ ", valores);

        }

    }

    async listarOrdenesCompraProveedor(obj) {

        console.log("obj en listarOrdenesCompraProveedor >>> ", obj);

        obj['porFacturar'] = ('porFacturar' in obj) ? Number(obj.porFacturar) : 0;



        let ordenes_compra_proveedor = await this.fcProveedores.consultarOrdenesCompraProveedor(obj);
        console.log("veamo el length >>>>> ", ordenes_compra_proveedor.length);

        ordenes_compra_proveedor.forEach(orden => {
            orden['total_row'] = ordenes_compra_proveedor.length
        });
        console.log("veamo el ordenes_compra_proveedor >>>>> ", ordenes_compra_proveedor);


        return ordenes_compra_proveedor;

    }

    async detalleRecepcionParcial(obj) {

        var parametros = { ...obj }


        var recepcionDetalle = await this.fcProveedores.detalleRecepcionParcial(parametros);
        console.log("recepcionDetalle >>>>> ", recepcionDetalle);
        if (recepcionDetalle.length == 0) { throw { msg: 'Consulta sin resultados.' }; }

        if (recepcionDetalle[0].prefijo == 'ICD') { parametros.porcentajeReteiva = 0 }

        var listar_parametros_retencion = await this.dsbsQry.listarParametrosRetencion(parametros);
        console.log("listar_parametros_retencion >>>>> ", listar_parametros_retencion);

        var valores = {
            Total: 0,
            porcIva: 0,
            SubTotal: 0,
            Iva: 0,
            Cantidad: 0,
            _subTotal: 0,
            _iva: 0,
            impuesto_cree: 0,
            cantidad: 0
        };

        var impuestos = await this.__impuestos(recepcionDetalle, listar_parametros_retencion[0], valores, parametros);

        return { impuestos, recepcionDetalle };
    }

    async consultarFacturaProveedor(obj) {

        console.log("JSON.parse(obj.tipoBusqueda) >>>>>>>>>>> ", JSON.parse(obj.tipoBusqueda));

        var filtro = ('filtro' in obj) ? obj.filtro : JSON.parse(obj.tipoBusqueda);
        obj.filtro = filtro;
        obj.empresa_id = obj.empresaId;

        let consultarFacturaProveedor = await this.fcProveedores.consultarFacturaProveedorUnico(obj);
        return consultarFacturaProveedor;
    }


}



export default facturacionProveedoresHelpers;
