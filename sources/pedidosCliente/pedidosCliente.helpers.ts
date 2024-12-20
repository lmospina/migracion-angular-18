import PedidosClienteQuery from './pedidosCliente.query';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import PedidosController  from '../pedidos/pedidos.controller';
import TercerosController from '../terceros/terceros.controller';
import E008Controller from '../documentosbodegas/E008/E008.controller';
import PlanillasDespachoController from '../planillasDespacho/planillasDespacho.controller';
import { glob } from '../../global_helpers/glob';
import logger from '../../global_helpers/logger';


class PedidosClienteHelper {
    pscsQry: PedidosClienteQuery;
    Error: Error;
    Global: any;

    constructor() {
        this.pscsQry = new PedidosClienteQuery();
        this.Error = new Error();
        this.Global = new Global();
    }

    tcrsCtl(): TercerosController { return new TercerosController(); }
    psCtl(): PedidosController { return new PedidosController(); }
    e008Ctl(): E008Controller { return new E008Controller(); }
    psdsCtl(): PlanillasDespachoController { return new PlanillasDespachoController(); }




    //-------------------------------------------------------------------------------
    //ZONA DE EJECUCIÓM DE CONSULTAS
    //-------------------------------------------------------------------------------




    async generadoEnCosmitet(numeroCotizacion:string|number){
        const result = await this.pscsQry.generadoEnCosmitet(numeroCotizacion);
        if(result.error) throw result;
        result.payload = result.payload.length > 0 ? true : false;
        return result;
    }

    async consultarEstadoPedidoEstado(nameroPedido:any){
        const result = await this.pscsQry.consultarEstadoPedidoEstado(nameroPedido);
        if(result.error) throw {error:true,  msg: 'Error al obtener el estado del pedido'};
        if(result.payload.length <= 0) throw {error:true,  msg: 'No se encontro el pedido al consultar el estado'}
        return result.payload[0];
    }

    async consultarTotalValorPedidoCliente(nameroPedido:any){
        const result = await this.pscsQry.consultarTotalValorPedidoCliente(nameroPedido);
        if(result.error) throw {error:true,  msg: 'Error al obtener el valor del pedido'};
        if(result.payload.length <= 0) throw {error:true,  msg: 'No se encontro el pedido al consultar el valor'}
        return parseFloat(result.payload[0].valor_total_cotizacion);
    }

    async consultarEstadoAutorizacionCliente(tipoIdTercero: string|number, terceroId: string|number){
        const result = await this.pscsQry.consultarEstadoAutorizacionCliente(tipoIdTercero, terceroId);
        if(result.error) throw {error:true,  msg: 'Error al consultar autorizacion'};
        return result.payload;
    }




    async consultarTotalProductosPedido(numeroPedido:string|number){
        const result = await this.pscsQry.consultarTotalProductosPedido(numeroPedido);
        if(result.error) throw result;
        if(result.payload.length <= 0) throw {error:true,  msg: 'El pedido no fue encontrado.'};
        return result.payload[0].total;
    }


    async consultarTotalProductosCotizacion(numeroCotizacion:string|number){
        const result = await this.pscsQry.consultarTotalProductosCotizacion(numeroCotizacion);
        if(result.error) throw result;
        if(result.payload.length <= 0) throw {error:true,  msg: 'La cotización no fue encontrada.'};
        result.payload = result.payload[0].total;
        return result;
    }


    async listarFacturasPedido(numeroPedido: string|number){
        const result = await this.pscsQry.listarFacturasPedido(numeroPedido);
        if(result.error) throw result;
        return result.payload;
    }


    async consultarExistenciaPedidoCotizacion(numeroCotizacion:string|number, validar = true, trx = null){
        const result = await this.pscsQry.consultarExistenciaPedidoCotizacion(numeroCotizacion, trx);
        if(result.error) throw result;
        console.log('result.payload', result.payload)
        if(validar)
            if(result.payload.length > 0) throw {msg: 'La cotizacion ya se encuentra con un pedido asignado'};
        return result;
    }

    async consultarCotizacion(data: any){
        let cabecera:any = await this.pscsQry.consultarCabeceraCotizacion(data.numeroCotizacion, data.empresaId);
        const detalle:any = await this.pscsQry.consultarDetalleCotizacion(data.numeroCotizacion, data.bodegaId);
        cabecera = cabecera;
        cabecera.detalle = detalle;
        return {error: false, payload: cabecera};
    }

    async consultarPedido(numeroPedido, empresaId = null){
        let cabecera:any = await this.pscsQry.consultarCabeceraPedido(numeroPedido, empresaId);
        const detalle:any = await this.pscsQry.consultarDetallePedidoClientes(numeroPedido, empresaId);
        cabecera.detalle = detalle;
        return cabecera;
    }

    async consultarDespachosPedido(numeroPedido:string|number){
        const result = await this.pscsQry.consultarDespachosPedido(numeroPedido);
        if(result.error) throw result;
        return result.payload.length > 0;
    }

    //FAlSE en caso que tenga pedido o ya este aprobado y TRUE en caso de que este limpio
    async confirmacionExistenciaPedido(numeroCotizacion:string|number){
        const result = await this.pscsQry.confirmacionExistenciaPedido(numeroCotizacion);
        console.log('confirmacionExistenciaPedido *********************', result);
        if(result.error) throw result;
        if(result.payload.length <= 0) throw {error:true,  msg: 'no se encontro la cotizacion'};
        let resultado = result.payload[0];
        console.log('confirmacionExistenciaPedido ***************', resultado);
        // NUEVO Se le realiza un ajuste para que no valide la observación cartera y deje continuar
        // if ((resultado.observacion_cartera === '' || resultado.sw_aprobado_cartera === '4') && !resultado.pedido_cliente_id)
        if (!resultado.pedido_cliente_id)
            return {error: false, payload: true}
        else
            return {error: false, payload: false}


    }


    async consultarPedidoMultipleCliente(data:any){
        const tipoPedido = await this.pscsQry.tipoPedido(data);
        data.swTipoPedido = tipoPedido || '1';
        const result = await this.pscsQry.consultarPedidoMultipleCliente(data);
        return result;
    }

    async consultarProductoDetalleCotizacion(numeroCotizacion:string|number, cotizacion: any){
        const result = await this.pscsQry.consultarProductoDetalleCotizacion(numeroCotizacion, cotizacion);
        if(result.error) throw result;
        return result;
    }

    async logConsultarExistenciaNumero(numero:any, tipo:any, pendiente:any){
        const result = await this.pscsQry.logConsultarExistenciaNumero(numero, tipo, pendiente);
        if(result.error) throw result;
        return result;
    }



    async validarPedidoMultipleCliente(numeroPedido, trx = null){
        let result = await this.pscsQry.validarPedidoMultipleCliente(numeroPedido, trx);
        if(result.error) throw result;
        return result;
    }


    async verificarExistenciaCotAutomatica(data:any){
        if (data.control === false)
            return {error: false, payload: true};
        else {
            let result = await this.pscsQry.verificarExistenciaCotAutomatica(data);
            if(result.error) throw result;
            console.log('result', result);
            return {error: false, payload: (!(result.payload.length > 0))};
        }



    }




    async insercionDetalleCotizacion(cotizacion: any){
        const result = await this.pscsQry.insercionDetalleCotizacion(cotizacion);
        if(result.error) throw result;
        if(result.payload.rowCount != 1) throw {error:true,  msg: 'Error al registrar el producto'};;
        return result;
    }

    async insertarEncabezadoCotizacionCliente(cotizacion, trx = null) {
        if(cotizacion.control == true){
            const result = await this.pscsQry.insertarEncabezadoCotizacionCliente(cotizacion, trx);
            console.log('insertarEncabezadoCotizacionCliente ---- ***********************', result);
            return this.checkRawInsert(result, 'La cotización automatica no pudo ser creada', 'numero_cotizacion', 'Se inserto mas de una cotización automatica.', trx);
        } else
            return {error: false, payload: null};
    }


    async insertarDetalleCotizacionCliente(cotizacion, trx = null) {
        const result = await this.pscsQry.insertarDetalleCotizacionCliente(cotizacion, trx);
        console.log('insertarDetalleCotizacionCliente ---- ***********************', result);
        return this.checkRawInsert(result, 'No se inserto ningun producto en el detalle');
    }


    async checkRawInsert(result:any, cero:string, value = null, dos = null, trx = null){
        console.log('checkRawInsert', result);
        if(result.error) {
            if(trx){ if(!trx.isCompleted()) trx.rollback(); }
            throw result;
        }
        let rowCount = typeof result.payload == 'number' ? result.payload : result.payload.rowCount;
        let payload = typeof result.payload == 'number' ? result.payload : result.payload.rows;
        if(rowCount < 1)
            if(trx) { trx.rollback(); throw  {msg: cero} } else throw {msg: cero};
        if(dos)
            if(rowCount > 1)
                if(trx) { trx.rollback(); throw  {msg: dos} } else throw {msg: dos};
        return {error: false, payload: value ? payload[0][value] : payload};
    }

    async checkInsert(result:any, cero:string, value = null, dos = null, trx = null){
        if(result.error) throw result;
        if(result.payload < 1)
            if(trx) { trx.rollback(); throw  {msg: cero} } else throw {msg: cero};
        if(dos)
            if(result.payload > 1)
                if(trx) { trx.rollback(); throw  {msg: dos} } else throw {msg: dos};
        return {error: false, payload: value ? [] : []};
    }

    async guardarLog(obj: any, trx){
        const result = await this.pscsQry.guardarLog(obj, trx);
        return this.checkRawInsert(result, 'Error al insetar el log del pedido', null, 'Se presento un error ya que se inserto mas de un un log', trx);
    }

    async logTrazabilidadVentas(log, trx = null){
        let result = await this.pscsQry.logTrazabilidadVentas(log, trx);
        console.log('result logTrazabilidadVentas ', result);
        if(result.error) throw result;
        if(result.payload < 1) throw {error:true,  msg: 'No se realizo el registro del log'};
        return result;
    }




    async logActualizarSolicitudProducto(log){
        let result = await this.pscsQry.logActualizarSolicitudProducto(log);
        console.log('logActualizarSolicitudProducto *******************************', result);

        if(result.error) throw result;
        if(result.payload < 1) throw {error:true,  msg: 'No se realizo la actualizacion del log'};
        if(result.payload > 1) throw {error:true,  msg: 'Se realizo mas de una actualizacion del log'};
        return result;
    }

    async logAprobacionCotizacion(log, trx = null){
        let result = await this.pscsQry.logAprobacionCotizacion(log, trx);
        if(result.error) throw result;
        if(result.payload < 1) throw {error:true,  msg: 'No se realizo la actualizacion del log'};
        if(result.payload > 1) throw {error:true,  msg: 'Se realizo mas de una actualizacion del log'};
        return result;
    }


    async modificarDetalleCotizacion(data: any){
        const result = await this.pscsQry.modificarDetalleCotizacion(data);
        if(result.error) throw result;
        if(result.payload.rowCount < 1) throw {error:true,  msg: 'Error al modificar el producto'};
        if(result.payload.rowCount > 1) throw {error:true,  msg: 'Se presento un error ya que se actulizo mas de un producto'};
        return {error:false,  payload: true};
    }


    async updateDetallePedido(data: any, trx){
        const result = await this.pscsQry.modificarDetallePedido(data);
        return this.checkRawInsert(result, 'Error al modificar el producto', null, 'Se presento un error ya que se actulizo mas de un producto', trx);
    }

    async actualizarPedidoCarteraEstadoNoAsigando(pedido: any){
        const result = await this.pscsQry.actualizarPedidoCarteraEstadoNoAsigando(pedido);
        return this.checkRawInsert(result, 'Error al modificar el pedido cartera', null, 'Se presento un error ya que se actulizo mas de un producto');
    }



    async actualizarEstadoPedido(pedido: any, estadoPedido: string|number,trx){
        const result = await this.pscsQry.actualizarEstadoPedido(pedido, estadoPedido, trx);
        return this.checkRawInsert(result, 'Error al actulizar el estado del pedido', null, 'Se presento un error ya que se actulizo mas de un pedido', trx);
    }





    async updateObservacionCarteraCotizacion(cotizacion) {
        const result = await this.pscsQry.observacionCarteraCotizacion(cotizacion);
        if(result.error) throw result;
        if(result < 1) throw {msg: 'La observación cartera cotización ' + cotizacion.numeroCotizacion + ' no fue actulizada'};
        if(result > 1) throw {msg: 'Se actulizo mas de una observación'};
        return {error: false, payload: true};
    }





    async updateEstadoCotizacion(numeroCotizacion, estado) {
        const result = await this.pscsQry.modificarEstadoCotizacion(numeroCotizacion, estado);
        if(result.error) throw result;
        if(result < 1) throw {msg: 'La cotización ' + numeroCotizacion + ' no fue actulizada'};
        if(result > 1) throw {msg: 'Se actulizo mas de una cotización'};
        return {error: false, payload: true};
    }

    async actualizarNumeroUnidades(numeroPedido:string|number, numeroUnidades:number , trx: any) {
        const result:any = await this.pscsQry.actualizarNumeroUnidades(numeroPedido, numeroUnidades, trx);
        return this.checkRawInsert(result, 'Las cantidad del pedido ' + numeroPedido + ' no fue actulizado', null);
    }

    async actualizarEstado(numeroPedido:string|number, estado:string , trx: any = null) {
        const result:any = await this.pscsQry.actualizarEstado(numeroPedido, estado, trx);
        return this.checkRawInsert(result, 'El estado del pedido ' + numeroPedido + ' no fue actulizado', null, 'Se presento un error y se actualizo mas de un pedido');
    }

