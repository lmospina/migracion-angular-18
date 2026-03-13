import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import FeQuery from './formulacionExterna.query';
import dispensacionHCQuery from '../dispensacionHC/dispensacionHC.query';
import { subDays, format, isWeekend, differenceInDays } from 'date-fns';
import planillasDespachoQuery from '../planillasDespacho/planillasDespacho.query'
import { th } from 'date-fns/locale';
import fs from 'fs';
import path from 'path';
import UrlsExternas from '../../lib/UrlsExternas';
import Soap from '../../global_helpers/soap.helpers';
import cnst from '../../lib/Constants';

class formulacionExternaHelper {

    FeQuery: FeQuery
    Glb: Global;
    hcQuery: dispensacionHCQuery;
    pdQry: planillasDespachoQuery;
    soap: Soap;


    constructor() {
        this.FeQuery = new FeQuery();
        this.Glb = new Global();
        this.hcQuery = new dispensacionHCQuery();
        this.soap = new Soap();
        this.pdQry = new planillasDespachoQuery();


    }

    async __generarPdf(datos, browser = null) {
        browser = await this.Glb.generateBrowser();
        let info = {
            name: this.Glb.ramdom(10) + "_" + this.Glb.dateFrmt1(new Date()),
            // htmlUrl: './sources/pedidosFarmacias/reports/pedido.html',
            htmlUrl: './sources/formulacionExterna/reports/' + datos.archivoHtml,
            helpers: { formatMoney: this.Glb.formatMoney },
            fechaActual: this.Glb.dateFrmt2(new Date()),
            makeHtml: true,
            nombreUsuario: datos.usuarioImprime,
            serverUrl: datos.serverUrl,
            margin: "100px",
            format: 'Letter',
            datos: datos
        };

        const obj = {
            name: info.name,
            html: info.htmlUrl,
            data: { info },
            helpers: info.helpers,
            makeHtml: info.makeHtml
        };

        const response = await this.Glb.generatePdfNew(obj, {}, browser);
        await browser.close();
        return response;
    }

    async __agregarPdf(formulas, serverUrl) {

        for (let index = 0; index < formulas.length; index++) {
            const formula = formulas[index];

            const args = {
                formula_id: formula.formula_id_duana,
                imprimir_actual: false,
                sincronizarFormula: true,
                bodegas_doc_id: formula.bodegas_doc_id,
                numeracion: formula.numeracion,
            };

            // Llamada al método correspondiente (asumiendo que ya devuelve Promise)
            const pdf =
                Number(formula.num_entrega) > 1
                    ? await this.__imprimirPendientesDispensados(args, serverUrl)
                    : await this.__imprimirTodoDispensado(args, serverUrl);

            const pdf_dispensacion = pdf

            const pdf_autorizacion = formulas[index].pdf_autorizacion;

            const unionBase64 =
                pdf_autorizacion != null && String(pdf_autorizacion) !== "null"
                    ? await await this.Glb.mergeBase64PDFs(pdf_dispensacion, pdf_autorizacion)
                    : pdf_dispensacion;

            formulas[index].pdf_dispensacion = unionBase64;
        }

        return formulas;

    }

    async __enviarNotificacionSms(parametrosSms) {
        let estado = parametrosSms.valida_domicilio ? 5 : 2
        let mensaje;
        parametrosSms.telefono = [`57${parametrosSms.telefono}`];

        let resultado = await this.pdQry.obtenerParametrosSms()
        let parametros = resultado[0];

        await this.FeQuery.actualizarEstadoPendienteSms(parametrosSms.formula_id, estado)

        let password = await this.Glb.decryptPassword(parametros.contrasena)

        if (parametrosSms.valida_domicilio) {
            mensaje = `DUANA & CIA: Sr.(a) ${parametrosSms.cabecera.nombre_paciente}. ` + parametros.mensaje_pendiente_dom;
        } else {
            mensaje = `DUANA & CIA: Sr.(a) ${parametrosSms.cabecera.nombre_paciente}. ` + parametros.mensaje_pendiente;
        }

        let responseSms = await this.Glb.envioSMS(parametros.url_api, parametros.usuario, password, parametros.remitente, parametrosSms.telefono, mensaje);

        await this.pdQry.insertarLogSMS({ formula_id: parametrosSms.formula_id, celular: parametrosSms.telefono, respuesta_servicio: responseSms, mensaje: mensaje })

        return responseSms
    }

    ordernarFormulasExternas2(registros) {

        var json_final = [];

        var cabecera = null;
        var pendientes = [];
        var despachados = [];
        var despachado = {};

        var dispensados_x_numeracion = [];



        var formula_id = 0;
        var medicamentos = [];

        for (const registro of registros) {
            if (formula_id != 0 && (formula_id != registro.formula_id)) {
                cabecera.despachados = despachados;
                cabecera.pendientes = pendientes;
                pendientes = [];
                despachados = [];

                dispensados_x_numeracion.forEach(dispensacionesAgrupada => {
                    const numeracionActual = dispensacionesAgrupada[0].numeracion;
                    cabecera = {
                        ...cabecera,
                        'numeracion': numeracionActual,
                        'despachados': dispensacionesAgrupada
                    }
                    // cabecera.despachados=  dispensacionesAgrupada
                    json_final.push(cabecera);
                });

                dispensados_x_numeracion = [];


                // json_final.push(cabecera);
            }
            if (formula_id != registro.formula_id) {
                formula_id = registro.formula_id;
                cabecera = {
                    'formula_id': formula_id,
                    'formula_id_duana': registro.formula_id_duana,
                    'tipo_formula': registro.tipo_formula,
                    'tipo_id_paciente': registro.tipo_id_paciente,
                    'paciente_id': registro.cedula,
                    'nombre_paciente': registro.nombre_paciente,
                    'num_entrega': registro.num_entrega,
                    'finalizada': registro.finalizada,
                    'bodega': registro.bodega,
                    'nombre_farmancia': registro.bodega,
                    'valor_cuota_moderadora': registro.valor_cuota_moderadora,
                    'mipres': registro.mipres,
                    'bodegas_doc_id': registro.bodegas_doc_id,
                    'numeracion': registro.numeracion,
                    'pdf_autorizacion': registro.pdf_autorizacion,
                    'plan_id': registro.plan_id,

                    'despachados': [],
                    'pendientes': []
                }
                medicamentos = [];
            }
            cabecera.pdf_autorizacion = (registro.pdf_autorizacion != null && registro.pdf_autorizacion != 'null') ? registro.pdf_autorizacion : cabecera.pdf_autorizacion


            var medicamento = medicamentos.find((element) => (element == registro.cod_producto_despachado));
            if (registro.pendiente == "true" && medicamento != registro.cod_producto_despachado) {
                medicamentos.push(registro.cod_producto_despachado);
                pendientes.push({
                    'cod_producto_pendiente': registro.cod_producto_despachado,
                    'id_producto': registro.id_producto,
                    'fecha_pendiente': registro.fecha_dispensado,
                    'cantidad_total': registro.cantidad_total,
                    'cantidad_pendiente': registro.cantidad_pendiente,
                    'cantidad_total_despachada': registro.cantidad_total_despachada,
                    'costo': registro.costo,
                    'valor_unitario': registro.valor_unitario,
                    'codigo_cum': (registro.codigo_cum).toString(),
                    'sw_domicilio': registro.sw_domicilio,
                    'codigo_invima': registro.codigo_invima,
                    'porc_iva': registro.porc_iva,
                })
            }
            if (registro.cantidad_despachada > 0) {

                despachado = {
                    'cod_producto_despachado': registro.cod_producto_despachado,
                    'id_producto': registro.id_producto,
                    'codigo_formulado': registro.codigo_formulado,
                    'fecha_dispensacion': registro.fecha_dispensado,
                    'cantidad_total': registro.cantidad_total,
                    'cantidad_despachada': registro.cantidad_despachada,
                    'costo': registro.costo,
                    'valor_unitario': registro.valor_unitario,
                    'codigo_cum': (registro.codigo_cum).toString(),
                    'sw_domicilio': registro.sw_domicilio,
                    'codigo_invima': registro.codigo_invima,
                    'porc_iva': registro.porc_iva,
                    'lote': registro.lote,
                    'fecha_vencimiento': registro.fecha_vencimiento,
                    'numeracion': registro.numeracion,
                }


                /**
                * debido a aque se envia por entregas y no por formula, de divide
                */
                if (dispensados_x_numeracion.length == 0 || dispensados_x_numeracion[registro.numeracion] == null) {
                    dispensados_x_numeracion[registro.numeracion] = []
                }
                dispensados_x_numeracion[registro.numeracion].push(despachado)

            }
        }


        cabecera.pendientes = pendientes;
        // cabecera.despachados = despachados;

        dispensados_x_numeracion.forEach(dispensacionesAgrupada => {
            const numeracionActual = dispensacionesAgrupada[0].numeracion;
            cabecera = {
                ...cabecera,
                'numeracion': numeracionActual,
                'despachados': dispensacionesAgrupada
            }
            // cabecera.despachados=  dispensacionesAgrupada
            json_final.push(cabecera);
        });

        // json_final.push(cabecera);
        return json_final;
    }

