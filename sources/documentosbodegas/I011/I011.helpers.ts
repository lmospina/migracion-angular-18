import Global from '../../../global_helpers/global.helpers';
import { glob } from '../../../global_helpers/glob';
import I011Query from './I011.query';
import documentosBodegasHelpers from '../documentosBodegas.helpers';

class I011Helper {

    Glb: Global;
    I011Query: I011Query;
    docBodHelpers: documentosBodegasHelpers;
    
    constructor() {
        this.Glb = new Global();
        this.I011Query= new I011Query();
        this.docBodHelpers = new documentosBodegasHelpers();
    }

    async eliminarGetDocTemporal(obj:any, trxn = null){
        let trx = trxn ? trxn : await this.I011Query.knex.transaction();
        glob.trx = trx;

        let parametros = {
            docTmpId: obj.doc_tmp_id,
            numero: obj.numero,
            prefijo: obj.prefijo,
            cantidad: 0,
            usuarioId: obj.usuarioId,
            listado: obj.listado
        }

        await this.I011Query.eliminarDocumentoTemporal_d(parametros, trx)

        await this.I011Query.eliminarDocumentoTemporal(parametros, trx)

        await this.I011Query.eliminarMovimientoDevolucionFarmacia(parametros, trx)

        await this.I011Query.updateAllMovimientoD(parametros, trx)

        // if(!trxn) trx.rollback();
        if(!trxn) trx.commit();
        
        return parametros
    }

}
export default I011Helper;