    async actualizarCabeceraCotizacion(cotizacion) {
        const result = await this.pscsQry.actualizarCabeceraCotizacion(cotizacion);
        console.log('actualizarCabeceraCotizacion', result);
        if(result.error) throw result;
        if(result < 1) throw {msg: 'La cotización ' + cotizacion.numeroCotizacion + ' no fue actulizada'};
        if(result > 1) throw {msg: 'Se actulizo mas de una cotización'};
        return {error: false, payload: true};
    }

    async actualizarResponsableAuditorBodegas(numeroPedido: string|number, usuarioId, estado, trx = null) {
        const result = await this.pscsQry.actualizarResponsableAuditorBodegas(numeroPedido, usuarioId, estado, trx);
        console.log('actualizarResponsableAuditorBodegas *************************************', result);
        if(result.error) throw result;
        if(result < 1) throw {msg: 'El responsable del pedido ' + numeroPedido + ' no fue actulizado'};
        if(result > 1) throw {msg: 'Se actulizo mas de un responsable del pedido'};
        return {error: false, payload: result};
    }


    async eliminacionProductoCotizacion(data: any) {
        const result = await this.pscsQry.eliminarProductoCotizacion(data);
        console.log('result ---- ***********************', result);
        if(result.error) throw result;
        if(result.payload.rowCount < 1) throw {msg: 'El producto ' + data.codigoProducto + ' no fue eliminado de la cotización'};
        if(result.payload.rowCount > 1) throw {msg: 'Se elimino mas de un producto de la cotización'};
        return {error: false, payload: true};
    }


    async eliminacionProductoPedido(numeroPedido: string|number, codigoProducto: string, trx = null){
        const result = await this.pscsQry.eliminarProductoPedido(numeroPedido, codigoProducto, trx);
        console.log('result ---- ***********************', result);
        return this.checkRawInsert(result, 'El producto ' + codigoProducto + ' no pudo ser eliminado'  , null, 'Se elimino mas de un producto.', trx);
    }


    async listarPedidosPendientesByProducto(data: any) {
        const result = await this.pscsQry.listarPedidosPendientesByProducto(data)
        if(result.error) throw result;
        if(result.payload.length <= 0) throw {error:true,  msg: 'No se encontraron pedidos pendientes, clientes'}
        return result;
    }


    //-------------------------------------------------------------------------------
    //ZONA DE METODOS
    //-------------------------------------------------------------------------------





    /**
        * +Descripcion: helper del listado de productos el cual
        * @param {empresaId} string : empresa en la cual se encuentra el usuario
        * @param {centroUtilidadId} string :centro de u en elcual se encuentra el usuario
        * @param {bodegaId} string : bodega en la cual se encuentra el usuario
        * @param {contratoClienteId} string : contrato del cliente, bajo ek cual se va a realizar la busqueda
        * @param {tipoProducto} string : id del tipo producto
        * @param {tipoPedido} string : 0=Individual 1=Multiple
        * @param {tipoBusqueda} string : 0=Descripcion, 2=Codigo, 1=Molecula
        * @param {tipoFiltro} string : 0=normal 1=avanzada
        * @param {terminoBusqueda} string : criterio de busqeda en caso de que el tipo tipoFiltro sea 1
        * @param {filtroAvanzado} {}any informacion busquda avanzada y adicional { laboratorioId: 'id laboratorio ya sea tipoFiltro 1 o 2', filtroProducto: 'Para saber si la busque es por =(0) o con ilike(1), tipo: 'pues no se sabe', codigo: 'cod en caso de que sea avamzada', descripcion: 'des en caso de que sea avanzada', molecula: 'mol en caso de que sea avanzada', concentracion: 'con en caso de que sea avanzada', convencion: true (en caos de que sea true valida los que tengan contrato) }
        * @param {numeroCotizacion} stringnumber : numero de cotizacion en caso de que tenga
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarProductosClientes(empresaId:string, centroUtilidadId:string, bodegaId:string, contratoClienteId:string, tipoProducto:string,tipoPedido: string,tipoBusqueda:string, tipoFiltro:string, terminoBusqueda:string, filtroAvanzado: any, pagina:string|number, bodegasPedidos ,numeroCotizacion?:string|number){
        let generadoEnOtraBodega: boolean = false;

        console.log('bodegasPedidos', bodegasPedidos);
        if(numeroCotizacion){
            const generadoCosmitet = await this.generadoEnCosmitet(numeroCotizacion);
            if(generadoCosmitet.error) throw generadoCosmitet;
            generadoEnOtraBodega = generadoCosmitet.payload;
        }



        if(tipoPedido == '0' || tipoPedido == '0' || (generadoEnOtraBodega)){
            let bod = {
                empresa_id: empresaId,
                centro_utilidad_id: centroUtilidadId,
                bodega_id: bodegaId,
                terminoBusqueda: bodegasPedidos.length > 0 ? bodegasPedidos[0].terminoBusqueda : '',
                orden: 1
            };
            bodegasPedidos = [];
            bodegasPedidos [0] = bod;

        }
        // Se separa por que desde otras partes del sistema se va a necesitar buscar producto si las validaciones de arriba
        let response = await this.listarProductosClientesbodega(empresaId, centroUtilidadId, bodegaId, contratoClienteId, tipoProducto, tipoPedido, tipoBusqueda, tipoFiltro, terminoBusqueda, filtroAvanzado, pagina, bodegasPedidos, true)
        return response;

    }

    /**
        * +Descripcion: ejecuta la consulta de busqueda de productos de acuerdo a bodegasPedidos;
        * @param {numeroCotizacion} stringnumber : numero de cotizacion en caso de que tenga
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarProductosClientesbodega(empresaId:string, centroUtilidadId:string, bodegaId:string, contratoClienteId:string, tipoProducto:string,tipoPedido: string,tipoBusqueda:string, tipoFiltro:string, terminoBusqueda:string, filtroAvanzado: any, pagina:string|number, bodegasPedidos:any, disponibleEnCero = false){
        let productos = [];
        let reponse = bodegasPedidos.map(async bodega => {
            console.log('bodegasPedido :::::::::::::::::::::::::::::::', bodega);
            //const response = await this.pscsQry.listarProductosClientes(empresaId, centroUtilidadId, bodegaId, contratoClienteId, tipoProducto, tipoPedido, tipoBusqueda, tipoFiltro, terminoBusqueda, filtroAvanzado, pagina, bodega);
            let termino =  bodega.terminoBusqueda || terminoBusqueda;
            return await this.pscsQry.listarProductosClientes(empresaId, centroUtilidadId, bodegaId, contratoClienteId, tipoProducto, tipoPedido, tipoBusqueda, tipoFiltro, termino, filtroAvanzado, pagina, bodega, disponibleEnCero);
        });

        //console.log('response **************************************************************************************************', reponse);

        return Promise.all(reponse).then(async proms => {
            await proms.forEach((resultado) => {
                if(!resultado.error)
                    productos = [...productos, ...resultado.payload];
            })
            productos.sort((a, b) => a.codigo_producto.localeCompare(b.codigo_producto));
            // productos.sort((a, b) => parseInt(b.cantidad_disponible) - parseInt(a.cantidad_disponible));
            return {error: false, payload: productos}
        }).catch(err => {
                throw 'error' in err ? err : {error:  true, payload: err};
        });
    }

    /**
        * +Descripcion: Hace todas las vadiciones para verificar si un pedido cumple y puede ser agregado a
        * @param {data} string : objeto con la informacion necesaria
        * @param {adicional} boolean : define si en json resultado se agrrga informacion adicional
        * @param {codigoProducto} string : el codigo del producto a verificar
        * @param {contratoClienteId} string : contrto del cliente
        * @param {cantidadSolicitada} string : cantidad solicitada
        * @param {iva} string : procentaje de iva del producto
        * @param {tipoIdTercero} string : tipo id tercero
        * @param {swUnidadMedida} string : Especifica si se valida la unidad medida 0=no 1=si
        * @param {tipoPedido} string : 0=individual 1=multiple
        * @param {tipoProductoId} string : id del tipo del producto
        * @param {terceroId} {}any i identificacion  del tercero
        * @param {empresa} string : empresa del producto
        * @param {centro} string : centro de utlidad del producto
        * @param {bodega} string : bodega del producto
        * @param {precioProducto} stringnumber : el precio del producto sin iva
        * @param {precioVentaIva} stringnumber : el precio del producto con iva (en caso de que tenga)
        * @returns {response {error: bool, payload: any[]}}
    */
    async validarViabilidadProducto(data:any, adicional = false){
        //datos codigoProducto, empresaId, contratoId usuario_id tipo_id_tercero tercero_id

        //let data:any = req.query;

        let bodegasPedidos = await this.pscsQry.listarBodegasPedidos({sw_modulo: '0'});
        let valUnidadMedidaProducto = await this.validarUnidadMedida(data.codigoProducto, data.cantidadSolicitada, data.swUnidadMedida);
        if(valUnidadMedidaProducto) throw {msg: valUnidadMedidaProducto};


        let filtroAvanzado:any = {
            filtroProducto: 1,
            tipo: 2,
            codigo: data.codigo,
            descripcion: data.descripcion,
            molecula: data.molecula,
            concentracion: data.concentracion,
            convencion: data.convencion
        };

        let bodega = {
            empresa_id: data.empresa,
            centro_utilidad_id: data.centro,
            bodega_id: data.bodega,
        };

        let producto = await this.pscsQry.listarProductosClientes(data.empresaId, data.centroUtilidadId, data.bodegaId, data.contratoClienteId, data.tipoProductoId, data.tipoPedido, '0', '2', data.codigoProducto, filtroAvanzado, '1', bodega);
        if(producto.error) throw producto;
        if(producto.payload.length != 1)
            throw {msg: 'El producto no fue encontrado'};
        producto = producto.payload[0];
        if(data.cantidadSolicitada > producto.cantidad_disponible)
            throw {msg: 'Ya no hay disponibilidad para este producto'};
        if(producto.tiene_precio_pactado && parseFloat(data.precioProducto) > parseFloat(producto.precio_producto))
            throw {msg: 'Supera el precio pactado'};

        let tercero = await this.tcrsCtl().tsHlp.tsQry.obtenerClientePorId(data.tipoIdTercero, data.terceroId);
        if(!tercero) throw {msg: 'tercero no encontrado'};
        if(tercero.tipo_bloqueo_id !== '1') throw {msg: 'El cliente seleccionado se encuentra bloqueado o inactivo'};

        // let infoProducto = await this.productosController.pHelper.consultarPrecioReguladoProducto(data.empresa, data.codigoProducto, data.contratoClienteId);
        // if(infoProducto.error) throw infoProducto;

        let valiidarCosto = true;
        if(bodegasPedidos.map((item) => item.empresa_id).includes(data.empresaId) && bodegasPedidos.map((item) => item.empresa_id).includes(data.empresa) && data.empresa != data.empresaId){
            valiidarCosto = false;
        }

        let valorTotalIva = (Number(data.precioVentaIva) * (Number(data.iva)) / 100);
        let precioVentaIva = Number(data.precioVentaIva) + valorTotalIva;
        // let validacion = this.__validarPrecioVenta(precioVentaIva, producto.sw_regulado, producto.precio_regulado, producto.costo_ultima_compra, valiidarCosto);
        let validacion = this.__validarPrecioVenta(precioVentaIva, producto.sw_regulado, producto.precio_regulado, producto.costo_ultima_compra, true);
        if(validacion.valido != true)
            throw {msg: validacion.msj || 'Error al validar el precio venta'};

        if(adicional)
            return {error: false, payload: true, producto};
        else
            return {error: false, payload: true};



    }

    /**
        * +Descripcion: Hace todas las vadiciones para verificar si un pedido cumple y puede ser agregado a
        * @param {precioVentaIva} string : el precio del producto con iva
        * @param {precioProducto} string : el precio del producto sin iva
        * @param {swRegulado} string : 0=no 1=si'
        * @param {precioRegulado} string : precio regulado en caso  de que tenga
        * @param {costoCompra} string : costo ultuma compra
        * @param {tipo} string : 0=precioVentaIva 1=precioProducto(sin iva)
        * @param {validarCosto} boolean : indica si aplica las validaciones
        * @return {response {error: bool, payload: any[]}}
    */
    __validarPrecioVenta(precioVenta:string|number , swRegulado: string, precioRegulado:string|number , costoCompra:string|number, validarCosto = true) {
        console.log('precioVenta', precioVenta);
        console.log('swRegulado', swRegulado);
        console.log('precioRegulado', precioRegulado);
        console.log('costoCompra', costoCompra);
        console.log('validarCosto', validarCosto);
        console.log("swRegulado === '1'", swRegulado === '1');
        console.log("precioVenta < costoCompra && validarCosto", precioVenta < costoCompra && validarCosto);
        console.log("costoCompra <= 0", costoCompra <= 0);
        console.log("precioVenta === 0", precioVenta === 0);

        //precioVentaIva precio_producto sw_regulado  precioRegulado precioPactado costoCompra1
        // var precioVenta;
        // if (tipo === 0) {
        //     precioVenta = Number(precioVentaIva);
        // } else {
        //     precioVenta = Number(precioProducto);
        // }

        var valido = true;
        // var contrato = resultado[0].contrato_cliente_id;
        precioRegulado = Number(precioRegulado);
        costoCompra = Number(costoCompra);
        var msj = "";
    //    console.log("resultado[0]", resultado[0]);
        /**
         * +Descripcion: Valida si el producto es regulado
         */
        if (swRegulado === '1') {
            if (precioVenta > precioRegulado) {
                valido = false;
                msj = 'El precio venta esta por encima del regulado';
            }
        }


        if (precioVenta < costoCompra && validarCosto) {

            valido = false;
            msj = "El precio de venta esta por debajo del costo";
        }

        if (costoCompra <= 0 || !costoCompra) {
            valido = false;
            msj = "El costo ultima compra debe ser mayor a cero (0)";
        }

        if (precioVenta === 0) {
            valido = false;
            msj = "El precio de venta debe ser mayor a cero (0)";
        }

        return {valido: valido, msj: msj}
    }