    async __imprimirPendientesDispensados(obj, serverUrl) {
        const that = this;
        const args = obj;

        const tmp: any = {};
        const date = new Date();
        tmp.fecha_impresion = date.getFullYear() + '-' +
            ("0" + (date.getMonth() + 1)).slice(-2) + '-' +
            ("0" + date.getDate()).slice(-2) + '  (' +
            ("0" + date.getHours()).slice(-2) + ':' +
            ("0" + date.getMinutes()).slice(-2) + ':' +
            ("0" + date.getSeconds()).slice(-2) + ')';
        tmp.tieneMedicamentosDispensados = false;
        tmp.dispensados = [];
        tmp.firma = {
            documentoFirmado: false,
            dataurl: null,
        };

        try {
            const cabecera = await that.FeQuery.obtenerCabeceraFormula(args.formula_id);
            tmp.formula = cabecera[0];

            if (tmp.formula?.valor_cuota_moderadora != null) {

                const letras = this.FeQuery.Glb.numeroLetra(tmp.formula.valor_cuota_moderadora.toString());

                tmp.formula.valor_cuota_moderadora_letras =
                    (letras.charAt(0).toUpperCase() + letras.slice(1)).toUpperCase();
                tmp.formula.valor_cuota_m = this.FeQuery.Glb.money(tmp.formula.valor_cuota_moderadora);
                tmp.formula.tiene_Copago = parseInt(tmp.formula.valor_cuota_m) > 0;
            }

            const ultimos = await that.FeQuery.obtenerUltimosPendientesEnt(
                args.formula_id,
                args.imprimir_actual,
                args
            );

            tmp.tieneMedicamentosPendientesDispensados = ultimos.length > 0;

            const agrupadoMap = ultimos.reduce((acc, item) => {
                const key = `${item.bodegas_doc_id}-${item.numeracion}`;

                if (!acc[key]) {
                    acc[key] = {
                        bodegas_doc_id: item.bodegas_doc_id,
                        numeracion: item.numeracion,
                        entregas: []
                    };
                }

                acc[key].entregas.push(item);

                return acc;
            }, {} as Record<string, {
                bodegas_doc_id: number;
                numeracion: string;
                entregas: typeof ultimos;
            }>);

            tmp.pendientesDispensados = Object.values(agrupadoMap);

            if (tmp.tieneMedicamentosPendientesDispensados) {
                tmp.fecha = true;
                tmp.fecha_disp = ultimos[0].fecha_registro;
            }

            tmp.diagnosticos = await that.FeQuery.obtenerDiagnosticosDeFormula(args.formula_id);

            if (tmp.tieneMedicamentosPendientesDispensados) {

                tmp.pendientesDispensados = await Promise.all(
                    tmp.pendientesDispensados.map(async (grupo) => {
                        const firma = await this.FeQuery.firmaPaciente({
                            formula_id: args.formula_id,
                            bodegasDocId: grupo.bodegas_doc_id,
                            numeracion: grupo.numeracion,
                        });

                        const documentoFirmado = firma?.length > 0;
                        const dataurl = documentoFirmado ? firma[0].dataurl : null;

                        return {
                            ...grupo,
                            documentoFirmado,
                            dataurl,
                        };
                    })
                );
            }

            const parametrosPDF = {
                serverUrl: serverUrl,
                formula: tmp.formula,
                tieneMedicamentosDispensados: tmp.tieneMedicamentosDispensados,
                tieneMedicamentosPendientesDispensados: tmp.tieneMedicamentosPendientesDispensados,
                dispensados: tmp.dispensados,
                pendientesDispensados: tmp.pendientesDispensados,
                diagnosticos: tmp.diagnosticos,
                firmaPendiente: tmp.firma,
                fecha: tmp.fecha,
                fecha_disp: tmp.fecha_disp,
                fecha_impresion: tmp.fecha_impresion,
                archivoHtml: "medicamentosDispensadosTodo.html",
                reporte: "Medicamentos_dispensados_todo_",
            };
            console.log("PARAMETROS DEL PDF", parametrosPDF)
            const resultadoPdf = await this.__generarPdf(parametrosPDF);

            return resultadoPdf.payload.base64;
        } catch (err) {
            console.error("__imprimirPendientesDispensados", err);
            throw { state: 403, msj: "Error al imprimir el vaucher" };
        }
    }


    async __imprimirTodoDispensado(obj, serverUrl) {
        const args = obj;

        const tmp: any = {};
        const date = new Date();
        tmp.fecha_impresion = date.getFullYear() + '-' +
            ("0" + (date.getMonth() + 1)).slice(-2) + '-' +
            ("0" + date.getDate()).slice(-2) + '  (' +
            ("0" + date.getHours()).slice(-2) + ':' +
            ("0" + date.getMinutes()).slice(-2) + ':' +
            ("0" + date.getSeconds()).slice(-2) + ')';
        tmp.firma = { documentoFirmado: false, dataurl: null };
        tmp.firmaPendiente = { documentoFirmado: false, dataurl: null };
        try {
            const cab = await this.FeQuery.obtenerCabeceraFormula(args.formula_id);
            tmp.formula = cab[0];

            const letras = this.FeQuery.Glb.numeroLetra(tmp.formula.valor_cuota_moderadora.toString());

            tmp.formula.valor_cuota_moderadora_letras =
                (letras.charAt(0).toUpperCase() + letras.slice(1)).toUpperCase();
            tmp.formula.valor_cuota_m = this.FeQuery.Glb.money(tmp.formula.valor_cuota_moderadora);
            tmp.formula.tiene_Copago = parseInt(tmp.formula.valor_cuota_m) > 0;

            const pend = await this.FeQuery.obtenerPendientesEnt(
                args.formula_id,
                args.imprimir_actual
            );
            tmp.tieneMedicamentosPendientesDispensados = pend.length > 0 ? true : false;
            tmp.pendientesDispensados = pend;

            const disp = await this.FeQuery.listarMedicamentosEsmXLote(
                args.formula_id,
                args.imprimir_actual
            );
            tmp.tieneMedicamentosDispensados = disp.length > 0 ? true : false;
            tmp.dispensados = disp;

            const agrupadoMap = pend.reduce((acc, item) => {
                const key = `${item.bodegas_doc_id}-${item.numeracion}`;

                if (!acc[key]) {
                    acc[key] = {
                        bodegas_doc_id: item.bodegas_doc_id,
                        numeracion: item.numeracion,
                        entregas: []
                    };
                }

                acc[key].entregas.push(item);

                return acc;
            }, {} as Record<string, {
                bodegas_doc_id: number;
                numeracion: string;
                entregas: typeof pend;
            }>);

            tmp.pendientesDispensados = Object.values(agrupadoMap);

            // misma regla del legacy para mostrar_couta
            tmp.formula.mostrar_couta =
                (tmp.tieneMedicamentosPendientesDispensados && tmp.tieneMedicamentosDispensados)
                    ? false
                    : (
                        (!tmp.tieneMedicamentosPendientesDispensados && tmp.tieneMedicamentosDispensados)
                            ? true
                            : (
                                (tmp.tieneMedicamentosPendientesDispensados && !tmp.tieneMedicamentosDispensados)
                                    ? tmp.pendientesDispensados[0].entregas[0].mostrar_couta
                                    : false
                            )
                    );

            // 4) Diagnósticos (se guardan en tmp como en la otra función)
            tmp.diagnosticos = await this.FeQuery.obtenerDiagnosticosDeFormula(args.formula_id);
            console.log("AQUI SE IMPRIME EL TMP", tmp)

            if (tmp.tieneMedicamentosDispensados == true) {
                const firma = await this.FeQuery.firmaPaciente({
                    formula_id: args.formula_id,
                    bodegasDocId: tmp.dispensados[0].bodegas_doc_id,
                    numeracion: tmp.dispensados[0].numeracion,
                });
                tmp.firma.documentoFirmado = (firma.length > 0) ? true : tmp.firma.documentoFirmado;
                tmp.firma.dataurl = (firma.length > 0) ? firma[0].dataurl : tmp.firma.dataurl;
            }
            if (tmp.tieneMedicamentosPendientesDispensados == true) {

                tmp.pendientesDispensados = await Promise.all(
                    tmp.pendientesDispensados.map(async (grupo) => {
                        const firma = await this.FeQuery.firmaPaciente({
                            formula_id: args.formula_id,
                            bodegasDocId: grupo.bodegas_doc_id,
                            numeracion: grupo.numeracion,
                        });

                        const documentoFirmado = firma?.length > 0;
                        const dataurl = documentoFirmado ? firma[0].dataurl : null;

                        return {
                            ...grupo,
                            documentoFirmado,
                            dataurl,
                        };
                    })
                );
            }

            // 6) PDF (tu implementarás __generarPdf)
            const parametrosPDF = {
                serverUrl: serverUrl,
                formula: tmp.formula,
                tieneMedicamentosDispensados: tmp.tieneMedicamentosDispensados,
                tieneMedicamentosPendientesDispensados: tmp.tieneMedicamentosPendientesDispensados,
                dispensados: tmp.dispensados,
                pendientesDispensados: tmp.pendientesDispensados,
                firma: tmp.firma,
                firmaPendiente: tmp.firmaPendiente,
                firmaDispensados: tmp.firma.dataurl,
                diagnosticos: tmp.diagnosticos,
                fecha_impresion: tmp.fecha_impresion,
                archivoHtml: 'medicamentosDispensadosTodo.html',
                reporte: 'Medicamentos_dispensados_todo_',
            };

            //console.log("parametros para medicamentosDispensadosTodo.html ", parametrosPDF);
            const resultadoPdf = await this.__generarPdf(parametrosPDF);

            return resultadoPdf.payload.base64;
        } catch (err) {
            console.error("__imprimirPendientesDispensados", err);
            throw { state: 403, msj: "Error al imprimir el vaucher" };
        }

    }

    async esUsuarioFarmaciaApoyo(obj) {
        var userFA = await this.FeQuery.esUsuarioFarmaciaApoyo(obj);

        if (userFA.length > 0) {
            return true;
        } else {
            return false;
        }

    }

    async esFormulaFarmaciaApoyo(obj) {

        var esFormulaFarmaciaApoyo = await this.FeQuery.esFormulaFarmaciaApoyo(obj);

        if (esFormulaFarmaciaApoyo.length == 0) {
            return false;
        }
        else if (esFormulaFarmaciaApoyo[0].usuario_id != null) {
            return true;
        }
        else {
            throw { msg: 'La formula ya esta asignada a una farmacia de apoyo.' };
        }
    }

