import SeparacionPedidosQuery from './separacionPedidos.query';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import PedidosClienteController from './../pedidosCliente/pedidosCliente.controller';
import PedidosFarmaciasController from './../pedidosFarmacias/pedidosFarmacias.controller';



class SeparacionPedidosHelper {
    snpsQry: SeparacionPedidosQuery;
    Err: Error;
    Glb: Global;

    constructor() {
        this.snpsQry = new SeparacionPedidosQuery();
        this.Err = new Error();
        this.Glb = new Global();
    }

    psfsCtl(): PedidosFarmaciasController { return new PedidosFarmaciasController(); }
    pscsCtl(): PedidosClienteController { return new PedidosClienteController(); }



}

export default SeparacionPedidosHelper;
