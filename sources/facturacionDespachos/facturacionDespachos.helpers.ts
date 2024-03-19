import FacturacionDespachosQry from './facturacionDespachos.query';
// import pedidosFarmaciasHelper from '../pedidosFarmacias/pedidosFarmacias.helpers';
import PedidosClienteCtr from '../pedidosCliente/pedidosCliente.controller';
import GlobalQry from './../global/global.query';
import { glob } from '../../global_helpers/glob';


export default  class FacturacionDespachosHlp {

    fndsQry: FacturacionDespachosQry;

    constructor() {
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
        let trx = await this.fndsQry.knex.transaction();
        glob.trx = trx;
        let updates = await this.fndsQry.inahilitarDespachoFactura(obj.empresaId, obj.prefijo, obj.facturaFiscal, obj.opcion, false, false, trx);
        if(updates == 0)
            await this.fndsQry.inahilitarDespachoFactura(obj.empresaId, obj.prefijo, obj.facturaFiscal, obj.opcion, true, true, trx);
        await this.fndsQry.guardarLogEstadoFirmaFactura({...obj, estado: `inhabilitarFactura = ${obj.opcion}.`}, trx)
        trx.commit();

    }

    async generarFacturaIndividual(obj: any){
        let gblQry:GlobalQry = this.gblQry();
        if(obj.tipoIdTercero != obj.pedido.tipo_id_tercero || obj.terceroId != obj.pedido.tercero_id) throw {msg: 'El tercero del pedido no corresponde con el tercero a facturar. Recargue el módulo e intente nuévamente'}
        if(this.fndsQry.Glb.isEmpty(obj.clientIp)) throw {msg: 'No se pudo identificar la ip'}
        if(!obj.facturaEspecial) await this.verificarDesapchoFacturado(obj.documentos, obj.empresaId);
        else {
            obj.pedido.tipo_id_vendedor = 'NIT';
            obj.pedido.vendedor_id = '830080649';
        }
        // let documentoFactura = await gblQry.obtenerVariableSystem(`documento_factura_${obj.empresa}`, 'FacturasDespacho');
        await this.validarProductosRegulados({facturaEspecial: obj.facturaEspecial, documentos: obj.documentos, tieneProductos: false, throw: true});
        let documentoFacturacion = await this.fndsQry.listarPrefijosFacturas({documentoId: obj.documentoId})
        documentoFacturacion = await this.definirConsecutivoAlterno({...documentoFacturacion});
        obj.prefijo = documentoFacturacion.id;
        obj.numeracion = documentoFacturacion.numeracion;
        obj.terceroContrato = await this.fndsQry.consultarTerceroContrato(obj);
        obj.parametrosRetencion = await gblQry.consultarParametrosRetencion(obj);
        await this.fndsQry.consultarDireccionIp(obj.clientIp);
        return await this.transaccionGenerarFacturaIndividual(obj);
        // console.log('vamos bien mi papa', obj);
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
        let trx = await this.fndsQry.knex.transaction();
        glob.trx = trx;
        let idProceso = await this.fndsQry.insertarFacturaEnProceso(obj, trx);
        await this.fndsQry.insertarFacturaEnProcesoDetalle(idProceso, pedidos, trx);
        await this.fndsQry.actualizarEstadoProcesoPedido(pedidos.map(el => el.pedido_cliente_id), trx)
        trx.commit();
        glob.trx = null;
        return idProceso;
    }

