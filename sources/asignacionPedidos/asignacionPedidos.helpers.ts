import AsignacionPedidosQuery from './asignacionPedidos.query';
import PedidosClienteHelper from './../pedidosCliente/pedidosCliente.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';


class AsignacionPedidosHelper {
    apQuery: AsignacionPedidosQuery;
    pcHelper: PedidosClienteHelper;
    Err: Error;
    Glb: Global;

    constructor() {
        this.apQuery = new AsignacionPedidosQuery();
        this.Err = new Error();
        this.Glb = new Global();
        this.pcHelper = new PedidosClienteHelper();
    }



    async __asignarResponsables(responsable, estadoPedido, pedidos, usuarioId){
        await this.pcHelper.validacionReguladoProductoPedido(pedidos);
        let pedidosSeleccionados = await this.pcHelper.pcQuery.consultarPedidos(pedidos);
        console.log('pedidosSeleccionados :::::::::::::::::::::::::::::', pedidosSeleccionados);
        let trx = await this.apQuery.knex.transaction();
        let asignaciones = pedidos.map(async numeroPedido => {
            let pedido = pedidosSeleccionados.find(item => item.numero_pedido == numeroPedido);
            if(pedido){
                if (pedido.estado_actual_pedido !== '1') {
                    if (pedido.estado_actual_pedido === '0' || pedido.estado_actual_pedido === null || pedido.estado_actual_pedido === '5' || pedido.estado_actual_pedido === '8' || pedido.estado_actual_pedido === '9' /*|| cabecera_pedido[0].estado_actual_pedido === '1'*/ )
                        return await this.pcHelper.asignarResponsablesPedidos(numeroPedido, estadoPedido, responsable, usuarioId, trx);
                    else
                        trx.rollback(); throw {msg: "El estado actual del pedido " + numeroPedido + " no permite modificarlo"};
                } else
                 trx.rollback(); throw {msj: `El pedido ${numeroPedido} ya esta asignado operador, por favor desasignar el pedido para continuar.`};
            } else
                trx.rollback(); throw {msg: `El pedido ${numeroPedido} no pudo ser consultado.`}
        });
        await Promise.all(asignaciones).then(async proms => { trx.commit(); }).catch(err => { trx.rollback(); throw 'msg' in err ? err : {error:  true, payload: err};});
        return {};
    }

}

export default AsignacionPedidosHelper;