    async buscarFormulas(obj) {
        var usuarioFarmaciaApoyo = await this.FeQuery.esUsuarioFarmaciaApoyo(obj);

        obj['usuarioFarmaciaApoyo'] = (usuarioFarmaciaApoyo.length > 0) ? true : false;
        obj['farmacia_apoyo'] = (usuarioFarmaciaApoyo.length > 0) ? usuarioFarmaciaApoyo[0].farmacia_apoyo_id : null;

        var formula = await this.FeQuery.buscarFormulas(obj);

        return formula;
    }


    async obtenerLotesDeProducto(obj) {
        var esUsuarioFarmaciaApoyo = false;
        var formato = 'yyyy-MM-dd';
        var fechaExtTicinco = format(subDays(new Date(), 25), formato);
        var fechaToday = format(new Date(), formato);
        var fechaRegistro = "";
        var fechaDespacho = "";

        var parametrosUltimoRegistroDispensacion = {
            tipoPacienteId: obj.tipo_id_paciente,
            pacienteId: obj.paciente_id,
            principioActivo: obj.principio_activo,
            codigo_producto: obj.codigo_producto,
            fechaDia: fechaExtTicinco,
            today: fechaToday,
            movimientoFormulaPaciente: 1
        };

        var userFA = await this.FeQuery.esUsuarioFarmaciaApoyo(obj);
        esUsuarioFarmaciaApoyo = (userFA.length > 0) ? true : false;
        parametrosUltimoRegistroDispensacion['esUsuarioFarmaciaApoyo'] = esUsuarioFarmaciaApoyo;
        console.log("esUsuarioFarmaciaApoyo >>> ", esUsuarioFarmaciaApoyo);


        var ultimoRegistroDispensacion = await this.hcQuery.consultarUltimoRegistroDispensacion(parametrosUltimoRegistroDispensacion);
        console.log("ultimoRegistroDispensacion >>> ", ultimoRegistroDispensacion);

        if (ultimoRegistroDispensacion.length > 0) {
            fechaRegistro = ultimoRegistroDispensacion[0].fecha_registro;
        }

        if (fechaToday >= fechaRegistro) {
            if (!fechaRegistro) {
                fechaDespacho = fechaExtTicinco;
            } else {
                fechaDespacho = fechaRegistro;
            }
        }

        var fechaActual = new Date(fechaToday);
        var fechaUltimaEntregaProducto = new Date(fechaDespacho);
        var diferenciaDeDias = differenceInDays(fechaActual, fechaUltimaEntregaProducto);

        // console.log("fechaActual >>> ", fechaActual);
        // console.log("fechaUltimaEntregaProducto >>> ", fechaUltimaEntregaProducto);
        // console.log("diferenciaDeDias >>> ", diferenciaDeDias);

        // console.log("\n\n\n\n\n\n\n\n\nvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv\n");

        // console.log("diferenciaDeDias >>>> ", diferenciaDeDias);
        // console.log(" obj.existenciasBodegas.autorizado >>>> ", obj);
        // console.log("\nvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv\n\n\n\n\n\n\n\n\n");

        if (
            diferenciaDeDias > 23 ||
            obj.sw_autorizado === '1' ||
            obj.sw_autorizado === ''
        ) {
            var objLotesDeProducto = {
                empresa_id: obj.empresaId,
                centro_utilidad: obj.centroUtilidadId,
                bodega: obj.bodegaId,
                codigo_producto: obj.codigo_producto,
                tmp_formula_id: obj.tmp_formula_id,
                esUsuarioFarmaciaApoyo: esUsuarioFarmaciaApoyo
            }

            var lotesProducto = await this.FeQuery.obtenerLotesDeProducto(objLotesDeProducto);


            return lotesProducto;
        }
        else {
            return { status: 204, resultado: ultimoRegistroDispensacion };
        }

    }

    async insertarDispensacionMedicamentoTmp(obj) {
        let trx = await this.Glb.crearTrx();
        try {
            var formula_id = ('formula_id_tmp' in obj && !(obj.formula_id_tmp == '' || obj.formula_id_tmp == 'undefined' || obj.formula_id_tmp == null || obj.formula_id_tmp == 'null')) ? obj.formula_id_tmp : obj.formula_id;

            var lotesProducto = await this.FeQuery.verificarLoteEstaInsertado({
                numero_formula: formula_id,
                codigo_producto: obj.codigo_producto,
                fecha_vencimiento: obj.fecha_vencimiento,
                lote: obj.lote,
            });
            // console.log("lotesProducto >>> ", lotesProducto);
            if (lotesProducto.length > 0) { throw { msg: 'El lote ya se encuentra registrado en temporal' }; }

            obj['sw_entregado_off'] = 0;
            obj['codigo_formulado'] = obj.codigo_producto;
            var medicamentoDispensado = await this.__insertarDispensacionMedicamentoTmp(obj, trx);
            console.log("medicamentoDispensado >>>> ", medicamentoDispensado);

            trx.commit();
            return medicamentoDispensado;
        } catch (error) {
            trx.rollback();
            throw error;
            // return error;
        }
    }


    async __insertarDispensacionMedicamentoTmp(obj, transaccion = null) {
        // console.log("__insertarDispensacionMedicamentoTmp ********************** ", obj);

        // transaccion = (transaccion == null)?await this.FeQuery.knex.transaction():transaccion;

        var cantidadProductoTemporal = await this.FeQuery.cantidadProductoTemporal(obj, transaccion);

        obj.cantidad_despachada = parseInt(obj.cantidad_despachada);
        cantidadProductoTemporal = parseInt(cantidadProductoTemporal[0].total);
        obj.cantidad_solicitada = parseInt(obj.cantidad_solicitada);
        // console.log("\n\n\n\n\n\n------------------------------------------------------");

        // console.log("obj.cantidad_despachada + cantidadProductoTemporal >>> ", obj.cantidad_despachada + cantidadProductoTemporal);
        // console.log("obj.cantidad_solicitada >>> ", obj.cantidad_solicitada);
        // console.log("obj.cantidad_solicitada 2 >>> ", obj.cantidad_solicitada);

        // console.log("------------------------------------------------------\n\n\n\n\n\n");

        if (obj.cantidad_despachada + cantidadProductoTemporal > obj.cantidad_solicitada) {
            throw { msg: 'La cantidad dispensada supera la cantidada solicitada.' };
        }
        obj.sw_entregado_off = 0
        var esm_dispen_tmp_id = await this.FeQuery.insertarDispensacionMedicamentoTmp(obj, transaccion);
        return esm_dispen_tmp_id;
    }

    async cambiarCodigoPendiente(obj) {
        let trx = await this.Glb.crearTrx();

        try {
            var updatePendientePorDispensar = await this.FeQuery.cambiarCodigoPendientePorDispensar(obj, trx);
            var medicamentoCambiado = await this.FeQuery.cambiarCodigoFormulaExternaMedicamentos(obj, trx);

            trx.commit();
            return medicamentoCambiado;
        } catch (error) {
            trx.rollback();
            throw error;
        }
    }

    async generarEntrega(obj) {
        const trx = await this.Glb.crearTrx();
        let result;

        try {
            result = await this.__generarEntrega(obj, trx);
            let intermedio;

            if (result.generoPendientes && obj.sw_domicilio) {
                obj.tieneDomicilios = false;
                obj.domicilio = false;
                intermedio = await this.FeQuery.handleDomicilios({ ...obj, ...result }, trx);
            } else if (obj.sw_domicilio === false) {
                intermedio = await this.FeQuery.insertarDatosResidenciaDispensacionFarmacia({ ...obj, ...result }, trx);
            } else {
                intermedio = { error: false };
            }

            if (intermedio.error !== true && obj.sw_domicilio) {
                await this.tramitesDispensacion({
                    temporales: result.productos,
                    formula_id: result.formula_id,
                    id: intermedio[0].id
                });
            }

            if (intermedio.error !== true) {
                await this.FeQuery.actualizarDireccionPaciente(obj);
                if (obj.tabla_plan && obj.tabla_plan !== "") {
                    await this.FeQuery.actualizarDireccionPacienteEnPlanes(obj);
                }
            }

            if (intermedio.error !== true) {
                await this.FeQuery.actualizarSwSincronizacionDispensacion({
                    formula_id: result.formula_id,
                    sw_sincronizacion_dispensacion: '0'
                }, trx);
            }

            await trx.commit();

            result.errorDomicilio = intermedio.error;
            return { mensaje: 'Entrega generada', data: result };

        } catch (error) {
            await trx.rollback();
            throw { mensaje: 'Error generando entrega', error };
        }
    }


