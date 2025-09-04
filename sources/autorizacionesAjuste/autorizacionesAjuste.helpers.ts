import autorizacionesAjusteQry from './autorizacionesAjuste.query';
import Global from '../../global_helpers/global.helpers';
import pedidosFarmaciasHelper from '../pedidosFarmacias/pedidosFarmacias.helpers';
import { glob } from '../../global_helpers/glob';;


export default  class AutorizacionesAjusteHlp {

    query: autorizacionesAjusteQry;
    Glb: Global;
    readonly PEDIDOCLIENTES = '0';
    readonly PEDIDOFARMACIAS = '1';


    constructor() {
        this.query = new autorizacionesAjusteQry();
        this.Glb = new Global();
    }

    psfsHlp(): pedidosFarmaciasHelper { return new pedidosFarmaciasHelper(); }

    async obtenerDocumentosPorAutorizar(parametros){
        // let trx = await this.query.knex.transaction();
        try {
            await this.query.obtenerDocumentosPorAutorizar(parametros);
            // trx.commit()
        }catch (error) {
            // trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

    async obtenerPermisoAutorizacionAjuste(parametros){
        // let trx = await this.query.knex.transaction();
        try {
            await this.query.obtenerPermisoAutorizacionAjuste(parametros);
            // trx.commit()
        }catch (error) {
            // trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

    async autorizarDocumento(parametros){
        // let trx = await this.query.knex.transaction();
        try {
            await this.query.autorizarDocumento(parametros);
            // trx.commit()
        }catch (error) {
            // trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

    async consultarItemsDocumento(parametros){
        // let trx = await this.query.knex.transaction();
        try {
            await this.query.consultarItemsDocumento(parametros);
            // trx.commit()
        }catch (error) {
            // trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

}
