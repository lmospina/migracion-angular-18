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


    async asignarResponsablesPedidos(numeroPedido, estadoPedido, responsable, usuarioId, trx = null, estadoAnterior = false) {

        console.log('En funcion "asignar_responsables_pedidos"');
        //consulta si eñ estado ya se encuentra registrado para ese pedido
        let responsableEstadoPedido =  await this.pscsQry.consultarResponsableEstadoPedido(numeroPedido, estadoPedido, trx);
        console.log('responsableEstadoPedido ********************************', responsableEstadoPedido);
        if (responsableEstadoPedido.length > 0) {
            await this.pscsQry.actualizarResponsablesPedidos(numeroPedido, estadoPedido, responsable, usuarioId, trx, estadoAnterior);
        } else {
            await  this.pscsQry.insertarResponsablesPedidos(numeroPedido, estadoPedido, responsable, usuarioId, trx, estadoAnterior);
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
        // logger.info(`Inicio del método generarPdfPedido con datos: ${JSON.stringify(data)}`);
        let totalSinIva = 0;
        let totalConIva = 0;
        let pedido:any = await this.consultarPedido(data.numeroPedido, data.empresaId);
        // logger.info('Consulta del pedido realizada con éxito');
        // console.log('pedido ******************', pedido);
        if(!pedido.detalle.length) throw {msg: 'El detalle esta vacio'};
        pedido.detalle.forEach(item => {
            totalSinIva += parseFloat(item.subtotal);
            totalConIva += parseFloat(item.total);
        })

        let objLogo = {logo: ''}

        objLogo.logo = 'data:image/png;base64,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'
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
            ...objLogo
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

    async obtenerObjEstadoEspecificoPedidos(obj:any, trxn = null){
        let estadosPedidos = await this.pscsQry.obtenerResponsablesDelPedido(obj.pedidos, trxn);
        let objEstado = this.Global.obtenerPrimerEstadoAnteriorValido({...obj, estadosPedidos});
        return objEstado;
    }






}

export default PedidosClienteHelper;
