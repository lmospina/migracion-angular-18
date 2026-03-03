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
import PedidosFarmaciasHelper from '../pedidosFarmacias/pedidosFarmacias.helpers';
import pedidosClientesHelpers from '../pedidosCliente/pedidosCliente.helpers';
import pedidosClientesQuery from '../pedidosCliente/pedidosCliente.query';
import { ESTADOS_PEDIDO, ESTADOS_SMS_FCIA } from '../../lib/Constants';
import Stns from '../../lib/Settings';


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
    pdfHlpr(): PedidosFarmaciasHelper { return new PedidosFarmaciasHelper(); }
    pdfQuery(): pedidosFarmaciasQuery { return new pedidosFarmaciasQuery(); }
    pdcHelpers(): pedidosClientesHelpers { return new pedidosClientesHelpers(); }
    pdcQuery(): pedidosClientesQuery { return new pedidosClientesQuery(); }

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

    async consultarDocumentosPlanillaDespacho(planillaId:string|number, terminoBusquda:string|number, obj){
        const result = await this.pdQuery.consultarDocumentosPlanillaDespacho(planillaId, terminoBusquda, obj);
        console.log('result :::::::::::::', result);
        if(result.error) throw {error:true,  msg: 'error al consultar los documentos'};
        return result;
    }

    async reportePlanillaDespachoPedido(data: any){
        let tipoPlanilla = '';
        let estado = '';
        let planillaId = await this.ConsultarIdPlanilla(data);
        if(!planillaId) throw {error:true,  msg: 'No cuenta con planilla de despacho'};
        let planilla = await this.consultarPlanillaDespacho(planillaId);
        let documetos = await this.consultarDocumentosPlanillaDespacho(planillaId, '', {});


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
            estadoListarValidacionDespachos: (obj.estadoValidarDespachos == undefined) ? 0 : obj.estadoValidarDespachos,
            page: obj.page,
            pageSize: obj.pageSize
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
            estadoListarValidacionDespachos: (obj.estadoValidarDespachos === undefined) ? 0 : obj.estadoValidarDespachos,
            page: obj.page,
            pageSize: obj.pageSize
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
        var parametros = {
            transportador_id: obj.transportador_id,
            nombre_conductor: obj.nombre_conductor,
            observacion: obj.observacion,
            numero_guia_externo: obj.numero_guia_externo,
            numero_placa_externo: obj.numero_placa_externo,
            tipo_planilla: obj.tipo_planilla,
            usuario_id: obj.usuarioId
        };

        // let trx = trxn ? trxn : await this.pdQuery.knex.transaction();
        // sw = trx;
        let result = await this.pdQuery.ingresar_planilla_despacho(parametros, trxn)
        // if(!trxn) trx.commit();
        return result
    }

    async ingresar_documentos_planilla(obj: any, trxn = null){
        let pdfQuery:pedidosFarmaciasQuery = this.pdfQuery();
        let pdcHelpers:pedidosClientesHelpers = this.pdcHelpers();
        const trx = await this.Glb.crearTrx(trxn);

        // 0 Farmacias, 1 Clientes, 2 Otras empresas
        let tablas = ["inv_planillas_detalle_farmacias", "inv_planillas_detalle_clientes", "inv_planillas_detalle_empresas"];
        let tabla = tablas[obj.tipo]

        // let empresa_id = obj.empresa_id;
        // let prefijo = obj.prefijo;
        // let numero = obj.numero;
        // let estado_pedido = ''; // 3 => En zona despacho, 9 => en zona con pdtes
        // let responsable = null;
        // let usuario_id = obj.usuarioId;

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

        let result = await this.pdQuery.ingresar_documentos_planilla(tabla, parametros, trx);

        if(obj.tipo == this.pdQuery.FARMACIAS){
            await pdfQuery.asignarResponsablesPedidos(obj.numero_pedido, ESTADOS_PEDIDO.EN_TRANSITO, '0', obj.usuarioId, trx, true);
            // let ped = await pdfQuery.consultarPedido([obj.numero_pedido], null, trx);
            // await pdfQuery.registrarEstadoAnteriorPedido({
            //     numero_pedido: obj.numero_pedido,
            //     estado: ESTADOS_PEDIDO.EN_TRANSITO,
            //     estado_anterior: ped.estado_actual_pedido
            // }, trx)
        }
        if(obj.tipo == this.pdQuery.CLIENTES){
            await pdcHelpers.asignarResponsablesPedidos(obj.numero_pedido, ESTADOS_PEDIDO.EN_TRANSITO, '0', obj.usuarioId, trx, true);
        }

        if(!trxn) trx.commit();
        return result
    }

    async modificarLioDocumento(obj: any, trxn = null){
        // let trx = trxn ? trxn : await this.pdQuery.knex.transaction();
        // glob.trx = trx;

        let result = await this.pdQuery.modificarLioDocumento(obj, trxn)

        // if(!trxn) trx.commit();
        return result
    }

    async gestionarLios(obj: any, trxn = null){
        let pdfQuery:pedidosFarmaciasQuery = this.pdfQuery();
        let pdcHelpers:pedidosClientesHelpers = this.pdcHelpers();
        let trx = await this.Glb.crearTrx(trxn);

        let result = await this.pdQuery.insertarLioDocumento(obj, trx)

        const promesas = obj.documentos.map(doc => {
            if(doc.tipo == this.pdQuery.CLIENTES)
                return pdcHelpers.asignarResponsablesPedidos(doc.numero_pedido, ESTADOS_PEDIDO.EN_TRANSITO, '0', obj.usuarioId, trx, true)
            if(doc.tipo == this.pdQuery.FARMACIAS)
                return pdfQuery.asignarResponsablesPedidos(doc.numero_pedido, ESTADOS_PEDIDO.EN_TRANSITO, '0', obj.usuarioId, trx, true);
        });
        await Promise.all(promesas);

        // if(!trxn) trx.rollback();
        if(!trxn) trx.commit();
        return result
    }

    async eliminarDocumentoPlanilla(obj: any, trxn = null){
        // let pdfHlpr:PedidosFarmaciasHelper = this.pdfHlpr();
        let pdfQuery:pedidosFarmaciasQuery = this.pdfQuery();
        let pdcHelpers:pedidosClientesHelpers = this.pdcHelpers();
        const trx = await this.Glb.crearTrx(trxn);

        await this.pdQuery.eliminarDocumentoPlanilla(obj, trx);
        await this.pdQuery.registrarEliminadosPlanilla(obj, trx);
        //se comenta por se a cambiar la forma de modifiar el estado
        //let resultUpdate = await this.pdQuery.modificarEstadoVantasOrdenesPedidos(obj, trx);

        let objEstados = await this.obtenerObjPedidos(obj);
        if(objEstados.pedidosFmcs.length){
            for (const item of objEstados.pedidosFmcs) {
                await pdfQuery.actualizarEstadoActualPedido(item, objEstados.objEstadoFmcs[item].estado_anterior, trx);
            }
            await pdfQuery.eliminarResponsablesPedidos(objEstados.pedidosFmcs, ESTADOS_PEDIDO.EN_TRANSITO, trx);
        }
        if(objEstados.pedidosClts.length){
            for (const item of objEstados.pedidosClts) {
                await pdcHelpers.pscsQry.actualizarEstadoActualPedido(item, objEstados.objEstadoClts[item].estado_anterior, trx);
            }
            await pdcHelpers.pscsQry.eliminarResponsablesPedidos(objEstados.pedidosClts, ESTADOS_PEDIDO.EN_TRANSITO, trx);
        }
        if(!trxn) trx.commit();
        return {};
    }


    async obtenerObjPedidos(obj){
        let pdfHlpr:PedidosFarmaciasHelper = this.pdfHlpr();
        let pdcHelpers:pedidosClientesHelpers = this.pdcHelpers();
        let pedidosClts:any = {};
        let pedidosFmcs:any = {};
    
        //Ya que en este caso no requiere información del documento por que lo que va a cambiar es e pedido se agrupa por tipo y pedido
        obj.documentos.forEach(item => {
            if(item.tipo == this.pdQuery.CLIENTES)
                pedidosClts[item.numero_pedido] = null;
            if(item.tipo == this.pdQuery.FARMACIAS)
                pedidosFmcs[item.numero_pedido] = null;
        });
    
        pedidosClts = Object.keys(pedidosClts);
        pedidosFmcs = Object.keys(pedidosFmcs);
    
        let objEstadoFmcs:any;
        let objEstadoClts:any;
        let params:any = {
            estados: [ESTADOS_PEDIDO.EN_TRANSITO], 
            validar: true,
            campoValidar: 'estado_anterior'
        }
    
        if(pedidosFmcs.length){
            params.pedidos = pedidosFmcs;
            objEstadoFmcs = await pdfHlpr.obtenerObjEstadoEspecificoPedidos(params);
        }
        if(pedidosClts.length){
            params.pedidos = pedidosClts;
            objEstadoClts = await pdcHelpers.obtenerObjEstadoEspecificoPedidos(params);
        }
        return {pedidosClts, pedidosFmcs, objEstadoFmcs, objEstadoClts};
    }



    async reportePlanillaDespacho(DATOS: any){
        let tipo_planilla = ''
        let estado = ''
        let planilla_despacho = await this.pdQuery.consultarPlanillaDespacho(DATOS.planilla_id)
        let lista_documentos = await this.pdQuery.consultarDocumentosPlanillaDespacho(DATOS.planilla_id, '', {});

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
        var estado = '2'// 0 = Anulada, 1 = Activa, 2 = Desachada
        let validaEfc = false

        let documentos_planilla = await this.pdQuery.consultaDocumentoPlatillasDespacho(obj.planilla_id, '')

        for (const item of documentos_planilla) {
            if (item.prefijo !== 'EFC') {
                validaEfc = false; // En cuanto encuentre uno que no sea 'EFC', retorna false
                break;
            }else {
                validaEfc = true;
            }
        }


        if (validaEfc) {
            let resultado = await this.__trazabilidadPacientes(documentos_planilla, obj.transportador_id, obj.planilla_id, false)
        }

        // let trx = trxn ? trxn : await this.pdQuery.knex.transaction();
        // glob.trx = trx;
        const trx = await this.Glb.crearTrx(trxn);
        let result = await this.__despachar_documentos_planilla(documentos_planilla, trx)

        await this.pdQuery.modificar_estado_planilla_despacho(obj.planilla_id, estado, trx)
        
        // trx.rollback();
        if(!trxn) trx.commit();

        return
    }

    /**
     * Descripcion: Toma un array de documentos de la planilla y
     * devuelve un array de formulas con sus respectivos pacientes
     * @param {any[]} obj array de documentos de la planilla
     * @returns {Promise<{formula_id: number, paciente_id: number}[]>}
     */
    async __trazabilidadPacientes(obj: any, transportadoraId = null, planilla_id, smsSolo = false) {
        const data = Array.isArray(obj) ? obj : obj.arreglo || [];

        const numerosPedidos = data.map(item => Number(item.numero_pedido)).filter(num => !isNaN(num));

        let result = await this.pdQuery.listarFormulasPorPedido(numerosPedidos)
        if (result.length == 0) {
            return
        }

        const resultado = await this.filtrarPorDocumentoUnico(result);
        
        let resultSms

        if (smsSolo) {
            const resultadoByPaciente = resultado.find(item => item.paciente_id === data[0].paciente_id);
            resultSms = await this.notificacionSms(resultadoByPaciente, transportadoraId, planilla_id)
        }else{
            resultSms = await this.notificacionSms(resultado, transportadoraId, planilla_id)
        }

        return resultSms
    }

    /**
     * +Descripcion: Envia un sms a los pacientes que se encuentran en el array de objetos que se le pasa como parametro
     * @param {any[]} obj array de objetos con los pacientes a los que se les va a enviar el sms
     * @returns {Promise<any[]>}
     */
    async notificacionSms(obj: any, transportadoraId: any, planilla_id: any){
        
        
        let result = await this.pdQuery.obtenerParametrosSms()
        let parametrosSms = result[0]
        
        let responseSms
        let password = await this.Glb.decryptPassword(parametrosSms.contrasena)
        
        let params = {
            planilla_id: planilla_id,
            cedulas: obj
        }

        if (planilla_id) {           
            await this.pdQuery.adicionarPlanillaRutas(params)
        }

        let rutas = await this.pdQuery.obtenerRutasPorCedulas(params)
        
        let resultado = await this.validarYFormatearTelefonos(obj);
        
        resultado.forEach(async element => {
            let horaMensaje = ''

            let hora_llegada = rutas.find(item => item.cedula === element.paciente_id)?.hora_llegada;
            
            if (hora_llegada) {
                parametrosSms.mensaje_farmacia = parametrosSms.mensaje_farmacia + ' estara disponible apartir de las ' + hora_llegada + ' para recoger en farmacia'
                parametrosSms.mensaje = parametrosSms.mensaje + ' apartir de las ' + hora_llegada
            }else{
                parametrosSms.mensaje_farmacia = parametrosSms.mensaje_farmacia + ' ya esta disponible para retiro en la farmacia.'
                parametrosSms.mensaje = parametrosSms.mensaje + ' en el transcurso del dia'
            }
            
            let mensajeAdd = transportadoraId == 99 || transportadoraId == 100? parametrosSms.mensaje_farmacia  : parametrosSms.mensaje;

            let estado: any

            if(![ESTADOS_SMS_FCIA.ENTREGADO].includes(element.id_estado_sms)){
                if (element.formula_id_esm) {
                    if (transportadoraId == 99 || transportadoraId == 100){ //|| transportadoraId == 1 // pruebas
                        estado = ESTADOS_SMS_FCIA.PDT_RECOGER_FCIA;
                        await this.pdQuery.actualizarEstadoSmsExterna(element.formula_id_esm, estado)
                    }else{
                        estado = ESTADOS_SMS_FCIA.EN_RUTA;
                        await this.pdQuery.actualizarEstadoSmsExterna(element.formula_id_esm, estado)
                    }
                }else if(element.evolucion_id_de){
                    if (transportadoraId == 99 || transportadoraId == 100){
                        estado = ESTADOS_SMS_FCIA.PDT_RECOGER_FCIA;
                        await this.pdQuery.actualizarEstadoSmsHc(element.evolucion_id_de, estado)
                    }else {
                        estado = ESTADOS_SMS_FCIA.EN_RUTA;
                        await this.pdQuery.actualizarEstadoSmsHc(element.evolucion_id_de, estado)
                    }
                }

                let mensaje = `DUANA & CIA: Sr.(a) ${element.primer_nombre} ${element.primer_apellido}`+ mensajeAdd

                console.log("mensaje ---------------------------------- ", mensaje);
                console.log("element.celular_telefono ---------------------------------- ", element.celular_telefono);


                const tel = Stns.prod ? element.celular_telefono : ['573147939753'] //Pedro;
                //Esto debe de ajustarse por que cuando da error esta entrando a unhandledRejection , ya que no hay nadie que  este esperando el resultado de esta proemsa ya que es un  forEach
                if((Stns.prod && Stns.enviarSms) || Stns.enviarSms)
                    responseSms = await this.Glb.envioSMS(parametrosSms.url_api, parametrosSms.usuario, password, parametrosSms.remitente, tel, mensaje);
                else
                    responseSms = '{}';
                await this.pdQuery.insertarLogSMS({
                    formula_id: element.formula_id, 
                    celular: element.celular_telefono, 
                    respuesta_servicio: responseSms, 
                    mensaje: mensaje
                })
            } 
            
            
        });

        return responseSms
    }

    /**
     * Valida y formatea los números de teléfono de un array de objetos
     * @param {any[]} arr array de objetos con un campo "celular_telefono"
     * @returns {Promise<any[]>} array de objetos con el campo "celular_telefono" formateado con "57" al comienzo
     */
    async validarYFormatearTelefonos(arr: any): Promise<any[]> {
        if (Array.isArray(arr)) {
            return arr.map(item => ({
                ...item,
                celular_telefono: [`57${item.celular_telefono}`] // Agrega "57" a todos los números
            }));
        }else{
            return [{
                ...arr,
                celular_telefono: [`57${arr.celular_telefono}`]
            }];
        }
    }

    /**
     * Descripcion: Filtra un array de formulas con sus respectivos pacientes y devuelve un array sin duplicados
     * @param {any[]} arr array de formulas con sus respectivos pacientes
     * @returns {Promise<{formula_id: number, paciente_id: number}[]>}
     */
    async filtrarPorDocumentoUnico(arr){
        const map = new Map();

        for (const item of arr) {
            if (!map.has(item.paciente_id)) {
                map.set(item.paciente_id, item);
            }
        }

        return Array.from(map.values());
    }

    async __despachar_documentos_planilla(documentos_planilla, trx = null){
        let dbQuery:documentoBodegasQuery = this.dbQuery();
        let pdfQuery:pedidosFarmaciasQuery = this.pdfQuery();
        let pdcHelpers:pedidosClientesHelpers = this.pdcHelpers();
        let pdcQuery:pedidosClientesQuery = this.pdcQuery();

        let objEstados = await this.obtenerObjPedidos({documentos: documentos_planilla});
        // let parametros
        let count = 0;

        while (count < documentos_planilla.length) {
            var documento = documentos_planilla[count];
            var empresaId = documento.empresa_id;
            var numero = documento.numero;
            var prefijo = documento.prefijo;
            var tipo = documento.tipo;
            var estado_pedido = '';
            var usuario_id = documento.usuario_id;

            let documento_bodega = await dbQuery.consultarDocumentoDespacho2(empresaId, prefijo, numero, usuario_id);


            if (tipo == '2') {
                console.log("Ingresa en tipo 2 ------------------------- por ser otra empresas");
                count++; // Incrementa count
                continue; // Salta a la siguiente iteración del bucle
            }

            if (documento_bodega) {
                var numero_pedido = documento_bodega[0].numero_pedido;
                // var estado_actual_pedido = documento_bodega[0].estado_pedido;
                var estado_actual_pedido = (tipo == this.pdQuery.FARMACIAS ? objEstados.objEstadoFmcs : objEstados.objEstadoClts)[documento_bodega[0].numero_pedido].estado_anterior;
                console.log("ESTADO: estado_actual_pedido", estado_actual_pedido);
                console.log("ESTADO: numero_pedido", numero_pedido);
                
                if (estado_actual_pedido == ESTADOS_PEDIDO.ZONA_DESPACHO) {
                    // si es Zona de despacho  => pasa a Despachado
                    estado_pedido = ESTADOS_PEDIDO.DESPACHADO;
                } else if (estado_actual_pedido == ESTADOS_PEDIDO.ZONA_CON_PENDIENTES) {
                    // si es Zona con pdtes => pasa a Despachado con pdtes
                    estado_pedido = ESTADOS_PEDIDO.DESPACHADO_CON_PENDIENTES;
                } else if (estado_actual_pedido == ESTADOS_PEDIDO.AUDITADO ){
                    estado_pedido = ESTADOS_PEDIDO.DESPACHADO;
                } else if (estado_actual_pedido == ESTADOS_PEDIDO.AUDITADO_CON_PENDIENTES ){
                    estado_pedido = ESTADOS_PEDIDO.DESPACHADO_CON_PENDIENTES;
                } else {
                    estado_pedido = estado_actual_pedido;
                }

                console.log("ESTADO: estado_pedido ------------------------------ ", estado_pedido);
                console.log("estado actual pedido: ------------------------------- ", estado_actual_pedido);
                
                if (tipo == '0') {
                    console.log("Ingresa en tipo 0 ------------------------- ", numero_pedido, estado_pedido, '0', usuario_id);
                    // Farmacias
                    let responsable_estado_pedido = await pdfQuery.asignarResponsablesPedidos(numero_pedido, estado_pedido, '0', usuario_id, trx)
                    // console.log("responsable_estado_pedido tipo === '0' ------------------------ ", responsable_estado_pedido);                    

                    // that.e_pedidos_farmacias.onNotificarPedidosActualizados({numero_pedido: numero_pedido}); //Notificacion

                    await pdfQuery.terminar_estado_pedido(numero_pedido, [estado_actual_pedido, estado_pedido, ESTADOS_PEDIDO.EN_TRANSITO], '1', trx)

                    count++; // Incrementa count
                    continue; // Salta a la siguiente iteración del bucle
                }

                if (tipo == '1') {
                    console.log("Ingresa en tipo 1 ------------------------- ");
                    // Clientes
                    let responsable_estado_pedido = await pdcHelpers.asignarResponsablesPedidos(numero_pedido, estado_pedido, '0', usuario_id, trx)
                    // console.log("responsable_estado_pedido tipo === '1' ------------------------ ", responsable_estado_pedido);

                    // that.e_pedidos_clientes.onNotificarPedidosActualizados({numero_pedido: numero_pedido});

                    await pdcQuery.terminarEstadoPedido(numero_pedido, [estado_actual_pedido, estado_pedido, ESTADOS_PEDIDO.EN_TRANSITO], '1', trx)
                    count++; // Incrementa count
                    continue; // Salta a la siguiente iteración del bucle
                }
            }

            count++; // Incrementa count
        }

        return
    }

    async modificarDocumentoPlanilla(obj: any, trxn = null){
        let tabla = ["inv_planillas_detalle_farmacias", "inv_planillas_detalle_clientes", "inv_planillas_detalle_empresas"];
        let tablaSeleccionada = tabla[parseInt(obj.tipo)]
        obj['tabla'] = tablaSeleccionada;

        // let trx = trxn ? trxn : await this.pdQuery.knex.transaction();
        // glob.trx = trx;
        let result = await this.pdQuery.modificarDocumentoPlanilla(obj, trxn)

        // if(!trxn) trx.rollback();
        // if(!trxn) trx.commit();

        return result
    }

    async listarPlanillasDespachos(obj){
        if (obj.valueTipoBusqueda == '' || obj.valueTipoBusqueda == 1) {
            let result = await this.pdQuery.listarPlanillasDespachos(obj)
            return result
        }else if(obj.valueTipoBusqueda == 2){
            let result = await this.pdQuery.listarPlanillasDespachosDoc(obj)
            return result
        }

    }


    /**
     * Inserts routes into the database.
     * @param {any} obj - The object containing route data to be inserted.
     * @param {any} [trxn=null] - Optional transaction object; if not provided, a new transaction will be created.
     * @returns {Promise<any>} - The result of the insert operation.
     */
    async insertarRutas(obj: any, trxn = null){
        // let trx = trxn ? trxn : await this.pdQuery.knex.transaction();
        // glob.trx = trx;

        let result = await this.pdQuery.insertarRutas(obj, trxn)

        // if(!trxn) trx.rollback();
        // if(!trxn) trx.commit();

        return result
    }

    /**
     * Desactivar el estado de las rutas despacho.
     * @param obj {any} - No se utiliza.
     * @param trxn {any} - Transaccion knex, si no se envia, se crea una nueva.
     * @returns {Promise<any>} - No se utiliza.
     */
    // async desactivarEstadoRutas(obj: any, trxn = null){
    //     let trx = trxn ? trxn : await this.pdQuery.knex.transaction();
    //     glob.trx = trx;

    //     let result = await this.pdQuery.desactivarEstadoRutas(trx)

    //     // if(!trxn) trx.rollback();
    //     if(!trxn) trx.commit();

    //     return result
    // }
    async desactivarEstadoRutas(obj: any, trxn = null){
        let result = await this.pdQuery.desactivarEstadoRutas()
        return result
    }

}

export default PlanillasDespachoHelper;
