import Global from '../../global_helpers/global.helpers';
import Soap from '../../global_helpers/soap.helpers';
import sDocQuery from './sincronizacionDocumentos.query';
import PedidosClienteQuery from '../pedidosCliente/pedidosCliente.query';
import FacturacionProveedoresModel from '../pedidosCliente/pedidosCliente.query';
// import PedidosClienteQuery from '../pedClientes/pedidosCliente.query';
import UrlsExternas  from '../../lib/UrlsExternas';
import facturacionProveedoresQuery from '../facturacionProveedores/facturacionProveedores.query';
import { retry } from 'rxjs';
import { format } from 'date-fns';


class sDocHelper {

    Glb: Global;
    soap: Soap;
    sDocQuery: sDocQuery;
    pscsQry: PedidosClienteQuery;
    fPQuery: facturacionProveedoresQuery;

    constructor() {
        this.Glb = new Global();
        this.soap = new Soap();
        this.sDocQuery = new sDocQuery();
        this.pscsQry= new PedidosClienteQuery();
        this.fPQuery = new facturacionProveedoresQuery();
    }

    async sincronizarDocumento_inactivado_por_orden_de_pedro (obj)
    {
        return   {descripcion: 'Sincronizacion inactivada por el momento!'}
    }
    
    
    async sincronizarDocumentos(obj)
    {
        // throw { msg: 'INTERRUPCIÓN FORZADA!!!'};
        try {

            var validar_variable_sincronizar = await this.sDocQuery.validar_variable_sincronizar(obj);


            if (validar_variable_sincronizar[0].valor == '1') return 'Sincronizacion inactivada por el momento.';

            let session = {
                empresa: obj.empresaId,
                centro_utilidad: obj.centroUtilidadId,
                bodega: obj.bodegaId,
                usuario_id: obj.usuarioId,
                sincronizar: true,
                responder: false
            };
            console.log("session >>>>>>> ", session);
            console.log("obj >>>>>>> ", obj);

            let documentos = [];
            let  mensaje = '';
            // let respuestasDocumentos = [];
            // let asientosContables = [];
            // let promesas = [];

            var error = false;

            for (const documento of obj.documentos) {
                // console.log("veamos los documentos >>> ", documento);

                if (!documento || (Object.keys(documento).length === 0)) {
                    error = true;
                    continue;
                }

                var doc = { ...documento, ...session }
                doc.documento_numero = doc.documento_numero || doc.documentoNumero;
                doc.documentoNumero = doc.documento_numero;

                var resultado = await this.sincronizarDocumento(doc);
                documentos.push(resultado);
                console.log("resultado XD XD >>>>>>>>>> ", resultado['descripcion']);
                mensaje = resultado['descripcion'];
            }

            console.log("documentos >>>>> ", documentos.length);
            
            
            if (documentos.length >1) {
                if (error == false) {
                    mensaje = 'Documentos sincronizados correctamente!';
                } else {
                    mensaje = 'Error al sincronizar documentos!';                    
                }
            }
            

            return mensaje;
        } catch (error) {
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

    async sincronizarDocumento(args)
    {
        console.log("sincronizarDocumento************************* -->>  ",args);

        var servicio = args.servicio;
        let funcion_ws = null;            
        let funcionServicio = '';            
        let servicioCuentasPorPagar = 'crearCuentaxPagar';            

        const bodegasPedidos = await this.pscsQry.listarBodegasPedidos({sw_modulo: '1'});
       
        var obj = {
            wsFi: servicio,
            tipoParametrizacion: 1,
            parametrizacion: servicio,
            facturaFiscal: args.documentoNumero,
            factura_fiscal: args.documentoNumero,
            empresaId: args.empresa,
            empresa_id: args.empresa,
            centro: args.centro_utilidad,
            centroId: args.centro_utilidad,
            bodega: args.bodega,
            bodegaId: args.bodega,
            prefijo: args.prefijo,
            prefijoId: args.prefijo,
            prefijoFI: '',
            tipoLogsWs: '',
            usuarioId: args.usuario_id,
            fechaActual: await this.fechaActual(),
            codigoProveedor: args.codigoProveedor,
            esProveedor: ([5, 11].includes(servicio))
        };

        console.log("sincronizarDocumento************************* ",obj);

        var url =  (obj.bodegaId === '03') ? UrlsExternas.WS.FINANCIERO.DUANA    :
                   (obj.empresaId === bodegasPedidos[0].empresa_id) ? UrlsExternas.WS.FINANCIERO.COSMITET :
                   (obj.bodegaId === 'BQ') ? UrlsExternas.WS.FINANCIERO.DUANA    : false;

        var urlNotaDebitoPorPagar  = (obj.bodegaId === '03') ? UrlsExternas.WS.financieroDuanaNotaDebitoCuentasPorPagar  :
                                     (obj.empresaId === bodegasPedidos[0].empresa_id && obj.bodegaId === bodegasPedidos[0].bodega_id) ? UrlsExternas.WS.financieroCosmitetNotaDebitoCuentasPorPagar :
                                     (obj.bodegaId === 'BQ') ? UrlsExternas.WS.financieroDuanaNotaDebitoCuentasPorPagar    : false;
                                    
        var urlNotaCreditoPorPagar = (obj.bodegaId === '03') ? UrlsExternas.WS.financieroDuanaNotaCreditoCuentasPorPagar :
                                     (obj.empresaId === bodegasPedidos[0].empresa_id && obj.bodegaId === bodegasPedidos[0].bodega_id) ? UrlsExternas.WS.financieroCosmitetNotaCreditoCuentasPorPagar :
                                     (obj.bodegaId === 'BQ') ? UrlsExternas.WS.financieroDuanaNotaCreditoCuentasPorPagar : false;

        
        Object.assign(obj, { url, urlNotaDebitoPorPagar, urlNotaCreditoPorPagar });
        
        console.log("vamos !!!!!!!!!! obj >>>>>>>>>>>>>", obj);

        switch (servicio) {
            case 11:
                obj['tablaLogs'] = 'Ajustes';
                funcionServicio = servicioCuentasPorPagar;
                obj.tipoLogsWs = 'Proveedores';
                funcion_ws = await this.__facturasProveedores(obj);
                break;
        
            default:
                break;
        }
        console.log('respuestaWS:**** ', funcion_ws);
        var param = {...funcion_ws};
        
        if (param== null || param== undefined || param.length ==0) { throw { msg: 'error al obtener la URL para sincronizar el documento'}};

        // url = (param.url) ? param.url : url
        // funcionServicio = (param.method) ? param.method : funcionServicio
        // obj['proveedor_id'] = (param.proveedorId) ? param.proveedorId : obj['proveedor_id']
        // obj['esNotaProveedor'] = (param.esNotaProveedor) ? param.esNotaProveedor : obj['esNotaProveedor']
        

        if (param.url) {
            url = param.url;
            delete param.url;
        }
        if (param.method) {
            funcionServicio = param.method;
            delete param.method;
        }
        if (param.proveedorId) {
            obj['proveedor_id'] = param.proveedorId;
            delete param.proveedorId;
        }
        if (param.esNotaProveedor) {
            obj['esNotaProveedor'] = param.esNotaProveedor;
            delete param.esNotaProveedor;
        }
        if (param.detalle) {
            param.detalle.sort((a, b) => (a.categoriadescripcion > b.categoriadescripcion) ? 1 : (a.categoriadescripcion < b.categoriadescripcion) ? -1 : 0);
        }

        console.log("param >>>>>>> ", param);

        if (args.sincronizar) {
            const encabezado = param.encabezado;
            if (!(!encabezado.diferencia || (encabezado.diferencia <= 5 && encabezado.diferencia >= -5))) {throw { msg: 'Total factura y total productos no coinciden!!!', status: 500, details: '' }}
            const objSincronizar = {
                url: url,
                funcion: funcionServicio,
                parametros: param,
                esNotaProveedor: obj['esNotaProveedor']
            };
            console.log("objSincronizar >>>>>>>>>> ", objSincronizar);
            

            var array_sincronizacion = await this.__sincronizarFinaciero(objSincronizar);
            var sincronizacion = array_sincronizacion.response;

            obj['result'] =  sincronizacion.respuesta;
            obj['result'].descripcion = (obj['result'].descripcion || 'Documento sincronizado con el Fi!').toString();
            console.log("obj['result'] >>>>>>> ", obj['result']);

            
            
            sincronizacion.estado = (servicio == 5 && obj.tipoLogsWs == 'Clientes') ? !sincronizacion.estado : sincronizacion.estado;
            console.log("sincronizacion >>>>>>>>> ", sincronizacion);
            
            var estado_respuesta = ('respuesta' in sincronizacion)?sincronizacion.respuesta:sincronizacion;
            


            obj['estado'] = ('estado' in estado_respuesta && estado_respuesta['estado'] == true) ? 0 : 1;
            obj['mensaje'] = obj['result'].descripcion;
            param.estado = (sincronizacion.estado);
            param.descripcion = obj['mensaje'];
            obj['xmlEnviado'] = sincronizacion.xmlEnviado || array_sincronizacion.json_envio || null;
            obj['xmlRecibido'] = sincronizacion.xmlRecibido || sincronizacion;

            console.log("obj =====>>  ", obj);
            
            console.log("\n\n\n\n\n\n\n\n****************************");
            console.log("sincronizacion.estado >>>> ", sincronizacion.estado);            
            console.log("****************************\n\n\n\n\n\n\n\n");
            var insertLogsWs = await this.sDocQuery.insertLogsWs(obj);

            return obj['result'];

        }else{
            throw { msg: 'la factura no se sincronizo!!!' }
        }
        


    }

    async __sincronizarFinaciero(obj)
    {
        let url = '';
        let method = '';
        let propiedadEncabezado = '';
        let propiedadDetalle = '';

        console.log("//////////////////////////////////");
        
        let response = {
            estado: false,
            status: 500,
            respuesta: { descripcion: 'Error al conectarse con el financiero!' },
            descripcion: '',
            xmlEnviado: '',
            xmlRecibido: ''
        };


        try {
            url = (obj && obj.url && obj.url.trim()) ? obj.url.trim() : undefined;
            method = obj.funcion.trim();


            if (!obj.esNotaProveedor) {
                propiedadEncabezado = 'encabezadofactura';
                propiedadDetalle = 'asientoscontables';

                obj.parametros = {
                    [propiedadEncabezado]: obj.parametros.encabezado,
                    asientoscontables: obj.parametros.detalle
                };
            } else {
                propiedadEncabezado = 'encabezadonota';
                propiedadDetalle = 'asientoscontablesnota';

                obj.parametros = {
                    [propiedadEncabezado]: obj.parametros.encabezado,
                    asientoscontablesnota: obj.parametros.detalle
                };
            }


            if (obj.parametros[propiedadDetalle] && obj.parametros[propiedadDetalle].length) {
                for (let i in obj.parametros[propiedadDetalle]) {
                    if (obj.parametros[propiedadDetalle][i] && obj.parametros[propiedadDetalle][i].categoriadescripcion) {
                        delete obj.parametros[propiedadDetalle][i].categoriadescripcion;
                    }
                }
            }

            console.log('Url sincronizacion Financiero: ', url);
            console.log('Funcion sincronizacion Financiero: ', method, '\n');
            console.log('\nParametros sincronizacion Financiero: ', obj.parametros, '\n');
            console.log("Parametros sincronizacion Financiero a string ",JSON.stringify(obj.parametros))


            let respuestaWS:any = await this.soap.SOAPCall(url, method, obj.parametros);

            console.log(" respuesta >>>>>>>>>>>>>> ", respuestaWS);
            
            Object.assign(response, {
                status: (!respuestaWS || !respuestaWS[0]) ? 500 : 200,
                respuesta: (!respuestaWS || !respuestaWS[0]) ? '' : (respuestaWS[0].crearInformacionContableResult) ? respuestaWS[0].crearInformacionContableResult : respuestaWS[0].crearCuentaxPagarResult,
                xmlEnviado: respuestaWS[3],
                xmlRecibido: respuestaWS[1]
            });

            response.estado = (response.respuesta && response.respuesta['estado'] === false);

            response.respuesta = undefined;
        
            response.respuesta =
            (respuestaWS['crearInformacionContableResult']) ||
            (respuestaWS['crearCuentaxPagarResult']) ||
            (respuestaWS['crearNotaDebitoResult']) ||
            (respuestaWS['crearNotaCreditoResult']) ||
            (respuestaWS) || (respuestaWS) || undefined;

            return {response, json_envio: JSON.stringify(obj.parametros) };

        } catch (error) {
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }




    }

    async __facturasProveedores(obj) {
        console.log("Funciono!!!!!!!!!!!!!");

        obj.proveedorId = obj.codigoProveedor;
        obj.anio = 0;
        let tercero = [];
        let detalle = [];
        let retenciones = [];
        let totalesFactura = null;
        let encabezado = {};


        let facturaProveedor = {
            encabezado: {},
            detalle: [],
            tercero: {},
            retenciones: {},
            esCosmitet: false
        };


        var encabezado_factura = await this.fPQuery.encabezadoFactura(obj);
        console.log("encabezado factura >>>> ", encabezado_factura);
        if (encabezado_factura.length > 1) { throw { msg: 'Se encontro mas de un encabezado de la factura'}};

        facturaProveedor.encabezado = encabezado_factura[0];
        obj.bodegaId = encabezado_factura[0].bodega;
        obj.prefijo_recepcion = encabezado_factura[0].prefijo_recepcion;
       

        if (obj.prefijo_recepcion === 'ICC') {
            facturaProveedor.esCosmitet = obj.esCosmitet = true;
        }

        var parametrizacion_cabecera_Fi = await this.sDocQuery.parametrizacionCabeceraFi(obj);
        // console.log("parametrizacion_cabecera_Fi >>>>>> ", parametrizacion_cabecera_Fi );
        if (parametrizacion_cabecera_Fi.length > 1) { throw { msg: 'Esta llegando mas de una fila para el encabezado de los asientos!'}};
        
        Object.assign(facturaProveedor.encabezado, parametrizacion_cabecera_Fi[0]);
       
        var detalle_factura = await this.fPQuery.detalleFactura(obj);
        console.log("detalle_factura >>>> ", detalle_factura);
        facturaProveedor.detalle = detalle = detalle_factura;
        facturaProveedor.encabezado['prefijo'] = detalle_factura[0].prefijo;
        obj.prefijo = facturaProveedor.encabezado['prefijo'];
        facturaProveedor.encabezado['codempresa'] = (facturaProveedor.esCosmitet) ? 'COS' : 'DUA';


        var tercero_proveedor = await this.fPQuery.terceroProveedor(obj);
        console.log("tercero_proveedor >>>> ", tercero_proveedor);
        facturaProveedor.tercero = tercero = tercero_proveedor[0];
        
        var retenciones_consulta = await this.fPQuery.retenciones(obj);
        console.log("retenciones_consulta >>>> ", retenciones_consulta);
        facturaProveedor.retenciones = retenciones = retenciones_consulta
        
        var consulta_obtener_prefijo_fi = await this.fPQuery.obtener_prefijo_fi(obj);
        console.log("consulta_obtener_prefijo_fi >>>> ", consulta_obtener_prefijo_fi);
        facturaProveedor['prefijoFi'] = consulta_obtener_prefijo_fi[0].prefijo_fi;;
        
        const obj_2 = {
            encabezado: facturaProveedor.encabezado,
            detalle: facturaProveedor.detalle,
            total: parseFloat(facturaProveedor.encabezado['valor_factura']) || undefined
        };
        console.log("espermoes que tengamos todo bien >>>> ", obj_2);


        var separacionMedicamentosInsumos = await this.__SeparacionMedicamentosInsumos(obj_2);
        facturaProveedor['totalesFactura'] = totalesFactura = separacionMedicamentosInsumos;

        var lista_cuentas_detalle = await this.sDocQuery.listarCuentasDetalle(obj);

        retenciones['impusto_cree'] = 0;
        retenciones['retencion_ica'] = 0;

        retenciones['retencion_iva']    = facturaProveedor.encabezado['porc_rtiva'];
        retenciones['retencion_fuente'] = 0;
        

        totalesFactura.identercero = facturaProveedor.tercero['tercero_id'];
        totalesFactura.prefijo = facturaProveedor.encabezado['prefijo'];
        facturaProveedor.encabezado['total1'] = parseFloat(facturaProveedor.encabezado['valor_factura']);
        facturaProveedor.encabezado['total2'] = parseFloat(totalesFactura.total);

        facturaProveedor.encabezado['diferencia'] = facturaProveedor.encabezado['total1'] - facturaProveedor.encabezado['total2'];
        tercero['cuenta_contable'] = tercero['cxp_proveedor'];

        const data = { detalle: lista_cuentas_detalle, totalesCategorias: totalesFactura, arreglo:[], contrato: tercero, impuestos: retenciones, proovedorTag: true};            

        console.log("data todo bien >>>> ", data);
        var asientos_detalle = await this.__AsientosDetalle(data)


        const observacionEncabezado = (facturaProveedor && facturaProveedor.encabezado && facturaProveedor.encabezado['observaciones'] && facturaProveedor.encabezado['observaciones'].length) ? 
        facturaProveedor.encabezado['observaciones'].trim() : '';


        encabezado['codempresa'] = facturaProveedor.encabezado['codempresa'];
        encabezado['coddocumento'] = facturaProveedor['prefijoFi'];
        encabezado['numerofactura'] = facturaProveedor.encabezado['numero_factura'];
        encabezado['identerceroencabezado'] = facturaProveedor.encabezado['tercero_id'];
        encabezado['cuentaterceroencabezado'] = parseFloat(await this.cuentaEncabezadoProveedor(facturaProveedor));
        encabezado['observacionencabezado'] = observacionEncabezado;
        encabezado['estadoencabezado'] = facturaProveedor.encabezado['estadoencabezado'];

        // encabezado['fechafactura'] = G.format.dateObject_to_dateString(facturaProveedor.encabezado.fecha_factura, '/', false);
        encabezado['fechafactura'] = format(facturaProveedor.encabezado['fecha_factura'],'dd/MM/yyyy');
        encabezado['fecharadicacion'] = format(facturaProveedor.encabezado['fecha_factura'],'dd/MM/yyyy');

        encabezado['numeroradicacion'] = '0';
        encabezado['plazotercero'] = facturaProveedor.tercero['plazo'] || '1';
        encabezado['usuariocreacion'] = 0;
        encabezado['codcentrocostoencabezado'] = facturaProveedor.encabezado['codcentrocostoasiento'];
        encabezado['codcentroutilidadencabezado'] = facturaProveedor.encabezado['codcentroutilidadasiento'];
        encabezado['codlineacostoencabezado'] = facturaProveedor.encabezado['codlineacostoasiento'];

        console.log("encabezado >>>>>> ", encabezado);

        const filtro = {
            modulo_tipo: 'app',
            modulo: 'Inv_FacturacionProveedor',
            variable: (facturaProveedor.esCosmitet) ? 'http_cuentas_x_pagar_cosmitet' : 'http_cuentas_x_pagar'
        };

        var url = await this.fPQuery.urlServicio(filtro);
        url = url[0].url
        console.log("veamos el >>>> ",url);


        const asientosContables = { encabezado, detalle: asientos_detalle, url, proveedorId: obj.proveedorId };

        return asientosContables;
    }


    async __AsientosDetalle(fullData)
    {
        let { detalle, totalesCategorias, arreglo, contrato, impuestos, valorFacturaAsociada = false } = fullData;
        let _listarFacturas;
        let factura_de_servicio = false;
        //el reteica y retefuente que debe ser están en el encabezado (rtf_total, ica_total)
        let _encabezado = fullData.encabezado;
        try {
            _listarFacturas = fullData.listarFacturas;
            factura_de_servicio = (fullData.listarFacturas.factura_de_servicio == 'true') ? true : false;
        } catch (err) {
            _listarFacturas = { prefijo: false };
        }

        if (contrato && contrato[0]) contrato = contrato[0];

        for (const index in totalesCategorias) {
            const noCambiarAFloat = ['porc_iva', 'identercero', 'prefijo', 'observacionEncabezado'];
            if (!noCambiarAFloat.includes(index)) totalesCategorias[index] = parseFloat(totalesCategorias[index]);
        }

        for (const index in contrato) {
            const filtro = ['porcentaje_rtf', 'porcentaje_ica', 'porcentaje_cree', 'porcentaje_reteiva'];
            if (filtro.includes(index)) contrato[index] = parseFloat(contrato[index]);
            if (index === 'porcentaje_ica') contrato[index] = contrato[index] || 0;
        }

        console.log("totalesCategorias OBJETO COMPLETO *********************",totalesCategorias);
        console.log("contrato &&&&&&&&&&&&&&&&&&&&&&&&&&&&%%%%%%%%%%%%% " ,contrato);

        for (let cuenta of detalle) {

            console.log("impuestos >>>>>>>> ", impuestos);

            if (impuestos && impuestos[0]) {
                impuestos = Object.assign({}, impuestos[0], {
                    retencion_ica: impuestos.retencion_ica,
                    retencion_fuente: impuestos.retencion_fuente,
                    impusto_cree: impuestos.impusto_cree
                });
            }

            //redondeamos ellos valoresd e la cuenta
            for (const index in cuenta) {
                const filtro = ['porcentaje', 'categoria_porcentaje', 'sw_cuenta'];
                if (filtro.includes(index)) cuenta[index] = parseFloat(cuenta[index]);
                else if (index === 'sw_cuenta') cuenta[index] = !!(parseFloat(cuenta[index]));
                else if (index === 'id_tercero_asiento' && !cuenta[index]) cuenta[index] = totalesCategorias.identercero;
                else if (index === 'cuenta') cuenta.numero = parseFloat(cuenta[index]);
            }

            //redondeamos el impuesto base_rtf
            for (const index in impuestos) {
                impuestos[index] = parseFloat(impuestos[index]);
                if (index === 'base_rtf') impuestos[index] = Math.ceil(impuestos[index]);
            } 


        const categoriaActual = cuenta.categoria_id2;
        const servicio = cuenta.parametrizacion_ws_fi;
        const categoriaPorcentaje = cuenta.categoria_porcentaje || 0;

        console.log("categoriaActual >>>>>>>>>>>>>> ", categoriaActual);
        console.log("servicio >>>>>>>>>>>>>> ", servicio);
        console.log("categoriaPorcentaje >>>>>>>>>>>>>> ", categoriaPorcentaje);
        
        const { total, subtotal, total_gastos, iva, porc_iva, porc_rtiva, cuentasNaturaleza, naturaleza, identercero } = totalesCategorias;
        const { sw_rtf, sw_ica, sw_reteiva, base_rtf, base_ica, base_reteiva } = impuestos;
        const totalFactura = totalesCategorias.totalFactura || subtotal;
        const esFacturaTalonario = (servicio === 2);
        const esNotaCredito      = (servicio === 3);
        const esNotaDebito       = (servicio === 4);
        const esNotaProveedor    = (servicio === 5);
        const esNotaCliente      = (esNotaCredito || esNotaDebito);
        const esCuentaPorPagar   = (servicio === 9);

        const permiteRetenciones = (fullData.proovedorTag === true) ? (esNotaProveedor) || (totalesCategorias.prefijo && ['FCD', 'FDC', 'ICC', 'ICD', 'NC'].includes(totalesCategorias.prefijo)) || ( (_listarFacturas.prefijo && ['FCD', 'FDC', 'ICC', 'ICD', 'NC'].includes(_listarFacturas.prefijo)) && !(factura_de_servicio)) : false;    
        const icaNoAplicaOEsParaVenta = (sw_ica !== 2) && (sw_ica !== 3);
        const rtfNoAplicaOEsParaVenta = (sw_rtf !== 2) && (sw_rtf !== 3);

        const porcentaje_retefuente = categoriaPorcentaje || contrato.porcentaje_rtf || 0;

        console.log("permiteRetenciones >>>>>>>>>>> ", permiteRetenciones);
        console.log("icaNoAplicaOEsParaVenta >>>>>>>>>>> ", icaNoAplicaOEsParaVenta);
        console.log("rtfNoAplicaOEsParaVenta >>>>>>>>>>> ", rtfNoAplicaOEsParaVenta);
        

        const retencion_fuente = !(permiteRetenciones) || (!(((!!valorFacturaAsociada)?valorFacturaAsociada:totalFactura) >= base_rtf)) || (rtfNoAplicaOEsParaVenta) ? 0: (totalesCategorias.reteFuente) ? totalesCategorias.reteFuente : Math.round(subtotal * (porcentaje_retefuente / 100)); 


            console.log("porcentaje_retefuente >>>>>>>>>>> ", porcentaje_retefuente);
            console.log("retencion_fuente >>>>>>>>>>> ", retencion_fuente);
            


            const reteIva = (totalesCategorias.iva >= base_reteiva) ? totalesCategorias.reteIva : 0;
            const porcentaje_ica = contrato.porcentaje_ica;
            const ica = (totalesCategorias.reteIca) ? totalesCategorias.reteIca : Math.round((subtotal * porcentaje_ica) / 1000); 
            const retencion_ica = (!(permiteRetenciones) || (icaNoAplicaOEsParaVenta) || (!(((!!valorFacturaAsociada)?valorFacturaAsociada:totalFactura) > base_ica)) || ica < 0) ? 0 : ica;

            console.log("ACÄ DEFINE SI VA O NO VA EL RETEICA----------------------------------------------------------");
            console.log("------- permiteRetenciones = ",permiteRetenciones);
            console.log("------- icaNoAplicaOEsParaVenta = ",icaNoAplicaOEsParaVenta);
            console.log("------- esNotaProveedor = ",esNotaProveedor);
            console.log("------- totalFactura = ",totalFactura);
            console.log("-------- valorFacturaAsociada = ",valorFacturaAsociada);
            console.log("------- base_ica = ",base_ica);
            console.log("------- ica",ica);


            const porcentaje_cree = (!cuenta.porcentaje && !categoriaPorcentaje && !contrato.porcentaje_cree) ? 0 : cuenta.porcentaje || categoriaPorcentaje || contrato.porcentaje_cree;
            const impuesto_cree = Math.ceil(subtotal * porcentaje_cree);

            const categoriaIca = /^ICA/.test(categoriaActual);
            const categoriaIva = /^IVA/.test(categoriaActual);
            const categoriaCree = /^CREE/.test(categoriaActual);
            const categoriaReteIva = /^RT_IVA/.test(categoriaActual);
            const categoriaReteFuente = /^RT_FUENTE/.test(categoriaActual);

            console.log("categoria RETEICA ************************************************",categoriaIca);
            console.log("RESULTADO DE TEST RETEIVA",categoriaReteIva);


            const categoriaIcaValida = categoriaIca && retencion_ica && cuenta.categoria_porcentaje === contrato.porcentaje_ica;
            const categoriaIvaValida = (categoriaIva && iva && (porc_iva === (categoriaPorcentaje * 100)));
            const categoriaCreeValida = (categoriaCree && impuesto_cree);
            const categoriaReteIvaValida = (categoriaReteIva && reteIva);
            const categoriaReteFuenteValida = (categoriaReteFuente && retencion_fuente && (categoriaPorcentaje === contrato.porcentaje_rtf));

            const categoriaTotalValida = (categoriaActual === 'TOTAL' && total);
            const categoriaGastosValida = (categoriaActual === 'GASTOS' && total_gastos);
            const categoriaSimpleValida = (categoriaActual === 'SIMPLE' && total_gastos);
            const categoriaCostoSimpleValida = (categoriaActual === 'TOTAL_SIMPLE' && total_gastos);
            const categoriaNotaValida = (categoriaActual === 'NOTAS' && total);
            const esCredito = (categoriaNotaValida && naturaleza !== 'D') || cuenta.sw_cuenta;

            const totalMasRetenciones = (total - retencion_fuente - retencion_ica - reteIva);
            const totalMenosRetenciones = (total - retencion_fuente - retencion_ica - reteIva);
            const totalConRetenciones = (esCredito) ? totalMasRetenciones : totalMenosRetenciones;


            if (['TOTAL', 'GASTOS'].includes(categoriaActual)) {
                cuenta.observacion_asiento = (totalesCategorias && totalesCategorias.observacionEncabezado) ?
                    `${cuenta.observacion_asiento} (${totalesCategorias.observacionEncabezado})` :
                    cuenta.observacion_asiento;
            }

            const valorActual = 
            (categoriaGastosValida) ? total_gastos :
            (categoriaSimpleValida) ? total_gastos :
            (categoriaCostoSimpleValida) ? totalConRetenciones :
            (categoriaTotalValida) ? totalConRetenciones :
            totalesCategorias[categoriaActual.toLowerCase()] || 0;
        cuenta.numero = (cuenta.numero) ? cuenta.numero : (categoriaActual === 'TOTAL') ? contrato.cuenta_contable : (categoriaNotaValida) ? cuentasNaturaleza : undefined;

        const CategoriasSencillas = [
            'medi', 'costo_medi', 'inve_medi', 'medi_g', 'costo_medi_g', 'inve_medi_g', 'insu', 'costo_insu', 'inve_insu',
            'insu_g', 'costo_insu_g', 'inve_insu_g', 'factu_talo', 'notas', 'simple', 'total_simple', 'total', 'gastos', 'servicio'
        ];

        let cuentaContableValida = false;

        if (CategoriasSencillas.includes(categoriaActual.toLowerCase()) && valorActual) {

            cuenta.valordebitoasiento  = !(esCredito) ? valorActual : 0;
            cuenta.valorcreditoasiento =  (esCredito) ? valorActual : 0;
            cuenta.valorbaseasiento    =  0;
            cuenta.valortasaasiento    =  0;
            cuentaContableValida       =  true;

        } else if (categoriaIvaValida) {
            
            cuenta.valordebitoasiento  = !(esCredito) ? iva : 0;
            cuenta.valorcreditoasiento =  (esCredito) ? iva : 0;
            cuenta.valorbaseasiento    =  totalesCategorias.medi_g + totalesCategorias.insu_g;//subtotal;
            cuenta.valortasaasiento    =  porc_iva;
            cuentaContableValida       =  true;

        } else if (categoriaReteIvaValida) {
            
            cuenta.valordebitoasiento  = !(esCredito) ? reteIva : 0;
            cuenta.valorcreditoasiento =  (esCredito) ? reteIva : 0;
            cuenta.valorbaseasiento    =  iva;
            cuenta.valortasaasiento    =  porc_rtiva;
            cuentaContableValida       =  true;

        } else if (categoriaReteFuenteValida) {
            
            cuenta.valordebitoasiento  = !(esCredito) ? retencion_fuente: 0;
            cuenta.valorcreditoasiento =  (esCredito) ? retencion_fuente: 0;            
            cuenta.valorbaseasiento    =  subtotal;
            cuenta.valortasaasiento    =  porcentaje_retefuente;
            cuentaContableValida       =  true;

        } else if (categoriaIcaValida) {

            cuenta.valordebitoasiento  = !(esCredito) ? retencion_ica : 0;
            cuenta.valorcreditoasiento =  (esCredito) ? retencion_ica : 0;
            cuenta.valorbaseasiento    =  subtotal;
            cuenta.valortasaasiento    =  porcentaje_ica;
            cuentaContableValida       =  true;

        } else if (categoriaCreeValida) {

            cuenta.valordebitoasiento  = !(esCredito) ? impuesto_cree : 0;
            cuenta.valorcreditoasiento =  (esCredito) ? impuesto_cree : 0;
            cuenta.valorbaseasiento    =  subtotal;
            cuenta.valortasaasiento    =  porcentaje_cree;
            cuentaContableValida       =  true;

        }

        console.log("CUENTA CONTABLE válida???????????????????????????????????????? = ",cuentaContableValida);
            if (cuentaContableValida) {
                console.log("cuenta ====== ", cuenta);
                var data = this.__JsonFacturaDetalle(cuenta)
                arreglo.push(data);
            }

        }
        console.log("arreglo >>>>>>>>>>>>>>>>>>>>>>> ", arreglo);
        
        return arreglo;
    }

    async __SeparacionMedicamentosInsumos(obj)
    {

        console.log("__SeparacionMedicamentosInsumos >>>>>>>>>>>>> ", obj);

    //Validaciones para identificar el tipo de caso
        let esMedicamento =null;
        let esInsumo =null;
        let tieneIva =null;
        let tienePorcentajeIva =null;
        
        /** Parametrizamos las variables de separacion inicializando en 0 */
        var separacion = {
            medi: 0,
            costo_medi: 0,
            inve_medi: 0,

            medi_g: 0,
            costo_medi_g: 0,
            inve_medi_g: 0,

            insu_g: 0,
            costo_insu_g: 0,
            inve_insu_g: 0,

            insu: 0,
            costo_insu: 0,
            inve_insu: 0,
            
            subtotal: 0,
            servicio: 0,            

            porc_iva:   parseFloat(obj.encabezado.porc_iva   || 0),
            porc_ica:   parseFloat(obj.encabezado.porc_ica   || 0),
            porc_rtf:   parseFloat(obj.encabezado.porc_rtf   || 0),
            porc_cree:  parseFloat(obj.encabezado.porc_cree  || 0),
            porc_rtiva: parseFloat(obj.encabezado.porc_rtiva || 0),
            
            total_gastos: 0,
            iva: 0,

            cree: 0,
            reteIva: 0,
            reteFuente: 0,
            reteIca: 0,

            total: 0
        };

        //Obtenemos los productos de la factura del proveedor
        var detalleFactura = obj.detalle;
        // console.log("vemos los ");
        
        for (const item of detalleFactura) {

            //parsea lo valores para evitar errores en las operaciones
            item.costo = parseFloat(item.costo) || 0;
            item.subtotal = parseFloat(item.subtotal) || 0;
            item.porc_iva = parseFloat(item.porc_iva) || 0;
            item.iva_total = parseFloat(item.iva_total) || 0;
            item.total1 = parseFloat(item.total1) || 0;

            esMedicamento = (item.sw_medicamento === '1');
            esInsumo = (item.sw_insumos === '1');
            tieneIva = (item.iva_total > 0);
            tienePorcentajeIva = (item.porc_iva > 0);


            //toma el iva mas grande en cada interacion
            separacion.porc_iva      = parseFloat((item.porc_iva > separacion.porc_iva) ? item.porc_iva : separacion.porc_iva);


            if (esMedicamento) {
                if (tieneIva) {
                    separacion.medi_g += (item.subtotal * 1000000);
                    separacion.costo_medi_g += (item.costo * 1000000);
                    separacion.inve_medi_g += (item.costo * 1000000);
                } else {
                    separacion.medi += (item.subtotal * 1000000);
                    separacion.costo_medi += (item.costo * 1000000);
                    separacion.inve_medi += (item.costo * 1000000);
                }
            } else if (esInsumo) {
                if (tieneIva) {
                    separacion.insu_g += (item.subtotal * 1000000);
                    separacion.costo_insu_g += (item.costo * 1000000);
                    separacion.inve_insu_g += (item.costo * 1000000);
                } else {
                    separacion.insu += (item.subtotal * 1000000);
                    separacion.costo_insu += (item.costo * 1000000);
                    separacion.inve_insu += (item.costo * 1000000);
                }
            } else {
                separacion.servicio += (item.subtotal * 1000000);
            }


            separacion.iva += (item.iva_total * 1000000);
            
        }

        //total que recibe por parametro desde el encabezado en el caso contrario del valor unitario por el costo
        const valorTotalEncabezado = parseFloat(obj.total) || 0;
        const documentoAjuste = (obj.encabezado && obj.encabezado.wsFi && obj.encabezado.wsFi === 10);
        const documentoDevolucionProveedor = 'prefijo' in obj.encabezado ? (['EDP', 'DPD', 'NDD', 'NCD'].includes(obj.encabezado.prefijo)) : false;

        //en caso que sea ajiste el total lo obtiene totalmente del costo
        const valorTotalDetalle = (documentoAjuste && !documentoDevolucionProveedor) ?
        (separacion.costo_medi_g+separacion.costo_medi+separacion.costo_insu_g+separacion.costo_insu) / 1000000 :
        (separacion.medi+separacion.medi_g+separacion.insu+separacion.insu_g+separacion.servicio+separacion.iva) / 1000000;

        const esNota = obj.prefijo && (obj.prefijo === 'NC' || obj.prefijo === 'ND');
        const diferencia = (valorTotalEncabezado - valorTotalDetalle);
        separacion['valorParcial'] = ((diferencia > 2) || (diferencia < -2));
        console.log("separacion['valorParcial']  >>>>>>> ", separacion['valorParcial'] );
        
        console.log('\nvalorTotalEncabezado: ' + valorTotalEncabezado + ', valorTotalDetalle: ' + valorTotalDetalle);

        if (obj && !esNota && valorTotalEncabezado && separacion['valorParcial']) {
            throw { msg: 'Total encabezado y total detalle no coinciden!!', details: '' };
        }

        //redondea cada una de los valores de la sepacion
        for (const [propiedad, value] of Object.entries(separacion)) {
            if (this.propiedadDebeAfectarse(propiedad)) {
                separacion[propiedad] = Math.ceil(value / 1000000);
            }
        }

        let subtotal = 0;
        let total_gastos = 0;
        separacion.porc_rtiva   = (separacion.iva) ? separacion.porc_rtiva : 0;
        separacion.total_gastos = total_gastos = (separacion.costo_medi_g+separacion.costo_medi+separacion.costo_insu_g+separacion.costo_insu);
        separacion.subtotal     = subtotal = (separacion.medi + separacion.medi_g + separacion.insu + separacion.insu_g + separacion.servicio);

        separacion.cree         = this.applyDiscount(subtotal, separacion.porc_cree, true)  || 0;
        separacion.reteIva      = this.applyDiscount(separacion.iva, separacion.porc_rtiva, true) || 0;
        separacion.reteIca      = this.applyDiscount(subtotal, separacion.porc_ica, true,true)   || 0;
        separacion.reteFuente   = this.applyDiscount(subtotal, separacion.porc_rtf, true)   || 0;
        separacion.total        = (subtotal + separacion.iva);
        separacion['totalFactura'] = valorTotalEncabezado;
        
        console.log('\nSeparacion: ->>>  ', separacion);

        return separacion;


    }

    async propiedadDebeAfectarse(propiedad) {
        const propiedadesNoValidas = ['porc_iva', 'porc_rtiva', 'porc_rtf', 'porc_cree', 'porc_ica', 'valorParcial'];
        const response = !(propiedadesNoValidas.includes(propiedad));

        return response;
    };

    applyDiscount (value, percent, redondear=false, reteIca=false)  {

        let dividirEntre = (reteIca) ? 1000 : 100;
    
        let newPercent = percent * 10000000;
        let response = ((newPercent * value) / 10000000) / dividirEntre;
        response = !(redondear) ? response : Math.ceil(response);
    
        return response;
    };

    cuentaEncabezadoProveedor (obj)
     {
        const prefijo = obj.encabezado.prefijo;
    
    
        const esPagadoConBbva = obj.encabezado.observaciones.toUpperCase().includes('BBVA');
        const esPrefijoEspecial = (prefijo === 'ICTC' || prefijo === 'CCT');
    
        console.log("prefijo = ",prefijo," esPagadoConBbva = ",esPagadoConBbva," esPrefijoEspecial = ",esPrefijoEspecial," obj.tercero.cxp_proveedor = ",obj.tercero.cxp_proveedor)
    
        const cuenta =
            (esPagadoConBbva && esPrefijoEspecial) ? 21051020 :
            (esPrefijoEspecial) ? 21051015 :
            (prefijo === 'ICC') ? 22050501 :
            (prefijo === 'CDC') ? 22050501 :
            (prefijo === 'ICD') ? 22050502 :
            obj.tercero.cxp_proveedor;
    
        return cuenta;
    };

    async fechaActual() {
        let date = new Date();
        let day = String(date.getDate());
        let month = String((date.getMonth()) + 1);
        let year = String(date.getFullYear());
        if (day.length === 1) {
            day = '0' + day;
        }
        if (month.length === 1) {
            month = '0' + month;
        }
    
        return day + '/' + month + '/' + year;
    }

     __JsonFacturaDetalle(obj) {
        const detalle = {
            codcentrocostoasiento: obj.centro_costos_asientos,
            codcentroutilidadasiento: obj.centro_utilidad_asiento,
            codcuentaasiento: obj.numero || obj.cuenta,
            codlineacostoasiento: obj.cod_linea_costo_asiento,
            identerceroasiento: obj.id_tercero_asiento,
            observacionasiento: obj.observacion_asiento,
            valorbaseasiento: parseInt(obj.valorbaseasiento),
            valorcreditoasiento: parseInt(obj.valorcreditoasiento),
            valordebitoasiento: parseInt(obj.valordebitoasiento),
            valortasaasiento: obj.valortasaasiento,
            categoriadescripcion: obj.categoriadescripcion
        };
        return detalle;
    }


    limpiarEncabezadoDocumentoFinanciero = (obj, propiedad) => {

        if (!obj || !obj[propiedad]) {
            throw { msg: 'Formato incorrecto del encabezado de los asientos contables!' };
        }

        if (obj[propiedad].diferencia !== undefined) {
            delete obj[propiedad].diferencia;
        }
        if (obj[propiedad].total1 !== undefined) {
            delete obj[propiedad].total1;
        }
        if (obj[propiedad].total2 !== undefined) {
            delete obj[propiedad].total2;
        }
        if (obj[propiedad].parametrizacion_ws_fi_servicio_id) {
            delete obj[propiedad].parametrizacion_ws_fi_servicio_id;
        }
        if (obj[propiedad].nombre) {
            delete obj[propiedad].nombre;
        }
        if (obj[propiedad].codcentroutilidadasiento) {
            delete obj[propiedad].codcentroutilidadasiento;
        }
        if (obj[propiedad].codcentrocostoasiento) {
            delete obj[propiedad].codcentrocostoasiento;
        }
        if (obj[propiedad].codlineacostoasiento) {
            delete obj[propiedad].codlineacostoasiento;
        }
        if (obj[propiedad].prefijo) {
            delete obj[propiedad].prefijo;
        }

        return;
    };
}

export default sDocHelper;
