import FacturacionDespachosQry from './facturacionDespachos.query';
// import pedidosFarmaciasHelper from '../pedidosFarmacias/pedidosFarmacias.helpers';
import PedidosClienteCtr from '../pedidosCliente/pedidosCliente.controller';
import GlobalQry from './../global/global.query';
// import { glob } from '../../global_helpers/glob';
import UrlsExternas  from '../../lib/UrlsExternas';
import { VENDEDOR_FACT_FCIAS } from '../../lib/Constants';
import Global from '../../global_helpers/global.helpers';
import { SafeNum } from '../../global_helpers/math.helper';
import SOAP from '../../global_helpers/soap.helpers';
import Cnts from '../../lib/Constants'
import Settings from '../../lib/Settings'
import _ from 'lodash';
import fs from 'fs';


import axios from 'axios';
import QRCode from 'qrcode';
import soap from 'soap'
import { env } from 'process';
// import { log } from 'console';



export default  class FacturacionDespachosHlp {

    fndsQry: FacturacionDespachosQry;
    Glb: Global;
    Soap: SOAP;

    constructor() {
        this.Glb = new Global();
        this.Soap = new SOAP();
        this.fndsQry = new FacturacionDespachosQry();
    }

    pscsCtr(): PedidosClienteCtr { return new PedidosClienteCtr(); }
    gblQry(): GlobalQry { return new GlobalQry(); }

    // psfsHlp(): pedidosFarmaciasHelper { return new pedidosFarmaciasHelper(); }

    async listarPedidosClientes(data){
        let pedidos = await this.fndsQry.listarPedidosClientes(data);
        console.log('listarPedidosClientes ::::::::::', pedidos);
        if(pedidos.length)
            pedidos = await this.obtenerDespachosPedidos(data.empresaId, pedidos);
        return pedidos;
    }


    async listarPedidosProceso(data, trx = null){
        let pedidos = await this.fndsQry.procesosDetalleFacturacion(data.idProceso, trx);
        if(pedidos.length)
            pedidos = await this.obtenerDespachosPedidos(data.empresaId, pedidos);
        return pedidos;
    }

    async obtenerDespachosPedidos(empresaId, pedidos){
        pedidos = [...pedidos];
        let error = '';
        let objPedidos = {};
        let despachos = await this.fndsQry.consultarDocumentosPedidos({estado: 0, empresaId: empresaId, pedidoClienteId: pedidos.map(el => el.pedido_cliente_id )})
        despachos.forEach(item => {
            if(objPedidos[item.pedido_cliente_id]) objPedidos[item.pedido_cliente_id].push(item);
            else objPedidos[item.pedido_cliente_id] = [item];
        });
        pedidos.forEach(item => {
            item.documentos = objPedidos[item.pedido_cliente_id] || [];
            if(!item.documentos.length) error = item.pedido_cliente_id;
        })
        if(error) throw {msg: `Problema con el pedido ${error} al listar los pedidos al listar los pedidos`};
        return pedidos;
    }

    async inahilitarDespachoFactura(obj: any){
        let trx = await this.Glb.crearTrx();
        let updates = await this.fndsQry.inahilitarDespachoFactura(obj.empresaId, obj.prefijo, obj.facturaFiscal, obj.opcion, false, false, trx);
        if(updates == 0)
            await this.fndsQry.inahilitarDespachoFactura(obj.empresaId, obj.prefijo, obj.facturaFiscal, obj.opcion, true, true, trx);
        await this.fndsQry.guardarLogEstadoFirmaFactura({...obj, estado: `inhabilitarFactura = ${obj.opcion}.`}, trx)
        trx.commit();

    }

    async generarFacturaIndividual(obj: any){
        await this.validacionesFacturacionIndividual(obj);
        console.log('obj.documentos ::::::::::: ', obj.documentos);
        if(obj.facturaEspecial){
            obj.pedido.tipo_id_vendedor = VENDEDOR_FACT_FCIAS.TIPO_ID;
            obj.pedido.vendedor_id = VENDEDOR_FACT_FCIAS.ID;
        }
        let datosGenerales = await this.datosGeneralesFacturacion(obj);
        obj = {...obj, ...datosGenerales}
        return await this.transaccionGenerarFacturaIndividual(obj);
    }

    async generarFacturacionGrupalPlano(obj: any){
        let req = obj.req;
        delete obj.req;
        
        console.log('obj ::::::::::::::::', obj);
        let gruposSinFactura = await this.fndsQry.consultarGruposSinFactura({grupos: obj.grupos});
        obj.grupos = gruposSinFactura.map(itm => itm.grupo_id);
        console.log('grupos ::::::::::::::::', obj.grupos);
        await this.validacionesFacturacionIndividual(obj);
        if(obj.facturaEspecial){
            obj.pedido.tipo_id_vendedor = VENDEDOR_FACT_FCIAS.TIPO_ID;
            obj.pedido.vendedor_id = VENDEDOR_FACT_FCIAS.ID;
        }
        let datosGenerales = await this.datosGeneralesFacturacion({...obj, throws: false});
        obj = {...obj, ...datosGenerales}
        obj.invalidos = obj.invalidos.length ? this.invalidosAObj(obj.invalidos, 'grupo_id') : {};
        obj.facturados = {};
        for (const grupoId of obj.grupos) {
            if (!obj.invalidos[grupoId]) {
                try {
                    obj.numeracion = obj.numeracion - 1;
                    obj.facturaEspecial = grupoId;
                    obj.facturados[grupoId] = await this.transaccionGenerarFacturaIndividual(obj); 
                } catch (err: any) {
                    let resp = this.Glb.validacionesError({req, wrap: {file: 'facturacionDespachos'}, err});
                    console.log('resp :::::::::::::::', resp);
                    obj.invalidos[grupoId] = {msg: resp.msg}
                    console.error(`❌ ERROR al procesar el grupo ${grupoId}. Motivo:`, resp.msg);
                } finally {
                    this.Glb.setTrx(null);
                }
            }
        }
        console.log('Proceso de facturación secuencial terminado.', obj.invalidos);
        console.log('response', {facturados: obj.facturados, invalidos: obj.invalidos});
        return {validos: obj.facturados, invalidos: obj.invalidos}
        //intento en simultadneo , funciona pero a la hora de obtener el nuero de factura real varios obtienen el mismo
        // const promesas = [];
        // let trx = await this.Glb.crearTrx();
        // obj.grupos.forEach(grupoId => {
        //     if(!obj.invalidos[grupoId]){
        //         obj.numeracion = obj.numeracion -1;
        //         const datosParaFactura = {
        //             ...obj, // Copia todas las propiedades de 'obj'
        //             numeracion: obj.numeracion, // Asigna el número DE ESTA ITERACIÓN
        //             facturaEspecial: grupoId    // Asigna el grupo DE ESTA ITERACIÓN
        //         };
        //         promesas.push(this.transaccionGenerarFacturaIndividual(datosParaFactura, trx));
        //     }
        // })
        // const resultados = await Promise.allSettled(promesas);
        // console.log("\n--- Resultados ---");

        // resultados.forEach((res, index) => {
        //     if (res.status === 'fulfilled') {
        //         console.log(`si Inserción ${index + 1} (datos: ${JSON.stringify(promesas[index])}) exitosa.`);
        //     } else {
        //         console.error(`No Inserción ${index + 1} falló: ${res.reason.message}`);
        //     }
        // });
        // trx.rollback();
    }

    invalidosAObj(invalidos , str){
        let objInvalidos = {}
        invalidos.forEach(itm => {
            let key = itm.data[str];
            if(objInvalidos[key])
                objInvalidos[key].push(itm);
            else
                objInvalidos[key] = [itm];
        })
        return objInvalidos;  
    }

    async validacionesFacturacionIndividual(obj){
        if(obj.tipoIdTercero != obj.pedido.tipo_id_tercero || obj.terceroId != obj.pedido.tercero_id) throw {msg: 'El tercero del pedido no corresponde con el tercero a facturar. Recargue el módulo e intente nuévamente'}
    }

    async datosGeneralesFacturacion(obj){
        console.log('obj :::::::::::::::::::::::::::::. ---------------------------------------', obj);
        if(this.Glb.isEmpty(obj.clientIp)) throw {msg: 'No se pudo identificar la ip'}
        let gblQry:GlobalQry = this.gblQry();
        let datos:any = {};
        if(!obj.facturaEspecial) await this.verificarDesapchoFacturado({
            documentos: obj.documentos, 
            empresaId: obj.empresaId,
            pedidos: obj.esFacturaConsumo ? null : obj.documentos.map(item => item.pedido_cliente_id),
            esFacturaConsumo: obj.esFacturaConsumo
        });
        datos.invalidos =  await this.validarProductosRegulados({facturaEspecial: obj.facturaEspecial, documentos: obj.documentos, tieneProductos: false, throws: obj.throws, grupalId: obj.grupalId});
        let documentoFacturacion = await this.fndsQry.listarPrefijosFacturas({documentoId: obj.documentoId})
        documentoFacturacion = await this.definirConsecutivoAlterno({...documentoFacturacion});
        datos.prefijo = documentoFacturacion.id;
        datos.numeracion = documentoFacturacion.numeracion;
        datos.terceroContrato = await this.fndsQry.consultarTerceroContrato(obj);
        datos.parametrosRetencion = await gblQry.consultarParametrosRetencion(obj);
        await this.fndsQry.consultarDireccionIp(obj.clientIp);
        return datos;
    }

    async generarFacturaAgrupada(obj){
        let validacion = obj.documentos.filter(el => obj.tipoIdTercero != el.tipo_id_tercero || obj.terceroId != el.tercero_id)
        if(validacion.length) throw {msg: `En los siguientes despachos el tercero a facturar no corresponde con el del despacho: ${validacion.map(el => `${el.numero}-${el.prefijo}`).join(', ')}`}
        return await this.__generarFacturasAgrupadas(obj);
    }

    async procesarDespachos(obj){
        //Parametrizacion
        obj.estadoProcesoPedido = '0';
        obj.pedidoMultipleFarmacia = '1';
        obj.idProceso = await this.procesamientoDespachos(obj);
        let factura = await this.generarFacturasAgrupadasEnProceso(obj);
        console.log('factura ::::::::::::', factura);
        return factura;
    }

    async procesamientoDespachos(obj){
        //Parametrizacion
        await this.fndsQry.consultarDireccionIp(obj.clientIp);
        let pedidos = await this.listarPedidosClientes(obj);
        console.log('pedidos :::::::::::::::::::::::::', pedidos);
        if(!pedidos.length) throw {msg: 'No hay pedidos disponibles para facturar'}
        let trx = await this.Glb.crearTrx();
        let idProceso = await this.fndsQry.insertarFacturaEnProceso(obj, trx);
        await this.fndsQry.insertarFacturaEnProcesoDetalle(idProceso, pedidos, trx);
        await this.fndsQry.actualizarEstadoProcesoPedido(pedidos.map(el => el.pedido_cliente_id), trx)
        trx.commit();
        // glob.trx = null;
        return idProceso;
    }

    async generarFacturasAgrupadasEnProceso(obj, trxn = null){
        let trx = await this.Glb.crearTrx(trxn);
        let proceso = await this.fndsQry.procesosFacturacion({filtro: '0', idProceso: obj.idProceso}, trx);
        if(proceso.empresa_id != obj.empresaId) throw {msg: 'Error empresa factura proceso'}
        if(proceso.factura_fiscal || proceso.prefijo) throw {msg: 'Ya tiene una factura'};
        obj.tipoIdTercero = proceso.tipo_id_cliente;
        obj.terceroId = proceso.cliente_id;
        obj.tipoPago = proceso.tipo_pago_id;
        let pedidos = await this.listarPedidosProceso(obj, trx);
        await this.fndsQry.actualizarEstadoProcesoFacturacion({estado: '4', idProceso: obj.idProceso}, trx)
        obj.documentos = pedidos.flatMap(pedido => pedido.documentos);
        // if(!trxn) trx.commit();
        try {
            let fact = await this.__generarFacturasAgrupadas(obj, trx);
            await this.fndsQry.actualizarEstadoProcesoFacturacion({estado: '3', idProceso: obj.idProceso, ...fact}, trx)
            if(!trxn) trx.commit();
            return fact;
        } catch (error:any) {
            await this.fndsQry.actualizarEstadoProcesoFacturacion({estado: '2', idProceso: obj.idProceso, msg: typeof error === 'object' ? JSON.stringify(error) : error}, trx)
            throw error;
        }
    }

    async subirArchivo(obj, trxn = null){
        if(!obj?.productos.length) throw {msg: 'La lista de productos no puede estar vacia'};
        let validacion:any = await this.validarProductosArchivo({empresaId: obj.empresaId, productos: obj.productos});
        obj.grupoId = await this.fndsQry.consultarUltimoGrupo();
        console.log('grupoId ::::::::::::::::::::::::::::::::::', Object.values(validacion.tmpObj));
        await this.fndsQry.insertarProductosConsumo(obj, Object.values(validacion.tmpObj));
        return true;
    }


    async subirArchivoGrupal(obj, trxn = null){
        let productosInsert = [];
        obj.grupal = true;
        if(!obj?.productos.length) throw {msg: 'La lista de productos no puede estar vacia'};
        let validacion:any = await this.validarProductosArchivo({
            grupal: obj.grupal,
            empresaId: obj.empresaId,
            productos: obj.productos,
        });
        console.log('validacion ::::::::::::::::::::::::::::', validacion);
        if(!Object.values(validacion.tmpObj).length) throw {msg: 'La lista de productos quedo vacia despues de la validación.'};
        let grupos;
        if(Object.values(validacion.tmpObj).length == 1){
            grupos = [{id: await this.fndsQry.consultarUltimoGrupo()}];
            obj.grupalId = null;
        } else {
            grupos = await this.fndsQry.consultarConsecutivosGrupo({cantidad: Object.values(validacion.tmpObj).length});
            //Se pretende guardar el rango de grupos para asi identificarlos mas facil
            obj.grupalId = `${grupos[0].id}-${grupos[grupos.length-1].id}`;
        }
        console.log('grupos ::::::::::::::::::::::::::::', grupos);
        console.log('Object.values(validacion.tmpObj).length ::::::::::::::::::::::::::::', Object.values(validacion.tmpObj).length);
        let id;
        Object.values(validacion.tmpObj).forEach((grupo, idx) => { 
            id = grupos[idx].id; 
            Object.values(grupo).forEach(_prod => {
                _prod.grupoId = id; 
                _prod.observacion = `Paciente: ${_prod.nombre} ${_prod.cedula} Concepto: ${obj.observacion}`; 
                productosInsert.push(_prod);
            });
        })
        await this.fndsQry.insertarProductosConsumo(obj, productosInsert);
        return {grupalId: obj.grupalId};
    }

    async validarProductosArchivo(obj){
        let tmpObj = {}
        let invalidos = {}
        // let productosDiferenciaPrecio = [];
        // let productosIncumplenRegulado = [];
        let produtosValidacion = await this.pscsCtr().pscsHlp.psCtl().psHlp.psQry.validarProductoInventariosProductosConCosto(obj.empresaId, obj.productos.map(el => `${el.codigo}`))
        obj.productos.forEach((_prod) => {
            let errores = [];
            let producto = produtosValidacion.find((el) => el.codigo_producto == _prod.codigo);
            if(producto){
                _prod.lote = _prod.lote.toString();
                _prod.fecha_vencimiento = new Date((_prod.fecha_vencimiento - (25567 + 1)) * 86400 * 1000);
                _prod.tipoProductoId = producto.tipo_producto_id;
                _prod.descripcion = producto.descripcion_producto;
                _prod.valor_unitario =  parseFloat(_prod.valor_unitario);
                //crea un string para que sea la llave del obj y asi agrupar
                let str = `${_prod.codigo.trim()}|${_prod.lote.trim()}|${_prod.fecha_vencimiento.toLocaleDateString()}`;
                let tmp;
                if(obj.grupal){
                    if(!tmpObj[_prod.cedula]){
                        tmpObj[_prod.cedula] = {};
                    }
                    tmp = tmpObj[_prod.cedula][str];
                } else {
                    tmp = tmpObj[str];
                }
                if(this.Glb.validacionRegulado({...producto, valor_unitario:  _prod.valor_unitario})) errores.push({data: _prod, msg: `supera el valor regulado que es $ ${producto.precio_regulado}`});
                //valida que el valor sea un nunmero
                if(!(/^\d+$/.test(_prod.cantidad))) errores.push({data: _prod, msg: 'el valor no pudo ser ifentificado como un numero.'});
                else if(tmp) {
                    if(tmp.valor_unitario != _prod.valor_unitario) errores.push({data: _prod, msg: 'esta repetidos pero su valor es direrente o su valor es invalido'});
                    tmp.cantidad += _prod.cantidad;
                } else {
                    if(obj.grupal)
                        tmpObj[_prod.cedula][str] = _prod;
                    else
                        tmpObj[str] = _prod;
                }
            } else errores.push({data: _prod, msg: 'no existe en inventario o su costo en inventario no es mayor a 0'});
            if(errores.length){
                if(invalidos[_prod.codigo])
                    invalidos[_prod.codigo] = [...invalidos[_prod.codigo], ...errores]
                else
                    invalidos[_prod.codigo] = errores;
            }
        });
        if(Object.keys(invalidos).length) throw {msg: 'Errores Validacion Plano', payload: {invalidos}}
        // if(productosInvalidos.length) throw {msg: `Los siguientes productos no existen en inventario o su costo en inventario no es mayor a 0: ${productosInvalidos.map(el => el.codigo).join(',')}`};
        // if(productosDiferenciaPrecio.length) throw {msg: `Los siguientes productos estan repetidos pero su valor es direrente o su valor es invalido: ${productosInvalidos.map(el => el.codigo).join(',')}`};
        // if(productosIncumplenRegulado.length) throw {msg: `Los siguientes productos superan el valor regulado: ${productosInvalidos.map(el => el.codigo).join(',')}`};
        return {invalidos, tmpObj};
    }

    async __generarFacturasAgrupadas(obj, trxn = null){
        let gblQry:GlobalQry = this.gblQry();
        obj.documentoId = obj.facturacionCosmitet === 1 ? await gblQry.obtenerVariableSystem(`documento_factura_cosmitet_${obj.empresaId}`, 'FacturasDespacho') : obj.documentoId;
        let datosGenerales = await this.datosGeneralesFacturacion(obj);
        obj = {...obj, ...datosGenerales}
        return await this.transaccionGenerarFacturaAgrupada(obj, trxn);
    }