    /**
        * +Descripcion: realiza las validadicones e inserta la cotizacio
        * @param {cotizacion} any{} : obj de la cotizacion
        * @param {empresaId} string : empresa en la cual se encuentra el usuario
        * @param {centroUtilidadId} string :centro de u en elcual se encuentra el usuario
        * @param {bodegaId} string : bodega en la cual se encuentra el usuario
        * @param {cliente} any{} : obj del cliente
        * @param {observacion} string : observacion de la cotizacion
        * @param {sedeSeleccionada} any{} : obj de la sede seleccionada
        * @param {tipo} string : cotizacion 0=individual 1=multiple
        * @param {tipoProductoId} string : id del tipo producto
        * @param {usuarioId} string :centro de u en elcual se encuentra el usuario
        * @param {vendedorSelecionado} any{} : obj del vendedor
        * @return {response {error: bool, payload: any[]}}
    */
    async insertarCaberceraCotizacion(cotizacion: any, trx = null){
        let tercero = await this.tcrsCtl().tsHlp.tsQry.obtenerClientePorId(cotizacion.cliente.tipo_id_tercero, cotizacion.cliente.tercero_id);
        if(!tercero) throw {msg: 'tercero no encontrado'};
        if(tercero.tipo_bloqueo_id !== '1') throw {msg: 'El cliente seleccionado se encuentra bloqueado o inactivo'};


        let insercion = await this.pscsQry.insertarCaberceraCotizacion(cotizacion, trx);
        if(insercion.error || insercion.payload.length != 1)
            throw {msg: 'Se presento un error al crear la cotizacion'};
        insercion.payload = insercion.payload[0];
        return insercion;
    }

    async validarUnidadMedida(codigo , canitdada, swUnidadMedida){
        let valUnidadMedidaProducto = await this.psCtl().psHlp.validarUnidadMedidaProducto(codigo, canitdada);
        console.log('valUnidadMedidaProducto', valUnidadMedidaProducto);
        if(valUnidadMedidaProducto.error) return `Error al consultar la unidad de medida del producto ${codigo}`;
        //creo que se le debe de hacer un ajuste, ya qye en caso de que swUnidadMedida sea    no debe validar la unidad de medida
        if(valUnidadMedidaProducto.payload.length <= 0 || !(valUnidadMedidaProducto.payload[0].valido === '1' || swUnidadMedida === '1'))
            return `La cantidad del producto ${codigo} no corresponde a la unidad de medida`;
        else
            return '';

    }


    async insertarDetalleCotizacion(data: any){

        let totalProductos = await this.consultarTotalProductosCotizacion(data.numeroCotizacion);
        if(totalProductos.error) throw totalProductos;
        if (totalProductos.payload >= 60) throw {msg: "La cantidad de items no puede exceder las 60 unidades"};

        let validacion: any = await this.validarViabilidadProducto(data , true);
        if(validacion.error) throw validacion;
        if(!validacion.payload) throw validacion;
        data.costoUnitario = validacion.producto.costo_ultima_compra;
        console.log('validacio ***************************************************************************', validacion);

        let consultarEstadoCotizacion = await this.pscsQry.consultarEstadoCotizacion(data.numeroCotizacion);
        if(!(consultarEstadoCotizacion.estado === '1' || consultarEstadoCotizacion.estado === '4')) throw {msg: 'La cotizacion debe encontrarse activa o desaprobada por cartera.'};


        let productoDetalle = await this.consultarProductoDetalleCotizacion(data.numeroCotizacion, data);
        console.log('insercionDetalle', productoDetalle.payload.length, productoDetalle);
        if(productoDetalle.payload.length > 0) throw {msg: 'El producto ya aparece registrado en la cotizacion'};

        console.log("data para el precio_regulado >>>> ", data);
        data.precioVentaIva = await this.validarPrecioRegulado(data);
        console.log("veamos si funciono X >>> ", data.precioVentaIva);
        await this.insercionDetalleCotizacion(data);
        return {error: false, payload: true};

    }


    async validarPrecioRegulado(data: any)
    {
        let valor = data.precioVentaIva
        if ((data.empresaId == '03' && data.empresa == 'EC' ) || (data.empresaId == 'EC' && data.empresa == '03' ) ) {
            var precio_regulado = await this.pscsQry.validarPrecioRegulado(data);
            console.log("precio_regulado >>>>>>>>>>> ", precio_regulado);
            
            valor = (precio_regulado.length>0 && precio_regulado[0].precio_regulado < data.precioVentaIva )? precio_regulado[0].precio_regulado: data.precioVentaIva;
        }
        return valor;
    }



    /**
        * +Descripcion: etodo encargado de hacer las validaciones necesarias para  validar la disponibilidad
        * @param {data} string : objeto con la informacion necesaria
        * @param {codigoProducto} string : el codigo del producto a verificar
        * @param {contratoClienteId} string : contrto del cliente
        * @param {cantidadSolicitada} string : cantidad modificada
        * @param {cantidad} string : cantidad antes de modificarcion
        * @param {swUnidadMedida} string : Especifica si se valida la unidad medida 0=no 1=si
        * @param {tipoPedido} string : 0=individual 1=multiple
        * @param {tipoProductoId} string : id del tipo del producto
        * @param {empresa} string : empresa del producto
        * @param {centro} string : centro de utlidad del producto
        * @param {bodega} string : bodega del producto
        * @param {precioProducto} stringnumber : el precio modificado
        * @param {valor} boolean : especifica si cambio el precio
        * @returns {response {error: bool, payload: any[]}}
    */
     async validarDisponibilidad(data:any, adicional = false){
        console.log('data :::::::::::::::::', data);

        let filtroAvanzado:any = {filtroProducto: 1, tipo: 2, convencion: false};

        let bodega = { empresa_id: data.empresa, centro_utilidad_id: data.centro, bodega_id: data.bodega };

        let producto = await this.pscsQry.listarProductosClientes(data.empresaId, data.centroUtilidadId, data.bodegaId, data.contratoClienteId, data.tipoProductoId, data.tipoPedido, '0', '2', data.codigoProducto, filtroAvanzado, '1', bodega);
        if(producto.error) throw producto;
        if(producto.payload.length != 1)
            return ['El producto no fue encontrado'];
        producto = producto.payload[0];
        console.log('producto :::::::::::::::::', producto);
        let response = await this.validarDisponibilidadProducto(data, producto);
        if(adicional)
            return [response, producto];
        else
            return [response];

    }


    async validarDisponibilidadProducto(data:any, producto:any){
        //datos codigoProducto, empresaId, contratoId usuario_id tipo_id_tercero tercero_id

        //las dos lineas pretenden funcionar tanto en cotizaciones como en pedidos
        console.log('(data.cantidadSolicitada > (data.cantidad + producto.cantidad_disponible))', (data.cantidadSolicitada > (data.cantidad + producto.cantidad_disponible)));
        console.log('data.hasOwnProperty("cantidadPendiente")', data.hasOwnProperty('cantidadPendiente'));
        console.log('data.cantidadPendiente > 0', data.cantidadPendiente > 0);
        console.log("((data.hasOwnProperty('cantidadPendiente') && data.cantidadPendiente > 0 && (data.cantidadPendiente + data.cantidadSolicitada) > producto.cantidad_disponible) || (data.hasOwnProperty('cantidadPendiente') && data.cantidadPendienteDespachar == 0))", ((data.hasOwnProperty('cantidadPendiente') && data.cantidadPendiente > 0 && (data.cantidadPendiente + data.cantidadSolicitada) > producto.cantidad_disponible) || (data.hasOwnProperty('cantidadPendiente') && data.cantidadPendienteDespachar == 0)));
        console.log('data.cantidadSolicitada > producto.cantidad_disponible || producto.cantidad_disponible <= 0', data.cantidadSolicitada > producto.cantidad_disponible || producto.cantidad_disponible <= 0);
        //asi estaba en el dusoft viejo y me falta enviarle cantidadPendiente :p
        // if((data.cantidadSolicitada > (data.cantidad + producto.cantidad_disponible)) || producto.cantidad_disponible === 0 || producto.cantidad_disponible <= 0)
        if ((data.cantidadSolicitada > (data.cantidad + producto.cantidad_disponible)) &&
        ((data.hasOwnProperty('cantidadPendiente') && data.cantidadPendiente > 0 && (data.cantidadPendiente + data.cantidadSolicitada) > producto.cantidad_disponible) || (data.hasOwnProperty('cantidadPendiente') && data.cantidadPendiente == 0)) &&
        (data.cantidadSolicitada > producto.cantidad_disponible || producto.cantidad_disponible <= 0))
            return `Ya no hay disponibilidad para este producto (${data.codigoProducto})`;

        let valUnidadMedidaProducto = await this.validarUnidadMedida(data.codigoProducto, data.cantidadSolicitada, data.swUnidadMedida);
        if(valUnidadMedidaProducto)
            return valUnidadMedidaProducto;

        if(data.valor == true || data.valor == 'true'){
            if(producto.tiene_precio_pactado)
                return `No se puede modidicar el precio del producto ${data.codigoProducto} debido a que tiene precio pactado`;
        }
        return '';

    }

    /**
        * +Descripcion: etodo encargado de hacer las validaciones necesarias para  validar la disponibilidad
        * @param {data} string : objeto con la informacion necesaria
        * @param {codigoProducto} string : el codigo del producto a verificar
        * @param {contratoClienteId} string : contrto del cliente
        * @param {cantidadSolicitada} string : cantidad modificada
        * @param {cantidad} string : cantidad antes de modificarcion
        * @param {swUnidadMedida} string : Especifica si se valida la unidad medida 0=no 1=si
        * @param {tipoPedido} string : 0=individual 1=multiple
        * @param {tipoProductoId} string : id del tipo del producto
        * @param {empresa} string : empresa del producto
        * @param {centro} string : centro de utlidad del producto
        * @param {bodega} string : bodega del producto
        * @param {precioProducto} stringnumber : el precio modificado
        * @param {valor} boolean : especifica si cambio el precio
        * @returns {response {error: bool, payload: any[]}}
    */
     async  modificacionDetalleCotizacion(data:any){
        //datos codigoProducto, empresaId, contratoId usuario_id tipo_id_tercero tercero_id

        let validacion = await this.validarDisponibilidad(data, true);
        console.log('validacion :::::::::::::::::::::', validacion);
        if(validacion[0])
            throw { msg: validacion[0] };
        let consultarEstadoCotizacion = await this.pscsQry.consultarEstadoCotizacion(data.numeroCotizacion);

        let producto = validacion[1];
        if(!producto) throw {msg: 'Error al obtener el producto'};
        if(!(consultarEstadoCotizacion.estado === '1' || consultarEstadoCotizacion.estado === '4')) throw {msg: 'La cotizacion debe encontrarse activa o desaprobada por Cartera'};

        //CAMBIAR
        data.observacion_cartera = '';

        //Por el momento no se usa
        //let infoProducto = await this.productosController.pHelper.consultarPrecioReguladoProducto(data.empresa, data.codigoProducto, data.contratoClienteId);
        //if(infoProducto.error) throw infoProducto;

        let valorTotalIva = (Number(data.precioProducto) * (Number(data.iva)) / 100);
        let precioVentaIva = Number(data.precioProducto) + valorTotalIva;
        let validacionPrecio = this.__validarPrecioVenta(precioVentaIva, producto.sw_regulado, producto.precio_regulado, producto.costo_ultima_compra);
        if(validacionPrecio.valido != true)
            throw {msg: validacionPrecio.msj || 'Error al validar el precio venta'};

        data.precioVenta = producto.precio;

        await this.modificarDetalleCotizacion(data);
        let consultaLogs = await this.logConsultarExistenciaNumero(data.numeroCotizacion, 0, 0);
        if(consultaLogs.payload.length > 0){
            let log = this.__parametrosLogs(data.numeroCotizacion, data.items, data.usuarioId, data.observacion_cartera, data.total, 0, 0);
            await this.logActualizarSolicitudProducto(log);
        }


        return {error: false, payload: true};
    }




    /**
        * +Descripcion: Metodo el cual se encarga de ordenar los parametros para los logs de trazabilidad de ventas
        * @param {numero} string : el numero de pedido o de cotizacion
        * @param {productos} string : numero de productos
        * @param {usuario} string : id del usuario
        * @param {observacion} string : que identifique el log o observacion
        * @param {total} string : total valor productos
        * @param {tipo} string : determina si es una cotizacion un producto
        * @param {accion} string : Incia el tipo de log
        * @returns any{}
    */
    __parametrosLogs(numero, productos, usuario, observacion, total, tipo, accion) {


        var detalle = [];
        detalle.push("Detalle (  Cantidad de items: " + productos + " productos, Total: " + total + ")");
        let paramLogCliente: any = {
            detalle: {tipo: tipo, pendiente: accion, numero: numero, aprobacion: observacion}
        };

        if (accion === 1 || accion === 2) {
            paramLogCliente.detalle.solicitud = detalle.toString();
            paramLogCliente.detalle.fecha_aprobacion = 'now()';
            paramLogCliente.detalle.usuario_aprobacion = usuario;
        } else if (accion === 0) {
            paramLogCliente.detalle.solicitud = detalle.toString();
            paramLogCliente.detalle.fecha_solicitud = 'now()';
            paramLogCliente.detalle.fecha_aprobacion = null;
            paramLogCliente.detalle.usuario_id = usuario;
        } else if (accion === 0) {
            paramLogCliente.detalle.solicitud = null;
            paramLogCliente.detalle.fecha_solicitud = 'now()';
            paramLogCliente.detalle.fecha_aprobacion = null;
            paramLogCliente.detalle.usuario_id = usuario;
        }
        return paramLogCliente;
    }






