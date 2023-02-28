import PedidosClienteQuery from './pedidosCliente.query';
import ProductosController from './../productos/productos.controller';
import TercerosController from '../terceros/terceros.controller';
import Error from '../../global_helpers/error/error.helpers';
import Redis from '../../config/redis';
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const { promisify } = require('util');
import Global from '../../global_helpers/global.helpers';


class PedidosClienteHelper {
    pcQuery: PedidosClienteQuery;
    productosController: ProductosController;
    tercerosController : TercerosController;
    Error: Error;
    redis_client:any;
    token_expiration:any;
    clave_temporal_expiracion:any;
    ttl:any;
    Global: any;

    constructor() {
        this.pcQuery = new PedidosClienteQuery();
        this.productosController = new ProductosController();
        this.tercerosController = new TercerosController();
        this.Error = new Error();
        this.redis_client = new Redis().redis_client;
        this.token_expiration = 60 * 60; //(1 hora (el valor es en segundos))
        this.clave_temporal_expiracion = 60 * 3;//3 minuto;
        this.ttl = promisify(this.redis_client.ttl).bind(this.redis_client);
        this.Global = new Global();
    }

    async listarCotizaciones(empresaId: string,bodegaId: string, fechaInicial:string, fechaFinal:string, terminoBusqueda: string, tipoBusqueda: string,pagina:number, estadoCotizacion?:number){
        const result = await this.pcQuery.listarCotizaciones(empresaId, bodegaId, fechaInicial, fechaFinal, terminoBusqueda, tipoBusqueda, pagina, estadoCotizacion)
        if(result.error) throw result;
        console.log('listarCotizaciones *******************************', result);
        return result;
    }


    async listarPedidosClientes(empresaId: string,bodegaId: string, fechaInicial:string, fechaFinal:string, terminoBusqueda: string, tipoBusqueda: number, estado: string, estadoPedido: string, pagina:number, estadoCotizacion?:number){
        const result = await this.pcQuery.listarPedidosClientes(empresaId, bodegaId, fechaInicial, fechaFinal, terminoBusqueda, tipoBusqueda, estado, estadoPedido, pagina, estadoCotizacion);
        if(result.error) throw result;
        return result;
    }

    async generadoEnCosmitet(numeroCotizacion:string|number){
        const result = await this.pcQuery.generadoEnCosmitet(numeroCotizacion);
        if(result.error) throw result;
        result.payload = result.payload.length > 0 ? true : false;
        return result;
    }


    async listarBodegasPedidos(obj:any){
        const result = await this.pcQuery.listarBodegasPedidos(obj);
        if(result.error) throw result;
        if(result.payload.length <= 0) throw {error:true,  msg: 'No hay bodegas parametrizadas'}
        return result;
    }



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



        if(tipoPedido === '0' || (generadoEnOtraBodega)){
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
        let response = await this.listarProductosClientesbodega(empresaId, centroUtilidadId, bodegaId, contratoClienteId, tipoProducto, tipoPedido, tipoBusqueda, tipoFiltro, terminoBusqueda, filtroAvanzado, pagina, bodegasPedidos)
        return response;

    }

