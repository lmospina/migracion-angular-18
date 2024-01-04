import pnpsQry from './parametrizacionProductos.query';
import Error from '../../global_helpers/error/error.helpers';
import TercerosController from '../terceros/terceros.controller';
import Redis from '../../config/redis';
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const { promisify } = require('util');
import Global from '../../global_helpers/global.helpers';

class ParametrizacionProductosHelper {
    pnpsQry: pnpsQry;
    Error: Error;
    Global: any;

    constructor() {
      this.pnpsQry = new pnpsQry();
      this.Error = new Error();
      this.Global = new Global();
    }

    tcrsCtl(): TercerosController { return new TercerosController(); }


    //, tipoBusqueda: string
    async listarContratos(empresaId: string,bodegaId: string, terminoBusqueda: string){
        //, tipoBusqueda
      const result = await this.pnpsQry.listarContratos(empresaId, bodegaId,terminoBusqueda)
      .then(resultado =>{
          return resultado;
      }).catch(err => {
          throw {error:true, payload:err};
      })
      return result;
    }

    async listarVendedor(data) {
        const result = await this.pnpsQry.listarVendedor(data)
        if(result.error) throw result;
        return result.payload;
    }

    async listadoProductosContrato(data){
        console.log("Listar productos.................helper");
        const result = await this.pnpsQry.listadoProductosContrato(data)
        if(result.error) throw result;
        return result.payload;
    }

}

export default ParametrizacionProductosHelper;
