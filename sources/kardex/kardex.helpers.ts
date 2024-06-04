import Error from '../../global_helpers/error/error.helpers';
import { promisify } from 'util';
import Global from '../../global_helpers/global.helpers';
import KardexQuery from './kardex.query'
import { glob } from '../../global_helpers/glob';

class KardexHelper {
    Error: Error;
    Global: any;
    KardexQuery: KardexQuery

    constructor() {
        this.KardexQuery = new KardexQuery();
        this.Error = new Error();
        this.Global = new Global();
    }

    async listarEmpresas(){
        const result = await this.KardexQuery.listarEmpresas();
        if(result.error) throw result;
        if(result.payload.length <= 0) throw {error:true,  msg: 'No hay empresas'}
        return result;
    }

    async listarCentrosUtilidadEmpresa(obj:any){
        const result = await this.KardexQuery.listarCentrosUtilidadEmpresa(obj);
        if(result.error) throw result;
        if(result.payload.length <= 0) throw {error:true,  msg: 'No hay centros de utilidad para la empresa seleccionada'}
        return result;
    }

    async listarBodegasEmpresa(obj:any){
        const result = await this.KardexQuery.listarBodegasEmpresa(obj);
        if(result.error) throw result;
        if(result.payload.length <= 0) throw {error:true,  msg: 'No hay bodegas para la empresa y centro de utilidad seleccionado '}
        return result;
    }

    async listarExistenciasProducto(obj:any){
        const result = await this.KardexQuery.listarExistenciasProducto(obj);
        if(result.error) throw result;
        if(result.payload.length <= 0) throw {error:true,  msg: 'No hay existencias de productos'}
        return result;
    }

    async listarHomologacionProductos(obj:any){
        const result = await this.KardexQuery.listarHomologacionProductos(obj);
        if(result.error) throw result;
        if(result.payload.length <= 0) throw {error:true,  msg: 'No hay homologacion productos'}
        return result;
    }

    async listarProductosMovimientos(obj:any){
        const result = await this.KardexQuery.listarProductosMovimientos(obj);
        if(result.error) throw result;
        if(result.payload.length <= 0) throw {error:true,  msg: 'No hay movimientos productos'}
        return result;
    }

    async consultarExistenciasProducto(obj:any){
        const result = await this.KardexQuery.consultarExistenciasProducto(obj);
        if(result.error) throw result;
        if(result.payload.length <= 0) throw {error:true,  msg: 'No existen lotes para el producto seleccionado'}
        return result;
    }

    async actualizarExistenciasProductos(obj:any){
        const result = await this.KardexQuery.actualizarExistenciasProductos(obj);
        if (result.error) {
            return result
        }else{
            return result
        }
    }
    
    async listarMovimientosLogs(obj:any){
        const result = await this.KardexQuery.listarMovimientosLogs(obj);
        if(result.error) throw result;
        if(result.payload.length <= 0) throw {error:true,  msg: 'No existen logs para el producto seleccionado'}
        return result;
    }

    async guardarExistenciaBodega(obj:any){
        const result = await this.KardexQuery.guardarExistenciaBodega(obj);
        if (result.error) {
            return result
        }else{
            return result
        }
    }

    async listarMovimientosProductos(obj:any){
        const result = await this.KardexQuery.listarMovimientosProductos(obj);
        if (result.error) {
            return result
        }else{
            return result
        }
    }

    async actualizarProductosUbicaciones(obj: any, trxn = null){
        let trx = trxn ? trxn : await this.KardexQuery.knex.transaction();
        glob.trx = trx;

        let result = await this.KardexQuery.validarProducto(obj)
        console.log("validarProducto helpers ---------------- ", result);

        if (result.length <= 0) {
            let result1 = await this.KardexQuery.insertarProductoTorreCantidad(obj, trx)
            let result2 = await this.KardexQuery.actualizarProductosUbicaciones(obj, trx)
        }else{
            let result1 = await this.KardexQuery.actualizarProductoCantidad(obj, trx)
            let result2 = await this.KardexQuery.actualizarProductosUbicaciones(obj, trx)
        }

        // if(!trxn) trx.rollback();
        if(!trxn) trx.commit();
    }

    async insertarProductoUbicacion(obj: any, trxn = null){
        let trx = trxn ? trxn : await this.KardexQuery.knex.transaction();
        glob.trx = trx;

        let result = await this.KardexQuery.validaProductos(obj)

        if (result.length > 0) {
            let result = await this.KardexQuery.insertarProductoUbicacion(obj, trx)
            obj['id_param_torreproducto'] = result[0].id_param_torreproducto
            await this.KardexQuery.insertarProductoTorreCantidad(obj, trx)
        }else{
            if(!trxn) trx.rollback();
            throw {msg: 'El codigo producto no existe en el inventario'};
        }
        
        if(!trxn) trx.commit();
    }
}

export default KardexHelper;