import AsignacionPedidosQuery from './asignacionPedidos.query';
import PedidosClienteHelper from './../pedidosCliente/pedidosCliente.helpers';
import PedidosFarmaciasHelper from './../pedidosFarmacias/pedidosFarmacias.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';


class AsignacionPedidosHelper {
    apQuery: AsignacionPedidosQuery;
    pcHelper: PedidosClienteHelper;
    pfHelper: PedidosFarmaciasHelper;
    Err: Error;
    Glb: Global;

    constructor() {
        this.apQuery = new AsignacionPedidosQuery();
        this.Err = new Error();
        this.Glb = new Global();
        this.pcHelper = new PedidosClienteHelper();
        this.pfHelper = new PedidosFarmaciasHelper();
    }



    async __asignarResponsables(responsable, estadoPedido, pedidos, usuarioId){
        await this.pcHelper.validacionReguladoProductoPedido(pedidos);
        let pedidosSeleccionados = await this.pcHelper.pcQuery.consultarPedidos(pedidos);
        console.log('pedidosSeleccionados :::::::::::::::::::::::::::::', pedidosSeleccionados);
        for (let idx = 0; idx < pedidos.length; idx++) {
            let numeroPedido = pedidos[idx];
            let pedido = pedidosSeleccionados.find(item => item.numero_pedido == numeroPedido);
            if(pedido){
                if (pedido.estado_actual_pedido !== '1') {
                    if (!((pedido.estado_actual_pedido === '0' || pedido.estado_actual_pedido === null || pedido.estado_actual_pedido === '5' || pedido.estado_actual_pedido === '8' || pedido.estado_actual_pedido === '9' /*|| cabecera_pedido[0].estado_actual_pedido === '1'*/ ) && pedido.estado == '1'))
                        throw {msg: "El estado actual del pedido " + numeroPedido + " no permite modificarlo"};
                } else
                    throw {msg: `El pedido ${numeroPedido} ya esta asignado operador, por favor desasignar el pedido para continuar.`};
            } else
                throw {msg: `El pedido ${numeroPedido} no pudo ser consultado.`}
        }
        let trx = await this.apQuery.knex.transaction();
        let asignaciones = await pedidos.map(async numeroPedido => {
                return await this.pcHelper.asignarResponsablesPedidos(numeroPedido, estadoPedido, responsable, usuarioId, trx);
        });
        await Promise.all(asignaciones).then(async proms => { trx.commit(); }).catch(err => { trx.rollback(); throw 'msg' in err ? err : { error:  true, payload: err };});
    }


    async desasignarPedidoCliente(numeroPedido){
        let temporales = await this.pcHelper.pcQuery.consultarTemporalPedido(numeroPedido);
        if(temporales.length) throw {msg: `El pedido ${numeroPedido} ya se encuentra en proceso de separación.`}
        let pedido = await this.pcHelper.pcQuery.consultarPedidos([numeroPedido]);
        if(!pedido.length) throw {msg: `El pedido ${numeroPedido} no se pudo consultar.`}
        if(!((pedido.estado_actual_pedido === '0' || pedido.estado_actual_pedido === '1' || pedido.estado_actual_pedido === '8') && pedido.estado_separacion === null))
            throw {msg: `El pedido ${numeroPedido} no se encuentra en un estado valido.`}

        let responsables = await this.pcHelper.pcQuery.obtenerResponsablesDelPedido(numeroPedido);
        if(!responsables.length || responsables.length < 2)
            throw {msg: `El pedido ${numeroPedido} no ha registrado responsables`}
        let trx = await this.apQuery.knex.transaction();
        await this.pcHelper.pcQuery.eliminarResponsablesPedidos(numeroPedido, '1', trx);
        await this.pcHelper.pcQuery.actualizarEstadoActualPedido(numeroPedido, '0', trx);
        trx.commit();
    }




}

export default AsignacionPedidosHelper;