    async __generarEntrega(obj, transaccion = null) {

        let tmp: any = {}
        let productos = null

        let resultadoProductosBloqueados = await this.FeQuery.validarDomicilioProductoBloqueado(obj, transaccion);

        if (resultadoProductosBloqueados.length > 0 && obj.sw_domicilio == true) {
            throw { msg: 'Esta intentado dispensar por domicilio un producto bloqueado.' };
        }

        let idFormulaExternaInsertada = await this.FeQuery.insertarFormulaExterna(obj, transaccion);

        tmp.formula_id = idFormulaExternaInsertada[0].formula_id;
        obj.formula_id = idFormulaExternaInsertada[0].formula_id;

        await this.FeQuery.insertaFormulaExternaDiagnosticos(obj, transaccion)

        await this.FeQuery.insertaFormulaExternaMedicamentos(obj, transaccion)

        let parametroBodegaDocId = { variable: "documento_dispensacion_" + obj.empresa_id + "_" + obj.bodega, tipoVariable: 1, modulo: 'Formulacion_Externa' };
        let resultadoEstadoParametrizacion = await this.FeQuery.estadoParametrizacionReformular(parametroBodegaDocId, transaccion)

        if (resultadoEstadoParametrizacion.length <= 0) {
            throw { msj: 'El documento de bodega no se encuentra parametrizado' }
        }

        tmp.bodegasDocId = resultadoEstadoParametrizacion[0].valor;
        let resultadoAsignacionNumeroDespacho = await this.FeQuery.asignacionNumeroDocumentoDespacho(tmp, transaccion)

        tmp.numeracion = resultadoAsignacionNumeroDespacho[0].numeracion;
        obj = { ...obj, ...tmp }
        await this.FeQuery.insertarBodegasDocumentos(obj, transaccion)

        await this.FeQuery.insertarFormulacionDespachosMedicamentos(obj, transaccion)

        let productosTmp = await this.FeQuery.obtenerDispensacionMedicamentosTmp(obj, transaccion)

        tmp.productos = productosTmp

        if (productosTmp.length > 0) {
            let respuestaGuardarBodegasDocumentosDetalle = await this.__guardarBodegasDocumentosDetalle({ ...obj, productos: tmp.productos }, transaccion)
            if (!respuestaGuardarBodegasDocumentosDetalle) throw { msj: 'Error al guardar detalle de documentos bodegas' }
        }

        let medicamentosPendientes = await this.FeQuery.listarMedicamentosPendientesSinDispensar(obj, transaccion)

        if (medicamentosPendientes.length > 0) {
            tmp.generoPendientes = true;
        } else {
            tmp.generoPendientes = false;
        }
        productos = Object.values(medicamentosPendientes);
        if (productos.length > 0) {
            await this.__insertarMedicamentosPendientes(obj, productos, transaccion)
        }
        if (obj.todo_pendiente == '0') {
            await this.FeQuery.eliminarDispensacionMedicamentosTmp(obj, transaccion)
        }
        await this.FeQuery.eliminarFormulaExternaMedicamentosTmp(obj, transaccion)
        await this.FeQuery.eliminarFormulaExternaDiagnosticosTmp(obj, transaccion)
        await this.FeQuery.eliminarFormulaExterna(obj, transaccion)

        tmp.resultado = {
            formula_id: tmp.formula_id,
            generoPendientes: tmp.generoPendientes,
            productos: productos
        }

        return tmp.resultado
    }

    async tramitesDispensacion(obj) {

        let existeTramite = (await this.FeQuery.validarTramiteDispensacion(obj)).payload

        if (existeTramite.length > 0) {
            return { error: false }
        } else {
            let productos = obj.temporales
            let sql = ``;

            for (let producto of productos) {
                try {
                    if (producto.total > 0) {
                        sql = await this.FeQuery.SQLTramitesDispensacion(sql, { ...producto, formula_id: obj.formula_id, id: obj.id }, false);
                    }
                } catch (err) {
                    throw err;
                }
            }
        }
    }

    async generarEntregaPendientes(obj) {
        let trx = await this.Glb.crearTrx();;
        try {

            var tmp = {
                bodegasDocId: null,
                numeracion: null,
                esUsuarioFarmaciaApoyo: false,
            }

            var parametroBodegaDocId = { variable: "documento_dispensacion_" + obj.empresaId + "_" + obj.bodegaId, tipoVariable: 1, modulo: 'Formulacion_Externa' };

            var estado_parametrizacion = await this.hcQuery.estadoParametrizacionReformular(parametroBodegaDocId, trx);
            if (estado_parametrizacion.length == 0) { throw { msg: 'El id del documento de bodega no se encuentra parametrizado' }; }
            tmp.bodegasDocId = estado_parametrizacion[0].valor;

            var numeracionDespacho = await this.hcQuery.asignacionNumeroDocumentoDespacho({ bodegasDocId: tmp.bodegasDocId }, trx);
            tmp.numeracion = numeracionDespacho[0].numeracion;

            var userFA = await this.FeQuery.esUsuarioFarmaciaApoyo(obj, trx);
            tmp.esUsuarioFarmaciaApoyo = userFA.length > 0 ? true : false;

            var dispensacionFormulaPendientes = await this.__generarDispensacionFormulaPendientes({ ...obj, ...tmp }, trx);

            var result: any = {
                formula_id: obj.formula_id,
                generoPendientes: dispensacionFormulaPendientes.generoPendientes,
                productos: dispensacionFormulaPendientes.productos
            }

            var validacionDomicilios = await this.FeQuery.validarDomicilios(obj, trx);

            obj.tieneDomicilios = parseInt(validacionDomicilios[0].domicilios) > 0;
            obj.generoPendientes = parseInt(validacionDomicilios[0].pendientes) > 0;

            let handleDomicilios = null;
            if (obj.sw_domicilio || obj.tieneDomicilios) {
                handleDomicilios = await this.FeQuery.handleDomicilios(obj, trx);
            } else if (obj.domicilio === false) {
                handleDomicilios = await this.FeQuery.insertarDatosResidenciaDispensacionFarmacia(obj, trx);
            } else {
                handleDomicilios = { error: false };
            }

            // TramitesDispensacion solo si hubo domicilio y handleDomicilios fue exitoso
            if (handleDomicilios?.error !== true && obj.sw_domicilio && handleDomicilios?.payload?.length > 0) {
                await this.tramitesDispensacion({
                    temporales: result.productos,
                    formula_id: obj.formula_id,
                    id: handleDomicilios.payload[0]
                });
            }

            // Actualiza dirección del paciente
            if (handleDomicilios?.error !== true) {
                await this.FeQuery.actualizarDireccionPaciente(obj, trx);
            }

            // Actualiza flag de sincronización
            if (handleDomicilios?.error !== true) {
                await this.FeQuery.actualizarSwSincronizacionDispensacion({
                    formula_id: obj.formula_id,
                    sw_sincronizacion_dispensacion: '0'
                }, trx);
            }

            await trx.commit();

            // Retornar resultado al caller
            result.errorDomicilio = handleDomicilios?.error;
            return result;

        } catch (error) {
            trx.rollback();
            throw error;
        }
    }

    async __generarDispensacionFormulaPendientes(obj, transaccion = null) {

        // console.log("obj en __generarDispensacionFormulaPendientes >>> ", obj);

        var tmp = {
            productos: null,
            generoPendientes: false,
            pendientesPorDispensar: null
        };

        tmp.productos = await this.FeQuery.obtenerDispensacionMedicamentosTmp({ numero_formula: obj.formula_id }, transaccion);

        var DocumentoEntradaFarmaciaApoyo = (obj.esUsuarioFarmaciaApoyo == true) ? await this.__generarDocumentoEntradaFarmaciaApoyo({ ...obj, productos: tmp.productos }, transaccion) : null;

        await this.FeQuery.insertarBodegasDocumentos(obj, transaccion);

        var bodegasDocumentosDetalle = await this.__guardarBodegasDocumentosDetalle({ ...obj, productos: tmp.productos }, transaccion);

        if (bodegasDocumentosDetalle == false) { throw { msg: 'No hay suficientes existencias de un producto, verifique la existencia e intente de nuevo.' }; }

        await this.FeQuery.asignarDocumentoBodegaYNumeracionAPendientes(obj, transaccion);
        await this.FeQuery.insertaFormulacionDespachoMedicamentosPendientes(obj, transaccion);
        var listarMedicamentosPendientesSinDispensarPendientes = await this.FeQuery.listarMedicamentosPendientesSinDispensarPendientes(obj, transaccion);

        tmp.pendientesPorDispensar = listarMedicamentosPendientesSinDispensarPendientes;
        console.log("ESTOS SON LOS PENDIENTES", listarMedicamentosPendientesSinDispensarPendientes)
        tmp.generoPendientes =
            tmp.pendientesPorDispensar.length > 0 &&
            tmp.pendientesPorDispensar.some(p => Number(p.total) !== 0);

        await this.__insertarMedicamentosPendientesPendientes(obj, tmp.pendientesPorDispensar, transaccion);
        await this.FeQuery.eliminarDispensacionMedicamentosTmp(obj, transaccion);

        return { generoPendientes: tmp.generoPendientes, productos: tmp.pendientesPorDispensar };
    }

    async __generarDocumentoEntradaFarmaciaApoyo(obj, transaccion = null) {

        var ingresoDocumento = {
            numeroDocumento: null,
            empresa: {
                empresa_id: obj.empresaId,
                centro_utilidad: obj.centroUtilidadId,
                bodega: obj.bodegaId
            },
            usuario: obj.usuarioId,
            formula_id: obj.formula_id,
            tipo_id_tercero: null,
            tercero_id: null,
            descripcion_farmacia_apoyo: null,
            documento_id: this.Glb.DOCUMENTO_ID_FARMACIA_APOYO().docuemnto_id,
            temporales: obj.productos
        }

        var id_tercero = await this.FeQuery.obtenerIDTercero(ingresoDocumento, transaccion);

        ingresoDocumento.tipo_id_tercero = id_tercero[0].tipo_id_tercero;
        ingresoDocumento.tercero_id = id_tercero[0].tercero_id;
        ingresoDocumento.descripcion_farmacia_apoyo = id_tercero[0].descripcion;



        var documentoFarmaciaApoyo = await this.FeQuery.obtenerDocumentoFarmaciaApoyo({}, transaccion);
        if (documentoFarmaciaApoyo.length == 0) { throw { msg: 'error al obtener el numero del documento IFA' }; }
        ingresoDocumento.numeroDocumento = documentoFarmaciaApoyo[0].numeracion;

        var movimientoBodega = await this.FeQuery.insertarMovimientoBodega(ingresoDocumento, transaccion);

        var movimientoBodegaDetalleFA = await this.__insertarMovimientoBodegaDetalle(ingresoDocumento, transaccion);
        if (movimientoBodegaDetalleFA.rowcout == 0) { throw { msg: 'error al insertar el detalle del movimiento bodega' } };

        var CompraDirectaBodegasMovimiento = await this.FeQuery.insertarCompraDirectaBodegasMovimiento(ingresoDocumento, transaccion);

        return true;
    }

