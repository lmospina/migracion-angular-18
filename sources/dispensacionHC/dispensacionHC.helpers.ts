// const { subDays, format } = require('date-fns');
import { subDays, format, isWeekend } from 'date-fns';
import Holidays from "date-holidays";
import dispensacionHCQuery from './dispensacionHC.query';
import AuthenticationHelper from '../authentication/authentication.helpers';
import planillasDespachoQuery from '../planillasDespacho/planillasDespacho.query'
import Global from '../../global_helpers/global.helpers';
import Cnts from '../../lib/Constants';
import Soap from '../../global_helpers/soap.helpers';
import UrlsExternas from '../../lib/UrlsExternas';
// import Settings from 'lib/Settings';



class dispensacionHCHelper {

    hcQuery: dispensacionHCQuery;
    Authentication: AuthenticationHelper;
    pdQry: planillasDespachoQuery;
    Glb: Global;
    Cnts = Cnts;
    Settings: any;
    soap: Soap;




    constructor() {
        this.hcQuery = new dispensacionHCQuery();
        const Authentication = new AuthenticationHelper();
        this.pdQry = new planillasDespachoQuery();
        this.Glb = new Global();
        this.soap = new Soap();

        // this.Settings = Settings;

    }

    async esFormulaFarmaciaApoyo(obj) {

        var esFormulaFarmaciaApoyo = await this.hcQuery.esFormulaFarmaciaApoyo(obj);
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

    async listarFormulas(obj) {

        console.log("OBJ en listarFormulas - helper >>> ", obj);
        const formato = 'yyyy-MM-dd';

        var formulas = await this.hcQuery.esUsuarioFarmaciaApoyo(obj).then(async userFarmaciaApoyo => {
            console.log("userFarmaciaApoyo >>> ", userFarmaciaApoyo);

            obj.fechaInicial = format(new Date(obj.fechaInicial), formato);
            obj.fechaFinal = format(new Date(obj.fechaFinal), formato);

            obj.esUsuarioFarmaciaApoyo = userFarmaciaApoyo.length > 0 ? true : false;
            obj.farmacia_apoyo = (userFarmaciaApoyo.length > 0 ? userFarmaciaApoyo[0].farmacia_apoyo_id : null);
            obj.esListarSoloPendiente = ('esListarSoloPendiente' in obj && obj.esListarSoloPendiente === "true") ? true : false;

            console.log("OBJ en listarFormulas - helper 2 >>> ", obj);


            if (obj.esUsuarioFarmaciaApoyo == true && obj.esListarSoloPendiente == false) {
                // throw 'Error, no tiene los permiso requeridos ';
                throw { msg: 'Error, no tiene los permiso requeridos ' };
            }

            var paciente = await this.hcQuery.validar_paciente_no_afiliado(obj);
            obj.plan_no_afiliado = Cnts.VARIABLES.PLANES_NO_AFILIADOS.includes(paciente[0].plan_atencion);

            return await this.hcQuery.listarFormulas(obj);
        })


        return formulas;
    }

    async eliminarTemporalFormula(obj) {
        let trx = await this.Glb.crearTrx();
        try {


            var resultado = await this.hcQuery.eliminarTemporalFormula(obj, trx);
            console.log("veamos el resultado >>> ", resultado);


            var parametros = {
                evolucion_id: obj.evolucion_id,
                usuario: null,
                observacion: null,
                producto: resultado[0].codigo_formulado,
                autorizado: '0'
            }

            var resultado = await this.hcQuery.autorizarDispensacionMedicamento(parametros, trx);
            trx.commit();
            return false;
        } catch (error) {
            trx.rollback();
            throw error;
        }
    }

    async existenciasBodegas_2(obj) {

        var fechaExtTicinco = this.Glb.restarDays(new Date(), 25);
        var fechaToday = new Date();
        var fechaRegistro = null;
        var fechaDespacho = null;

        var existencias_bodegas = await this.hcQuery.esFormulaFarmaciaApoyo(obj).then(async userFarmaciaApoyo => {
            obj.esUsuarioFarmaciaApoyo = userFarmaciaApoyo.length > 0 ? true : false;
            obj.farmacia_apoyo = (userFarmaciaApoyo.length > 0 ? userFarmaciaApoyo[0].farmacia_apoyo_id : null);
            obj.movimientoFormulaPaciente = 1;
            obj.fechaDia = this.Glb.dateFrmt3(fechaExtTicinco);
            obj.today = this.Glb.dateFrmt3(fechaToday);

            console.log("\n\n\nveamos cual es la tarea de obj en existenciasBodegas >>>> ", obj, "\n\n\n\n\n\n");
            return await this.hcQuery.consultarUltimoRegistroDispensacion(obj);
        }).then(async resultado => {
            console.log("veamos el resultado de consultarUltimoRegistroDispensacion >>> ", resultado);

            if (resultado.length > 0) {

                fechaRegistro = new Date(resultado[0].fecha_registro);
            }


            console.log("fechaToday >>>>>>>>>>>>>> ", fechaToday, " typeof >> ", typeof fechaToday);
            console.log("fechaRegistro >>>>>>>>>>>>>> ", fechaRegistro, " typeof >> ", typeof fechaRegistro);

            // var fechaRegistro_parse_date = fechaRegistro;

            console.log("fechaToday >>>>>>>>>>>>>> ", fechaToday, " typeof >> ", typeof fechaToday);
            console.log("fechaRegistro >>>>>>>>>>>>>> ", fechaRegistro, " typeof >> ", typeof fechaRegistro);

            if (fechaToday >= fechaRegistro) {
                console.log("entramos en el fecha");


                /**
                  *+Descripcion: Si no hay ninguna dispensacion del producto anteriormente
                  *              Se le descuentan a la fecha despacho 23 dias sobre la fecha actual
                  *              para que permita cumplir la condicion de que la diferencia de dias
                  *              supera los 23 y posteriormente continue con la seleccion del lote
                  *              de lo contrario debe confrontar contra la ultima fecha de registro
                  *              del producto
                  **/
                if (!fechaRegistro) {
                    fechaDespacho = fechaExtTicinco;
                } else {
                    fechaDespacho = fechaRegistro;
                }
            }

            var diferencia_dias = await this.Glb.diferenciafechaActualMsDias(fechaDespacho);
            console.log("diferencia_dias>>>> ", diferencia_dias);
            console.log("obj.autorizado>>>> ", obj.autorizado);


            if (diferencia_dias > 23 || (obj.autorizado == 1 || obj.autorizado == "")) {
                console.log("*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>");

                return await this.hcQuery.existenciasBodegas(obj);
            } else {
                // throw { msg: 'La formula ya esta asignada a una farmacia de apoyo.' };
                console.log(">>>>>>>>>> 111111");
                throw { msg: 'La formula ya fue dispensada anteriormen' };
                return { status: 204, resultado: resultado };
            }
        })

        return existencias_bodegas;
    }

    async existenciasBodegas(obj) {

        var fechaExtTicinco = this.Glb.restarDays(new Date(), 25);
        var fechaToday = new Date();
        var fechaRegistro = null;
        var fechaDespacho = null;

        var userFarmaciaApoyo = await this.hcQuery.esFormulaFarmaciaApoyo(obj);

        obj.esUsuarioFarmaciaApoyo = userFarmaciaApoyo.length > 0 ? true : false;
        obj.farmacia_apoyo = (userFarmaciaApoyo.length > 0 ? userFarmaciaApoyo[0].farmacia_apoyo_id : null);
        obj.movimientoFormulaPaciente = 1;
        obj.esPendiente = ('esPendiente' in obj) ? obj.esPendiente : 0;
        obj.fechaDia = this.Glb.dateFrmt3(fechaExtTicinco);
        obj.today = this.Glb.dateFrmt3(fechaToday);

        var ultimoRegistroDispensacion = await this.hcQuery.consultarUltimoRegistroDispensacion(obj);

        var listaMedicamentosFormulados = await this.hcQuery.listarMedicamentosFormulados(obj);
        var medicamento = listaMedicamentosFormulados.find(medicamento => medicamento.codigo_medicamento == obj.codigo_producto);
        obj.autorizado = medicamento.sw_autorizado

        if (ultimoRegistroDispensacion.length > 0) {
            fechaRegistro = new Date(ultimoRegistroDispensacion[0].fecha_registro);
        }

        // console.log("fechaToday >>>>>>>>>>>>>> ", fechaToday, " typeof >> ", typeof fechaToday);
        // console.log("fechaRegistro >>>>>>>>>>>>>> ", fechaRegistro, " typeof >> ", typeof fechaRegistro);

        if (fechaToday >= fechaRegistro) {

            /**
                 *+Descripcion: Si no hay ninguna dispensacion del producto anteriormente
                 *              Se le descuentan a la fecha despacho 23 dias sobre la fecha actual
                 *              para que permita cumplir la condicion de que la diferencia de dias
                 *              supera los 23 y posteriormente continue con la seleccion del lote
                 *              de lo contrario debe confrontar contra la ultima fecha de registro
                 *              del producto
                 **/

            fechaDespacho = (!fechaRegistro) ? fechaExtTicinco : fechaRegistro;
        }

        console.log("diferencia_dias>>>> ", diferencia_dias);
        console.log("obj.autorizado>>>> ", obj.autorizado);

        var diferencia_dias = await this.Glb.diferenciafechaActualMsDias(fechaDespacho);
        if (!(diferencia_dias > 23 || (obj.autorizado == 1 || obj.autorizado == ""))) {
            throw { msg: 'este medicamento ya fue dispensado anteriormente.´' }
        }
        // throw { msg: 'ALTO!!!!!!!!!!!!!' }
        return await this.hcQuery.existenciasBodegas(obj);

    }


    /**
     * se hizo nuevo metodo para que retotorne la validacion y no presente errores
     * con los otros existenciasBodegas
     * @param obj
     * @returns
     */
    async validarTiempoDispensacion(obj) {
        try {
            var fechaExtTicinco = this.Glb.restarDays(new Date(), 25);
            var fechaToday = new Date();
            var fechaRegistro = null;
            var fechaDespacho = null;

            var userFarmaciaApoyo = await this.hcQuery.esFormulaFarmaciaApoyo(obj);

            obj.esUsuarioFarmaciaApoyo = userFarmaciaApoyo.length > 0 ? true : false;
            obj.farmacia_apoyo = (userFarmaciaApoyo.length > 0 ? userFarmaciaApoyo[0].farmacia_apoyo_id : null);
            obj.movimientoFormulaPaciente = 1;
            obj.fechaDia = this.Glb.dateFrmt3(fechaExtTicinco);
            obj.today = this.Glb.dateFrmt3(fechaToday);


            var paciente = await this.hcQuery.validar_paciente_no_afiliado({ tipoBusqueda: 'EV', filtroBusqueda: obj.evolucion_id });
            // throw { msg: "ALTO DEBUG" };


            var ultimoRegistro = await this.hcQuery.consultarUltimoRegistroDispensacion(obj);

            if (ultimoRegistro.length > 0) {
                fechaRegistro = new Date(ultimoRegistro[0].fecha_registro);
            }

            if (fechaToday >= fechaRegistro) {

                /**
                  *+Descripcion: Si no hay ninguna dispensacion del producto anteriormente
                  *              Se le descuentan a la fecha despacho 23 dias sobre la fecha actual
                  *              para que permita cumplir la condicion de que la diferencia de dias
                  *              supera los 23 y posteriormente continue con la seleccion del lote
                  *              de lo contrario debe confrontar contra la ultima fecha de registro
                  *              del producto
                  **/
                if (!fechaRegistro) {
                    fechaDespacho = fechaExtTicinco;
                } else {
                    fechaDespacho = fechaRegistro;
                }
            }

            var diferencia_dias = await this.Glb.diferenciafechaActualMsDias(fechaDespacho);
            console.log("obj.autorizado == 1  >>> ", obj.autorizado == 1);

            var habilitado = (diferencia_dias > 23 || (obj.autorizado == 1 || obj.autorizado == "")) ? true : false;

            var existencia = await this.hcQuery.existenciasBodegas(obj);

            // return { status: 204, habilitado, resultado: existencia };

            return { status: 204, habilitado, resultado: existencia, ultimoRegistro };

        } catch (error) {
            console.log("Error en validarTiempoDispensacion >>>> ", error);
            throw error;
        }
    }

    async temporalLotes(obj) {

        let trx = await this.Glb.crearTrx();

        try {


            console.log("veamos el obj en temporalLotes >>>> ", obj);
            console.log("veamos el obj.detalle.cantidadDispensada >>>> ", obj.detalle.cantidadDispensada);
            if (obj.detalle.cantidadDispensada == undefined || obj.detalle.cantidadDispensada <= 0) throw { msg: "la cantidad a dispensar tiene que ser mayor 0" };
            if (obj.detalle.estado_producto == 1) throw { msg: "Este lote esta vencido, no puede ser dispensado" };


            // var cantidadDispensada = parseInt(obj.temporalLotes.detalle.cantidadDispensada);
            // var codigoProductoLote = obj.temporalLotes.detalle.codigo_producto;
            // var fechaVencimientoLote = obj.temporalLotes.detalle.lotes[0].fecha_vencimiento;
            // var usuario = obj.usuario_id;
            // var medicamentoFormulado = obj.temporalLotes.codigoProducto;
            // var lote = obj.temporalLotes.detalle.lotes[0].codigo_lote;

            var cantidadDispensada = parseInt(obj.detalle.cantidadDispensada);
            var codigoProductoLote = obj.detalle.codigo_producto;
            var fechaVencimientoLote = obj.detalle.fecha_vencimiento;
            var usuario = obj.usuarioId;
            var medicamentoFormulado = obj.codigoProducto;
            var lote = obj.detalle.lote;

            var parametros = {
                evolucion_id: obj.evolucion,
                codigo_producto: medicamentoFormulado,
                principioActivo: obj.detalle.cod_principio_activo
            };

            var objFA = {
                evolucion_id: obj.evolucion,
                usuarioId: obj.usuarioId,
            }

            var loteGuardado = await this.hcQuery.esFormulaFarmaciaApoyo(objFA).then(async esFormulaFarmaciaApoyo => {
                console.log("userFarmaciaApoyo >>> ", esFormulaFarmaciaApoyo);

                if (esFormulaFarmaciaApoyo.length > 0) {
                    if (esFormulaFarmaciaApoyo[0].usuario_id != null) {
                        console.log("pues si es farmacia de apoyo-------<<<");

                    } else {
                        throw { msg: "La formula ya esta asignada a una farmacia de apoyo." };
                    }
                }
                else {
                    if (obj.detalle.cantidadDispensada > obj.detalle.existencia_actual) throw { msg: "La cantidad dispensada no debe ser mayor a la existencia" };
                }

                return await this.hcQuery.cantidadProductoTemporal(parametros)
            }).then(async cantidadProductoTemporal => {
                console.log("cantidadProductoTemporal >>> ", cantidadProductoTemporal);

                var total;

                if (cantidadProductoTemporal.length > 0) {
                    total = parseInt(cantidadProductoTemporal[0].total) + cantidadDispensada;
                } else {
                    total = cantidadDispensada;
                }
                console.log("veamos el total >>>****>>>>***>>> ", total);

                if (total > obj.cantidadSolicitada) throw { msg: "La cantidad dispensada no debe ser mayor a la solicitada" };

                var parametrosConsultarProductoTemporal = {
                    evolucion_id: obj.evolucion,
                    lote: lote,
                    fechaVencimiento: fechaVencimientoLote,
                    codigoProducto: codigoProductoLote
                };
                return await this.hcQuery.consultarProductoTemporal(parametrosConsultarProductoTemporal, 0)

            }).then(async consultaProductoTemporal => {
                console.log("consultaProductoTemporal >>>>>>> ", consultaProductoTemporal);

                if (consultaProductoTemporal.length > 0) throw { msg: "El lote ya se encuentra registrado en temporal" };

                var parametrosGuardarProductoTemporal = {
                    evolucion_id: obj.evolucion,
                    empresa: obj.empresaId,
                    centroUtilidad: obj.centroUtilidadId,
                    bodega: obj.bodegaId,
                    codigoProducto: codigoProductoLote,
                    cantidad: cantidadDispensada,
                    fechaVencimiento: fechaVencimientoLote,
                    lote: lote,
                    formulado: medicamentoFormulado,
                    usuario: usuario,
                    rango: 0
                };

                return await this.hcQuery.guardarTemporalFormula(parametrosGuardarProductoTemporal, trx)

            });
            console.log("loteGuardado >>>>>>>>>>>> ", loteGuardado);

            trx.commit();
            return loteGuardado;
        } catch (error) {
            trx.rollback()
            throw error
        }
    }

    async guardarTodoPendiente(obj) {
        let trx = await this.Glb.crearTrx();
        try {

            var farmacia = { empresa: obj.empresaId, centro_utilidad: obj.centroUtilidadId, bodega: obj.bodegaId };
            var parametrosGenerarDispensacion = { evolucion_id: obj.evolucion_id, tipoFormula: obj.tipoFormula.id, usuario: obj.usuarioId, farmacia: farmacia, numero_recetario: obj.numero_recetario };
            var numeroFormula;
            var tipoFormulaEvolucion;

            var NumeroFormula = await this.hcQuery.consultarNumeroFormula(obj)
            numeroFormula = NumeroFormula[0].formula_id;
            tipoFormulaEvolucion = NumeroFormula[0].tipo_formula;

            /**
            * +Descripcion Se valida antes de dejar la formula con todo los productos pendientes, que no existan productos
            *              en la tabla de temporales
            */
            var productoTemporal = await this.hcQuery.consultarProductoTemporal(obj, 1);
            if (productoTemporal.length > 0) {
                throw { msg: "La formula no puede quedar -Todo pendiente- por que contiene temporales." };
            }

            await this.hcQuery.actualizarEstadoFormula(parametrosGenerarDispensacion, trx);

            var productos_pendientes = await this.__guardarTodoPendiente(parametrosGenerarDispensacion, trx);

            var ultimaEntregaFormula = await this.hcQuery.consultarUltimaEntregaFormula(parametrosGenerarDispensacion);

            if ((ultimaEntregaFormula[0].numeroentrega === 0 && ultimaEntregaFormula[0].sw_pendiente === 2) || tipoFormulaEvolucion === '0') {
                await this.hcQuery.actualizarTipoFormula(parametrosGenerarDispensacion, trx);
            }

            var validarDomicilios = await this.hcQuery.validarDomicilios(obj);

            obj.tieneDomicilios = (validarDomicilios.length > 0 ? true : false);
            obj.conPendientesEstado = 1;

            var existe_tramite = []
            var id_domicilio = []
            if (obj.tieneDomicilios == true || obj.sw_domicilio == true) {
                id_domicilio = await this.hcQuery.handleDomicilios(obj, trx);

                existe_tramite = (await this.hcQuery.validarTramiteDispensacion({ id: id_domicilio[0].id }, trx)).payload;
            } else {
                await this.hcQuery.insertarDatosResidenciaDispensacionFarmacia(obj, trx);
            }

            if (existe_tramite.length == 0 && (obj.tieneDomicilios == true || obj.sw_domicilio == true)) {
                await this.hcQuery.insertarTramitesDispensacion({ ...obj, id: id_domicilio[0].id }, productos_pendientes, trx);
                await this.hcQuery.actualizarSwDomiclio({ evolucion_id: obj.evolucion_id }, trx);
            }

            await this.hcQuery.actualizar_direccion_paciente(obj, trx);



            var response = {
                msg: `La formula ${numeroFormula} tiene pendientes.`,
                dispensacion: numeroFormula,
                evolucion_id: obj.evolucion_id,
                tipoIdPaciente: obj.tipoIdPaciente,
                pacienteId: obj.pacienteId,
                error_validar: false,
            }

            trx.commit();
            // throw { msg: 'ALV!!!!!!!!!!!!!!!!!!!!' };
            return response;

        } catch (error) {
            trx.rollback()
            throw error
        }
    }




    async __guardarTodoPendiente(obj, transaccion = null) {
        var parametrosActualizarDispensacionEstados = { evolucion: obj.evolucion_id, conPendientes: 2, actualizarCampoPendiente: 1, farmacia: obj.farmacia };

        var productos_pendientes = await this.hcQuery.listarMedicamentosPendientes(obj);

        await this.__insertarPendientesPorDispensar(productos_pendientes, obj.evolucion_id, 1, obj.usuario, transaccion);
        if (obj.numero_recetario != null && obj.numero_recetario != undefined) {
            await this.hcQuery.actualizarnumeroRecetario(obj, transaccion);
        }
        await this.__actualizarDispensacionEstados(parametrosActualizarDispensacionEstados, transaccion);
        return productos_pendientes
    }

    async __insertarPendientesPorDispensar(productos, evolucion_id, todoPendiente, usuario, transaccion = null) {
        var rowCount = 0;
        for (const producto of productos) {
            console.log("producto >>>>>>> ", producto);
            console.log("typeof producto.total >>>>>>> ", typeof producto.total);
            console.log("sera >>>>>>> ", producto.total > 0);

            if (producto.total > 0) {
                rowCount += 1;
                await this.hcQuery.insertarPendientesPorDispensar(producto, evolucion_id, todoPendiente, usuario, transaccion);
            }
        }
        return rowCount;
    }

    async __actualizarDispensacionEstados(parametrosActualizarDispensacionEstados, transaccion = null) {
        var resultado = await this.hcQuery.actualizarDispensacionEstados(parametrosActualizarDispensacionEstados, transaccion).then(async dispansacionEstadosActualziados => {


            if (parametrosActualizarDispensacionEstados.actualizarCampoPendiente === 0) {
                return await this.hcQuery.numeroEntregaBodegasDocumentos(parametrosActualizarDispensacionEstados, transaccion);

            } else {
                return true;
            }
        })

        return resultado;
    }


    async dispensacionNormal(obj) {
        let trx = await this.Glb.crearTrx();

        try {
            var numeroFormula;
            var tipoFormulaEvolucion;
            var planId;
            var variableParametrizacion;
            var bodegasDocId;
            var numeracion;
            var temporales;
            var actualizarFechaUltimaEntrega;
            var fechaEntrega;
            var fechaMinima;

            const TIPOS_ESTADO_FORMULA = {
                '1': 'La formula se encuentra vencida',
                '2': 'Faltan dias para la entrega',
                '3': 'El tratamiento ya finalizó'
            };

            const validar_tipoEstadoFormula = TIPOS_ESTADO_FORMULA[obj.tipoEstadoFormula] || '';
            if (validar_tipoEstadoFormula != '') throw { msg: validar_tipoEstadoFormula };

            var tmp = { generoPendientes: null };
            var formato = 'YYYY-MM-DD';

            var parametrosReformular = {
                variable: obj.variable,
                filtroBusqueda: obj.evolucion_id,
                tipoBusqueda: 'EV',
                empresa: obj.empresaId,
                bodega: obj.bodegaId,
                observacion: obj.observacion,
                tipoVariable: 0,
                usuarioId: obj.usuarioId
            };


            let Numero_Formula = await this.hcQuery.consultarNumeroFormula(obj, null);
            numeroFormula = Numero_Formula[0].formula_id;
            tipoFormulaEvolucion = Numero_Formula[0].tipo_formula;

            var paciente = await this.hcQuery.validar_paciente_no_afiliado(parametrosReformular);
            parametrosReformular['plan_no_afiliado'] = Cnts.VARIABLES.PLANES_NO_AFILIADOS.includes(paciente[0].plan_atencion);

            var formula = await this.hcQuery.listarFormulas(parametrosReformular, trx);
            if (formula.length == 0) throw { msg: 'Consulta sin resultados.' };

            planId = formula[0].plan_id;

            var estadoParametrizacion = await this.hcQuery.estadoParametrizacionReformular(parametrosReformular, trx);
            if (estadoParametrizacion.length == 0) throw { msg: 'Variable reformular no se encontro.' };

            var parametroBodegaDocId = { variable: "documento_dispensacion_" + obj.empresaId + "_" + obj.bodegaId, tipoVariable: 1, modulo: 'Dispensacion' };
            variableParametrizacion = estadoParametrizacion[0].valor;

            estadoParametrizacion = await this.hcQuery.estadoParametrizacionReformular(parametroBodegaDocId, trx);
            if (estadoParametrizacion.length == 0) throw { msg: 'El id del documento de bodega no se encuentra parametrizado.' };

            bodegasDocId = estadoParametrizacion[0].valor;

            var productoTemporal = await this.hcQuery.consultarProductoTemporal(obj, 1);
            if (productoTemporal.length == 0) throw { msg: 'No hay temporales separados.' };


            temporales = productoTemporal;

            await this.hcQuery.bloquearTabla();

            var asignacionNumeroDocumentoDespacho = await this.hcQuery.asignacionNumeroDocumentoDespacho({ bodegasDocId: bodegasDocId }, trx);
            numeracion = asignacionNumeroDocumentoDespacho[0].numeracion;

            var consultarUltimaEntregaFormula = await this.hcQuery.consultarUltimaEntregaFormula({ evolucion_id: obj.evolucion_id, numeroEntregaActual: 0 });

            actualizarFechaUltimaEntrega = (consultarUltimaEntregaFormula[0].numeroentrega === 1) ? 1 : 0;
            console.log("!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!");

            // let now, now2 = new Date();
            var now = new Date();
            var now2 = new Date();
            var formato = 'yyyy-MM-dd';

            fechaEntrega = await format(now.setDate(now.getDate() + 30), formato);
            fechaMinima = await format(now2.setDate(now2.getDate() + 25), formato);

            console.log("fechaEntrega >>>>>>>>> ", fechaEntrega, " - typeof = ", typeof fechaEntrega);
            console.log("fechaMinima >>>>>>>>> ", fechaMinima, " - typeof = ", typeof fechaMinima);


            var diasHabiles = this.Glb.sumarDiasHabiles(new Date(fechaEntrega), 15);


            if (!(temporales.length > 0)) throw { msg: 'No se genero la dispensacion' };

            var parametrosGenerarDispensacion =
            {
                parametro1: {
                    bodegasDocId: bodegasDocId,
                    numeracion: numeracion,
                    observacion: obj.observacion,
                    numero_recetario: obj.numero_recetario,
                    estadoPendiente: 0,
                    usuario: obj.usuarioId,
                    evolucion: obj.evolucion_id,
                    todoPendiente: 0,
                    fechaEntrega: fechaEntrega,
                    fechaMinima: fechaMinima,
                    fechaMaxima: diasHabiles,
                    actualizarFechaUltimaEntrega: actualizarFechaUltimaEntrega,
                    sw_domicilio: obj.sw_domicilio
                },

                parametro2: {
                    temporales: temporales,
                    usuario: obj.usuarioId,
                    bodegasDocId: bodegasDocId,
                    numeracion: numeracion,
                    planId: planId,
                    sw_domicilio: obj.sw_domicilio
                }
            };


            /**
             * Inserta bodegas_documentos
             * Inserta hc_formulacion_despachos_medicamentos
             * Actualiza existencias_bodegas_lotes_fv,
             * Actualiza existencias_bodegas
             * Inserta   bodegas_documentos_d
             * Inserta   hc_pendientes_por_dispensar
             * Consulta  hc_dispensacion_medicamentos_tmp
             * Consulta  Medicamentos pendientes
             * elimina   hc_dispensacion_medicamentos_tmp
             */
            var productos_pendientes = await this.__generarDispensacionFormula(parametrosGenerarDispensacion, trx);

            var listarMedicamentosPendientesSinDispensar = await this.hcQuery.listarMedicamentosPendientesSinDispensar({ evolucion_id: obj.evolucion_id }, trx);


            obj.conPendientesEstado = (listarMedicamentosPendientesSinDispensar.length == 0) ? 0 : 1
            var farmacia = (listarMedicamentosPendientesSinDispensar.length === 0) ? null : { empresa: obj.empresaId, centro_utilidad: obj.centroUtilidadId, bodega: obj.bodegaId };
            tmp.generoPendientes = obj.conPendientesEstado
            obj.conPendientesEstado = obj.conPendientesEstado;


            await this.__actualizarDispensacionEstados({ actualizarCampoPendiente: 1, conPendientes: obj.conPendientesEstado, evolucion: obj.evolucion_id, farmacia: farmacia }, trx);
            var consultarUltimaEntregaFormula = await this.hcQuery.consultarUltimaEntregaFormula({ evolucion_id: obj.evolucion_id, numeroEntregaActual: 1 });

            if (consultarUltimaEntregaFormula[0].numeroentrega === 1 || tipoFormulaEvolucion === '0') {
                await this.hcQuery.actualizarTipoFormula({ evolucion_id: obj.evolucion_id, tipoFormula: obj.tipoFormula.id }, trx);
            }


            var validarDomicilios = await this.hcQuery.validarDomicilios(obj, trx);






            obj.tieneDomicilios = (validarDomicilios.length > 0 ? true : false);

            var existe_tramite = [];
            var id_domicilio = [];
            if (obj.tieneDomicilios == true || obj.sw_domicilio == true) {
                id_domicilio = await this.hcQuery.handleDomicilios(obj, trx);

                existe_tramite = (await this.hcQuery.validarTramiteDispensacion({ id: id_domicilio[0].id }, trx)).payload;
            } else {
                await this.hcQuery.insertarDatosResidenciaDispensacionFarmacia(obj, trx);
            }




            if (existe_tramite.length == 0 && (obj.tieneDomicilios == true || obj.sw_domicilio == true)) {
                await this.hcQuery.insertarTramitesDispensacion({ ...obj, id: id_domicilio[0].id }, productos_pendientes, trx);
                await this.hcQuery.actualizarSwDomiclio({ evolucion_id: obj.evolucion_id }, trx);
            }

            await this.hcQuery.actualizar_direccion_paciente(obj, trx);
            await this.hcQuery.actualizar_sw_sincronizacion_dispensacion({ evolucion_id: obj.evolucion_id, sw_sincronizacion_dispensacion: '0' }, trx);


            var response = {
                msg: `se realizo la dispensacion de la formula ${numeroFormula}`,
                dispensacion: numeroFormula,
                evolucion_id: obj.evolucion_id,
                tipoIdPaciente: obj.tipoIdPaciente,
                pacienteId: obj.pacienteId,
                error_validar: false,
            }
            console.log("se termino esto response >>>> ", response);

            // throw { msg: 'ALV!!!!!!!!!!!!!!!!!!!!' };
            trx.commit();

            return response;

        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error dispensacionPendientes ---- >>> ", error);
            throw error;
        }

    }

    async __generarDispensacionFormula(obj, transaccion = null) {

        var productos_pendientes = {}
        var dispensacion = await this.hcQuery.insertarBodegasDocumentos(obj.parametro1, transaccion).then(async fecha_registro => {

            const formato = 'yyyy-MM-dd hh:mm:ss a';
            var date = new Date(fecha_registro[0].fecha_registro);
            const fechaRegistro = format(date, formato);
            console.log("fecha_registro >>> ---------------- >>> ", fechaRegistro);//---------


            obj.parametro1.fecha_ultima_entrega = fechaRegistro;

            return await this.__VerificarEstadoDomicilioPaciente({ evolucion_id: obj.parametro1.evolucion }, transaccion);

        }).then(async resultado => {

            console.log("resultado de __VerificarEstadoDomicilioPaciente >>>>>>> ", resultado);
            return await this.__VerificarEstadoCitaPaciente({ evolucion_id: obj.parametro1.evolucion }, transaccion);

        }).then(async resultado => {

            return await this.hcQuery.insertarDespachoMedicamentos(obj.parametro1, transaccion);
        }).then(async resultado => {

            return await this.hcQuery.actualizarnumeroRecetario({ evolucion_id: obj.parametro1.evolucion, numero_recetario: obj.parametro1.numero_recetario }, transaccion);
        }).then(async resultado => {
            return await this.__guardarBodegasDocumentosDetalle(obj.parametro2, transaccion);
        }).then(async resultado => {
            return await this.hcQuery.consultarProductoTemporal({ evolucion_id: obj.parametro1.evolucion }, 1);
        }).then(async resultado => {
            console.log('Antes de la consulta de productos!!! ', resultado);
            if (resultado.length > 0 || obj.parametro1.todoPendiente === '1') {
                return await this.hcQuery.listarMedicamentosPendientes({
                    evolucion_id: obj.parametro1.evolucion,
                    sw_domicilio: obj.parametro1.sw_domicilio
                });
            }
        }).then(async resultado => {
            if (resultado.length > 0) {
                productos_pendientes = Object.values(resultado);
                console.log("\n\n\n\n resultado en  listarMedicamentosPendientes >>>>>>>>> ", resultado);

                /**
                 * +Descripcion Funcion recursiva que se encargada de almacenar los pendientes
                 */
                return await this.__insertarPendientesPorDispensar(resultado, obj.parametro1.evolucion, 0, obj.parametro1.usuario, transaccion);

            } else {
                // def.resolve();
                return true;
            }
        }).then(async resultado => {
            console.log("resultado en __insertarPendientesPorDispensar >>> ", resultado);

            obj.parametro1.conPendientes = !resultado ? 0 : resultado;
            return await this.hcQuery.eliminarTemporalesDispensados({ evolucion_id: obj.parametro1.evolucion }, transaccion);
        }).then(async resultado => {

            obj.parametro1.actualizarCampoPendiente = 0;
            return await this.__actualizarDispensacionEstados(obj.parametro1, transaccion);

        }).then(async resultado => {
            return await this.hcQuery.consultarNumeroTotalEntregas(obj.parametro1, transaccion);
        }).then(async resultado => {

            if (resultado[0].estado_entrega === '1') {
                // return G.Q.ninvoke(that, 'actualizarEstadoFinalizoFormula', obj.parametro1, transaccion);
                return await this.hcQuery.actualizarEstadoFinalizoFormula(obj.parametro1, transaccion);

            } else {
                return true;

            }
        }).then(async resultado => {

            return await this.hcQuery.actualizarMedicamentoConfrontado(obj.parametro1, transaccion);

        });

        return productos_pendientes
    }

    async __VerificarEstadoDomicilioPaciente(obj, transaccion = null) {
        // transaccion = transaccion!=null? transaccion: await this.hcQuery.knex.transaction();
        var validacionDomicilio = await this.hcQuery.VerificarEstadoDomicilioPaciente(obj.evolucion_id)/*.then(async validacion => {
            if (validacion.length > 0) {
                return await this.hcQuery.ActualizarEstadoDomicilioPaciente(obj.evolucion_id, transaccion);
            } else {
                return false;
            }
        });*/
        return validacionDomicilio;
    }

    async __VerificarEstadoCitaPaciente(obj, transaccion = null) {
        // transaccion = transaccion!=null? transaccion: await this.hcQuery.knex.transaction();
        var validacionDomicilio = await this.hcQuery.VerificarEstadoCitaPaciente(obj.evolucion_id).then(async validacion => {

            if (validacion.length > 0) {
                return await this.hcQuery.ActualizarEstadoCitaPaciente(obj.evolucion_id, transaccion);
            } else {
                return false;
            }
        })
        return validacionDomicilio;

    }

    async __guardarBodegasDocumentosDetalle(parametros, transaccion = null) {
        // transaccion = transaccion != null ? transaccion : await this.hcQuery.knex.transaction();
        var productos = parametros.temporales;
        var o = false;
        try {
            for (const producto of productos) {
                const resultado = await this.hcQuery.actualizarExistenciasBodegasLotesFv(producto, transaccion).then(async existencia => {

                    console.log("\n\n\n\n\n\n\n\n\n\n\n\nveamos la existencia > ", existencia);
                    o = true
                    if (existencia >= 1) {
                        // Puedes realizar más acciones aquí si existencia es mayor o igual a 1
                        var existenciaB = await this.hcQuery.listarExistenciasBodegas(producto, transaccion);
                        console.log("existenciaB >>>>>>>>> ", existenciaB);

                        return await this.hcQuery.actualizarExistenciasBodegas(producto, transaccion)
                    } else {
                        // throw {msg:'Error al actualizar las existencias de los lotes porque no pueden ser menores a 0'};
                        throw { msg: 'la exiistencia de lotes queda menor a 0' };
                    }
                }).then(async resultado => {
                    if (resultado >= 1) {
                        return await this.hcQuery.insertarBodegasDocumentosDetalle(producto, parametros.bodegasDocId, parametros.numeracion, parametros.planId, transaccion);
                    } else {
                        // throw {msg: 'Error al actualizar las existencias de bodega por que no pueden ser menores a 0'};
                        throw { msg: 'Error al actualizar las existencias!!!!!!!!!!!!' };
                    }
                });
            }

            // Realizar más acciones después del bucle si es necesario
            console.log("\n\n\n\n\n\n\n\n\n\n\n\n----------------------------------------------------------------->>>> ", o);
        } catch (error) {
            // Manejar errores y rollback si es necesario
            console.error('Error:::', error);
            await transaccion.rollback();
        } finally {
            // Cerrar la transacción
            return false;
        }
    }

    async dispensacionPendientes(obj) {
        let trx = await this.Glb.crearTrx();

        try {
            var numeroFormula;
            var tipoFormulaEvolucion;
            var planId;
            var variableParametrizacion;
            var bodegasDocId;
            var numeracion;
            var temporales;
            var actualizarFechaUltimaEntrega;
            var fechaEntrega;
            var fechaMinima;
            var bodegasDocTodoPendiente;

            var productos_pendientes: any = [];
            var tmp = { generoPendientes: null };

            var parametrosReformular = {
                variable: obj.variable,
                filtroBusqueda: obj.evolucion_id,
                tipoBusqueda: 'EV',
                empresa: obj.empresaId,
                bodega: obj.bodegaId,
                observacion: obj.observacion,
                tipoVariable: 0,
                usuarioId: obj.usuarioId
            };


            var consultarNumeroFormula = await this.hcQuery.consultarNumeroFormula(obj);


            numeroFormula = consultarNumeroFormula[0].formula_id;
            tipoFormulaEvolucion = consultarNumeroFormula[0].tipo_formula;

            var consultarProductosTodoPendiente = await this.hcQuery.consultarProductosTodoPendiente({ evolucion_id: obj.evolucion_id, estado: 1 });

            bodegasDocTodoPendiente = (consultarProductosTodoPendiente.length > 0) ? 1 : 0;

            var paciente = await this.hcQuery.validar_paciente_no_afiliado(parametrosReformular);
            parametrosReformular['plan_no_afiliado'] = Cnts.VARIABLES.PLANES_NO_AFILIADOS.includes(paciente[0].plan_atencion);

            var listarFormulas = await this.hcQuery.listarFormulas(parametrosReformular);

            if (listarFormulas.length == 0) {
                throw 'No se encontro la formula ';
            }

            planId = listarFormulas[0].plan_id;
            var estadoParametrizacion = await this.hcQuery.estadoParametrizacionReformular(parametrosReformular);

            if (estadoParametrizacion.length == 0) {
                throw 'Variable reformular no se encontro ';
            }

            var parametroBodegaDocId = { variable: "documento_dispensacion_" + obj.empresaId + "_" + obj.bodegaId, tipoVariable: 1, modulo: 'Dispensacion' };
            variableParametrizacion = estadoParametrizacion[0].valor;


            estadoParametrizacion = await this.hcQuery.estadoParametrizacionReformular(parametroBodegaDocId);

            if (estadoParametrizacion.length == 0) {
                throw { msg: 'La variable de reformular no se encuentra parametrizada' };
            }

            bodegasDocId = estadoParametrizacion[0].valor;
            await this.hcQuery.bloquearTabla();

            var asignacionNumeroDocumentoDespacho = await this.hcQuery.asignacionNumeroDocumentoDespacho({ bodegasDocId: bodegasDocId }, trx); ////// desde aqui validar

            numeracion = asignacionNumeroDocumentoDespacho[0].numeracion;

            var productoTemporal = await this.hcQuery.consultarProductoTemporal({ evolucion_id: obj.evolucion_id }, 1);
            temporales = productoTemporal;

            var consultarUltimaEntregaFormula = await this.hcQuery.consultarUltimaEntregaFormula({ evolucion_id: obj.evolucion_id, numeroEntregaActual: 1 });


            actualizarFechaUltimaEntrega = (consultarUltimaEntregaFormula[0].numeroentrega === 1) ? 1 : 0

            var now = new Date();
            var now2 = new Date();
            var formato = 'yyyy-MM-dd';

            fechaEntrega = await format(now.setDate(now.getDate() + 30), formato);
            fechaMinima = await format(now2.setDate(now2.getDate() + 25), formato);

            console.log("fechaEntrega >>>>>>>>> ", fechaEntrega, " - typeof = ", typeof fechaEntrega);
            console.log("fechaMinima >>>>>>>>> ", fechaMinima, " - typeof = ", typeof fechaMinima);

            var sumarDiasHabiles = await this.Glb.sumarDiasHabiles(new Date(fechaEntrega), 15);

            console.log("sumarDiasHabiles >>> ", sumarDiasHabiles);

            if (temporales.length == 0) {
                throw { msg: 'No se genero la dispensacion' };
            }

            var parametrosGenerarDispensacion =
            {
                parametro1: {
                    bodegasDocId: bodegasDocId,
                    numeracion: numeracion,
                    observacion: obj.observacion,
                    numero_recetario: obj.numero_recetario,
                    estadoPendiente: 0,
                    usuario: obj.usuarioId,
                    evolucion: obj.evolucion_id,
                    todoPendiente: bodegasDocTodoPendiente,
                    fechaEntrega: fechaEntrega,
                    fechaMinima: fechaMinima,
                    fechaMaxima: sumarDiasHabiles,
                    actualizarFechaUltimaEntrega: actualizarFechaUltimaEntrega,
                    sw_domicilio: obj.sw_domicilio
                },

                parametro2: {
                    temporales: temporales,
                    usuario: obj.usuarioId,
                    bodegasDocId: bodegasDocId,
                    numeracion: numeracion,
                    planId: planId,
                    sw_domicilio: obj.sw_domicilio
                }
            };


            parametrosGenerarDispensacion = await this.__generarDocumentoEntradaFarmaciaApoyo(parametrosGenerarDispensacion, trx);

            productos_pendientes = await this.__generarDispensacionFormulaPendientes(parametrosGenerarDispensacion, trx);

            console.log("productos_pendientes >>> ", productos_pendientes);


            var listarMedicamentosPendientesSinDispensar = await this.hcQuery.listarMedicamentosPendientesSinDispensar({ evolucion_id: obj.evolucion_id });
            console.log("listarMedicamentosPendientesSinDispensar >>> ", listarMedicamentosPendientesSinDispensar);


            var conPendientesEstado = (listarMedicamentosPendientesSinDispensar.length === 0) ? 0 : 1;
            tmp.generoPendientes = obj.conPendientesEstado = conPendientesEstado;

            await this.__actualizarDispensacionEstados({ actualizarCampoPendiente: 1, conPendientes: conPendientesEstado, evolucion: obj.evolucion_id }, trx);

            var consultarUltimaEntregaFormula = await this.hcQuery.consultarUltimaEntregaFormula({ evolucion_id: obj.evolucion_id, numeroEntregaActual: 1 });

            if ((consultarUltimaEntregaFormula[0].numeroentrega === 1 && consultarUltimaEntregaFormula[0].sw_pendiente === 2) || tipoFormulaEvolucion === '0') {
                await this.hcQuery.actualizarTipoFormula({ evolucion_id: obj.evolucion_id, tipoFormula: obj.tipoFormula.id }, trx);
            }

            await this.hcQuery.actualizar_sw_sincronizacion_dispensacion({ evolucion_id: obj.evolucion_id, sw_sincronizacion_dispensacion: '0' }, trx);

            var validarDomicilios = await this.hcQuery.validarDomicilios(obj);

            console.log("validarDomicilios >>> ", validarDomicilios);
            console.log("obj.sw_domicilio >>> ", obj.sw_domicilio);
            console.log("obj ---->>> ", obj);



            obj.tieneDomicilios = (validarDomicilios.length > 0 ? true : false);

            var existe_tramite = []
            var id_domicilio = []
            if (obj.tieneDomicilios == true || obj.sw_domicilio == true) {
                id_domicilio = await this.hcQuery.handleDomicilios(obj, trx);
                console.log("id_domicilio >>>>> ", id_domicilio[0].id);

                existe_tramite = (await this.hcQuery.validarTramiteDispensacion({ id: id_domicilio[0].id }, trx)).payload;
            } else {
                await this.hcQuery.insertarDatosResidenciaDispensacionFarmacia(obj, trx);
            }

            console.log("id_domicilio >>>>> ", id_domicilio);
            console.log("existe_tramite >>>>> ", existe_tramite);

            if (existe_tramite.length == 0 && (obj.tieneDomicilios == true || obj.sw_domicilio == true)) {
                await this.hcQuery.insertarTramitesDispensacion({ ...obj, id: id_domicilio[0].id }, productos_pendientes, trx);
                await this.hcQuery.actualizarSwDomiclio({ evolucion_id: obj.evolucion_id }, trx);
            }

            await this.hcQuery.actualizar_direccion_paciente(obj, trx);

            await this.hcQuery.actualizar_sw_sincronizacion_dispensacion({ evolucion_id: obj.evolucion_id, sw_sincronizacion_dispensacion: '0' }, trx);


            var response = {
                msg: `se realizo la dispensacion de la formula ${numeroFormula}`,
                dispensacion: numeroFormula,
                evolucion_id: obj.evolucion_id,
                tipoIdPaciente: obj.tipoIdPaciente,
                pacienteId: obj.pacienteId,
                error_validar: false,
            }


            console.log("se termino esto response >>>> ", response);

            // throw { msg: 'ALV!!!!!!!!!!!!!!!!!!!!' }

            trx.commit();
            return response;

        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error dispensacionPendientes ---- >>> ", error);
            throw error;
        }
    }

    async __generarDispensacionFormulaPendientes(obj, transaccion)//--
    {

        var bodegaDocumento = await this.hcQuery.insertarBodegasDocumentos(obj.parametro1, transaccion);

        // const fecha = new Date(bodegaDocumento[0].fecha_registro);
        // const opcionesFecha: Intl.DateTimeFormatOptions = { year: 'numeric', month: '2-digit', day: '2-digit' };
        // const opcionesHora: Intl.DateTimeFormatOptions = { hour12: true, hour: '2-digit', minute: '2-digit', second: '2-digit' };
        // const fechaFormateada = `${fecha.toLocaleDateString('en-US', opcionesFecha)} ${fecha.toLocaleTimeString('en-US', opcionesHora)}`;


        const formato = 'yyyy-MM-dd hh:mm:ss a';
        var fechaRegistro = new Date(bodegaDocumento[0].fecha_registro);
        const fecha_registro = format(fechaRegistro, formato);
        console.log("fecha_registro >>> ---------------- >>> ", fecha_registro);//---------


        obj.parametro1.fecha_ultima_entrega = fecha_registro;

        var bodegaDocumentoDetalle = await this.__guardarBodegasDocumentosDetalle(obj.parametro2, transaccion);
        var objProductoBodega = obj.parametro1;
        objProductoBodega["codigo_formulado"] = obj.parametro2.temporales[0]["codigo_formulado"];

        var actualizacionProductoBodega = await this.hcQuery.actualizarProductoPorBodega(objProductoBodega, transaccion);
        var medicamentosPendientesDespachados = await this.hcQuery.insertarDespachoMedicamentosPendientes(obj.parametro1, transaccion);
        var numero_recetario = (obj.parametro1.numero_recetario != null || obj.parametro1.numero_recetario != undefined) ? await this.hcQuery.actualizarnumeroRecetario({ evolucion_id: obj.parametro1.evolucion, numero_recetario: obj.parametro1.numero_recetario }, transaccion) : null;
        var consultaProductoTemporal = await this.hcQuery.consultarProductoTemporal({ evolucion_id: obj.parametro1.evolucion }, 1);
        if (consultaProductoTemporal.length == 0) { throw { msg: 'error al obtener los productos temporales' } };

        var medicamentosPendientesSinDispensar = await this.hcQuery.listarMedicamentosPendientesSinDispensar({ evolucion_id: obj.parametro1.evolucion }, transaccion);
        console.log("medicamentosPendientesSinDispensar >>>>>>>>>>  ", medicamentosPendientesSinDispensar);
        if (medicamentosPendientesSinDispensar.length == 0) { throw { msg: 'error al obtener los medicamentos pendientes sin dispensar' } };
        var productos_pendientes = Object.values(medicamentosPendientesSinDispensar);

        var insertMedicamentosPendientesPorDispensar = (medicamentosPendientesSinDispensar.length > 0) ? await this.__insertarMedicamentosPendientesPorDispensar(medicamentosPendientesSinDispensar, obj, transaccion) : null;
        console.log("sera ----------------------->>>> ", insertMedicamentosPendientesPorDispensar);

        obj.parametro1.conPendientes = insertMedicamentosPendientesPorDispensar == null ? 0 : insertMedicamentosPendientesPorDispensar;

        var eliminarTemporalesDispensados = await this.hcQuery.eliminarTemporalesDispensados({ evolucion_id: obj.parametro1.evolucion }, transaccion);
        console.log("obj >>>> ", obj);
        console.log("obj.parametro1>>>> ", obj.parametro1);

        if (obj.parametro1.todoPendiente == 0) {
            console.log("->>>>>>>>>>>>>>>>>> entramos ");

            obj.parametro1.actualizarCampoPendiente = 1;
        } else {
            obj.parametro1.actualizarCampoPendiente = 0;
        }

        await this.__actualizarDispensacionEstados(obj.parametro1, transaccion);

        var numeroTotalEntrega = await this.hcQuery.consultarNumeroTotalEntregas(obj.parametro1, transaccion);
        console.log("numeroTotalEntrega >>>>>>>>>>>>>>>>>>> ", numeroTotalEntrega);

        var EstadoFinalizoFormula = await (numeroTotalEntrega[0].estado_entrega === '1') ? await this.hcQuery.actualizarEstadoFinalizoFormula(obj.parametro1, transaccion) : null;


        var medicamentoConfrontado = await this.hcQuery.actualizarMedicamentoConfrontado(obj.parametro1, transaccion);

        // transaccion.rollback();
        // throw{ msg: 'llegamos hasta el final XD'}

        return productos_pendientes;
    }

    async __insertarMedicamentosPendientesPorDispensar(productos, parametros, transaccion) {

        var totalInsertadosPendientes = 0;
        var sumaTotalDispensados = 0;

        for (const producto of productos) {

            var pendientesMedicamento = await this.hcQuery.consultarPendientesMedicamento({ evolucion_id: parametros.parametro1.evolucion, codigo_producto: producto.codigo_producto });
            console.log("pendientesMedicamento >>>> ", pendientesMedicamento);
            console.log("producto.total >>>> ", producto.total, " -->> ", typeof producto.total);

            if (pendientesMedicamento[0].evolucion_id !== undefined) {
                producto.sw_estado_pendiente = 0;
                if (parseInt(producto.total) === 0) {
                    producto.sw_estado_pendiente = 1;
                }

                /* aqui viene esa joda de update!!!!!!!!!!!!! */
                var updatePendientesPorDispensar = await this.__updatePendientesPorDispensar(producto, parametros, transaccion);
                /* aqui viene esa joda de update!!!!!!!!!!!!! */

                totalInsertadosPendientes = 1;

            } else {
                var insertarPendientesPorDispensar = await this.hcQuery.insertarPendientesPorDispensar(producto, parametros.parametro1.evolucion, 0, parametros.parametro1.usuario, transaccion);
                totalInsertadosPendientes = 1;
            }

            sumaTotalDispensados += parseInt(producto.total);
            console.log("sumaTotalDispensados >>>>>>>>>>>> ", sumaTotalDispensados);

            if (sumaTotalDispensados === 0) {
                var pendientesFormula = await this.hcQuery.consultarPendientesFormula({ evolucion_id: parametros.parametro1.evolucion });
                if (pendientesFormula.length > 0) {
                    totalInsertadosPendientes = 1;
                } else {
                    totalInsertadosPendientes = 0;
                }
            }

            console.log("\n\n--------------------------- >>>>>>>>>>>> ");

        }
        console.log("\n\n            ---------------------- terminamos con __insertarMedicamentosPendientesPorDispensar ----------------------            \n\n");

        return totalInsertadosPendientes;

    }

    async __updatePendientesPorDispensar(producto, obj, transaccion) {
        const infoProducto = (!!producto)
            ? obj.parametro2.temporales.filter(item => item.codigo_formulado == producto.codigo_producto)
            : false;

        var pendientesProducto = await this.hcQuery.consultarProductosPendientes(obj.parametro1.evolucion, producto.codigo_producto);

        const entregas = pendientesProducto;

        var infoParaActualizarEntregas = await this.__obtenerInfoParaActualizarEntregas(infoProducto, producto, obj.parametro1, entregas);
        var resultadoActualizacionPendientes = await this.__iteradoractualizarPendientePorEntrega(infoParaActualizarEntregas, producto, obj.parametro1, transaccion);

        return resultadoActualizacionPendientes;
    }

    __obtenerInfoParaActualizarEntregas(infoProducto, producto, obj, entregas) {

        let totalCantidad = 0;
        if (infoProducto.length > 0) {
            infoProducto.map(cantidad => { totalCantidad += cantidad.cantidad_despachada; })
        }
        console.log("total cantidad ============================ ", totalCantidad);
        //let cantidadDespachada = (infoProducto.length > 0) ? infoProducto[0].cantidad_despachada : 0;
        let cantidadDespachada = totalCantidad;
        let arrayParametros = [];
        var o = 0;
        // entregas.map( item => {
        console.log("entregas!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!! >>>> ", entregas);

        for (const item of entregas) {
            o++;
            console.log("------------------->>>>> ", o);

            let parametros = {
                dataUPDATE: {
                    // cantidad: Math.round(producto.total),
                    usurio_reg_pendiente: obj.usuario,
                    todo_pendiente: 0,
                    bodegas_doc_id: obj.bodegas_doc_id,
                    numeracion: obj.numeracion
                    // sw_estado: producto.sw_estado_pendiente
                },
                dataWHERE: {
                    //fecha_pendiente : item.fecha_pendiente,
                    hc_pendiente_dispensacion_id: item.hc_pendiente_dispensacion_id
                }
            };

            console.log("-------------------------------------------------------------------");
            console.log("cantidad despachada = ", cantidadDespachada, " item.cantidad = ", item.cantidad);
            console.log("-----------------------------------------------------------------");
            // verifica que aun haya una cantidad por restar de pendientes en el total de las entregas
            if (cantidadDespachada > 0) {

                if (cantidadDespachada >= item.cantidad) {
                    // se dispensó una cantidad que supera la pendiente por usa sola entrega
                    cantidadDespachada = cantidadDespachada - item.cantidad;
                    parametros.dataUPDATE['cantidad'] = 0;
                    parametros.dataUPDATE.bodegas_doc_id = obj.bodegasDocId;
                    parametros.dataUPDATE['sw_estado'] = 1;
                } else {
                    // se despacharon menos medicamentos de los pendientes por la entrega actual
                    parametros.dataUPDATE['cantidad'] = item.cantidad - cantidadDespachada;
                    parametros.dataUPDATE['sw_estado'] = 0;
                    // se deja en 0 para que reste de la entrega actual y no siga restando en las demás entregas
                    cantidadDespachada = 0;
                }
                // añade la fila a actualizar
                arrayParametros.push(parametros);
            }
        }

        // });


        console.log("salimo------------------------->>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> ****************************");
        console.log("entra en obtenerInfoParaActualizarEntregas ****************************", arrayParametros);

        return arrayParametros;

        //CANT = cantidad dispensada    c = cantidad en la tabla hc (cantidad pendiente)

        //1. Evaluar si CANT > cant
        //true, quiere decir que cant debe dejarse en 0 y sw_estado en 1
        //true debe tambien restarse CANT - cant (obviamente el valor antes de que fuera cero)
        //y proseguir a evaluar lo mismo con el siguiente row

        //false, verificar entonces si CANT == cant.
        //si es así, entonces dejar cant en 0, cambiar el sw_estado a 1 y no es necesario iterar en los demás rows

        //false pero CANT < cant
        //si CANT < cant, entonces el valor de cant debe ser = cant - CANT y sw_estado debe ser = 0

        //2. Por cada iteración, armar un objeto con la info a actualizar de ese row. La propiedad que lo diferenciará de los demás
        //es fecha_pendiente

        /*A TENER EN CUENTA
            - (esto es habiendo realizado una entrega y entreganto pendientes antes de la segunda)
            lo que esta en el array de temporales, es siempre solo lo que se acaba de dispensar (ahí está la cantidad que se acaba de dispensar)

        */

        //-----------------------------------------------

    }

    async __iteradoractualizarPendientePorEntrega(parametros, producto, obj, transaccion) {
        for (const parametro of parametros) {
            try {
                //const res = await actualizarPendientePorEntrega(parametro, producto, obj, transaccion);
                var InfoParaActualizarEntregas = await this.hcQuery.actualizarPendientePorEntrega(parametro, producto, obj, transaccion);

            } catch (err) {
                throw err;
            }
        }
        return true;
    }

    async __generarDocumentoEntradaFarmaciaApoyo(obj, transaccion) {
        // console.log("---------------------- transaccion >>>> ", transaccion);


        // transaccion = transaccion != null ? transaccion : await this.hcQuery.knex.transaction();

        var esformulaApoyo = await this.hcQuery.esFormulaFarmaciaApoyo({ usuarioId: obj.parametro1.usuario, evolucion_id: obj.parametro1.evolucion });

        console.log("veamos el resultado de esFormulaFarmaciaApoyo >>> ", esformulaApoyo);

        if (esformulaApoyo.length == 0) {
            return obj;
        }

        if (esformulaApoyo[0].usuario_id == null) {
            throw { msg: 'La formula esta asignada a una farmacia de apoyo.' };
        }

        var ingresoDocumento = {
            numeroDocumento: null,
            empresa: {
                empresa_id: obj.parametro2.temporales[0].empresa_id,
                centro_utilidad: obj.parametro2.temporales[0].centro_utilidad,
                bodega: obj.parametro2.temporales[0].bodega
            },
            usuario: obj.parametro1.usuario,
            tipo_id_tercero: null,
            tercero_id: null,
            documento_id: this.Glb.DOCUMENTO_ID_FARMACIA_APOYO().docuemnto_id,
            temporales: obj.parametro2.temporales,
            farmacia_apoyo_descripcion: esformulaApoyo[0].descripcion,
            farmacia_apoyo_id: esformulaApoyo[0].farmacia_apoyo
        }
        console.log("obj en generarDocumentoEntradaFarmaciaApoyo >>>>>", obj);
        console.log("ingresoDocumento en generarDocumentoEntradaFarmaciaApoyo >>>>>", ingresoDocumento);


        // farmacia_apoyo_id: esformulaApoyo.rows[0].farmacia_apoyo

        var id_tercero = await this.hcQuery.obtenerIDTercero(obj.parametro1.evolucion);
        ingresoDocumento.tipo_id_tercero = id_tercero[0].tipo_id_tercero;
        ingresoDocumento.tercero_id = id_tercero[0].tercero_id;

        // var documentoFA =  await this.hcQuery.obtenerDocumentoFarmaciaApoyo();
        var documentoFA = await this.hcQuery.actualizarDocumentoFarmaciaApoyo({ empresa_id: ingresoDocumento.empresa.empresa_id }, transaccion);
        console.log("@@@@@@@@@@@ resultado de actualizarDocumentoFarmaciaApoyo >>>> ", documentoFA);

        if (documentoFA.length == 0) {
            throw { msg: 'No se encontro el documento IFA' };
        }
        ingresoDocumento.numeroDocumento = documentoFA[0].numeracion - 1;

        var documentoFA = await this.hcQuery.insertarMovimientoBodega(ingresoDocumento, transaccion);
        if (documentoFA.length == 0) { throw { msg: 'error al insertar el movimiento bodega' } };

        var documentoDetalleFA = await this.__insertarMovimientoBodegaDetalle(ingresoDocumento, transaccion);
        if (documentoDetalleFA.rowcout == 0) { throw { msg: 'error al insertar el detalle del movimiento bodega' } };

        var compraDirecta = await this.hcQuery.insertarCompraDirectaBodegasMovimiento(ingresoDocumento, transaccion);
        if (compraDirecta.rowcout == 0) { throw { msg: 'error al realizar la compra directa' } };


        return obj;

    }


    async __insertarMovimientoBodegaDetalle(obj, transaccion) {
        console.log("obj en __insertarMovimientoBodegaDetalle >>>>>>>>> ", obj);

        var temporales = obj.temporales;
        var numeroDocumento = obj.numeroDocumento;
        var sql = ``;
        var rowcout = 0;

        for (const producto of temporales) {
            sql = await this.hcQuery.insertarMovimientoBodegaDetalle(numeroDocumento, producto, false, sql, transaccion);
            rowcout++;
        }

        var detalleMovimientoBodega = await this.hcQuery.insertarMovimientoBodegaDetalle(numeroDocumento, null, true, sql, transaccion);
        console.log("sera que funciono? >>>>>>>>> ", { rowcout: rowcout, result: detalleMovimientoBodega });

        var detalleMovimientoBodegaIngresado = await this.hcQuery.listarMovimientosBodegasDetalle({ prefijo: 'IFA', numeroDocumento: numeroDocumento }, transaccion);
        console.log("\n\n\n\n\n\n\n\n\n\n\n --------------------------------listarMovimientosBodegasDetalle--------------------------------\n");
        console.log("detalleMovimientoBodegaIngresado >> ", detalleMovimientoBodegaIngresado);
        console.log("\n\n\n\n\n\n\n\n\n\n\n --------------------------------listarMovimientosBodegasDetalle--------------------------------\n\n\n\n\n\n");


        return { rowcout: rowcout, result: detalleMovimientoBodega };

    }

    async descartarProductoPendiente(obj) {
        let trx = await this.Glb.crearTrx();

        var descartado = await this.hcQuery.descartarProductoPendiente(obj, trx);
        if (descartado.rowCount == 0) { throw { msg: 'No se descarto el pendiente' } };

        var medicamentosPendientesSinDispensar = await this.hcQuery.listarMedicamentosPendientesSinDispensar(obj);
        console.log("medicamentosPendientesSinDispensar >>>>>>>>>>> ", medicamentosPendientesSinDispensar);

        var estadoFormulaSinPendientesActualziado = (medicamentosPendientesSinDispensar == 0) ? await this.__actualizarDispensacionEstados({ evolucion: obj.evolucion_id, estado: 0 }, trx) : null;

        trx.commit();
        return true;

    }

    async consultarMovimientoFormulasPaciente(obj) {

        const fecha = new Date(); // Puedes reemplazar esto con tu propia fecha
        var hoy = new Date()

        const fechaRestada = subDays(hoy, 50);
        const formato = 'yyyy-MM-dd';
        const fechaExtTicinco = format(fechaRestada, formato);
        var today = format(hoy, formato);


        var parametros = {
            tipoPacienteId: obj.tipoPacienteId,
            pacienteId: obj.pacienteId,
            fechaDia: fechaExtTicinco,
            today: today,
            movimientoFormulaPaciente: 0
        }

        console.log("veamos si tenemos la fecha correcta >>> ", parametros);

        //   return true;
        return await this.hcQuery.consultarUltimoRegistroDispensacion(parametros);

    }

    async esUsuarioFarmaciaApoyo(obj) {
        var userFA = await this.hcQuery.esUsuarioFarmaciaApoyo(obj);

        if (userFA.length > 0) {
            return true;
        } else {
            return false;
        }

    }

    async asignarPendientesFarmaciaApoyo(obj) {
        let trx = await this.Glb.crearTrx();

        var data = {
            filtroBusqueda: obj.evolucion_id,
            farmaciaApoyo: obj.farmaciaApoyo.id,
            tipoBusqueda: 'EV',
            empresa_id: obj.empresaId,
            centro_utilidad: obj.centroUtilidadId,
            bodega: obj.bodegaId,
            usuarioId: obj.usuarioId
        }

        var pendientes = await this.hcQuery.listarFormulasPendientes(data);
        if (pendientes.length == 0) { trx.rollback(); throw { msg: 'Esta formual no tiene pendientes' } };

        var consultaProductoTemporal = await this.hcQuery.consultarProductoTemporal({ evolucion_id: obj.evolucion_id }, 1);
        if (consultaProductoTemporal.length > 0) { trx.rollback(); throw { msg: 'Esta formula tiene temporales, por favor eliminelos.' } };

        await this.hcQuery.inactivarPendientesFarmaciaApoyo(data, trx);

        var asignacion = null;
        if (data.farmaciaApoyo != 'NA') {
            asignacion = await this.hcQuery.asignarPendientesFarmaciaApoyo(data, trx);
        }
        console.log("asignacion >>>> ", asignacion);

        var respuesta = (data.farmaciaApoyo == 'NA') ? `Se cambio el estado de la formula ${data.filtroBusqueda} en no asignado` : `se asigno la formula ${data.filtroBusqueda} a la farmacia de apoyo: ${asignacion[0].descripcion}.`;

        trx.commit();
        return respuesta;
    }

    async registrarEvento(obj) {
        let trx = await this.Glb.crearTrx();

        var hcDespachoEventoId = "";
        var parametros = {
            evolucion_id: obj.evolucion_id,
            tipoPacienteId: obj.tipoPacienteId,
            pacienteId: obj.pacienteId,
            fecha: obj.fecha,
            observacion: obj.observacion,
            usuario: obj.usuarioId
        };

        var updateDespachoMedicamentoEvento = await this.hcQuery.actualizarDespachoMedicamentoEvento(parametros, trx);
        console.log("updateDespachoMedicamentoEvento >>>>> ", updateDespachoMedicamentoEvento);

        var insertDespachoMedicamentoEvento = await this.hcQuery.insertarDespachoMedicamentoEvento(parametros, trx);
        console.log("insertDespachoMedicamentoEvento >>>>> ", insertDespachoMedicamentoEvento);
        hcDespachoEventoId = insertDespachoMedicamentoEvento[0];

        var listamedicamentosPendietesEventos = await this.hcQuery.consultarMedicamentosPendientesEvento(parametros, trx);
        console.log("listamedicamentosPendietesEventos >>>>> ", listamedicamentosPendietesEventos);

        if (listamedicamentosPendietesEventos.length > 0) {
            this.__prepararMedicamentoEventoDetalle(listamedicamentosPendietesEventos, hcDespachoEventoId, trx);
        }
        trx.rollback();
        // trx.commit();
        return true
    }

    async __prepararMedicamentoEventoDetalle(parametros, hcDespachoEventoId, transaccion = null) {
        var rowcout = 0;
        var sql = ``;
        for (const producto of parametros) {
            sql = await this.hcQuery.insertarDespachoMedicamentoEventoDetalle(sql, producto, hcDespachoEventoId, false, transaccion)
            rowcout++;
        }

        var insertDetalleEvento = await this.hcQuery.insertarDespachoMedicamentoEventoDetalle(sql, null, hcDespachoEventoId, true, transaccion)
        return { rowcout: rowcout, result: insertDetalleEvento };

    }

    async ajustarNumeroEntregaFormula(obj) {
        // let trx = await this.hcQuery.knex.transaction();

        const formato = 'yyyy-MM-dd';
        var now = new Date();
        var fechaEntrega = format(now, formato);
        var fechaMinima = format(now, formato);
        var parametrizacion = obj.ParametrizacionUsuario



        var ultimnaEntrega = await this.hcQuery.consultarUltimaEntregaFormula({ evolucion_id: obj.evolucion_id, numeroEntregaActual: 1 });

        if ((obj.numero_entrega < ultimnaEntrega[0].numeroentrega) || (obj.numero_entrega >= ultimnaEntrega[0].numero_total_entregas)) {
            throw { msg: 'El numero de entrega no debe ser menor al actual y no debe ser superior al total de entregas de la formula' };
        }

        if (parametrizacion == false) {
            throw { msg: 'El usuario no tiene permisos para modificar' };
        }
        // var ultimnaEntrega = await this.hcQuery.estadoParametrizacionReformular({ variable: 'fecha_entrega_formula_hc' });
        var diasHabiles = await this.__calcularMaximaFechaEntregaFormula({ fecha_base: fechaEntrega, dias_vigencia: 15 });

        console.log("!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!");

        //!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
        // var fechaMaxima = "2024-02-22";
        //!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!

        var parametros = {
            fechaEntrega: fechaEntrega,
            fechaMinima: fechaMinima,
            fechaMaxima: format(diasHabiles, formato),
            numero_entrega: obj.numero_entrega,
            evolucion_id: obj.evolucion_id
        };

        // throw { msg: 'ALV!!!!!!!!!!!!!!.' };
        var ultimnaEntrega = await this.hcQuery.actualizarFechaMinimaMaxima(parametros);

        // trx.commit();
        // trx.rollback();
        return 'Se realiza el ajuste satisfactoriamente';

    }

    async __calcularMaximaFechaEntregaFormula(parametros) {

        var datos = {
            fecha_base: parametros.fecha_base,
            dias_vigencia: parametros.dias_vigencia
        }

        var url = UrlsExternas.DISPENSACION_HC.FECHA_MAXIMA

        var estadoParametrizacionReformular = await this.hcQuery.estadoParametrizacionReformular({ tipoVariable: 0, variable: 'fecha_entrega_formula_hc' });

        if (estadoParametrizacionReformular.length > 0 && estadoParametrizacionReformular[0].valor != '') {
            throw { msg: 'Contigencia activa en el momento, no se permite dispensar.' };

        }
        var diasHabiles = this.Glb.sumarDiasHabiles(new Date(parametros.fecha_base), parametros.dias_vigencia);


        // let respuestaWS: any = await this.soap.SOAPCall(url, `SumarDiasHabiles`, datos, ws_dispensation);

        console.log("estadoParametrizacionReformular >>>>>>>>>>>> ", estadoParametrizacionReformular);

        return diasHabiles;
    }

    async generarPDfPendientes(obj) {

        var productosPendientes;
        var detalleCabecera;
        var parametros = {
            evolucion_id: obj.evolucion_id,
            tipoPacienteId: obj.tipoPacienteId,
            pacienteId: obj.pacienteId,
            estadoEntrega: 1,
            pendieteReal: true
        };
        var ultimoRegistro = ('todos_Pendientes' in obj && obj.todos_Pendientes == 1) ? false : true

        var medicamentosPendientesPorDispensar = await this.hcQuery.listarMedicamentosPendientesPorDispensar({ ...parametros, ultimoRegistro });
        if (medicamentosPendientesPorDispensar.length == 0) { throw { msg: 'No hay pendientes por dispensar para mostrar por PDF' }; }

        productosPendientes = medicamentosPendientesPorDispensar;

        var paciente = await this.hcQuery.validar_paciente_no_afiliado({ tipoBusqueda: 'EV', filtroBusqueda: parametros.evolucion_id });
        parametros['plan_no_afiliado'] = Cnts.VARIABLES.PLANES_NO_AFILIADOS.includes(paciente[0].plan_atencion);

        var detalleCabecera = await this.hcQuery.obtenerCabeceraFormula(parametros);
        // if (detalleCabecera.length == 0) { throw { msg: 'Consulta sin resultados' }; }
        console.log("\n\n\ndetalleCabecera >>>> ", detalleCabecera);


        var profesional = await this.hcQuery.profesionalFormula(parametros);
        // if (profesional.length == 0) { throw { msg: 'Consulta sin resultados' }; }

        if (obj.validaSms) {
            var parametrosSms = {
                evolucion_id: obj.evolucion_id,
                telefono: obj.telefono,
                nombre: detalleCabecera[0].nombre_paciente,
                sw_domicilio: obj.swDomicilio,
                tipo_formula_hc: true
            }

            await this.__enviarNotificacionSms(parametrosSms)
        }



        const formato = 'yyyy-MM-dd hh:mm:ss';
        var date = new Date(productosPendientes[0].fecha_pendiente);
        const fechaPendiente = format(date, formato);

        var pdf = await this.__generarPdf({
            archivoHtml: 'medicamentosPendientesPorDispensar.html',
            reporte: "Medicamentos_pendientes_por_dispensar_",
            serverUrl: obj.serverUrl,
            productosPendientes: productosPendientes,
            detalle: detalleCabecera[0],
            profesional: profesional,
            fechaPendiente: fechaPendiente,
            usuarioImprime: obj.usuarioId
        })

        return pdf.payload;

    }

    async __enviarNotificacionSms(parametrosSms) {
        let estado = parametrosSms.sw_domicilio ? 5 : 2
        let mensaje;
        parametrosSms.telefono = [`57${parametrosSms.telefono}`];

        let resultado = await this.pdQry.obtenerParametrosSms()
        let parametros = resultado[0];

        await this.hcQuery.actualizarEstadoPendienteSms({ evolucionId: parametrosSms.evolucion_id, estado, tipo_formula_hc: parametrosSms.tipo_formula_hc })

        let password = await this.Glb.decryptPassword(parametros.contrasena)

        if (parametrosSms.sw_domicilio) {
            mensaje = `DUANA & CIA: Sr.(a) ${parametrosSms.nombre}. ` + parametros.mensaje_pendiente_dom;
        } else {
            mensaje = `DUANA & CIA: Sr.(a) ${parametrosSms.nombre}. ` + parametros.mensaje_pendiente;
        }

        let responseSms = await this.Glb.envioSMS(parametros.url_api, parametros.usuario, password, parametros.remitente, parametrosSms.telefono, mensaje);

        await this.pdQry.insertarLogSMS({ formula_id: parametrosSms.evolucion_id, celular: parametrosSms.telefono, respuesta_servicio: responseSms, mensaje: mensaje })

        return responseSms
    }

    async listarMedicamentosDispensados(obj) {
        console.log('listarMedicamentosDispensados obj::::::::::::::.', obj);
        var productosDispensados;
        let firmaPaciente;
        var firma = {
            documentoFirmado: false,
            dataurl: null
        }
        var parametros: any = {
            evolucion_id: obj.evolucion_id,
            tipoPacienteId: obj.tipoPacienteId,
            pacienteId: obj.pacienteId,
            ultimo: 1,
            estadoEntrega: 0,
            bodegasDocId : obj.bodegasDocId,
            numeracion : obj.numeracion,
            autorizacion : obj.autorizacion
        };
        var esUsuarioFarmaciaApoyo = false;
        console.log('listarMedicamentosDispensados parametros::::::::::::::.', parametros);        


        /** si se pide de nuevo lo de farmacia de apoyo, se debe poner de nuevo estas lineas */
        // var userFA = await this.hcQuery.esUsuarioFarmaciaApoyo(obj);
        // esUsuarioFarmaciaApoyo = (userFA.length>0)?true:false;
        if (obj.bodegasDocId && obj.numeracion) {
            console.log("\n\n\n\n\n listarUltimaDispensacionFormula >>>>>");
            productosDispensados = await this.hcQuery.listarUltimaDispensacionFormula(parametros);
            console.log('\n\n\n\n\n productosDispensados:::::::::::::::\n\n\n\n\n ', productosDispensados);
        } else if (obj.pendientes === 1) {
            console.log("listarMedicamentosPendientesDispensados XFXFXF1 >>>>>");
            productosDispensados = await this.hcQuery.listarMedicamentosPendientesDispensados(parametros);
        } else if (obj.pendientes !== 1 && esUsuarioFarmaciaApoyo) {
            productosDispensados = await this.hcQuery.listarUltimaDispensacionFormula_Farmacia_Apoyo(parametros);
        } else {
            console.log("listarUltimaDispensacionFormula XFXFXF1 >>>>>");
            productosDispensados = await this.hcQuery.listarUltimaDispensacionFormula(parametros);            
        }
        if (productosDispensados.length == 0) { throw { msg: 'No hay pendientes por dispensar' }; }

        if (productosDispensados[0].tipo_entrega === '1') {
            parametros.estadoEntrega = 2;
        }

        const [ paciente, detalleCabecera, profesional ] = await Promise.all([
            this.hcQuery.validar_paciente_no_afiliado({ tipoBusqueda: 'EV', filtroBusqueda: parametros.evolucion_id }),
            this.hcQuery.obtenerCabeceraFormula(parametros),
            this.hcQuery.profesionalFormula(parametros),
        ]);
        // var paciente = await this.hcQuery.validar_paciente_no_afiliado({ tipoBusqueda: 'EV', filtroBusqueda: parametros.evolucion_id });
        parametros.plan_no_afiliado = Cnts.VARIABLES.PLANES_NO_AFILIADOS.includes(paciente[0].plan_atencion);

        // detalleCabecera = await this.hcQuery.obtenerCabeceraFormula(parametros);
        // if (detalleCabecera.length == 0) { throw { msg: 'Consulta sin resultados' }; }
        // var profesional = await this.hcQuery.profesionalFormula(parametros);
        // if (profesional.length == 0) { throw { msg: 'Consulta sin resultados' }; }

        parametros.bodegasDocId = productosDispensados?.[0]?.bodegas_doc_id;
        parametros.numeracion = productosDispensados?.[0]?.numeracion;

        if(parametros.bodegasDocId && parametros.numeracion){
            firmaPaciente = await this.hcQuery.firmaPaciente(parametros);
            console.log("firmaPaciente >>>>>>> ", firmaPaciente);
            if (firmaPaciente.length > 0) {
                firma.documentoFirmado = true;
                firma.dataurl = firmaPaciente[0].dataurl;
                
            }
        }

        var pdf = await this.__generarPdf({
            archivoHtml: 'medicamentosDispensados.html',
            reporte: "Medicamentos_dispensados",
            serverUrl: obj.serverUrl,
            productosDispensados: productosDispensados,
            detalle: { ...detalleCabecera[0], direccion: obj.direccion },
            firma: firma,
            profesional: profesional,
            usuarioImprime: obj.usuarioId
        });
        
        if (firmaPaciente?.length > 0 && obj.autorizacion && firmaPaciente[0].pdf_autorizacion && pdf?.payload?.base64) {
            firmaPaciente[0].pdf_autorizacion = this.getBase64PdfAutorizacion(firmaPaciente[0].pdf_autorizacion);
            // Por el momento solo se requiere el base64 del merge
            if(firmaPaciente[0].pdf_autorizacion)
                return {base64: await this.Glb.mergeBase64PDFs(pdf.payload.base64, firmaPaciente[0].pdf_autorizacion )};
        }
        return pdf.payload;

    }
    //Se crea porque por alguna razon , el pdfAutorizacion esta guardando un json en ves del base64
    getBase64PdfAutorizacion(pdfAutorizacion){
        if(pdfAutorizacion.includes('base64')) {
            let json = JSON.parse(pdfAutorizacion);
            return json?.payload?.base64;
        }
        return pdfAutorizacion;
    }


    async listarTodoMedicamentosDispensados(obj) {

        var productosDispensados;
        var profesional;
        var productosDispensadosPendientes;
        var detalleCabecera;

        var parametros = {
            evolucion_id: obj.evolucion_id,
            tipoPacienteId: obj.tipoPacienteId,
            pacienteId: obj.pacienteId,
            ultimo: 1,
            estadoEntrega: 0
        };

        var paciente = await this.hcQuery.validar_paciente_no_afiliado({ tipoBusqueda: 'EV', filtroBusqueda: parametros.evolucion_id });
        parametros['plan_no_afiliado'] = Cnts.VARIABLES.PLANES_NO_AFILIADOS.includes(paciente[0].plan_atencion);
        // throw {msg: 'ALTO!!!!!!!!!!!!!!.'};

        detalleCabecera = await this.hcQuery.obtenerCabeceraFormula(parametros);
        // if (detalleCabecera.length == 0) { throw { msg: 'Consulta sin resultados' }; }



        var listaTotalDispensacionesFormula = await this.hcQuery.listarTotalDispensacionesFormula(obj);
        productosDispensados = await this.__listaEntregasFormulas(listaTotalDispensacionesFormula, obj.evolucion_id);
        // productosDispensados = obj.lista_total_dispensaciones;

        var profesional = await this.hcQuery.profesionalFormula(parametros);
        // if (profesional.length == 0) { throw { msg: 'Consulta sin resultados' }; }

        productosDispensadosPendientes = await this.hcQuery.listarMedicamentosPendientesDispensados(parametros);

        var parametrosPdf = {
            productosDispensados: productosDispensados,
            serverUrl: obj.serverUrl,
            detalle: detalleCabecera[0],
            profesional: profesional,
            archivoHtml: 'medicamentosDispensadosTodo.html',
            reporte: "todo_dispensados"
        };

        if (productosDispensadosPendientes.length > 0) {
            parametrosPdf['productosDispensadosPendientes'] = productosDispensadosPendientes;
        }

        var pdf = await this.__generarPdf(parametrosPdf);
        return pdf.payload;

    }

    async __generarPdf(datos) {

        let info = {
            name: this.Glb.ramdom(10) + "_" + this.Glb.dateFrmt1(new Date()),
            // htmlUrl: './sources/pedidosFarmacias/reports/pedido.html',
            htmlUrl: './sources/dispensacionHC/reports/' + datos.archivoHtml,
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
    async __listaEntregasFormulas(entregas, evolucionId) {
        const map = new Map<any, { numeroEntrega: any; productos: any[]; firma: any }>();

        for (const entrega of entregas) {
            const key = entrega.entrega;

            if (!map.has(key)) {
                map.set(key, {
                    numeroEntrega: key,
                    productos: [],
                    firma: null,
                });
            }

            map.get(key)!.productos.push(entrega);
        }

        const promesasFirmas = Array.from(map.values()).map(async (grupo) => {

            const referencia = grupo.productos[0];

            const objFirma = {
                numeracion: referencia.numeracion,
                bodegasDocId: referencia.bodegas_doc_id,
                evolucion_id: evolucionId,
            };

            try {
                const firmaResultado = await this.hcQuery.firmaPaciente(objFirma)
                grupo.firma =
                    (firmaResultado?.length > 0)
                        ? firmaResultado[0].dataurl
                        : null;

            } catch (err) {
                grupo.firma = null;
            }
        });

        await Promise.all(promesasFirmas);

        return Array.from(map.values());
    }

    async listarFormulaUtimaEntrega(obj) {

        var formula_ultima_entrega = [];

        obj['esUsuarioFarmaciaApoyo'] = false,
            obj['farmacia_apoyo'] = false,
            obj['ultimoDespacho'] = true

        console.log("llegamos al helper!!!!!!!!!", obj);

        var paciente = await this.hcQuery.validar_paciente_no_afiliado(obj);
        obj['plan_no_afiliado'] = Cnts.VARIABLES.PLANES_NO_AFILIADOS.includes(paciente[0].plan_atencion);

        //se busca la formula(s)
        var listaFormula = await this.hcQuery.listarFormulas(obj);
        console.log("listaFormula >> ", listaFormula);


        //obtenemos la formula y la evolucion del primer registro (ultima dispensacion)
        formula_ultima_entrega = listaFormula[0];
        obj.evolucion_id = formula_ultima_entrega['evolucion_id'];
        console.log("evolucion_id >>> ", obj.evolucion_id);

        var detalle_ultima_dispensacion = await this.hcQuery.listarUltimaDispensacionFormula(obj);
        console.log("detalle_ultima_dispensacion >>> ", detalle_ultima_dispensacion);

        const resultado = detalle_ultima_dispensacion.map(dispensacion => ({
            ...formula_ultima_entrega,
            ...dispensacion
        }));

        console.log("\n\n\n\n\n detalle_ultima_dispensacion >>>> ", resultado);

        return resultado;
        // throw {msg: 'ALTO!!!!!!!!!!!!!!.'};

    }

    /**
     * Metodo encargado de validar si la formula se puede anular y ralizar la anulacion
     * verifica que no hayan pasado mas de 30 dias, si es el caso no permite realizar la anulacion
     *
     * @param obj
     */

    async anularEntrega(obj) {
        let trx = await this.Glb.crearTrx();


        try {
            console.log("obj >>>> ", obj);

            var parametros = {
                evolucion_id: obj.evolucion_id,
                bodegas_doc_id: obj.bodegas_doc_id,
                numeracion: obj.numeracion,
                codigo_producto: obj.codigo_producto,
                observacion: obj.observacion,
                usuario_id: obj.usuarioId,
                cantidad: obj.numero_unidades,
                lote: obj.lote,
                fecha_vencimiento: obj.fecha_vencimiento,
            }

            // const limpio = obj.observacion.trim();

            // // 2. Reemplazamos secuencias de 3 o más caracteres idénticos por uno solo
            // // Ejemplo: "........" -> "." o "aaaaaaa" -> "a"
            // const sinRepeticiones = limpio.replace(/(.)\1{2,}/g, '$1');

            // // 3. Validamos si lo que queda tiene sentido (mínimo 20 caracteres)
            // // return sinRepeticiones.length >= 20;
            // if (sinRepeticiones.length < 20) throw {msg: 'La observacion no es .'};



            var fecha_dispensacion = await this.hcQuery.obtener_fecha_dispensacion(parametros);
            console.log("fecha_dispensacion >>>> ", fecha_dispensacion);


            if (fecha_dispensacion[0].today > fecha_dispensacion[0].date_end) {
                throw { msg: 'La formula ya tiene mas de 30 dias, por lo tanto no se puede anular' };
            }

            var permiso_anular_dispensacion = await this.hcQuery.obtener_permiso_anular_dispensacion(parametros);
            console.log("permiso_anular_dispensacion >>> ", permiso_anular_dispensacion);

            if (permiso_anular_dispensacion[0].sw_anular_dispensacio != '1') {
                throw { msg: 'No cuenta con el permiso necesario para anular las dispensaciones', };
            }

            obj.idAnulacion = await this.hcQuery.anularEntrega(parametros, trx);


            var documento = await this.__execCrearDocumentoAutomatico(obj, trx);

            // throw { msg: 'ALV!!!!!!!!!!!!!!.' };
            trx.commit();
            return "se anulo la entrega con exito";


        } catch (error) {
            console.log("error en  anularEntrega ", error);
            trx.rollback()
            throw error
        }

    }


    async __execCrearDocumentoAutomatico(obj, trx = null) {
        trx = (trx != null) ? trx : await this.Glb.crearTrx();
        try {

            var numeracion = await this.hcQuery.obtener_numeracion_documentos(trx);

            var documento_id = numeracion[0].documento_id;
            var prefijo_documento = numeracion[0].prefijo;
            var numeracion_documento = numeracion[0].numeracion;

            var params = {
                documento_id,
                empresa_id: obj.empresaId,
                centro_utilidad: obj.centroUtilidadId,
                bodega: obj.bodegaId,
                evolucion_id: obj.evolucion_id,
                idAnulacion: obj.idAnulacion,
                prefijo: prefijo_documento,
                numero: numeracion_documento,
                observacion: '',
                usuario_id: obj.usuarioId,

                bodegas_doc_id_dispensacion: obj.bodegas_doc_id,
                numeracion_dispensacion: obj.numeracion,
                bodegas_doc_id: obj.bodegas_doc_id,
                numeracion: obj.numeracion,
            }

            var productosDispensados = await this.hcQuery.listarUltimaDispensacionFormula({ evolucion_id: obj.evolucion_id, omitirAnulados: false });

            /**
             * valida que no por error el producto ya no exista en dispensados
             * y se vuelva a realizar un ingreso de ese mismo produto
             */
            const producto = productosDispensados.find(producto =>
                producto.codigo_producto == obj.codigo_producto
                && producto.numero_unidades == obj.numero_unidades
                && producto.lote == obj.lote);
            if (!producto) { throw { msg: 'No se encontro el medicamento dispensado para realizar el ingreso' } }

            await this.hcQuery.ingresar_pref_ingreso_anularEntrega({ ...params, ...producto }, trx);

            var paciente = await this.hcQuery.obtener_paciente(params, trx);
            params.observacion = `medicamento anulado - evolucion (formula): ${params.evolucion_id}, paciente: ${paciente[0].paciente}`;

            var tercero_bodega = await this.hcQuery.obtener_tercero_bodega(params, trx);
            params['tipo_id_tercero'] = tercero_bodega[0].tipo_id_tercero;
            params['tercero_id'] = tercero_bodega[0].tercero_id;


            var iva_y_costo_producto = await this.hcQuery.obtener_iva_y_costo_producto({ ...params, codigo_producto: obj.codigo_producto }, trx);
            producto.costo = iva_y_costo_producto[0].costo;
            producto.porc_iva = iva_y_costo_producto[0].porc_iva;


            await this.hcQuery.ingresar_movimiento_bodega(params, trx);

            

            var params2 = {
                ...params,
                codigo_producto: producto.codigo_producto,
                cantidad: producto.numero_unidades,
                porcentaje_gravamen: producto.porc_iva,
                total_costo: producto.total_costo,
                fecha_vencimiento: producto.fecha_vencimiento,
                consecutivo: producto.consecutivo,
                lote: producto.lote,
                observacion_cambio: 'error en dispensacion de formula',
                total_costo_pedido: 0,
                valor_unitario: producto.costo,
                cantidad_sistema: 0,
                numero_caja: null,
                tipo_caja: '0',
            }
            params = params2;
            await this.hcQuery.actualizarCantDevueltaDespFormulaMedica(params, trx);
            await this.hcQuery.ingresar_detalle_movimiento_bodega(params, trx);

            await this.hcQuery.ingresar_bodegas_movimiento_prestamos(params, trx);
            return true

        } catch (error) {
            console.log("error en __execCrearDocumentoAutomatico ", error);
            trx.rollback()
            throw error
        }

    }

    async listarDispensadosSincronizar(obj) {
        var formulasDispensadas = await this.hcQuery.formulasDispensadas({ ...obj, moduloSincronizar: true });
        if (formulasDispensadas.length == 0) throw { msg: 'Error al consultar las formulas dispensadas' };
        console.log('formulasDispensadas ::::::::::::::::::::.', formulasDispensadas);
        var pendientesYdispensados = await this.__CodificarFormulasDispensadas(formulasDispensadas);
        console.log('pendientesYdispensados ::::::::::::::::::::.', pendientesYdispensados);
        var formulas_ordenadas = await this.__generarCadaFormula(pendientesYdispensados, obj);
        return formulas_ordenadas
    }


    async sincronizarDispensadosCosmitet(obj) {

        try {

            var formulas_dispensadas = await this.hcQuery.formulasDispensadas(obj);

            var pendientes_y_dispensados = await this.__CodificarFormulasDispensadas(formulas_dispensadas);

            var formulas_ordenadas = await this.__generarCadaFormula(pendientes_y_dispensados, obj);
            console.log("json_formulas >>> ", JSON.stringify(formulas_ordenadas));

            var respuesta_ws = await this.__wsSincronizarFormulasDispensadas(formulas_ordenadas);



            return true;

        } catch (error) {
            console.log("veamos el error >>> ", error);

        }

    }

    async __CodificarFormulasDispensadas(formulas) {
        var formulas_codificadas = formulas.map(producto => ({

            //cabecera
            //"numeroFormula": String(producto.formula_id), este era el evolucion_id que se enviaba, ahora se envía el numero de formula desde hc_formulacion_antecedentes
            "evolucion_id": String(producto.formula_id),
            "numeroFormula": String(producto.numero_formula),
            "tipoFormula": String(producto.tipo_formula),
            "documentoId": String(producto.paciente_id),
            "tipoDocumento": String(producto.tipo_id_paciente),
            "numeroEntrega": String(producto.numero_entrega_actual),
            "formulaFinalizada": String(producto.sw_finalizado) == "1" ? "true" : "false",
            //detalle
            "codigoProducto": String(producto.codigo_medicamento),//FOFO
            "codigoCum": String(producto.codigo_cum),
            "codigoProductoDespachado": String(producto.codigo_producto),
            "cantidadDespachada": String(producto.cantidad),
            "cantidadTotal": String(producto.cantidad_total),
            "fecha_vencimiento": String(producto.fecha_vencimiento),
            "lote": String(producto.lote),
            "iva": String(producto.iva),
            "codigo_invima": String(producto.codigo_invima),
            "fechaDispensacion_o_pendiente": String(producto.fecha),
            "swEstado": String(producto.sw_estado),
            "costo": String(producto.costo),
            "precioVenta": String(producto.precio),
            "justificacionPendiente": String(producto.justificacion_pendiente),
            "swDomicilio": String(producto.sw_domicilio),
            "nombreFarmacia": String(producto.nombre_farmacia),
            "descripcion_justificacion_pendiente": String(producto.descripcion_justificacion_pendiente),
            'plan_id': String(producto.plan_id),
            'bodegas_doc_id': String(producto.bodegas_doc_id),
            'numeracion': String(producto.numeracion),
            'pdf_autorizacion': String(producto.pdf_autorizacion),
            'esPendiente': (producto.espendiente),

        }));

        return formulas_codificadas;
    }


    async __dividirEntrega(formObject, dispensados_x_numeracion, datosAdicionales:any = {}) {

        const result = [];
        await Promise.all(dispensados_x_numeracion.map(async dispensacionesAgrupada => {
            const numeracionActual = dispensacionesAgrupada[0].numeracion;
            const bodegas_doc_idActual = dispensacionesAgrupada[0].bodegas_doc_id;
            const numeroEntrega = dispensacionesAgrupada[0].numeroEntrega;

            console.log('generarPdf ===============================================', datosAdicionales.generarPdf);
            let pdf_unidos = null;
            if(datosAdicionales.generarPdf !== false){
                pdf_unidos = await this.__agregarPDF({ ...formObject.cabecera, ...datosAdicionales });
                //Se comenta esa sección ya que al envir el valor autorizacion a listarMedicamentosDispensados hace el merge
                // var existe_pdf_autorizacion =(formObject.cabecera['pdf_autorizacion'] != undefined && formObject.cabecera['pdf_autorizacion'] != null && formObject.cabecera['pdf_autorizacion'] != 'null')?true:false;
                // if(existe_pdf_autorizacion){
                //     formObject.cabecera['pdf_autorizacion'] = this.getBase64PdfAutorizacion(formObject.cabecera['pdf_autorizacion']);
                //     pdf_unidos = await this.Glb.mergeBase64PDFs(pdfDispensacion, formObject.cabecera['pdf_autorizacion'] )
                // } else pdf_unidos = pdfDispensacion;

                //Este valor es necesario para __agregarPDF, por lo tanto cuando no se genera el pdf se mantiene y en este caso se elimina
                delete formObject['cabecera'].esPendiente;
            }  else console.log(datosAdicionales.generarPdf, '[NO GENERO PDF] ============================================');
            
            // delete formObject['cabecera'].esPendiente;
            delete formObject['cabecera'].pdf_autorizacion;

            result.push({
                ...formObject,
                cabecera: {
                    ...formObject.cabecera,
                    bodegas_doc_id: bodegas_doc_idActual,
                    numeracion: numeracionActual,
                    numeroEntrega: numeroEntrega,
                    pdf_dispensacion: pdf_unidos,
                },
                dispensados: dispensacionesAgrupada,
            });
        }));

        return result;
    }

    async __generarCadaFormula(formulas, datosAdicionales) {

        var formulas_ordenadas = [];

        var formObject = {
            cabecera: {},
            dispensados: [],
            pendientes: [],
            descartados: [],
        }

        var dispensado = {};
        var pendiente = {};
        var descartado = {};

        var dispensados_x_numeracion = [];
        var result = [];


        /**
         * se procesan cada una de los registros parar organizar la formula completa
         */
        for (const item of formulas) {

            /**
             *  si cabecera esta vacia (primera interacion) o ya es otra formula (formula nueva) debe eliminar todo y crear otra cabecera la formula
             * si es una formula nueva se guarda la anetrior en formulas ordenas
             */
            if ((Object.keys(formObject.cabecera).length == 0) || (item.evolucion_id != formObject.cabecera['evolucion_id'])) {
                if (item.evolucion_id != formObject.cabecera['evolucion_id']) {


                    result = await this.__dividirEntrega(formObject, dispensados_x_numeracion, { ...datosAdicionales });
                    dispensados_x_numeracion = [];

                    if (result.length > 0) {
                        formulas_ordenadas = [...formulas_ordenadas, ...result];
                    }

                }

                formObject.cabecera = {
                    evolucion_id: item.evolucion_id,
                    numeroFormula: item.numeroFormula,
                    tipoFormula: item.tipoFormula,
                    documentoId: item.documentoId,
                    tipoDocumento: item.tipoDocumento,
                    numeroEntrega: item.numeroEntrega,
                    formulaFinalizada: item.formulaFinalizada,
                    plan_id: item.plan_id,
                    bodegas_doc_id: item.bodegas_doc_id,
                    numeracion: item.numeracion,
                    esPendiente: item.esPendiente,
                    pdf_autorizacion: item.pdf_autorizacion,
                    // pdf_dispensacion: await this.__agregarPDF({...item, ...datosAdicionales})
                }

                formObject.dispensados = [];
                formObject.pendientes = [];
                formObject.descartados = [];
                dispensado = {};
                pendiente = {};
                descartado = {};
            }


            // se asegura de obtener el pdf de autorizacion si la formula cuenta con uno
            formObject.cabecera['pdf_autorizacion'] = (item.pdf_autorizacion != null) ? item.pdf_autorizacion : formObject.cabecera['pdf_autorizacion'];


            //verifica que el registro sea de un dispensado y no de un descartado o un pendiente
            if (item.codigoProductoDespachado != '') {

                dispensado = {
                    codigoProducto: item.codigoProducto,
                    codigoCum: item.codigoCum,
                    codigoProductoDespachado: item.codigoProductoDespachado,
                    fecha_vencimiento: item.fecha_vencimiento,
                    lote: item.lote,
                    iva: item.iva,
                    codigo_invima: item.codigo_invima,
                    fechaDispensacion: item.fechaDispensacion_o_pendiente,
                    fechaPendiente: "null",
                    cantidadDespachada: item.cantidadDespachada,
                    cantidadTotal: item.cantidadTotal,
                    costo: item.costo,
                    precioVenta: item.precioVenta,
                    nombreFarmacia: item.nombreFarmacia,
                    swDomicilio: item.swDomicilio,
                    bodegas_doc_id: item.bodegas_doc_id,
                    numeracion: item.numeracion,
                    numeroEntrega: item.numeroEntrega,
                }

                /**
                * debido a aque se envia por entregas y no por formula, de divide
                */
                if (dispensados_x_numeracion.length == 0 || dispensados_x_numeracion[item.numeracion] == null) {
                    dispensados_x_numeracion[item.numeracion] = []
                }
                dispensados_x_numeracion[item.numeracion].push(dispensado);
                // dispensados_x_numeracion.push(dispensado);
                console.log("dispensados_x_numeracion >>>", dispensados_x_numeracion);


                // formObject.dispensados.push(dispensado);

            } else {

                if (item.swEstado != "0" && item.swEstado != "1") {
                    descartado = {
                        codigoProducto: item.codigoProducto,
                        codigoCum: item.codigoCum,
                        codigoProductoDespachado: "null",
                        lote: item.lote,
                        iva: item.iva,
                        codigo_invima: item.codigo_invima,
                        fechaDispensacion: "null",
                        fechaPendiente: item.fechaDispensacion_o_pendiente,
                        cantidadDescartada: item.cantidadDespachada,
                        cantidadTotal: item.cantidadTotal,
                        costo: item.costo,
                        precioVenta: item.precioVenta,
                        justificacion: item.justificacionPendiente,
                        nombreFarmacia: item.nombreFarmacia,
                        swDomicilio: item.swDomicilio,
                        descripcion_justificacion_pendiente: item.descripcion_justificacion_pendiente
                    }
                    formObject.descartados.push(descartado)
                } else {
                    pendiente = {
                        codigoProducto: item.codigoProducto,
                        codigoCum: item.codigoCum,
                        codigoProductoDespachado: "null",
                        iva: item.iva,
                        codigo_invima: item.codigo_invima,
                        fechaDispensacion: "null",
                        fechaPendiente: item.fechaDispensacion_o_pendiente,
                        cantidadPendiente: (item.cantidadDespachada),
                        cantidadTotal: item.cantidadTotal,
                        costo: item.costo,
                        precioVenta: item.precioVenta,
                        nombreFarmacia: item.nombreFarmacia,
                        swDomicilio: item.swDomicilio
                    }
                    formObject.pendientes.push(pendiente);
                }

            }


        }

        result = await this.__dividirEntrega(formObject, dispensados_x_numeracion, { ...datosAdicionales });
        if (result.length > 0) formulas_ordenadas = [...formulas_ordenadas, ...result];
        return formulas_ordenadas;
    }


    async __agregarPDF(formula) {
        try {
            let obj: any = {
                evolucion_id: formula.evolucion_id,
                tipoPacienteId: formula.tipoDocumento,
                pacienteId: formula.documentoId,
                pendientes: formula.esPendiente,
                serverUrl: formula.serverUrl,
                usuarioId: formula.usuarioId,
                autorizacion: 'autorizacion' in formula ?  formula.autorizacion : true
            }
            if('porDespacho' in formula ?  formula.autorizacion : true)
                obj = {...obj, bodegasDocId: formula.bodegas_doc_id, numeracion: formula.numeracion}
            var pdf = await this.listarMedicamentosDispensados(obj);

            // console.log(" pdf - base64 >>> ", pdf.base64);

            // throw {msg: 'ALTO!!!!!!!!!!!'};
            return pdf.base64;
        } catch (error) {
            throw error;
        }
    }

    async SincronizarFormulaDispensada(obj) {
        let formula = obj.formula;
        // console.log("\n\n\n\n\n\n\n datos >>>>>>>>>>>>>>>>>>> ", JSON.stringify(formula));
        formula.cabecera.pdf_dispensacion = await this.__agregarPDF({ ...formula.cabecera, ...obj});
        delete formula.cabecera.esPendiente;
        var sincronizacion = await this.__wsSincronizarFormulasDispensadas([formula]);
        return sincronizacion

    }

    async __wsSincronizarFormulasDispensadas(obj) {
        var url = UrlsExternas.DISPENSACION_HC.FORMULAS_DISPENSADAS;
        console.log('obj :::::::::::::::::::::', obj);
        var datos = {
            param: JSON.stringify(obj)
        };
        // console.log("\n\n\n\n\n\n\n datos >>>>>>>>>>>>>>>>>>> ", JSON.stringify(datos));
        console.log("url de cosmitet >>>>>", url);
        console.log("Datos >>>>>", obj);

        var ws_dispensation = {
            login: 'duana_dispensacion',
            password: 'duana_dispensacion',
            trace: 1
        };
        let respuestaWS: any = await this.soap.SOAPCall(url, `dispensacionFormulas`, datos, ws_dispensation);
        console.log("respuestaWS >>> ", respuestaWS);
        console.log("respuestaWS.return >>> ", respuestaWS.return);
        console.log("respuestaWS.message >>> ", respuestaWS.return.message);
        console.log("respuestaWS.return >>> ", respuestaWS.return.status);
        console.log("respuestaWS.message >>> ",);
        console.log("respuestaWS.return >>> ", respuestaWS.return.status['$value']);
        var result_log = {
            json_envio: JSON.stringify(obj),
            json_respuesta: JSON.stringify(respuestaWS)
        };

        await this.hcQuery.actualizar_logs_sincronizacion_dispensacion(result_log);
        await this.hcQuery.actualizar_sw_sincronizacion_dispensacion2(obj, '1');
        await this.hcQuery.actualizar_sw_sincronizacion_dispensacion3(obj, '1');
        let resonse = { msg: respuestaWS?.return?.message?.['$value'] || 'Se ha generado un error al sincronizar la dispensación.' }
        if (respuestaWS?.return?.status?.['$value'] == '1') {
            return { ...resonse, sinc: true, status: '1' };
        } else return { ...resonse, sinc: false, status: respuestaWS?.return?.status?.['$value'] || '0' };
    }

}

export default dispensacionHCHelper;
