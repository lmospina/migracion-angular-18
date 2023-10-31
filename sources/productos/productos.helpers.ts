import ProductosQuery from './productos.query';
import Error from '../../global_helpers/error/error.helpers';
import Redis from '../../config/redis';
import Global from '../../global_helpers/global.helpers';


class ProductosHelper {
    pQuery: ProductosQuery;
    Error: Error;
    redis_client:any;
    token_expiration:any;
    clave_temporal_expiracion:any;
    ttl:any;
    Global: any;

    constructor() {
        this.pQuery = new ProductosQuery();
        this.Error = new Error();
        this.Global = new Global();
    }

    async validarUnidadMedidaProducto(codigo_producto: string, cantidad: number){
        const result = await this.pQuery.validarUnidadMedidaProducto(codigo_producto, cantidad)
        .then(resultado =>{
            return resultado;
        }).catch(err => {
            throw {error:true, payload:err};
        })
        return result;
    }

    async consultarPrecioReguladoProducto(empresaId: string, codigoProducto: string, contratoId: number | string, consolidado = false, terminoBusqueda = ''){
        const result = await this.pQuery.consultarPrecioReguladoProducto(empresaId, codigoProducto, contratoId, consolidado, terminoBusqueda)
        .then(resultado =>{
            return resultado;
        }).catch(err => {
            throw {error:true, payload:err};
        })
        return result;
    }


    async validarProducto(codigoProducto: string, especial = false){
        const result = await this.pQuery.validarProducto(codigoProducto, especial);
        if(result.error) throw result;
        return result.payload;
    }

    async validarProductoConValidacion(codigoProducto: string, validar = true){
        const result = await this.pQuery.validarProducto(codigoProducto);
        if(result.error) throw result;
        if(result.payload.length <= 0) throw {error:true,  msg: 'El producto no fue encontrado.'};
        return result.payload;
    }

    async __consultarStockProducto(empresaDestinoId,bodegaDestinoId, productos){
        console.log('empresaDestinoId :::::::::::::', empresaDestinoId);
        console.log('bodegaDestinoId :::::::::::::', bodegaDestinoId);
        console.log('productos :::::::::::::', productos);
        let stockProductos = await this.pQuery.consultarStockProductos(empresaDestinoId, bodegaDestinoId, productos.map(item => `'${item.codigo_producto}'`).join(','), {activo: false});
        console.log('stockProductos :::::::::::::', stockProductos);
        productos.forEach(_producto => {
            let _productoStock = stockProductos.find(item => item.codigo_producto == _producto.codigo_producto);
            _producto.total_existencias_farmacias = (_productoStock && _productoStock?.existencia !== null) ? parseInt(_productoStock.existencia) : 0;
            _producto.en_farmacia_seleccionada = (_productoStock && _productoStock?.existencia !== null) ? true : false;
        })
        return productos;
    }



}

export default ProductosHelper;
