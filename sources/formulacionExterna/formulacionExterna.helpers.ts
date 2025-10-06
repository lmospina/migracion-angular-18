import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import FeQuery from './formulacionExterna.query';
import dispensacionHCQuery from '../dispensacionHC/dispensacionHC.query';
import { subDays, format, isWeekend, differenceInDays } from 'date-fns';
import { th } from 'date-fns/locale';

class formulacionExternaHelper {

    FeQuery: FeQuery
    Glb: Global;
    hcQuery: dispensacionHCQuery;


    constructor() {
        this.FeQuery = new FeQuery();
        this.Glb = new Global();
        this.hcQuery = new dispensacionHCQuery();

    }

    async __generarPdf(datos) {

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
            footer: {
                contents: {
                    default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>PRB</p>`
                }
            },
            format: 'Letter',
            datos: datos
        };

        console.log(datos.formula.formula_papel)

        const obj = {
            name: info.name,
            html: info.htmlUrl,
            data: { info },
            helpers: info.helpers,
            makeHtml: info.makeHtml
        };

        const response = await this.Glb.generatePdf(obj);
        return response;
    }

    async __agregarPdf(formulas) {
        for (let index = 0; index < formulas.length; index++) {
            const formula = formulas[index];

            const args = {
                formula_id: formula.formula_id_duana,
                imprimir_actual: false,
                sincronizarFormula: true,
                bodegas_doc_id: formula.bodegas_doc_id,
                numeracion: formula.numeracion,
            };

            const parametros = {
                args,
                url:
                    Number(formula.num_entrega) > 1
                        ? "/api/FormulacionExterna/imprimirPendientesDispensados"
                        : "/api/FormulacionExterna/imprimirTodoDispensado",
                usuario_id: 1350, // conserva el hardcode del legacy
                protocol: G.settings.server_type,
                host: `${G.ip.address()}:${G.settings.server_port}`,
            };

            // Llamada al método correspondiente (asumiendo que ya devuelve Promise)
            const pdf =
                Number(formula.num_entrega) > 1
                    ? await this.__imprimirPendientesDispensados(parametros)
                    : await this.__imprimirTodoDispensado(parametros);

            const nombre_pdf = String(pdf.nombre_pdf).replace(/\.[^/.]+$/, ".pdf");

            const pdf_dispensacion = G.base64.base64Encode(
                `${G.dirname}/public/reports/${nombre_pdf}`
            );

            const pdf_autorizacion = formulas[index].pdf_autorizacion;

            const unionBase64 =
                pdf_autorizacion != null && String(pdf_autorizacion) !== "null"
                    ? await G.mergeBase64PDFs(pdf_dispensacion, pdf_autorizacion)
                    : { result: pdf_dispensacion };

            formulas[index].pdf_dispensacion = unionBase64.result;
        }

        return formulas;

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

        console.log("json_final >>> ", json_final[0]);
        return json_final;
    }

    async __imprimirPendientesDispensados(obj){

    }

    async __imprimirTodoDispensado(obj){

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
        console.log("esFormulaFarmaciaApoyo >> ", esFormulaFarmaciaApoyo);
        console.log("esFormulaFarmaciaApoyo.length >>>>> ", esFormulaFarmaciaApoyo.length);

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

        console.log("obj >>> ", obj);

        var formula = await this.FeQuery.buscarFormulas(obj);

        console.log("formula >>> ", formula);


        return formula;
    }


    async obtenerLotesDeProducto(obj) {
        console.log("obtenerLotesDeProducto - estamos aqui!!!!!!!");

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

        console.log("parametrosUltimoRegistroDispensacion >>>>>>>>> ", parametrosUltimoRegistroDispensacion);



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

        console.log("fechaActual >>> ", fechaActual);
        console.log("fechaUltimaEntregaProducto >>> ", fechaUltimaEntregaProducto);
        console.log("diferenciaDeDias >>> ", diferenciaDeDias);

        console.log("\n\n\n\n\n\n\n\n\nvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv\n");

        console.log("diferenciaDeDias >>>> ", diferenciaDeDias);
        console.log(" obj.existenciasBodegas.autorizado >>>> ", obj.sw_autorizado);
        console.log("\nvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv\n\n\n\n\n\n\n\n\n");


        // if(diferenciaDeDias < 23 && (obj.sw_autorizado != '1' && obj.sw_autorizado != "")){
        if ((diferenciaDeDias < 23 && obj.sw_autorizado != '1' && obj.sw_autorizado != "")) {
            console.log("funcionooo !!!!!!!!!!!");
            // throw {msg: 'El usuario no posee privilegios para autorizar la dispensacion.'};
            return { status: 204, resultado: ultimoRegistroDispensacion };
        } else {
            console.log("raios !!!!!!!!!!!!!!!!!!!!!!!");


        }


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

    async insertarDispensacionMedicamentoTmp(obj) {
        let trx = await this.FeQuery.knex.transaction();
        try {
            console.log("obj en insertarDispensacionMedicamentoTmp >>>>>>>> ", obj);
            var formula_id = ('formula_id_tmp' in obj && !(obj.formula_id_tmp == '' || obj.formula_id_tmp == 'undefined' || obj.formula_id_tmp == null || obj.formula_id_tmp == 'null')) ? obj.formula_id_tmp : obj.formula_id;

            var lotesProducto = await this.FeQuery.verificarLoteEstaInsertado({
                numero_formula: formula_id,
                codigo_producto: obj.codigo_producto,
                fecha_vencimiento: obj.fecha_vencimiento,
                lote: obj.lote,
            });
            console.log("lotesProducto >>> ", lotesProducto);
            if (lotesProducto.length > 0) { throw { msg: 'El lote ya se encuentra registrado en temporal' }; }

            obj['sw_entregado_off'] = 0;
            obj['codigo_formulado'] = obj.codigo_producto;
            var medicamentoDispensado = await this.__insertarDispensacionMedicamentoTmp(obj, trx);
            console.log("medicamentoDispensado >>>> ", medicamentoDispensado);

            trx.commit();
            return medicamentoDispensado;
        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
            // return error;
        }
    }


    async __insertarDispensacionMedicamentoTmp(obj, transaccion = null) {
        console.log("__insertarDispensacionMedicamentoTmp ********************** ", obj);

        // transaccion = (transaccion == null)?await this.FeQuery.knex.transaction():transaccion;

        var cantidadProductoTemporal = await this.FeQuery.cantidadProductoTemporal(obj, transaccion);
        console.log("cantidadProductoTemporal >>>>> ", cantidadProductoTemporal, " - typeof ", typeof cantidadProductoTemporal[0].total);
        console.log("obj.cantidad_solicitada 1 >>> ", obj.cantidad_solicitada);


        obj.cantidad_despachada = parseInt(obj.cantidad_despachada);
        cantidadProductoTemporal = parseInt(cantidadProductoTemporal[0].total);
        obj.cantidad_solicitada = parseInt(obj.cantidad_solicitada);
        console.log("\n\n\n\n\n\n------------------------------------------------------");

        console.log("obj.cantidad_despachada + cantidadProductoTemporal >>> ", obj.cantidad_despachada + cantidadProductoTemporal);
        console.log("obj.cantidad_solicitada >>> ", obj.cantidad_solicitada);
        console.log("obj.cantidad_solicitada 2 >>> ", obj.cantidad_solicitada);

        console.log("------------------------------------------------------\n\n\n\n\n\n");


        if (obj.cantidad_despachada + cantidadProductoTemporal > obj.cantidad_solicitada) {
            throw { msg: 'La cantidad dispensada supera la cantidada solicitada.' };
        }
        obj.sw_entregado_off = 0
        var esm_dispen_tmp_id = await this.FeQuery.insertarDispensacionMedicamentoTmp(obj, transaccion);
        return esm_dispen_tmp_id;
    }

    async cambiarCodigoPendiente(obj) {
        let trx = await this.FeQuery.knex.transaction();

        try {
            var updatePendientePorDispensar = await this.FeQuery.cambiarCodigoPendientePorDispensar(obj, trx);
            var medicamentoCambiado = await this.FeQuery.cambiarCodigoFormulaExternaMedicamentos(obj, trx);

            trx.commit();
            return medicamentoCambiado;
        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

    async generarEntrega(obj) {
        const trx = await this.FeQuery.knex.transaction();
        let result;

        try {
            result = await this.__generarEntrega(obj, trx);
            let intermedio;

            if (result.generoPendientes && obj.sw_domicilio) {
                obj.tieneDomicilios = false;
                obj.domicilio = false;
                intermedio = await this.FeQuery.handleDomicilios({ ...obj, ...result });
            } else if (obj.sw_domicilio === false) {
                intermedio = await this.FeQuery.insertarDatosResidenciaDispensacionFarmacia({ ...obj, ...result });
            } else {
                intermedio = { error: false };
            }

            console.log("INTERMEDIO EN GENERAR ENTREGA", intermedio)

            if (intermedio.error !== true && obj.sw_domicilio && ('payload' in intermedio)) {
                await this.tramitesDispensacion({
                    temporales: result.productos,
                    formula_id: result.formula_id,
                    id: intermedio.payload[0]
                });
            }

            if (intermedio.error !== true) {
                await this.FeQuery.actualizarDireccionPaciente(obj);
            }

            if (intermedio.error !== true) {
                await this.FeQuery.actualizarSwSincronizacionDispensacion({
                    formula_id: result.formula_id,
                    sw_sincronizacion_dispensacion: '0'
                });
            }

            await trx.commit();

            result.errorDomicilio = intermedio.error;
            return { mensaje: 'Entrega generada', data: result };

        } catch (error) {
            await trx.rollback();
            console.error('Error generando entrega:', error);
            throw { mensaje: 'Error generando entrega', error };
        }
    }


    async __generarEntrega(obj, transaccion = null) {

        let tmp: any = {}
        let productos = null
        transaccion = (transaccion != null) ? transaccion : await this.FeQuery.knex.transaction();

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

        let respuestaGuardarBodegasDocumentosDetalle = await this.__guardarBodegasDocumentosDetalle({ ...obj, productos: tmp.productos }, transaccion)
        if (!respuestaGuardarBodegasDocumentosDetalle) throw { msj: 'Error al guardar detalle de documentos bodegas' }

        let medicamentosPendientes = await this.FeQuery.listarMedicamentosPendientesSinDispensar(obj, transaccion)
        if (medicamentosPendientes.length > 0) {
            tmp.generoPendientes = true;
        }
        productos = Object.values(medicamentosPendientes);

        await this.__insertarMedicamentosPendientes(obj, productos, transaccion)
        await this.FeQuery.eliminarDispensacionMedicamentosTmp(obj, transaccion)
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

        let existeTramite = await this.FeQuery.validarTramiteDispensacion(obj)

        if (existeTramite.length > 0) { //REVISAR QUE DEVUELVE EXISTE TRAMITE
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
                    console.log("err =>>>>>>>>>>> ", err);
                    throw err;
                }
            }
        }
    }

    async generarEntregaPendientes(obj) {
        let trx = await this.FeQuery.knex.transaction();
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
            console.log("validacionDomicilios >>>>> ", validacionDomicilios);


            obj.tieneDomicilios = parseInt(validacionDomicilios[0].domicilios) > 0;
            obj.generoPendientes = parseInt(validacionDomicilios[0].pendientes) > 0;

            console.log("obj para ver validacionDomicilios >>>>> ", obj);
            //var handleDomicilios = (obj.sw_domicilio || obj.tieneDomicilios) ? await this.FeQuery.handleDomicilios(obj, trx) : null;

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
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

    async __generarDispensacionFormulaPendientes(obj, transaccion = null) {

        console.log("obj en __generarDispensacionFormulaPendientes >>> ", obj);

        var tmp = {
            productos: null,
            generoPendientes: false,
            pendientesPorDispensar: null
        };
        console.log("sera que transaccion es null?? ", transaccion == null);

        transaccion = (transaccion != null) ? transaccion : await this.FeQuery.knex.transaction();

        tmp.productos = await this.FeQuery.obtenerDispensacionMedicamentosTmp({ numero_formula: obj.formula_id }, transaccion);
        console.log("\n\n\ntmp['esUsuarioFarmaciaApoyo'] >>> ", obj.esUsuarioFarmaciaApoyo);

        var DocumentoEntradaFarmaciaApoyo = (obj.esUsuarioFarmaciaApoyo == true) ? await this.__generarDocumentoEntradaFarmaciaApoyo({ ...obj, productos: tmp.productos }, transaccion) : null;

        await this.FeQuery.insertarBodegasDocumentos(obj, transaccion);

        var bodegasDocumentosDetalle = await this.__guardarBodegasDocumentosDetalle({ ...obj, productos: tmp.productos }, transaccion);
        console.log("bodegasDocumentosDetalle >>>>>>> ", bodegasDocumentosDetalle);
        if (bodegasDocumentosDetalle == false) { throw { msg: 'No hay suficientes existencias de un producto, verifique la existencia e intente de nuevo.' }; }

        await this.FeQuery.asignarDocumentoBodegaYNumeracionAPendientes(obj, transaccion);
        await this.FeQuery.insertaFormulacionDespachoMedicamentosPendientes(obj, transaccion);
        var listarMedicamentosPendientesSinDispensarPendientes = await this.FeQuery.listarMedicamentosPendientesSinDispensarPendientes(obj, transaccion);


        tmp.pendientesPorDispensar = listarMedicamentosPendientesSinDispensarPendientes;
        if (tmp.pendientesPorDispensar.length > 0) {
            tmp.generoPendientes = true;
        }

        await this.__insertarMedicamentosPendientesPendientes(obj, tmp.pendientesPorDispensar, transaccion);
        await this.FeQuery.eliminarDispensacionMedicamentosTmp(obj, transaccion);

        return { generoPendientes: tmp.generoPendientes, productos: tmp.pendientesPorDispensar };
    }

    async __generarDocumentoEntradaFarmaciaApoyo(obj, transaccion = null) {
        transaccion = (transaccion != null) ? transaccion : await this.FeQuery.knex.transaction();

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

        console.log(" id_tercero >>>>>>>> ", id_tercero);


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

        console.log("obj en __insertarMovimientoBodegaDetalle >>>>>>>>>>> ", obj);

        var numeroDocumento = obj.numeroDocumento;
        var temporales = obj.temporales;
        var sql = ``;
        var rowCount = 0;

        for (const producto of temporales) {
            sql = await this.FeQuery.insertarMovimientoBodegaDetalle(numeroDocumento, producto, false, sql, transaccion);
            rowCount++;
        }

        var resultadoDetalle = await this.FeQuery.insertarMovimientoBodegaDetalle(numeroDocumento, null, true, sql, transaccion);
        console.log("pues al parcer funciono !!!! ", rowCount);
        return { rowcout: rowCount, result: resultadoDetalle };


    }

    async __guardarBodegasDocumentosDetalle(obj, transaccion = null) {

        console.log("obj en __guardarBodegasDocumentosDetalle >>> ", obj);

        transaccion = (transaccion != null) ? transaccion : await this.FeQuery.knex.transaction();
        var continuar = true;
        var sql = ``;
        var productos = obj.productos;

        for (const producto of productos) {
            console.log("producto antes >>>>>>>>>>>>>> ", producto);
            producto['plan'] = obj.plan;
            producto['bodegasDocId'] = obj.bodegasDocId;
            producto['numeracion'] = obj.numeracion;
            console.log("producto DESPUES!!! >>>>>>>>>>>>>> ", producto);

            sql = await this.FeQuery.actualizarExistenciasBodegasLotesFv(producto, sql, false, transaccion);
            sql = await this.FeQuery.actualizarExistenciasBodegas(producto, sql, false, transaccion);
            sql = await this.FeQuery.insertarBodegasDocumentosDetalle(producto, sql, false, transaccion);
        }
        console.log("SQL DE __guardarBodegasDocumentosDetalle", sql)

        var resultado = await this.FeQuery.actualizarExistenciasBodegasLotesFv(obj, sql, true, transaccion);

        console.log("resultado >>>>>>>>>> ", resultado);

        for (const item of resultado) {
            if (item.command == 'UPDATE' && item.rowCount == 0) {
                continuar = false;
            }
        }

        return continuar;

    }

    async __insertarMedicamentosPendientesPendientes(obj, productosPendientes, transaccion = null) {
        transaccion = (transaccion != null) ? transaccion : await this.FeQuery.knex.transaction();
        var sql = ``;

        console.log("obj de __insertarMedicamentosPendientesPendientes >>>>>>> ", obj);
        console.log("productosPendientes de __insertarMedicamentosPendientesPendientes >>>>>>> ", productosPendientes);

        for (const productoPendiente of productosPendientes) {
            console.log("productoPendiente >>>> ", productoPendiente);
            productoPendiente['formula_id'] = obj.formula_id;
            productoPendiente['cantidad'] = productoPendiente.total;
            productoPendiente['usuario_id'] = obj.usuarioId;
            productoPendiente['sw_domicilio'] = obj.sw_domicilio;

            sql = await this.FeQuery.actualizarEstadoPendienteAEntregado(productoPendiente, sql, false, transaccion);
            if (productoPendiente.total > 0) {
                sql = await this.FeQuery.insertarPendientesPorDispensar(productoPendiente, sql, false, transaccion);
            }
        }
        return await this.FeQuery.actualizarEstadoPendienteAEntregado({}, sql, true, transaccion);
    }

    async __insertarMedicamentosPendientes(obj, productosPendientes, transaccion) {
        transaccion = (transaccion != null) ? transaccion : await this.FeQuery.knex.transaction();
        var sql = ``;

        console.log("obj de __insertarMedicamentosPendientes >>>>>>> ", obj);
        console.log("productosPendientes de __insertarMedicamentosPendientes >>>>>>> ", productosPendientes);

        for (const productoPendiente of productosPendientes) {
            console.log("productoPendiente >>>> ", productoPendiente);
            productoPendiente['formula_id'] = obj.formula_id;
            productoPendiente['cantidad'] = productoPendiente.total;
            productoPendiente['usuario_id'] = obj.usuarioId;
            productoPendiente['sw_domicilio'] = obj.sw_domicilio;

            sql = await this.FeQuery.insertarPendientesPorDispensar(productoPendiente, sql, false, transaccion);
        }

        sql = await this.FeQuery.insertarPendientesPorDispensar({}, sql, true, transaccion);

    }

    async asignarPendientesFarmaciaApoyo(obj) {
        let trx = await this.FeQuery.knex.transaction();
        console.log("obj en asignarPendientesFarmaciaApoyo >>>>>>>>> ", obj);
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
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

    async obtenerAfiliado(obj) {
        console.log("obj de obtenerAfiliado helper >>>", obj);

        //PREGUNTA SI ES USUARIO COTINGENCIA

        //PREGUNTA SI EL PACIENTE ES EXTERNO

        // ESTADO 1 -> SE BUSCA EN eps_afiliados
        //ESTADO 0 -> SE BUSCA EN LOS PLANES

        let trx = await this.FeQuery.knex.transaction();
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
                trx.commit();
                //afiliado[0]['contingencia'] = contingencia[0].contingencia;
                return afiliado;

            } else {//Si es de planes externos
                afiliado = await this.FeQuery.obtenerAfiliadosExternos(obj, trx);
                if (afiliado.length == 0) { throw { msg: `No existe un paciente con identificación ${obj.tipo_busqueda} - ${obj.identificacion} en ${obj.descripcion}` } };
                trx.commit();
                // afiliado[0]['contingencia'] =contingencia[0].contingencia;
                return afiliado;
            }

        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }

    }

    async consultaExisteFormula(obj) {
        let trx = await this.FeQuery.knex.transaction();
        try {
            let existe = await this.FeQuery.consultaExisteFormula(obj, trx); // Obtener el resultado booleano
            trx.commit();
            return existe;
        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

    async consultaExisteFormulaTmp(obj) {
        let trx = await this.FeQuery.knex.transaction();
        try {
            let existe = await this.FeQuery.consultaExisteFormulaTmp(obj, trx); // Obtener el resultado booleano
            trx.commit();
            return existe;
        } catch (error) {
            trx.rollback();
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
            console.log("bodega_id >>>>> ", bodega_id);
            console.log("valores >>>>> ", valores);

            return empresa_id === 'FD' && valores.includes(bodega_id);
        } catch (error) {
            console.log("Error en obtenerFarmanciasSystemModulo: ", error);
            throw error;
        }
    }

    // async insertarFormulaTmp(obj){
    //     // obtener usuario contingencia
    //     // obtener farmacias system modulo
    //     // obtener formula de hc
    //     // existe formula en la tabla de temporales
    //     // buscar el plan para actualizar el rango que selecciona
    // }

    async insertarDiagnosticoTmp(obj: any, transaccion = null) {
        let trx = await this.FeQuery.knex.transaction();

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
        const trx = transaccion || await this.FeQuery.knex.transaction();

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
        let trx = await this.FeQuery.knex.transaction();

        try {
            var diagnosticoEliminado = await this.FeQuery.eliminarDiagnosticoTmp(obj, trx);
            trx.commit();
            return diagnosticoEliminado;
        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }



    async actualizarFormulaTmp(obj, transaccion = null) {
        let permisoContigencia: boolean | null = null;
        let tieneFormulaHC: boolean | null = null;
        transaccion = transaccion ? transaccion : await this.FeQuery.knex.transaction();

        try {
            let usuarioContingencia = await this.FeQuery.obtenerUsuarioContigencia(obj);
            permisoContigencia = usuarioContingencia[0]?.contingencia || false;

            let formulaHc = await this.FeQuery.obtenerFormulaHC(obj.formula_papel, obj.tipo_id_paciente, obj.paciente_id, transaccion);

            if (Array.isArray(formulaHc) && formulaHc.length > 0) {
                tieneFormulaHC = true;
            }

            if (obj.contingencia == true && permisoContigencia == false) {
                throw { msg: 'Este usuario no está autorizado para gestionar fórmulas externas con contingencia.' };
            } else if (obj.contingencia == false && formulaHc == false) {
                throw { msg: 'Este formula no existe en dispensacion HC o el paciente no cuenta con esta formula, por favor verifique el numero de la formula.' };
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

        // try {
        //     var diagnosticoInsertado = await this.FeQuery.actualizarFormulaTmp(obj, trx);

        //     trx.commit();
        //     return diagnosticoInsertado;
        // } catch (error) {
        //     trx.rollback();
        //     console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
        //     throw error;
        // }
    }

    async insertarFormulaTmp(obj: any, transaccion = null) {
        transaccion = transaccion ? transaccion : await this.FeQuery.knex.transaction(); // Iniciar transacción si no se recibe una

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
            let existeFormulaTmp = await this.FeQuery.consultaExisteFormula(obj, transaccion);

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
                    empresa_id: obj.empresa_id,
                    fecha_formula: obj.fecha_formula,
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
            throw { error: true, msg: "Error al insertar fórmula TMP", detalle: error };
        }
    }

    // async imprimirMedicamentosPendientesDispensados(obj: any, transaccion = null){
    // }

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

            // Transformaciones monetarias y de letras
            const letras = this.FeQuery.Glb.numeroLetra(formula.valor_cuota_moderadora.toString());
            formula.valor_cuota_moderadora_letras = letras.charAt(0).toUpperCase() + letras.slice(1).toUpperCase();
            formula.valor_cuota_m = this.FeQuery.Glb.money(formula.valor_cuota_moderadora);
            formula.tiene_Copago = parseInt(formula.valor_cuota_m) > 0;

            console.log("tmp.formula (cabecera) ------------------------ ", formula);

            // Obtener medicamentos pendientes dispensados
            const pendientesDispensados = await this.FeQuery.obtenerPendientesEnt(args.formula_id);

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

            return {
                nombre_pdf: pdf.payload,
                resultados: pendientesDispensados
            };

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
            const args = obj.body.data;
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

            // 3. Obtener diagnósticos
            const diagnosticos = await this.FeQuery.obtenerDiagnosticosDeFormula(args.formula_id);

            // 4. Validación y envío de SMS si aplica
            // if (args.valida_sms) {
            //     const parametrosSms = {
            //         formula_id: args.formula_id,
            //         telefono: args.telefono,
            //         cabecera: formula,
            //         valida_domicilio: args.sw_domicilio
            //     };

            //     console.log("args.valida_sms -------------------------- ", args);

            //     await new Promise((resolve, reject) => {
            //         __enviarNotificacionSms(this, parametrosSms, (err, response) => {
            //             if (err) {
            //                 console.error("Error al enviar SMS:", err);
            //                 return reject(err);
            //             }
            //             resolve(response);
            //         });
            //     });
            // }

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

            return pdf.payload

        } catch (err) {
            console.error("Error en imprimirMedicamentosDispensados: ", err);
            throw { error: true, msg: "Error al imprimir Medicamentos Dispensados", detalle: err };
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

            return pdf.payload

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
            const formulasDispensadas = await this.FeQuery.formulaExternaDispensado(obj.formula_id, obj);

            if (!formulasDispensadas || formulasDispensadas.length === 0) {
                throw { msj: 'No se encontraron dispensaciones.' };
            }

            // 2) Codificar
            const formulasCodificadas = await this.__codificarFormulasExternaDispensados(formulasDispensadas);

            // 3) Ordenar
            const ofe = await this.ordernarFormulasExternas2(formulasCodificadas);

            // 4) Agregar PDF
            // const formulasPdf = await this.__agregarPdf(ofe);
            const formulasPdf = ""

            return { mensaje: 'resultado dispensaciones', data: formulasPdf };
        } catch (error: any) {
            const msj = 'msj' in error ? error.msj : 'error al sincronizar la dispensacion';
            const status = 'status' in error ? error.status : 404;
            // Propaga un error con formato consistente
            throw { mensaje: msj, status, error };
        }
    }

    // async __obtenerAfiliadosExternos(obj, transaccion = null) {
    // var sql = ``;
    // var rowCount = 0;
    // var plan_final = false;

    // for (const plan of planes ) {
    //     rowCount++;
    //     console.log("rowCount >>>> ", rowCount);
    //     console.log("planes.length >>>> ", planes.length);

    //     plan_final= (rowCount==planes.length)?true:plan_final;
    //     console.log("plan_final >>>>> ", plan_final);

    //     sql = await this.FeQuery.obtenerAfiliadosExternos(plan, obj, transaccion);
    // }

    // var afiliadosExternos = await this.FeQuery.obtenerAfiliadosExternos(obj, transaccion);

    // return afiliadosExternos;

    // }

    // async updateAutorizacionPorMedicamento(obj)
    // {
    //     let trx = await this.FeQuery.knex.transaction();
    //     var esm_dispen_tmp_id = await this.FeQuery.updateAutorizacionPorMedicamento(obj, trx);

    //     trx.rollback();
    //     return esm_dispen_tmp_id;
    // }


}

export default formulacionExternaHelper;
