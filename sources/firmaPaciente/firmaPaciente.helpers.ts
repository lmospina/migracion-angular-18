// const { subDays, format } = require('date-fns');
import { subDays, format, isWeekend } from 'date-fns';
import Holidays from "date-holidays";
import firmaPacienteQuery from './firmaPaciente.query';
import dispensacionHCQuery from '../dispensacionHC/dispensacionHC.query';
import AuthenticationHelper from '../authentication/authentication.helpers';
import Global from '../../global_helpers/global.helpers';
import Cnts from '../../lib/Constants';
import Soap from '../../global_helpers/soap.helpers';
import UrlsExternas from '../../lib/UrlsExternas';
import { log } from 'console';
import PlanillasDespachoQuery from '../planillasDespacho/planillasDespacho.query';
// import Settings from 'lib/Settings';



class firmaPacienteHelper {

    fpQuery: firmaPacienteQuery;
    hcQuery: dispensacionHCQuery;
    pdQry: PlanillasDespachoQuery;
    Authentication: AuthenticationHelper;
    Glb: Global;
    Cnts = Cnts;
    Settings: any;
    soap: Soap;




    constructor(){
        this.fpQuery= new firmaPacienteQuery();
        this.hcQuery= new dispensacionHCQuery();
        this.pdQry= new PlanillasDespachoQuery();
        const Authentication = new AuthenticationHelper();
        this.Glb = new Global();
        this.soap = new Soap();

        // this.Settings = Settings;

    }


    async buscarFormula (obj)
    {
        
            let evolucion = null;
            let formulas_id = null;
            let tipo_formula_hc = null;
            let entrega = JSON.parse(obj.entrega);
            let entrega_especifica = (entrega).length !== 0;

            var formula = await this.fpQuery.buscarFormula(obj);
            console.log("formula >>>>>>>>> ", formula);
            if (formula.length == 0) throw {msg: 'No se encontró la formula.'};
            evolucion = formula[0].evolucion_id;

            /**
             * obtenemos las formulas id de la formula ya que cada entrega tiene una formula_id diferente 
             * y qutimaos los duplicados
             */
            formulas_id = [...new Set(formula.map(item => item.numero_formula))];
            console.log("formulas_id >>>>>>>>> ", formulas_id);

            tipo_formula_hc = formula[0].tipo_formula_hc;

            /**
             * obtiene las entregas dependientedo si es hc o externa
             */
            var lista_entregas = (obj.tipoBusqueda != 'FE')? await this.fpQuery.listar_entregas({entrega_especifica, ...entrega, evolucion_id: evolucion})
                                                            :await this.fpQuery.listar_entregas_formulacion_externa({entrega_especifica, ...entrega, formula_id: formulas_id});

            entrega = (entrega_especifica)? entrega: lista_entregas[0];

            // console.log("\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n");
            // console.log(" obj >>>>>>>>>> ", obj);
            // console.log(" entrega >>>>>>>>>> ", entrega);
            // console.log(" entrega_especifica >>>>>>>>>> ", entrega_especifica);
            // console.log(" lista_entregas >>>>>>>>>> ", lista_entregas);
            // console.log("\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n");
            
            var productosDispensados =await this.fpQuery.obtenerDetalleEntrega({tipoBusqueda: obj.tipoBusqueda, ...entrega});
            if (productosDispensados.length == 0) throw {msg: 'No se pudo obtener el detalle de la entrega.'};


            var firma = await this.fpQuery.validarFirma({...obj, formula_id: entrega.formula_id, 
                evolucion_id: evolucion,
                bodegas_doc_id:  productosDispensados[0].bodegas_doc_id,
                numeracion:  productosDispensados[0].numeracion,
                tipo_formula_hc
            });
            console.log("firma >>>>>>>>>>>>>>>>> ", firma);
            
            let dataurl = (firma.length> 0)? firma[0].dataurl : null;

            return {
                cabecera: {...formula[0], dataurl},
                lista_entregas,
                mostrarFormAutorizacion: formula[0].necesita_autorizacion,
                detalle: productosDispensados
            }

    }

