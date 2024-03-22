import Global from '../../../global_helpers/global.helpers';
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


}
export default I011Helper;