import SeparacionPedidosQuery from './separacionPedidos.query';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import PedidosClienteController from './../pedidosCliente/pedidosCliente.controller';
import PedidosFarmaciasController from './../pedidosFarmacias/pedidosFarmacias.controller';
import E008Controller from './../documentosbodegas/E008/E008.controller';


class SeparacionPedidosHelper {
    spQuery: SeparacionPedidosQuery;
    Err: Error;
    Glb: Global;
    pcController: PedidosClienteController;
    pfController: PedidosFarmaciasController;
    e008Controller: E008Controller;

    constructor() {
        this.spQuery = new SeparacionPedidosQuery();
        this.Err = new Error();
        this.Glb = new Global();
        this.pcController = new PedidosClienteController();
        this.pfController = new PedidosFarmaciasController();
        this.e008Controller = new E008Controller();
    }

}

export default SeparacionPedidosHelper;