    async __detalleFormulaExterna (obj)
    {

        try {
            // imprimir_actual
            // formula_id

            /**
             * !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
             * MOMENTANIO YA QUE NO ESTA EL MODULIO DE EXTERNA
             * APENAS ESTE, TOMAR EL  METEDOlistarMedicamentosEsmXLote
             * DEL ARCHIVO QUERY DE EXTERNA.
             * !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
             */
            var detalleExterna = await this.fpQuery.listarMedicamentosEsmXLote({
                formula_id: obj.numero_formula,
                imprimir_actual: false
            });
            // console.log("formula >>>>>>>>> ", detalleExterna);

            var detallePendienteExterna = await this.fpQuery.obtenerPendientesEnt({formula_id: obj.numero_formula});
            // console.log("detallePendienteExterna >>>>>>>>> ", detallePendienteExterna);

            detalleExterna = (detallePendienteExterna.length > 0) ? detallePendienteExterna : detalleExterna;
            return detalleExterna;
        } catch (error) {
            console.log("error >>>>>>>>>>>>>>> ", error);
            throw { msg: 'Error al listar el detalle de la formula.' };
            
        }
    }

    async ingresarNovedadEntrega(obj)
    {

        try {

        console.log("obj ingresarNovedadEntrega >>>> ", obj);

            var formulas = await this.fpQuery.ingresarNovedadEntrega(obj);

            var parametrosSms = {
                evolucion_id: ('evolucion_id' in obj)? obj.evolucion_id:null ,
                formula_id: obj.formula_id,
                telefono: obj.telefono,
                nombre: obj.nombre,
                id_estado_sms: 3,
                tipo_formula_hc: obj.tipo_formula_hc
            }

            if (obj.entrega_exitosa) {
                var enviarSms = await this.__enviarNotificacionSms(parametrosSms);
            }
            // throw { msg: 'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX.' };

            return true;

        } catch (error) {
            console.log("error >>>>>>>>>>>>>>> ", error);
            throw { msg: 'Error al listar el detalle de la formula.' };
            
            
        }

    }

    async __enviarNotificacionSms(parametrosSms){
        let estado = parametrosSms.sw_domicilio ? 5 : 2
        let mensaje;
        parametrosSms.telefono = [`57${parametrosSms.telefono}`];


        let resultado = await this.pdQry.obtenerParametrosSms()
        let parametros = resultado[0];

        await this.hcQuery.actualizarEstadoPendienteSms({evolucionId: parametrosSms.evolucion_id, estado, ...parametrosSms})

        let password = await this.Glb.decryptPassword(parametros.contrasena)



         mensaje = `DUANA & CIA: Sr.(a) ${parametrosSms.nombre}`;
        if(parametrosSms.id_estado_sms == 3){
            mensaje = mensaje + parametros.mensaje_no_entregado
        }else if(parametrosSms.id_estado_sms == 4){
            mensaje = mensaje + parametros.mensaje_entregado 
        }
        // console.log("parametrosSms >>>>>>>>>>>>>>>> ", parametrosSms);
        
        // console.log("mensaje >>>>>>>>>>>>>>>>>>>>>>>> ", mensaje);
        
        let responseSms = await this.Glb.envioSMS(parametros.url_api, parametros.usuario, password, parametros.remitente, parametrosSms.telefono, mensaje);

        await this.pdQry.insertarLogSMS({formula_id: parametrosSms.formula_id, celular: parametrosSms.telefono, respuesta_servicio: responseSms, mensaje: mensaje})

        return responseSms
    }

