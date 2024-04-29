import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import { glob } from '../../global_helpers/glob';

class notasProveedoresHelper {
    Err: Error;
    Glb: Global;

    constructor() {
        // this.vdQry = new ValidacionDespachosQuery()
        // this.trcQry = new TercerosQuery()
        // this.pdfQry = new PedFarmaciaQuery()
        // this.pdcQry = new PedClienteQuery()
        // this.bdcQry = new bodegasDocumentoQuery()
        this.Err = new Error()
        this.Glb = new Global()
    }
}

export default notasProveedoresHelper;