    /**
        * +Descripcion: ejecuta la consulta de busqueda de productos de acuerdo a bodegasPedidos;
        * @param {numeroCotizacion} stringnumber : numero de cotizacion en caso de que tenga
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarProductosClientesbodega(empresaId:string, centroUtilidadId:string, bodegaId:string, contratoClienteId:string, tipoProducto:string,tipoPedido: string,tipoBusqueda:string, tipoFiltro:string, terminoBusqueda:string, filtroAvanzado: any, pagina:string|number, bodegasPedidos:any){
        let productos = [];
        let reponse = bodegasPedidos.map(async bodega => {
            console.log('bodegasPedido', bodega);
            //const response = await this.pcQuery.listarProductosClientes(empresaId, centroUtilidadId, bodegaId, contratoClienteId, tipoProducto, tipoPedido, tipoBusqueda, tipoFiltro, terminoBusqueda, filtroAvanzado, pagina, bodega);
            let termino =  bodega.terminoBusqueda || terminoBusqueda;
            return await this.pcQuery.listarProductosClientes(empresaId, centroUtilidadId, bodegaId, contratoClienteId, tipoProducto, tipoPedido, tipoBusqueda, tipoFiltro, termino, filtroAvanzado, pagina, bodega);
        });

        //console.log('response **************************************************************************************************', reponse);

        return Promise.all(reponse).then(async proms => {
            await proms.forEach((resultado) => {
                if(!resultado.error)
                    productos = [...productos, ...resultado.payload];
            })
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

        let bodegasPedidos = await this.listarBodegasPedidos({sw_modulo: '0'});
        if(bodegasPedidos.error) throw bodegasPedidos;
        bodegasPedidos = bodegasPedidos.payload;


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

        let producto = await this.pcQuery.listarProductosClientes(data.empresaId, data.centroUtilidadId, data.bodegaId, data.contratoClienteId, data.tipoProductoId, data.tipoPedido, '0', '2', data.codigoProducto, filtroAvanzado, '1', bodega);
        if(producto.error) throw producto;
        if(producto.payload.length != 1)
            throw {msg: 'El producto no fue encontrado'};
        if(data.cantidadSolicitada > producto.payload[0]?.cantidad_disponible)
            throw {msg: 'Ya no hay disponibilidad para este producto'};
        if(producto.tiene_precio_pactado && parseFloat(data.precioProducto) > parseFloat(producto.precio_producto))
            throw {msg: 'Supera el precio pactado'};

        let tercero = await this.tercerosController.obtenerClientePorId(data.tipoIdTercero, data.terceroId);
        if(tercero.payload.length <= 0)
            throw {msg: 'tercero no encontrado'};
        if(tercero.payload[0].tipo_bloqueo_id !== '1')
            throw {msg: 'El cliente seleccionado se encuentra bloqueado o inactivo'};

        // let infoProducto = await this.productosController.pHelper.consultarPrecioReguladoProducto(data.empresa, data.codigoProducto, data.contratoClienteId);
        // if(infoProducto.error) throw infoProducto;

        let valiidarCosto = true;
        if(bodegasPedidos.map((item) => item.empresa_id).includes(data.empresaId) && bodegasPedidos.map((item) => item.empresa_id).includes(data.empresa) && data.empresa != data.empresaId){
            valiidarCosto = false;
        }

        let validacion = this.__validarPrecioVenta(data.precioVentaIva, producto.sw_regulado, data.precio_regulado, data.costo_ultima_compra, valiidarCosto);
        if(validacion.valido != true)
            throw {msg: validacion.msj || 'Error al validar el precio venta'};

        if(adicional)
            return {error: false, payload: true, producto: producto.payload[0]};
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
    __validarPrecioVenta(precioVenta, swRegulado, precioRegulado, costoCompra, validarCosto = true) {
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

        if (costoCompra <= 0) {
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
        * @param {clienteSeleccionado} any{} : obj del cliente
        * @param {observacion} string : observacion de la cotizacion
        * @param {sedeSeleccionada} any{} : obj de la sede seleccionada
        * @param {tipo} string : cotizacion 0=individual 1=multiple
        * @param {tipoProductoId} string : id del tipo producto
        * @param {usuarioId} string :centro de u en elcual se encuentra el usuario
        * @param {vendedorSelecionado} any{} : obj del vendedor
        * @return {response {error: bool, payload: any[]}}
    */
    async insertarCaberceraCotizacion(cotizacion: any){
        let tercero = await this.tercerosController.obtenerClientePorId(cotizacion.clienteSeleccionado.tipo_id_tercero, cotizacion.clienteSeleccionado.tercero_id);
        if(tercero.error) throw tercero;
        if(tercero.payload.length <= 0)
            throw {msg: 'tercero no encontrado'};
        if(tercero.payload[0].tipo_bloqueo_id !== '1')
            throw {msg: 'El cliente seleccionado se encuentra bloqueado o inactivo'};


        let insercion = await this.pcQuery.insertarCaberceraCotizacion(cotizacion);
        if(tercero.payload.length != 1)
            throw {msg: 'Se presento un error al crear la cotizacion'};
        insercion.payload = insercion.payload[0];
        return insercion;
    }