    async validacionReguladoProductoCotizacion(data, trx = null){
        const result:any = await this.pscsQry.validacionReguladoProductoCotizacion(data, trx);
        console.log('result *************', result);
        let resp = [];
        result.forEach( item => {
            item.pedidoMultiple = data.pedidoMultiple;
            resp = [...resp, ...this.validacionesRegulados(item, true)];
        })
        let texto = resp.join(', ');
        if(texto) throw {msg: texto};
        return {error: false, payload: texto};
    }

    async ValidacionValorUnitarioProductoCotizacion(numeroCotizacion, trx = null){
        const result = await this.pscsQry.ValidacionValorUnitarioProductoCotizacion(numeroCotizacion, trx);
        if(result.length > 0) throw {msg: `Los siguientes codigos tiene valor unitario o costos en 0: ${result.map(item => item.codigo_producto).join(', ')}`};
        return {error: false, data: ''};
    }



    validacionesRegulados(item, esCotizacion = false){
        let resp = [];
        let bis = `el producto ${item.codigo_producto}` + (esCotizacion ? ` en el ${item.empresa_id != item.empresa_origen_producto ? 'Destino' : 'Origen'},` : `(Ped: ${item.numero_pedido})`);
        let texto = '';
        let valor_unitario = parseFloat(item.valor_unitario);
        let precio_regulado = parseFloat(item.precio_regulado);
        if(item.sw_regulado == '1' && precio_regulado <= 1)
            texto = `${bis} esta marcado como regulado pero no tiene precio regulado`;
        else if(item.sw_regulado == '0' && precio_regulado > 0)
            texto = `${bis} no sta marcado como regulado pero tiene precio regulado`;
        else if(precio_regulado > 0 && valor_unitario > precio_regulado && item.pedidoMultiple !== true) // item.pedidoMultiple indica si se esta creando el pedido automatico en la contraria para que no valide , ya que en coaso de que supere el regulado , tomara el regulado.
            texto = `${bis} supera el precio regulado`;

        if(texto)
            resp.push(texto);
        return resp;
    }



    /**
        * +Descripcion: Eliminar Producto Cotizacion
        * @param {data} string : objeto con la informacion necesaria
        * @param {numeroCotizacion} string : numero de cotizacion de la cual se va a eliminar el producto
        * @param {contratoClienteId} string : contrto del cliente
        * @param {empresa} string : empresa del producto
        * @param {centro} string : centro de utlidad del producto
        * @param {bodega} string : bodega del producto
        * @returns {response {error: bool, payload: any[]}}
    */
     async  eliminarProductoCotizacion(data:any){
        let totalProductos = await this.consultarTotalProductosCotizacion(data.numeroCotizacion);
        if (totalProductos.payload == 1) throw {msg: "La cotización no puede quedar sin productos"};

        let consultarEstadoCotizacion = await this.pscsQry.consultarEstadoCotizacion(data.numeroCotizacion);
        if(!(consultarEstadoCotizacion.estado === '1' || consultarEstadoCotizacion.estado === '4')) throw {msg: 'La Cotizacion debe encontrarse activa o desaprobada por cartera'};

        let result = await this.eliminacionProductoCotizacion(data);
        return result;
    }


    //Pues que hayan varios metodos que utlicen este bloque de codigo por lo cual se separa para su reutilizacion
    async validarDetalleCotizacion(data:any, validar = true, adicionarCantidadSolicitada = true){
        let noDisponiblles: any[] = [];
        let noEncontrados: any[] = [];
        let productos: any = [];
        let obj:any = await this.validarProductosCotizacion(data , validar);
        console.log('validarProductosCotizacion *************************', obj);
        let detalle = obj.detalle;
        if(validar){
            productos = obj.productos;
            detalle.forEach(item => {
                let prod = productos.find(itm => item.codigo_producto == itm.codigo_producto && item.empresa_origen_producto == itm.empresa_id  && item.centro_utilidad_origen_producto == itm.centro_utilidad  && item.bodega_origen_producto == itm.bodega)
                if(prod){
                    //Se hace esta validacion ya que cuando una corizacion esta inactiva para activarla se debe saber si hay disponibilidad para activarla
                    //pero en los siguientes casos se le tiene que sumar la cantidad solicitada por que al estar activo ya se resto de la disponibilidad
                    if((data.estadoActual == '0' ? prod.cantidad_disponible : (item.cantidad_solicitada + prod.cantidad_disponible)) < item.cantidad_solicitada) noDisponiblles.push(item);
                } else noEncontrados.push(item);
            });

            if(noEncontrados.length > 0)
                throw {msg: 'No puedieron se identificados los siguiente productos: ' + noEncontrados.map(itm => `${itm.codigo_producto}`).join(', ')};
        }

        return {detalle, productos, noDisponiblles};
    }

    async validarDisponibilidadCotizacion(data:any){
        let noDisponiblles: any[] = [];
        let noEncontrados: any[] = [];
        let productos: any = [];
        let productosValidacion: any = [];
        //Obtiene
        let obj:any = await this.validarProductosCotizacion(data);
        console.log('validarProductosCotizacion *************************', obj);
        let detalle = obj.detalle;
        productos = obj.productos;
        detalle.forEach(async item => {
            let prod = productos.find(async itm => item.codigo_producto == itm.codigo_producto && item.empresa_origen_producto == itm.empresa_id  && item.centro_utilidad_origen_producto == itm.centro_utilidad  && item.bodega_origen_producto == itm.bodega)
            if(prod){
                //se mete dentro del objeto para despues hacerle un map, ya que dentro del foreach no se puede
                productosValidacion.push({producto: prod,obj: { cantidadSolicitada: item.cantidad_solicitada, cantidad: item.cantidad_solicitada, codigoProducto: item.codigo_producto,swUnidadMedida: data.swUnidadMedida}})

                // let disponibilidad = await this.validarDisponibilidadProducto(obj, prod);
                // console.log('validarDisponibilidadProducto *********************************', 'dispo: ' + disponibilidad, obj);
                // if(disponibilidad)
                //     throw {msg: `el producto ${obj.codigoProducto}: ` + disponibilidad};
            } else noEncontrados.push(item);
        });
        if(noEncontrados.length > 0)
            throw {msg: 'No puedieron se identificados los siguiente productos: ' + noEncontrados.map(itm => `${itm.codigo_producto}`).join(', ')};

        let reponse = productosValidacion.map(async item => {
            return await this.validarDisponibilidadProducto(item.obj, item.producto);
        });

        return Promise.all(reponse).then(async proms => {
            await proms.forEach((disponibilidad) => {
                if(disponibilidad)
                    throw {error:true, msg: disponibilidad};
            })
            return {error: false, payload: true}
        }).catch(err => {
            throw 'error' in err ? err : {error:  true, payload: err};
        });
    }



    async validarProductosCotizacion(data:any, producto = true){
        let productos: any = [];
        let detalle = await this.pscsQry.consultarDetalleCotizacion(data.numeroCotizacion, data.bodegaId);
        if(detalle.length < 1) throw {msg: "La cotización no tiene productos"};
        let bods = [];
        detalle.forEach(item => {
            let idx = bods.findIndex(row => row.empresa == item.empresa_origen_producto && row.centro == item.centro_utilidad_origen_producto && row.bodega == item.bodega_origen_producto)
            if(idx >= 0)
                bods[idx].productos.push(item.codigo_producto);
            else
                bods.push({empresa_id: item.empresa_origen_producto, centro_utilidad_id: item.centro_utilidad_origen_producto, bodega_id: item.bodega_origen_producto, productos: [item.codigo_producto]})
        });
        bods.forEach(item =>  {
            item.terminoBusqueda  = "AND (a.codigo_producto = '" +  item.productos.join("' OR a.codigo_producto = '") + "')"
        })
        console.log('bods ***************************************', bods);
        if(producto){
            if(this.Global.isEmpty(data.contratoClienteId)){
                let tercero = await this.tcrsCtl().tsHlp.tsQry.obtenerClientePorId(data.tipoIdTercero, data.terceroId, data.empresaId);
                if(!tercero) throw {msg: 'tercero no encontrado'};
                data.contratoClienteId = tercero.contrato_cliente_id;
            }
            let filtroAvanzado:any = { };
            productos = await this.listarProductosClientesbodega(data.empresaId, data.centroUtilidadId, data.bodegaId, data.contratoClienteId, data.tipoProducto, data.tipoPedido, '5' , '', '', filtroAvanzado, 1, bods);
            productos = productos.payload;
        }
        return {detalle, productos};
    }


    /**
        * +Descripcion: Eliminar Producto Cotizacion
        * @param {data} string : objeto con la informacion necesaria
        * @param {numeroCotizacion} string : numero de cotizacion de la cual se va a eliminar el producto
        * @param {contratoClienteId} string : contrto del cliente
        * @param {empresa} string : empresa del producto
        * @param {centro} string : centro de utlidad del producto
        * @param {bodega} string : bodega del producto
        * @returns {response {error: bool, payload: any[]}}
    */
     async modificarEstadoCotizacion(data:any){
        let cumple = data.estado == 1 || data.estado == 3;
        let obj:any = await this.validarDetalleCotizacion(data, cumple);
        console.log('obj', obj);
        let noDisponiblles: any[] = obj.noDisponiblles;
        let detalle: any = obj.detalle;
        if(cumple){
            //noDisponiblles.push(detalle[0]);
            if(noDisponiblles.length > 0){
                if(noDisponiblles.length < detalle.length){
                    noDisponiblles.forEach(async itm => {
                        console.log('epaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',{numeroCotizacion: data.numeroCotizacion, codigoProducto: itm.codigo_producto, empresa: itm.empresa_origen_producto, centro: itm.centro_utilidad_origen_producto, bodega: itm.bodega_origen_producto});
                        await  this.eliminacionProductoCotizacion({numeroCotizacion: data.numeroCotizacion, codigoProducto: itm.codigo_producto, empresa: itm.empresa_origen_producto, centro: itm.centro_utilidad_origen_producto, bodega: itm.bodega_origen_producto});
                    })
                } else throw {msg: 'No hay disponibilidad para los productos de la cotizacion seleccionada'};
            }
        }

        if(data.estado == 1){
            let pedidos = await this.pscsQry.verificacionExistenciaPedido(data.numeroCotizacion);
            if(pedidos.length) throw {msg: 'La cotizacion ya tiene peididos.'};
        }

        const result = await this.pscsQry.modificarEstadoCotizacion(data.numeroCotizacion, data.estado);
        let text = noDisponiblles.length ? ' ademas se le eliminaron los sgts productos por falta de dispobibilidad : ' + noDisponiblles.map(itm => itm.codigo_producto).join(', ') : '';
        if(result.error) throw {...result, msg: 'Se ha presentado un error al actulizar la cotizacion' + text};
        if(result.payload.rowCount < 1) throw {error:true,  msg: 'Error al modificar el producto' + text};
        if(result.payload.rowCount > 1) throw {error:true,  msg: 'Se presento un error ya que se actulizo mas de un producto'  + text};



        return {error: false, payload: 'Se actulizo correctamente el estado la de la cotizacion' + text};
    }

    /**
        * +Descripcion: Eliminar Producto Cotizacion
        * @param {data} string : objeto con la informacion necesaria
        * @param {numeroCotizacion} string : numero de cotizacion de la cual se va a eliminar el producto
        * @param {contratoClienteId} string : contrto del cliente
        * @param {empresa} string : empresa del producto
        * @param {centro} string : centro de utlidad del producto
        * @param {bodega} string : bodega del producto
        * @returns {response {error: bool, payload: any[]}}
    */
    async solicitarAutorizacion(data:any){
        let detalle = await this.pscsQry.consultarDetalleCotizacion(data.numeroCotizacion, data.bodegaId);
        if(detalle.length < 1) throw {msg: "La cotización no tiene productos"};
        let totalValorProductos = detalle.reduce((accumulator, row) =>  accumulator + parseFloat(row.total), 0);
        let log = this.__parametrosLogs(data.numeroCotizacion, detalle.length, data.usuarioId, "Se solicita aprobacion", totalValorProductos, 0, 0);

        await this.updateEstadoCotizacion(data.numeroCotizacion, data.estado);
        await this.logTrazabilidadVentas(log);

        return {error: false, payload: true};

    }

    /**
        * +Descripcion: Generar las observaciones ingresadas por el area de cartera
        * @param {data} string : objeto con la informacion necesaria
        * @param {numeroCotizacion} string : numero de cotizacion
        * @param {aprobadoCartera} string : estado aprobado cartera
        * @param {terceroId} string : tercero id de la cotización
        * @param {tipoIdTercero} string : tipo tercero id de la cotización
        * @param {observacionCartera} string : observación realizada por cartera
        * @param {empresaId} string : empresa en la cual se encuentra el usuario
        * @returns {response {error: bool, payload: any[]}}
    */
     async observacionCarteraCotizacion(cotizacion:any){
        let paramLogExistencia = { numero: cotizacion.numeroCotizacion, tipo: '0', pendiente: 1};

        const ValidacionValorRegulado = await this.validacionReguladoProductoCotizacion(cotizacion);
        /*Se invoca la funcion encargada de traer los parametros para actualizar el estado de la corizacion a aprobado o denegado por cartera*/

        console.log('ValidacionValorRegulado', ValidacionValorRegulado);

        let tercero = await this.tcrsCtl().tsHlp.tsQry.obtenerClientePorId(cotizacion.tipoIdTercero, cotizacion.terceroId);
        if(!tercero) throw {msg: 'tercero no encontrado'}
        if(tercero.tipo_bloqueo_id !== '1') throw {msg: 'El cliente seleccionado se encuentra bloqueado o inactivo'};

        this.updateObservacionCarteraCotizacion(cotizacion);


        let consultaLogs = await this.logConsultarExistenciaNumero(cotizacion.numeroCotizacion, 0, 1);
        console.log('consultaLogs' , consultaLogs);
        if(consultaLogs.payload.length > 0){
            let log = this.__parametrosLogs(cotizacion.numeroCotizacion, cotizacion.productos, cotizacion.usuarioId, cotizacion.observacionCartera, cotizacion.total, 0, cotizacion.aprobadoCartera === 1 ? 1 : 2);
            await this.logAprobacionCotizacion(log);
        }

        console.log('Salgo');



        /*
        var obj = {
            "tipo_id_tercero": cotizacion.cliente.tipo_id_tercero,
            "tercero_id": cotizacion.cliente.id
        };


        obtenterClientePorId
        if (tercero[0].tipo_bloqueo_id !== '1') {
            throw {msj: "El cliente seleccionado se encuentra bloqueado o inactivo", status: 403};
        } else {

        }

        if (resultado.rowCount === 0) {
            throw 'Error actualizando la observacion de cartera';
        } else {
            return G.Q.ninvoke(that.m_pedidos_clientes_log, 'logConsultarExistenciaNumero', paramLogExistencia);
        }

        return G.Q.ninvoke(that.m_pedidos_clientes_log, 'logAprobacionCotizacion', paramLogCliente);
        */



        return {error: false, payload: true};
    }