    async transaccionGenerarFacturaAgrupada(obj:any, trxn = null){
        let trx = await this.Glb.crearTrx(trxn);
        if(obj.empresa != obj.empresaId) throw {msg: 'Error empresa'}
        if(obj.documentos.length == 1 && obj.facturacionCosmitet !== 1 && obj.esFacturaConsumo !== true) throw {msg: 'El pedido es multiple debe tener mas de un documento'}
        let porcentajeRtf = '0';
        let porcentajeIca = '0';
        let porcentajeReteiva = '0';
        let porcentajeCree = obj.terceroContrato.porcentaje_cree;
        if (obj.parametrosRetencion.sw_rtf === '1' || obj.parametrosRetencion.sw_rtf === '3')
            porcentajeRtf = obj.terceroContrato.porcentaje_rtf;
        if (obj.parametrosRetencion.sw_ica === '1' || obj.parametrosRetencion.sw_ica === '3')
            porcentajeIca = obj.terceroContrato.porcentaje_ica;
        if (obj.parametrosRetencion.sw_reteiva === '1' || obj.parametrosRetencion.sw_reteiva === '3')
            porcentajeReteiva = obj.terceroContrato.porcentaje_reteiva;

        await this.fndsQry.insertarHeaderfacturaAgrupada({
            ...obj,
            porcentajeRtf,
            porcentajeIca,
            porcentajeReteiva,
            porcentajeCree
        }, trx);

        let datosFactura = await this.insertarDetailfacturaAgrupada(obj, trx);
        console.log('vamos bien :3');
        // if(!trxn) trx.commit();
        if(!trxn) trx.commit();
        return datosFactura;

    }

    async transaccionGenerarFacturaIndividual(obj:any, trxn = null){
        let trx = await this.Glb.crearTrx(trxn);
        if(obj.empresa != obj.empresaId) throw {msg: 'Error empresa'}
        if(obj.documentos.length > 1) throw {msg: 'El pedido es individual solo debe tener un documento'}
        let porcentajeRtf = '0';
        let porcentajeIca = '0';
        let porcentajeReteiva = '0';
        let porcentajeCree = obj.terceroContrato.porcentaje_cree;
        if (obj.parametrosRetencion.sw_rtf === '1' || obj.parametrosRetencion.sw_rtf === '3')
            porcentajeRtf = obj.terceroContrato.porcentaje_rtf;
        if (obj.parametrosRetencion.sw_ica === '1' || obj.parametrosRetencion.sw_ica === '3')
            porcentajeIca = obj.terceroContrato.porcentaje_ica;
        if (obj.parametrosRetencion.sw_reteiva === '1' || obj.parametrosRetencion.sw_reteiva === '3')
            porcentajeReteiva = obj.terceroContrato.porcentaje_reteiva;

        await this.fndsQry.insertarHeaderfacturaIndividual({
            ...obj,
            porcentajeRtf,
            porcentajeIca,
            porcentajeReteiva,
            porcentajeCree
        }, trx);
        let datosFactura = await this.insertarDetailfacturaIndividual(obj, trx);
        // if(!trxn) trx.commit();
        if(!trxn) trx.commit();
        return datosFactura;
    }

    async insertarDetailfacturaAgrupada(obj, trx = null){
        let invalidos:Array<any> = [];
        let detalle:Array<any> = [];
        let documentosFacturacion:Array<any> = obj.esFacturaConsumo === true ? obj.documentos : await this.__guardarDespachoIndividual(obj, trx);
        console.log('documentosFacturacion ::::::::::::::::::::::::', documentosFacturacion);
        documentosFacturacion.forEach(documento => {
            console.log('documento.detalle ::::::::::::::', documento.detalle);
            documento.detalle.forEach(producto => {

                if((producto.total_costo - producto.valor_total_iva) > 12000)
                        invalidos.push(producto);
                else{
                    if (obj.terceroContrato.facturar_iva === '0')
                        producto.porcentaje_gravamen = 0;

                    detalle.push({
                        empresa_id: documento.empresa_id,
                        numeracion: obj.numeracion,
                        prefijo: obj.prefijo,
                        codigo_producto: producto.codigo_producto,
                        cantidad: producto.cantidad,
                        valor_unitario: producto.valor_unitario,
                        lote: producto.lote,
                        fecha_vencimiento: producto.fecha_vencimiento,
                        porcentaje_gravamen: producto.porcentaje_gravamen,
                        prefijoDocumento: documento.prefijo,
                        numeroDocumento: documento.numero,
                        numeroPedido: documento.pedido,
                        tipoIdVendedor: documento.tipo_id_vendedor,
                        vendedorId: documento.vendedor_id,
                    });
                }

            })
        })
        if(invalidos.length)
            throw { msg: `En los siguientes productos el total costo supera el valor total: ${invalidos.map(item => item.codigo_producto + ' (' + item.lote + '-' + item.fecha_vencimiento_producto.split(' ')[0] + ') Costo: ' + item.total_costo + ' Valor: ' + item.valor_total_iva  ).join(',')}`};
        console.log('Esto es lo que se va a insertarr ::::::', detalle)
        await this.fndsQry.insertarFacturaAgrupadaDetalle(detalle, 'inv_facturas_agrupadas_despacho_d', trx);
        if(!(obj.esFacturaConsumo === true)){
            await this.__ValidarValorFactura({empresaId: obj.empresaId, prefijo:obj.prefijo, facturaFiscal: obj.numeracion, agrupada: true, docts: documentosFacturacion}, trx);
        }
        await this.__ValidarSaltoConsetivo(obj.prefijo, trx);
        await this.__ValidarDetalleFactura(obj.empresaId, obj.prefijo, obj.numeracion, true, trx, detalle.length);
        await this.__ValidarEstadoDesapachos(documentosFacturacion, trx);
        if(!(obj.esFacturaConsumo === true)) await this.fndsQry.actualizarEstadoFacturaPedido({pedidos: documentosFacturacion.map(el => el.pedido), estado: '1'}, trx)
        obj.agrupada = true;
        obj.facturaFiscal = await this.actualizarNumeroFacturaT(obj, trx);
        await this.fndsQry.actualizarSaldo(obj, trx);
        return {prefijo: obj.prefijo, facturaFiscal: obj.facturaFiscal, terceroId: obj.terceroId, tipoIdTercero: obj.tipoIdTercero};
    }

    async insertarDetailfacturaIndividual(obj, trx = null){
        obj.swTipoFactura = '1';
        let documentosFacturacion:Array<any> = [];
        let invalidos:Array<any> = [];
        let detalle:Array<any> = [];
        let facturaEspecial:any = {};

        documentosFacturacion = obj.facturaEspecial ? await this.__DatosProductoConsumo(obj.facturaEspecial, trx) :
                                await this.__guardarDespachoIndividual(obj, trx);
        console.log('documentos :::::::::', documentosFacturacion);
        documentosFacturacion.forEach(documento => {
            documento.detalle.forEach(producto => {

                if((producto.total_costo - producto.valor_total_iva) > 12000)
                        invalidos.push(producto);
                else{
                    if (obj.terceroContrato.facturar_iva === '0')
                        producto.porcentaje_gravamen = 0;

                    detalle.push({
                        empresa_id: documento.empresa_id || producto.empresa_id ,
                        numeracion: obj.numeracion,
                        prefijo: obj.prefijo,
                        codigo_producto: producto.codigo_producto,
                        cantidad: producto.cantidad,
                        valor_unitario: producto.valor_unitario,
                        lote: producto.lote,
                        fecha_vencimiento: producto.fecha_vencimiento,
                        porcentaje_gravamen: producto.porcentaje_gravamen
                    });
                    facturaEspecial.empresa_id = documento.empresa_id;
                    facturaEspecial.numeracion = obj.numeracion;
                    facturaEspecial.prefijo = obj.prefijo;
                }

            })
        })
        if(invalidos.length)
            throw { msg: `En los siguientes productos el total costo supera el valor total: ${invalidos.map(item => item.codigo_producto + ' (' + item.lote + '-' + item.fecha_vencimiento_producto.split(' ')[0] + ') Costo: ' + item.total_costo + ' Valor: ' + item.valor_total_iva  ).join(',')}`};
        obj.numeroProductosInsertados = await this.fndsQry.__insertarFacturaIndividualDetalle(detalle, trx);
        await this.__ValidarValorFactura({facturaEspecial: obj.facturaEspecial, empresaId: obj.empresaId, prefijo:obj.prefijo, facturaFiscal: obj.numeracion, agrupada: false, docts: documentosFacturacion}, trx);
        await this.__ValidarEstadoDesapachos(documentosFacturacion, trx);
        await this.__ValidarDetalleFactura(obj.empresaId, obj.prefijo, obj.numeracion, false, trx, detalle.length);
        await this.__ValidarSaltoConsetivo(obj.prefijo, trx);
        obj.facturaFiscal = await this.actualizarNumeroFacturaT(obj, trx);
        if(obj.facturaEspecial) await this.fndsQry.actualizarProductoConsumo(obj, trx);
        await this.fndsQry.actualizarSaldo(obj, trx);
        return {prefijo: obj.prefijo, facturaFiscal: obj.facturaFiscal, terceroId: obj.terceroId, tipoIdTercero: obj.tipoIdTercero}
    }

    async __DatosProductoConsumo(facturaEspecial, trx = null){
        let productos = await this.fndsQry.consultarProductosConsumo(facturaEspecial, trx);
        return [{detalle: productos}];
    }


    async imprimirCsv(data){
        let productos = await this.fndsQry.listarProductosConsumo({...data, pagina: null});
        let pdf  = await this.__generarCsvBarranquilla(productos);
        console.log('filename --- ::::::::::::::', pdf);
        return { pdf };
    }

    async __generarCsvBarranquilla(data){
        let fields = ["codigo_producto", "cantidad", "lote", "fecha_vencimiento", "valor_unitario", "va"];
        let fieldNames = ["CODIGO", "CANTIDAD", "LOTE", "FECHA VENCIMIENTO", "VALOR UNITARIO", "IVA"];
        let opts = {
            fields,
            del: ';',
            fieldNames,
            fileName: 'temportal-consumo.csv',
            hasCSVColumnTitle: 'Productos Consumo'
        };
        let fileName = await this.Glb.jsonToCsv(data, opts);
        if(fileName) return fileName;
        else  throw {msg: 'Error al generar  el csv'};

    }


    async __guardarDespachoIndividual(obj, trx = null){
        let e008Hlp = this.pscsCtr().pscsHlp.e008Ctl().e008Hlp;
        let documentosFacturacion = [];
        let documentosInvalidos = [];
        let documentos = await e008Hlp.e008Qry.obtenerDocumentoBodega({documentos: obj.documentos, tipo: 1, terceroId: obj.terceroId, tipoIdTercero: obj.tipoIdTercero});
        if(!documentos.length) throw {msg: 'Error al consultar los documentos de bodega.'};
        let documentosDetalle = await e008Hlp.e008Qry.obtenerTotalDetalleDespacho(null, null, null, null, documentos);
        obj.documentos.forEach(documento => {
            let _documento = documentos.find(el => el.empresa_id == documento.empresa_id && el.prefijo == documento.prefijo && el.numero == documento.numero)
            if(_documento){
                let productos = [];
                let nuevo = [];
                documentosDetalle.forEach(el => {
                    if(el.empresa_id == documento.empresa_id && el.prefijo == documento.prefijo && el.numero == documento.numero) productos.push(el)
                    else nuevo.push(el);
                });
                if(productos.length != _documento.numero_items) documentosInvalidos.push(documento);
                _documento.detalle = productos;
                documentosDetalle = nuevo;
                documentosFacturacion.push(_documento);
            } else documentosInvalidos.push(documento);
        })
        if(documentosInvalidos.length) throw {msg: `Error al consultar los siguientes documentos: ${documentosInvalidos.map(el => `${el.prefijo}-${el.numero}`).join(',')}`};
        await this.fndsQry.actualizarDespacho({docts: documentosFacturacion}, trx)
        return documentosFacturacion;
    }





    async validarProductosRegulados(obj){
        let productosInvalidos:Array<any> = [];
        console.log('obj ::::::::::::::---------', obj);
        let productosValidacion:Array<any> = obj.facturaEspecial ? await this.fndsQry.validarProductosReguladosPenitas(obj) : await this.fndsQry.validarProductosRegulados(obj);
        productosValidacion.forEach((desp)=>{
            if(this.Glb.validacionRegulado(desp)){
                let msg =  `${desp.codigo_producto} - ${desp.descripcion} ($ ${desp.precio_regulado})`;
                if(obj.throws === false) msg = `valor supera precio regunlado:  ${msg}`
                productosInvalidos.push({data:desp , msg});
            }
        })
        console.log('obj.throw ::::::::::::::', obj.throws);
        if(obj.throws !== false && productosInvalidos.length) throw {msg: `Verificar Precio Regulado de los sgts productos: ${productosInvalidos.map(itm => itm.msg).join(', ')}`}
        return productosInvalidos
    }

    // async __verificarDesapchoFacturado(documentos:Array<any>, empresaId:string = null){
    async __verificarDesapchoFacturado(obj){
        let noEncontrados:Array<any> = [];
        let documentosDespacho:Array<any> = await this.fndsQry.despachoClientes(obj);
        console.log('documentosDespacho ::::::::::::::::::::::::::::', documentosDespacho);
        obj.documentos.forEach(el => {
            if(!documentosDespacho.find(itm => el.prefijo == itm.prefijo && el.numero == itm.numero))
                noEncontrados.push(`${el.prefijo}-${el.numero}`);
        })
        return noEncontrados;
    }


    async __verificarProductoFacturado(obj){
        let encontrados:Array<any> = [];
        let productosFacturados:Array<any> = await this.fndsQry.validacionProductosFacturados(obj);
        console.log('productosFacturados ::::::::::::::::::::::::::::', productosFacturados);
        obj.productos.forEach(el => {
            if(productosFacturados.find(itm => el.pedido_cliente_id == itm.pedido_cliente_id && el.codigo_producto == itm.codigo_producto && el.lote == itm.lote && el.fecha_vencimiento == itm.fecha_vencimiento))
                encontrados.push(`${el.prefijo}-${el.factura_fiscal} ${el.codigo_producto} Fv:${el.fecha_vencimiento} Lte:${el.lote}`);
        })
        return encontrados;
    }

    async definirConsecutivoAlterno(documentoFacturacion){
        //Puede que a futuro cambien pero por ahora solo consiste en convertir el consecutivo
        documentoFacturacion.numeracion = parseInt(documentoFacturacion.numeracion)*-1;
        return documentoFacturacion;
    }

    async   __ValidarValorFactura(obj:any, trx = null){
        let factura = await this.fndsQry.__ValidarValorFactura(obj, trx);
        console.log('factura ::::::', factura );
        if((parseFloat(factura.valor_total) - parseFloat(factura.valor)) >= 1)
            throw { msg: 'El valor de la cabera y el detalle son diferentes.'};
        if((parseFloat(factura.incorrectos) > 0))
            throw { msg: 'Error al actualizar los despachos.'};
    }

    async   __ValidarEstadoDesapachos(documentosFacturacion, trx = null){
        let depachosPendientes = await this.fndsQry.__ValidarEstadoDesapachos({}, trx);
        console.log('depachosPendientes :::::::::', depachosPendientes);
        //Toca meter esta validacion para el caso en que un pedido tenga varios depachos y solo se este facturando uno de esos.
        //SE INTENTO PERO SE DEJA PASA DESPUESSS
        // if(depachosPendientes.length) {
        //     depachosPendientes = depachosPendientes.filter(el => {
        //         let documentos = documentosFacturacion.filter(itm => el.pedido_cliente_id == itm.pedido);
        //         return documentos.filter(itm => `${el.prefijo}-${el.numero}` != `${itm.prefijo}-${itm.numero}`).length == 0
        //     })
        //     if(depachosPendientes.length) throw { msg: `Los siguientes despachos se encuentran pedientes: ${depachosPendientes.map(el => `${el.prefijo}-${el.numero} Pedido:${el.pedido_cliente_id}`).join(', ')}`};
        // }

        if(depachosPendientes.length)
            throw { msg: `Los siguientes despachos se encuentran facturados pero siguen pedientes: ${depachosPendientes.map(el => `${el.prefijo}-${el.numero} Pedido:${el.pedido_cliente_id}`).join(', ')}`};
    }

    async __ValidarDetalleFactura(empresaId: string, prefijo: string, facturaFiscal: string|number, agrupada: boolean, trx = null, totalProductos: number = null){
        let numroProductos = await this.fndsQry.__obtenerCantidadProductosFactura(empresaId, prefijo, facturaFiscal, agrupada, trx);
        if(numroProductos == 0) throw { msg: `El detalle de la factura se encuentra vacio`};
        if(!this.Glb.isEmpty(numroProductos, false)){
            if(totalProductos == 0) throw { msg: `El listado de documentos se encuentra vacio`};
            if(totalProductos != numroProductos) throw { msg: `Se presento un error al validar el detalle de la fac.`}
        }
    }

    async __ValidarSaltoConsetivo(prefijo: string, trx = null){
        let consecutivosSinSiguiente = await this.fndsQry.__ValidarSaltoConsetivo(prefijo, trx);
        consecutivosSinSiguiente.pop();
        if(consecutivosSinSiguiente.Length) throw { msg: `No se puede generar la factura ya que hay un salto en el consecivo: ${consecutivosSinSiguiente.map(item => item.actual + 1).join(', ')}`};
    }

    async actualizarNumeroFacturaT(obj, trx){
        obj.facturaFiscal = await this.fndsQry.actualizarNumeroFacturaT(obj, trx);
        await this.consultarExisteFactura(obj.empresaId, obj.prefijo, obj.facturaFiscal);
        await this.fndsQry.actualizarNumeracionT(obj, trx);
        await this.fndsQry.insertarPcFactura({...obj, swTipoFactura: '1'}, trx);
        return obj.facturaFiscal;
    }

    async consultarExisteFactura(empresaId: string, prefijo: string, facturaFiscal: number,trx = null){
        let factura = await this.fndsQry.consultarExisteFactura(empresaId, prefijo, facturaFiscal, trx);
        if(factura.Length) throw { msg: `La facura ya existe.`};
    }

    async verificarDesapchoFacturado(obj){
        let despachosFacturados = await this.__verificarDesapchoFacturado(obj);
        if(despachosFacturados.length) throw {msg: `Los siguientes despachos ya se encuentran facturados o devueltos: ${despachosFacturados.join(', ')}`}
    }