    async generarFacturasAgrupadasEnProceso(obj, trxn = null){
        let trx = trxn ? trxn : await this.fndsQry.knex.transaction();
        glob.trx = trx;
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
        let tmpObj = {}
        let productosDiferenciaPrecio = [];
        let produtosValidacion = await this.pscsCtr().pscsHlp.psCtl().psHlp.psQry.validarProductoInventariosProductosConCosto(obj.empresaId, obj.productos.map(el => `${el.codigo}`))
        let productosInvalidos = obj.productos.filter((_prod) => {

            let producto = produtosValidacion.find((el) => el.codigo_producto == _prod.codigo);
            if(producto){
                _prod.fecha_vencimiento = new Date((_prod.fecha_vencimiento - (25567 + 1)) * 86400 * 1000);
                _prod.tipoProductoId = producto.tipo_producto_id;
                _prod.descripcion = producto.descripcion_producto;
                _prod.valor_unitario =  parseFloat(_prod.valor_unitario);

                let str = `${_prod.codigo.trim()}|${_prod.lote.trim()}|${_prod.fecha_vencimiento.toLocaleDateString()}`;
                let tmp = tmpObj[str];
                if(!(/^\d+$/.test(_prod.cantidad))) productosDiferenciaPrecio.push(_prod);
                else if(tmp) {
                    if(tmp.valor_unitario != _prod.valor_unitario) productosDiferenciaPrecio.push(_prod);
                    tmp.cantidad += _prod.cantidad;
                } else tmpObj[str] = _prod;
                return false;
            } else return true
        });
        if(productosInvalidos.length) throw {msg: `Los siguientes productos no existen en inventario o su costo en inventario no es mayor a 0: ${productosInvalidos.map(el => el.codigo).join(',')}`};
        if(productosDiferenciaPrecio.length) throw {msg: `Los siguientes productos estan repetidos pero su valor es direrente o su valor es invalido: ${productosInvalidos.map(el => el.codigo).join(',')}`};
        obj.grupoId = await this.fndsQry.consultarUltimoGrupo();
        console.log('grupoId ::::::::::::::::::::::::::::::::::', Object.values(tmpObj));
        await this.fndsQry.insertarProductosConsumo(obj, Object.values(tmpObj));
        return true;
    }

    async __generarFacturasAgrupadas(obj, trxn = null){
        let gblQry:GlobalQry = this.gblQry();
        obj.documentoId = obj.facturacionCosmitet === 1 ? await gblQry.obtenerVariableSystem(`documento_factura_cosmitet_${obj.empresaId}`, 'FacturasDespacho') : obj.documentoId;
        await this.verificarDesapchoFacturado(obj.documentos, obj.empresaId);
        let documentoFacturacion = await this.fndsQry.listarPrefijosFacturas({documentoId: obj.documentoId})
        documentoFacturacion = await this.definirConsecutivoAlterno({...documentoFacturacion});
        obj.prefijo = documentoFacturacion.id;
        obj.numeracion = documentoFacturacion.numeracion;
        obj.terceroContrato = await this.fndsQry.consultarTerceroContrato(obj);
        obj.parametrosRetencion = await gblQry.consultarParametrosRetencion(obj);
        await this.fndsQry.consultarDireccionIp(obj.clientIp);
        await this.validarProductosRegulados({documentos: obj.documentos, tieneProductos: false, throw: true})
        return await this.transaccionGenerarFacturaAgrupada(obj, trxn);
    }