    /**
        * +Descripcion:  Generar Pedido Individual
        * @param {data} string : objeto con la informacion necesaria
        * @param {empresaId} string : empresa id actual del usuasrio
        * @param {numeroCotizacion} string : numero de cotizacion de la cual se va a eliminar el producto
        * @param {usuarioId} string :
        * @returns {response {error: bool, payload: any[]}}
    */
     async generarPedido(data:any, transaccion = null){
        let trx = transaccion ? transaccion : await this.pscsQry.knex.transaction();
        glob.trx = trx;
        await this.validacionReguladoProductoCotizacion(data, trx);
        await this.ValidacionValorUnitarioProductoCotizacion(data.numeroCotizacion, trx);
        await this.consultarExistenciaPedidoCotizacion(data.numeroCotizacion,true, trx);
        let consultaEstado  = await this.pscsQry.consultarEstadoCotizacion(data.numeroCotizacion, trx);
        data.total = consultaEstado.total;
        console.log('consultarEstadoCotizacion *******************************', consultaEstado);
        //if(!(consultaEstado.payload.estado === '3')) throw {msg: 'La cotizacion no se encuentra aprobada por cartera'};
        if(!(consultaEstado.estado_multiple_pedido === '0') && data.esPedidoMultiple != true) throw {msg: 'El pedido debe ser individual'};
        let pedido = await this.__generarPedidoCliente(data, trx);
        //let pedido = {error: false, payload: {numeroPedido: 278735, estado: 0}}
        console.log('data **********************+++++',pedido,  data);

        if(!transaccion) await trx.commit();
        return {error: false, payload: pedido.numeroPedido};
    }

    /**
        * +Descripcion: funcion que guarda el pedido de productos bloqueados
        * @param {empresaId} string : empresa actual
        * @param {numeroPedido} string : numero de pedido con el cual se van a hace las validaciones
        * @param {tipo} string : tipo de pedido autorización 0 = cliente, 1 = farmacia
        * @returns {response {error: bool, payload: any[]}}
    */
    async __guardarAutorizacion(empresaId, numeroPedido, tipo, trx = null){
        let detalle = await this.pscsQry.consultarDetallePedidoClientes(numeroPedido, empresaId, null,trx);
        let bloqueados = [];
        console.log('detalle ::::::::::::::::::::::::::::::', detalle);
        detalle.forEach(producto => {
            if(producto.bloqueado === '0')
                bloqueados.push(producto);
        })
        if(bloqueados.length){
            console.log('numeroPedido ::::::::::::::::::::::::::::::', numeroPedido);
            await this.pscsQry.actualizarEstadoActualPedido(numeroPedido, '10', trx);
            let autorizaciones = await this.pscsQry.__obtenerEstadoAutorizacionProducto(empresaId, numeroPedido, detalle.map(item => item.codigo_producto), tipo, trx);
            autorizaciones.forEach(producto => {
                let idx = bloqueados.findIndex(item => item.codigo_producto == producto.codigo_producto);
                bloqueados.splice(idx, 1);
            })
            if(bloqueados.length){
                let inserts = await this.pscsQry.__insertarAutorizacionesProductosPedido(empresaId, numeroPedido, tipo, bloqueados, trx);
                if(inserts != bloqueados.length){
                    trx.rollback();
                    throw {msg: 'Error al insertar las autorizaciones'}
                }
            }
        }
    }

    /**
        * +Descripcion: encargado de generar un pedido cliente con base en una cotizacion
        * @param {data} string :
        * @param {numeroCotizacion} string :
        * @param {empresaId} string : empresa en la cual se va a crear el producto
        * @param {centroUtilidadId} string : centro u en el cual se va a crear el producto
        * @param {bodegaId} string : total valor productos
        * @param {total} string : determina si es una cotizacion un producto
        * @returns any{}
    */
    async __generarPedidoCliente(data:any, trxn = null){
        console.log('__generarPedidoCliente *********************', data);
        let trx = trxn ? trxn : await this.pscsQry.knex.transaction();
        glob.trx = trx;
        let pedido:any = await this.generarPedidoCliente(data, trx)
        await this.pscsQry.__CambioEstadoCotizacionCreacionProducto(data, trx);
        await this.asignarResponsablesPedidos(pedido.numeroPedido, pedido.estado, null, data.usuarioId, trx);
        await this.pscsQry.terminarEstadoPedido(pedido.numeroPedido, [pedido.estado], '1', trx);
        await this.__guardarAutorizacion(data.empresaId ,pedido.numeroPedido, '0', trx);

        if(!trxn) await trx.commit();
        return {numeroPedido: pedido.numeroPedido, estado: 0};
    }


    /**
        * +Descripcion: encargado de generar un pedido cliente con base en una cotizacion
        * @param {data} string :
        * @param {numeroCotizacion} string :
        * @param {empresaId} string : empresa en la cual se va a crear el producto
        * @param {centroUtilidadId} string : centro u en el cual se va a crear el producto
        * @param {bodegaId} string : total valor productos
        * @param {total} string : determina si es una cotizacion un producto
        * @returns any{}
    */
     async generarPedidoCliente(data:any, trxn = null){
        let trx = trxn ? trxn : await this.pscsQry.knex.transaction();
        glob.trx = trx;
        data.numeroPedido = await this.pscsQry.__insertarEncabezadoPedidoCliente(data, trx);
        console.log('cabecera *****************', data.numeroPedido);
        await this.pscsQry.__generarDetallePedidoCliente(data, trx);
        if(!trxn) await trx.commit();
        return {numeroPedido: data.numeroPedido, estado: 0};
    }


    async asignarResponsablesPedidos(numeroPedido, estadoPedido, responsable, usuarioId, trx = null) {

        console.log('En funcion "asignar_responsables_pedidos"');
        //consulta si eñ estado ya se encuentra registrado para ese pedido
        let responsableEstadoPedido =  await this.pscsQry.consultarResponsableEstadoPedido(numeroPedido, estadoPedido, trx);
        console.log('responsableEstadoPedido ********************************', responsableEstadoPedido);
        if (responsableEstadoPedido.length > 0) {
            await this.pscsQry.actualizarResponsablesPedidos(numeroPedido, estadoPedido, responsable, usuarioId, trx);
        } else {
            await  this.pscsQry.insertarResponsablesPedidos(numeroPedido, estadoPedido, responsable, usuarioId, trx);
        }
        await this.pscsQry.actualizarEstadoActualPedido(numeroPedido, estadoPedido, trx);
        /*
        query_1.then(function (responsable_estado_pedido) {
            console.log('despues de ejecutar el query_1, proximo if evalua: ', responsable_estado_pedido.length);
            console.log(`pedido: ${numero_pedido}, estado_predido: ${estado_pedido}, responsable: ${responsable}, usuario: ${usuario}`);

            if (responsable_estado_pedido.length > 0) {
                //Actualizar
                console.log(`antes de "that.actualizar_responsables_pedidos"`);
                that.actualizar_responsables_pedidos(numero_pedido, estado_pedido, responsable, usuario, function (_err, _rows) {
                    //Actualizar estado actual del pedido
                    console.log(`Antes de "that.actualizar_estado_actual_pedido con: numero_pedido: ${numero_pedido}, estado_pedido: ${estado_pedido}`);

                    that.actualizar_estado_actual_pedido(numero_pedido, estado_pedido, function () {

                        console.log(`despues de "that.actualizar_estado_actual_pedido con: rows: ${_rows}, responsable_estado_pedido: ${responsable_estado_pedido}, err: ${_err}`);

                        callback(_err, _rows, responsable_estado_pedido);
                        return;
                    });
                });
            } else {
                // Asignar
                console.log(`Antes de "that.insertar_responsables_pedidos" con: numero_pedido: ${numero_pedido}, estado_pedido: ${estado_pedido}, responsable: ${responsable}, usuario: ${usuario}`);
                that.insertar_responsables_pedidos(numero_pedido, estado_pedido, responsable, usuario, function (_err, _rows) {
                    //Actualizar estado actual del pedido
                    console.log(`Antes de "that.actualizar_estado_actual_pedido con: numero_pedido: ${numero_pedido}, estado_pedido: ${estado_pedido}`);

                    that.actualizar_estado_actual_pedido(numero_pedido, estado_pedido, function () {

                        console.log(`despues de "that.actualizar_estado_actual_pedido con: rows: ${_rows}, responsable_estado_pedido: ${responsable_estado_pedido}, err: ${_err}`);

                        callback(_err, _rows, responsable_estado_pedido);
                        return;
                    });
                });
            }

        }).catch(function (err) {
            console.log("err [asignar_responsables_pedidos]: ", err);
            callback(err);
        });
        */
    };

    async insertarResponsablesPedidos(numeroPedido, estadoPedido, responsable, usuarioId, trx = null){
        if (estadoPedido == '9' || estadoPedido == '3'){
            return {error: false, numeroPedido}
        } else {
            console.log('este es el estado', estadoPedido);
            await  this.pscsQry.insertarResponsablesPedidos(numeroPedido, estadoPedido, responsable, usuarioId, trx);
            console.log('este es el estado', estadoPedido);
            if(!(estadoPedido == '4' || estadoPedido == '5' || estadoPedido == '3' || estadoPedido == '9')){
                let validacionMiltiple = await this.validarPedidoMultipleCliente(numeroPedido, trx);
                console.log('validacionMiltiple ******************', validacionMiltiple);
                if (validacionMiltiple.payload.length > 0){
                    console.log("Soy pedido final FARMACIA *************************************");
                    await this.actualizarResponsablePedidoFinal(numeroPedido, usuarioId, trx);
                }
                // else{
                //     console.log("true FARMACIA *************************************");
                //     await this.actualizarResponsableAuditorBodegas(numeroPedido, usuarioId, '0', trx);
                // }
            }
            return {error: false, numeroPedido}
        }


        /*
        var _resultado;
    if (estado_pedido == '9' || estado_pedido == '3'){
        callback(false, numero_pedido);
    } else {
        var resp = (responsable === '0') ? `(SELECT operario_id FROM operarios_bodega WHERE usuario_id = '${usuario}' LIMIT 1)` : `${responsable}`;
        var query = ` INSERT INTO
                        ventas_ordenes_pedidos_estado (estado, fecha, responsable_id, pedido_cliente_id, usuario_id)
                    VALUES
                        ('${estado_pedido}', 'now()', ${resp}, '${numero_pedido}', '${usuario}')
                    RETURNING
                    venta_orden_pedido_estado_id`;

        console.log('Sql en insertar_responsables_pedidos: ', G.format.sql(query));
        const sql = G.knex.raw(query);
        sql.then(function (resultado) {
            _resultado = resultado.rows;
            if(estado_pedido == '4' || estado_pedido == '5' || estado_pedido == '3' || estado_pedido == '9'){
                console.log("=============", estado_pedido, typeof estado_pedido);
                return;
            } else {
                return G.Q.nfcall(consultar_pedido_multiple_cliente, numero_pedido);
            }
        })
        .then(confirm =>{
            if(estado_pedido == '4' || estado_pedido == '5' || estado_pedido == '3' || estado_pedido == '9'){
                return;
            }
            console.log("return consultar_pedido_multiple_cliente: ", confirm);
            if (confirm.length > 0){
                console.log("Soy pedido final FARMACIA");
                return G.Q.nfcall(actualizar_responsable_pedido_final, numero_pedido, usuario);
            }else{
                console.log("true FARMACIA");
                return G.Q.nfcall(actualizar_responsable_auditor_bodegas, numero_pedido, usuario, '0');
            }
        })
        */
    }


    async actualizarResponsablePedidoFinal(numeroPedido, usuarioId, trx = null){
        // var subsql = G.knex.raw(`(SELECT operario_id FROM operarios_bodega WHERE usuario_id = ${usuarioId} LIMIT 1)`);
        // var sql = G.knex('ventas_ordenes_pedidos_estado').
        // returning("pedido_cliente_id").
        // where("pedido_cliente_id", numeroPedido).
        // update("responsable_id", subsql);
        let responsable = await this.actualizarResponsableAuditorBodegas(numeroPedido, usuarioId, '0', trx);
        return responsable;

    }

    async generarPedidoMultiple(data:any){
        await this.validacionReguladoProductoCotizacion(data);
        await this.ValidacionValorUnitarioProductoCotizacion(data.numeroCotizacion);
        let insercion = await this.__insertarCabeceraDetalleBodegasMultiple(data);
        return insercion;
    }