    async verificarProductoFacturado(obj){
        let despachosFacturados = await this.__verificarProductoFacturado(obj);
        if(despachosFacturados.length) throw {msg: `Los siguientes despachos ya se encuentran facturados o devueltos -----------------: ${despachosFacturados.join(', ')}`}
    }
    


    async consultarDetalleTemporalFacturaConsumo(obj){
        obj.estado = obj.estado === 0 ? 6 : 4;
        let detalle = await this.fndsQry.consultarDetalleTemporalFacturaConsumo(obj);
        return detalle;
    }

    async obtenerDetallePorFacturar(obj){
        obj.estado = 1;
        let detalle = await this.fndsQry.obtenerDetallePorFacturar(obj);
        return detalle;
    }

    async eliminarProductoTemporalFacturaConsumo(obj: any){
        // let trx = await this.fndsQry.knex.transaction();
        // glob.trx = trx;
        let trx = await this.Glb.crearTrx();
        obj.pedidoClienteId = await this.fndsQry.eliminarProductoTemporalFacturaConsumo(obj, trx);
        console.log('obj.numeroPedido', obj.pedidoClienteId);
        await this.__consultarTemporaldetalleFactura(obj, trx);
        let detalle = await this.fndsQry.consultarDetalleTemporalFacturaConsumo({estado: 5, idFacturaXConsumo: obj.idFacturaXConsumo}, trx)
        await this.fndsQry.actualizarValorTotalTemporalFacturaConsumo({idFacturaXConsumo: obj.idFacturaXConsumo, ...this.calcularValoresTemporalConsumo(detalle), estado: 3}, trx);
        trx.commit();
        return true;
    }

    async eliminarTotalTemporalFacturaConsumo(obj: any){
        // let trx = await this.fndsQry.knex.transaction();
        // glob.trx = trx;
        let trx = await this.Glb.crearTrx();
        await this.fndsQry.eliminarDetalleTemporalFacturaConsumo(obj, trx);
        await this.fndsQry.eliminarTemporalFacturaConsumo(obj, trx);
        trx.commit();
        return true;
    }

    async __consultarTemporaldetalleFactura(obj: any ,trx = null){
        let detalle = await this.fndsQry.consultarDetalleTemporalFacturaConsumo({estado: 3, pedidoClienteId: obj.pedidoClienteId}, trx);
        if(detalle.length) this.fndsQry.actualizarEstadoFacturaPedido({pedido: obj.pedidoClienteId, estado: '0'}, trx)
    }

    async generarTemporalFacturaConsumo(obj: any){
        obj.documentoDetalle.cant = parseInt(obj.documentoDetalle.cant);
        obj.documentoDetalle.cantidad_despachada = parseInt(obj.documentoDetalle.cantidad_despachada);
        if(obj.documentoDetalle.cant <= 0) throw {msg: 'La cantidad no puede ser 0'}
        let detalle = await this.fndsQry.consultarDetalleTemporalFacturaConsumo({
            codigoProducto: obj.documentoDetalle.codigo_producto,
            lote: obj.documentoDetalle.lote,
            empresaId: obj.empresaId,
            tipoIdTercero: obj.tipoIdTercero,
            terceroId: obj.terceroId,
            prefijo: obj.documentoDetalle.prefijo,
            numero:obj.documentoDetalle.numero,
            estado: 1
        })
        if(obj.documentoDetalle.cant > obj.documentoDetalle.cantidad_despachada ||  detalle.length && obj.documentoDetalle.cant > (obj.documentoDetalle.cantidad_despachada - detalle[0].cantidad_despachada))
            throw {msg: 'La nueva cantidad no debe superar a la cantidad a facturar'};
        // let documentoFactura = await gblQry.obtenerVariableSystem(`documento_factura_${obj.empresaId}`, 'FacturasDespacho');
        obj.terceroContrato = await this.fndsQry.consultarTerceroContrato(obj);
        await this.fndsQry.consultarDireccionIp(obj.clientIp);
        let temporales = await this.fndsQry.listarFacturasTemporales({
            tipoIdTercero: obj.tipoIdTercero,
            terceroId: obj.terceroId,
            pagina: 1,
            empresaId: obj.empresaId,
            sinFacturar: true
        });
        // console.log('temporales :::::::::::::::::::::::::::::::::', temporales);
        // let trx = await this.fndsQry.knex.transaction();
        // glob.trx = trx;
        let trx = await this.Glb.crearTrx();
        //ASi estaba antes por lo tanto si tenia idFacturaXConsumo creaba un nuevo temporal
        // if(!(temporales.length && obj.idFacturaXConsumo)){
        //     obj.idFacturaXConsumo = await this._generarTemporalFacturaConsumo(obj, trx);
        // }
        if(!obj.idFacturaXConsumo){
            let gblQry:GlobalQry = this.gblQry();
            obj.parametrosRetencion = await gblQry.consultarParametrosRetencion(obj);
            obj.idFacturaXConsumo = await this._generarTemporalFacturaConsumo(obj, trx);
        }
        await this.fndsQry.insertarDetalleFacturaConsumo(obj, trx);
        detalle = await this.fndsQry.consultarDetalleTemporalFacturaConsumo({estado: 5, idFacturaXConsumo: obj.idFacturaXConsumo}, trx);
        await this.fndsQry.actualizarValorTotalTemporalFacturaConsumo({idFacturaXConsumo: obj.idFacturaXConsumo, ...this.calcularValoresTemporalConsumo(detalle), estado: 0}, trx);
        await this.fndsQry.actualizarEstadoFacturaPedido({pedido: obj.documentoDetalle.pedido_cliente_id ,estado: '2'})
        trx.commit();
        return obj.idFacturaXConsumo;
    }


    async _generarTemporalFacturaConsumo(obj: any, trx){
        let porcentajeRtf = '0';
        let porcentajeIca = '0';
        let porcentajeReteiva = '0';
        let porcentajeCree = obj.terceroContrato.porcentaje_cree;
        if (obj.parametrosRetencion.sw_rtf === '1' || obj.parametrosRetencion.sw_rtf === '3')
            porcentajeRtf = obj.terceroContrato.porcentaje_rtf;
        if (obj.parametrosRetencion.sw_ica === '1' || obj.parametrosRetencion.sw_ica === '3')
            porcentajeIca = obj.terceroContrato.porcentaje_ica;
        if (obj.parametrosRetencion.sw_reteiva === '1' || obj.parametrosRetencion.sw_reteiva === '3')
            porcentajeReteiva = obj.terceroContrato.porcentaje_reteiva;
        let idFacturaConsumo = await this.fndsQry.insertarFacturaConsumo({...obj, porcentajeRtf, porcentajeIca, porcentajeReteiva, porcentajeCree}, trx);
        return idFacturaConsumo;

    }

    calcularValoresTemporalConsumo(detalle: Array<any>) {
        let resp = {
            valorTotal: 0,
            valorSubTotal: 0,
            valorTotalIva: 0,
        }

        detalle.forEach(row => {
            const cantidadDespachada = parseFloat(row.cantidad_despachada);
            const valorUnitario = parseFloat(row.valor_unitario);
            const porcentajeIva = parseFloat(row.porc_iva);

            resp.valorSubTotal += cantidadDespachada * valorUnitario;
            resp.valorTotalIva += (valorUnitario * porcentajeIva) / 100;
            resp.valorTotal += cantidadDespachada * (valorUnitario + (valorUnitario * porcentajeIva) / 100);
        });
        return resp;
    }

    async guardarFirma(obj: any) {
        let invalidos = [];
        let facturas = obj.facturas.map(fact => {
            if(fact.inhabilitarFactura) invalidos.push(fact);
            fact.estado = `firmaUrl = ${obj.firma}`;
            return fact;
        });
        if(invalidos.length) throw {msg: `las sgts facturas no estan disponibles para despachar: ${invalidos.map(el => `${el.prefijo}-${el.facturaFiscal}`).join(',')}`}
        // let trx = await this.fndsQry.knex.transaction();
        // glob.trx = trx;
        let trx = await this.Glb.crearTrx();
        await this.fndsQry.guardarLogEstadoFirmaFactura(facturas, trx);
        let indviduales =  await this.fndsQry.guardarFirma({...obj, facturas}, false, trx);
        let agrupados =  await this.fndsQry.guardarFirma({...obj, facturas}, true, trx);
        if((indviduales + agrupados) != facturas.length) throw {msg: 'Error al actualizar la firma'}
        console.log('ORIGINAL :::::::::::::::::::::::::::');
        trx.commit();
    }

    async generarFacturaXConsumo(obj: any) {
        console.log('obj ::::::::::::::::::::::::::::::::::.', obj);
        obj.facturacionCosmitet = 0;
        obj.esFacturaConsumo = true;
        obj.empresa = obj.empresaId;
        let temporal = await this.fndsQry.listarFacturasTemporales(obj);
        if(temporal.length != 1) throw {msg: 'Error al consultar el temporal'};
        let detalle = await this.fndsQry.consultarDetalleTemporalFacturaConsumo({estado: 2, ...obj});
        if(detalle.length <= 0) throw {msg: 'No hay productos en temporal'};
        //IMPORTANTE: se añade esta validación para que no queden otros despachos 'volando' en otros temporales
        let productosEnTermporal = await this.consultarDetalleTemporalFacturaConsumo({terceroId: obj.terceroId, tipoIdTercero: obj.tipoIdTercero, empresaId: obj.empresaId});
        if(detalle.length != productosEnTermporal.length) throw {msg: `El facturar tiene ${detalle.length} pero hay otros ${productosEnTermporal.length-detalle.length} en otros temporales, añadalos al temporal actual o eliminelos`}
        //IMPORTANTE: se añade esta validación para que no queden otros despachos 'volando' en otros temporales
        console.log('detalle :::::::::::::::::', detalle);
        let invalidos = detalle.filter(item => item.total_costo_producto >  parseFloat(item.valor_total) || item.total_costo_producto >  parseFloat(item.valor_total_producto))
        if(invalidos.length)
            throw { msg: `En los siguientes productos el total costo supera el valor total: ${invalidos.map(item => item.codigo_producto + ' (' + item.lote + '-' + item.fecha_vencimiento + ') Costo: ' + item.total_costo_producto + ' Valor: ' + parseFloat(item.valor_total)  ).join(',')}`, status: 400 };
        let documentos = detalle.map(el => { return {prefijo: el.prefijo, numero: el.factura_fiscal, codigo_producto: el.codigo_producto, empresaId: el.empresa_id}})

        let gblQry:GlobalQry = this.gblQry();
        obj.documentoId = await gblQry.obtenerVariableSystem(`documento_factura_${obj.empresaId}`, 'FacturasDespacho');
        let datosGenerales = await this.datosGeneralesFacturacion({...obj, documentos});
        obj = {...obj, ...datosGenerales}
        await this.verificarProductoFacturado({productos: detalle});
        let documentosFacturar = await this.fndsQry.obtenerDetallePorFacturar({estado: 0, documentos});
        console.log('documentosFacturar ::::::::::::::::::::::::::::::',  documentosFacturar);
        let trx = await this.Glb.crearTrx();
        await this.fndsQry.actualizarValorTotalTemporalFacturaConsumo({idFacturaXConsumo: obj.idFacturaXConsumo, estado: 1, swFacturacion: 2}, trx);
        obj.documentos = detalle.map(el => { return {
            empresa_id: obj.empresaId,
            prefijo: el.prefijo,
            numero: el.factura_fiscal,
            pedido: el.pedido_cliente_id,
            tipo_id_vendedor: el.tipo_id_vendedor,
            vendedor_id: el.vendedor_id,
            detalle : [{
                valor_sub_total: el.valor_sub_total,
                total_costo: el.valor_sub_total,
                porcentaje_gravamen: el.porc_iva,
                codigo_producto: el.codigo_producto,
                cantidad: el.cantidad_despachada,
                valor_unitario: el.valor_unitario,
                lote: el.lote,
                fecha_vencimiento: el.fecha_vencimiento,
            }]
        }})
        let factura = await this.transaccionGenerarFacturaAgrupada(obj, trx);
        let detalleFactura = await this.fndsQry.consultarDetalleFacturaConsumo({...factura, empresaId: obj.empresaId}, trx);
        let unidadesDistribuidas = await this.__distribuirUnidadesFacturadas(detalleFactura, documentosFacturar);
        if(unidadesDistribuidas.length <= 0) throw {msg: 'Erro al obtener la unidades distrubuidas'};
        await Promise.all(unidadesDistribuidas.map(async (el) => {
            await this.fndsQry.actualizarCantidadFacturadaXConsumo(el, trx);
        }));
        await this.fndsQry.actualizarValorTotalTemporalFacturaConsumo({idFacturaXConsumo: obj.idFacturaXConsumo, estado: 2, swFacturacion: 1, ...factura}, trx);
        let estadosPedido = await this.fndsQry.consultarEstadoPedido({documentos}, trx)
        estadosPedido = estadosPedido.filter(el => el.estado_pedido == 1);
        if(estadosPedido.length) await this.__actualizarEstadoFacturaPedidoDespacho(estadosPedido, trx)
        await this.__ValidarValorFactura({empresaId: obj.empresaId, prefijo: factura.prefijo, facturaFiscal: factura.facturaFiscal, agrupada: true, docts: documentos}, trx);
        trx.commit();
        return factura;
    }

    async __actualizarEstadoFacturaPedidoDespacho(pedidos, trx = null){
        await this.fndsQry.actualizarEstadoFacturaPedido({pedidos: pedidos.map(el => el.pedido_cliente_id), estado: '1'}, trx)
        await this.fndsQry.actualizarDespacho({docts: pedidos}, trx)
    }

    __distribuirUnidadesFacturadas(datos, productos){
        let productosActualizados = [];
        let unidadesDistribuidas = [];
        datos.forEach(dato => {
            productos.forEach(function (row) {
                let despacho;
                if (dato.codigo_producto === row.codigo_producto
                        && dato.lote === row.lote
                        && dato.prefijo_documento === row.prefijo
                        && dato.fecha_vencimiento === row.fecha_vencimiento
                        && dato.numeracion_documento === row.numero) {


                    if (productosActualizados.length > 0) {

                        if (dato.codigo_producto === productosActualizados[0].codigo_producto
                            && dato.lote === productosActualizados[0].lote
                            && dato.prefijo_documento === productosActualizados[0].prefijo
                            && dato.numeracion_documento === productosActualizados[0].numero) {

                            if (dato.cantidad >= row.cantidad) {
                                despacho = parseInt(row.cantidad);
                                dato.cantidad = (parseInt(dato.cantidad) - parseInt(row.cantidad));
                            } else {
                                despacho = dato.cantidad;

                            }

                        } else {

                            dato.cantidad = parseInt(dato.cantidad2);

                            if (parseInt(dato.cantidad) >= parseInt(row.cantidad)) {
                                despacho = row.cantidad;
                                dato.cantidad = (dato.cantidad - row.cantidad);
                            } else {
                                despacho = dato.cantidad2;
                            }

                        }

                    } else {

                        if (parseInt(dato.cantidad) >= parseInt(row.cantidad)) {
                            despacho = row.cantidad;
                            dato.cantidad = (parseInt(dato.cantidad) - parseInt(row.cantidad));
                        } else {
                            despacho = parseInt(dato.cantidad2);
                        }

                    }

                    productosActualizados.unshift({
                        codigo_producto: row.codigo_producto,
                        lote: row.lote,
                        fecha_vencimiento: row.fecha_vencimiento,
                        caja: row.numero_caja,
                        prefijo: row.prefijo,
                        numero: row.numero
                    });

                    unidadesDistribuidas.push({
                        cantidad_facturada: despacho,
                        prefijo: row.prefijo,
                        numero: row.numero,
                        codigo_producto: row.codigo_producto,
                        lote: row.lote,
                        fecha_vencimiento: row.fecha_vencimiento,
                        numero_caja: row.numero_caja});

                }
            });
        })
        return unidadesDistribuidas;
    }

    async generarReporteFacturaGenerada(obj){
        obj.tipoDocumento = "1";
        let documento = obj.consultarDian === false ? {} : await this.__fetchConsultaDocumentos(obj);
        if(documento?.qr){
            obj.codigoQR = documento;
            obj.codigoQR.imgQR = await this.__generarCodigoQR(documento.qr);
        }
        //INFO GEN
        let datosGen:any = await this.obtemerDatosGeneralesSincronizacionDian(obj);
        obj = {...obj, ...datosGen};
        obj.isSincronizacionDIan = true;
        //INFO FACT
        let datosFact =  await this.obtenerInfoFactura(obj);
        obj = {...obj, ...datosFact};
        obj.cabecera.isSincronizacionDIan = obj.isSincronizacionDIan == true;

        let data = await this.__generarSincronizacionDian(obj);
        return {namePdf: data.namePdf}
    }




    async generarReporteFacturaGeneradaDian(obj){
        obj.tipoDocumento = "1";
        let documento = await this.fetchConsultaDocumentos(obj);
        console.log('documento :::::::::::', documento.pdf);
        let namePdf = this.Glb.base64ToPDF(documento.pdf, `${obj.prefijo}${obj.facturaFiscal}`)
        console.log('fileName ::::::::', namePdf);
        return {namePdf};
    }

    async fetchConsultaDocumentos(obj){
        obj.parametrosFacturacion =  await this.gblQry().obtenerParametrosFacturacion({prod: this.fndsQry.Stns.prod})
        let auth:any = await this.Glb.obtenerAutorizacionFact(obj.parametrosFacturacion)
        let documento:any = await this.__fetchConsultaDocumentos({
            ...obj,
            tokenBearer: auth.access_token
        });
        console.log('documento ::::::::::', documento);

        if(!documento.pdf) {
            if((documento.listaErrores && Array.isArray(documento.listaErrores) && documento.listaErrores.length > 0)) throw {msg: documento.listaErrores.map(el => el.valor).join('<br>')}
            else throw {msg: 'El documento no fue encontrado en la DIAN'}
        }
        return documento;
    }


