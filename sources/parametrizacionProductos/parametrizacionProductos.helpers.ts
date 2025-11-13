import ParametrizacionProductosQuery from './parametrizacionProductos.query';
import Error from '../../global_helpers/error/error.helpers';
import TercerosController from '../terceros/terceros.controller';
import Redis from '../../config/redis';
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const { promisify } = require('util');
import Global from '../../global_helpers/global.helpers';
import { resourceLimits } from 'worker_threads';
import { glob } from '../../global_helpers/glob';
import { columnsByPinArr } from '@swimlane/ngx-datatable';

class ParametrizacionProductosHelper {
    ParametrizacionProductosQuery: ParametrizacionProductosQuery;
    Error: Error;
    redis_client:any;
    token_expiration:any;
    clave_temporal_expiracion:any;
    ttl:any;
    Global: any;

    constructor() {
        this.ParametrizacionProductosQuery = new ParametrizacionProductosQuery();
        this.Error = new Error();
        this.redis_client = new Redis().redis_client;
        this.token_expiration = 60 * 60; //(1 hora (el valor es en segundos))
        this.clave_temporal_expiracion = 60 * 3;//3 minuto;
        this.ttl = promisify(this.redis_client.ttl).bind(this.redis_client);
        this.Global = new Global();
    }

    tcrsCtl(): TercerosController { return new TercerosController(); }


    //, tipoBusqueda: string
    async listarContratos(empresaId: string,bodegaId: string, terminoBusqueda: string, tipoBusqueda: number,obj: any){
        // console.log('listarContratos helpers==============================================================>', obj);
      const result = await this.ParametrizacionProductosQuery.listarContratos(empresaId, bodegaId,terminoBusqueda, tipoBusqueda, obj)
      .then(resultado =>{
          return resultado;
      }).catch(err => {
          throw {error:true, payload:err};
      })
      return result;
    }

    async listarVendedor(data) {
        const result = await this.ParametrizacionProductosQuery.listarVendedor(data)
        if(result.error) throw result;
        return result.payload;
    }

    async listadoProductosContrato(data): Promise<any[]> {
        // console.log("Listar productos.................helper", data);
        try {
            const result = await this.ParametrizacionProductosQuery.listadoProductosContrato(data);
    
            // Mapeamos cada producto para cambiar el valor de sw_requiereautorizacion_despachospedidos
            const resultadosTransformados = result.map(producto => {
                if (producto.requiere_autorizacion === '0') {
                    producto.requiere_autorizacion = 'No';
                } else {
                    producto.requiere_autorizacion = 'Si';
                }
                return producto; // Retornamos el producto modificado
            });
    
            return resultadosTransformados;
        } catch (err) {
            throw {error: true, payload: err};
        }
    }

    async listarProductosAgregar(obj){
        
        try {
            const result = await this.ParametrizacionProductosQuery.listarProductosAgregar(obj);
    
            // Mapeamos cada producto para cambiar el valor de sw_requiereautorizacion_despachospedidos
            const resultadosTransformados = result.map(producto => {
                if (producto.requiere_autorizacion === '0') {
                    producto.requiere_autorizacion = 'No';
                } else {
                    producto.requiere_autorizacion = 'Si';
                }

                

                return producto; // Retornamos el producto modificado
            });
    
            return resultadosTransformados;
        } catch (err) {
            throw {error: true, payload: err};
        }
    }

    async listarTercero(obj){
        const result = await this.ParametrizacionProductosQuery.listarTercero(obj);
        return result;
    }

    async verificarEstado(obj){
        const result = await this.ParametrizacionProductosQuery.verificarEstado(obj);
        return result;
    }

    async unidadNegocioActual(obj){

        // console.log('obj unidadNegocioActual ----------------->>', obj);
        
        const result = await this.ParametrizacionProductosQuery.unidadNegocioActual(obj);
        return result;
    }