    async validarUnidadMedida(codigo , canitdada, swUnidadMedida){
        let valUnidadMedidaProducto = await this.productosController.validarUnidadMedidaProducto(codigo, canitdada);
        console.log('valUnidadMedidaProducto', valUnidadMedidaProducto);
        if(valUnidadMedidaProducto.error) return 'Error al consultar la unidad de medida';
        //creo que se le debe de hacer un ajuste, ya qye en caso de que swUnidadMedida sea    no debe validar la unidad de medida
        if(valUnidadMedidaProducto.payload.length <= 0 || !(valUnidadMedidaProducto.payload[0].valido === '1' || swUnidadMedida === '1'))
            return 'La cantidad no corresponde a la unidad de medida';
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

        let consultarEstadoCotizacion = await this.consultarEstadoCotizacion(data.numeroCotizacion);
        if(!(consultarEstadoCotizacion.payload.estado === '1' || consultarEstadoCotizacion.payload.estado === '4')) throw {msg: 'La cotizacion debe encontrarse activa o desaprobada por cartera'};


        let productoDetalle = await this.consultarProductoDetalleCotizacion(data.numeroCotizacion, data);
        console.log('insercionDetalle', productoDetalle.payload.length, productoDetalle);
        if(productoDetalle.payload.length > 0) throw {msg: 'El producto ya aparece registrado en la cotizacion'};

        await this.insercionDetalleCotizacion(data);
        return {error: false, payload: true};

    }


    async consultarTotalProductosCotizacion(numeroCotizacion:string|number){
        const result = await this.pcQuery.consultarTotalProductosCotizacion(numeroCotizacion);
        if(result.error) throw result;
        if(result.payload.length <= 0) throw {error:true,  msg: 'No se encontro la cotizacion'};
        result.payload = result.payload[0].total;
        return result;
    }


    async consultarCabeceraCotizacion(numeroCotizacion:string|number, empresaId = ''){
        const result = await this.pcQuery.consultarCabeceraCotizacion(numeroCotizacion, empresaId);
        if(result.error) throw result;
        if(result.payload.length <= 0) throw {error:true,  msg: 'No se encontro la cotizacion'};
        result.payload = result.payload[0];
        return result;
    }

    async consultarCotizacion(data: any){
        let cabecera:any = await this.consultarCabeceraCotizacion(data.numeroCotizacion, data.empresaId);
        const detalle:any = await this.pcQuery.consultarDetalleCotizacion(data.numeroCotizacion, data.bodegaId);
        cabecera = cabecera.payload;
        cabecera.detalle = detalle.payload;
        return {error: false, payload: cabecera};
    }




    async consultarEstadoCotizacion(numeroCotizacion:string|number){
        const result = await this.pcQuery.consultarEstadoCotizacion(numeroCotizacion);
        if(result.error) throw result;
        if(result.payload.length <= 0) throw {error:true,  msg: 'No se encontro la cotizacion'};
        result.payload = result.payload[0];
        return result;
    }


    async confirmacionExistenciaPedido(numeroCotizacion:string|number){
        const result = await this.pcQuery.confirmacionExistenciaPedido(numeroCotizacion);
        if(result.error) throw result;
        if(result.payload.length <= 0) throw {error:true,  msg: 'No se encontro la cotizacion'};
        let resultado = result.payload[0];
        console.log('confirmacionExistenciaPedido ***************', resultado);
        if ((resultado.observacion_cartera === '' || resultado.sw_aprobado_cartera === '4') && !resultado.pedido_cliente_id)
            return {error: false, payload: true}
        else
            return {error: false, payload: false}


    }



    async tipoPedido(data:any){
        const result = await this.pcQuery.tipoPedido(data);
        if(result.error) throw result;
        result.payload = result.payload.length > 0 ? result.payload[0].sw_tipo_pedido : '';
        return result;
    }

    async consultaPedidoMultipleCliente(data:any){
        const result = await this.pcQuery.consultarPedidoMultipleCliente(data);
        if(result.error) throw result;
        return result;
    }


    async consultarPedidoMultipleCliente(data:any){
        const tipoPedido = await this.tipoPedido(data);
        data.swTipoPedido = tipoPedido.payload;
        const result = await this.consultaPedidoMultipleCliente(data);
        return result;
    }

    async consultarProductoDetalleCotizacion(numeroCotizacion:string|number, cotizacion: any){
        const result = await this.pcQuery.consultarProductoDetalleCotizacion(numeroCotizacion, cotizacion);
        if(result.error) throw result;
        return result;
    }


    async insercionDetalleCotizacion(cotizacion: any){
        const result = await this.pcQuery.insercionDetalleCotizacion(cotizacion);
        if(result.error) throw result;
        if(result.rowCount != 1) throw {error:true,  msg: 'Error al registrar el producto'};;
        return result;
    }