    async __fetchConsultaDocumentos(obj){
        const options = {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json; charset=utf-8',
                'Authorization': `Bearer ${obj.tokenBearer}`
            }
        };
        return await this.Glb.fetch(`https://preproduccion-blueh.bluedataservice.com/documento-electronico/cufe/${obj.prefijo}/${obj.facturaFiscal}`, {options, estadosPermitidos: [404]});
    }

    


    async prodcesoFetchFacturacion(obj){
        await this.Glb.writeFile(`${Settings.rutaAssets}/facturas/FACTURA_${obj.prefijo}_${obj.factura}_${this.Glb.dateFrmt1(new Date())}.txt`, obj.data);
        return await this.FetchFacturacion(obj);
        
    }

    async FetchFacturacion(obj){
        const options = {
            method: 'POST',
            body: obj.data,
            headers: {
                'Content-Type': 'application/json; charset=utf-8',
                'Authorization': `Bearer ${obj.tokenBearer}`
            }
        };
        return await this.Glb.fetch(obj.paramFact.url_nueva_factura, {options, estadosPermitidos: [400]});
    }






    async __generarPdf(obj, browser = null){
        obj.logo = 'data:image/png;base64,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'
        const cssContent = fs.readFileSync('./sources/facturacionDespachos/reports/style.css', 'utf8');
        let info = {
            name: `${obj.prefijo}${obj.facturaFiscal}_${this.Glb.ramdom(5)}_${this.Glb.dateFrmt1(new Date())}`,
            htmlUrl: `./sources/facturacionDespachos/reports/${obj.archivoHtml}`,
            helpers: {formatMoney: this.Glb.formatMoney},
            fechaActual: this.Glb.dateFrmt2(new Date()),
            makeHtml: true,
            nombreUsuario: obj.usuario.nombre,
            serverUrl: obj.serverUrl,
            margin: '7px',
            // header: {
            //     height: '230px'
            // },
            footer: {
                contents: {
                    default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>{{page}}/{{pages}}</p>`
                }
            },
            ...obj
        };

        const objPdf = {
            name: info.name,
            html: info.htmlUrl,
            data: { info },
            helpers: info.helpers,
            makeHtml: info.makeHtml
        };
        return await this.Glb.generatePdfNew(objPdf, {}, browser);
    }


    async __generarCodigoQR(data){
        try {
            let strData = JSON.stringify(data);
            // await QRCode.toString(strData, { type: 'terminal' },function (err, code) {
            //     if (err) throw {msg: 'Se ha presentado un error al generar el string del QR'};

            // });
            return await QRCode.toDataURL(strData, function (err, code) {
                if (err) throw {msg: 'Se ha presentado un error al generar la url del QR'};
                console.log('code ::::::', code);
                return code;
            })
        } catch (error) {
            throw {msg: 'Se ha presentado un error al generar el QR'};
        }
    }

    // async listarFacturasGeneradas(obj){
    //     //Se crea esta funcion ya que la busqueda por tercero y nombre se demora un poco por lo cual se debe hacer mas sencilla
    // }

    async __generarSincronizacionDian(obj){
        let subTotal = SafeNum.of(0); 
        let totalIva = SafeNum.of(0);
        let retencionIca = SafeNum.of(0);
        let retencionIva = SafeNum.of(0);
        let retencionFuente = SafeNum.of(0);
        // let subTotal = 0; //NUEVOCALCULO
        // let totalIva = 0; //NUEVOCALCULO
        // let retencionIca = 0; //NUEVOCALCULO
        // let retencionIva = 0; //NUEVOCALCULO
        // let retencionFuente = 0; //NUEVOCALCULO
        obj.archivoHtml = 'facturaGeneradaDetallePDF.html';
        obj.parametros = {};

        

        


        console.log('cabecera.FirmaCartera != null', obj.cabecera.FirmaCartera != null);
        console.log('obj.cabecera.isSincronizacionDIan == false', obj.cabecera.isSincronizacionDIan == false);
        console.log('cabecera.FirmaCartera', obj.cabecera.FirmaCartera);

        
        

        console.log('obj.detalle :::::::::::::::::::::::::::::::::::::::::::', obj.detalle);
        obj.detalle = JSON.parse(JSON.stringify(obj.detalle));
        obj = this.quitarRetenciones(obj);
        // const valorArreglarDecimales = 1000000;
        obj.detalle.forEach(row => {
            row.subtotal = parseFloat(row.subtotal);
            row.cantidad = parseFloat(row.cantidad);
            row.iva_total_2 = parseFloat(row.iva_total);
            row.iva_total = parseFloat(row.iva_total);
            row.valor_unitario = parseFloat(row.valor_unitario);
            row.subtotal_factura = parseFloat(row.subtotal_factura);
            // row.total_pdf = (parseFloat(row.subtotal + row.iva_total) * valorArreglarDecimales) / valorArreglarDecimales; //NUEVOCALCULO
            row.total_pdf = SafeNum.of(row.subtotal).add(row.iva_total).toNumber();
            // subTotal += row.subtotal  * valorArreglarDecimales; //NUEVOCALCULO
            // totalIva += row.iva_total * valorArreglarDecimales; //NUEVOCALCULO
            subTotal = subTotal.add(row.subtotal);
            totalIva = totalIva.add(row.iva_total);
            //NUEVO3.1 NO SE USA PERO COMO SE QUITO DE SE HACE EL CALCULO AQUI
            // row.ica_total = ((row.valor_unitario * ((obj.cabecera.porcentaje_ica/100)+0)) * row.cantidad);
            // row.rtf_total = ((row.valor_unitario * ((obj.cabecera.porcentaje_rtf/100)+0)) * row.cantidad);
            // row.rtiva_total = (   (((row.valor_unitario * ((parseInt(row.porc_iva)/100)+0)) * row.cantidad) * ((obj.cabecera.porcentaje_reteiva/100)+0))  );
        });
        // subTotal = subTotal / valorArreglarDecimales; //NUEVOCALCULO
        // totalIva = totalIva / valorArreglarDecimales; //NUEVOCALCULO
        // obj.productosPdf = JSON.parse(JSON.stringify(obj.detalle));
        obj.productosPdf = _.cloneDeep(obj.detalle);
        obj.productosPdf.forEach(producto => {
            producto.subtotal = this.Glb.money(producto.subtotal);
            producto.porc_iva = this.Glb.money(producto.porc_iva);
            producto.iva_total = this.Glb.money(producto.iva_total);
            producto.valor_unitario = this.Glb.money(producto.valor_unitario);
            producto.subtotal_factura = this.Glb.money(producto.subtotal_factura);
            producto.total_pdf =  this.Glb.money(producto.total_pdf);
            //AÑADIDO EN CONTROLLER ADICIONAR RETEFUENTE Y RETEICA A LA FACTURA Y LA DIAN // este tal vez no sea neceario, es probable que no se necesite traer esta info desde la factura, mirar ahora esta parte
            producto.porcentaje_ica = this.Glb.money(producto.porcentaje_ica);
            producto.porcentaje_rtf = this.Glb.money(producto.porcentaje_rtf);
            //AÑADIDO RETEIVA
            producto.porcentaje_reteiva = this.Glb.money(producto.porcentaje_reteiva);
        });
        obj.productos = JSON.parse(JSON.stringify(obj.productosPdf));


        if (subTotal >= obj.parametrosRetencion.base_rtf) {
            // retencionFuente = (subTotal * (parseFloat(obj.cabecera.porcentaje_rtf) / 100)); //NUEVOCALCULO
            retencionFuente = subTotal.multiply( SafeNum.of(obj.cabecera.porcentaje_rtf).divide(100) );
        }

        if (subTotal >= obj.parametrosRetencion.base_ica) {
            // retencionIca = (subTotal) * (parseFloat(obj.cabecera.porcentaje_ica) / 1000);  //NUEVOCALCULO
            retencionIca = subTotal.multiply( SafeNum.of(obj.cabecera.porcentaje_ica).divide(1000) );
        }
        if (subTotal >= obj.parametrosRetencion.base_reteiva) {
            // retencionIva = totalIva * (parseFloat(obj.cabecera.porcentaje_reteiva) / 100); //NUEVOCALCULO
            retencionIva = totalIva.multiply( SafeNum.of(obj.cabecera.porcentaje_reteiva).divide(100) );
        }
        /* se comenta porque se debe quitar las retefuentes de la factura */
        obj.valores = {};
        obj.valores.porcentajeRiva = obj.cabecera.porcentaje_reteiva;
        obj.valores.porcentajeRica = obj.cabecera.porcentaje_ica;
        obj.valores.porcentajeRtf = obj.cabecera.porcentaje_rtf;
        obj.valores.baseRetencionIva = obj.parametrosRetencion.base_reteiva;
        obj.valores.baseRetencionFuente = obj.parametrosRetencion.base_rtf;
        obj.valores.baseRetencionIca = obj.parametrosRetencion.base_ica;

        //AÑADIDO EN CONTROLLER ADICIONAR RETEFUENTE Y RETEICA A LA FACTURA Y LA DIAN
        obj.valores.retencionFuenteSf = retencionFuente //0;
        obj.valores.retencionIcaSf = retencionIca//0;


        obj.valores.retencionIvaSf = 0;
        obj.valores.Iva = totalIva;


        //AÑADIDO EN CONTROLLER ADICIONAR RETEFUENTE Y RETEICA A LA FACTURA Y LA DIAN
        // retencionFuente = retencionFuente// 0;
        // retencionIca = retencionIca//0;

        //MODIFICAR ACÁ EL VALOR TOTAL DE LA FACTURA
        const totalFactura = totalIva.add(subTotal);

        obj.valores.retencionFuente = retencionFuente;
        obj.valores.retencionIca = retencionIca;
        obj.valores.retencionIva = retencionIva;
        obj.valores.totalFactura = totalFactura;
        obj.valores.ivaTotal = totalIva;
        obj.valores.subTotal = subTotal;

        // Formateo de obj para el reporte pdf
        // let parametrosReporte = JSON.parse(JSON.stringify(obj));
        let parametrosReporte = _.cloneDeep(obj);
        //el 2 no resta las retenciones
        // const totalFactura2 = this.Glb.decimals(parametrosReporte.valores.totalFactura);
        //el 3 las resta, pero toca mirar si evalua si las debe aplicar o no
        // const totalFactura3 = this.Glb.decimals(
        //     (
        //     (parseFloat(parametrosReporte.valores.totalFactura) * 100000000000000000000000000000000000)
        //      - ((retencionIca * 100000000000000000000000000000000000) + (retencionFuente * 100000000000000000000000000000000000) + (retencionIva * 100000000000000000000000000000000000))
        // ) / 100000000000000000000000000000000000
        // ); //NUEVOCALCULO
        const totalFactura3 = totalFactura
                            .add(retencionIca)
                            .add(retencionFuente)
                            .add(retencionIva);

        parametrosReporte.valores.porcentajeRtf = '$' + SafeNum.of(parametrosReporte.valores.porcentajeRtf).toMoney();
        parametrosReporte.valores.porcentajeRica = SafeNum.of(parametrosReporte.valores.porcentajeRica).toMoney();
        parametrosReporte.valores.porcentajeRiva = SafeNum.of(parametrosReporte.valores.porcentajeRiva).toMoney();
        parametrosReporte.valores.Iva = SafeNum.of(parametrosReporte.valores.Iva).toMoney();
        parametrosReporte.valores.retencionFuente = SafeNum.of(parametrosReporte.valores.retencionFuente).toMoney();
        parametrosReporte.valores.retencionIca = SafeNum.of(parametrosReporte.valores.retencionIca).toMoney();
        parametrosReporte.valores.retencionIva = SafeNum.of(parametrosReporte.valores.retencionIva).toMoney();
        parametrosReporte.valores.ivaTotal = SafeNum.of(parametrosReporte.valores.ivaTotal).toMoney();
        parametrosReporte.valores.subTotal = SafeNum.of(parametrosReporte.valores.subTotal).toMoney();
        parametrosReporte.valores.totalFactura = SafeNum.of(totalFactura3).toMoney();
        parametrosReporte.valores.totalFacturaLetra = this.Glb.numeroLetra(totalFactura3).charAt(0).toUpperCase() + this.Glb.numeroLetra(totalFactura3).slice(1);
        parametrosReporte.imprimir = (obj.imprimir == true);
        parametrosReporte.tituloFactura = (obj.imprimir)?'DOCUMENTO':'FACTURA ELECTRÓNICA DE VENTA';
        if(parametrosReporte.imprimir){
            parametrosReporte.cabecera.texto1 = '';
            parametrosReporte.cabecera.texto3 = 'DOCUMENTO NO VÁLIDO COMO FACTURA!';
        }
        parametrosReporte.cabecera.direccion_empresa = obj.direccionFisica;
        console.log('parametrosReporte :::::::::::::::::::::::::::', parametrosReporte);
        //temp
        let pdf = await this.__generarPdf(parametrosReporte, obj.browser);
        console.log('parametrosReporte.pdf :::::::::::::::::::::::::::', pdf);
        
        obj.namePdf = pdf.payload.namePdf;
        obj.base64 = pdf.payload.base64;
        return obj;

    }

    async consultaDetalleFacturaGenerada(obj){
        obj = {...obj, campo: '1'}
        obj.sincronizarFi = obj.sincronizarFi === false ? false : true;
        let detalle:Array<any> = await this.fndsQry.__consultaDetalleFacturaGenerada(obj);
        return detalle;

    }

    quitarRetenciones(obj){
        // console.log("ENTRA A QUITAR RETENCIONES ****************************************************", documento);
        obj.cabecera.porcentaje_reteiva = '0.00';
        obj.cabecera.porcentaje_ica = '0.00';
        obj.cabecera.porcentaje_rtf = '0.00';
        obj.detalle.map(producto=>{
            producto.porcentaje_ica = '0.00';
            producto.ica_total = '0.00';
            producto.porcentaje_rtf = '0.00';
            producto.rtf_total = '0.00';
            producto.porcentaje_reteiva = '0.00';
            producto.rtiva_total = '0.00';
            producto.porc_rtf = '0.00';
            producto.porc_ica = '0.00';
            producto.porc_rtiva = '0.00';
        });
        // console.log("YA SIN RETENCIONES ****************************************************", documento);
        return obj;
    }




    async obternerResponsabilidadesTercero(data){
        // let responsabilidades = await this.responsabilidadesFiscalesSistemaObj();
        let respuestaWS:any = await this.SOAPObternerTercero(data);
        return {responsabilidadesTributarias: respuestaWS.listaResponsabilidadesTributarias, responsabilidadesFiscales: respuestaWS.responsabilidadFiscal, ...data};
        // respuestaWS.responsabilidadFiscal.split(';').map(codigo => {
        //     return {codigo, nombre: responsabilidades[codigo] || ''}
        // })
    }

    async responsabilidadesFiscalesSistemaObj(){
        let obj:any = {};
        let responsabilidades = await this.fndsQry.responsabilidadesFiscalesSistema();
        responsabilidades.forEach(el => {
            obj[el.codigo_responsabilidad_fiscal] = el.significado_responsabilidad_fiscal;
        })
        return obj;
    }



    async actualizarResponsabilidadesAdquiriente(data) {
        let operacionesEnTransaccion = false;
        let respuestaWS:any = await this.SOAPObternerTercero(data);
        let trx = await this.Glb.crearTrx();
        let terceroFi:any = {};
        if (respuestaWS.codigoImpuesto)
            terceroFi.codigoImpuesto = respuestaWS.codigoImpuesto;
        if (respuestaWS.codigoRegimen !== undefined && (respuestaWS.codigoRegimen === '48' || respuestaWS.codigoRegimen === '49')) {
            respuestaWS.codigoRegimen = (respuestaWS.codigoRegimen === '48') ? '1' : '0';
            const obj = Object.assign({ codigoRegimen: respuestaWS.codigoRegimen }, data);
            await this.fndsQry.actualizarCodigoRegimen(obj, trx);
            operacionesEnTransaccion = true;
        }
        if (respuestaWS.digitoVerificacion)
            terceroFi.digitoVerificacion = respuestaWS.digitoVerificacion;
        if (respuestaWS.responsabilidadFiscal) {
            respuestaWS.responsabilidadFiscal = respuestaWS.responsabilidadFiscal.split(';');
            await this.fndsQry.borrarTerceroResponsabilidadesFiscales(data, trx);
            console.log('respuestaWS.responsabilidadFiscal :::::::::::::::::::::', respuestaWS.responsabilidadFiscal);
            await this.fndsQry.insertTerceroResponsabilidadesFiscales({...data, responsabilidades: respuestaWS.responsabilidadFiscal});
            operacionesEnTransaccion = true;
        }
        if (respuestaWS.listaResponsabilidadesTributarias && Array.isArray(respuestaWS.listaResponsabilidadesTributarias)) {
            await this.fndsQry.borrarTerceroResponsabilidadesTributarias(data, trx);
            console.log('respuestaWS.responsabilidadFiscal :::::::::::::::::::::', respuestaWS.listaResponsabilidadesTributarias);
            await this.fndsQry.insertTerceroResponsabilidadesTributarias({...data, responsabilidades: respuestaWS.listaResponsabilidadesTributarias});
            operacionesEnTransaccion = true;
        }
        if (respuestaWS.direccion && respuestaWS.direccion.codigoPostal) {
            const direccion = respuestaWS.direccion;
            console.log('direccion :::::::::::::::::::::', direccion);
            await this.fndsQry.actualizarIoformacionTercero({...data, codigoPostal: direccion.codigoPostal}, trx);
            operacionesEnTransaccion = true;
        }
        operacionesEnTransaccion ? trx.commit() : trx.rollback();
    }

    async SOAPObternerTercero(data) {
        console.log('Esta es la URL :::::::::::::', UrlsExternas.WS.FINANCIERO_DUANA.TERCEROS);
        let respuestaWS:any = await this.Soap.SOAPCall(UrlsExternas.WS.FINANCIERO_DUANA.TERCEROS, 'terceroClienteAdquiriente', {
            empresa_id: '1',
            numeroidentificacion: parseFloat(data.terceroId),
        });
        if(respuestaWS?.facturador?.identificacion)
            return respuestaWS.facturador;
        else
            throw {msg: `El tercero cliente '${data.terceroId}' no fue encontrado en el ws`};
    }


    // async SOAPCall(url, metodo, data) {
    //     return new Promise((resolve) => {
    //         soap.createClient(url, {}, function(err, client) {
    //             if (err) {
    //                 throw {msg: `Error al crear el cliente SOAP [${metodo}]`};
    //             } else {
    //                 try {
    //                     client[metodo](data, function(err, result) {
    //                         if (err) throw {msg: `Error al llamar a la función del servicio web SOAP [${metodo}]`};
    //                         else resolve(result);
    //                     });
    //                 } catch (error:any) {
    //                     throw {msg: error.msg ? error.msg : `Error en la llamada SOAP [${metodo}]`};
    //                 }
    //             }
    //         });
    //     });
    // }


    async obtemerDatosGeneralesSincronizacionDian(data){
        let gblQry:GlobalQry = this.gblQry();
        let obj:any = {};
        obj.prefijoResolucion = (this.fndsQry.Stns.prod) ? obj.prefijo : 'SETT';


        //Esta linea antes se hacia pero ya no se considera necesario ya que __generarSincronizacionDian lo obtiene
        // obj.terceroFactura = await this.fndsQry.buscarTerceroFactura(obj);

        obj.direccionFisica = (data.prefijo === Cnts.PREFIJO_FACT_1) ? 'Calle 9A No. 42 - 115' : Cnts.DIAN.DIRECCION_FISICA
        obj.facturaServicio = (obj.facturaServicio || false);
        // obj.isSincronizacionDIan = true;
        obj.parametrosFacturacion =  await gblQry.obtenerParametrosFacturacion({prod: this.fndsQry.Stns.prod})
        if(data.isSincronizacionDIan){
            obj.auth = await this.Glb.obtenerAutorizacionFact(obj.parametrosFacturacion)
        }
        console.log('obj.parametrosFacturacion :::::::::', obj.parametrosFacturacion);
        //se crea esta cosnulta ya que las facturas deben ir con la empresa Duana independiente de la sucursal
        obj.facturador = await this.fndsQry.listarEmpresa({empresaId: '03'});
        console.log('obj.nombreUsuario', data.nombreUsuario);
        
        //NUEVO: Como siempre viene el usuario se omite la cosulta
        if(data.nombreUsuario){
            obj.usuario = {nombre: data.nombreUsuario};
        } else {
            obj.usuario = await gblQry.obtenerUsuarioPorId(data.usuarioId);
        }
        console.log('obj.usuario :::::::::::::::', obj.usuario);
        obj.parametrosRetencion = await gblQry.consultarParametrosRetencion(data);
        return obj;
    }



    async generarSincronizacionDianGrupoConsumo(obj){
        let facturas = await await this.fndsQry.listarFacturasConsumoBarranquillaTemporales({...obj, facturados: true, noSincronizadoDian: true});
        let result = await this.generarSincronizacionDianMultiple({...obj, facturas: facturas.map(item => { return {
            tipoIdTercero: item.tipo_id_tercero,
            terceroId: item.tercero_id,
            prefijo: item.prefijo,
            facturaFiscal: item.factura_fiscal,
        }})})
        return result;
    }

    async generarSincronizacionDianMultiple(obj){ 
        let req = obj.req;
        delete obj.req;
        let invalidos = {};
        let validos = {};
        
        //mondongo
        return {
            validos: {
                'FED-28880': { msg: 'Documento Documetno  sincronizado correctamente' },
                
            
                }    ,
            invalidos: {
                'FED-28880': [ { msg: 'Documetno SETT-28880 Rechazado por la DIAN' } ],
                'FED-28898': [ { msg: 'Documetno SETT-28898 Rechazado por la DIAN' } ],
                'FED-28897': [ { msg: 'Documetno SETT-28897 Rechazado por la DIAN' } ],
                'FED-28896': [ { msg: 'Documetno SETT-28896 Rechazado por la DIAN' } ],
                'FED-28895': [ { msg: 'Documetno SETT-28895 Rechazado por la DIAN' } ],
                'FED-28894': [ { msg: 'Documetno SETT-28894 Rechazado por la DIAN' } ],
                'FED-28893': [ { msg: 'Documetno SETT-28893 Rechazado por la DIAN' } ],
                'FED-28892': [ { msg: 'Documetno SETT-28892 Rechazado por la DIAN' } ],
                'FED-28891': [ { msg: 'Documetno SETT-28891 Rechazado por la DIAN' } ],
                'FED-28890': [ { msg: 'Documetno SETT-28890 Rechazado por la DIAN' } ],
                'FED-28889': [ { msg: 'Documetno SETT-28889 Rechazado por la DIAN' } ],
                'FED-28888': [ { msg: 'Documetno SETT-28888 Rechazado por la DIAN' } ],
                'FED-28887': [ { msg: 'Documetno SETT-28887 Rechazado por la DIAN' } ],
                'FED-28886': [ { msg: 'Documetno SETT-28886 Rechazado por la DIAN' } ],
                'FED-28885': [ { msg: 'Documetno SETT-28885 Rechazado por la DIAN' } ],
                'FED-28884': [ { msg: 'Documetno SETT-28884 Rechazado por la DIAN' } ],
                'FED-28883': [ { msg: 'Documetno SETT-28883 Rechazado por la DIAN' } ],
                'FED-28882': [ { msg: 'Documetno SETT-28882 Rechazado por la DIAN' } ],
                'FED-28881': [ { msg: 'Documetno SETT-28881 Rechazado por la DIAN' } ]
            }
        }
        
        if(obj.facturas.length <= 1) throw {msg: 'Envio masivo solo de dos facturas en adelante.'};


        //RESPONSABILIDADES
        const unicosMap = new Map();
        obj.facturas.forEach(obj => {
            if (!unicosMap.has(`${obj.tipoIdTercero}|${obj.terceroId}`))
                unicosMap.set(`${obj.tipoIdTercero}|${obj.terceroId}`, {  tipoIdTercero: obj.tipoIdTercero, terceroId: obj.terceroId });
        });
        let terceros = [...unicosMap.values()];
        let responsabilidades = {};
        let promesas = [];
        terceros.forEach(item => {
            promesas.push(this.obternerResponsabilidadesTercero(item));
        })
        let resultados = await Promise.allSettled(promesas);
        console.log("\n--- Resultados ---");
        resultados.forEach((res, index) => {
            console.log('res :::::::::::::::::', res);
            if (res.status === 'fulfilled') {
                responsabilidades[`${res.value.tipoIdTercero}-${res.value.terceroId}`] = res.value;
            } else {
                throw res.reason;
            }
        });

        //INFO GEN
        obj.isSincronizacionDIan = true;
        let datosGen:any = await this.obtemerDatosGeneralesSincronizacionDian(obj);
        // obj = {...obj, ...datosGen};

        //INFO FACT        
        let facturas = await this.fndsQry.listarFacturasGeneradas({
            empresaId: obj.empresaId,
            facturas: obj.facturas,
            infoAdicional: true,
        })
        console.log('facturas :::::::::::', facturas);

        let productos = await this.consultaDetalleFacturaGenerada( {...obj, facturas: obj.facturas.map(item => { return {p: item.prefijo, n: item.facturaFiscal}})} )
        console.log('productos :::::::::::', productos);
        const objFacturas = facturas.reduce((acc, el) => {
            const key = `${el.prefijo}-${el.factura_fiscal}`;
            acc[key] = {
                factura: el,
                productos: [] // Inicializamos el array vacío
            };
            return acc;
        }, {});
        productos.forEach(prod => {
            const key = `${prod.prefijo}-${prod.factura_fiscal}`;
            if (objFacturas[key]) {
                objFacturas[key].productos.push(prod);
            }
        });
        obj.browser = await this.Glb.generateBrowser();
        promesas = [];
        obj.facturas.forEach(item => {
            let envio = {
                ...obj, 
                ...datosGen,
                ...item, // <--- IMPORTANTE: 'item' debe ir al final para sobrescribir a 'obj'
                responsabilidades: responsabilidades[`${item.tipoIdTercero}-${item.terceroId}`]
            };
            let fact = objFacturas[`${item.prefijo}-${item.facturaFiscal}`];
            if(fact && fact.factura && fact.productos?.length){
                envio.cabecera = { ...fact.factura };
                envio.detalle = fact.productos.map(prod => ({ ...prod }));
                envio.cabecera.isSincronizacionDIan = (obj.isSincronizacionDIan == true);
                promesas.push(this.generarDatosYEnvioSincronizacionDian({...envio}));
            } else {
                invalidos[`${item.prefijo}-${item.facturaFiscal}`] = [{msg: 'Productos de la factura no encontrados'}]
            }
            console.log('factura ::::::::::::::.', fact.factura);
            console.log('factura ::::::::::::::.', fact.productos.length);            
        });
        resultados = await Promise.allSettled(promesas);
        await obj.browser.close();
        console.log("\n--- Resultados ---");
        resultados.forEach((res, index) => {
            console.log('res :::::::::::::::::', res);
            let item = obj.facturas[index];
            if (res.status === 'fulfilled') {
                validos[`${item.prefijo}-${item.facturaFiscal}`] = res.value;
            } else {
                let resp = this.Glb.validacionesError({req, wrap: {file: 'facturacionDespachos'}, err: res.reason});
                console.log('resp :::::::::::::::', resp);
                invalidos[`${item.prefijo}-${item.facturaFiscal}`] = [{msg: resp.msg}]
            }
        });

        console.log('invalidas ::::::::::::::.', invalidos);


        



        console.log('obj.cabecera ::::::::::::', obj.cabecera)
        
        throw { msg: 'ePAA' };
    }



    async generarSincronizacionDianIndividual(obj){ 
        console.log('obj :::::::::::::', obj);
        console.log('obj.terceroId :::::::::::::', obj.terceroId);
        //RESPONSABILIDADES
        //INFO TERCERO
        //Se quita por que se hace siempre que sincronizan una factura con la Dian enotnces va a quedar que al sincronizar las obtiene de financiero y  las envia, y se crea un boton para actualizar las responsabilidadess;
        // await this.actualizarResponsabilidadesAdquiriente({empresaId: obj.empresaId, tipoIdTercero: respuesta.cabecera.tipo_id_tercero,terceroId: respuesta.cabecera.tercero_id})
        // let responsabilidadesTributarias = await this.fndsQry.responsabilidadesTributarias({tipoIdTercero: respuesta.cabecera.tipo_id_tercero,terceroId: respuesta.cabecera.tercero_id})
        // let responsabilidadesFiscales = await this.fndsQry.responsabilidadesFiscales({tipoIdTercero: respuesta.cabecera.tipo_id_tercero,terceroId: respuesta.cabecera.tercero_id})
        obj.responsabilidades = await this.obternerResponsabilidadesTercero({terceroId: obj.terceroId});
        console.log('responsabilidades ::::::::::::::::::::::::::::', obj.terceroId, obj.responsabilidades);
    
        //INFO GEN
        obj.isSincronizacionDIan = true;
        let datosGen:any = await this.obtemerDatosGeneralesSincronizacionDian(obj);
        obj = {...obj, ...datosGen};
        
        
        //INFO FACT
        let datosFact =  await this.obtenerInfoFactura(obj);
        obj = {...obj, ...datosFact};

        obj.cabecera.isSincronizacionDIan = obj.isSincronizacionDIan == true;
        
        return await this.generarDatosYEnvioSincronizacionDian(obj);
    }


    async obtenerInfoFactura(obj){
        let data:any = {};
        //INFO FACT
        data.cabecera = await this.fndsQry.listarFacturasGeneradas({
            empresaId: obj.empresaId,
            facturaFiscal: obj.facturaFiscal,
            prefijoFactura: obj.prefijo,
            obtenerUna: true, 
            infoAdicional: true,
        })
        
        console.log('obj.cabecera :::::::::::::::', obj.cabecera);
        //NUEVO:Es para el bloeque documentosAnexos, pero no esta en uso documentosAnexos
        // obj.cabecera.pedido_array = [];
        // if (obj.cabecera.factura_agrupada === '1') {
        //     obj.cabecera.pedido_array = await this.fndsQry.consultarPedidosFacturaAgrupada(obj);
        //     obj.cabecera.pedido_cliente_id = obj.cabecera.pedido_array.map(el => el.pedido).join(',');
        // } else {
        //     obj.cabecera.pedido_array.push({pedido: obj.cabecera.pedido_cliente_id,fecha: this.Glb.dateFrmt5(new Date(obj.cabecera.fecha_registro))            });
        // }
        //NUEVO3.1se quitaron las retenciones que obtenia en el detalle ya que se puede calcualar aca
        data.detalle = await this.consultaDetalleFacturaGenerada({...obj, terceroId: data.cabecera.tercero_id})
        //INFO FACT
        return data;

    }


    

    
    async generarDatosYEnvioSincronizacionDian(obj){
        const prefijoResolucion = obj.prefijoResolucion;
        const prefijo = obj.prefijo;

        let respuesta = await this.__generarSincronizacionDian(obj);
        console.log('respuesta :::::', respuesta.parametrosFacturacion);
        respuesta.facturaServicio = obj.facturaServicio;
        console.log('respuesta ==========================', respuesta);



        throw {msg: `Documetno ${prefijoResolucion}-${obj.facturaFiscal} Rechazado por la DIAN`}; 
        return {msg: `Documento [${prefijoResolucion}-${obj.facturaFiscal}] sincronizado correctamente`};
        

        let productosAdjuntos = this.__productosAdjunto(respuesta);
        console.log('productosAdjuntos ::::::::::::', productosAdjuntos);

        if(!productosAdjuntos.listaProductos.length) throw {msg: 'El detalle de la factura se encuentra vacio'};
        // throw {msg: 'ahi'}

         // console.log("salio de producto adjunto, este es resultado", resultado);
         console.log("salio de producto adjunto, este es productos = ", productosAdjuntos);
        // throw {msg: 'HAsa ahiiiiiiiiiiiii'}
         const subtotal = (obj.facturaServicio) ? respuesta.impuesto.valorSubtotal : respuesta.valores.subTotal;
         const total = (obj.facturaServicio) ? respuesta.impuesto.totalGeneral : respuesta.valores.totalFactura;//quitar ese totalGeneral y ponerle el totalFactura
         let idTipoPago;

         console.log("subtotal = ",subtotal," total = ",total);
        if (obj.facturaServicio) {
            respuesta.cabecera = Object.assign({}, respuesta.parametros, respuesta.cliente);
            respuesta.detalle  = respuesta.conceptosDetalle;
            respuesta.facturador = respuesta.empresa;
            respuesta.facturador.tipo_id_empresa  = respuesta.facturador.tipo_id_tercero;
            respuesta.facturador.telefono_empresa = respuesta.facturador.telefonos;
            respuesta.cabecera.razon_social = respuesta.facturador.razon_social;
        } else {
            const totalProductos = SafeNum.init(respuesta.cabecera.valor_total);
            console.log('totalProductos :::::::::::::::::::::', totalProductos);
            console.log('total :::::::::::::::::::::', total);
            console.log('total - totalProductos :::::::::::::::::::::', total.subtract(totalProductos).toNumber());
            const totalesCoinciden = (total.subtract(totalProductos).toNumber()) >= -2 && (total.subtract(totalProductos).toNumber()) <= 2;
            if (!totalesCoinciden) throw {msg: 'Total factura y total productos no coinciden!!!' }
        }
        // , listaCargosDescuentos: []
        let factDian:any = {};
        console.log('productosAdjuntos.baseGravable ::::::::::::::::.', productosAdjuntos.baseGravable);

        let baseImponible = 0;
        if (prefijo === Cnts.PREFIJO_FACT_BQ) {
            factDian.claveTecnica = obj.parametrosFacturacion.clave_tecnica_bq;
        }else{
            factDian.claveTecnica =  obj.parametrosFacturacion.clave_tecnica;
        }   
        factDian.tipoDocumento = this.Glb.validacionDatosDian('FE');
        factDian.versionDocumento = this.Glb.validacionDatosDian('1.0');
        factDian.control = this.Glb.validacionDatosDian('CCFV5201905');
        factDian.cvcc = this.Glb.validacionDatosDian('CVCC#ÁÉÍÓÚÜÑ&áéíóúúñ@¿¡!', 30);
        factDian.formato = this.Glb.validacionDatosDian('JSON', 10);
        factDian.codigoMoneda = 'COP';
        factDian.registrar = Cnts.DIAN.REGISTRAR; //False para pruebas ; True para produccion
        factDian.codigoTipoDocumento = this.Glb.validacionDatosDian(Cnts.DIAN.CODIGO_TIPO_DOCUMENTO);
        factDian.tipoOperacion = this.Glb.validacionDatosDian('10');
        factDian.prefijoDocumento = this.Glb.validacionDatosDian(prefijoResolucion);
        factDian.numeroDocumento = this.Glb.validacionNumeroFactura(obj.facturaFiscal, true);
        let esMesActual = this.Glb.format_date(new Date(), 'yyyy-MM') == this.Glb.format_date(new Date(respuesta.cabecera.fecha_registro), 'yyyy-MM');
        console.log('esMesActual', esMesActual, this.Glb.format_date(new Date(), 'yyyy-MM') , this.Glb.format_date(new Date(respuesta.cabecera.fecha_registro), 'yyyy-MM'));
        factDian.fechaEmision =  this.Glb.dateFrmt5(esMesActual ? new Date() : new Date(respuesta.cabecera.fecha_registro));
        factDian.horaEmision = this.Glb.dateFrmt6(esMesActual ? new Date() : new Date(respuesta.cabecera.fecha_registro));
        factDian.numeroLineas = this.Glb.validacionDatosDian(respuesta.detalle.length);
        factDian.subtotal = this.Glb.validacionDatosDian(productosAdjuntos.subTotalProductosSumados.redondeoMonetario());
        
        // factDian.listaDocumentosReferenciados =  (this.fndsQry.Stns.prod) ? [] : [];
        factDian.subtotalMasTributos = this.Glb.validacionDatosDian(productosAdjuntos.subTotalProductosSumados.add(productosAdjuntos.totalivaProductos).redondeoMonetario());

        if (respuesta.parametros.booleanComfenalco) {
            factDian.total = this.Glb.validacionDatosDian(productosAdjuntos.totalivaProductos.subtract(respuesta.parametros.totalDescuento).redondeoMonetario());
            factDian.totalDescuentos = this.Glb.validacionDatosDian(SafeNum.of(respuesta.parametros.totalDescuento).redondeoMonetario());
        }else{
            factDian.total = this.Glb.validacionDatosDian(productosAdjuntos.subTotalProductosSumados.add(productosAdjuntos.totalivaProductos).redondeoMonetario());
            factDian.totalDescuentos = 0;
        }

        factDian.totalCargos = 0;
        factDian.totalAnticipos = 0;
        factDian.redondeo = 0;



        const fechaActual = new Date(); // Obtiene la fecha actual
        fechaActual.setDate(fechaActual.getDate() + 30); // Suma 30 días
        // Formatea la fecha en "YYYY-MM-DD"
        const fechaVencimientoQ = fechaActual.toISOString().split('T')[0];


        if(obj.facturaServicio){
            if(respuesta.parametros.tipo_pago_id == 0)
                idTipoPago = 1;
            else if (respuesta.parametros.tipo_pago_id == 1)
                idTipoPago = 3;
        } else
            idTipoPago = respuesta.cabecera.tipo_pago_id;

        if(idTipoPago == 1){
            factDian.pago = {
                id: 1, // 1 Contado, 2 Credito
                codigoMedioPago: '47', // 47 Transferencia Bancaria tener en cuanta el tipo de pagp *************************************************
                fechaVencimiento: fechaVencimientoQ,
            }
        } else if (idTipoPago == 2) {
            factDian.pago = {
                id: 1,
                codigoMedioPago: '20',
                fechaVencimiento: fechaVencimientoQ,
            }
        } else if (idTipoPago == 3) {
            factDian.pago = {
                id: 2,
                codigoMedioPago: '47',
                fechaVencimiento: obj.facturaServicio ? respuesta.parametros.fecha_vencimiento : respuesta.cabecera.fecha_vencimiento_factura
            }
        } else throw { msg: 'El tipo de pago no esta difinido' }
        


        /*-----Clase Facturador------*/
        let direccion = {
            codigoPais: 'CO',
            nombrePais: 'Colombia', 
            codigoLenguajePais: 'es', 
            codigoDepartamento: Cnts.DIAN.CODIGO_DEPARTAMENTO,
            nombreDepartamento: Cnts.DIAN.NOMBRE_DEPARTAMENTO,
            codigoCiudad: Cnts.DIAN.CODIGO_CIUDAD,
            nombreCiudad: Cnts.DIAN.NOMBRE_CIUDAD,
            direccionFisica: obj.direccionFisica,
            codigoPostal: Cnts.DIAN.CODIGO_POSTAL,
        };
        factDian.facturador = {
            razonSocial: respuesta.facturador.razon_social,
            nombreRegistrado: respuesta.facturador.razon_social,
            tipoIdentificacion: this.Glb.codigoDocumentoDian(respuesta.facturador.tipo_id_empresa),
            identificacion: respuesta.facturador.id,
            digitoVerificacion: parseInt(respuesta.facturador.digito_verificacion),
            naturaleza: '1',
            telefono: respuesta.facturador.telefono_empresa,
            codigoImpuesto: '01',
            email: prefijo == Cnts.PREFIJO_FACT_BQ ? Cnts.DIAN.CORREO_FACTURADOR_BQ : Cnts.DIAN.CORREO_FACTURADOR,
            nombreImpuesto: 'IVA',
            codigoRegimen: Cnts.DIAN.CODIGO_REGIMEN,
            responsabilidadFiscal: Cnts.DIAN.RESPDES_FISCALES,
            listaResponsabilidadesTributarias: Cnts.DIAN.RESPDES_TRIBUTARIAS,
            /*-----Clase Direccion------*/
            direccion: direccion,
            direccionFiscal: direccion,
            sucursal:{
                id: (prefijo == Cnts.PREFIJO_FACT_BQ) ? Cnts.DIAN.SUCURSALID_BQ : Cnts.DIAN.SUCURSALID,
                numeroMatricula:  (prefijo == Cnts.PREFIJO_FACT_BQ) ? Cnts.DIAN.MATRICULA_BQ : Cnts.DIAN.MATRICULA,
                razonSocial: respuesta.facturador.razon_social,
                direccion: (prefijo === Cnts.PREFIJO_FACT_2) ? Cnts.DIAN.DIRECCION_FISICA : ((prefijo === Cnts.PREFIJO_FACT_1) ? 'Calle 9A No. 42 - 115' : Cnts.DIAN.DIRECCION_FISICA_BQ),
                prefijoFacturacion: (prefijo === Cnts.PREFIJO_FACT_1) ? Cnts.DIAN.PREFIJO : ((prefijo === Cnts.PREFIJO_FACT_2) ? Cnts.DIAN.PREFIJO_SECUNDARIO : Cnts.DIAN.PREFIJO_BQ),
                telefono: (prefijo == Cnts.PREFIJO_FACT_BQ) ? Cnts.DIAN.TELEFONO_BQ : Cnts.DIAN.TELEFONO_BQ,
                email: (prefijo == Cnts.PREFIJO_FACT_BQ) ? Cnts.DIAN.CORREO_FACTURADOR_BQ : Cnts.DIAN.CORREO_FACTURADOR,
            }
        }

        /*-----Clase Adquiriente------*/
        factDian.adquiriente = {
            razonSocial: respuesta.cabecera.nombre_tercero,
            nombreRegistrado: respuesta.cabecera.nombre_tercero,
            tipoIdentificacion: this.Glb.codigoDocumentoDian(respuesta.cabecera.tipo_id_tercero),
            identificacion: respuesta.cabecera.tercero_id,
            digitoVerificacion:parseInt(respuesta.cabecera.dv),
            naturaleza: respuesta.cabecera.sw_persona_juridica === '0' ? '2' : '1',
            telefono: respuesta.cabecera.telefono,
            codigoImpuesto: '01',
            email: Cnts.prod ? respuesta.cabecera.email : 'desarrollo2@duanaltda.com',
            nombreImpuesto: 'IVA',
            codigoRegimen: respuesta.cabecera.regimen_comun,
            responsabilidadFiscal: obj.responsabilidades.responsabilidadesFiscales,
            listaResponsabilidadesTributarias: obj.responsabilidades.responsabilidadesTributarias,
             //QUEMADO
            // responsabilidadFiscal:'O-23',
            // listaResponsabilidadesTributarias:[
            //     {
            //         "codigo":"01",
            //         "nombre":"IVA",
            //         "descripcion":"N/A"
            //     },
            //     {
            //         "codigo":"05",
            //         "nombre":"ReteIVA",
            //         "descripcion":"N/A"
            //     },
            //     {
            //         "codigo":"06",
            //         "nombre":"ReteFuente",
            //         "descripcion":"N/A"
            //     },
            //     {
            //         "codigo":"07",
            //         "nombre":"ReteICA",
            //         "descripcion":"N/A"
            //     }
            // ],
            /*-----Clase DireccionAdquiriente------*/
            direccion: {
                codigoPais: 'CO',
                nombrePais: 'Colombia',
                codigoLenguajePais: 'es',
                codigoDepartamento: respuesta.cabecera.tipo_dpto_id,
                nombreDepartamento: respuesta.cabecera.departamento,
                codigoCiudad: respuesta.cabecera.tipo_dpto_id + respuesta.cabecera.tipo_mpio_id,
                nombreCiudad: respuesta.cabecera.municipio,
                direccionFisica: respuesta.cabecera.direccion,
            },
        };
        
        if(respuesta.cabecera.codigo_postal){
            factDian.adquiriente.direccion.codigoPostal = respuesta.cabecera.codigo_postal;
        }


        factDian.listaProductos = productosAdjuntos.listaProductos

        factDian.base64 = respuesta.base64;
        factDian.posicionXCufe = 120;
        factDian.posicionYCufe = 400;
        factDian.posicionXQr = 464;
        factDian.posicionYQr = 680;
        factDian.rotacionCufe = 0;
        factDian.fuenteCufe = 7;
        factDian.proveedorTecnologico = {
            'texto': 'PROVEEDOR',
            'posicionX': 8,
            'posicionY': 60,
            'fuente': 7
        }


        console.log('prefijo :::::::::', prefijo);
        console.log('prefijo :::::::::', Cnts.PREFIJO_FACT_1);
        console.log('prefijo :::::::::', Cnts.PREFIJO_FACT_BQ);
        console.log('prefijo :::::::::', Cnts.PREFIJO_FACT_2);
        let fechaInicio = '';
        let fechaFin = '';
        if(prefijo === Cnts.PREFIJO_FACT_1){
            fechaInicio = Cnts.DIAN.FECHA_DESDE;
            fechaFin = Cnts.DIAN.FECHA_HASTA;
            factDian.resolucion = {
                numero: Cnts.DIAN.IDENTIFICADOR_RESOLUCION,
                fechaInicio,
                fechaFin,
                numeracion: {
                    desde: Cnts.DIAN.DESDE,
                    hasta: Cnts.DIAN.HASTA,
                    fechaInicio,
                    fechaFin,
                }
            }
            
        } else if(prefijo ===  Cnts.PREFIJO_FACT_BQ){
            // nummeroResol = G.constants.DIAN().IDENTIFICADOR_RESOLUCION_BQ;
            // fechanInicioResol = G.constants.DIAN().FECHA_DESDE_BQ;
            // fechanFinResol = G.constants.DIAN().FECHA_HASTA_BQ;
            // numeroDesdeResol = G.constants.DIAN().DESDE_BQ;
            // numeroHastaResol = G.constants.DIAN().HASTA_BQ;
            fechaInicio = obj.parametrosFacturacion.fecha_inicio_bq;
            fechaFin = obj.parametrosFacturacion.fecha_fin_bq;
            factDian.resolucion = {
                numero: obj.parametrosFacturacion.numero_resolucion_bq,
                fechaInicio,
                fechaFin,
                numeracion: {
                    desde: obj.parametrosFacturacion.numeracion_desde_bq,
                    hasta: obj.parametrosFacturacion.numeracion_hasta_bq,
                    fechaInicio,
                    fechaFin,
                }
            }
            //pruebas para facturar BQ
            // nummeroResol = G.constants.DIAN().IDENTIFICADOR_RESOLUCION;
            // fechanInicioResol = G.constants.DIAN().FECHA_DESDE;
            // fechanFinResol = G.constants.DIAN().FECHA_HASTA;
            // numeroDesdeResol = G.constants.DIAN().DESDE;
            // numeroHastaResol = G.constants.DIAN().HASTA;
        } else if(prefijo === Cnts.PREFIJO_FACT_2){
            // nummeroResol = G.constants.DIAN().IDENTIFICADOR_SECUNDARIO_RESOLUCION;
            // fechanInicioResol = G.constants.DIAN().FECHA_DESDE_SECUNDARIO;
            // fechanFinResol = G.constants.DIAN().FECHA_HASTA_SECUNDARIO;
            // numeroDesdeResol = G.constants.DIAN().DESDE_SECUNDARIO;
            // numeroHastaResol = G.constants.DIAN().HASTA_SECUNDARIO;
            fechaInicio = obj.parametrosFacturacion.fecha_inicio;
            fechaFin = obj.parametrosFacturacion.fecha_fin;
            factDian.resolucion = {
                numero: obj.parametrosFacturacion.numero_resolucion,
                fechaInicio,
                fechaFin,
                numeracion: {
                    desde: obj.parametrosFacturacion.numeracion_desde,
                    hasta: obj.parametrosFacturacion.numeracion_hasta,
                    fechaInicio,
                    fechaFin,
                }
            }
        } else
            throw {msg: 'No se ha identificado el identificador de la resolución.'};

        factDian.resolucion.numeracion.prefijo = prefijoResolucion;


        if ('conceptosDetalle' in respuesta) {
            factDian.periodoFacturacion = {
                'fechaInicio': respuesta.conceptosDetalle[0].fecha_inicio,
                'horaInicio': "07:00:00",
                'fechaFin': respuesta.conceptosDetalle[0].fecha_fin,
                'horaFin': "22:00:49"
            }
        }
        

        let camposVacios = this.validarCamposVacios(factDian);
        if(camposVacios) throw {msg: `El campo ${camposVacios}, esta vacio previo al enviio a la DIAN`}

        /*-----BLOQUE P1------*/
        //llama documentosAnexos tiene id, tipo (OR) y fechaEmision y lo obtiene de resultado.cabecera.pedido_array
        // se llama pero no usa        
        // let documentoAnexo = this.documentosAnexos(respuesta.cabecera.pedido_array);
        /*-------------------*/

        if(!productosAdjuntos.listaImpuestos.length){
            factDian.totalBaseImponible = 0;
        } else {
            factDian.gruposImpuestos = productosAdjuntos.listaImpuestos;
            factDian.totalBaseImponible = this.Glb.validacionDatosDian(productosAdjuntos.baseGravable.redondeoMonetario() + '');
        }
        /*-----BLOQUE P3------*/
        if (obj.facturaServicio) {

            // __gruposDeducciones(grupoImpuestos, resultado, Factura, (err, resul) => {
            //             console.log("__gruposDeducciones ::::::::::::::::::", ret);
            //             if (!err) {
            //                  //antes tenìa esta validaciòn if (resultado.valores.Iva > 0) 
            //                 // se comenta porque el iva no se va a deducir va es en grupoDeducciones const contiene_IVA = resultado.valores.Iva > 0
            //                 const contiene_RETEFUENTE = resultado.valores.retencionFuente > 0;
            //                 const contiene_RETEICA = resultado.valores.retencionIca > 0;

            //                 //AÑADIDO RETEIVA
            //                 const contiene_RETEIVA = resultado.valores.retencionIva > 0;

            //                 if(contiene_RETEFUENTE || contiene_RETEICA || contiene_RETEIVA){ 

            //                     //esta funciòn admite un valor de cualquier tipo, ingresar array result grup imp
            //                     Factura.set_Listacargosdescuentos(resul.grupoDeducciones);

            //                     //CUADRANDO TOTAL DESCUENTOS
            //                     totalDescuentosArray = 0;
            //                     Factura.listaCargosDescuentos.map( item => {
            //                         totalDescuentosArray += item.valor;
            //                     })

            //                     const _nuevoTotal = (
            //                         (Factura.subtotalMasTributos * 100000000000000000000000000000000000) - (totalDescuentosArray * 100000000000000000000000000000000000)
            //                     ) / 100000000000000000000000000000000000;
            //                     const _nuevoTotalDescuentos = totalDescuentosArray;
            //                     //const _nuevaBaseImponible = Factura.subtotal; //no aplica una nueva base imponible, porque el reteICA y reteFuente no cuentan como impuestos. La base imponible será la de los productos con IVA. Ya en grupoImpuestos está tenida en cuenta


            //                     Factura.set_TotalDescuentos(redondeoMonetario(_nuevoTotalDescuentos));
            //                     Factura.set_Total(redondeoMonetario(_nuevoTotal));


            //                     //esto es un valor a nivel de la fatura
            //                     //baseImponible = redondeoDian(String(resul.baseGravable));
            //                     //Factura.set_Totalbaseimponible(baseImponible); no aplica el cambio acá

            //                     resolve(resul);
    
            //                 } else {
            //                     Factura.set_Listacargosdescuentos([]);
            //                     baseImponible = 0;
            //                     //Factura.set_Totalbaseimponible(baseImponible); no aplica el cambio acá
            //                     resolve(resul);
            //                 }
    
            //             } else {
    
            //                 //Factura.set_Totalbaseimponible(0); no aplica el cambio acá
            //                 Factura.set_Listacargosdescuentos([]);
            //                 resolve(resul);
            //             }

            //         });
        } else {
            //aqui llama a __gruposImpuestos, pero para mi lo que hace es un reproseso ya que saca los impuestos del resultado de la funcion __productosAdjunto,
            //por lo tanto se modifica la funcion __productosAdjunto, para que devuelva tambien gruposImpuestos
            // let resul = this.__gruposImpuestos(respuesta, factDian);
            // if (no esta vacio) {
            //     //antes tenìa esta validaciòn if (resultado.valores.Iva > 0) 
            //     const contiene_IVA = resultado.valores.Iva > 0
            //     const contiene_RETEFUENTE = resultado.valores.retencionFuente > 0;
            //     const contiene_RETEICA = resultado.valores.retencionIca > 0;

            //     if(contiene_IVA || contiene_RETEFUENTE || contiene_RETEICA){
            //         //esta funciòn admite un valor de cualquier tipo, ingresar array result grup imp
            //         Factura.set_Gruposimpuestos(resul.grupoImpuestos);
            //         //esto es un valor a nivel de la fatura
            //         baseImponible = redondeoDian(String(resul.baseGravable));
            //         Factura.set_Totalbaseimponible(redondeoDian(String(baseImponible)));
            //     } else {
            //         Factura.set_Gruposimpuestos([]);
            //         baseImponible = 0;
            //         Factura.set_Totalbaseimponible(baseImponible);   
            //     }
            // } else {
            //     Factura.set_Totalbaseimponible(0);
            //     Factura.set_Gruposimpuestos([]);
                
            // }
            //AÑADIDO EN CONTROLLER ADICIONAR RETEFUENTE Y RETEICA A LA FACTURA Y LA DIAN finaliza
        }
        /*-------------------*/
        

        /*-----BLOQUE P3------*/
        if (obj.facturaServicio) {

        } else {
            //NUEVO - SE PASA TAL CUAL, pero se comenta ya que no usa y no se ha probado
            // let listaCargosDescuentos = this.__gruposDeducciones(respuesta, productosAdjuntos)
            // //antes tenìa esta validaciòn if (resultado.valores.Iva > 0) 
            // // se comenta porque el iva no se va a deducir va es en grupoDeducciones const contiene_IVA = resultado.valores.Iva > 0
            // const contiene_RETEFUENTE = respuesta.valores.retencionFuente > 0;
            // const contiene_RETEICA = respuesta.valores.retencionIca > 0;
            // //AÑADIDO RETEIVA
            // const contiene_RETEIVA = respuesta.valores.retencionIva > 0;

            // if(contiene_RETEFUENTE || contiene_RETEICA || contiene_RETEIVA){ 

            //     //esta funciòn admite un valor de cualquier tipo, ingresar array result grup imp
            //     factDian.listaCargosDescuentos = listaCargosDescuentos;

            //     //CUADRANDO TOTAL DESCUENTOS
            //     let totalDescuentosArray = SafeNum.of(0);
            //     factDian.listaCargosDescuentos.map( item => {
            //         totalDescuentosArray = MathHlp.add(totalDescuentosArray, item.valor)  ;
            //     })

            //     const _nuevoTotal = MathHlp.subtract(factDian.subtotalMasTributos, totalDescuentosArray);
            //     // const _nuevoTotal = (
            //     //     (Factura.subtotalMasTributos * 100000000000000000000000000000000000) - (totalDescuentosArray * 100000000000000000000000000000000000)
            //     // ) / 100000000000000000000000000000000000;
            //     const _nuevoTotalDescuentos = totalDescuentosArray;
            //     //const _nuevaBaseImponible = Factura.subtotal; //no aplica una nueva base imponible, porque el reteICA y reteFuente no cuentan como impuestos. La base imponible será la de los productos con IVA. Ya en grupoImpuestos está tenida en cuenta
                
            //     factDian.total = this.Glb.dRedondeoMonetario(_nuevoTotal);
            //     factDian.totalDescuentos = this.Glb.dRedondeoMonetario(_nuevoTotalDescuentos);
                


            //     //esto es un valor a nivel de la fatura
            //     //baseImponible = redondeoDian(String(resul.baseGravable));
            //     //Factura.set_Totalbaseimponible(baseImponible); no aplica el cambio acá

            // }
        }
        /*-------------------*/
    


        let FacturaJson = JSON.stringify(factDian);
        // console.log('FacturaJson :::::::::::::::::::::',JSON.stringify( {...factDian, base64: null} ));
        // console.log('FacturaJson :::::::::::::::::::::');
        // console.log('FacturaJson :::::::::::::::::::::');
        // console.log('FacturaJson :::::::::::::::::::::');
        // console.log('FacturaJson :::::::::::::::::::::');
        // console.log('FacturaJson :::::::::::::::::::::');
        // console.log('FacturaJson :::::::::::::::::::::');
        // FacturaJson = G.JSONDIANNumberPrecision(JSON.parse(FacturaJson)); // esto se quito ya que generaba conflicto con los totales
        FacturaJson = JSON.parse(FacturaJson);
        FacturaJson = JSON.stringify(FacturaJson);

        //prefijoResolucion
        //obj.facturaFiscal
        // throw {factDian};

        let envio: any = await this.prodcesoFetchFacturacion({
            prefijo: prefijoResolucion,
            factura: obj.facturaFiscal,
            tokenBearer: obj.auth.access_token,
            paramFact: obj.parametrosFacturacion,
            data: FacturaJson
        });

        if(envio.error)
                throw {msg: `[BlueData]: ${envio.error}`};
        envio = envio.response;
        const errorCerticamara = (envio.listaErrores && Array.isArray(envio.listaErrores) && envio.listaErrores.length > 0);
        // const errorDian = (envio.respuestaDian);
        
        
        const errorDian = (envio.codigoEstado !== 'VO');
        envio.sincronizado = (errorCerticamara && envio.listaErrores.length === 1 && envio.listaErrores[0].codigo === 'EP:16101') || (!errorCerticamara && !errorDian);
        envio.sw_factura_dian = envio.sincronizado;    

        console.log('envio :::::::::::', envio);
        console.log('errorDian :::::::::::', errorDian);
        console.log('errorCerticamara :::::::::::', errorCerticamara);
        console.log('val 1 ::::::::::::::::::', (errorCerticamara && envio.listaErrores.length === 1 && envio.listaErrores[0].codigo === 'EP:16101'));
        console.log('val 2 ::::::::::::::::::', (!errorCerticamara && !errorDian));
        console.log('envio.sincronizado', envio.sincronizado);  
        if (envio.sincronizado || !errorDian) {
            this.fndsQry.insertarLogFacturaDian({
                empresa_id: obj.empresaId,
                prefijo: prefijoResolucion,
                factura_fiscal: obj.facturaFiscal,
                sincronizado: envio.sincronizado,
                respuesta_ws: JSON.stringify(envio),
                json_envio: FacturaJson
            });
        } else {
            envio.respuestas = '';
            for (const error of envio.listaErrores) {
                envio.respuestas += error + '\n';
            }
            if(envio.respuestas)
                throw {msg: envio.respuestas};
            else
                throw {msg: `Documetno ${prefijoResolucion}-${obj.facturaFiscal} Rechazado por la DIAN`}; 
        }
        
        
        return {msg: `Documento [${prefijoResolucion}-${obj.facturaFiscal}] sincronizado correctamente`};
    }


    __gruposDeducciones(respuesta, productosAdjuntos){
        let listaDeducciones = [];
        const arrayDeduccionesVerificar = [
            {nombreImpuesto:"ReteFuente", codigo: Cnts.DIAN.COD_RTFTE, propiedad: "retencionFuente", contiene: productosAdjuntos.totalRtFteProductos.toNumber() > 0, porcentaje: respuesta.valores.porcentajeRica},
            {nombreImpuesto:"ReteICA", codigo: Cnts.DIAN.COD_RTICA, propiedad:"retencionIca", contiene: productosAdjuntos.totalRtFteProductos.toNumber() > 0, porcentaje: respuesta.valores.porcentajeRica},
            //AÑADIDO RETEIVA
            //el reteiva va como deducción aparte
            {nombreImpuesto:"ReteIVA", codigo: Cnts.DIAN.COD_RTFTE, propiedad:"retencionIva", contiene: productosAdjuntos.totalRtFteProductos.toNumber() > 0, porcentaje: respuesta.valores.porcentajeRiva}
        ];
        var _total = SafeNum.of(0);
        var _porcentaje = SafeNum.of(0);
        var _base = SafeNum.of(respuesta.cabecera.subtotal);
        arrayDeduccionesVerificar.filter(item => {return item.contiene == true}).forEach(deduccion => {
            if(deduccion.nombreImpuesto != 'ReteIVA'){
                _porcentaje = _porcentaje.add(deduccion.porcentaje)
                console.log("productos.valores[deduccion.propiedad] ========== ", respuesta.valores[deduccion.propiedad])
                _total = _total.add(respuesta.valores[deduccion.propiedad]);
            }
            let itemGrupoDeducciones = {
                id:"01",
                esCargo:"false",
                nombreDelImpuesto:deduccion.nombreImpuesto,
                codigo:"00",
                razon:"Impuestos Asumidos",
                base:"acaDebeIrLaSumaDeLasBasesGravables",
                porcentaje:"definirAcaPorcentaje",
                total: respuesta.valores[deduccion.propiedad],
                //codigo : deduccion.codigo,
                //total : productos.valores[deduccion.propiedad],
                listaDeducciones : []
            }
            //debe devolver la base gravable y la lista de impuestos del impuesto actual
            //listaImpuestos del impuesto actual
            //itera en los productos y luego filtra en lista impuestos y obtiene sólo el impuesto actual de cada uno de éllos.
            //Luego los mete todos en la variable listaImpuestos para su retorno
            productosAdjuntos.listaProductos.map(producto => {
                if(producto.listaDeducciones && producto.listaDeducciones.length > 0){
                    console.log("DEDUCCION ACTUAL EN __listaDeduccionesFacturaProductos = ",deduccion);
                    console.log("producto.listaDeducciones de producto actual = ",producto.listaDeducciones);
                    var listaDeduccionesDeduccionActual = producto.listaDeducciones.filter(itemListaDeducciones => {return itemListaDeducciones.codigo == deduccion.codigo})
                    itemGrupoDeducciones.listaDeducciones = itemGrupoDeducciones.listaDeducciones.concat(listaDeduccionesDeduccionActual);
                    console.log("listaDeducciones desde __listaDeduccionesFacturaProductos = ",itemGrupoDeducciones.listaDeducciones);
                }
            })
            listaDeducciones.push(itemGrupoDeducciones);
        })

        //EN ESTE PUNTO YA ESTÄ EL ARRAY LISTA DEDUCCIONES. AHORA SE PROCEDE A UNIFICAR EN UN SOLO OBJETO SUS ELEMENTOS
        let listaCargosDescuentos = [];
        if(listaDeducciones.length > 0){
            let porcentajeString = _porcentaje.toNumber().toString();
            let porcentajeIndexPunto = porcentajeString.indexOf(".");
            let objCargosDescuentos = {
               "id":"01",
               "esCargo":"false",
               "codigo":"00",
               "razon":"Impuestos Asumidos",
               "base": _base.toNumber(),//suma de las bases
               "porcentaje":Number(porcentajeString.substring(0,(porcentajeIndexPunto + 3))),
               "valor":_total.toNumber()//suma de los totales de cada deducción              
            }
            //AÑADIDO RETEIVA INICIA ---------------------------------------------------------------------
            let tieneReteIVA = listaDeducciones.filter( item => { return item.nombreDelImpuesto == 'ReteIVA'});
            let objCargosDescuentosReteIVA = JSON.parse(JSON.stringify(objCargosDescuentos));
            if(tieneReteIVA.length > 0){

                let porcentajeString = (respuesta.valores.porcentajeRiva).toString();
                let porcentajeIndexPunto = porcentajeString.indexOf(".");

                objCargosDescuentosReteIVA.base = respuesta.valores.ivaTotal;
                objCargosDescuentosReteIVA.porcentaje = Number(porcentajeString.substring(0,(porcentajeIndexPunto + 3)));
                objCargosDescuentosReteIVA.valor = tieneReteIVA[0].total;
                listaCargosDescuentos.push(objCargosDescuentosReteIVA);
            }

            //AÑADIDO RETEIVA FINALIZA ---------------------------------------------------------------------


            listaCargosDescuentos.push(objCargosDescuentos);
        }
        return listaCargosDescuentos;
    }



    // validarCamposVacios(factura) {
    //     let response = false;
    //     let contiene = 0;
    //     const tipo = typeof factura;
    //     const existe = !!factura;
    //     const esIterable = (Array.isArray(factura) || tipo === 'object');
    //     if (existe) {
    //         contiene = factura.length ? factura.length : Object.keys(factura).length;
    //     }
    //     if (existe && esIterable && contiene) {
    //         for (const item in factura) {
    //             if (validarCamposVacios(factura[item])) {
    //                 delete factura[item];
    //             }
    //         }
    //     } else if (tipo !== 'number' && tipo !== 'boolean' && (!existe || !contiene)) {
    //         response = true;
    //     }
    //     return response;
    // };


    validarCamposVacios(factura) {
        // 1. Verificación inicial: Si el objeto raíz ya está vacío, retornamos true.
        let ignorados = ['listaImpuestos', 'listaDeducciones'];
        if (this.esCampoVacio(factura)) {
            return 'factura vacia';
        }

        // 2. Iniciamos la pila con el objeto raíz
        const stack = [factura];

        // 3. Mientras haya elementos en la pila, seguimos procesando
        while (stack.length > 0) {
            const actual = stack.pop();

            // Solo procesamos si es un objeto o array
            if (!actual || typeof actual !== 'object') {
                continue;
            }

            // Obtenemos las llaves (funciona para objetos y arrays)
            const keys = Object.keys(actual);

            for (const key of keys) {
                const valor = actual[key];

                // A. Si el valor es "vacío", lo retornamos
                if (this.esCampoVacio(valor) && !ignorados.includes(key)) {
                    console.log('validarCamposVacios ::::::::::::', key, actual);
                    return key; 
                } 
                // B. Si es un objeto/array NO vacío, lo añadimos a la pila para revisar sus hijos
                else if (typeof valor === 'object') {
                    stack.push(valor);
                }
            }
        }

        return '';
    }

    esCampoVacio(valor) {
        const tipo = typeof valor;
        const existe = !!valor;
        let contiene = 0;

        if (existe) {
            // Calculamos 'contiene' igual que en tu código original
            if (typeof valor === 'object') {
                contiene = Array.isArray(valor) ? valor.length : Object.keys(valor).length;
            } else if (typeof valor === 'string') {
                contiene = valor.length;
            } else {
                contiene = 1; // Otros tipos existentes
            }
        }

        // Tu condición original:
        // Si no es numero ni booleano, Y (no existe O está vacío) -> True (se debe borrar)
        return tipo !== 'number' && tipo !== 'boolean' && (!existe || !contiene);
    }


    documentosAnexos(pedidos){
        return pedidos.map(item => {
            // let formato = 'YYYY-MM-DD';
            return {
                id: item.pedido,
                tipo: 'OR',
                fechaEmision: item.fecha,
            }
        })
    }

    //NUEVO SE COMENTA YA QUE SE LOGRO HACER ESTE MISMO PROCESO EN LA ITERACION DE __productosAdjunto
    // __gruposImpuestos(respuesta, factDian){
    //     let baseGravable = 0;
    //     //Impuestos a verificar
    //     const arrayImpuestosVerificar = [
    //         {nombreImpuesto:"IVA", codigo: "01", propiedad:"Iva", contiene: respuesta.valores.Iva > 0}
    //         //Se comentan porque no van a añadirse como impuesto sino como deducción
    //         //{nombreImpuesto:"ReteFuente", codigo: "06", propiedad: "retencionFuente", contiene: productos.valores.retencionFuente > 0},
    //         //{nombreImpuesto:"ReteICA", codigo: "07", propiedad:"retencionIca", contiene: productos.valores.retencionIca > 0}
    //     ];

    //     //Impuestos que contiene la factura
    //     const arrayImpuestosAdicionar = arrayImpuestosVerificar.filter(item => item.contiene == true);
    //     console.log("IMPUESTOS QUE SE VERIFICAN",arrayImpuestosVerificar);
    //     console.log("LOS IMPUESTOS A AÑADIR",arrayImpuestosAdicionar);
    //     let listaImpuestos = [];

    //     //se verifica si la factura tiene impuestos por adicionar
    //     if(arrayImpuestosAdicionar.length > 0){
    //         const conListaImpuestosArray = factDian.listaProductos
    //         .filter(obj => Array.isArray(obj.listaImpuestos) && obj.listaImpuestos.length > 0)
    //         .map(obj => obj.listaImpuestos); // Accedemos a listaImpuestos

    //         const resultado = conListaImpuestosArray.flat().reduce((acc, impuesto) => {
    //             acc.baseGravableTotal += impuesto.baseGravable;
    //             // acc.valorTotal += parseFloat(impuesto.valor); // Asegurarse de que valor sea numérico
    //             acc.valorTotal += impuesto.valor; // Asegurarse de que valor sea numérico
    //             return acc;
    //         }, { baseGravableTotal: 0, valorTotal: 0 });

    //         //si es el caso se itera de acuerdo al nùmero de impuestos a añadir en la lista
    //         arrayImpuestosAdicionar.map(impuesto => {
    //             console.log("productos.valores ----------------------- ", respuesta.valores);
    //             let itemGrupoImpuestos: any = {
    //                 codigo : impuesto.codigo,
    //                 // total : Math.trunc(productos.valores[impuesto.propiedad]* 1000) / 1000,
    //                 total : resultado.valorTotal,
    //                 // total : redondeoMonetario((productos.valores[impuesto.propiedad]).toFixed(3)),
    //                 listaImpuestos : []
    //             }

    //             itemGrupoImpuestos.listaImpuestos = this.__listaImpuestoFacturaProductos(arrayImpuestosAdicionar, itemGrupoImpuestos, factDian.listaProductos);
                

    //             listaImpuestos.push(itemGrupoImpuestos);
                
    //         })
    //     }
    //     return listaImpuestos;
    // }

    //NUEVO SE COMENTA YA QUE SE LOGRO HACER ESTE MISMO PROCESO EN LA ITERACION DE __productosAdjunto
    //AÑADIDO EN CONTROLLER ADICIONAR RETEFUENTE Y RETEICA A LA FACTURA Y LA DIAN
    //antes se usaba la función __listaImpuesto
    // __listaImpuestoFacturaProductos(arrayImpuestosAdicionar,impuestoActual, productos) {
    //     console.log("entra en __listaImpuestoFacturaProductos");
    //     console.log("EL ARRAY DE IMPUESTOS A ADICIONAR: ",arrayImpuestosAdicionar)
    //     //debe devolver la base gravable y la lista de impuestos del impuesto actual
    //     //listaImpuestos del impuesto actual
    //     const codigoImpuestoActual = impuestoActual.codigo;
    //     //itera en los productos y luego filtra en lista impuestos y obtiene sólo el impuesto actual de cada uno de éllos.
    //     //Luego los mete todos en la variable listaImpuestos para su retorno
    //     var listaImpuestos = [];

    //     productos.map(producto => {
    //         if(producto.listaImpuestos && producto.listaImpuestos.length > 0){
    //             // console.log("IMPUESTO ACTUAL EN __listaImpuestoFacturaProductos = ",impuestoActual);
    //             // console.log("producto.listaImpuestos de producto actual = ",producto.listaImpuestos);
    //             var listaImpuestosImpuestoActual = producto.listaImpuestos.filter(itemListaImpuestos => {return itemListaImpuestos.codigo == impuestoActual.codigo})
    //             listaImpuestos = listaImpuestos.concat(listaImpuestosImpuestoActual);
    //             // console.log("listaImpuestos desde __listaImpuestoFacturaProductos = ",listaImpuestos);
    //         }
    //     })
    //     return listaImpuestos;
    //     //En este punto ya acá está el lista impuestos de ese producto
    //     //calcular la base gravable

    //     //para calcular la base grabable:
    //     //si solo tiene iva, entonces sume las bases grabables de los que tienen iva
    //     //si tienen reteiva o retenfuente, es el valor de la factura
    // }

    __productosAdjunto(factura){
        let permiteRetenciones: boolean = false;
        let codigoUnidad = '94';
        let listaImpuestos = {
            [Cnts.DIAN.COD_IVA]:{codigo: Cnts.DIAN.COD_IVA, total: 0, listaImpuestos: []},
            [Cnts.DIAN.COD_RTIVA]:{codigo: Cnts.DIAN.COD_RTIVA, total: 0, listaImpuestos: []},
            [Cnts.DIAN.COD_RTFTE]:{codigo: Cnts.DIAN.COD_RTFTE, total: 0, listaImpuestos: []},
            [Cnts.DIAN.COD_RTICA]:{codigo: Cnts.DIAN.COD_RTICA, total: 0, listaImpuestos: []}
        };
        // let baseGravable = 0;
        // let subtotalFactura = 0;
        // let baseReteFuente = 0;
        // let baseReteIca = 0;
        // let baseReteIva = 0;
        let baseGravable = SafeNum.of(0);
        let baseReteFuente = 0;
        let baseReteIca = 0;
        let baseReteIva = 0;
        let subtotalFactura = SafeNum.of(factura.cabecera.subtotal);
        if(!factura.facturaServicio){
            //Va a ser null si es una factura de servicio
            console.log("entra en !that.facturaServicio")
            baseReteFuente = parseInt(factura.valores.baseRetencionFuente);
            baseReteIca = parseInt(factura.valores.baseRetencionIca);
            //AÑADIDO RETEIVA
            baseReteIva = parseInt(factura.valores.baseRetencionIva);
        }else{
            console.log("entra en el else de that.facturaServicio");
            baseReteFuente = parseInt(factura.impuesto.base_rtf);
            baseReteIca = parseInt(factura.impuesto.base_ica);
            //AÑADIDO RETEIVA
            baseReteIva = parseInt(factura.impuesto.base_reteiva);
        }


        let subTotalProductosSumados = SafeNum.of(0);
        let totalivaProductos = SafeNum.of(0);
        let totalRtIcaProductos = SafeNum.of(0);
        let totalRtIvaProductos = SafeNum.of(0);
        let totalRtFteProductos = SafeNum.of(0);
        let listaProductos =  ((factura.facturaServicio) ? factura.conceptosDetalle : factura.detalle).map((producto, idx) => {
            console.log('producto :::::::::::::::::::::::', producto);
            let valor = SafeNum.of(0);
            let valorTotal;
            let impuesto:any = {};
            let aplicarIVA = (factura.facturaServicio) ? (producto.valor_gravamen) > 0 : producto.iva_total_2 > 0;
            //, listaDeducciones: []
            let prodDian:any = {};
            prodDian.numeroLinea = idx + 1;
            prodDian.cantidad = producto.cantidad;
            valorTotal = (producto.facturaServicio) ? SafeNum.of(producto.precio).multiply(producto.cantidad) : SafeNum.of(producto.subtotal);
            prodDian.valorTotal = valorTotal.toNumber();
            subTotalProductosSumados = subTotalProductosSumados.add(valorTotal);
            prodDian.idProducto = (factura.facturaServicio) ? '85140000-2' : producto.codigo_producto;
            prodDian.codigoPrecio = '01';
            let valorUnitario = (factura.facturaServicio) ? SafeNum.of(producto.precio).subtract(producto.totalGravamen) : SafeNum.of(producto.valor_unitario);
            prodDian.valorUnitario = valorUnitario.redondeoMonetario();
            prodDian.cantidadReal = parseFloat(producto.cantidad);
            prodDian.codigoUnidad = codigoUnidad;
            prodDian.esMuestraComercial = false;
            prodDian.item = {
                codigoArticuloVendedor: (factura.facturaServicio) ? '00000000001' : producto.codigo_producto,
                codigoEstandar: (factura.facturaServicio) ? '001' : '999',
                nombreEstandar: 'Estándar de adopción del contribuyente',
                descripcion: (factura.facturaServicio) ? producto.descripcion : producto.descripcion + ", codigo_invima: " + producto.codigo_invima + ", Fecha Vencimiento: " + producto.fecha_vencimiento + ", lote: " + producto.lote,
                cantidadPaquete: 0
            }
            prodDian.listaImpuestos = [];
            if (aplicarIVA) {
                valor = (factura.facturaServicio) ? SafeNum.of(producto.totalGravamen) : SafeNum.of(producto.iva_total_2);
                
                let baseG = (factura.facturaServicio) ? SafeNum.of(producto.precio).subtract(producto.totalGravamen) : SafeNum.of(producto.subtotal);
                impuesto = {
                    codigo: Cnts.DIAN.COD_IVA,
                    nombre: 'IVA',
                    baseGravable: baseG.redondeoMonetario(),
                    porcentaje: parseInt((factura.facturaServicio) ?  this.Glb.money(producto.porcentaje_gravamen) : producto.porc_iva),
                    valor: valor.toNumber(),
                    codigoUnidad,
                };
                prodDian.listaImpuestos.push(impuesto);
                listaImpuestos[Cnts.DIAN.COD_IVA].listaImpuestos.push(impuesto);
                // listaImpuestos[codigoIva].total = MathHlp.add(listaImpuestos[codigoIva].total, valor);
                totalivaProductos = totalivaProductos.add(valor);
                baseGravable = baseGravable.add(impuesto.baseGravable);
            }

            //AÑADE EL IVA A LISTA IMPUESTOS, SÓLO DEBE AÑADIR EL IVA; NO RETEICA O RETEFUENTE
            if(permiteRetenciones && (parseInt(producto.porcentaje_ica) > 0 || parseInt(producto.porcentaje_rtf) > 0 || parseInt(producto.porcentaje_reteiva) > 0)){
                if(factura.facturaServicio){
                    producto.ica_total = factura.impuesto.retencionIca;
                    producto.rtf_total = factura.impuesto.retencionFuente;
                    producto.rtiva_total = factura.impuesto.retencionIva;
                }

                if (parseInt(producto.ica_total) > 0 && subtotalFactura.toNumber() >= baseReteIca) {
                    if(factura.facturaServicio) {
                        // ((precio - gravamen) * porcentajeIca) / 1000
                        valor = SafeNum.of(producto.precio).subtract(producto.porcentaje_gravamen).multiply(factura.impuesto.porcentajeIca).divide(1000);
                    } else {
                        // (ica_total * 100) / 1000
                        valor = SafeNum.of(producto.ica_total).multiply(100).divide(1000);
                    }
                    let baseG = (factura.facturaServicio) ? SafeNum.of(producto.precio).subtract(producto.totalGravamen) : SafeNum.of(producto.subtotal);
                    impuesto = {
                        codigo: Cnts.DIAN.COD_RTICA,
                        nombre: 'reteICA',
                        baseGravable: baseG.redondeoMonetario(),
                        porcentaje: parseInt((factura.facturaServicio) ?  factura.impuesto.porcentajeIca : producto.porcentaje_ica),
                        valor: valor.toNumber(),
                        codigoUnidad,
                    };
                    prodDian.listaDeducciones.push(impuesto);
                    listaImpuestos[Cnts.DIAN.COD_RTICA].listaImpuestos.push(impuesto);
                    totalRtIcaProductos = totalRtIcaProductos.add(valor);
                    // listaImpuestos[Cnts.DIAN.COD_RTICA].total = MathHlp.add(listaImpuestos[Cnts.DIAN.COD_RTICA].total, valor);
                }

                if ((parseInt(producto.rtf_total) > 0) && (subtotalFactura.es('>=', baseReteFuente))) {
                    if(factura.facturaServicio){
                        // ((precio - gravamen) * porcentajeRtf) / 100
                        valor = SafeNum.of(producto.precio).subtract(producto.porcentaje_gravamen).multiply(factura.impuesto.porcentajeRtf).divide(100);
                    } else {
                        valor = SafeNum.of(producto.rtf_total);
                    }
                    let baseG = (factura.facturaServicio) ? SafeNum.of(producto.precio).subtract(producto.totalGravamen) : SafeNum.of(producto.subtotal);
                    impuesto = {
                        codigo: Cnts.DIAN.COD_RTFTE,
                        nombre: 'ReteFuente',
                        baseGravable: baseG.redondeoMonetario(),
                        porcentaje: parseInt((factura.facturaServicio) ? factura.impuesto.porcentajeRtf: producto.porcentaje_rtf),
                        valor: valor.toNumber(),
                        codigoUnidad: '94',
                    };
                    prodDian.listaDeducciones.push(impuesto);
                    listaImpuestos[Cnts.DIAN.COD_RTFTE].listaImpuestos.push(impuesto);
                    // listaImpuestos[Cnts.DIAN.COD_RTFTE].total = MathHlp.add(listaImpuestos[Cnts.DIAN.COD_RTFTE].total, valor);
                    totalRtFteProductos = totalRtFteProductos.add(valor);
                }
                //AÑADIDO RETEIVA
                if ((parseInt(producto.rtiva_total) > 0) && (subtotalFactura.toNumber() >= baseReteIva)) {
                    if(factura.facturaServicio){
                        // (porcentaje_gravamen * porcentajeReteiva) / 100
                        valor = SafeNum.of(producto.porcentaje_gravamen).multiply(factura.impuesto.porcentajeReteiva).divide(100);
                    } else {
                        valor = SafeNum.of(producto.rtiva_total);
                    }
                    
                    let baseG = (factura.facturaServicio) ? SafeNum.of(producto.porcentaje_gravamen) : SafeNum.of(producto.iva_total);
                    impuesto = {
                        codigo: Cnts.DIAN.COD_RTIVA,
                        nombre: 'ReteIVA',
                        baseGravable: baseG.redondeoMonetario(),
                        porcentaje: parseInt((factura.facturaServicio) ? factura.impuesto.porcentajeReteiva : producto.porcentaje_reteiva),
                        valor: valor.toNumber(),
                        codigoUnidad,
                    };
                    prodDian.listaDeducciones.push(impuesto);
                    listaImpuestos[Cnts.DIAN.COD_RTIVA].listaImpuestos.push(impuesto);
                    // listaImpuestos[Cnts.DIAN.COD_RTIVA].total = MathHlp.add(listaImpuestos[Cnts.DIAN.COD_RTIVA].total, valor);
                    totalRtIvaProductos = totalRtIvaProductos.add(valor);
                }
            }
            console.log('prodDian.listaImpuestos :::::::::::::::::', prodDian.listaImpuestos);
            if(!prodDian.listaImpuestos.length) delete prodDian.listaImpuestos;
            console.log('prodDian.listaDeducciones :::::::::::::::::', prodDian.listaDeducciones);

             return prodDian;
        });


        //Como los totales de las retencines se calcularon en el campo total ahora se le hace el redonde momentario y se saca el decimal
        listaImpuestos[Cnts.DIAN.COD_IVA].total = totalivaProductos.redondeoMonetario();
        listaImpuestos[Cnts.DIAN.COD_RTIVA].total = totalRtIvaProductos.redondeoMonetario();
        listaImpuestos[Cnts.DIAN.COD_RTFTE].total = totalRtFteProductos.redondeoMonetario();
        listaImpuestos[Cnts.DIAN.COD_RTICA].total = totalRtIcaProductos.redondeoMonetario();

        

        return {
            prueba: baseGravable.toNumber(),
            totalRtIvaProductos,
            totalRtFteProductos,
            totalRtIcaProductos,
            subTotalProductosSumados,
            totalivaProductos,
            listaProductos,
            baseGravable,
            listaImpuestos: Object.entries(listaImpuestos).flatMap(([key, value]) => {
                if(value.listaImpuestos.length) {
                    return [value];
                } return [];
            })
        };
    }
    
    //NUEVO: ESTA FUNCIONAL PERO SE VA A IMPLEMENTA CON DECIMAL.JS
    // __productosAdjunto(factura){
    //     let permiteRetenciones: boolean = false;
    //     let baseGravable = 0;
    //     let codigoUnidad = '94';
    //     let codigoIva = '01';
    //     let codigoRtIva = '05';
    //     let codigoRtFte = '06';
    //     let codigoRtICA = '07';
    //     let listaImpuestos = {
    //         [codigoIva]:{codigo: codigoIva, total: 0, listaImpuestos: []},
    //         // [codigoRtIva]:{codigo: codigoRtIva, total: 0, listaImpuestos: []},
    //         // [codigoRtFte]:{codigo: codigoRtFte, total: 0, listaImpuestos: []},
    //         // [codigoRtICA]:{codigo: codigoRtICA, total: 0, listaImpuestos: []}
    //     };
    //     let subtotalFactura = 0;
    //     let baseReteFuente = 0;
    //     let baseReteIca = 0;
    //     let baseReteIva = 0;
    //     if(!factura.facturaServicio){
    //         //Va a ser null si es una factura de servicio
    //         console.log("entra en !that.facturaServicio")
    //         subtotalFactura = parseFloat(factura.cabecera.subtotal);
    //         baseReteFuente = parseInt(factura.valores.baseRetencionFuente);
    //         baseReteIca = parseInt(factura.valores.baseRetencionIca);
    //         //AÑADIDO RETEIVA
    //         baseReteIva = parseInt(factura.valores.baseRetencionIva);
    //     }else{
    //         console.log("entra en el else de that.facturaServicio")
    //         subtotalFactura = parseFloat(factura.impuesto.valorSubtotal);
    //         baseReteFuente = parseInt(factura.impuesto.base_rtf);
    //         baseReteIca = parseInt(factura.impuesto.base_ica);
    //         //AÑADIDO RETEIVA
    //         baseReteIva = parseInt(factura.impuesto.base_reteiva);
    //     }


    //     let subTotalProductosSumados = 0;
    //     let totalivaProductos = 0;
    //     let listaProductos =  ((factura.facturaServicio) ? factura.conceptosDetalle : factura.detalle).map((producto, idx) => {
    //         console.log('producto :::::::::::::::::::::::', producto);
    //         let valor = 0;
    //         let impuesto:any = {};
    //         let aplicarIVA = (factura.facturaServicio) ? (producto.valor_gravamen) > 0 : producto.iva_total_2 > 0;
    //         let prodDian:any = {listaImpuestos: [], listaDeducciones: []};
    //         prodDian.numeroLinea = idx + 1;
    //         prodDian.cantidad = parseFloat(producto.cantidad);
    //         prodDian.valorTotal = parseFloat((producto.facturaServicio) ? parseFloat(producto.precio) * parseFloat(producto.cantidad) : producto.subtotal)
    //         subTotalProductosSumados += prodDian.valorTotal;
    //         prodDian.idProducto = (factura.facturaServicio) ? '85140000-2' : producto.codigo_producto;
    //         prodDian.codigoPrecio = '01';
    //         prodDian.valorUnitario = (factura.facturaServicio) ? parseFloat(producto.precio) - parseFloat(producto.totalGravamen) : producto.valor_unitario;
    //         prodDian.cantidadReal = parseFloat(producto.cantidad);
    //         prodDian.codigoUnidad = codigoUnidad;
    //         prodDian.esMuestraComercial = false;
    //         prodDian.item = {
    //             codigoArticuloVendedor: (factura.facturaServicio) ? '00000000001' : producto.codigo_producto,
    //             codigoEstandar: (factura.facturaServicio) ? '001' : '999',
    //             nombreEstandar: 'Estándar de adopción del contribuyente',
    //             descripcion: (factura.facturaServicio) ? producto.descripcion : producto.descripcion + ", codigo_invima: " + producto.codigo_invima + ", Fecha Vencimiento: " + producto.fecha_vencimiento + ", lote: " + producto.lote
    //         }

    //         if (aplicarIVA) {
    //             valor = parseFloat((factura.facturaServicio) ? producto.totalGravamen : producto.iva_total_2);
    //             totalivaProductos += valor;
    //             impuesto = {
    //                 codigo: codigoIva,
    //                 nombre: 'IVA',
    //                 baseGravable: parseFloat((factura.facturaServicio) ? (parseFloat(producto.precio) - parseFloat(producto.totalGravamen)) : producto.subtotal),
    //                 porcentaje: (factura.facturaServicio) ?  this.Glb.money(producto.porcentaje_gravamen) : producto.porc_iva,
    //                 valor,
    //                 codigoUnidad,
    //             };
    //             prodDian.listaImpuestos.push(impuesto);
    //             listaImpuestos[codigoIva].listaImpuestos.push(impuesto);
    //             listaImpuestos[codigoIva].total += valor;
    //             baseGravable = (
    //                 (baseGravable * 100000000000000000000000000000000000) + (impuesto.baseGravable * 100000000000000000000000000000000000)
    //             ) / 100000000000000000000000000000000000;
    //         }

    //         //AÑADE EL IVA A LISTA IMPUESTOS, SÓLO DEBE AÑADIR EL IVA; NO RETEICA O RETEFUENTE
    //         if(permiteRetenciones && (parseInt(producto.porcentaje_ica) > 0 || parseInt(producto.porcentaje_rtf) > 0 || parseInt(producto.porcentaje_reteiva) > 0)){
    //             if(factura.facturaServicio){
    //                 producto.ica_total = factura.impuesto.retencionIca;
    //                 producto.rtf_total = factura.impuesto.retencionFuente;
    //                 producto.rtiva_total = factura.impuesto.retencionIva;
    //             }

    //             if (parseInt(producto.ica_total) > 0 && subtotalFactura >= baseReteIca) {
    //                 valor = parseFloat(((factura.facturaServicio) ? ((parseFloat(producto.precio)-parseFloat(producto.porcentaje_gravamen)) * parseFloat(factura.impuesto.porcentajeIca)) / 1000 : (producto.ica_total * 100) / 1000) + '');
    //                 impuesto = {
    //                     codigo: codigoRtICA,
    //                     nombre: 'reteICA',
    //                     baseGravable: parseFloat((factura.facturaServicio) ? (parseFloat(producto.precio) - parseFloat(producto.totalGravamen)) : producto.subtotal),
    //                     porcentaje: (factura.facturaServicio) ?  factura.impuesto.porcentajeIca : producto.porcentaje_ica,
    //                     valor,
    //                     codigoUnidad,
    //                 };
    //                 prodDian.listaDeducciones.push(impuesto);
    //                 listaImpuestos[codigoRtICA].listaImpuestos.push(impuesto);
    //                 listaImpuestos[codigoRtICA].total += valor
    //             }

    //             if ((parseInt(producto.rtf_total) > 0) && (subtotalFactura >= baseReteFuente)) {
    //                 valor = parseFloat((factura.facturaServicio) ? ((parseFloat(producto.precio)-parseFloat(producto.porcentaje_gravamen)) * parseFloat(factura.impuesto.porcentajeRtf)) / 100 : producto.rtf_total);
    //                 impuesto = {
    //                     codigo: codigoRtFte,
    //                     nombre: 'ReteFuente',
    //                     baseGravable: parseFloat((factura.facturaServicio) ? (parseFloat(producto.precio) - parseFloat(producto.totalGravamen)) : producto.subtotal),
    //                     porcentaje: parseFloat((factura.facturaServicio) ? factura.impuesto.porcentajeRtf: producto.porcentaje_rtf),
    //                     valor,
    //                     codigoUnidad: '94',
    //                 };
    //                 prodDian.listaDeducciones.push(impuesto);
    //                 listaImpuestos[codigoRtFte].listaImpuestos.push(impuesto);
    //                 listaImpuestos[codigoRtFte].total += valor;
    //             }
    //             //AÑADIDO RETEIVA
    //             if ((parseInt(producto.rtiva_total) > 0) && (subtotalFactura >= baseReteIva)) {
    //                 valor = parseFloat((factura.facturaServicio) ? (parseFloat(producto.porcentaje_gravamen) * parseFloat(factura.impuesto.porcentajeReteiva)) / 100 : producto.rtiva_total);
    //                 impuesto = {
    //                     codigo: codigoRtIva,
    //                     nombre: 'ReteIVA',
    //                     baseGravable: parseFloat((factura.facturaServicio) ? producto.porcentaje_gravamen : producto.iva_total),
    //                     porcentaje: parseFloat((factura.facturaServicio) ? factura.impuesto.porcentajeReteiva : producto.porcentaje_reteiva),
    //                     valor,
    //                     codigoUnidad,
    //                 };
    //                 prodDian.listaDeducciones.push(impuesto);
    //                 listaImpuestos[codigoRtIva].listaImpuestos.push(impuesto);
    //                 listaImpuestos[codigoRtIva].total += valor;
    //             }
    //         }
    //         console.log('prodDian.listaImpuestos :::::::::::::::::', prodDian.listaImpuestos);
    //         console.log('prodDian.listaDeducciones :::::::::::::::::', prodDian.listaDeducciones);

    //          return prodDian;
    //     });

    //     console.log('baseGravable :::::::::::::::::', baseGravable);
        

    //     return {subTotalProductosSumados, totalivaProductos, listaProductos, baseGravable, listaImpuestos: Object.entries(listaImpuestos).flatMap(([key, value]) => {
    //         if(value.listaImpuestos.length) {
    //             return [value];
    //         } return [];
    //     })};
    // }


}