    async modificarDetallePedido(pedido: any){
        let producto = pedido.producto;
        let cliente = pedido.cliente;
        let estadoPedido;
        let log = this.__parametrosLogs(pedido.numeroPedido, pedido.items, pedido.usuarioId, "Se solicita aprobacion Pedido", pedido.total, 1, 0);

        let estado = await this.consultarEstadoPedidoEstado(pedido.numeroPedido);
        pedido.estadoPedido = estado.estado_pedido;
        if(!((estado.estado === '1' && (estado.estado_pedido === '0' || estado.estado_pedido === '8' || estado.estado_pedido === '9')) || (estado.estado === '3' && estado.estado_pedido === '5')))
            throw {error: true, msg: 'El pedido debe estar activo o para autorizar nuevamente por cartera'}

        let valUnidadMedidaProducto = await this.validarUnidadMedida(producto.codigo_producto, producto.cantidad_solicitada, cliente.sw_unidad_medida);
        if(valUnidadMedidaProducto)
            return valUnidadMedidaProducto;

        //No se usa
        //let valorPedido = await this.consultarTotalValorPedidoCliente(pedido.numeroPedido);
        let autoriacionCliente = await this.consultarEstadoAutorizacionCliente(cliente.tipo_id_tercero, cliente.tercero_id);
        if(autoriacionCliente.length && autoriacionCliente[0]?.sw_facturacion_agrupada === '1' && autoriacionCliente[0]?.sw_autorizacion === '0'){
            estadoPedido = 1;
        } else {
            if(parseInt(producto.cantidad_solicitada) > parseInt(producto.cantidad))
                estadoPedido = 4;
            else
                estadoPedido = 1;
        }

        const trx = await this.pscsQry.knex.transaction();
        glob.trx = trx;
        await this.updateDetallePedido(pedido, trx);
        pedido.aprobadoCartera = '0';
        pedido.observacionCartera = '';
        await this.actualizarEstadoPedido(pedido, estadoPedido, trx);
        await trx.commit();

        let consultaLogs = await this.logConsultarExistenciaNumero(pedido.numeroPedido, 1, 0);
        console.log('consultaLogs' , consultaLogs);
        if (consultaLogs.payload.length === 0)
            await this.logTrazabilidadVentas(log);
        else
            await this.logActualizarSolicitudProducto(log);

        return {error: false, payload: true};
    }


    /**
        * +Descripcion: Generar las observaciones ingresadas por el area de cartera en un pedidi
        * @param {data} string : objeto con la informacion necesaria
        * @param {numeroPedido} string : numero de pedido
        * @param {aprobado} string : estado aprobado cartera
        * @param {observacionCartera} string : observación realizada por cartera
        * @param {empresaId} string : empresa en la cual se encuentra el usuario
        * @returns {response {error: bool, payload: any[]}}
    */
     async observacionCarteraPedido(pedido:any){
        let estadoAprobacion = pedido.aprobado === 4 ? 2 : 1;
        pedido.estadoDesaprobado = pedido.aprobado;
        let log = this.__parametrosLogs(pedido.numeroPedido, pedido.items, pedido.usuarioId, pedido.observacionCartera, pedido.total, 1, estadoAprobacion);
        await this.actualizarPedidoCarteraEstadoNoAsigando(pedido);
        let consultaLogs = await this.logConsultarExistenciaNumero(pedido.numeroPedido, 1, 0);
        console.log('consultaLogs' , consultaLogs);
        if (consultaLogs.payload.length > 0)
            await this.logAprobacionCotizacion(log);
        console.log('log ********+' , log);
        return {error: false, payload: true};
    }

    /**
        * +Descripcion: Eliminar Producto Pedido
        * @param {data} string : objeto con la informacion necesaria
        * @param {numeroPedido} string : numero de pedido
        * @param {aprobado} string : estado aprobado cartera
        * @param {observacionCartera} string : observación realizada por cartera
        * @param {empresaId} string : empresa en la cual se encuentra el usuario
        * @returns {response {error: bool, payload: any[]}}
    */
     async eliminarProductoPedido(pedido:any){
        let estadoPed = 1;
        let filtroAvanzado:any = {filtroProducto: 1, tipo: 2, convencion: false};
        let bodega = { empresa_id: pedido.empresa, centro_utilidad_id: pedido.centro, bodega_id: pedido.bodega };
        let producto = await this.pscsQry.listarProductosClientes(pedido.empresaId, pedido.centroUtilidadId, pedido.bodegaId, pedido.contratoClienteId, pedido.tipoProductoId, pedido.tipo, '0', '2', pedido.codigoProducto, filtroAvanzado, '1', bodega);
        if(producto.error) throw producto;
        if(producto.payload.length != 1)
            throw {msg: 'El producto no fue encontrado'};
        producto = producto.payload[0];
        let log = this.__parametrosLogs(pedido.numeroPedido, pedido.items, pedido.usuarioId, 'Se elemina el producto '  + pedido.codigoProducto +  ' del pedido', pedido.total, 0, 0);
        let totalProductos = await this.consultarTotalProductosPedido(pedido.numeroPedido);
        if (totalProductos === '1') throw {msg: 'El pedido no puede quedar sin productos'};
        let estadoPedido = await this.consultarEstadoPedidoEstado(pedido.numeroPedido);
        if(!(estadoPedido.estado === '1' &&
            (estadoPedido.estado_pedido === '0' || estadoPedido.estado_pedido === '8' && pedido.cantidadPendiente > 0)
            || estadoPedido.estado === '4' && pedido.cantidad_disponible === 0
            || estadoPedido.estado === '4' && pedido.cantidad_disponible < producto.cantidadSolicitada
            )) throw {msg: 'El pedido debe: ' + '1. estar activo ,' + ' 2. para autorizar nuevamente por cartera, ' + ' 3. contener pendientes'}
        const trx = await this.pscsQry.knex.transaction();
        glob.trx = trx;
        await this.eliminacionProductoPedido(pedido.numeroPedido, pedido.codigoProducto, trx);
        pedido.aprobadoCartera = '0';
        pedido.observacionCartera = '';
        await this.guardarLog({usuarioId: pedido.usuarioId, accion: '1', tipoPedido: '0', numeroPedido: pedido.numeroPedido, empresaId: pedido.empresaId, codigoProducto: pedido.codigoProducto, cantidadSolicitada: '0', cantidadActual: '0'} , trx)
        await this.actualizarEstadoPedido(pedido, estadoPed, trx);
        await trx.commit();
        let consultaLogs = await this.logConsultarExistenciaNumero(pedido.numeroPedido, 1, 0);
        if(consultaLogs.payload.length === 1)
            await this.logActualizarSolicitudProducto(log);
        else
            await this.logTrazabilidadVentas(log);
        return {error: false, payload: true};
    }




    async __insertarCabeceraDetalleBodegasMultiple(data:any){
        let cotizacion:any = await this.consultarCotizacion(data);
        cotizacion = cotizacion.payload;
        //console.log('cotizacion *****************', cotizacion);
        let agrupado = await this.__agruparProductosPorBodega(cotizacion.detalle);
        console.log('agrupado *****************', agrupado);
        const trx = await this.pscsQry.knex.transaction();
        glob.trx = trx;
        let insertarCabecera = await this.__insertarCabecerasClientesCotizacion(agrupado, data, trx);
        console.log('insertarCabecera ::::::::::::', insertarCabecera);
        if(!insertarCabecera.payload.numeroPedidoOrigen && !insertarCabecera.payload.numeroPedidoDestino) throw {msg: 'Se ha presentado un error, ya que no se genero pedido origen ni destino'}
        if(insertarCabecera.payload.numeroCotizacionDestino || insertarCabecera.payload.numeroPedidoDestino) await this.pscsQry.insertarVentasOrdenesPedidoMultipleClientes({...insertarCabecera.payload, swOrigenDestino: data.bodegaId === '03' ? '0' : '1', swTipoPedido: '1'}, trx);
        await trx.commit();
        return {error: false, payload: true};

    }


    async __agruparProductosPorBodega(data:any) {
        var agrupacion = [];

        data.forEach(function (item) {
            let str = item.empresa_origen_producto + '-' + item.centro_utilidad_origen_producto + '-' + item.bodega_origen_producto;

            if (Array.isArray(agrupacion[str])) {
                agrupacion[str].push(item);
            } else {
                agrupacion[str] = [];
                agrupacion[str].push(item);
            }

        });
        return agrupacion;
    }

    async __insertarCabecerasClientesCotizacion(grupos:any, data:any, trxn = null) {
        let idsPedidos = {numeroCotizacionDestino: null, numeroPedidoDestino: null, numeroCotizacionOrigen: data.numeroCotizacion, numeroPedidoOrigen: null};
        //En caso de que necesitaInsertarse sea false hace un throw, pero no entiendo la razon por lo cual se hace la valicación antes para si por alguna razon da false verficaar por que
        //Tambien es por que como se va a hacer una iteración es probale que el false este en la segunda, lo cual generaria que el proceso se detenga
        //Quitar
        let existeCot = await Object.keys(grupos).map(async key => {
            let obj = this.__obtenerObjetoBodega(grupos[key][0], data);
            return await this.verificarExistenciaCotAutomatica(obj);
        })
        await Promise.all(existeCot).then(async proms => {
            console.log('proms *************************', proms);
            await proms.forEach((necesitaInsertarse) => { if(necesitaInsertarse.payload == false) throw {msg: 'Por favor verifique que la cotización ya no tenga pedidos registrados'} })
        }).catch(err => { throw 'msg' in err ? err : {error:  true, payload: err};});

        //el mismo procedimiento pero con un loop
        // for (let i = 0; i < Object.keys(grupos).length; i++) {
        //     let key = Object.keys(grupos)[i];
        //     let obj = this.__obtenerObjetoBodega(grupos[key][0], data);
        //     let necesitaInsertarse = await this.verificarExistenciaCotAutomatica(obj);
        //     if(necesitaInsertarse.payload == false) throw {msg: 'Por favor verifique que la cotización ya no tenga pedidos registrados'}
        // }
        const trx = trxn ? trxn : await this.pscsQry.knex.transaction();
        glob.trx = trx;
        for (let i = 0; i < Object.keys(grupos).length; i++) {
            console.log('Entrooooooooooooooooooooooooooooooooooooooooooooo')
            let key:string = Object.keys(grupos)[i];
            let obj:any = this.__obtenerObjetoBodega(grupos[key][0], data);
            obj.nombreUsuario = data.nombreUsuario;
            let todo = await this.insertarEncabezadoCotizacionCliente(obj, trx);
            obj.numeroCotizacionOrigen = data.numeroCotizacion;
            if (data.bodegaId !== obj.bodega) {
                obj.numeroCotizacionAutomatica = todo.payload;
                obj.porcentaje = 0.07;
                await this.insertarDetalleCotizacionCliente(obj, trx);
            } else {
                obj.numeroCotizacionAutomatica = data.numeroCotizacion;

            }
            let total = grupos[key].map(item => item.total).reduce((value, current) => parseFloat(current) + value ,0);
            console.log('todo ****************************',  total, todo);
            let pedido:any = await this.generarPedido({numeroCotizacion: obj.numeroCotizacionAutomatica, empresaId: obj.empresa, centroUtilidadId: obj.centroUtilidad, bodegaId: obj.bodega, total, usuarioId: data.usuarioId, esPedidoMultiple: true, pedidoMultiple: obj.porcentaje > 0}, trx);
            console.log('pedido *************************************', pedido);

            if (data.bodegaId !== obj.bodega) {//validar
                idsPedidos.numeroCotizacionDestino = obj.numeroCotizacionAutomatica;
                idsPedidos.numeroPedidoDestino = pedido.payload;
            } else {
                idsPedidos.numeroCotizacionOrigen = obj.numeroCotizacionOrigen  ;
                idsPedidos.numeroPedidoOrigen = pedido.payload;
            }
        }
        await this.pscsQry.__CambioEstadoCotizacionCreacionProducto(data, trx);
        if(!trxn) await trx.commit();
        return {error: false, payload: idsPedidos};

    }

    __obtenerObjetoBodega(item:any, data:any){
        return {
            bodega: item.bodega_origen_producto,
            centroUtilidad: item.centro_utilidad_origen_producto,
            empresa: item.empresa_origen_producto,
            numeroCotizacion: item.numero_cotizacion,
            control: data.bodegaId !== item.bodega_origen_producto,
            nit: item.tercero_pedido_id, //si la bodega actual es duana se crea el pedido con el nit de cosmitet y viceversa
            usuario_name: data.nombreUsuario
        };
    }


    async generarPdfCotizacion(data:any){
        console.log('data **********************************',data);
        let cotizacion:any = await this.consultarCotizacion(data);
        cotizacion = cotizacion.payload;
        let totalSinIva = 0;
        let totalConIva = 0;
        cotizacion.detalle.forEach(item => {
            //
            item.subtotal = parseFloat(item.subtotal)
            //item.total = parseFloat(item.total)
            totalSinIva += parseFloat(item.subtotal);
            totalConIva += parseFloat(item.total);
        })
        console.log('cotizacion ******************', cotizacion);
        let info = {
            name: this.Global.ramdom(10)+"_"+this.Global.dateFrmt1(new Date()),
            htmlUrl: './sources/pedidosCliente/reports/cotizacion.html',
            helpers: {formatMoney: this.Global.formatMoney},
            fechaActual: this.Global.dateFrmt2(new Date()),
            totalSinIva,
            totalConIva,
            cotizacion,
            makeHtml: true,
            nombreUsuario: data.nombreUsuario,
            serverUrl: data.serverUrl,
            margin: "100px",
            footer: {
                contents: {
                default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>PRB</p>`
                }
            },
        };

        const obj = {
            name: info.name,
            html: info.htmlUrl,
            data: { info },
            helpers: info.helpers,
            makeHtml: info.makeHtml
        };

        const response = await this.Global.generatePdf(obj);
        console.log('response **********************************',response);
        return response;

    }






    async generarPdfPedido(data: any){
        logger.info(`Inicio del método generarPdfPedido con datos: ${JSON.stringify(data)}`);
        let totalSinIva = 0;
        let totalConIva = 0;
        let pedido:any = await this.consultarPedido(data.numeroPedido, data.empresaId);
        logger.info('Consulta del pedido realizada con éxito');
        console.log('pedido ******************', pedido);
        if(!pedido.detalle.length) throw {msg: 'El detalle esta vacio'};
        pedido.detalle.forEach(item => {
            totalSinIva += parseFloat(item.subtotal);
            totalConIva += parseFloat(item.total);
        })


        let info = {
            name: this.Global.ramdom(10)+"_"+this.Global.dateFrmt1(new Date()),
            htmlUrl: './sources/pedidosCliente/reports/pedido.html',
            helpers: {formatMoney: this.Global.formatMoney},
            fechaActual: this.Global.dateFrmt2(new Date()),
            totalSinIva,
            totalConIva,
            pedido,
            makeHtml: true,
            nombreUsuario: data.nombreUsuario,
            serverUrl: data.serverUrl,
            margin: "100px",
            footer: {
                contents: {
                default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>PRB</p>`
                }
            },
        };
        const obj = {
            name: info.name,
            html: info.htmlUrl,
            data: { info },
            helpers: info.helpers,
            makeHtml: info.makeHtml
        };
        logger.info('Preparando datos para la generación del PDF');
        const response = await this.Global.generatePdf(obj);
        logger.info('PDF generado con éxito');
        return response;

    }

