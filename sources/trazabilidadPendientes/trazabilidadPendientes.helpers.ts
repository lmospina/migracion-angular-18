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

    async listarTrasladosId(){
        const result = await this.query.listarTrasladosId();
        if(result.error) throw {error:true,  msg: 'Error al consultar traslados'};
        return result;
    }

    async listarPedidosDuana(){
        const result = await this.query.listarPedidosDuana();
        if(result.error) throw {error:true,  msg: 'Error al consultar listarPedidosDuana'};
        return result;
    }

    async listarPedidosFarmacia(){
        const result = await this.query.listarPedidosFarmacia();
        if(result.error) throw {error:true,  msg: 'Error al consultar listarPedidosFarmacia'};
        return result;
    }

    async listarOrdenes(){
        const result = await this.query.listarOrdenes();
        if(result.error) throw {error:true,  msg: 'Error al consultar listarOrdenes'};
        return result;
    }

    async guardarTramitePendiente(obj: any){
        const result = await this.query.guardarTramitePendiente(obj);
        if(result.error) throw {error:true,  msg: 'Error al consultar listarOrdenes'};
        return result;
    }

    async actualizarTramitePendiente(obj: any){
        const result = await this.query.actualizarTramitePendiente(obj);
        if(result.error) throw {error:true,  msg: 'Error al actualizar tramite'};
        return result;
    }

    async cargarArchivoAgotado(obj: any){
        const result = await this.query.cargarArchivoAgotado(obj);
        if(result.error) throw {error:true,  msg: 'Error al actualizar tramite'};
        return result;
    }

    async cambiarEstadoPendiente(obj: any){

        const result = await this.query.cambiarEstadoPendiente(obj);
        if(result.error) throw {error:true,  msg: 'Error al cambiarEstadoPendiente'};
        return result;
    }
}


export default TrazabilidadPendientesHelper;
