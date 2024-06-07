import PlanillasDespachoQuery from './planillasDespacho.query';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import ordenCompraQuery from './../ordenesCompra/ordenesCompra.query'
import GlobalQry from './../global/global.query';
import { glob } from '../../global_helpers/glob';
import TercerosQry from './../terceros/terceros.query';
import ValidacionDespachosQuery from '../validacionDespachos/validacionDespachos.query';
import documentoBodegasQuery from '../documentosbodegas/documentosBodegas.query';
import pedidosFarmaciasQuery from '../pedidosFarmacias/pedidosFarmacias.query';

class PlanillasDespachoHelper {
    pdQuery: PlanillasDespachoQuery;
    Error: Error;
    Glb: Global;
    ocQry: ordenCompraQuery;

    constructor() {
        this.pdQuery = new PlanillasDespachoQuery();
        this.Error = new Error();
        this.Glb = new Global();
        this.ocQry = new ordenCompraQuery()
    }

    gblQry(): GlobalQry { return new GlobalQry(); }
    tcrQry(): TercerosQry { return new TercerosQry(); }
    vdQry(): ValidacionDespachosQuery { return new ValidacionDespachosQuery(); }
    dbQuery(): documentoBodegasQuery { return new documentoBodegasQuery(); }
    pdfQuery(): pedidosFarmaciasQuery { return new pedidosFarmaciasQuery(); }

    async ConsultarIdPlanilla(data:any){
        const result = await this.pdQuery.ConsultarIdPlanilla(data);
        if(result.error) throw {error:true,  msg: 'Error al consultar la planilla'};
        return result.payload.length ?  result.payload[0].inv_planillas_despacho_id : null;
    }

    async consultarPlanillaDespacho(planillaId:string|number){
        const result = await this.pdQuery.consultarPlanillaDespacho(planillaId);
        if(result.error) throw {error:true,  msg: 'Error al consultar planilla'};
        if(!result.payload.length) throw {error:true,  msg: 'No se encontro la planilla'};
        return result.payload[0];
    }

    async consultarDocumentosPlanillaDespacho(planillaId:string|number, terminoBusquda:string|number){
        const result = await this.pdQuery.consultarDocumentosPlanillaDespacho(planillaId, terminoBusquda);
        if(result.error) throw {error:true,  msg: 'error al consultar los documentos'};
        return result;
    }

