import FacturacionDespachosQry from './facturacionDespachos.query';
import Global from '../../global_helpers/global.helpers';
// import pedidosFarmaciasHelper from '../pedidosFarmacias/pedidosFarmacias.helpers';
import PedidosClienteHlp from '../pedidosCliente/pedidosCliente.helpers';
import { glob } from '../../global_helpers/glob';;


export default  class FacturacionDespachosHlp {

    fndsQry: FacturacionDespachosQry;
    Glb: Global;

    constructor() {
        this.fndsQry = new FacturacionDespachosQry();
        this.Glb = new Global();
    }

    pscsHlp(): PedidosClienteHlp { return new PedidosClienteHlp(); }
    // psfsHlp(): pedidosFarmaciasHelper { return new pedidosFarmaciasHelper(); }



}
