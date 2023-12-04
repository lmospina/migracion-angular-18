import SeparacionPedidosQuery from './separacionPedidos.query';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';


class SeparacionPedidosHelper {
    spQuery: SeparacionPedidosQuery;
    Err: Error;
    Glb: Global;

    constructor() {
        this.spQuery = new SeparacionPedidosQuery();
        this.Err = new Error();
        this.Glb = new Global();
    }

}

export default SeparacionPedidosHelper;
