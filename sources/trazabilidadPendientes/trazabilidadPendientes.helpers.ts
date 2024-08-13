import Global from '../../global_helpers/global.helpers';
import Soap from '../../global_helpers/soap.helpers';
import query from './trazabilidadPendientes.query';
import PedidosClienteQuery from '../pedidosCliente/pedidosCliente.query';
import UrlsExternas  from '../../lib/UrlsExternas';
import facturacionProveedoresQuery from '../facturacionProveedores/facturacionProveedores.query';
import { retry } from 'rxjs';
import { format } from 'date-fns';


class TrazabilidadPendientesHelper {

    Glb: Global;
    soap: Soap;
    query: query;

    constructor() {
        this.Glb = new Global();
        this.soap = new Soap();
        this.query = new query();
    }

    async listarPendientes(obj: any){
        console.log(obj)
        const result = await this.query.listarPendientes(obj);
        if(result.error) throw {error:true,  msg: 'Error al consultar pendientes'};
        return result;
    }
}

export default TrazabilidadPendientesHelper;
