import Error from '../../global_helpers/error/error.helpers';
import { promisify } from 'util';
import Global from '../../global_helpers/global.helpers';
import KardexQuery from './kardex.query'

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

}

export default KardexHelper;