    async reportePlanillaDespachoPedido(data: any){
        let tipoPlanilla = '';
        let estado = '';
        let planillaId = await this.ConsultarIdPlanilla(data);
        if(!planillaId) throw {error:true,  msg: 'No cuenta con planilla de despacho'};
        let planilla = await this.consultarPlanillaDespacho(planillaId);
        let documetos = await this.consultarDocumentosPlanillaDespacho(planillaId, '');


        let datos = [];
        documetos.forEach(function (documento) {
            let clienteSede = documento.descripcion_destino;
            if (documento.descripcion_sede !== null && documento.descripcion_sede !== '')
                clienteSede = documento.descripcion_sede;
            if (datos[clienteSede])
                datos[clienteSede].push(documento);
            else
                datos[clienteSede] = [documento];
        });

        let docs = [];
        for (var z in datos) {
            var direccion = datos[z][0].direccion_destino;
            if (datos[z][0].direccion_sede !== '')
                direccion = datos[z][0].direccion_sede;
            docs.push({tercero: z, ciudad: datos[z][0].ciudad, direccion: direccion, detalle: datos[z]});
        }

        if (planilla.tipo_planilla === 'M') {
            tipoPlanilla = "MEDICAMENTOS";
        } else if (planilla.tipo_planilla === 'I') {
            tipoPlanilla = "INSUMOS";
        } else if (planilla.tipo_planilla === 'N') {
            tipoPlanilla = "NUTRICION";
        }

        planilla.tipo_planilla = tipoPlanilla;

        if (planilla.estado === '0') {
            estado = "ANULADA";
        } else if (planilla.estado === '1') {
            estado = "ACTIVA";
        } else if (planilla.estado === '2') {
            estado = "DESPACHADA";
        }

        planilla.estado_planilla = estado;



        let logo = await this.Glb.imgageToBase64(process.cwd() + '/src/assets/img/logocliente.png');
        let info = {
            name: this.Glb.ramdom(10)+"_"+this.Glb.dateFrmt1(new Date()),
            htmlUrl: './sources/planillasDespacho/reports/planillaDespacho.html',
            helpers: {formatMoney: this.Glb.formatMoney,
                count: function (param) {
                    return param.length;
                },

                total_cajas: function (datos) {
                    var total_cajas = 0;
                    datos.forEach(function(obj) {
                        total_cajas += obj.cantidad_cajas;
                    });
                    return total_cajas;
                },

                total_neveras: function(datos) {
                    var total_neveras = 0;
                    datos.forEach(function(obj) {
                        total_neveras += obj.cantidad_neveras;
                    });
                    return total_neveras;
                },

                total_bolsas: function (datos) {
                    var total_bolsas = 0;
                    datos.forEach(function(obj) {
                        total_bolsas += obj.cantidad_bolsas;
                    });
                    return total_bolsas;
                },

                /****************/
                getSubTotal: function (data) {
                  var result = 0;
                  data.items.forEach(function (i) { result += i.price * i.quantity; });

                  return result;
                },

                getTotal: function (data) {
                  var result = 0;
                  data.items.forEach(function (i) { result += i.price * i.quantity; });

                  return result * 0.95;
                },

                getTaxes: function (data) {
                  var result = 0;
                  data.items.forEach(function (i) { result += i.price * i.quantity; });

                  return result * 0.05;
                }
            },
            fechaActual: this.Glb.dateFrmt2(new Date()),
            makeHtml: true,
            nombreUsuario: data.nombreUsuario,
            serverUrl: data.serverUrl,
            margin: '0px',
            header: {
                height: '110px'
            },
            footer: {
                contents: {
                    default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>{{page}}/{{pages}}</p>`
                }
            },

            planilla,
            documentos: docs,
            logo
        };

        const obj = {
            name: info.name,
            html: info.htmlUrl,
            data: { info },
            helpers: info.helpers,
            makeHtml: info.makeHtml
        };

        // {
        //     planilla_despacho: planilla_despacho,
        //     documentos_planilla: documentos,
        //     usuario_imprime: req.session.user.nombre_usuario,
        //     serverUrl:
        //     req.protocol + '://' + req.get('host') + "/"
        // }
        console.log('idPlanilla ***********************************', obj);
        const response = await this.Glb.generatePdf(obj);
        console.log('response **********************************',response, planilla);

        return response;

    }


    async listarTransportadoras(obj:any){
        let result = await this.ocQry.listarTransportadoras(obj.obj)
        return result
    }

    async listarCentrosUtilidadbodega(obj:any){
        let gblQry:GlobalQry = this.gblQry();

        var parametros = {
            terminoBusqueda: (obj.terminoBusqueda === undefined) ? '' : obj.terminoBusqueda
        };

        let response = await gblQry.listarCentrosUtilidadbodega(parametros)
        return response
    }    
    
    async listarClientesCiudad(obj:any){
        let trcQry:TercerosQry = this.tcrQry();
        
        var parametros = {
            empresaId:obj.empresaId, 
            paisId: obj.paisId,
            departamentoId: obj.departamentoId,
            ciudadId: obj.ciudad_id,
            terminoBusqueda:(obj.terminoBusqueda === undefined) ? '' : obj.terminoBusqueda,      
            estado : (!obj.estado) ? '0': obj.estado
        };
        
        let response = await trcQry.listarClientesCiudad(parametros)
        return response
    }
    
    async listarDocumentosOtrasSalidas(obj:any){
        let vdQry:ValidacionDespachosQuery = this.vdQry();

        var parametros = {
            terminoBusqueda: (obj.terminoBusqueda === undefined) ? '' : obj.terminoBusqueda
        };

        let response = await vdQry.listarDocumentosOtrasSalidas(parametros)
        return response
    }

    async documentosDespachosPorFarmacia(obj:any){
        var parametros = {
            empresa_id: obj.empresaId,
            farmacia_id: obj.farmacia_id,
            centro_utilidad_id: obj.centro_utilidad_id,
            termino_busqueda: (obj.termino_busqueda === undefined) ? '' : obj.termino_busqueda,
            estadoListarValidacionDespachos: (obj.estadoValidarDespachos === undefined) ? 0 : obj.estadoValidarDespachos
        };
        let response = await this.pdQuery.documentosDespachosPorFarmacia(parametros)
        return response
    }
    
    async documentosDespachosPorCliente(obj:any){
        var parametros = {
            empresa_id: obj.empresaId,
            tipo_id: obj.tipo_id,
            tercero_id: obj.tercero_id,
            termino_busqueda: (obj.termino_busqueda === undefined) ? '' : obj.termino_busqueda,
            estadoListarValidacionDespachos: (obj.estadoValidarDespachos === undefined) ? 0 : obj.estadoValidarDespachos
        };
        let response = await this.pdQuery.documentosDespachosPorCliente(parametros)
        return response
    }

    async listarNumeroPrefijoOtrasSalidas(obj:any){
        let vdQry:ValidacionDespachosQuery = this.vdQry();

        var parametros = {
            terminoBusqueda: (obj.terminoBusqueda === undefined) ? '' : obj.terminoBusqueda,
            prefijo: obj.prefijo
        };

        let response = await vdQry.listarNumeroPrefijoOtrasSalidas(parametros)
        return response
    }
    
    async listarFarmaciasTerceros(obj:any){
        let gblQry:GlobalQry = this.gblQry();

        var parametros = {
            terminoBusqueda: (obj.terminoBusqueda === undefined) ? '' : obj.terminoBusqueda
        };

        let response = await gblQry.listarFarmaciasTerceros(parametros)
        return response
    }
    
    async listarCentrosUtilidadbodegaClientes(obj:any){
        let gblQry:GlobalQry = this.gblQry();
        
        var parametros = {
            empresaId: obj.empresaId,
            terminoBusqueda: (obj.terminoBusqueda === undefined) ? '' : obj.terminoBusqueda
        };
        
        let response = await gblQry.listarCentrosUtilidadbodegaClientes(parametros)
        return response
    }
    
    async listarFarmaciasTercerosBodegas(obj:any){
        let gblQry:GlobalQry = this.gblQry();
    
        var parametros = {
            terminoBusqueda: (obj.terminoBusqueda === undefined) ? '' : obj.terminoBusqueda
        };
    
        let response = await gblQry.listarFarmaciasTercerosBodegas(parametros)
        return response
    }

    async consultarCantidadCajaNevera(data:any){
        var esPlanillas = data.esPlanillas || false;
        var obj = {
            empresaId: data.empresaId,
            prefijo: data.prefijo,
            numero: data.numero,
            tipo: 0,
            esPlanillas: esPlanillas,
            totalCajas: 0,
            totalNeveras: 0,
            totalBolsas: 0
        };
        let resultado = await this.pdQuery.consultarCantidadCajaNevera(obj)
        obj.totalCajas = (resultado.length > 0) ? resultado[0].total_cajas : 0;
        obj.totalNeveras = (resultado.length > 0) ? resultado[0].total_neveras : 0;
        obj.totalBolsas = (resultado.length > 0) ? resultado[0].total_bolsas : 0;
        return obj
    }

    async ingresar_planilla_despacho(obj: any, trxn = null){
        let trx = trxn ? trxn : await this.pdQuery.knex.transaction();
        glob.trx = trx;

        var parametros = {
            transportador_id: obj.transportador_id,
            nombre_conductor: obj.nombre_conductor,
            observacion: obj.observacion,
            numero_guia_externo: obj.numero_guia_externo,
            numero_placa_externo: obj.numero_placa_externo,
            tipo_planilla: obj.tipo_planilla,
            usuario_id: obj.usuarioId
        };

        let result = await this.pdQuery.ingresar_planilla_despacho(parametros, trx)
        if(!trxn) trx.commit();
        return result
    }

    async ingresar_documentos_planilla(obj: any, trxn = null){
        let trx = trxn ? trxn : await this.pdQuery.knex.transaction();
        glob.trx = trx;

        // 0 Farmacias, 1 Clientes, 2 Otras empresas
        let tablas = ["inv_planillas_detalle_farmacias", "inv_planillas_detalle_clientes", "inv_planillas_detalle_empresas"];
        let tabla = tablas[obj.tipo]

        let empresa_id = obj.empresa_id;
        let prefijo = obj.prefijo;
        let numero = obj.numero;
        let estado_pedido = ''; // 3 => En zona despacho, 9 => en zona con pdtes
        let responsable = null;
        let usuario_id = obj.usuarioId;
    
        var parametros = {
            planilla_id: obj.planilla_id,
            empresa_id: obj.empresaId,
            prefijo: obj.prefijo,
            numero: obj.numero,
            cantidad_cajas: obj.cantidad_cajas,
            cantidad_neveras: (obj.cantidad_neveras === '') ? 0 : obj.cantidad_neveras,
            cantidad_bolsas: (obj.cantidad_bolsas === '') ? 0 : obj.cantidad_bolsas,
            temperatura_neveras: (obj.temperatura_neveras === '') ? null : obj.temperatura_neveras,
            observacion: obj.observacion,
            tipo_id_tercero: obj.tipo_id_tercero,
            tercero_id: obj.tercero_id,
            tipo: obj.tipo,            
            empresa_cliente: obj.empresa_cliente,
            centro_cliente: obj.centro_cliente,
            bodega_cliente: obj.bodega_cliente,
            usuario_id: obj.usuarioId
        };

        let result = await this.pdQuery.ingresar_documentos_planilla(tabla, parametros, trx)
        
        if(!trxn) trx.commit();
        return result
    }

    async modificarLioDocumento(obj: any, trxn = null){
        let trx = trxn ? trxn : await this.pdQuery.knex.transaction();
        glob.trx = trx;

        let result = await this.pdQuery.modificarLioDocumento(obj, trx)
        
        if(!trxn) trx.commit();
        return result
    }

    async gestionarLios(obj: any, trxn = null){
        let trx = trxn ? trxn : await this.pdQuery.knex.transaction();
        glob.trx = trx;

        let result = await this.pdQuery.insertarLioDocumento(obj, trx)

        // if(!trxn) trx.rollback();
        if(!trxn) trx.commit();
        return result
    }

    async eliminarDocumentoPlanilla(obj: any, trxn = null){
        let trx = trxn ? trxn : await this.pdQuery.knex.transaction();
        glob.trx = trx;

        var parametros = {
            planilla_id: obj.planilla_id,
            usuario_id: obj.usuarioId,
            estado_pedido: '',
            documentos: obj.listado,
            empresaId: obj.empresaId
        }

        let result = await this.pdQuery.eliminarDocumentoPlanilla(parametros, trx)

        let resultUpdate = await this.pdQuery.modificarEstadoVantasOrdenesPedidos(parametros, trx)

        // if(!trxn) trx.rollback();
        if(!trxn) trx.commit();

        return resultUpdate
    }

    async reportePlanillaDespacho(DATOS: any){
        let tipo_planilla = ''
        let estado = ''
        let planilla_despacho = await this.pdQuery.consultarPlanillaDespacho(DATOS.planilla_id)
        let lista_documentos = await this.pdQuery.consultarDocumentosPlanillaDespacho(DATOS.planilla_id, '');

        planilla_despacho = planilla_despacho.payload[0]
        
        let datos = []
        lista_documentos.forEach(documento => {
            let clienteSede= ''
            if (documento.descripcion_destinoc != null && documento.descripcion_destinoc !== '') {
                clienteSede = documento.descripcion_destinoc;
            }else{
                clienteSede = documento.descripcion_destino;
            }
             
            if (documento.descripcion_sede !== null && documento.descripcion_sede !== '') {
                clienteSede = documento.descripcion_sede;
            }

            if (datos[clienteSede]) {
                datos[clienteSede].push(documento);
            } else {
                datos[clienteSede] = [documento];
            }
        });

        var documentos = [];
        for (var z in datos) {
            var direccion = '';
            if (datos[z][0].direccion_destinoc) {
                direccion = datos[z][0].direccion_destinoc
            }else {
                direccion = datos[z][0].direccion_destino;
            }
            if (datos[z][0].direccion_sede !== '') {
                direccion = datos[z][0].direccion_sede;
            }

            documentos.push({tercero: z, ciudad: datos[z][0].ciudad, direccion: direccion, detalle: datos[z]});
        }

        if (planilla_despacho.tipo_planilla === 'M') {
            tipo_planilla = "MEDICAMENTOS";
        } else if (planilla_despacho.tipo_planilla === 'I') {
            tipo_planilla = "INSUMOS";
        } else if (planilla_despacho.tipo_planilla === 'N') {
            tipo_planilla = "NUTRICION";
        }

        planilla_despacho.tipo_planilla = tipo_planilla;

        if (planilla_despacho.estado === '0') {
            estado = "ANULADA";
        } else if (planilla_despacho.estado === '1') {
            estado = "ACTIVA";
        } else if (planilla_despacho.estado === '2') {
            estado = "DESPACHADA";
        }

        planilla_despacho.estado_planilla = estado;

        let helpers = {formatMoney: this.Glb.formatMoney}
        const namePdf = this.Glb.ramdom(5)+'_'+this.Glb.dateFrmt1(new Date())

        let logo = await this.Glb.imgageToBase64(process.cwd() + '/src/assets/img/logocliente.png');
        let logo2 = await this.Glb.imgageToBase64(process.cwd() + '/src/assets/img/cosmitet.png');
        let info = {
            name: namePdf,
            htmlUrl: './sources/planillasDespacho/reports/planillaDespacho.html',
            helpers: {formatMoney: this.Glb.formatMoney,
                count: function (param) {
                    return param.length;
                },

                total_cajas: function (datos) {
                    var total_cajas = 0;
                    datos.forEach(function(obj) {
                        total_cajas += obj.cantidad_cajas;
                    });
                    return total_cajas;
                },

                total_neveras: function(datos) {
                    var total_neveras = 0;
                    datos.forEach(function(obj) {
                        total_neveras += obj.cantidad_neveras;
                    });
                    return total_neveras;
                },

                total_bolsas: function (datos) {
                    var total_bolsas = 0;
                    datos.forEach(function(obj) {
                        total_bolsas += obj.cantidad_bolsas;
                    });
                    return total_bolsas;
                },

                /****************/
                getSubTotal: function (data) {
                  var result = 0;
                  data.items.forEach(function (i) { result += i.price * i.quantity; });

                  return result;
                },

                getTotal: function (data) {
                  var result = 0;
                  data.items.forEach(function (i) { result += i.price * i.quantity; });

                  return result * 0.95;
                },

                getTaxes: function (data) {
                  var result = 0;
                  data.items.forEach(function (i) { result += i.price * i.quantity; });

                  return result * 0.05;
                }
            },
            fechaActual: this.Glb.dateFrmt2(new Date()),
            makeHtml: true,
            nombreUsuario: DATOS.nombreUsuario,
            serverUrl: DATOS.serverUrl,
            margin: '0px',
            header: {
                height: '110px'
            },
            footer: {
                contents: {
                    default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>{{page}}/{{pages}}</p>`
                }
            },

            planilla: planilla_despacho,
            documentos: documentos,
            logo,
            logo2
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

    async despacharPlanilla(obj: any, trxn = null){
        var estado = '2'

        let documentos_planilla = await this.pdQuery.consultaDocumentoPlatillasDespacho(obj.planilla_id, '')
        // documentos_planilla = documentos_planilla.payload


        console.log("documentos_planilla --------------------- ", documentos_planilla);
        
        let result = await this.__despachar_documentos_planilla(documentos_planilla)

        // let lista_documentos = await this.pdQuery.consultarDocumentosPlanillaDespacho(obj.planilla_id, '');
    }

    async __despachar_documentos_planilla(documentos_planilla){
        let dbQuery:documentoBodegasQuery = this.dbQuery();
        let pdfQuery:pedidosFarmaciasQuery = this.pdfQuery();
        // let parametros
        let lengthDatos = documentos_planilla.length
        let count = 0

        while (count <= lengthDatos) {
            // parametros = documentos_planilla[count]
            var documento = documentos_planilla[count];
            var empresaId = documento.empresa_id;
            var numero = documento.numero;
            var prefijo = documento.prefijo;
            var tipo = documento.tipo;
            var estado_pedido = '';
            var usuario_id = documento.usuario_id;

            let documento_bodega = await dbQuery.consultarDocumentoDespacho(empresaId, prefijo, numero, usuario_id);

            if (tipo == '2') {
                count++; // Incrementa count
                continue; // Salta a la siguiente iteración del bucle
            }

            if (documento_bodega.length > 0) {
                documento_bodega = documento_bodega[0]
    
                var numero_pedido = documento_bodega.numero_pedido;
                var estado_actual_pedido = documento_bodega.estado_pedido;
                console.log("ESTADO: estado_actual_pedido", estado_actual_pedido);
                if (estado_actual_pedido === '3') {
                    // si es Zona de despacho  => pasa a Despachado
                    estado_pedido = '3';
                } else if (estado_actual_pedido === '9') {
                    // si es Zona con pdtes => pasa a Despachado con pdtes                    
                    estado_pedido = '9';
                } else {
                    estado_pedido = estado_actual_pedido;
                }

                if (tipo === '0') {
                    // Farmacias
                    let responsable_estado_pedido = await pdfQuery.asignarResponsablesPedidos(numero_pedido, estado_pedido, '0', usuario_id)
                    console.log("responsable_estado_pedido tipo === '0' ------------------------ ", responsable_estado_pedido);
                    
                    // that.m_pedidos_farmacias.asignar_responsables_pedidos(numero_pedido, estado_pedido, '0', usuario_id, function (err, rows, responsable_estado_pedido) {
    
                    //     if (err) {
                    //         resultado.continuar = false;
                    //         resultado.msj += ' Error Interno code 2. ';
                    //     }
                    //     // Notificando Pedidos Actualizados en Real Time                        
                    //     that.e_pedidos_farmacias.onNotificarPedidosActualizados({numero_pedido: numero_pedido});
    
                    //     that.m_pedidos_farmacias.terminar_estado_pedido(numero_pedido, [estado_actual_pedido, estado_pedido], '1', function (err, rows, results) {
    
                    //         if (err) {
                    //             resultado.continuar = false;
                    //             resultado.msj += ' Error Interno code 2.1';
                    //         }
                    //         __despachar_documentos_planilla(contexto, ++i, documentos_planilla, resultado, callback);
                    //     });
    
                    // });

                    count++; // Incrementa count
                    continue; // Salta a la siguiente iteración del bucle
                }

                if (tipo === '1') {
                    // Clientes
                    let responsable_estado_pedido = await pdfQuery.asignarResponsablesPedidos(numero_pedido, estado_pedido, '0', usuario_id)
                    console.log("responsable_estado_pedido tipo === '1' ------------------------ ", responsable_estado_pedido);
                    // that.m_pedidos_clientes.asignar_responsables_pedidos(numero_pedido, estado_pedido, '0', usuario_id, function (err, rows, responsable_estado_pedido) {

                    //     if (err) {
                    //         console.log("ERROR", err);
                    //         resultado.continuar = false;
                    //         resultado.msj += ' Error Interno code 3. ';
                    //     }
                    //     // Notificando Pedidos Actualizados en Real Time                            
                    //     that.e_pedidos_clientes.onNotificarPedidosActualizados({numero_pedido: numero_pedido});

                    //     that.m_pedidos_clientes.terminar_estado_pedido(numero_pedido, [estado_actual_pedido, estado_pedido], '1', function (err, rows, results) {

                    //         if (err) {
                    //             console.log("ERROR1", err);
                    //             resultado.continuar = false;
                    //             resultado.msj += ' Error Interno code 3.1';
                    //         }
                    //         __despachar_documentos_planilla(contexto, ++i, documentos_planilla, resultado, callback);
                    //     });
                    // });
                }
            }


        }
        

        // console.log("Datos ----------------------------- ", empresaId, );

        

    }

    async modificarDocumentoPlanilla(obj: any, trxn = null){
        let trx = trxn ? trxn : await this.pdQuery.knex.transaction();
        glob.trx = trx;
        
        let tabla = ["inv_planillas_detalle_farmacias", "inv_planillas_detalle_clientes", "inv_planillas_detalle_empresas"];
        let tablaSeleccionada = tabla[parseInt(obj.tipo)]
        obj['tabla'] = tablaSeleccionada

        let result = await this.pdQuery.modificarDocumentoPlanilla(obj, trx)

        // if(!trxn) trx.rollback();
        if(!trxn) trx.commit();

        return result
    }

}

export default PlanillasDespachoHelper;