    async unidadNegocio(obj){

        // console.log('obj unidadNegocio ----------------->>', obj);
        
        const result = await this.ParametrizacionProductosQuery.unidadNegocio(obj);
        return result;
    }

    async actualizarContrato(obj, trxn = null){

        // let trx = trxn ? trxn : await this.ParametrizacionProductosQuery.knex.transaction();
        // glob.trx = trx;

        const result = await this.ParametrizacionProductosQuery.actualizarContrato(obj, trxn);
        
        // if(!trxn) trx.rollback();
        // if(!trxn) trx.commit();
        return result;
    }

    // async eliminarProductoTemporal(obj, trxn = null){
    //     let trx = trxn ? trxn : await this.T001Query.knex.transaction()
    //     glob.trx = trx

    //     let dcbQry:documentosBodegasQuery = this.dcbQry()

    //     await dcbQry.deleteProductoMovTem(obj, trx)

    //     // if(!trxn) trx.rollback()
    //     if(!trxn) trx.commit()

    //     return 
    // }

    async agregarProducto(obj, trxn = null){
        
        // console.log('obj en agregarProducto helpers ++++++++++++++++', obj);

        // let trx = trxn ? trxn : await this.ParametrizacionProductosQuery.knex.transaction();
        // glob.trx = trx;

        const result = await this.ParametrizacionProductosQuery.agregarProducto(obj, trxn);

        // if(!trxn) trx.rollback();
        // if(!trxn) trx.commit();
        return result;
    }

    async modificarEstado(obj, trxn = null){
        // console.log('modificarEstado obj ---------> ',obj);

        // let trx = trxn ? trxn : await this.ParametrizacionProductosQuery.knex.transaction();
        // glob.trx = trx;
        
        const result = await this.ParametrizacionProductosQuery.modificarEstado(obj, trxn);

        // if(!trxn) trx.rollback();
        // if(!trxn) trx.commit();
        return result;
    }

    async agregarProductoFile(obj, trxn = null){
        // console.log('obj en agregarProductoFileeeee helpers ---******-----------------', obj);
        
        // let trx = trxn ? trxn : await this.ParametrizacionProductosQuery.knex.transaction();
        // glob.trx = trx;

        const result = await this.ParametrizacionProductosQuery.agregarProducto(obj, trxn);

        // if(!trxn) trx.rollback();
        // if(!trxn) trx.commit();
        return result;
    }

    async actualizarPrecioPactado(obj, trxn = null){

        // let trx = trxn ? trxn : await this.ParametrizacionProductosQuery.knex.transaction();
        // glob.trx = trx;

        const result = await this.ParametrizacionProductosQuery.actualizarPrecioPactado(obj, trxn);

        // if(!trxn) trx.rollback();
        // if(!trxn) trx.commit();
        return result;
    }

    async removeAllProducts(obj, trxn = null){
        // let trx = trxn ? trxn : await this.ParametrizacionProductosQuery.knex.transaction();
        // glob.trx = trx;

        const result = await this.ParametrizacionProductosQuery.removeAllProducts(obj, trxn);

        // if(!trxn) trx.rollback();
        // if(!trxn) trx.commit();
        return result;
    }

    async removeProduct(obj, trxn = null){
        // let trx = trxn ? trxn : await this.ParametrizacionProductosQuery.knex.transaction();
        // glob.trx = trx;

        const result = await this.ParametrizacionProductosQuery.removeProduct(obj, trxn);
        // if(!trxn) trx.rollback();
        // if(!trxn) trx.commit();
        return result;
    }

    async crearContrato(obj, trxn = null){

        // let trx = trxn ? trxn : await this.ParametrizacionProductosQuery.knex.transaction();
        // glob.trx = trx;

        // console.log('----------- ENTRE A crearContrato EN HELPERS -----------', obj);
        

        const result = await this.ParametrizacionProductosQuery.crearContrato(obj, trxn);

        // if(!trxn) trx.rollback();
        // if(!trxn) trx.commit();
        return result;
    };
}

export default ParametrizacionProductosHelper;
