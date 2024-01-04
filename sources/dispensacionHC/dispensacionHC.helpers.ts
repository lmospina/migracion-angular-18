import dispensacionHCQuery from './dispensacionHC.query';
import Global from '../../global_helpers/global.helpers';



class dispensacionHCHelper {

    hcQuery: dispensacionHCQuery;
    Glb: Global;

    

    constructor(){
        this.hcQuery= new dispensacionHCQuery();
        this.Glb = new Global();

    }

    async esFormulaFarmaciaApoyo(obj) {

        var esFormulaFarmaciaApoyo = await this.hcQuery.esFormulaFarmaciaApoyo(obj);
        console.log("esFormulaFarmaciaApoyo >> ", esFormulaFarmaciaApoyo);
        console.log("esFormulaFarmaciaApoyo.length >>>>> ",esFormulaFarmaciaApoyo.length);

        if (esFormulaFarmaciaApoyo.length==0) {
            return true;
        }
        else if ( esFormulaFarmaciaApoyo[0].usuario_id != null) {
            return true;
        }
        else {
            throw {msg: 'La formula ya esta asignada a una farmacia de apoyo.'};
        }
    }
    
    async listarFormulas(obj) {

        // console.log("OBJ en listarFormulas - helper >>> ", obj);

        var formulas = await this.hcQuery.esUsuarioFarmaciaApoyo(obj).then(async userFarmaciaApoyo => {
            console.log("userFarmaciaApoyo >>> ", userFarmaciaApoyo);


            obj.esUsuarioFarmaciaApoyo = userFarmaciaApoyo.length > 0 ? true : false;
            obj.farmacia_apoyo = (userFarmaciaApoyo.length > 0 ? userFarmaciaApoyo[0].farmacia_apoyo_id : null);

            console.log("OBJ en listarFormulas - helper >>> ", obj);


            if (obj.esUsuarioFarmaciaApoyo == true && obj.esListarSoloPendiente == false) {
                throw 'Error, no tiene los permiso requeridos ';
            }
            return await this.hcQuery.listarFormulas(obj);
        })


        return formulas;
    }

    async eliminarTemporalFormula(obj) {
        let trx = await this.hcQuery.knex.transaction();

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
    }
   