    async transaccionGenerarFacturaAgrupada(obj:any, trxn = null){
        let trx = trxn ? trxn : await this.fndsQry.knex.transaction();
        glob.trx = trx;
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
        let trx = trxn ? trxn : await this.fndsQry.knex.transaction();
        glob.trx = trx;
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
            await this.__ValidarEstadoDesapachos(documentosFacturacion, trx);
        }
        await this.__ValidarDetalleFactura(obj.empresaId, obj.prefijo, obj.numeracion, true, trx, detalle.length);
        await this.__ValidarSaltoConsetivo(obj.prefijo, trx);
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
        let productos = await this.fndsQry.listarProductosConsumo(data.empresaId, data.grupoId);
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
        let fileName = await this.fndsQry.Glb.jsonToCsv(data, opts);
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
        console.log('obj.facturaEspecial ::::::::::::::', obj.facturaEspecial);
        let productosValidacion:Array<any> = obj.facturaEspecial ? await this.fndsQry.validarProductosReguladosPenitas(obj) : await this.fndsQry.validarProductosRegulados(obj);
        productosValidacion.forEach((desp)=>{
            desp.precio_regulado = parseFloat(desp.precio_regulado);
            desp.valor_unitario = parseFloat(desp.valor_unitario);
            if((desp.sw_regulado == '1' && desp.precio_regulado <= 1) || (desp.sw_regulado == '0' && desp.precio_regulado > 0) || (desp.precio_regulado > 0 && desp.valor_unitario > desp.precio_regulado))
                productosInvalidos.push(`${desp.codigo_producto} - ${desp.descripcion} ($ ${desp.precio_regulado})`);
        })
        if(obj.throw && productosInvalidos.length) throw {msg: `Verificar Precio Regulado de los sgts productos: ${productosInvalidos.join(', ')}`}
        return productosInvalidos
    }

    async __verificarDesapchoFacturado(documentos:Array<any>, empresaId:string = null){
        let noEncontrados:Array<any> = [];
        let documentosDespacho:Array<any> = await this.fndsQry.despachoClientes(documentos, empresaId);
        documentos.forEach(el => {
            if(!documentosDespacho.find(itm => el.prefijo == itm.prefijo && el.numero == itm.numero))
                noEncontrados.push(`${el.prefijo}-${el.numero}`);
        })
        return noEncontrados;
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
        let depachosPendientes = await this.fndsQry.__ValidarEstadoDesapachos(trx);
        //Toca meter esta validacion para el caso en que un pedido tenga varios depachos y solo se este facturando uno de esos.
        if(depachosPendientes.length) {
            depachosPendientes = depachosPendientes.filter(el => {
                let documentos = documentosFacturacion.filter(itm => el.pedido_cliente_id == itm.pedido);
                return documentos.filter(itm => `${el.prefijo}-${el.numero}` != `${itm.prefijo}-${itm.numero}`).length == 0
            })
            if(depachosPendientes.length) throw { msg: `Los siguientes despachos se encuentran pedientes: ${depachosPendientes.map(el => `${el.prefijo}-${el.numero} Pedido:${el.pedido_cliente_id}`).join(', ')}`};
        }
    }

    async __ValidarDetalleFactura(empresaId: string, prefijo: string, facturaFiscal: string|number, agrupada: boolean, trx = null, totalProductos: number = null){
        let numroProductos = await this.fndsQry.__obtenerCantidadProductosFactura(empresaId, prefijo, facturaFiscal, agrupada, trx);
        if(numroProductos == 0) throw { msg: `El detalle de la factura se encuentra vacio`};
        if(!this.fndsQry.Glb.isEmpty(numroProductos, false)){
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

    async verificarDesapchoFacturado(documentos:Array<any>, empresaId:string = null){
        let despachosFacturados = await this.__verificarDesapchoFacturado(documentos, empresaId);
        if(despachosFacturados.length) throw {msg: `Los siguientes despachos ya se encuentran facturados o devueltos: ${despachosFacturados.join(', ')}`}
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
        let trx = await this.fndsQry.knex.transaction();
        glob.trx = trx;
        obj.pedidoClienteId = await this.fndsQry.eliminarProductoTemporalFacturaConsumo(obj, trx);
        console.log('obj.numeroPedido', obj.pedidoClienteId);
        await this.__consultarTemporaldetalleFactura(obj, trx);
        let detalle = await this.fndsQry.consultarDetalleTemporalFacturaConsumo({estado: 5, idFacturaXConsumo: obj.idFacturaXConsumo}, trx)
        await this.fndsQry.actualizarValorTotalTemporalFacturaConsumo({idFacturaXConsumo: obj.idFacturaXConsumo, ...this.calcularValoresTemporalConsumo(detalle), estado: 3}, trx);
        trx.commit();
        return true;
    }

    async eliminarTotalTemporalFacturaConsumo(obj: any){
        let trx = await this.fndsQry.knex.transaction();
        glob.trx = trx;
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
        console.log('temporales :::::::::::::::::::::::::::::::::', temporales);
        let trx = await this.fndsQry.knex.transaction();
        glob.trx = trx;
        //ASi estaba antes por lo tanto si tenia idFacturaXConsumo creaba un nuevo temporal
        // if(!(temporales.length && obj.idFacturaXConsumo)){
        //     obj.idFacturaXConsumo = await this._generarTemporalFacturaConsumo(obj, trx);
        // }
        if(!obj.idFacturaXConsumo){
            let gblQry:GlobalQry = this.gblQry();
            obj.parametrosRetencion = await gblQry.consultarParametrosRetencion(obj);
            obj.idFacturaXConsumo = temporales.length ? temporales[0].id_factura_xconsumo : await this._generarTemporalFacturaConsumo(obj, trx);
        }
        await this.fndsQry.insertarDetalleFacturaConsumo(obj, trx);
        detalle = await this.fndsQry.consultarDetalleTemporalFacturaConsumo({estado: 5, idFacturaXConsumo: obj.idFacturaXConsumo}, trx);
        await this.fndsQry.actualizarValorTotalTemporalFacturaConsumo({idFacturaXConsumo: obj.idFacturaXConsumo, ...this.calcularValoresTemporalConsumo(detalle), estado: 0}, trx);
        await this.fndsQry.actualizarEstadoFacturaPedido({pedido: obj.documentoDetalle.pedido_cliente_id ,estado: '2'})
        trx.commit();
        return true;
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
        let trx = await this.fndsQry.knex.transaction();
        glob.trx = trx;
        await this.fndsQry.guardarLogEstadoFirmaFactura(facturas, trx);
        let indviduales =  await this.fndsQry.guardarFirma({...obj, facturas}, false, trx);
        let agrupados =  await this.fndsQry.guardarFirma({...obj, facturas}, true, trx);
        if((indviduales + agrupados) != facturas.length) throw {msg: 'Error al actualizar la firma'}
        console.log('ORIGINAL :::::::::::::::::::::::::::');
        trx.commit();
    }

    async generarFacturaXConsumo(obj: any) {
        obj.facturacionCosmitet = 0;
        obj.esFacturaConsumo = true;
        obj.empresa = obj.empresaId;
        await this.fndsQry.consultarDireccionIp(obj.clientIp);
        let temporal = await this.fndsQry.listarFacturasTemporales(obj);
        if(temporal.length != 1) throw {msg: 'Error al consultar el temporal'};
        let detalle = await this.fndsQry.consultarDetalleTemporalFacturaConsumo({estado: 2, ...obj});
        if(detalle.length <= 0) throw {msg: 'No hay productos en temporal'};
        //IMPORTANTE: se añade esta validación para que no queden otros despachos 'volando' en otros temporales
        let productosEnTermporal = await this.consultarDetalleTemporalFacturaConsumo({terceroId: obj.terceroId, tipoIdTercero: obj.tipoIdTercero, empresaId: obj.empresaId});
        if(detalle.length != productosEnTermporal.length) throw {msg: `El facturar tiene ${detalle.length} pero hay otros ${productosEnTermporal.length-detalle.length} en otros temporales, añadalos al temporal actual o eliminelos`}
        //IMPORTANTE: se añade esta validación para que no queden otros despachos 'volando' en otros temporales
        console.log('detalle :::::::::::::::::', detalle);
        let documentos = detalle.map(el => { return {prefijo: el.prefijo, numero: el.factura_fiscal, codigo_producto: el.codigo_producto, empresaId: el.empresa_id}})
        await this.verificarDesapchoFacturado(documentos, obj.empresaId);
        await this.validarProductosRegulados({documentos, tieneProductos: true, throw: true});
        let gblQry:GlobalQry = this.gblQry();
        obj.documentoId = await gblQry.obtenerVariableSystem(`documento_factura_${obj.empresaId}`, 'FacturasDespacho');
        let documentoFacturacion = await this.fndsQry.listarPrefijosFacturas({documentoId: obj.documentoId});
        documentoFacturacion = await this.definirConsecutivoAlterno({...documentoFacturacion});
        obj.prefijo = documentoFacturacion.id;
        obj.numeracion = documentoFacturacion.numeracion;
        obj.documentoId = documentoFacturacion.documento_id;
        console.log('documentoFacturacion :::::::::::::::::', documentoFacturacion);
        console.log('documentoFacturacion :::::::::::::::::', documentoFacturacion);
        obj.parametrosRetencion = await gblQry.consultarParametrosRetencion(obj);
        obj.terceroContrato = await this.fndsQry.consultarTerceroContrato(obj);
        let documentosFacturar = await this.fndsQry.obtenerDetallePorFacturar({estado: 0, documentos});
        console.log('documentosFacturar ::::::::::::::::::::::::::::::',  documentosFacturar);
        let trx = await this.fndsQry.knex.transaction();
        glob.trx = trx;
        await this.fndsQry.actualizarValorTotalTemporalFacturaConsumo({idFacturaXConsumo: obj.idFacturaXConsumo, estado: 1, swFacturacion: 2}, trx);
        //-------------------------------------------FALTA----------------------------------------------------------
        //-------------------------------------------FALTA----------------------------------------------------------
        //Que traiga el total costo para que pueda hacer la validación que el valor no sea menor que el costo
        //-------------------------------------------FALTA----------------------------------------------------------
        //-------------------------------------------FALTA----------------------------------------------------------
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
        await this.__ValidarEstadoDesapachos(documentos, trx);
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


    async generarReporteFacturaGeneradaDian(obj){

    }



}