    async consultarDetalleCotizacion(numeroCotizacion: string|number, bodegaId: string, terminoBusqueda = '', bodegaOrigenId = '') {
        const result = await this.pcQuery.consultarDetalleCotizacion(numeroCotizacion, bodegaId, terminoBusqueda, bodegaOrigenId);
        if(result.error) throw result;
        return result;
    }

    async verificacionExistenciaPedido(numeroCotizacion: string|number) {
        const result = await this.pcQuery.verificacionExistenciaPedido(numeroCotizacion);
        if(result.error) throw result;
        return result;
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

        let filtroAvanzado:any = {filtroProducto: 1, tipo: 2, convencion: false};

        let bodega = { empresa_id: data.empresa, centro_utilidad_id: data.centro, bodega_id: data.bodega };

        let producto = await this.pcQuery.listarProductosClientes(data.empresaId, data.centroUtilidadId, data.bodegaId, data.contratoClienteId, data.tipoProductoId, data.tipoPedido, '0', '2', data.codigoProducto, filtroAvanzado, '1', bodega);
        if(producto.error) throw producto;
        if(producto.payload.length != 1)
            return ['El producto no fue encontrado'];
        producto = producto.payload[0];
        let response = this.validarDisponibilidadProducto(data, producto);
        if(adicional)
            return [response, producto];
        else
            return [response];

    }