    async actualizarEstadoPedidoValidacion(data){
        if(data.validacion == 'despachos'){
            let tieneDespachos = await this.consultarDespachosPedido(data.numeroPedido);
            if(tieneDespachos)
                throw {msg: 'No se puede anular debido a que tiene despachos'};
            const trx = await this.pscsQry.knex.transaction();
                glob.trx = trx;
                await this.actualizarNumeroUnidades(data.numeroPedido , 0 , trx);
                await this.actualizarEstado(data.numeroPedido , data.estado , trx);
                await this.guardarLog({ usuarioId: data.usuarioId, accion: '2', tipoPedido: '0', numeroPedido: data.numeroPedido, empresaId: data.empresaId, codigoProducto: 0, cantidadSolicitada: 0, cantidadActual: 0 } , trx);
            await trx.commit();
            return {error: false, payload: true};

        } else {
            throw {msg: 'No se identifico el tipo de validación'};
        }
    }






    async cargarPoductosPlano(data){
        const limiteProductos = 60;
        let productosValidos = [];
        let productosInvalidos = [];
        let detallePedido = null;
        if(this.Global.validarDuplicadosArray(data.productos, 'codigo'))
            throw {msg: 'Hay codigos repetidos en el documento por favor verificar'};

        // data.numeroCotizacion = '';
        // data.tipoProductoId = '';
        if(data.numeroCotizacion){
            let estadoCotizacion = await this.pscsQry.consultarEstadoCotizacion(data.numeroCotizacion);
            if(!(estadoCotizacion.estado == '1' || estadoCotizacion.estado == '1'))
                throw {msg: 'la cotizacion debe encontrarse activa o desaprobada por cartera'};

            detallePedido = await this.pscsQry.consultarDetalleCotizacion(data.numeroCotizacion, data.bodegaId);
            console.log('detalle', detallePedido);


        }

        //valida que los productos existan en existencias
        let productosValidosIniciales = await this.__validarProductosArchivoPlano(data.productos, data.tipoProductoId);
        if(!productosValidosIniciales.length)
            throw {msg: `Se ha presentado un error, ya que no se han econtrado productos validos, por favor verifique e intentelo de nuevo`};
        if((parseInt(data.cantidadProductos) + productosValidosIniciales.length) > limiteProductos)
            throw {msg: `Lista de Productos excede el limite permitido ${limiteProductos} productos por pedido`};
        if(!data.tipoProductoId && productosValidosIniciales.length)
            data.tipoProductoId = productosValidosIniciales[0].tipoProductoId;
        if(detallePedido?.length){
            detallePedido.forEach(item => {
                if(productosValidosIniciales.find(prod => prod.codigoProducto = item.codigo_producto))
                    productosInvalidos.push(item);
            })
        }
        if(productosInvalidos.length)
            throw {msg: `Se encuentran repetidos los siguientes productos: ${productosInvalidos.map(item => item.codigo_producto).join(', ')}`};



        //ejectuta listar productos para asi obtener el valor y la cantidad_disponible
        let prods = productosValidosIniciales.map((item) => item.codigoProducto);
        let terminoBusqueda = "AND (a.codigo_producto ilike '%" +  prods.join("%' OR a.codigo_producto ilike '%") + "%')";
        let filtroAvanzado:any = {filtroProducto: 1, tipo: 2, convencion: false};
        let bodegasPedidos = await this.pscsQry.listarBodegasPedidos({sw_modulo: '0'});
        console.log('bodegasPedidos :::::::::---' , bodegasPedidos);

        let _productos:any = await this.listarProductosClientes(data.empresaId, data.centroUtilidadId, data.bodegaId, data.cliente.contrato_cliente_id, data.tipoProductoId, data.tipo, '5' ,  null, terminoBusqueda, filtroAvanzado, '1', bodegasPedidos,data.numeroCotizacion);
        _productos = _productos.payload;

        //Recorrido para verficar que los producto hayan sido encontrados , y validando la cantidad para en caso de que sea multiple solo agregar uno de los dos y ademas agrega la cantidad solicitda al producto para usuarla en el paso siguiente.
        productosValidosIniciales.forEach((prod) => {
            let econtrados = 0;
            //para que no "linkee" la variable en la asignación
            let cantSolicitada =  parseInt(prod.cantidadSolicitada);
            _productos.forEach((producto) => {
                if(prod.codigoProducto === producto.codigo_producto && cantSolicitada > 0) {
                    cantSolicitada -= producto.cantidad_disponible;
                    producto.iva = parseInt(producto.iva);
                    producto.precio_producto = Number(producto.precio_producto);
                    console.log('producto.precio_producto ************', producto.precio_producto);
                    console.log('producto.costo_ultima_compra ************', producto.costo_ultima_compra);
                    producto.precioVentaIva = producto.iva > 0 ? producto.precio_producto + ((producto.precio_producto * producto.iva) / 100) : producto.precio_producto;
                    console.log('producto.precioVentaIva ************', producto.precioVentaIva);
                    producto.cantidadSolicitada = prod.cantidadSolicitada;
                    // let validacion = this.__validarPrecioVenta(producto.precioVentaIva, producto.sw_regulado, producto.precio_regulado, producto.costo_ultima_compra, (data.empresaId == producto.empresa_id && data.bodegaId == producto.bodega));
                    let validacion = this.__validarPrecioVenta(producto.precioVentaIva, producto.sw_regulado, producto.precio_regulado, producto.costo_ultima_compra, true);
                    if(validacion.valido == false)
                        throw {msg: `Error al validar el precio venta del producto ${producto.codigo_producto}${validacion.msj ? ': ' + validacion.msj : ''}`};
                    if(!(producto.existe_producto_bodega_actual === 1))
                        throw {msg: `El producto ${producto.codigo_producto} no existe en la bodega actual.`};
                    if(!((producto.cantidadSolicitada % (producto.unidad_medida || 1) == 0 || data.cliente.sw_unidad_medida === '1')))
                        throw {msg: `La unidad de medida del producto ${producto.codigo_producto} no es valida.`};
                    else
                        productosValidos.push(producto);
                    econtrados++;
                }

            })
            if(econtrados == 0)
                throw {msg: `El codigo '${prod.codigoProducto}' no fue encontrado al hacer la validación de la cantidad disponible` , error: true};
            else {
                prod = data.cliente.contrato_cliente_id;
            }
        })

        if(!productosValidos.length)
            throw {msg: `Se ha presentado un error, ya que no se han econtrado productos validos`};


        console.log('productosValidos ----', productosValidos);
        //Esta seccion debido a que esta funcionando y es importante se dejo tal cual estaba
        let objSeln:any =this.__seleccionarProductoMultipleDisponibilidadMayor(productosValidos, productosValidosIniciales);
        console.log('objSeln ----', objSeln);
        objSeln.productosPreparadosCotizacion.forEach(function (row) {
            objSeln.productosPlano.forEach(function (row2) {
                if (row.codigo_producto === row2.codigoProducto) {
                    row2.totalSolicitado += row.sumaCantidadTotalSolicitadaBodega;
                    row2.totalDisponible += row.sumaCantidadTotalDisponibleBodega;
                }
            });
        });
        let objValidado:any = this.__validarTotalSolicitadoBodegas(objSeln.productosPreparadosCotizacion, objSeln.productosPlano, data.tipo);
        console.log('objValidado ***************************************************************', objValidado);
        let detalleCotizacion = [];
        if(objValidado.productosValidos.length > 0){
            if(!data.numeroCotizacion){
                let cabecera:any = await this.insertarCaberceraCotizacion(data);
                console.log('cabecera', cabecera);
                data.numeroCotizacion = cabecera.payload.pedido_cliente_id_tmp;
                console.log('data.numeroPedido', data.numeroCotizacion);
            }

            let detalleCot = objValidado.productosValidos.map( async itm => {
                let obj = {numeroCotizacion: data.numeroCotizacion, codigoProducto: itm.codigo_producto, iva: itm.iva, cantidadSolicitada: itm.cantidadSolicitada, precioVentaIva: itm.precio_producto, usuarioId: data.usuarioId, empresa: itm.empresa_id, centro: itm.centro_utilidad, bodega: itm.bodega};
                return await this.pscsQry.insercionDetalleCotizacion(obj);
            });

            detalleCotizacion =  await Promise.all(detalleCot).then(async proms => {
                let valido = [];
                await proms.forEach((result, idx) => {
                    let product = objValidado.productosValidos[idx];
                    if(result.error || result.payload.rowCount != 1){
                        product.mensajeError = "no Hay disponibilidad suficiente";
                        objValidado.productosInvalidos.push(product);
                    } else
                        valido.push(product)
                })
                return valido;
            }).catch(err => {
                throw 'error' in err ? err : {error:  true, payload: err};
            });
        }
        let invalidos = [];
        if(objValidado.productosInvalidos.length > 0)
            invalidos = [...invalidos, ...objValidado.productosInvalidos];
        if(objSeln.productosPreparadosCotizacionInvalidos.length > 0)
            invalidos = [...invalidos, ...objSeln.productosPreparadosCotizacionInvalidos];
        console.log('detalleCotizacion ***************************************', detalleCotizacion);
        console.log('invalidos ***************************************', invalidos);
        return {error: false, payload: {numeroCotizacion: data.numeroCotizacion, invalidos}};
    }

    async __validarProductosArchivoPlano(productos:any , tipoProductoId){
        // let productosNoEncontrados = [];
        // let validacion = productos.map( async item => await this.productosController.pHelper.validarProducto(item.codigo));
        // let productosValidos =  await Promise.all(validacion).then(async proms => {
        //     let prodts = [];
        //     await proms.forEach((valProd, idx) => {
        //         let productoArch = productos[idx];
        //         if (!valProd.error && valProd.payload.length > 0 && productoArch.cantidad > 0) {
        //             let prod =  valProd.payload[0];
        //             prodts.push({
        //                 codigo_producto: prod.codigo_producto,
        //                 cantidad_solicitada: productoArch.cantidad,
        //                 tipoProductoId: prod.tipo_producto_id,
        //                 descripcion: prod.descripcion_producto,
        //                 cantidadSolicitada: productoArch.cantidad,
        //                 totalSolicitado: 0,
        //                 totalDisponible: 0,
        //             });
        //         } else
        //         throw {msg: `El codigo '${productoArch.codigo}' no se encontro o tiene cantidad en 0` , error: true};
        //     })
        //     return prodts;
        // }).catch(err => {
        //     throw 'error' in err ? err : {error:  true, payload: err};
        // });
        let productosVal = await this.psCtl().psHlp.validarProducto(productos.map(item => `'${item.codigo}'` ).join(',') , true);
        let tmpProuctos = {};
        productosVal.forEach(item => {
            tmpProuctos[item.codigo_producto] = item;
        })
        if(!tipoProductoId && productosVal.length)
            tipoProductoId = productosVal[0].tipo_producto_id;
        let productosValidos = productos.map(item => {
            let producto = tmpProuctos[item.codigo];
            if(producto && item.cantidad > 0){
                if(tipoProductoId != producto.tipo_producto_id)
                    throw {msg: `Los productos de la cotización solo pueden ser de un tipo y el producto ${item.codigo} no cumple con la regla.`};
                return {
                    codigoProducto: producto.codigo_producto,
                    cantidad: parseInt(item.cantidad),
                    tipoProductoId: producto.tipo_producto_id,
                    descripcion: producto.descripcion_producto,
                    cantidadSolicitada: parseInt(item.cantidad),
                    totalSolicitado: 0,
                    totalDisponible: 0,
                }
            } else
                throw {msg: `El codigo '${item.codigo}' no se encontro o tiene cantidad en 0` , error: true};
        });
        return productosValidos;
    }