    async guardarFirma (obj)
    {
        try {
            
            // var productosDispensados = (obj.tipo_formula_hc) ? await this.hcQuery.listarUltimaDispensacionFormula({ evolucion_id: obj.evolucion_id, ultimoDespacho: true })
            //     : await this.__detalleFormulaExterna({ numero_formula: obj.numero_formula });
            console.log("obj >>>>>>>>>>>>>>>>> ", obj);


            const peso_firma = await this.__getBase64Size(obj.firma);
              console.log(`Peso:`,peso_firma.kb );
              console.log(`Peso:`,JSON.stringify(peso_firma) );

            if (peso_firma.kb < 5) throw {msg: 'Por favor, escribe una observación coherente (no uses solo puntos o símbolos).'};

            
            // throw { msg: 'ALV!!!!!!!!!!!!!!!!!!!!' };


            let tipoBusqueda = !(obj.tipo_formula_hc )?'FE':'EV';
            let formulaRef =(obj.tipo_formula_hc)? obj.evolucion_id: obj.numero_formula;
            let entrega = obj.entrega;
            // let entrega_especifica = (entrega).length !== 0;
            
            // var lista_entregas = (obj.tipoBusqueda != 'FE')? await this.fpQuery.listar_entregas({entrega_especifica, ...entrega, evolucion_id: formulaRef})
            //                                                 :await this.fpQuery.listar_entregas_formulacion_externa({entrega_especifica, ...entrega, formula_id: formulaRef});

            // lista_entregas = 


            var productosDispensados =await this.fpQuery.obtenerDetalleEntrega({tipoBusqueda, ...entrega});

            console.log("productosDispensados >>>>>>>>>>>>>>> ", productosDispensados);
            if (productosDispensados.length == 0) throw {msg: 'No pudo obtener el detalle de la entrega.'};
                
                
            var bodegasDocId = productosDispensados[0].bodegas_doc_id;
            var numeracion = productosDispensados[0].numeracion;
            var esEntregaPendientes = productosDispensados[0].entrega == 'Pendientes';

            console.log("before of obj >>>>>>>>>>> ", obj);

            var firma = await this.fpQuery.validarFirma({ 
                formula_id: formulaRef, 
                evolucion_id: formulaRef,
                bodegas_doc_id:  bodegasDocId,
                numeracion:  numeracion,
                tipo_formula_hc: obj.tipo_formula_hc,
            });
            
            console.log("firma >>>>>>>>>>>>>>> ", firma);

            if (firma.length > 0) throw {msg: 'La dispensacion ya se encuentra firmada.'};

            var info = {
                logo: '',
                fecha_registro: new Date().toISOString().split('T')[0],
                ...obj
            };

            console.log("info >>>>>> ",info);
            
            var parametrosPdf = {
                productosDispensados: productosDispensados,
                serverUrl: obj.serverUrl,
                info: info,
                archivoHtml: 'libre_acceso.html',
                reporte: "Autorizacion_libre_acceso"
            };

            var pdf_autorizacion = await this.__generarPdf(parametrosPdf);
            console.log("pdf_autorizacion >>>>>>>>>>>>>>>> ",pdf_autorizacion);

            // obj = (obj.necesita_autorizacion == true)? {...obj, pdf_autorizacion}:{...obj, pdf_autorizacion: null};
            obj = {
                ...obj,
                bodegasDocId,
                numeracion,
                pdf_autorizacion: (obj.necesita_autorizacion == true)? pdf_autorizacion: null
            }
            // throw { msg: 'ALV!!!!!!!!!!!!!!!!!!!!' };
            
            var guardarFirma = await this.fpQuery.guardarFirma(obj);
            console.log("guardarFirma >>>>>>>>>>>>>>>>>>>>>> ", guardarFirma);
            
            if (guardarFirma.length == 0) throw {msg: 'No se pudo guardar la firma.'};

            let parametrosSms = {
                telefono: obj.numero_telefono || '', 
                nombre: obj.nombre_paciente,
                formula_id: obj.numero_formula,
                evolucion_id: obj.evolucion_id? obj.evolucion_id : null,
                id_estado_sms: 4,
                tipo_formula_hc: obj.tipo_formula_hc
            };

            console.log("parametrosSms >>>>>>>>>>>  ", parametrosSms);
            
            if (esEntregaPendientes &&  !!(obj.numero_telefono)) {
                var enviarSms = await this.__enviarNotificacionSms(parametrosSms);
            }

            if (obj.necesita_autorizacion == true ) {
                return { result: true, pdf_autorizacion: pdf_autorizacion.payload };
            } else {
                return { result: true };
            }

        } catch (error) {
            console.log("error >>>>>>>>>>>>>>> ", error);
            var msg = (error != null)? error['msg']:'Error al guardar la firma.'
            throw { msg };

        }
    }


    async __generarPdf(datos) {

        let info = {
            name: this.Glb.ramdom(10) + "_" + this.Glb.dateFrmt1(new Date()),
            // htmlUrl: './sources/pedidosFarmacias/reports/pedido.html',
            htmlUrl: './sources/firmaPaciente/reports/' + datos.archivoHtml,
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


    async __getBase64Size(base64String) {
        // Eliminamos el encabezado si existe (data:image/png;base64,...)
        const stringWithoutHeader = base64String.split(',')[1] || base64String;
        
        // Calculamos la longitud real considerando el padding (=)
        const padding = (stringWithoutHeader.endsWith('==')) ? 2 : (stringWithoutHeader.endsWith('=') ? 1 : 0);
        const sizeInBytes = (stringWithoutHeader.length * (3 / 4)) - padding;
        
        return {
          bytes: sizeInBytes,
          kb: sizeInBytes / 1024,
          mb: sizeInBytes / (1024 * 1024)
        };
      }
      
    //   // Uso:
    //   const peso = getBase64Size("data:image/png;base64,iVBORw0KGgoAAAANSUh...");
    //   console.log(`Peso: ${peso.kb.toFixed(2)} KB`);
    

    

}

export default firmaPacienteHelper  ;
