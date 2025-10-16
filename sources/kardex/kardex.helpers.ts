import Error from '../../global_helpers/error/error.helpers';
import { promisify } from 'util';
import Global from '../../global_helpers/global.helpers';
import KardexQuery from './kardex.query'
import { glob } from '../../global_helpers/glob';
import { Console } from 'console';
import cnst from '../../lib/Constants'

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

    async actualizarProductosUbicaciones(obj: any, trxn = null) {
        const idsCosmitet = cnst.IDENTIFICADORES_EMPRESA.COSMITET
        const idsDuana = cnst.IDENTIFICADORES_EMPRESA.DUANA

        const isCosmitet = (empresaId) => empresaId === idsCosmitet.ID;
        const getAdditionalObj = (obj) => ({
            ...obj,
            empresaId: isCosmitet(obj.empresaId) ? idsDuana.ID : idsCosmitet.ID,
            centroUtilidadId: isCosmitet(obj.empresaId) ? idsDuana.CENTRO_UTILIDAD : idsCosmitet.CENTRO_UTILIDAD,
            bodegaId: isCosmitet(obj.empresaId) ? idsDuana.BODEGA : idsCosmitet.BODEGA,
        });

        // let trx = trxn ? trxn : await this.KardexQuery.knex.transaction();
        // glob.trx = trx;
        let trx = await this.Global.crearTrx(trxn);
        try {
            let result = await this.KardexQuery.validarProducto(obj);
            console.log("validarProducto helpers ---------------- ", result);

            if (result.length <= 0) {
                await this.KardexQuery.insertarProductoTorreCantidad(obj, trx);
                await this.KardexQuery.actualizarProductosUbicaciones(obj, trx);

                // Inserción adicional condicional para bodegas Duana y Cosmitet
                if (obj.empresaId === idsCosmitet.ID || obj.empresaId === idsDuana.ID) {
                    let additionalObj = getAdditionalObj(obj);

                    //Se obtiene el id de la torre producto para la actualización en la empresa secundaria
                    let idTorreProducto = await this.KardexQuery.obtenerIdTorreProducto(additionalObj, trx)
                    additionalObj.id_param_torreproducto = idTorreProducto[0].id_param_torreproducto;

                    await this.KardexQuery.insertarProductoTorreCantidad(additionalObj, trx);
                    await this.KardexQuery.actualizarProductosUbicaciones(additionalObj, trx);
                }
            } else {
                await this.KardexQuery.actualizarProductoCantidad(obj, trx);
                await this.KardexQuery.actualizarProductosUbicaciones(obj, trx);

                // Inserción adicional condicional para bodegas Duana y Cosmitet
                if (obj.empresaId === idsCosmitet.ID || obj.empresaId === idsDuana.ID) {
                    let additionalObj = getAdditionalObj(obj);

                    let idTorreProducto = await this.KardexQuery.obtenerIdTorreProducto(additionalObj, trx)
                    additionalObj.id_param_torreproducto = idTorreProducto[0].id_param_torreproducto;

                    await this.KardexQuery.actualizarProductoCantidad(additionalObj, trx);
                    await this.KardexQuery.actualizarProductosUbicaciones(additionalObj, trx);
                }
            }

            if (!trxn) await trx.commit();
        } catch (error) {
            if (!trxn) await trx.rollback();
            throw error;
        }
    }

    async insertarProductoUbicacion(obj: any, trxn = null) {
        const idsCosmitet = cnst.IDENTIFICADORES_EMPRESA.COSMITET
        const idsDuana = cnst.IDENTIFICADORES_EMPRESA.DUANA
        // let trx = trxn ? trxn : await this.KardexQuery.knex.transaction();
        // glob.trx = trx;
        let trx = await this.Global.crearTrx(trxn);

        try {
            let result = await this.KardexQuery.validaProductos(obj);
            if (result.length > 0) {

                let result1 = await this.KardexQuery.insertarProductoUbicacion(obj, trx);
                obj['id_param_torreproducto'] = result1[0].id_param_torreproducto;
                await this.KardexQuery.insertarProductoTorreCantidad(obj, trx);
                // Inserción adicional condicional para bodegas Duana y Cosmitet
                if (obj.empresaId === idsCosmitet.ID || obj.empresaId === idsDuana.ID) {
                    const isCosmitet = obj.empresaId === idsCosmitet.ID;

                    let additionalObj = {
                        ...obj,
                        empresaId: isCosmitet ? idsDuana.ID : idsCosmitet.ID,
                        centroUtilidadId: isCosmitet ? idsDuana.CENTRO_UTILIDAD : idsCosmitet.CENTRO_UTILIDAD,
                        bodegaId: isCosmitet ? idsDuana.BODEGA : idsCosmitet.BODEGA,
                    };

                    let result2 = await this.KardexQuery.insertarProductoUbicacion(additionalObj, trx);
                    additionalObj['id_param_torreproducto'] = result2[0].id_param_torreproducto;

                    await this.KardexQuery.insertarProductoTorreCantidad(additionalObj, trx);
                }

            } else {
                if (!trxn) await trx.rollback();
                throw { msg: 'El codigo producto no existe en el inventario' };
            }

            if (!trxn) await trx.commit();
        } catch (error) {
            if (!trxn) await trx.rollback();
            throw error;
        }
    }


}

export default KardexHelper;