    __seleccionarProductoMultipleDisponibilidadMayor(productosVlidos, productosPlano) {
        let productosPreparadosCotizacionInvalidos = [];
        let productosPreparadosCotizacion = [];
        productosPlano.forEach(productoPlano => {
            let productos = productosVlidos.filter(item => productoPlano.codigoProducto == item.codigo_producto)
            let obj = {codigo_producto: '', cantidad_solicitada: 0, total_solicitado: 0, total_disponible: 0}
            console.log('productoPlano', productoPlano);
            console.log('productos', productos);

            productos.forEach(producto => {
                let unidadMedida = 0;
                // console.log('producto.codigo_producto', producto.codigo_producto);
                // console.log('productoPlano.codigoProducto', productoPlano.codigoProducto);
                // console.log('obj.codigo_producto', obj.codigo_producto);
                // console.log('producto.cantidad_disponible', producto.cantidad_disponible);
                // console.log('productoPlano.cantidadSolicitada', productoPlano.cantidadSolicitada);
                // console.log('obj.total_solicitado', obj.total_solicitado);
                // console.log('obj.total_disponible', obj.total_disponible);
                // console.log('producto.cantidad_disponible', producto.cantidad_disponible);
                // console.log('producto.cantidadSolicitada', producto.cantidadSolicitada);


                //Descripcion Se compara que el codigo del producto consultado de la lista de productos segun la bodega, corresponda con el codigo del producto del plano
                if (producto.codigo_producto === productoPlano.codigoProducto) {
                    //Se valida de que haya cantidad disponible en la bodega
                    if (producto.cantidad_disponible > 0) {
                        // Descripcion Se valida si la cantidad disponible en bodega es menor a la cantidad  solicitada
                        if (producto.cantidad_disponible < productoPlano.cantidadSolicitada) {
                            //Descripcion Se valida si el producto se encuentra en otra bodega y que la cantidad solicitada del producto del plano
                            //sea mayor a la cantidad solicitada separada hasta el momento en bodegas diferentes para el mismo producto
                            if (obj.codigo_producto === producto.codigo_producto && productoPlano.cantidadSolicitada > obj.total_solicitado) {
                                if (productoPlano.cantidadSolicitada > obj.total_solicitado) {
                                    /*
                                    * +Descripcion Si la cantidad disponible que hay en bodega es
                                    *              menor a la cantidad solicitada, se setea la cantidad solicitada del producto
                                    *              con el valor de la cantidad disponible, esto con el objetivo de que
                                    *              se separe una parte del producto de la bodega actual
                                    *              Ejemplo:
                                    *              cantidad solicitada = 15; cantidad disponible 5
                                    *              cantidad solicitada = 5; quedara pendiente 10 cantidades la cual se buscara en
                                    *              la otra bodega
                                    *
                                    *              Si la cantidad disponible es mayor a la solicitada
                                    *              restele a la cantidad solicitada la cantidad acumulada separada hasta ahora
                                    *              del producto del plano en las bodegas donde se encuentre disponibilidad
                                    *              Ejmeplo
                                    *              cantidad solicitada = 100; cantidad separada hasta el momento = 60
                                    *              cantidad solicitada = 40; ya que se habia separado en la bodega anterior 60 cantidades
                                    */
                                    /* if(producto.cantidad_disponible < productosSolicitados.cantidad_solicitada){
                                    console.log("Entra si es menor la disponibilidad")
                                    producto.cantidad_solicitada = producto.cantidad_disponible;
                                    }else{*/

                                    producto.cantidadSolicitada -= obj.cantidad_solicitada;
                                    // }

                                    /**
                                     * +Descripcion Se valida la unidad de medida que requiere el producto
                                     *              para ser separado, si cumple con la unidad de medida el
                                     *              producto se almacenara en el arreglo De productos validos
                                     *              de lo contrario se almacenara en el arreglo de productos invalidos
                                     */
                                    unidadMedida = producto.cantidadSolicitada % (producto.unidad_medida === null ? 1 : producto.unidad_medida) === 0 ? 1 : 0;

                                    if (unidadMedida === 1) {
                                        obj.total_solicitado += producto.cantidadSolicitada;
                                        obj.total_disponible += producto.cantidad_disponible;
                                        productosPreparadosCotizacion.push(producto);

                                    } else {
                                        obj.cantidad_solicitada = 0;
                                        productoPlano.mensajeError = "no hay Disponibilidad Suficiente";
                                        productoPlano.cantidadValida = false;
                                        productosPreparadosCotizacionInvalidos.push(productoPlano);
                                    }
                                }

                            } else {
                                obj.total_solicitado = 0;
                                producto.cantidadSolicitada = producto.cantidad_disponible;
                                obj.cantidad_solicitada = producto.cantidadSolicitada;
                                obj.codigo_producto = producto.codigo_producto;

                                unidadMedida = producto.cantidadSolicitada % (producto.unidad_medida === null ? 1 : producto.unidad_medida) === 0 ? 1 : 0;

                                if (unidadMedida === 1) {
                                    obj.total_solicitado += producto.cantidadSolicitada;
                                    obj.total_disponible += producto.cantidad_disponible;
                                    productosPreparadosCotizacion.push(producto);
                                } else {
                                    obj.cantidad_solicitada = 0;
                                    productoPlano.mensajeError = "No hay disponibilidad suficiente.";
                                    productoPlano.cantidadValida = false;
                                    productosPreparadosCotizacionInvalidos.push(productoPlano);
                                }
                            }
                        }


                        if (producto.cantidad_disponible >= productoPlano.cantidadSolicitada) {

                            if (obj.codigo_producto === producto.codigo_producto) {

                                if (productoPlano.cantidadSolicitada > obj.total_solicitado) {

                                    producto.cantidadSolicitada -= obj.cantidad_solicitada;
                                    unidadMedida = producto.cantidadSolicitada % (producto.unidad_medida === null ? 1 : producto.unidad_medida) === 0 ? 1 : 0;

                                    if (unidadMedida === 1) {

                                        obj.total_solicitado += producto.cantidadSolicitada;
                                        obj.total_disponible += producto.cantidad_disponible;
                                        productosPreparadosCotizacion.push(producto);
                                    } else {
                                        obj.cantidad_solicitada = 0;
                                        productoPlano.mensajeError = "no Hay disponibilidad suficiente";
                                        productoPlano.cantidadValida = false;
                                        productosPreparadosCotizacionInvalidos.push(productoPlano);
                                    }
                                }

                            } else {

                                obj.total_solicitado = 0;
                                obj.cantidad_solicitada = producto.cantidadSolicitada;
                                obj.codigo_producto = producto.codigo_producto;
                                unidadMedida = producto.cantidadSolicitada % (producto.unidad_medida === null ? 1 : producto.unidad_medida) === 0 ? 1 : 0;

                                if (unidadMedida === 1) {
                                    obj.total_solicitado += producto.cantidadSolicitada;
                                    obj.total_disponible += producto.cantidad_disponible;
                                    productosPreparadosCotizacion.push(producto);
                                } else {
                                    obj.cantidad_solicitada = 0;
                                    productoPlano.mensajeError = "no hay disponibilidad Suficiente";
                                    productoPlano.cantidadValida = false;
                                    productosPreparadosCotizacionInvalidos.push(productoPlano);
                                }
                            }
                        }
                    } else {
                        productoPlano.mensajeError = "No Hay disponibilidad suficiente";
                        productoPlano.cantidadValida = false;
                        productosPreparadosCotizacionInvalidos.push(productoPlano);
                    }
                }

                if (obj.codigo_producto === producto.codigo_producto) {

                    producto.sumaCantidadTotalSolicitadaBodega = obj.total_solicitado;
                    producto.sumaCantidadTotalDisponibleBodega = obj.total_disponible;

                }
            })
            if(!productos.length){
                productoPlano.mensajeError = "No fue encontrado";
                productoPlano.cantidadValida = false;
                productosPreparadosCotizacionInvalidos.push(productoPlano);
            }
        })
        return {productosPreparadosCotizacionInvalidos, productosPreparadosCotizacion, productosPlano};


    }


    __validarTotalSolicitadoBodegas(productosPreparados, productosValidosExistentes, tipoPedido) {
        let productosValidos = [];
        let productosInvalidos = [];
        productosValidosExistentes.forEach(function (producto) {
            productosPreparados.forEach(function (row) {
                console.log('producto.codigo_producto', producto.codigoProducto);
                console.log('row.codigo_producto', row.codigo_producto);
                console.log('tipoPedido', tipoPedido);
                console.log('producto.totalSolicitado', producto.totalSolicitado);
                console.log('producto.totalDisponible', producto.totalDisponible);
                console.log('producto.cantidadSolicitada', producto.cantidadSolicitada);

                if (producto.codigoProducto === row.codigo_producto) {
                    if (tipoPedido === 1 || tipoPedido === '1') {
                        if (producto.totalSolicitado <= producto.totalDisponible) {//&& estadoMultiplePedido
                            productosValidos.push(row);
                        } else {
                            productosInvalidos.push(row);
                        }
                    } else {
                        if (producto.totalSolicitado <= producto.totalDisponible && producto.totalSolicitado === producto.cantidadSolicitada) {//&& estadoMultiplePedido
                            productosValidos.push(row);
                        } else {
                            row.mensajeError = "No hay disponibilidad suficiente";
                            row.cantidadValida = false;
                            productosInvalidos.push(row);
                        }
                    }
                }
            });
        });
        return {productosValidos, productosInvalidos};
    }


    /**
      * +Descripcion: Valida el detalle de una lista de pedidos para verificar que ninguno supere el precion regulado
      * @returns {pedidos} array[number] lista de pedidos clientes
    */
    async validacionReguladoProductoPedido(pedidos){
        let validacion = await this.pscsQry.validacionReguladoProductoPedido(pedidos);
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


    /**
      * +Descripcion: otiene el listado de pedidos asignados a un suaurio y le agrega el detalle
      * @returns {pedidos} array[number] lista de pedidos asignados
    */
     async listaPedidosOperarioBodega(empresaId ,centroUtilidadId , bodegaId, usuarioId, terminoBusquda, tipo, pagina = 1, limite = null){
        let objPedidos = {};
        let pedidos = await this.pscsQry.listaPedidosOperarioBodega(empresaId ,centroUtilidadId , bodegaId, usuarioId, terminoBusquda, tipo, pagina, limite);
        // console.log('pedidos :::::::::::::::::::', pedidos);
        if(pedidos.length){
            let detalleGeneral = await this.pscsQry.consultarDetallePedidoClientes(pedidos.map(item => item.numero_pedido), empresaId);
            // console.log('detalleGeneral :::::::::::::::::::', detalleGeneral);
            let error = [];
            detalleGeneral.forEach(item => {
                if(objPedidos[item.numero_pedido])
                    objPedidos[item.numero_pedido].push(item);
                else
                    objPedidos[item.numero_pedido] = [item];
            });
            pedidos.forEach(item => {
                if(item.num_productos == objPedidos[item.numero_pedido]?.length)
                    item.lista_productos = objPedidos[item.numero_pedido];
                else error.push(item.numero_pedido);
            })
            if(pedidos.length != Object.keys(objPedidos).length) throw {msg: "Error al validar el detalle pedidos"};
            if(error.length) throw {msg: `Error al validar el detalle de los siguientes pedidos: ${error.join(', ')}`};
        }
        return pedidos;
    }


    /**
      * +Descripcion: otiene el listado de pedidos asignados a un suaurio y le agrega el detalle
      * @returns {pedidos} array[number] lista de pedidos asignados
    */
    async obtenerDetallePedidoOperarioBodega(empresaId, nmeroPedido){
        let detalleGeneral = await this.pscsQry.consultarDetallePedidoClientes(nmeroPedido, empresaId);
        return detalleGeneral;
    }

    /**
      * +Descripcion: Valida el valor unitario de los productos separados en un temporal de bodega
    */
     async validacionValorProductoPedidoDespacho(docTmpId, usuarioId, nmeroPedido){
        let productos = await this.pscsQry.validacionValorProductoPedidoDespacho(docTmpId, usuarioId, nmeroPedido);
        let resp = [];
        productos.forEach( item => {
            if(item.valor_unitario <= 0) resp.push(item.codigo_producto);
        })
        if(resp.length) throw { msg: `Los siguientes productos tiene el valor unitario en 0: ${resp.join(', ')}` };
    }

    async validacionCostoOrigenDestinoDespacho(docTmpId, usuarioId, multiple){
        let malos = [];
        let productos = await this.pscsQry.validacionCostoOrigenDestinoDespacho(docTmpId, usuarioId);
        console.log('multiple :::::::::::::::::::', multiple);
        console.log('productos :::::::::::::::::::', productos);

        productos.forEach((item) => {
            if(item.costo_origen <= 0 || item.costo_ultima_origen <= 0)
                malos.push(`${item.codigo_producto} (origen)`);
            if((item.costo_destino <= 0 || item.costo_ultima_destino <= 0) && multiple)
                malos.push(`${item.codigo_producto} (destino)`);
        })
        if(malos.length) throw {msg: `Los siguientes productos tiene costo en 0: ${malos.join(', ')}`};
    }

    async execDuplicarPedido(empresaPedido, centroUtilidadPedido, bodegaPedido ,numeroPedido, swOrigenDestino, trx = null){
        let tercero = await this.pscsQry.__consultarTerceroPedidoOrigen(numeroPedido);
        let pedidoFinal = await this.pscsQry.__insertarEncabezadoPedidoClienteDuplicado(empresaPedido, centroUtilidadPedido, bodegaPedido ,numeroPedido, tercero.tipo_id_tercero, tercero.tercero_id, trx);
        console.log('pedidoFinal ::::::::::::::::::::::::::::::', pedidoFinal , trx ? true : false);
        await this.pscsQry.__generarDetallePedidoClienteDuplicado(empresaPedido, centroUtilidadPedido, bodegaPedido ,numeroPedido, pedidoFinal, trx);
        return {pedidoFinal, tipoIdTercero: tercero.tipo_id_tercero, terceroId: tercero.tercero_id};

    }

    async eliminarCotizacion(data){
        let cotizacion:any = await this.pscsQry.consultarCabeceraCotizacion(data.numeroCotizacion, data.empresaId);
        console.log('eliminarCotizacion ::::::::', cotizacion);
        if(cotizacion.estado != '1') throw {msg: 'La cotizacion solo debe estar en estado activo'};
        let pedidos = await this.pscsQry.verificacionExistenciaPedido(data.numeroCotizacion);
        if(pedidos.length) throw {msg: 'La cotizacion ya genero un pedido'};
        await this.pscsQry.eliminarCotizacion(data.numeroCotizacion);
        return true;
    }






}

export default PedidosClienteHelper;