    async __insertarMovimientoBodegaDetalle(obj, transaccion = null) {

        // console.log("obj en __insertarMovimientoBodegaDetalle >>>>>>>>>>> ", obj);

        var numeroDocumento = obj.numeroDocumento;
        var temporales = obj.temporales;
        var sql = ``;
        var rowCount = 0;

        for (const producto of temporales) {
            sql = await this.FeQuery.insertarMovimientoBodegaDetalle(numeroDocumento, producto, false, sql, transaccion);
            rowCount++;
        }

        var resultadoDetalle = await this.FeQuery.insertarMovimientoBodegaDetalle(numeroDocumento, null, true, sql, transaccion);
        return { rowcout: rowCount, result: resultadoDetalle };


    }

    async __guardarBodegasDocumentosDetalle(obj, transaccion = null) {

        // console.log("obj en __guardarBodegasDocumentosDetalle >>> ", obj);

        var continuar = true;
        var sql = ``;
        var productos = obj.productos;

        for (const producto of productos) {
            producto['plan'] = obj.plan;
            producto['bodegasDocId'] = obj.bodegasDocId;
            producto['numeracion'] = obj.numeracion;

            sql = await this.FeQuery.actualizarExistenciasBodegasLotesFv(producto, sql, false, transaccion);
            sql = await this.FeQuery.actualizarExistenciasBodegas(producto, sql, false, transaccion);
            sql = await this.FeQuery.insertarBodegasDocumentosDetalle(producto, sql, false, transaccion);
        }
        // console.log("SQL DE __guardarBodegasDocumentosDetalle", sql)

        var resultado = await this.FeQuery.actualizarExistenciasBodegasLotesFv(obj, sql, true, transaccion);

        // console.log("resultado >>>>>>>>>> ", resultado);

        for (const item of resultado) {
            if (item.command == 'UPDATE' && item.rowCount == 0) {
                continuar = false;
            }
        }

        return continuar;

    }

    async __insertarMedicamentosPendientesPendientes(obj, productosPendientes, transaccion = null) {
        var sql = ``;

        // console.log("obj de __insertarMedicamentosPendientesPendientes >>>>>>> ", obj);

        for (const productoPendiente of productosPendientes) {
            console.log("productoPendiente >>>> ", productoPendiente);
            productoPendiente['formula_id'] = obj.formula_id;
            productoPendiente['cantidad'] = productoPendiente.total;
            productoPendiente['usuario_id'] = obj.usuarioId;
            productoPendiente['sw_domicilio'] = obj.sw_domicilio;

            sql = await this.FeQuery.actualizarEstadoPendienteAEntregado(productoPendiente, sql, false, transaccion);
            if (productoPendiente.total > 0) {
                sql = await this.FeQuery.insertarPendientesPorDispensar(productoPendiente, sql, false, obj.todo_pendiente, transaccion);
            }
        }
        return await this.FeQuery.actualizarEstadoPendienteAEntregado({}, sql, true, transaccion);
    }

    async __insertarMedicamentosPendientes(obj, productosPendientes, transaccion) {
        var sql = ``;

        // console.log("obj de __insertarMedicamentosPendientes >>>>>>> ", obj);

        for (const productoPendiente of productosPendientes) {
            console.log("productoPendiente >>>> ", productoPendiente);
            productoPendiente['formula_id'] = obj.formula_id;
            productoPendiente['cantidad'] = productoPendiente.total;
            productoPendiente['usuario_id'] = obj.usuarioId;
            productoPendiente['sw_domicilio'] = obj.sw_domicilio;

            sql = await this.FeQuery.insertarPendientesPorDispensar(productoPendiente, sql, false, obj.todo_pendiente, transaccion);
        }

        sql = await this.FeQuery.insertarPendientesPorDispensar({}, sql, true, obj.todo_pendiente, transaccion);

    }

    async asignarPendientesFarmaciaApoyo(obj) {
        let trx = await this.Glb.crearTrx();
        // console.log("obj en asignarPendientesFarmaciaApoyo >>>>>>>>> ", obj);
        try {

            var temproales = await this.FeQuery.obtenerDispensacionMedicamentosTmp({ numero_formula: obj.formula_id }, trx);
            if (temproales.length > 0) { throw { msg: 'la formula tiene temporeales' } };

            var producto_inactivo = await this.FeQuery.inactivarPendientesFarmaciaApoyo(obj, trx);
            var asignarPendientesFA = (obj.farmaciaApoyo != 'NA') ? await this.FeQuery.asignarPendientesFarmaciaApoyo(obj, trx) : null;

            var msg = (obj.farmaciaApoyo == 'NA') ?
                `Se cambio el estado de la formula ${obj.formula_id} en no asignado` :
                `se asigno la formula ${obj.formula_id} a la farmacia de apoyo: ${asignarPendientesFA[0].descripcion}`;

            trx.commit();
            return msg;

        } catch (error) {
            trx.rollback();
            throw error;
        }
    }

    async obtenerAfiliado(obj, trx = null) {
        console.log("obj de obtenerAfiliado helper >>>", obj);

        //PREGUNTA SI ES USUARIO COTINGENCIA

        //PREGUNTA SI EL PACIENTE ES EXTERNO

        // ESTADO 1 -> SE BUSCA EN eps_afiliados
        //ESTADO 0 -> SE BUSCA EN LOS PLANES

        try {
            var afiliado = null;
            var usuarioExterno = null;
            var contingencia = await this.FeQuery.obtenerUsuarioContigencia(obj, trx);
            console.log("RESPUESTA DE CONTINGENCIA", contingencia)
            console.log("OBJ DEL HELPER --------->", obj)
            var formulaTmp = await this.FeQuery.existeFormulaTmp(obj, trx);
            if ((formulaTmp.length > 0) && formulaTmp[0].usuario_id != obj.usuarioId) { throw { msg: 'Ya se esta digitando una formula para el paciente' } };

            if (obj.plan_id == 0) {//Si es de cosmitet
                afiliado = await this.FeQuery.obtenerAfiliado(obj, trx);
                if (afiliado.length == 0) { throw { msg: `No existe un paciente con identificación ${obj.tipo_busqueda} - ${obj.identificacion} en ${obj.descripcion}` } };
                //afiliado[0]['contingencia'] = contingencia[0].contingencia;
                return afiliado;

            } else {//Si es de planes externos
                afiliado = await this.FeQuery.obtenerAfiliadosExternos(obj, trx);
                if (afiliado.length == 0) { throw { msg: `No existe un paciente con identificación ${obj.tipo_busqueda} - ${obj.identificacion} en ${obj.descripcion}` } };
                // afiliado[0]['contingencia'] =contingencia[0].contingencia;
                return afiliado;
            }

        } catch (error) {
            throw error;
        }

    }

    async consultaExisteFormula(obj, trx = null) {

        try {
            const formulas = await this.FeQuery.consultaExisteFormula(obj, trx);
            console.log("RESPUESTA DE CONSULTA FORMULA -------------->", formulas);

            if (!formulas || formulas.length === 0) {
                return false;
            }

            for (const f of formulas) {
                const objConFormula = {
                    ...obj,
                    formula_id: f.formula_id
                };

                const esDevolucion = await this.FeQuery.consultaExisteDevolucion(objConFormula, trx);

                if (!esDevolucion) {
                    return true;
                }
            }

            return false;

        } catch (error) {
            console.error("Error en consultaExisteFormula:", error);
            throw error;
        }
    }