    async existenciasBodegas(obj) {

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

                fechaRegistro =new  Date( resultado[0].fecha_registro);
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

            var diferencia_dias = this.Glb.diferenciafechaActualMsDias(fechaDespacho);
            console.log("diferencia_dias>>>> ", diferencia_dias );
            console.log("obj.autorizado>>>> ", obj.autorizado );
            

            if (diferencia_dias > 23 || (obj.autorizado == 1 || obj.autorizado == "")) {
                console.log("*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>*>");
                
                return await this.hcQuery.existenciasBodegas(obj);
            } else {
                // throw { msg: 'La formula ya esta asignada a una farmacia de apoyo.' };
                console.log(">>>>>>>>>> 111111");
                
                return {status:204, resultado: resultado};
            }
        })

        return existencias_bodegas;
    }

    async temporalLotes(obj) {
        
        let trx = await this.hcQuery.knex.transaction();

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
            
            if (total > obj.cantidadSolicitada ) throw { msg: "La cantidad dispensada no debe ser mayor a la solicitada" };

            var parametrosConsultarProductoTemporal = {
                evolucion_id: obj.evolucion,
                lote: lote,
                fechaVencimiento: fechaVencimientoLote,
                codigoProducto: codigoProductoLote
            };
            return await this.hcQuery.consultarProductoTemporal(parametrosConsultarProductoTemporal, 0)

        }).then(async consultaProductoTemporal =>{
            console.log("consultaProductoTemporal >>>>>>> ", consultaProductoTemporal);
            
            if (consultaProductoTemporal.length>0) throw { msg: "El lote ya se encuentra registrado en temporal" };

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

    }

    async guardarTodoPendiente(obj)
    {
        let trx = await this.hcQuery.knex.transaction();

        var farmacia = { empresa: obj.empresaId, centro_utilidad: obj.centroUtilidadId, bodega: obj.bodegaId };
        var parametrosGenerarDispensacion = { evolucion_id: obj.evolucion_id,  tipoFormula: obj.tipoFormula.id, usuario: obj.usuarioId, farmacia: farmacia, numero_recetario: obj.numero_recetario};



        var numeroFormula;
        var tipoFormulaEvolucion;

        var todoPendientne = await this.hcQuery.consultarNumeroFormula(obj).then(async NumeroFormula => {
            console.log("numeroFormula >>>>", NumeroFormula );
            
            numeroFormula = NumeroFormula[0].formula_id;
            tipoFormulaEvolucion = NumeroFormula[0].tipo_formula;

            return await this.hcQuery.consultarProductoTemporal(obj, 1);
            
        }).then(async productoTemporal =>{
            console.log("productoTemporal >>>>", productoTemporal );

            if (productoTemporal.length > 0) {
                throw { msg: "La formula no puede quedar -Todo pendiente- por que contiene temporales." };
            } else {
                return await this.hcQuery.actualizarEstadoFormula(parametrosGenerarDispensacion, trx);
            }
            
        }).then(estadoFormulaActualizado=>{
            console.log("estadoFormulaActualizado >>>>", estadoFormulaActualizado );

            if (estadoFormulaActualizado.rowCount > 0) {
                throw { msg: "Error al actualizar el estado de la formula" };
            } else {
                return this.__guardarTodoPendiente(parametrosGenerarDispensacion, trx);
            }

        }).then(async pendienteGuardado =>{
            console.log("pendienteGuardado >>>>>>>> ", pendienteGuardado);
            
            
            return await this.hcQuery.consultarUltimaEntregaFormula(parametrosGenerarDispensacion);
            
        }).then(async ultimaEntregaFormula =>{
            console.log("ultimaEntregaFormula >>>>>>>> ", ultimaEntregaFormula);

            if ((ultimaEntregaFormula[0].numeroentrega === 0 && ultimaEntregaFormula[0].sw_pendiente === 2 )|| tipoFormulaEvolucion === '0') {

                return await this.hcQuery.actualizarTipoFormula(parametrosGenerarDispensacion, trx);

            } else {
    
                return true;
            }
        }).then(async resultado =>{
            console.log("actualizarTipoFormula >>>>>>>>>>>> ", resultado);
            

            return await this.hcQuery.validarDomicilios(obj);
            
        }).then(async domicilio =>{
            console.log("resultado >>>>>>>>>>>> ", domicilio);

            obj.tieneDomicilios = (domicilio.length > 0?true:false);
            obj.conPendientesEstado = 1;

            console.log("obj --------------->>>>>>>>>>>> ", obj);
            return await this.hcQuery.handleDomicilios(obj, trx);

        }).then(async resultado =>{
            console.log("############### >>> ",resultado);
            
           
            var respons = {
                dispensacion: numeroFormula,
                evolucionId: obj.evolucion_id,
                tipoIdPaciente: obj.tipoIdPaciente,
                pacienteId: obj.pacienteId,
            }

            return respons;

        })


        // console.log("obj en guardarTodoPendiente >>>> ", obj);
        trx.commit();
        return todoPendientne;
    }

    async __guardarTodoPendiente(obj, transaccion: any = null)
    {
        var parametrosActualizarDispensacionEstados = { evolucion: obj.evolucion_id, conPendientes: 2, actualizarCampoPendiente: 1, farmacia: obj.farmacia };
        var todoPendiente = await this.hcQuery.listarMedicamentosPendientes(obj).then(async medicamentosPendientes => {
            console.log("medicamentosPendientes >>>>>>> ", medicamentosPendientes);
            return await this.__insertarPendientesPorDispensar(medicamentosPendientes, obj.evolucion_id, 1, obj.usuario, transaccion);
        }).then(async cantiaddadProducotsInsertados =>{
           
            console.log("cantiaddadProducotsInsertados >>>>>>>>>>> ",cantiaddadProducotsInsertados);

            if (obj.numero_recetario != null && obj.numero_recetario != undefined) {
                return await  this.hcQuery.actualizarnumeroRecetario(obj);
            } else {
                return true
            }
        }).then(async resultado =>{
            console.log("actualizarnumeroRecetario >>>>>>>>>>> ",resultado);

            return await  this.__actualizarDispensacionEstados(parametrosActualizarDispensacionEstados, transaccion);
        })


        console.log("todoPendiente >>>> ", todoPendiente);
        return todoPendiente;

    }

    async __insertarPendientesPorDispensar(productos, evolucion_id, todoPendiente, usuario, transaccion: any = null)
    {
        var rowCount = 0;
        productos.forEach(async producto => {
            console.log("producto >>>>>>> ", producto);
            console.log("typeof producto.total >>>>>>> ", typeof producto.total);
            console.log("sera >>>>>>> ", producto.total>0);
            
            if (producto.total>0) {
                rowCount += 1;
                await this.hcQuery.insertarPendientesPorDispensar(producto, evolucion_id, todoPendiente, usuario, transaccion);
            }

            
        });
        return rowCount;
    }

    async __actualizarDispensacionEstados(parametrosActualizarDispensacionEstados, transaccion: any = null )
    {
       var  resultado = await this.hcQuery.actualizarDispensacionEstados(parametrosActualizarDispensacionEstados, transaccion).then( async dispansacionEstadosActualziados =>{

       
           if (parametrosActualizarDispensacionEstados.actualizarCampoPendiente ===0) {
            return await this.hcQuery.numeroEntregaBodegasDocumentos(parametrosActualizarDispensacionEstados, transaccion);
               
           } else {
               return true;
           }
        })

        return resultado;
    }


    async dispensacionNormal(obj)
    {
        let trx = await this.hcQuery.knex.transaction();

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
        
        var formato = 'YYYY-MM-DD';

        var parametrosReformular = {
            variable: obj.variable, 
            filtroBusqueda: obj.evolucion_id,
            tipoBusqueda: 'EV' , 
            empresa: obj.empresaId,
            bodega: obj.bodegaId,
            observacion: obj.observacion, 
            tipoVariable: 0, 
            usuarioId: obj.usuarioId
        };

        var dispensacion = await this.hcQuery.consultarNumeroFormula(obj).then(async NumeroFormula => {
            console.log("resultado consultarNumeroFormula -->>> ", NumeroFormula);
            
          
            numeroFormula = NumeroFormula[0].formula_id;
            tipoFormulaEvolucion = NumeroFormula[0].tipo_formula;
            return await this.hcQuery.listarFormulas(parametrosReformular);
        }).then(async formula =>{
            console.log("resultado listarFormulas -->>> ", formula);
            

            if ( formula.length > 0) {
                planId = formula[0].plan_id;
                return await this.hcQuery.estadoParametrizacionReformular(parametrosReformular);
            }
            else {
                throw {msg: 'Consulta sin resultados .'};
            }
        }).then (async estadoParametrizacion =>{
            console.log("resultado estadoParametrizacionReformular -->>> ", estadoParametrizacion);

            if (estadoParametrizacion.length > 0) {
                var parametroBodegaDocId = { variable: "documento_dispensacion_" + obj.empresaId + "_" + obj.bodegaId, tipoVariable: 1, modulo: 'Dispensacion' };
                variableParametrizacion = estadoParametrizacion[0].valor;

                return await this.hcQuery.estadoParametrizacionReformular(parametroBodegaDocId);
                
            } else {
                throw {msg: 'Variable reformular no se encontro'};
            }
        }).then (async estadoParametrizacion =>{

            if (estadoParametrizacion.length > 0) {
                bodegasDocId = estadoParametrizacion[0].valor;
                return await this.hcQuery.consultarProductoTemporal(obj,1);
                
            } else {
                throw {msg: 'El id del documento de bodega no se encuentra parametrizado'};
            }
        }).then (async productoTemporal =>{
            console.log("productoTemporal >>>> .", productoTemporal);
            

            if (productoTemporal.length > 0) {
                temporales = productoTemporal;
                return await this.hcQuery.bloquearTabla();
                
            } else {
                throw {msg: 'No hay temporales separados    '};
            }
        }).then (async resultado=>{

            return await this.hcQuery.asignacionNumeroDocumentoDespacho({ bodegasDocId: bodegasDocId }, trx);
            
        }).then (async resultado=>{
            
            numeracion = resultado[0].numeracion;
            return await this.hcQuery.consultarUltimaEntregaFormula({ evolucion_id: obj.evolucion_id, numeroEntregaActual: 0 });
        }).then (async resultado=>{

            if (resultado[0].numeroentrega === 1) {
                actualizarFechaUltimaEntrega = 1;
            } else {
                actualizarFechaUltimaEntrega = 0;
            }
            console.log("!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!");
            

            //!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
            return {fechaMaxima: "2024-02-22"};
            //!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!

        }).then (async resultado=>{

            if(temporales.length > 0){
            
                var parametrosGenerarDispensacion=
                    {
                        parametro1:{ bodegasDocId:bodegasDocId, 
                            numeracion: numeracion, 
                            observacion: obj.observacion, 
                            numero_recetario:obj.numero_recetario, 
                            estadoPendiente:0,
                            usuario: obj.usuarioId,
                            evolucion: obj.evolucion_id,
                            todoPendiente: 0,
                            fechaEntrega: fechaEntrega, 
                            fechaMinima:fechaMinima, 
                            fechaMaxima:resultado.fechaMaxima,
                            actualizarFechaUltimaEntrega: actualizarFechaUltimaEntrega,
                            sw_domicilio: obj.sw_domicilio
                        },
    
                        parametro2:{
                            temporales: temporales, 
                            usuario:obj.usuarioId, 
                            bodegasDocId:bodegasDocId, 
                            numeracion:numeracion, 
                            planId: planId,
                            sw_domicilio: obj.sw_domicilio
                        }
                    };

                    return await this.__generarDispensacionFormula(parametrosGenerarDispensacion,trx);
                } else {
                    throw {msg: 'No se genero la dispensacion'};
                }



        
                
        
        
        
        
        
        
        
        
        
        
        
        
        
        
        
        
        
        return true;
        
        
        }).then (async resultado=>{
            return await this.hcQuery.consultarUltimaEntregaFormula({ evolucion_id: obj.evolucion_id, numeroEntregaActual: 1 });
        }).then (async resultado=>{
            

            console.log("---------------- veamos el resultado de la consultarUltimaEntregaFormula >>>>>>>>>> ", resultado);
            

            if (resultado[0].numeroentrega === 1 || tipoFormulaEvolucion === '0') {
                return await this.hcQuery.actualizarTipoFormula({ evolucion_id: obj.evolucion_id, tipoFormula: obj.tipoFormula.id }, trx);                
            } else {
                
            }

        }).then (async resultado=>{
            return await this.hcQuery.validarDomicilios(obj);
            
        }).then (async validacionDomicilio=>{
            console.log("\n\n\n\n\n\n\n\n veamos el domicilio---------- ", validacionDomicilio);

            if (validacionDomicilio.length>0) {
                
            } else {
                
            }

        }).then (async resultado=>{
            
          trx.rollback();

            return true;
        })

        trx.rollback();


        return dispensacion;
        
    }

    async __generarDispensacionFormula(obj, transaccion: any = null )
    {
        var dispensacion= await this.hcQuery.insertarBodegasDocumentos(obj.parametro1,transaccion).then(fecha_registro=>{
           
            const fecha = new Date(fecha_registro[0].fecha_registro);
            const opcionesFecha: Intl.DateTimeFormatOptions = { year: 'numeric', month: '2-digit', day: '2-digit' };
            const opcionesHora: Intl.DateTimeFormatOptions = { hour12: true, hour: '2-digit', minute: '2-digit', second: '2-digit' };
            const fechaFormateada = `${fecha.toLocaleDateString('en-US', opcionesFecha)} ${fecha.toLocaleTimeString('en-US', opcionesHora)}`;
            console.log("fecha_registro---------------- >>> ", fechaFormateada);
            obj.parametro1.fechaFormateada; 

            
            // var fechaToday = new
        });
        
        return dispensacion
    }

}

export default dispensacionHCHelper;