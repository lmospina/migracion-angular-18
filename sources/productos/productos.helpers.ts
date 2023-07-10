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


    async consultarStockProducto(empresaId: string, bodegaId: string, codigoProducto: string, filtro: any, validar = false){
        const result = await this.pQuery.consultarStockProducto(empresaId, bodegaId, codigoProducto, filtro);
        if(result.error) throw result;
        if(validar){
            if(result.payload.length <= 0) throw {error:true,  msg: 'El producto no fue encontrado.'};
        }
        return result.payload;
    }

    async consultarStockProductos(str: string, filtro: any, validar = false){
        const result = await this.pQuery.consultarStockProductos(str, filtro);
        if(result.error) throw result;
        if(validar){
            if(result.payload.length <= 0) throw {error:true,  msg: 'No se encontro el el stock de ninguno de los productos.'};
        }
        return result.payload;
    }


    async consultarStockProductoFarmacia(empresaId: string, codigoProducto: string, validar = false){
        const result = await this.pQuery.consultarStockProductoFarmacia(empresaId, codigoProducto);
        if(result.error) throw result;
        if(validar){
            if(result.payload.length <= 0) throw {error:true,  msg: 'El producto no fue encontrado.'};
        }
        return result.payload;
    }

    async consultarStockProductosFarmacia(empresaId: string, str: string, validar = false){
        const result = await this.pQuery.consultarStockProductoFarmacia(empresaId, str);
        if(result.error) throw result;
        if(validar){
            if(result.payload.length <= 0) throw {error:true,  msg: 'No se encontro el el stock de ninguno de los productos.'};
        }
        return result.payload;
    }



}

export default ProductosHelper;