    async consultaExisteFormulaTmp(obj, trx = null) {

        try {
            let existe = await this.FeQuery.consultaExisteFormulaTmp(obj, trx); // Obtener el resultado booleano
            return existe;
        } catch (error) {
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

    async __obtenerFarmaciasSystemModulo(empresa_id, bodega_id) {
        try {
            let resultado = await this.FeQuery.obtenerFarmaciasSystemModulo();

            if (!resultado.rows || resultado.rows.length === 0) {
                return false;
            }

            let valores = resultado.rows[0].valor ? resultado.rows[0].valor.split(',') : {};

            return empresa_id === 'FD' && valores.includes(bodega_id);
        } catch (error) {
            console.log("Error en obtenerFarmanciasSystemModulo: ", error);
            throw error;
        }
    }


    async insertarDiagnosticoTmp(obj: any, transaccion = null) {
        let trx = await this.Glb.crearTrx();

        try {
            var diagnosticoInsertado = await this.FeQuery.insertarDiagnosticoTmp(obj, trx);

            trx.commit();
            return diagnosticoInsertado;
        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

    async insertarMedicamentoTmp(obj: any, transaccion = null) {
        // Si ya hay una transacción externa, úsala; si no, crea una nueva
        const trx = await this.Glb.crearTrx(transaccion);

        let trxInterna = false;
        if (!transaccion) trxInterna = true;

        try {
            const yaInsertado = await this.FeQuery.medicamentoEstaInsertado(obj, trx);
            if (yaInsertado.length > 0) {
                throw { msg: 'El medicamento ya fue registrado' };
            }

            const resultado = await this.FeQuery.insertarMedicamentoTmp(obj, trx);

            if (trxInterna) await trx.commit();

            return resultado;

        } catch (error) {
            if (trxInterna) await trx.rollback();
            console.error("Error al insertar medicamento:", error);
            throw error;
        }
    }


    async eliminarDiagnosticoTmp(obj: any, transaccion = null) {
        try {
            var diagnosticoEliminado = await this.FeQuery.eliminarDiagnosticoTmp(obj);
            return diagnosticoEliminado;
        } catch (error) {
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

    async eliminarMedicamentoTmp(obj: any, transaccion = null) {
        let trx = await this.Glb.crearTrx(transaccion);
        try {
            await this.FeQuery.eliminarDispensacionesMedicamentoTmp(obj, trx);

            await this.FeQuery.eliminarMedicamentoTmp(obj, trx);

            if (trx) await trx.commit();

            return { msg: 'Medicamento eliminado correctamente.' };
        } catch (err) {
            if (trx) await trx.rollback();
            throw err
        }
    }

    async actualizarFormulaTmp(obj, transaccion = null) {
        let permisoContigencia: boolean | null = null;

        transaccion = await this.Glb.crearTrx(transaccion);;

        try {
            let existeFormulaTmp = await this.consultaExisteFormula(obj);

            if (existeFormulaTmp) {
                throw { msg: `El usuario ya cuenta con la fórmula ${obj.formula_papel}` };
            }

            let usuarioContingencia = await this.FeQuery.obtenerUsuarioContigencia(obj);
            permisoContigencia = usuarioContingencia[0]?.contingencia || false;

            if (obj.contingencia == true && permisoContigencia == false) {
                throw { msg: 'Este usuario no está autorizado para gestionar fórmulas externas con contingencia.' };
            } else {
                let estructurasPlanes = await this.FeQuery.obtenerEstructurasPlanes(obj.plan_id, transaccion);
                if (estructurasPlanes.length > 0) {
                    let tabla = estructurasPlanes[0].nombre_tbl;
                    await this.FeQuery.actualizarRango(tabla, obj.tipo_id_paciente, obj.paciente_id, obj.rango, transaccion);
                }

                let formula_id = await this.FeQuery.actualizarFormulaTmp(obj);

                // Confirmar transacción
                transaccion.commit();

                // Retornar resultado
                return {
                    error: false,
                    msg: formula_id ? "Fórmula temporal actualizada correctamente." : "No se pudo actualizar la formula correctamente",
                    tmp_formula_id: formula_id || null
                };

            }

        } catch (error) {
            transaccion.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }

    }

    async insertarFormulaTmp(obj: any, transaccion = null) {
        transaccion = await this.Glb.crearTrx(transaccion);

        try {
            let usuario_id = obj.usuarioId;
            let empresa = obj.empresaId;
            let centro_utilidad = obj.centroUtilidadId;
            let continuar = false;
            let permisoContigencia: boolean | null = null;
            let msjContigencia = "ERROR NO CONTROLADO";

            console.log("Objeto recibido en insertarFormulaTmp >>>> ", obj);

            // Obtener usuario con permiso de contingencia
            let usuarioContingencia = await this.FeQuery.obtenerUsuarioContigencia(obj);
            console.log("\n\n\n\n\n\nPASO 1 >>>>>>>>>>>>>>>>>>", usuarioContingencia)
            permisoContigencia = usuarioContingencia[0]?.contingencia || false;
            console.log("\n\n\n\n\n\nPASO 2 >>>>>>>>>>>>>>>>>>", permisoContigencia)
            // Consultar prioridad del sistema
            let prioridad_system_modulo = await this.__obtenerFarmaciasSystemModulo(obj.empresaId, obj.bodegaId);
            permisoContigencia = prioridad_system_modulo ? prioridad_system_modulo : permisoContigencia;

            console.log("\n\n\n\n\n\nPermiso de contingencia >>> ", permisoContigencia);

            // Obtener información de la fórmula en HC - no es necesario si se valida antes que sean la misma formula que selecciona
            // let formulaHc = await this.FeQuery.obtenerFormulaHC(obj.formula_papel, obj.tipo_id_tercero, obj.paciente_id, transaccion);
            // console.log("PASO 3 >>>>>>>>>>>>>>>>>>", formulaHc)

            // Validaciones de contingencia
            if (obj.contingencia && !permisoContigencia) {
                throw { msg: 'Este usuario no está autorizado para gestionar fórmulas externas con contingencia.' };
                // } else if (!obj.contingencia && !formulaHc) {
                //     throw { msg: 'Esta fórmula no existe en dispensación HC o el paciente no cuenta con esta fórmula. Verifique el número de la fórmula.' };
            } else {
                continuar = true;
            }

            // Verificar si la fórmula ya existe
            let existeFormulaTmp = await this.consultaExisteFormula(obj);
            console.log("\n\n\n\n\n\nrespuesta de existeFormulaTmp >>> ", existeFormulaTmp)

            if (existeFormulaTmp) {
                throw { msg: `El usuario ya cuenta con la fórmula ${obj.formula_papel}` };
            }

            // Obtener estructuras de planes
            let estructurasPlanes = await this.FeQuery.obtenerEstructurasPlanes(obj.plan_id, transaccion);
            console.log("PASO 4 >>>>>>>>>>>>>>>>>>", estructurasPlanes)
            console.log("CONTINUAR ANTES DEL IF: >>>>>>>>>>>>>>>>>>>>>>>>>>", continuar);

            // Actualizar el rango si hay estructuras de planes
            if (estructurasPlanes.length > 0 && continuar) {
                console.log("CONTINUAR dentro DEL IF: >>>>>>>>>>>>>>>>>>>>>>>>>>", continuar);
                let tabla = estructurasPlanes[0].nombre_tbl;
                await this.FeQuery.actualizarRango(tabla, obj.tipo_id_paciente, obj.paciente_id, obj.rango, transaccion);
            }

            // Insertar la fórmula temporal si todo está validado
            let formula_id = null;
            if (continuar) {
                let objInsertarFormulaTmp = {
                    formula_papel: obj.formula_papel,
                    numero_entrega: obj.numero_entrega,
                    empresa_id: obj.empresa_id,
                    fecha_formula: obj.fecha_formula,
                    fecha_registro_autorizacion: obj.fecha_registro_autorizacion,
                    tipo_formula: obj.tipo_formula,
                    tipo_id_tercero: obj.tipo_id_tercero,
                    tercero_id: obj.tercero_id,
                    tipo_id_paciente: obj.tipo_id_paciente,
                    paciente_id: obj.paciente_id,
                    plan_id: obj.plan_id,
                    rango: obj.rango,
                    tipo_afiliado_id: obj.tipo_afiliado_id,
                    usuario_id: obj.usuario_id,
                    centro_utilidad: obj.centro_utilidad,
                    bodega: obj.bodega,
                    tipo_pais_id: obj.tipo_pais_id,
                    tipo_dpto_id: obj.tipo_dpto_id,
                    tipo_mpio_id: obj.tipo_mpio_id,
                    sw_domicilio: obj.sw_domicilio,
                    numero_autorizacion: obj.numero_autorizacion,
                    mipres: obj.mipres,
                    valor_cuota_moderadora: obj.valor_cuota_moderadora,
                    numero_recetario: obj.numero_recetario,
                    contingencia: obj.contingencia,
                }
                formula_id = await this.FeQuery.insertarFormulaTmp(objInsertarFormulaTmp)
            }

            // Confirmar transacción
            transaccion.commit();

            // Retornar resultado
            return {
                error: false,
                msg: continuar && formula_id ? "Fórmula temporal insertada correctamente." : msjContigencia,
                tmp_formula_id: formula_id || null
            };

        } catch (error) {
            transaccion.rollback();
            console.error("Error en insertarFormulaTmp: ", error);
            throw { error: true, msg: (error as any)?.msg || "Error al insertar la formula temporal." };
        }
    }


    async imprimirMedicamentosPendientesDispensados(obj: any, transaccion = null) {
        try {
            const args = obj;
            const date = new Date();

            const fecha_impresion = date.getFullYear() + '-' +
                ("0" + (date.getMonth() + 1)).slice(-2) + '-' +
                ("0" + date.getDate()).slice(-2) +
                '  (' +
                ("0" + date.getHours()).slice(-2) + ':' +
                ("0" + date.getMinutes()).slice(-2) + ':' +
                ("0" + date.getSeconds()).slice(-2) + ')';

            const fecha_imp = date.getFullYear() + '-' +
                ("0" + (date.getMonth() + 1)).slice(-2) + '-' +
                ("0" + date.getDate()).slice(-2);

            // Obtener la cabecera de la fórmula
            const resultadoCabecera = await this.FeQuery.obtenerCabeceraFormula(args.formula_id);
            const formula = resultadoCabecera[0];

            console.log("-------------------------------------------------------->", obj)
            if (!obj.pagaCuotaModeradora) {
                console.log("ENTRA EN EL IF")
                formula.valor_cuota_moderadora = 0
            }

            // Transformaciones monetarias y de letras
            const letras = this.FeQuery.Glb.numeroLetra(formula.valor_cuota_moderadora.toString());
            formula.valor_cuota_moderadora_letras = letras.charAt(0).toUpperCase() + letras.slice(1).toUpperCase();
            formula.valor_cuota_m = this.FeQuery.Glb.money(formula.valor_cuota_moderadora);
            formula.tiene_Copago = parseInt(formula.valor_cuota_m) > 0;

            console.log("tmp.formula (cabecera) ------------------------ ", formula);

            // Obtener medicamentos pendientes dispensados
            const pendientesDispensados = await this.FeQuery.obtenerPendientesEnt(args.formula_id, true);

            // Obtener diagnósticos
            const diagnosticos = await this.FeQuery.obtenerDiagnosticosDeFormula(args.formula_id);

            // Preparar parámetros para el PDF
            const parametrosPDF = {
                serverUrl: args.serverUrl, // Este campo debe venir en obj
                formula: formula,
                dispensados: pendientesDispensados,
                diagnosticos: diagnosticos,
                esDispensacionPendientes: true,
                fecha_impresion: fecha_impresion,
                fecha_imp: fecha_imp,
                archivoHtml: 'medicamentosDispensados.html',
                reporte: "Medicamentos_dispensados_"
            };

            // Generar el PDF
            const pdf = await this.__generarPdf(parametrosPDF);

            return pdf.payload.base64

        } catch (err) {
            console.error("Error en imprimirMedicamentosPendientesDispensados: ", err);
            throw {
                error: true,
                msg: "Error al imprimir Medicamentos Pendientes Dispensados",
                detalle: err
            };
        }
    }

    async imprimirMedicamentosPendientesPorDispensar(obj: any, transaccion = null) {
        try {
            const args = obj;
            console.log("imprimirMedicamentosPendientesPorDispensar args ------------------------------ ", args);

            const date = new Date();
            const fecha_impresion = date.getFullYear() + '-' +
                ("0" + (date.getMonth() + 1)).slice(-2) + '-' +
                ("0" + date.getDate()).slice(-2) + '  (' +
                ("0" + date.getHours()).slice(-2) + ':' +
                ("0" + date.getMinutes()).slice(-2) + ':' +
                ("0" + date.getSeconds()).slice(-2) + ')';

            // 1. Obtener pendientes
            const pendientes = await this.FeQuery.listarMedicamentosPendientesPorDispensarNoOcultos(args.formula_id);
            if (pendientes.length === 0) throw 'No hay pendientes por dispensar';

            // 2. Obtener cabecera
            const resultadoCabecera = await this.FeQuery.obtenerCabeceraFormula(args.formula_id);
            if (resultadoCabecera.length === 0) throw 'Error recuperando formula';

            const formula = resultadoCabecera[0];

            console.log(formula)

            // 3. Obtener diagnósticos
            const diagnosticos = await this.FeQuery.obtenerDiagnosticosDeFormula(args.formula_id);
            let respuestaSms = ''

            // 4. Validación y envío de SMS si aplica
            if (args.valida_sms) {
                const parametrosSms = {
                    formula_id: args.formula_id,
                    telefono: args.telefono,
                    cabecera: formula,
                    valida_domicilio: args.sw_domicilio
                };

                try {
                    respuestaSms = await this.__enviarNotificacionSms(parametrosSms);
                } catch (e) {
                    console.error("Error enviando SMS:", e);
                    respuestaSms = 'No se pudo enviar el SMS' + e;
                }
            }

            // 5. Generar PDF
            const parametrosPDF = {
                serverUrl: args.serverUrl,
                formula,
                pendientes,
                diagnosticos,
                fecha_impresion,
                archivoHtml: 'medicamentosPendientesPorDispensar.html',
                reporte: "Medicamentos_pendientes_por_dispensar_"
            };

            const pdf = await this.__generarPdf(parametrosPDF);

            return { pdf: pdf.payload.base64, sms: respuestaSms }

        } catch (err) {
            console.error("Error en imprimirMedicamentosDispensados: ", err);
            let mensaje = "Error al imprimir Medicamentos pendientes" + err
            throw { error: true, msg: mensaje, detalle: err };
        }
    }

    async imprimirMedicamentosDispensados(obj: any, transaccion = null) {
        try {
            const args = obj;
            const date = new Date();

            const fecha_impresion = date.getFullYear() + '-' +
                ("0" + (date.getMonth() + 1)).slice(-2) + '-' +
                ("0" + date.getDate()).slice(-2) +
                '  (' +
                ("0" + date.getHours()).slice(-2) + ':' +
                ("0" + date.getMinutes()).slice(-2) + ':' +
                ("0" + date.getSeconds()).slice(-2) + ')';

            const fecha_imp = date.getFullYear() + '-' +
                ("0" + (date.getMonth() + 1)).slice(-2) + '-' +
                ("0" + date.getDate()).slice(-2);

            // Obtener la cabecera
            const resultadoCabecera = await this.FeQuery.obtenerCabeceraFormula(args.formula_id);
            const formula = resultadoCabecera[0];

            // Formateo de campos monetarios
            const letras = this.FeQuery.Glb.numeroLetra(formula.valor_cuota_moderadora.toString());
            formula.valor_cuota_moderadora_letras = letras.charAt(0).toUpperCase() + letras.slice(1).toUpperCase();
            formula.valor_cuota_m = this.FeQuery.Glb.money(formula.valor_cuota_moderadora);
            formula.tiene_Copago = parseInt(formula.valor_cuota_m) > 0;

            console.log("tmp.formula ------------------------------------- ", formula);

            // Obtener medicamentos
            const dispensados = await this.FeQuery.listarMedicamentosEsmXLote(args.formula_id, args.imprimir_actual);

            // Obtener diagnósticos
            const diagnosticos = await this.FeQuery.obtenerDiagnosticosDeFormula(args.formula_id);

            // Preparar datos del PDF
            const parametrosPDF = {
                serverUrl: args.serverUrl,
                formula: formula,
                dispensados: dispensados,
                diagnosticos: diagnosticos,
                esDispensacionPendientes: false,
                fecha_impresion: fecha_impresion,
                fecha_imp: fecha_imp,
                archivoHtml: 'medicamentosDispensados.html',
                reporte: "Medicamentos_dispensados_"
            };

            // Generar PDF
            const pdf = await this.__generarPdf(parametrosPDF);

            return pdf.payload.base64

        } catch (err) {
            console.error("Error en imprimirMedicamentosDispensados: ", err);
            throw { error: true, msg: "Error al imprimir Medicamentos Dispensados", detalle: err };
        }
    }

    async __codificarFormulasExternaDispensados(productos: any[]) {
        return productos.map((producto) => ({
            formula_id: String(producto.formula_id),
            formula_id_duana: String(producto.formula_id_duana),
            tipo_formula: 'medicamento',
            tipo_id_paciente: String(producto.tipo_id_paciente),
            cedula: String(producto.cedula),
            nombre_paciente: String(producto.nombre_paciente),
            num_entrega: parseInt(producto.num_entrega),
            bodega: String(producto.bodega),
            finalizada: String(producto.finalizada) === 'true',
            nombre_farmancia: String(producto.nombre_farmancia),
            id_producto: String(producto.id_producto),
            cod_producto_despachado: String(producto.cod_producto_despachado),
            pendiente: String(producto.pendiente),
            fecha_dispensado: String(producto.fecha_dispensado),
            cantidad_total: parseInt(producto.cantidad_total),
            cantidad_pendiente: parseInt(producto.cantidad_pendiente),
            cantidad_despachada: parseInt(producto.cantidad_despachada),
            cantidad_total_despachada: parseInt(producto.cantidad_total_despachada),
            costo: parseFloat(producto.costo),
            valor_unitario: parseFloat(producto.valor_unitario),
            codigo_cum: String(producto.codigo_cum) === 'true',
            sw_domicilio: String(producto.sw_domicilio) === 'true',
            codigo_invima: String(producto.codigo_invima),
            porc_iva: String(producto.porc_iva),
            lote: String(producto.lote),
            fecha_vencimiento: String(producto.fecha_vencimiento),
            valor_cuota_moderadora: parseFloat(producto.valor_cuota_moderadora),
            mipres: String(producto.mipres),
            bodegas_doc_id: String(producto.bodegas_doc_id),
            numeracion: String(producto.numeracion),
            pdf_autorizacion: String(producto.pdf_autorizacion),
            plan_id: String(producto.plan_id),
            codigo_formulado: String(producto.codigo_formulado),
        }));
    }


    async buscarDispensacionesRealizadas(args, transaccion = null) {
        try {
            const obj = { ...args, moduloSincronizar: true };
            // 1) Buscar dispensaciones
            console.log("OBJ EN EL HELPER", obj)
            const formulasDispensadas = await this.FeQuery.formulaExternaDispensado(obj.formula_id, obj);

            if (!formulasDispensadas || formulasDispensadas.length === 0) {
                throw { msg: 'No se encontraron dispensaciones.' };
            }

            // 2) Codificar
            const formulasCodificadas = await this.__codificarFormulasExternaDispensados(formulasDispensadas);

            // 3) Ordenar
            const ofe = await this.ordernarFormulasExternas2(formulasCodificadas);

            // 4) Agregar PDF
            const formulasPdf = await this.__agregarPdf(ofe, obj.serverUrl);

            return { mensaje: 'resultado dispensaciones', data: formulasPdf };
        } catch (error: any) {
            const msg = 'msg' in error ? error.msg : 'Error al buscar las dispensaciones.';
            const status = 'status' in error ? error.status : 404;
            // Propaga un error con formato consistente
            throw { msg: msg, status, error };
        }
    }

    async eliminarFormulaExternaTmp(obj, transaccion = null) {
        try {

            await this.FeQuery.eliminarDispensacionMedicamentosTmp(obj, transaccion)
            await this.FeQuery.eliminarFormulaExternaMedicamentosTmp(obj, transaccion)
            await this.FeQuery.eliminarFormulaExternaDiagnosticosTmp(obj, transaccion)
            await this.FeQuery.eliminarFormulaExterna(obj, transaccion)
            return { msg: 'Fórmula temporal eliminada correctamente.' };
        } catch (error: any) {
            const msg = 'msg' in error ? error.msg : 'Error al eliminar la formula temporal.';
            const status = 'status' in error ? error.status : 404;
            throw { msg: msg, status, error };
        }
    }

    async wsSincronizarFormulasExternaDispensadasAsync(obj, transaccion = null) {
        try {
            var url = UrlsExternas.FORMULACION_EXTERNA.URL_COSMITET
            var ws_dispensation = {
                login: 'duana_dispensacion',
                password: 'duana_dispensacion',
                trace: 1
            };

            var datos = {
                param: JSON.stringify(obj)
            };

            let respuestaWS: any = await this.soap.SOAPCall(url, `dispensacionFormulasExternas`, datos, ws_dispensation);

            let resul = respuestaWS;

            const formulas_id_error = [];
            if (resul && 'errores' in resul && Array.isArray(resul.errores)) {
                for (const registro of resul.errores) {
                    if (registro?.type !== 'success') {
                        formulas_id_error.push(registro.formula_id);
                    }
                }
            }

            await this.FeQuery.actualizar_logs_sincronizacion_formula_externa(
                JSON.stringify(obj),
                JSON.stringify(resul)
            );

            for (const f of obj) {
                await this.FeQuery.actualizarSwSincronizacionDispensacion(
                    {
                        formula_id: f.formula_id_duana, // igual que el legacy
                        sw_sincronizacion_dispensacion: '1',
                    },
                    transaccion
                );
            }

            return resul

        } catch (err) {
            await this.FeQuery.actualizar_logs_sincronizacion_formula_externa(
                JSON.stringify(obj),
                typeof err === 'string' ? err : JSON.stringify(err)
            );
            throw err;
        }
    }

    async sincronizarDispensacionAnterior(obj, transaccion = null) {
        try {
            var formula = obj
            //console.log("formula >>>>> ", JSON.stringify([formula]));
            const result = await this.wsSincronizarFormulasExternaDispensadasAsync([formula], transaccion);

            return { mensaje: `Formula ${formula.formula_id} sincronizada correctamente`, result };
        } catch (error: any) {
            const msg = 'msg' in error ? error.msg : 'error al sincronizar la dispensacion';
            const status = 'status' in error ? error.status : 404;
            throw { msg: msg, status, error };
        }
    }


    async insertarPaciente(obj, transaccion = null) {
        transaccion = await this.Glb.crearTrx(transaccion);
        try {
            let objConsulta = {
                tipo_id_paciente: obj.tipoId,
                documento: obj.numeroDocumento,
                tipo_plan: obj.planAtencion
            }
            let existePacienteEnPlan = await this.FeQuery.obtenerPaciente(objConsulta, transaccion)
            if (existePacienteEnPlan.length > 0) {
                await this.FeQuery.actualizarPacienteEnPlan(obj, transaccion)
            } else {
                await this.FeQuery.insertarPacienteEnPlan(obj, transaccion)
            }

            let existePacienteEnLocal = await this.FeQuery.obtenerPacienteEnLocal(objConsulta, transaccion)
            if (existePacienteEnLocal.length > 0) {
                await this.FeQuery.actualizarPacienteLocal(obj, transaccion)
            } else {
                await this.FeQuery.insertarPacienteLocal(obj, transaccion)
            }

            transaccion.commit();
            return { msg: 'Paciente insertado correctamente.' };
        } catch (error: any) {
            transaccion.rollback();
            const msg = 'msg' in error ? error.msg : 'Error al insertar el paciente.';
            const status = 'status' in error ? error.status : 404;
            throw { msg: msg, status, error };
        }
    }

    async actualizarPaciente(obj, transaccion = null) {
        transaccion = await this.Glb.crearTrx(transaccion);
        try {
            if (obj.planAtencion != obj.planAtencionInicial || obj.tipoId != obj.tipoIdInicial) {
                let objConsulta = {
                    tipo_id_paciente: obj.tipoId,
                    documento: obj.numeroDocumento,
                    tipo_plan: obj.planAtencion
                }
                console.log('OBJ QUE SE ENVIA A LA CONSULTA', objConsulta)
                let existePacienteEnPlan = await this.FeQuery.obtenerPaciente(objConsulta, transaccion)
                if (existePacienteEnPlan.length > 0) {
                    await this.FeQuery.actualizarPacienteEnPlan(obj, transaccion)
                } else {
                    await this.FeQuery.insertarPacienteEnPlan(obj, transaccion)
                }

                let existePacienteEnLocal = await this.FeQuery.obtenerPacienteEnLocal(objConsulta, transaccion)
                if (existePacienteEnLocal.length > 0) {
                    await this.FeQuery.actualizarPacienteLocal(obj, transaccion)
                } else {
                    await this.FeQuery.insertarPacienteLocal(obj, transaccion)
                }

            } else {
                await this.FeQuery.actualizarPacienteEnPlan(obj, transaccion)
                await this.FeQuery.actualizarPacienteLocal(obj, transaccion)
            }

            transaccion.commit();
            return { msg: 'Paciente actualizado correctamente.' };
        } catch (error: any) {
            transaccion.rollback();
            const msg = 'msg' in error ? error.msg : 'Error al insertar el paciente.';
            const status = 'status' in error ? error.status : 404;
            throw { msg: msg, status, error };
        }
    }

    async crearProfesional(obj, transaccion = null) {
        transaccion = await this.Glb.crearTrx(transaccion)
        try {

            const existeTerc = await this.FeQuery.existeTerceroPorDocumento(obj, transaccion);
            const yaExisteTerc = existeTerc?.length > 0;

            if (!yaExisteTerc) {
                await this.FeQuery.insertarTercero(obj, transaccion);
            }

            const existeProf = await this.FeQuery.existeProfesionalPorDocumento(obj, transaccion);
            const yaExisteProf = existeProf?.length > 0;

            if (yaExisteProf) {
                throw { msg: 'Ya existe un profesional con ese tipo y número de documento.' };
            }

            await this.FeQuery.insertarProfesional(obj, transaccion);

            if (obj.tipoProfesional == '1') {
                const existeEsp = await this.FeQuery.existeProfesionalEspecialidad(obj, transaccion);
                const yaExisteEsp = existeEsp?.length > 0;

                if (yaExisteEsp) {
                    throw { msg: 'Ya existe una especialidad para este profesional.' };
                }

                await this.FeQuery.insertarEspecialidadProfesional(obj, transaccion)
            }

            const existePE = await this.FeQuery.existeProfesionalEmpresa(obj, transaccion);
            const yaExistePE = existePE?.length > 0;

            if (!yaExistePE) {
                await this.FeQuery.insertarProfesionalEmpresa(obj, transaccion);
            }



            transaccion.commit();
            return { msg: 'Profesional insertado correctamente.' };

        } catch (error: any) {
            transaccion.rollback();
            const msg = 'msg' in error ? error.msg : 'Error al insertar el profesional.';
            const status = 'status' in error ? error.status : 404;
            throw { msg: msg, status, error };
        }
    }

    async uploadFile(obj: any) {
        let array: any[] = [];

        const MAP_PREFIJO: any = {
            boucher: 'BOUCHER',
            derechos: 'DERECHOS',
            formula: 'FORMULA',
            otro: 'OTROS',
        };

        const MAP_TIPO_INFORME: any = {
            boucher: 19,
            derechos: 20,
            formula: 21,
            otro: 22,
        };

        const safeDoc = (doc: any) =>
            String(doc).trim().replace(/\s+/g, '').replace(/[^a-zA-Z0-9_-]/g, '');

        obj.items.forEach((it: any) => {
            const campo = it.campo;
            const file = it.file;

            const prefijo = MAP_PREFIJO[campo];
            const tipoInforme = MAP_TIPO_INFORME[campo];

            const ext = (path.extname(file.originalname) || '.pdf').toLowerCase();
            const nombreFinal = `${prefijo}_${safeDoc(obj.pacienteId)}_${obj.numeroFormula}${ext}`;

            const rutaVieja = path.join(cnst.rutaUploadDocumentosRepositorio, file.originalname);
            const rutaNueva = path.join(cnst.rutaUploadDocumentosRepositorio, nombreFinal);

            array.push({
                campo,
                tipoInforme,
                file,
                nombreFinal,
                rutaVieja,
                rutaNueva,
                renombrado: false,
            });
        });

        const trx = await this.Glb.crearTrx();

        try {
            for (const item of array) {
                const origen =
                    fs.existsSync(item.rutaVieja)
                        ? item.rutaVieja
                        : (item.file?.path && fs.existsSync(item.file.path) ? item.file.path : null);

                if (!origen) throw { msg: `No se encontró el archivo para renombrar (${item.campo})` };

                fs.renameSync(origen, item.rutaNueva);
                item.rutaViejaReal = origen;
                item.renombrado = true;
            }

            const payloadsDB = array.map((item) => ({
                nombreArchivo: item.nombreFinal,
                sizeArchivoBytes: item.file.size,
                formatoArchivo: item.file.mimetype || 'application/pdf',
                empresaId: obj.empresaId,
                centroUtilidadId: obj.centroUtilidadId,
                bodegaId: obj.bodegaId,
                tipoPacienteId: obj.tipoIdPaciente,
                pacienteId: obj.pacienteId,
                numeroFormula: obj.numeroFormula,
                fechaEntrega: obj.fechaEntrega || null,
                observacion: obj.observacion || null,
                usuarioId: obj.usuarioId,
                tipoInforme: item.tipoInforme,
            }));

            let resultAll: any[] = [];
            for (const p of payloadsDB) {
                const r = await this.FeQuery.subirDocumentosRepositorio(p, trx);
                resultAll.push(r);
            }

            await trx.commit();

            return {
                archivos: payloadsDB.map((p) => ({
                    nombre_archivo: p.nombreArchivo,
                    tipo_informe: p.tipoInforme,
                    size: p.sizeArchivoBytes,
                    formato: p.formatoArchivo,
                })),
                db: resultAll,
            };
        } catch (err) {
            try {
                await trx.rollback();
            } catch (e) { }

            for (const item of array) {
                if (!item.renombrado) continue;

                const destinoRollback = item.rutaViejaReal || item.rutaVieja;

                try {
                    if (fs.existsSync(item.rutaNueva)) {
                        if (fs.existsSync(destinoRollback)) {
                            fs.unlinkSync(item.rutaNueva);
                        } else {
                            fs.renameSync(item.rutaNueva, destinoRollback);
                        }
                    }
                } catch (e) { }
            }

            throw err;
        }
    }

}

export default formulacionExternaHelper;
