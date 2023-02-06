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

    async listarCotizaciones(empresaId: string,bodegaId: string, fechaInicial:string, fechaFinal:string, terminoBusqueda: string, tipoBusqueda: number,pagina:number, estadoCotizacion?:number){
        const result = await this.pcQuery.listarCotizaciones(empresaId, bodegaId, fechaInicial, fechaFinal, terminoBusqueda, tipoBusqueda, pagina, estadoCotizacion)
        .then(resultado =>{
            return resultado;
        }).catch(err => {
            throw {error:true, payload:err};
        })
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
    async listarProductosClientes(empresaId:string, centroUtilidadId:string, bodegaId:string, contratoClienteId:string, tipoProducto:string,tipoPedido: string,tipoBusqueda:string, tipoFiltro:string, terminoBusqueda:string, filtroAvanzado: any, pagina:string|number, numeroCotizacion?:string|number){
        let generadoEnOtraBodega: boolean = false;
        let productos = [];

        if(numeroCotizacion){
            const generadoCosmitet = await this.generadoEnCosmitet(numeroCotizacion);
            if(generadoCosmitet.error) throw generadoCosmitet;
            generadoEnOtraBodega = generadoCosmitet.payload;
        }

        let bodegasPedidos = await this.listarBodegasPedidos({sw_modulo: '1'});
        if(bodegasPedidos.error) throw bodegasPedidos;
        bodegasPedidos = bodegasPedidos.payload;

        if(tipoPedido === '0' || generadoEnOtraBodega){
            bodegasPedidos = [];
            bodegasPedidos [0] = {
                empresa_id: empresaId,
                centro_utilidad_id: centroUtilidadId,
                bodega_id: bodegaId,
                orden: 1
            };

        }

        let reponse = bodegasPedidos.map(async bodega => {
            //const response = await this.pcQuery.listarProductosClientes(empresaId, centroUtilidadId, bodegaId, contratoClienteId, tipoProducto, tipoPedido, tipoBusqueda, tipoFiltro, terminoBusqueda, filtroAvanzado, pagina, bodega);
            return await this.pcQuery.listarProductosClientes(empresaId, centroUtilidadId, bodegaId, contratoClienteId, tipoProducto, tipoPedido, tipoBusqueda, tipoFiltro, terminoBusqueda, filtroAvanzado, pagina, bodega);
        });

        console.log('response **************************************************************************************************', reponse);

        return Promise.all(reponse).then(async proms => {
            await proms.forEach((resultado) => {
                if(!resultado.error)
                    productos = [...productos, ...resultado.payload];
            })
            console.log(' ************', productos[0]);
            return {error: false, payload: productos}
          }).catch(err => {
                throw 'error' in err ? err : {error:  true, payload: err};
          });



    }

    /**
        * +Descripcion: Hace todas las vadiciones para verificar si un pedido cumple y puede ser agregado a
        * @param {data} string : objeto con la informacion necesaria
        * @param {codigoProducto} string : el codigo del producto a verificar
        * @param {contratoClienteId} string : contrto del cliente
        * @param {cantidadSolicitada} string : cantidad solicitada
        * @param {iva} string : procentaje de iva del producto
        * @param {tipoIdTercero} string : tipo id tercero
        * @param {swUnidadMedida} string : Especifica si se valida la unidad medida 0=no 1=si
        * @param {tipoPedido} string : 0=individual 1=multiple
        * @param {tipoProductoId} string : id del tipo del producto
        * @param {terceroId} {}any i identificacion  del tercero
        * @param {empresa} stringnumber : empresa del producto
        * @param {centro} stringnumber : centro de utlidad del producto
        * @param {bodega} stringnumber : bodega del producto
        * @param {precioProducto} stringnumber : el precio del producto sin iva
        * @param {precioVentaIva} stringnumber : el precio del producto con iva (en caso de que tenga)
        * @returns {response {error: bool, payload: any[]}}
    */
    async validarViabilidadProducto(data:any){
        //datos codigoProducto, empresaId, contratoId usuario_id tipo_id_tercero tercero_id

        //let data:any = req.query;

        let bodegasPedidos = await this.listarBodegasPedidos({sw_modulo: '1'});
        if(bodegasPedidos.error) throw bodegasPedidos;
        bodegasPedidos = bodegasPedidos.payload;


        let valUnidadMedidaProducto = await this.productosController.validarUnidadMedidaProducto(data.codigoProducto, data.cantidadSolicitada);
        if(valUnidadMedidaProducto.error) throw valUnidadMedidaProducto;
        if(valUnidadMedidaProducto.payload.lenght < 0 || (valUnidadMedidaProducto.payload.lenght > 0 && (valUnidadMedidaProducto.payload[0].valido === '1' || data.swUnidadMedida === '1')))
            throw {msg: 'La cantidad no corresponde a la unidad de medida'};

        let filtroAvanzado:any = {
            filtroProducto: 0,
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
        if(producto.payload.length <= 0)
            throw {msg: 'El producto no fue encontrado'};
        if(data.cantidadSolicitada > producto.payload[0]?.cantidad_disponible)
            throw {msg: 'Ya no hay disponibilidad para este producto'};
        if(producto.tiene_precio_pactado && parseFloat(data.precioProducto) > parseFloat(producto.precio_producto))
            throw {msg: 'Supera el precio pactado'};

        let tercero = await this.tercerosController.obtenterClientePorId(data.tipoIdTercero, data.terceroId);
        if(tercero.error) throw tercero;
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

        let validacion = this.__validarPrecioVenta(data.precioVentaIva, data.precioProducto, producto.sw_regulado, data.precio_regulado, data.costo_ultima_compra, 1, valiidarCosto);
        if(validacion.valido != true)
            throw {msg: validacion.msj || 'Error al validar el precio venta'};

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
    __validarPrecioVenta(precioVentaIva, precioProducto, swRegulado, precioRegulado, costoCompra, tipo, validarCosto = true) {
        //precioVentaIva precio_producto sw_regulado  precioRegulado precioPactado costoCompra1
        var precioVenta;
        if (tipo === 0) {
            precioVenta = Number(precioVentaIva);
        } else {
            precioVenta = Number(precioProducto);
        }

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
        let tercero = await this.tercerosController.obtenterClientePorId(cotizacion.clienteSeleccionado.tipo_id_tercero, cotizacion.clienteSeleccionado.tercero_id);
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

}

export default PedidosClienteHelper;
