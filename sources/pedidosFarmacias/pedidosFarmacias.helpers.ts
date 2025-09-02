import PedidosFarmaciasQuery from './pedidosFarmacias.query';
import Global from '../../global_helpers/global.helpers';
import PedidosClienteController from './../pedidosCliente/pedidosCliente.controller';
import AutorizacionesHelper from '../autorizaciones/autorizaciones.helpers';
import { glob } from '../../global_helpers/glob';


class
PedidosFarmaciasHelper {
    psfsQry: PedidosFarmaciasQuery;
    Global: any;


    constructor() {
        this.psfsQry = new PedidosFarmaciasQuery();
        this.Global = new Global();
    }


    pscsCtl(): PedidosClienteController { return new PedidosClienteController(); }
    atHlp(): AutorizacionesHelper { return new AutorizacionesHelper(); }

    /**
        * +Descripcion: Se usa en el kardex y conuslta los pedidos pendientes que tiene un producto
        * @return {response {error: bool, payload: any[]}}
    */
    async listarPedidosPendientesByProducto(data: any) {
        const result = await this.psfsQry.listarPedidosPendientesByProducto(data)
        if(result.error) throw result;
        if(result.payload.length <= 0) throw {error:true,  msg: 'No se encontraron pedidos pendientes, Farmacias'}
        return result;
    }


    /**
        * Descripcion: Obtiene los tipos de urgencia
        * @return {response {error: bool, payload: any[]}}
    */
    async consultarTiposUrgencia() {
        const result = await this.psfsQry.consultarTiposUrgencia()
        if(result.error) throw result;
        return result.payload;
    }


    // /**
    //     * Descripcion: Obtiene el listado de pedidos farmacia
    //     * @return {response {error: bool, payload: any[]}}
    // */
    // async listarPedidos(data: any) {
    //     const result = await this.psfsQry.listarPedidos(data);
    //     if(result.error) throw result;
    //     return result.payload;
    // }


    /**
        * Descripcion: Obtiene el listado de pedidos farmacia
        * @return {response {error: bool, payload: any[]}}
    */
    async listarProductosFarmacia(empresaId, centroUtilidadId, bodegaId, empresaDestino, centroUtilidadDestino, bodegaDestino, tipoPedido, terminoBusqueda, tipoProductoId, tipoBusqueda, pagina, filtro) {
        console.log('listarProductosFarmacia', tipoPedido);
        let bodegasPedidos:any = [];
        if(tipoPedido == '0'){
            bodegasPedidos.push({
                empresa_id : empresaId,
                centro_utilidad_id :centroUtilidadId,
                bodega_id :bodegaId
            })
        } else bodegasPedidos = await this.pscsCtl().pscsHlp.pscsQry.listarBodegasPedidos({sw_modulo: '0'});

        console.log('bodegasPedidos *******************************************************************', bodegasPedidos);

        filtro.existenciaCero = (bodegasPedidos.length > 1) ? true : false;

        let response = bodegasPedidos.map(async bodega => {
            console.log('bodegasPedido', bodega);
            //const response = await this.pcQuery.listarProductosClientes(empresaId, centroUtilidadId, bodegaId, contratoClienteId, tipoProducto, tipoPedido, tipoBusqueda, tipoFiltro, terminoBusqueda, filtroAvanzado, pagina, bodega);
            let termino =  bodega.terminoBusqueda || terminoBusqueda;
            // return await this.psfsQry.listarProductosFarmacia(bodega.empresa_id, bodega.centro_utilidad_id, bodega.bodega_id, empresaDestino, centroUtilidadDestino, bodegaDestino, tipoPedido, termino, tipoProductoId, tipoBusqueda, pagina, filtro, bodegasPedidos);
            return await this.psfsQry.listarProductosFarmacia(bodega.empresa_id, bodega.centro_utilidad_id, bodega.bodega_id, empresaDestino, centroUtilidadDestino, bodegaDestino, tipoPedido, termino, tipoProductoId, tipoBusqueda, pagina, filtro, bodegasPedidos);
            });

        let resp = await Promise.all(response).then(async proms => {
            let productos = [];
            await proms.forEach((resultado) => {
                if(!resultado.error)
                    productos = [...productos, ...resultado.payload];
            })
            productos.sort((a, b) => a.codigo_producto.localeCompare(b.codigo_producto));
            // productos.sort((a, b) => parseInt(b.disponibilidad_bodega) - parseInt(a.disponibilidad_bodega));
            return {error: false, payload: productos}
        }).catch(err => {
                throw 'error' in err ? err : {error:  true, payload: err};
        });
        let productos:any = resp;
        console.log('productos :::::::::::::::::::::::::::::', productos);

        if(productos.payload.length){
            let strStock = '';
            let strStockFrm = '';
            productos.payload.forEach(item => {
                strStockFrm += (strStockFrm ? ',' : '') + `'${item.codigo_producto}'`;
                item.en_farmacia_seleccionada = false;
                item.total_existencias_farmacias = 0;
            })
            const stockProducto = await this.pscsCtl().pscsHlp.psCtl().psHlp.psQry.consultarStockProductos(empresaDestino, bodegaDestino, strStockFrm, {activo: false});
            const stockProductoFrm = await this.pscsCtl().pscsHlp.psCtl().psHlp.psQry.consultarStockProductosFarmacia(empresaDestino, strStockFrm);
            productos.payload.forEach(item => {
                let stock = stockProducto.find(itm => itm.codigo_producto == item.codigo_producto);
                let stockFrm = stockProductoFrm.find(itm => itm.codigo_producto == item.codigo_producto);
                item.en_farmacia_seleccionada = stock?.codigo_producto ? true : false;
                item.total_existencias_farmacias = parseFloat(stockFrm?.existencia) || 0;
            })
        }

        return productos.payload;

    }


    /**
        * Descripcion: Obtiene el listado de pedidos farmacia
        * @return {response {error: bool, payload: any[]}}
    */
    //  async listarProductosFarmacia(empresaId, centroUtilidadId, bodegaId, empresaDestino, centroUtilidadDestino, bodegaDestino, tipoPedido, terminoBusqueda, tipoProductoId, tipoBusqueda, pagina, filtro) {
    //     let productos:any =  await this.psfsQry.listarProductosFarmacia(empresaId, centroUtilidadId, bodegaId, empresaDestino, centroUtilidadDestino, bodegaDestino, tipoPedido, terminoBusqueda, tipoProductoId, tipoBusqueda, pagina, filtro);
    //     if(productos.error) {msg: 'Error al buscar productos farmacia'};
    //     if(productos.payload.length){
    //         let strStock = '';
    //         let strStockFrm = '';
    //         productos.payload.forEach(item => {
    //             strStockFrm += (strStockFrm ? ',' : '') + `'${item.codigo_producto}'`;
    //             item.en_farmacia_seleccionada = 0;
    //             item.total_existencias_farmacias = 0;
    //         })
    //         const stockProducto = await this.pHelper.pQuery.consultarStockProductos(empresaDestino, bodegaDestino, strStockFrm, {activo: false});
    //         const stockProductoFrm = await this.pHelper.pQuery.consultarStockProductosFarmacia(empresaDestino, strStockFrm);
    //         productos.payload.forEach(item => {
    //             let stock = stockProducto.find(itm => itm.codigo_producto == item.codigo_producto);
    //             let stockFrm = stockProductoFrm.find(itm => itm.codigo_producto == item.codigo_producto);
    //             item.en_farmacia_seleccionada = stock?.existencia || 0;
    //             item.total_existencias_farmacias = stockFrm?.existencia || 0;
    //         })
    //     }
    //     return productos;
    // }


    /**
        * Descripcion: Permite buscar si algun usuario a guardado un producto en un temporal
        * @return {response {error: bool, payload: any[]}}
    */
    async buscarUsuarioBloqueo(farmaciaId: string, centroUtilidadId: string, codigoProducto: string, empresaOrigenProducto: string, centroUtilidadOrigenProducto: string, bodegaOrigenProducto: string, usuarioId: string) {
        let codigoTemporal = farmaciaId + centroUtilidadId + codigoProducto + empresaOrigenProducto + centroUtilidadOrigenProducto + bodegaOrigenProducto ;
        return await this.psfsQry.buscarUsuarioBloqueo(`('${codigoTemporal}', ${usuarioId})`);
    }

    /**
        * Descripcion: Permite guardar el encabezado del pedido temporal
        * @return {response {error: bool, payload: any[]}}
    */
     async guardarPedidoTemporal(farmaciaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, empresaOrigen: string, centroUtilidadOrigen: string, bodegaOrigen: string, observacion: string, urgenciaId: string, tipo: number,usuarioId: string, transaccion = null) {
        let cantidadTemporales = await this.psfsQry.existeRegistroEncabezadoTemporal(farmaciaDestino, centroUtilidadDestino, bodegaDestino, usuarioId);
        if(parseInt(cantidadTemporales) === 0){
            await this.psfsQry.insertarPedidoFarmaciaTemporal(farmaciaDestino, centroUtilidadDestino, bodegaDestino, empresaOrigen, centroUtilidadOrigen, bodegaOrigen, observacion, urgenciaId, tipo, usuarioId, transaccion);
        } else {
            await this.psfsQry.actualizarRegistroEncabezadoTemporal(farmaciaDestino, centroUtilidadDestino, bodegaDestino, observacion, urgenciaId, usuarioId, transaccion);
        }
        return true;
    }


    /**
        * Descripcion: Permite guardar el encabezado del pedido temporal
        * @return {response {error: bool, payload: any[]}}
    */
     async ingresarDetallePedidoTemporal(numeroPedido: string, farmaciaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, cantidadSolicitada: number,  usuarioId: string, producto: any) {
        let prodto:any = await this.listarProductosFarmacia(producto.empresa_id, producto.centro_utilidad, producto.bodega, farmaciaDestino, centroUtilidadDestino, bodegaDestino, '0', producto.codigo_producto, '', '2', 1, {});
        console.log('prodto ******************', prodto);
        if(prodto.length === 0 || prodto.length > 1)
            throw {msg: 'No se encontro el producto.'};
        else if(!(prodto[0].disponibilidad_bodega >= cantidadSolicitada))
            throw {msg: 'Ya no hay disponibilidad para este producto'};
        await this.insertarDetallePedidoFarmaciaTemporal(numeroPedido, farmaciaDestino, centroUtilidadDestino, bodegaDestino, cantidadSolicitada, usuarioId, producto);
    }

    /**
        * Descripcion: Permite guardar el encabezado del pedido temporal
        * @return {response {error: bool, payload: any[]}}
    */
     async insertarDetallePedidoFarmaciaTemporal(numeroPedido: string, farmaciaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, cantidadSolicitada: number,  usuarioId: string, producto: any) {
        let prodto:any = await this.pscsCtl().pscsHlp.psCtl().psHlp.validarUnidadMedidaProducto(producto.codigo_producto, cantidadSolicitada);
        if(prodto.payload.length == 0)
            throw {msg: 'No se pudo verificar la unidad de medida.'};
        else if(prodto.payload[0].valido != '1')
            throw {msg: `La cantidad ingresada o existente '${cantidadSolicitada}' no se admite por la Unidad de Medida.`};
        await this.psfsQry.insertarDetallePedidoFarmaciaTemporal(numeroPedido, farmaciaDestino, centroUtilidadDestino, bodegaDestino, cantidadSolicitada, usuarioId, producto);
        return true;
    }



    /**
        * Descripcion: Crea un pedido farmacia a partir del temporal de farmacia
        * @return {response {error: bool, payload: any[]}}
    */
    async generarPedidoFarmacia(farmaciaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, empresaId: string, centroUtilidadId: string, bodegaId: string, multiple: number, tipoProductoId: string, urgenciaId: string, observacion: string, usuarioId: string) {
        console.log('Todos pasan por aquiiiiiiiii', usuarioId);
        let numeroPedido = null
        let productosContaria = [];
        let pedidoCliente = null;
        let detalle = await this.psfsQry.listarDetallePedidoTemporal(farmaciaDestino, centroUtilidadDestino, bodegaDestino, usuarioId);
        if(multiple == 1){
            detalle.forEach(item => {
                if(item.empresa_origen_producto != empresaId || item.centro_utilidad_origen_producto != centroUtilidadId || item.bodega_origen_producto != bodegaId)
                    productosContaria.push(item);
            })
        }

        let trx = await this.psfsQry.knex.transaction();
        glob.trx = trx;
        if(productosContaria.length)
            pedidoCliente = await this.generarPedidoBodegaFarmacia(farmaciaDestino, centroUtilidadDestino, bodegaDestino, empresaId, centroUtilidadId, bodegaId, observacion, tipoProductoId, usuarioId, productosContaria, urgenciaId, trx);
        console.log('detalle.length - productosContaria.length', detalle.length - productosContaria.length);

        if(multiple == 0 || (multiple == 1 && (detalle.length - productosContaria.length) > 0)){
            numeroPedido = await this.psfsQry.insertarPedidoFarmacia(farmaciaDestino, centroUtilidadDestino, bodegaDestino, empresaId, centroUtilidadId, bodegaId, observacion, pedidoCliente, tipoProductoId, urgenciaId, usuarioId, trx);
            await this.asignarResponsablesPedidos(numeroPedido, '0', null, usuarioId, trx);
            await this.psfsQry.terminarEstadoPedido(numeroPedido, ['0'], '1', trx);
            let resultDetalle = await this.psfsQry.insertarDetallePedidoFarmacia(numeroPedido, farmaciaDestino, centroUtilidadDestino, bodegaDestino, empresaId, centroUtilidadId, bodegaId, usuarioId, trx);
            if(resultDetalle != (detalle.length  - (multiple == 1 ? productosContaria.length : 0))){
                trx.rollback();
                throw {msg: 'Se ha presentado un problema con el detalle del pedido'}
            }
            await this.__guardarAutorizacionFarmacia(numeroPedido, trx);
        }
        await this.psfsQry.eliminarDetalleTemporalCompleto(farmaciaDestino, centroUtilidadDestino, bodegaDestino, usuarioId, trx);
        await this.psfsQry.eliminarRegistroEncabezadoTemporal(farmaciaDestino, centroUtilidadDestino, bodegaDestino, usuarioId, trx);
        if(productosContaria.length){
        await this.psfsQry.actualizarVentasOrdenesPedidoMultipleFarmacias({
            pedidoOrigen: numeroPedido,
            pedidoDestino: pedidoCliente,
            farmaciaId: farmaciaDestino,
            centroUtilidad: centroUtilidadDestino,
            bodega: bodegaDestino,
        }, trx)
        }
        //Validacion Temportal por error al crear pedidos con stock en 0, que despues aparecen como urgencia 24h
        if(numeroPedido){
            let ped = await this.psfsQry.consultarPedido([numeroPedido], null, trx);
            console.log('urgenciaId ::::::::', urgenciaId, numeroPedido);
            console.log('ped :::::::::::::::::::::', ped);
            if(ped.observacion.includes('STOCK_0') && ped.urgencia_id != 4){
                trx.rollback();
                throw {msg: 'Se ha presentado un error con la urgencia del pedido, debería ser Stock en 0'}    
            }
        }
        trx.commit();
        console.log('Todos pasan por aquiiiiiiiii');
        return {pedidoFarmacia: numeroPedido, pedidoCliente };
    }

    async generarPedidoBodegaFarmacia(farmaciaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, empresaId: string, centroUtilidadId: string, bodegaId: string, observacion: string, tipoProductoId: string, usuarioId: string, detalle: any, urgenciaId ,trx = null) {
        let invalidos = [];
        let noEncontrados = [];
        let porcentaje = 0.07;
        let total = 0;
        let bodegasPedidos:any = await this.pscsCtl().pscsHlp.pscsQry.listarBodegasPedidos({sw_modulo: '0'});
        let  bodegaPedido = bodegasPedidos.find(element => element.empresa_id != empresaId && element.centro_utilidad_id != centroUtilidadId && element.bodega_id != bodegaId)
        console.log('bodegasPedido ***********************', bodegaPedido);
        let data: any = {
            empresaId: bodegaPedido.empresa_id,
            cliente: {
                tipo_id_tercero: 'NIT',
                tercero_id : '830023202'
            },
            usuarioId,
            tipoProductoId,
            tipo: 0,
            vendedorSelecionado: {
                tipo_id_vendedor: 'CC',
                vendedor_id: '7777'
            },
            observacion: `Pedido Generado desde Farmacia ${observacion}`,
            centroUtilidadId: bodegaPedido.centro_utilidad_id,
            bodegaId: bodegaPedido.bodega_id,
            urgenciaId
        }
        console.log();

        let autoriacionCliente = await this.pscsCtl().pscsHlp.consultarEstadoAutorizacionCliente(data.cliente.tipo_id_tercero, data.cliente.tercero_id);

        if(autoriacionCliente.length){
            if(autoriacionCliente[0].sw_facturacion_agrupada === '1' && autoriacionCliente[0].sw_autorizacion === '0'){
                data.cliente.contrato_cliente_id = autoriacionCliente[0].contrato_cliente_id;
            } else{
                trx.rollback();
                throw {msg: 'La farmacia no esta permitida para generar pedidos'}
            }
        } else{
            trx.rollback();
            throw {msg: 'El cliente no se encuentra registrado en la tabla de contratos'}
        }

        let filtroAvanzado:any = {filtroProducto: 1, tipo: 2, convencion: false};
        let cods = detalle.map((item) => item.codigo_producto);
        let terminoBusqueda = "AND (a.codigo_producto ilike '%" +  cods.join("%' OR a.codigo_producto ilike '%") + "%')";
        let _productos:any = await this.pscsCtl().pscsHlp.listarProductosClientes(data.empresaId, data.centroUtilidadId, data.bodegaId, data.cliente.contrato_cliente_id, data.tipoProductoId, data.tipo, '5' ,  null, terminoBusqueda, filtroAvanzado, '1', bodegasPedidos, null);
        _productos = _productos.payload;
        detalle.forEach(producto => {
            let _producto = _productos.find(item => item.codigo_producto == producto.codigo_producto)
            if(_producto){
                let validacionPrecio = this.__validarPrecioVentaFarmacia(_producto.precio_producto, data.cliente.contrato_cliente_id, _producto.sw_regulado, _producto.precio_regulado, _producto.tiene_precio_pactado ? _producto.precio_producto : 0, _producto.costo_ultima_compra)
                if(validacionPrecio.valido == true){
                    _producto.costo_ultima_compra  = Number(_producto.costo_ultima_compra);
                    _producto.precio_regulado  = Number(_producto.precio_regulado);
                    let valor = _producto.sw_regulado == '1' && _producto.precio_regulado > 1 && (_producto.costo_ultima_compra * (1  + porcentaje)) > _producto.precio_regulado  ? _producto.precio_regulado : (_producto.costo_ultima_compra * (1  + porcentaje));
                    total += valor;
                    producto.valor_unitario = valor;
                    producto.costo_ultima_compra = _producto.costo_ultima_compra;
                } else
                    invalidos.push(`${_producto.msj} - ${validacionPrecio.msj}`);
            } else
                noEncontrados.push(producto.codigo_producto);
        })
        if(noEncontrados.length){
            trx.rollback();
            throw {msg: 'Los siguientes productos no fueron encontrados: ' + noEncontrados.join(', ') }
        } if(invalidos.length){
            trx.rollback();
            throw {msg: 'Prodcutos no validos: ' + invalidos.join(', ') }
        }

        let numeroCotizacion = await this.pscsCtl().pscsHlp.insertarCaberceraCotizacion(data, trx);
        numeroCotizacion = numeroCotizacion.payload.pedido_cliente_id_tmp;
        if(numeroCotizacion.error) throw {msg: 'Error al insertar la cabera de la cotizacion'};
        let nmroProductos = await this.psfsQry.insertarDetalleCotizacionMultiple(numeroCotizacion, farmaciaDestino, centroUtilidadDestino, bodegaDestino, data.empresaId, data.centroUtilidadId, data.bodegaId, usuarioId, porcentaje, trx);
        if(nmroProductos != detalle.length){
            trx.rollback();
            throw {msg: 'No se inserto el detalle del pedido por completo'};
        }

        let log = this.pscsCtl().pscsHlp.__parametrosLogs(numeroCotizacion, detalle, usuarioId, "Se solicita aprobacion", total, 0, 0);
        await this.pscsCtl().pscsHlp.logTrazabilidadVentas(log, trx);
        log = this.pscsCtl().pscsHlp.__parametrosLogs(numeroCotizacion, detalle, usuarioId, "APROBADO AUTOMATICAMENTE", total, 0, 1);
        await this.pscsCtl().pscsHlp.logAprobacionCotizacion(log, trx);
        let pedido =  await this.pscsCtl().pscsHlp.generarPedido({numeroCotizacion, empresaId: data.empresaId, centroUtilidadId: data.centroUtilidadId, bodegaId: data.bodegaId, usuarioId}, trx);
        await this.psfsQry.insertarVentasOrdenesPedidoMultipleFarmacias({
            pedidoOrigen: null,
            pedidoDestino: pedido.payload,
            cotizacionOrigen: null,
            cotizacionDestino: numeroCotizacion,
            farmaciaId: farmaciaDestino,
            centroUtilidad: centroUtilidadDestino,
            bodega: bodegaDestino,
        }, trx)
        return pedido.payload;

    }


    /**
        * Descripcion: Crea un pedido farmacia a partir del temporal de farmacia
        * @return {response {error: bool, payload: any[]}}
    */
     async asignarResponsablesPedidos(numeroPedido: string, estadoPedido: string, responsable: string, usuarioId: string, trx = null) {
        let estados = await this.psfsQry.consultarEstadosPedidoFarmacia(numeroPedido, estadoPedido, trx);
        console.log('asignarResponsablesPedidos *********************************');
        if(estados.length){
            console.log('actualizarResponsablesPedidos *********************************');
            this.psfsQry.actualizarResponsablesPedidos(numeroPedido, estadoPedido, responsable, usuarioId, trx);
        } else {
            console.log('insertarResponsablesPedidos *********************************');
            await this.insertarResponsablesPedidos(numeroPedido, estadoPedido, responsable, usuarioId, trx);
        }
        await this.psfsQry.actualizarEstadoActualPedido(numeroPedido, estadoPedido, trx);
        return true;
    }


    /**
        * Descripcion: Insetar responsable pedido farmacia.
        * @return {response {error: bool, payload: any[]}}
    */
     async insertarResponsablesPedidos(numeroPedido: string, estadoPedido: string, responsable: string, usuarioId: string, trx = null) {
        let solicitud_prod_a_bod_ppal_est_id;
        if (estadoPedido == '9' || estadoPedido == '3'){
            return 0;
        } else {
            solicitud_prod_a_bod_ppal_est_id = await this.psfsQry.insertarResponsablesPedidoFarmacia(numeroPedido, estadoPedido, responsable, usuarioId, trx);
            if(estadoPedido === '4' || estadoPedido == '5' || estadoPedido == '3' || estadoPedido == '9'){
                return 0;
            } else {
                // let pedidoMultiple = await this.psfsQry.consultarPedidoMultipleFarmacia(numeroPedido, trx);
                // if (pedidoMultiple.length > 0){
                //     await this.psfsQry.actualizarResponsablePedidoFinalFarmacia(numeroPedido, usuarioId, trx);
                // }


                // else{
                //     await this.psfsQry.actualizarResponsableAuditorBodegasFarmacia(numeroPedido, usuarioId, estadoPedido, trx)
                // }
            }
            return solicitud_prod_a_bod_ppal_est_id;
        }

    }

    __validarPrecioVentaFarmacia(precioVenta, contrato, swRegulado, precioRegulado, precioPactado, costoUltimaCompra) {

        let valido = true;
        let msj = "";
        let valor = 0;
        precioVenta = Number(precioVenta);;
        precioRegulado = Number(precioRegulado);
        precioPactado = Number(precioPactado);
        costoUltimaCompra = Number(costoUltimaCompra);

        //Descripcion: Valida si el producto es regulado
        if (swRegulado === '1') {
             //Descripcion: Si precio de venta es mayor al precio regulado los iguala
            if (precioVenta > precioRegulado)
                valor = precioRegulado;
             //Descripcion: Si el precio pactado es mayor al regulado cancele la accion
            if (precioPactado > precioRegulado) {
                valido = false;
                msj = 'El precio pactado esta por encima del regulado';
            }
        }

        //Descripcion: Valida si el producto no es regulado y su precio pctado esta en 0
        if (swRegulado !== '1' && precioPactado === 0) {

            if (costoUltimaCompra > 0) {

                if (precioVenta < costoUltimaCompra && contrato === 987) {

                    valor = costoUltimaCompra;

                } else if (precioVenta < costoUltimaCompra) {
                    valido = false;
                    msj = "El precio de venta esta por debajo del costo";
                }

            } else {
                valido = false;
                msj = "El costo ultima compra debe ser mayor a cero (0)";
            }
        }

        if (precioVenta === 0) {
            valido = false;
            msj = "El precio de venta debe ser mayor a cero (0)";
        }

        return {valido: valido, msj: msj, valor: valor}
    }


    /**
        * Descripcion: Permite guardar el encabezado del pedido temporal
        * @return {response {error: bool, payload: any[]}}
    */
     async eliminarPedidoTemporal(farmaciaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, usuarioId: any) {
        let trx = await this.psfsQry.knex.transaction();
        glob.trx = trx;
        await this.psfsQry.eliminarDetalleTemporalCompleto(farmaciaDestino, centroUtilidadDestino, bodegaDestino, usuarioId, trx);
        await this.psfsQry.eliminarRegistroEncabezadoTemporal(farmaciaDestino, centroUtilidadDestino, bodegaDestino, usuarioId, trx);
        trx.commit();
        return false;
    }

    //SE PRETENDE REEEMPLAR POR UN INSERT UPDATE
    // /**
    //     * Descripcion: Insetar responsable pedido farmacia.
    //     * @return {response {error: bool, payload: any[]}}
    // */
    //  async __guardarAutorizacion(numeroPedido: string, trx = null) {
    //      let bloqueados = 0;
    //      let detalle = await this.psfsQry.consultarDetallePedido(numeroPedido, trx);
    //      if(!detalle.length){
    //         if(trx) trx.rollback();
    //         throw {msg: 'Error al obtener el detalle del pedido farmacia'}

    //      }
    //      for (var i = 0; i < detalle.length; i++) {
    //         if (detalle[i].bloqueado === '0')
    //             bloqueados++;
    //     }
    //     if(bloqueados > 0){
    //         this.psfsQry.actualizarEstadoActualPedido(numeroPedido, '10', trx);
    //     }
    //      console.log('detalle ***************************', detalle);
    //      return true;
    //  }


    /**
        * Descripcion: Ehecuta una consulta para insertar los bloquedos y en caso de que inserte unos
        * @return {response {error: bool, payload: any[]}}
    */
    async __guardarAutorizacionFarmacia(numeroPedido: string, trx = null) {
        let bloquedos = await this.pscsCtl().pscsHlp.psCtl().psHlp.psQry.insertarAutoriacionesFarmacia(numeroPedido, trx);
        if(bloquedos > 0)
            this.psfsQry.actualizarEstadoActualPedido(numeroPedido, '10', trx);
        return true;
    }

    async generarPDF(numeroPedido: string, nombreEmbresa: string, nombreCentroU: string, nombreBodega: string, usuarioImprime: string, serverUrl: string){

        let pedido = await this.psfsQry.consultarPedido([numeroPedido]);
        let detalle = await this.psfsQry.consultarDetallePedidoFarmacia(numeroPedido);


        let info = {
            name: this.Global.ramdom(10)+"_"+this.Global.dateFrmt1(new Date()),
            htmlUrl: './sources/pedidosFarmacias/reports/pedido.html',
            helpers: {formatMoney: this.Global.formatMoney},
            fechaActual: this.Global.dateFrmt2(new Date()),
            makeHtml: true,
            nombreUsuario: usuarioImprime,
            serverUrl: serverUrl,
            margin: "100px",
            footer: {
                contents: {
                default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>PRB</p>`
                }
            },
            encabezado_pedido_farmacia: pedido,
            detalle_pedido_farmacia: detalle,
            descripcionPedido: {
                empresa_origen: nombreEmbresa,
                centro_utilidad_origen: nombreCentroU,
                bodega_origen: nombreBodega,
            }
        };


        const obj = {
            name: info.name,
            html: info.htmlUrl,
            data: { info },
            helpers: info.helpers,
            makeHtml: info.makeHtml
        };

        const response = await this.Global.generatePdf(obj);
        // console.log('pedido **********************************',pedido);
        return response;



        return true;
    }


    async consultarPedido(numeroPedido: string, empresaId: string){
        // console.log('consultarPedido :::::::::::::::::::::::::::::::', numeroPedido, empresaId);
        let pedido:any = await this.psfsQry.consultarPedido([numeroPedido], empresaId);
        // console.log('pedido ::::::::::::::::::::::::::::', pedido);
        let detalle = await this.psfsQry.consultarDetallePedidoFarmacia(numeroPedido);
        // console.log('detalle ::::::::::::::::::::::::::::', detalle);
        pedido.detalle = detalle;
        return pedido;
    }


    async eliminarProductoDetallePedido(numeroPedido: string, codigoProducto: string, empresaId: string, usuarioId: string){
        let pedido = await this.psfsQry.consultarPedido([numeroPedido] , empresaId);
        let detalle = await this.psfsQry.consultarDetallePedidoFarmacia(numeroPedido);
        if(detalle.length <= 1)
            throw {msg: 'El pedido no puede quedar vacio'};
        if(pedido.estado_actual_pedido === '0'  || pedido.estado_actual_pedido === '5' ||  pedido.estado_actual_pedido === '8' || pedido.estado_actual_pedido === '9' || pedido.estado_actual_pedido === '10'){
            let trx = await this.psfsQry.knex.transaction();
            glob.trx = trx;
            await this.psfsQry.eliminarProductoDetallePedido(numeroPedido, codigoProducto, trx);
            await this.atHlp().aQuery.eliminarProductoDeAutorizaciones(numeroPedido, codigoProducto, trx);
            let productosAutorizacion = await this.atHlp().aQuery.verificarProductoAutorizadoFarmacia(numeroPedido, trx);
            if ((productosAutorizacion.numero_pendientes === null || productosAutorizacion.numero_pendientes === '0') && pedido.estado_actual_pedido !== '8') {
                let estadoPedido = '0';
                await this.psfsQry.actualizarEstadoActualPedido(numeroPedido, estadoPedido, trx);
            }
            console.log('productosAutorizacion', productosAutorizacion);
            trx.commit();
        } else
            throw {msg: 'El pedido no esta en un estado actualizable'};

        return true;
    }


    async actualizarCantidadesDetallePedido(numeroPedido: string, codigoProducto: string, cantidadSolicitada: number, cantidadSolic: number, cantidadPendiente: number, empresaId: string, usuarioId: string){
        let pedido = await this.psfsQry.consultarPedido([numeroPedido], empresaId);
        if(['0', '5', '8', '9', '10'].indexOf(pedido.estado_actual_pedido) !== -1)
            await this.updateCantidadesDetallePedido(numeroPedido, codigoProducto, cantidadSolicitada, cantidadSolic, cantidadPendiente, empresaId, usuarioId);
        else
            throw {msg: "El estado actual del pedido no permite modificarlo"};
        return true;
    }

    async updateCantidadesDetallePedido(numeroPedido: string, codigoProducto: string, cantidadSolicitada: number, cantidadSolic: number, cantidadPendiente: number, empresaId: string, usuarioId: string){
        console.log('Yeisonn updateCantidadesDetallePedido *****************************');
        let prodto:any = await this.pscsCtl().pscsHlp.psCtl().psHlp.validarUnidadMedidaProducto(codigoProducto, cantidadSolicitada);
        if(prodto.payload.length == 0)
            throw {msg: 'No se pudo verificar la unidad de medida.'};
        else if(prodto.payload[0].valido != '1')
            throw {msg: `La cantidad ingresada o existente '${cantidadSolicitada}' no se admite por la Unidad de Medida.`};
        let trx = await this.psfsQry.knex.transaction();
        glob.trx = trx;
        await this.psfsQry.updateCantidadesDetallePedido(numeroPedido, codigoProducto, cantidadSolic, cantidadPendiente, trx);
        await this.pscsCtl().pscsHlp.guardarLog({usuarioId, accion: '0', tipoPedido: '1', numeroPedido, empresaId, codigoProducto, cantidadSolicitada, cantidadActual: cantidadSolic} , trx);
        trx.commit();
        console.log('Yeisonn updateCantidadesDetallePedido *****************************');
    }

    async cargarPoductosPlano(empresaId, centroUtilidadId, bodegaId, empresaDestino, centroUtilidadDestino, bodegaDestino, productos,tipoPedido, tipoProductoId, esTemporal,observacion , urgenciaId, usuarioId){
        let validacion:any = await this.__validarProductosArchivoPlanoMod(productos, tipoProductoId);
        let cantidad = 0;
        if(validacion.invalidos.length){
            validacion.validos = 0;
            return validacion;
        } if(esTemporal) {
            let detalle = await this.psfsQry.listarDetallePedidoTemporal(empresaDestino, centroUtilidadDestino, bodegaDestino, usuarioId);
            cantidad = detalle.length;
        }
        if((cantidad + validacion.validos.length) > 60)
            throw {msg: 'La cantidad de productos no puede ser mayor a 60'};
        if(!validacion.validos.length)
            throw {msg: 'No hay producto validos en el archivo'};

        let validar = await this.__validarProductoArchivoPlano(empresaId, centroUtilidadId, bodegaId, empresaDestino, centroUtilidadDestino, bodegaDestino, tipoPedido, validacion.validos);
        console.log('validar ::::::::::::::::::::::::::::::::::', validar);
        if(validar.productosValidos.length){
            let exitenProductos = await this.psfsQry.existeRegistroDetalleTemporal(empresaDestino, centroUtilidadDestino, bodegaDestino, validar.productosValidos.map(item => `('${item.codigo_producto}', '${item.empresa_id }', '${item.centro_utilidad}', '${item.bodega}')`).join(','), usuarioId);
            console.log('exitenProductos ::::::::::::::::::::::::::::::::::', exitenProductos);
            console.log('validar.productosValidos ::::::::::::::::::::::::::::::::::', validar.productosValidos);
            if(exitenProductos.length){
                exitenProductos.forEach(item => {
                    let index = validar.productosValidos.findIndex(obj => item.codigo_producto == obj.codigo_producto && item.empresa_origen_producto == obj.empresa_id && item.centro_utilidad_origen_producto == obj.centro_utilidad && item.bodega_origen_producto == obj.bodega);
                    if (index == -1){
                        throw {msg: `El proucto valido ${item.codigo_producto} ya exise en el pedido, pero no fue identificado.`}
                    }
                    validar.productosValidos.splice(index, 1);
                    item.msg = 'El producto ya se encuentra en el temporal';
                    validar.productosInvalidos.push(item)
                })
            }
            console.log('validar.productosValidos ::::::::::::::::::::::::::::::::::', validar.productosValidos);
            if(validar.productosValidos.length){
                if(!tipoProductoId)
                    tipoProductoId = validar.productosValidos[0].tipo_producto_id;
                let trx = await this.psfsQry.knex.transaction();
                glob.trx = trx;
                await this.guardarPedidoTemporal(empresaDestino, centroUtilidadDestino, bodegaDestino, empresaId, centroUtilidadId, bodegaId, observacion, urgenciaId, tipoPedido, usuarioId, trx);
                let detalle = await this.psfsQry.__productosGuardarTemporalPlano(empresaDestino, centroUtilidadDestino, bodegaDestino, usuarioId, validar.productosValidos, trx);
                if(validar.productosValidos.length != detalle){
                    trx.rollback();
                    throw {msg: 'Se presento un error al insertar el detalle del temporal'};
                } else {
                    trx.commit();
                }
            }

        }
        return {validos: validar.productosValidos.length, invalidos: validar.productosInvalidos, tipoProductoId};
    }

    async __validarProductosArchivoPlanoMod(productos:any, tipoProductoId:string){
        let validos = [];
        let invalidos = [];
        let productosValidacion = await this.pscsCtl().pscsHlp.psCtl().psHlp.psQry.validarUnidadMedidaDescipcionProductoConsolidado(productos.map(item => `'${item.codigo}'`).join(','));
        productos.forEach(prod => {
            let producto = productosValidacion.find(item => item.codigo_producto == prod.codigo);
            let msg = '';
            if(!tipoProductoId)
                tipoProductoId = producto?.tipo_producto_id;
            if(!producto)
                msg = 'El codigo no fue encontrado';
            else {
                producto.cantidad = prod.cantidad;
                if(tipoProductoId != producto.tipo_producto_id)
                    msg = 'El tipo producto no es valido';
                else if(!(producto.cantidad % parseInt(producto.unidad_medida || '1') == 0))
                    msg = 'La unidad de medida no es valida';
                else
                    validos.push(producto);
            }
            if(msg)
                invalidos.push({codigo_producto: prod.codigo, msg})


        })
        return {validos, invalidos};
    }

    async __validarProductoArchivoPlano(empresaId, centroUtilidadId, bodegaId, empresaDestino, centroUtilidadDestino, bodegaDestino ,tipoPedido, productos:any){
        let prodto:any = await this.listarProductosFarmacia(empresaId, centroUtilidadId, bodegaId, empresaDestino, centroUtilidadDestino, bodegaDestino, String(tipoPedido) , productos.map(item => `'${item.codigo_producto}'`).join(','), productos[0].tipo_producto_id, '9', 1, {});
        let bodegasPedidos = await this.pscsCtl().pscsHlp.pscsQry.listarBodegasPedidos({sw_modulo: '0'});
        console.log('bodegasPedidos ::::::::::::::::::::::::::::::::::', bodegasPedidos);
        let objProductos = {};
        prodto.forEach(producto => {
            let result = objProductos[producto.codigo_producto] ? objProductos[producto.codigo_producto] : [];
            objProductos[producto.codigo_producto] = [...result, producto];
        });
        let productosValidos = [];
        let productosTmpValidos = [];
        let productosInvalidos = [];
        console.log('productos ::::::::::::::::::::::::::::::::::', productos);
        console.log('objProductos ::::::::::::::::::::::::::::::::::', objProductos);
        productos.forEach(_producto => {
            let productosBusqueda = objProductos[_producto.codigo_producto];
            if(productosBusqueda?.length){
                var control = {cantidadSolicitada: _producto.cantidad, sumaTotalExis: 0, diferenciaExis: _producto.cantidad, dosBodegas: parseInt(tipoPedido)};
                console.log('productosBusqueda :::::::::::::::::::::::::::::::::::::::::::', productosBusqueda);
                let productosSeleccionados = this.__productosSeleccionado(productosBusqueda, control);
                console.log('productosSeleccionados :::::::::::::::::::::::::::::::::::::::::::', productosSeleccionados);
                var productosSel = (productosSeleccionados.length > 0) ? productosSeleccionados[0] : null;
                if (!productosSel){
                    _producto.msg = 'No esta habilitado en la farmacia origen o tiene disponible 0';
                    productosInvalidos.push(_producto);
                } else if ((productosSel.bodega !== bodegasPedidos[1].bodega_id && productosSel.existe_producto_bodega_actual === 0 )) {
                    _producto.msg = 'No esta habilitado en la Bodega Actual';
                    productosInvalidos.push(_producto);
                } else if (_producto.cantidad > productosSel.cantidad_total_bodegas ) {
                    _producto.msg = "La cantidad ingresada " + _producto.cantidad + " es superior a la disponible " + productosSel.cantidad_total_bodegas;
                    productosInvalidos.push(_producto);
                } else {
                    productosTmpValidos.push({producto: _producto, productosSeleccionados});
                }
            } else {
                // _producto.msg = 'El producto no fue encontrado o tiene stock 0.';
                _producto.msg = 'tiene stock 0.';
                productosInvalidos.push(_producto);
            }
        });

        console.log('productosInvalidos ::::::::::::::::::::::::::::::::::', productosInvalidos);
        console.log('productosTmpValidos ::::::::::::::::::::::::::::::::::', productosTmpValidos);
        if(productosTmpValidos.length){
            let stockProductos = await this.pscsCtl().pscsHlp.psCtl().psHlp.__consultarStockProducto(empresaDestino, bodegaDestino, productosTmpValidos.map(item => item.producto))
            productosTmpValidos.forEach(_producto => {
                let _productoStock = stockProductos.find(item => item.codigo_producto == _producto.producto.codigo_producto);
                if(!_productoStock){
                    _producto.producto.msg = 'No se encontro el stock';
                    productosInvalidos.push(_producto.producto);
                } else if(!_productoStock.en_farmacia_seleccionada) {
                    _producto.producto.msg = 'No esta habilitado en la farmacia destino!!!!!!!';
                    productosInvalidos.push(_producto.producto);
                } else {
                    productosValidos = [...productosValidos, ..._producto.productosSeleccionados];
                }
            })
        }
        return {productosValidos, productosInvalidos};
    }

    __productosSeleccionado(productos, control){
        let listaProductos =[];
        let i = 0;
        let continuar = true;
        productos.forEach(_prod => {
            if(continuar){
                _prod.cantidad_solicitada_plano = control.cantidadSolicitada;
                _prod.unidad_medida = _prod.unidad_medida > 0 ? _prod.unidad_medida : 1;
                console.log("no entra en !producto y sigue", _prod.unidad_medida);
                console.log('ENTROOO' +  _prod.codigo_producto);
                if(_prod.disponibilidad_bodega>=0 && _prod.disponibilidad_bodega >= _prod.unidad_medida){
                    console.log('ENTRO 1.0 :::::::::::::::::::::::', i);
                    if(_prod.disponibilidad_bodega>=control.diferenciaExis){
                        console.log('ENTRO 1.1 :::::::::::::::::::::::', i);
                        if(control.dosBodegas===1){
                            console.log('ENTRO 1.1.1 :::::::::::::::::::::::', i);
                            _prod.cantidad_en_bodega=control.diferenciaExis;
                            listaProductos.push(_prod);
                            console.log("cantidadBodega 1 **** _prod.disponibilidad_bodega (",
                                        _prod.disponibilidad_bodega,
                                        ") - (_prod.disponibilidad_bodega ("
                                        , _prod.disponibilidad_bodega
                                        , " % _prod.unidad_medida"
                                        , _prod.unidad_medida
                                        );

                            var cantidadBodega= _prod.disponibilidad_bodega-(_prod.disponibilidad_bodega%_prod.unidad_medida);
                            console.log("resultado cantidadBodega************",cantidadBodega);
                            control.sumaTotalExis+=cantidadBodega;
                            listaProductos[0].cantidad_total_bodegas=control.sumaTotalExis;
                            continuar = false;
                        }else{
                            console.log('ENTRO 1.1.2 :::::::::::::::::::::::', i);
                            _prod.cantidad_en_bodega=control.diferenciaExis;
                            listaProductos.push(_prod);
                            control.sumaTotalExis+=_prod.disponibilidad_bodega;
                            listaProductos[0].cantidad_total_bodegas=control.sumaTotalExis;
                            continuar = false;
                        }
                    }else{
                        console.log('ENTRO 1.2 :::::::::::::::::::::::', i);
                        if(_prod.disponibilidad_bodega >= _prod.unidad_medida){
                            if(_prod.disponibilidad_bodega % _prod.unidad_medida === 0){
                                console.log('ENTRO 1.2.1 :::::::::::::::::::::::', i);
                                control.dosBodegas=1;
                                console.log("cantidadBodega 2 **** _prod.disponibilidad_bodega (",
                                _prod.disponibilidad_bodega,
                                ") - (_prod.disponibilidad_bodega ("
                                , _prod.disponibilidad_bodega
                                , " % _prod.unidad_medida"
                                , _prod.unidad_medida
                                );

                                var cantidadBodega = _prod.disponibilidad_bodega-(_prod.disponibilidad_bodega%_prod.unidad_medida);
                                console.log("resultado cantidadBodega************",cantidadBodega);
                                control.diferenciaExis=control.diferenciaExis-cantidadBodega;
                                _prod.cantidad_en_bodega=cantidadBodega;
                                listaProductos.push(_prod);
                                control.sumaTotalExis+=cantidadBodega;
                            }else{
                                console.log('ENTRO 1.2.2 :::::::::::::::::::::::', i);
                                control.dosBodegas=1;

                                console.log("cantidadBodega 3 **** parseInt(_prod.disponibilidad_bodega (",
                                _prod.disponibilidad_bodega,
                                ") / _prod.unidad_medida ("
                                , _prod.unidad_medida
                                , ") * _prod.unidad_medida"
                                , _prod.unidad_medida
                                );

                                let  cantidadBodega = (parseInt(_prod.disponibilidad_bodega) / parseInt(_prod.unidad_medida)) * _prod.unidad_medida;
                                control.diferenciaExis=control.diferenciaExis-cantidadBodega;
                                _prod.cantidad_en_bodega=cantidadBodega;
                                listaProductos.push(_prod);
                                control.sumaTotalExis+=cantidadBodega;
                            }
                        }
                    }
                }
            }
        })

        console.log("Termina", listaProductos);
        if(!continuar)
            return listaProductos;
        else if(control.cantidad_solicitada > control.sumaTotalExis){
            listaProductos=[];
            if(listaProductos.length)
                listaProductos[0]={cantidad_total_bodegas:control.sumaTotalExis,disponibilidad_bodega:control.sumaTotalExis};
        }else{
            if(listaProductos.length)
                listaProductos[0].cantidad_total_bodegas=control.sumaTotalExis;
        }
        return listaProductos;
    }


    async actualizarEstadoPedido(empresaId, numeroPedido, estado, usuarioId,  validacion){
        if(validacion === 'despachos'){
            let despachos = await this.psfsQry.consultarDespachosPedido(numeroPedido);
            if(despachos.length)
                throw {msg: 'El pedido ya tiene despachos.'}

        }
        let trx = await this.psfsQry.knex.transaction();
        glob.trx = trx;
        await this.psfsQry.actualizarEstadoActualPedido(numeroPedido, estado, trx);
        await this.anularCantidadPendientePedidoTrans(empresaId, numeroPedido, usuarioId, trx);
        trx.commit();
        return {};
    }

    async anularCantidadPendientePedidoTrans(empresaId, numeroPedido, usuarioId, trx = null){
        await this.psfsQry.__logEliminarPedido(numeroPedido, usuarioId, trx);
        await this.psfsQry.anularCantidadPendientePedido(numeroPedido, null, 0, 0, trx);
        await this.pscsCtl().pscsHlp.guardarLog({usuarioId, accion: '2', tipoPedido: '1', numeroPedido, empresaId, codigoProducto: '0', cantidadSolicitada: 0, cantidadActual: 0} , trx);
    }

    /**
      * +Descripcion: Valida el detalle de una lista de pedidos para verificar que ninguno supere el precion regulado
      * @returns {pedidos} array[number] lista de pedidos clientes
    */
    async validacionReguladoProductoPedido(pedidos){
        let validacion = await this.psfsQry.validacionReguladoProductoPedido(pedidos);
        console.log('validacion :::::::::::::::::::::::::::::::', validacion);
        let resp = [];
        validacion.forEach( item => {
            let response = this.validacionesRegulados(item);
            if(response.length)
                resp = [...resp, ...response];
        })
        if(resp.length)
            throw {msg: resp.join(',')}
    }

    validacionesRegulados(item, esCotizacion = false){
        let resp = [];
        let bis = `el producto ${item.codigo_producto}`;
        let texto = '';
        let valor_unitario = parseFloat(item.valor_unitario);
        let precio_regulado = parseFloat(item.precio_regulado);
        if(item.sw_regulado == '1' && precio_regulado <= 1)
            texto = `${bis} esta marcado como regulado pero no tiene precio regulado`;
        else if(item.sw_regulado == '0' && precio_regulado > 0)
            texto = `${bis} no sta marcado como regulado pero tiene precio regulado`;
        else if(precio_regulado > 0 && valor_unitario > precio_regulado)
            texto = `${bis} supera el precio regulado`;

        if(texto)
            resp.push(texto);
        return resp;
    }


    async __asignarResponsablesFarmacia(responsable, estadoPedido, pedidos, usuarioId){
        await this.validacionReguladoProductoPedido(pedidos);
        let pedidosSeleccionados = await this.psfsQry.consultarPedido(pedidos);
        //Esto se hace ya que la funcion consultarPedido en caso de de solo haber un elemento  dentro del array devuelve el objeto y no un array
        pedidosSeleccionados = pedidos.length == 1 ? [pedidosSeleccionados] : pedidosSeleccionados;
        console.log('pedidosSeleccionados :::::::::::::::::::::::::::::', pedidosSeleccionados);
        for (let idx = 0; idx < pedidos.length; idx++) {
            let numeroPedido = pedidos[idx];
            let pedido = pedidosSeleccionados.find(item => item.numero_pedido == numeroPedido);
            if(pedido){
                if (pedido.estado_actual_pedido !== '1') {
                    if (!(pedido.estado_actual_pedido === '0' || pedido.estado_actual_pedido === null || pedido.estado_actual_pedido === '5' || pedido.estado_actual_pedido === '8' || pedido.estado_actual_pedido === '9'/* || pedido.estado_actual_pedido === '1'*/))
                        throw {msg: "El estado actual del pedido " + numeroPedido + " no permite modificarlo"};
                } else
                    throw {msg: `El pedido ${numeroPedido} ya esta asignado operador, por favor desasignar el pedido para continuar.`};
            } else
                throw {msg: `El pedido ${numeroPedido} no pudo ser consultado.`}
        }
        let trx = await this.psfsQry.knex.transaction();
        glob.trx = trx;
        let asignaciones = await pedidos.map(async numeroPedido => {
                return await this.asignarResponsablesPedidos(numeroPedido, estadoPedido, responsable, usuarioId, trx);
        });
        await Promise.all(asignaciones).then(async proms => { trx.commit(); }).catch(err => { trx.rollback(); throw 'msg' in err ? err : { error:  true, payload: err };});
    }


    async eliminarResponsablesPedido(numeroPedido){
        let temporales = await this.psfsQry.consultarTemporalPedido(numeroPedido);
        if(temporales.length) throw {msg: `El pedido ${numeroPedido} ya se encuentra en proceso de separación.`}
        let pedido = await this.psfsQry.consultarPedido([numeroPedido]);
        if(!pedido) throw {msg: `El pedido ${numeroPedido} no se pudo consultar.`}
        if(!((pedido.estado_actual_pedido === '0' || pedido.estado_actual_pedido === '1' || pedido.estado_actual_pedido === '8') && pedido.estado_separacion === null))
            throw {msg: `El pedido ${numeroPedido} no se encuentra en un estado valido.`}

        let responsables = await this.psfsQry.obtenerResponsablesDelPedido(numeroPedido);
        console.log('responsables :::::::::::::::::::::::::::::::::::::::::::::', responsables);
        if(!responsables.length || responsables.length < 2)
            throw {msg: `El pedido ${numeroPedido} no ha registrado responsables`}
        let trx = await this.psfsQry.knex.transaction();
        glob.trx = trx;
        await this.psfsQry.eliminarResponsablesPedidos(numeroPedido, '1', trx);
        await this.psfsQry.actualizarEstadoActualPedido(numeroPedido, '0', trx);
        trx.commit();
    }

    dynamicMultiSort(...args) {
        var _args = Array.prototype.slice.call(args); // slight deviation to base

        return function(a, b) {
            var i = 0, result = 0, numberOfProperties = _args.length;
            while (result === 0 && i < numberOfProperties) {
                result = this.dynamicSort(_args[i])(a, b);
                i++;
            }
            return result;
        };
    }

    async listaPedidosOperarioBodega(empresaId, centroUtilidadId, bodegaId, usuarioId, terminoBusqueda, tipo, pagina, limite){
        let objPedidos = {};
        let pedidos = await this.psfsQry.listaPedidosOperarioBodega(empresaId ,centroUtilidadId , bodegaId, usuarioId, terminoBusqueda, tipo, pagina, limite);
        console.log('pedidos ::::::::::::::::::::::::', pedidos);
        if(pedidos.length){
            let detalleGeneral = await this.psfsQry.consultarDetallePedidoFarmacia(pedidos.map(el => el.numero_pedido))
            let error = false;
            detalleGeneral.forEach(item => {
                if(objPedidos[item.numero_pedido])
                    objPedidos[item.numero_pedido].push(item);
                else
                    objPedidos[item.numero_pedido] = [item];
            });
            pedidos.forEach(item => {
                if(item.num_productos == objPedidos[item.numero_pedido]?.length)
                    item.lista_productos = objPedidos[item.numero_pedido];
                else error = true;
            })

            if(pedidos.length != Object.keys(objPedidos).length || error) throw {msg: "Error al validar el detalle pedidos farmacia"};
        }
        return pedidos;
    }

    /**
      * +Descripcion: Valida el valor unitario de los productos separados en un temporal de bodega
    */
     async validacionValorProductoPedidoDespacho(docTmpId, usuarioId, nmeroPedido){
        let productos = await this.psfsQry.validacionValorProductoPedidoDespacho(docTmpId, usuarioId, nmeroPedido);
        let resp = [];
        productos.forEach( item => {
            if(item.valor_unitario <= 0) resp.push(item.codigo_producto);
            else if(item.costo_ultima_compra <= 0) resp.push(item.codigo_producto);
        })
        if(resp.length) throw { msg: `Los siguientes productos tiene el valor unitario en 0: ${resp.join(', ')}` };
    }

    async __pedidoClienteAPedidoFarmacia(obj, trx = null){
        let pMultiple = await this.pscsCtl().pscsHlp.pscsQry.verificarPedidoMultiple({pedidoDestino: obj.numeroPedido, swTipoPedido: obj.swTipoPedido});
        console.log('pMultiple ::::::::::::::::::::', pMultiple);
        if(!pMultiple) {if(trx) trx.rollback(); throw {msg: 'Error al verificar producto mutiple automatico farmacia'}};
        console.log('pedFarmacia ::::::::::::::xx', obj.pedidoFarmacia);
        let pedFarmacia = await this.psfsQry.consultaSolicitudProductosABodegaPrincipal(obj.pedidoFarmacia, false);
        console.log('pedFarmacia ::::::::::::::', pedFarmacia);
        console.log('pedFarmacia?.urgencia_id ::::::::::::::', pedFarmacia?.urgencia_id);
        // Por el momento se hace de esta forma ya que cuando es multiple y no creo pedido farmacia no va tener de donde obtener la urgencia.
        let pedido = await this.psfsQry.insertarEncabezadoFarmaciaRelacionadoNumeroPedido(pMultiple.farmacia_id, pMultiple.centro_utilidad, pMultiple.bodega, obj.empresaId, obj.centroUtilidadId, obj.bodegaId, pedFarmacia?.usuario_id || obj.usuarioId, obj.numeroPedido,  pedFarmacia?.observacion || obj.observacion, pedFarmacia?.urgencia_id || obj.urgenciaId, trx);
        await this.psfsQry.insertarProductosPedidoClienteFarmacia(pedido.solicitud_prod_a_bod_ppal_id, pMultiple.farmacia_id, pMultiple.centro_utilidad, pMultiple.bodega, pedFarmacia?.usuario_id || obj.usuarioId, obj.empresaDesapcho, obj.prefijoDocumento, obj.numeracionDocumento, trx);
        console.log('pedido ::::::::::::::::::::::', pedido);
        await this.psfsQry.actualizarVentasOrdenesPedidoMultipleFarmacias({pedidoFinal: pedido.solicitud_prod_a_bod_ppal_id, pedidoDestino: obj.numeroPedido})
        return {numeroPedido: pedido.solicitud_prod_a_bod_ppal_id, farmaciaId: pMultiple.farmacia_id};
    }


    async actualizarPedido(obj){
        let pedido:any = await this.psfsQry.consultarPedido([obj.numeroPedido], obj.empresaId);
        if (pedido.estado_actual_pedido === '0' || pedido.estado_actual_pedido === null
        || pedido.estado_actual_pedido === '8' || pedido.estado_actual_pedido === '10' ) {
            await this.psfsQry.actualizarEncabezadoPedido(obj);
            return true;
        } else throw {msg: 'El estado actual del pedido no permite modificarlo'}
    }



    async obtenerObjEstadoEspecificoPedidos(obj:any, trxn = null){
        let estadosPedidos = await this.psfsQry.obtenerResponsablesDelPedido(obj.pedidos, trxn);
        let objEstado = this.Global.obtenerPrimerEstadoAnteriorValido({...obj, estadosPedidos});
        return objEstado;
    }
}

export default PedidosFarmaciasHelper;