    async validarDisponibilidadProducto(data:any, producto:any){
        //datos codigoProducto, empresaId, contratoId usuario_id tipo_id_tercero tercero_id


        if(producto.payload.length != 1)
            return 'El producto no fue encontrado';
        producto = producto.payload[0];
        if ((data.cantidadSolicitada > (data.cantidad + producto.cantidad_disponible)) ||
        //las dos lineas pretenden funcionar tanto en cotizaciones como en pedidos
        ((data.hasOwnProperty('cantidadPendiente') && data.cantidadPendiente > 0 && (data.cantidadPendiente + data.cantidadSolicitada) > producto.cantidad_disponible) || (data.hasOwnProperty('cantidadPendiente') && data.cantidadPendienteDespachar == 0)) ||
        (data.cantidad_solicitada > producto.cantidad_disponible || producto.cantidad_disponible === 0))
            return 'Ya no hay disponibilidad para este producto';

        let valUnidadMedidaProducto = await this.validarUnidadMedida(data.codigoProducto, data.cantidadSolicitada, data.swUnidadMedida);
        if(valUnidadMedidaProducto)
            return [valUnidadMedidaProducto];

        if(data.valor == true || data.valor == 'true'){
            if(producto.tiene_precio_pactado)
                return 'No se puede modidicar el precio debido a que tiene precio pactado';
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
        if(validacion[0])
            throw { msg: validacion[0] };

        let producto = validacion[1];
        if(!producto) throw {msg: 'Error al obtener el producto'};
        if(!(producto.estado === '1' || producto.estado === '4')) throw {msg: 'La cotizacion debe encontrarse activa o desaprobada por cartera'};

        //CAMBIAR
        data.observacion_cartera = '';

        let infoProducto = await this.productosController.pHelper.consultarPrecioReguladoProducto(data.empresa, data.codigoProducto, data.contratoClienteId);
        if(infoProducto.error) throw infoProducto;


        let validacionPrecio = this.__validarPrecioVenta(data.precioProducto, producto.sw_regulado, data.precio_regulado, data.costo_ultima_compra);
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


    async logActualizarSolicitudProducto(log){
        let result = await this.pcQuery.logActualizarSolicitudProducto(log);
        if(result.error) throw result;
        if(result.payload < 1) throw {error:true,  msg: 'No se realizo la actualizacion del log'};
        if(result.payload > 1) throw {error:true,  msg: 'Se realizo mas de una actualizacion del log'};
        return result;
    }

    async logAprobacionCotizacion(log){
        let result = await this.pcQuery.logAprobacionCotizacion(log);
        if(result.error) throw result;
        if(result.payload < 1) throw {error:true,  msg: 'No se realizo la actualizacion del log'};
        if(result.payload > 1) throw {error:true,  msg: 'Se realizo mas de una actualizacion del log'};
        return result;
    }


    async modificarDetalleCotizacion(data: any){
        const result = await this.pcQuery.modificarDetalleCotizacion(data);
        if(result.error) throw result;
        if(result.rowCount < 1) throw {error:true,  msg: 'Error al modificar el producto'};
        if(result.rowCount > 1) throw {error:true,  msg: 'Se presento un error ya que se actulizo mas de un producto'};
        return result;
    }

    async logConsultarExistenciaNumero(numero:any, tipo:any, pendiente:any){
        const result = await this.pcQuery.logConsultarExistenciaNumero(numero, tipo, pendiente);
        if(result.error) throw result;
        return result;
    }

    async logTrazabilidadVentas(log){
        let result = await this.pcQuery.logTrazabilidadVentas(log);
        if(result.error) throw result;
        if(result.payload < 1) throw {error:true,  msg: 'No se realizo el registro del log'};
        return result;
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



    async eliminacionProductoCotizacion(data: any) {
        const result = await this.pcQuery.eliminarProductoCotizacion(data);
        console.log('result ---- ***********************', result);
        if(result.error) throw result;
        if(result < 1) throw {msg: 'El producto ' + data.codigoProducto + ' no fue eliminado de la cotización'};
        if(result > 1) throw {msg: 'Se elimino mas de un producto de la cotización'};
        return {error: false, payload: true};
    }

    async updateObservacionCarteraCotizacion(cotizacion) {
        const result = await this.pcQuery.observacionCarteraCotizacion(cotizacion);
        if(result.error) throw result;
        if(result < 1) throw {msg: 'La observación cartera cotización ' + cotizacion.numeroCotizacion + ' no fue actulizada'};
        if(result > 1) throw {msg: 'Se actulizo mas de una observación'};
        return {error: false, payload: true};
    }

    async updateEstadoCotizacion(numeroCotizacion, estado) {
        const result = await this.pcQuery.modificarEstadoCotizacion(numeroCotizacion, estado);
        if(result.error) throw result;
        if(result < 1) throw {msg: 'La cotización ' + numeroCotizacion + ' no fue actulizada'};
        if(result > 1) throw {msg: 'Se actulizo mas de una cotización'};
        return {error: false, payload: true};
    }


    async validacionReguladoProductoCotizacion(data){
        const result = await this.pcQuery.validacionReguladoProductoCotizacion(data);
        console.log('result *************', result);
        if(result.payload.length <= 0) throw {msg: 'La lista de productos esta vacia'};
        let resp = [];
        result.payload.forEach( item => {
            resp = [...resp, ...this.validacionesRegulados(item, true)];
        })
        let texto = resp.join(', ');
        if(texto) throw {msg: texto};
        return {error: false, payload: texto};
    }


    validacionesRegulados(item, esCotizacion){
        let resp = [];
        let bis = `el producto ${item.codigo_producto}` + (esCotizacion ? ` en el ${item.empresa_id != item.empresa_origen_producto ? 'Destino' : 'Origen'},` : ``);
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

        let consultarEstadoCotizacion = await this.consultarEstadoCotizacion(data.numeroCotizacion);
        if(!(consultarEstadoCotizacion.payload.estado === '1' || consultarEstadoCotizacion.payload.estado === '4')) throw {msg: 'La cotizacion debe encontrarse activa o desaprobada por cartera'};

        let result = await this.eliminacionProductoCotizacion(data);
        return result;
    }


    //Pues que hayan varios metodos que utlicen este bloque de codigo por lo cual se separa para su reutilizacion
    async validarDetalleCotizacion(data:any, validar = true){
        let noDisponiblles: any[] = [];
        let noEncontrados: any[] = [];
        let productos: any = [];
        let detalle = await this.consultarDetalleCotizacion(data.numeroCotizacion, data.bodegaId);
        if(detalle.payload.length < 1) throw {msg: "La cotización no tiene productos"};
        detalle = detalle.payload;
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
        if(validar){
            let tercero = await this.tercerosController.TercerosHelper.obtenerClientePorId(data.tipoIdTercero, data.terceroId, data.empresaId);
            if(tercero.payload.length <= 0) throw {msg: 'tercero no encontrado'};

            let filtroAvanzado:any = { };
            productos = await this.listarProductosClientesbodega(data.empresaId, data.centroUtilidadId, data.bodegaId, tercero.payload[0].contrato_cliente_id, data.tipoProducto, data.tipoPedido, '5' , '', '', filtroAvanzado, 1, bods);
            productos = productos.payload;

            // console.log('detalle ***************************************', detalle)
            // console.log('productos ***************************************', productos)

            detalle.forEach(item => {
                let prod = productos.find(itm => item.codigo_producto == itm.codigo_producto && item.empresa_origen_producto == itm.empresa_id  && item.centro_utilidad_origen_producto == itm.centro_utilidad  && item.bodega_origen_producto == itm.bodega)
                if(prod){
                    if(prod.cantidad_disponible < item.cantidad_solicitada) noDisponiblles.push(item);
                } else noEncontrados.push(item);
            });

            if(noEncontrados.length > 0)
                throw {msg: 'No puedieron se identificados los siguiente productos: ' + noEncontrados.map(itm => `${itm.codigo_producto}`).join(', ')};
        }

        return {detalle, productos, noDisponiblles};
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
            let pedidos = await this.verificacionExistenciaPedido(data.numeroCotizacion);
            if(pedidos.payload.length) throw {msg: 'La cotizacion ya tiene peididos.'};
        }

        const result = await this.pcQuery.modificarEstadoCotizacion(data.numeroCotizacion, data.estado);
        let text = noDisponiblles.length ? ' ademas se le eliminaron los sgts productos por falta de dispobibilidad : ' + noDisponiblles.map(itm => itm.codigo_producto).join(', ') : '';
        if(result.error) throw {...result, msg: 'Se ha presentado un error al actulizar la cotizacion' + text};
        if(result.rowCount < 1) throw {error:true,  msg: 'Error al modificar el producto' + text};
        if(result.rowCount > 1) throw {error:true,  msg: 'Se presento un error ya que se actulizo mas de un producto'  + text};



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
        let detalle = await this.consultarDetalleCotizacion(data.numeroCotizacion, data.bodegaId);
        if(detalle.payload.length < 1) throw {msg: "La cotización no tiene productos"};
        detalle = detalle.payload;
        let totalValorProductos = detalle.reduce((accumulator, row) =>  accumulator + parseFloat(row.total), 0);
        let log = this.__parametrosLogs(data.numeroCotizacion, detalle.length, data.usuarioId, "Se solicita aprobacion", totalValorProductos, 0, 0);

        await this.updateEstadoCotizacion(data.numeroCotizacion, data.estado);
        await this.logTrazabilidadVentas(log);

        return {error: false, payload: true};

    }

    /**
        * +Descripcion: Generar las observaciones ingresadas por el area de cartera
        * @param {data} string : objeto con la informacion necesaria
        * @param {numeroCotizacion} string : numero de cotizacion de la cual se va a eliminar el producto
        * @param {contratoClienteId} string : contrto del cliente
        * @param {empresa} string : empresa del producto
        * @param {centro} string : centro de utlidad del producto
        * @param {bodega} string : bodega del producto
        * @returns {response {error: bool, payload: any[]}}
    */
     async observacionCarteraCotizacion(cotizacion:any){
        let paramLogExistencia = { numero: cotizacion.numeroCotizacion, tipo: '0', pendiente: 1};

        const ValidacionValorRegulado = await this.validacionReguladoProductoCotizacion(cotizacion);
        /*Se invoca la funcion encargada de traer los parametros para actualizar el estado de la corizacion a aprobado o denegado por cartera*/

        console.log('ValidacionValorRegulado', ValidacionValorRegulado);

        let tercero = await this.tercerosController.obtenerClientePorId(cotizacion.tipoIdTercero, cotizacion.terceroId);
        if(tercero.payload.length <= 0) throw {msg: 'tercero no encontrado'}
        if(tercero.payload[0].tipo_bloqueo_id !== '1') throw {msg: 'El cliente seleccionado se encuentra bloqueado o inactivo'};

        this.updateObservacionCarteraCotizacion(cotizacion);


        let consultaLogs = await this.logConsultarExistenciaNumero(cotizacion.numeroCotizacion, 0, 1);
        console.log('consultaLogs' , consultaLogs);
        if(consultaLogs.payload.length > 0){
            let log = this.__parametrosLogs(cotizacion.numeroCotizacion, cotizacion.productos, cotizacion.usuarioId, cotizacion.observacionCartera, cotizacion.total, 0, cotizacion.aprobado_cartera === 1 ? 1 : 2);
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




}

export default PedidosClienteHelper;
