import AsignacionPedidosQuery from './asignacionPedidos.query';
import Global from '../../global_helpers/global.helpers';
import PedidosClienteController from './../pedidosCliente/pedidosCliente.controller';
import PedidosFarmaciasController from './../pedidosFarmacias/pedidosFarmacias.controller';

class AsignacionPedidosHelper {
    anpsQry: AsignacionPedidosQuery;
    Glb: Global;

    constructor() {
        this.anpsQry = new AsignacionPedidosQuery();
        this.Glb = new Global();
    }

    psfsCtl(): PedidosFarmaciasController { return new PedidosFarmaciasController(); }
    pscsCtl(): PedidosClienteController { return new PedidosClienteController(); }



    async __asignarResponsables(responsable, estadoPedido, pedidos, usuarioId){
        await this.pscsCtl().pscsHlp.validacionReguladoProductoPedido(pedidos);
        let pedidosSeleccionados = await this.pscsCtl().pscsHlp.pscsQry.consultarPedidos(pedidos);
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
        let trx = await this.anpsQry.knex.transaction();
        let asignaciones = await pedidos.map(async numeroPedido => {
                return await this.pscsCtl().pscsHlp.asignarResponsablesPedidos(numeroPedido, estadoPedido, responsable, usuarioId, trx);
        });
        await Promise.all(asignaciones).then(async proms => { trx.commit(); }).catch(err => { trx.rollback(); throw 'msg' in err ? err : { error:  true, payload: err };});
    }


    async desasignarPedidoCliente(numeroPedido){
        let temporales = await this.pscsCtl().pscsHlp.pscsQry.consultarTemporalPedido(numeroPedido);
        if(temporales.length) throw {msg: `El pedido ${numeroPedido} ya se encuentra en proceso de separación.`}
        let pedido = await this.pscsCtl().pscsHlp.pscsQry.consultarPedidos([numeroPedido]);
        if(!pedido.length) throw {msg: `El pedido ${numeroPedido} no se pudo consultar.`}
        pedido = pedido[0];
        if(!((pedido.estado_actual_pedido === '0' || pedido.estado_actual_pedido === '1') && pedido.estado_separacion === null))
            throw {msg: `El pedido ${numeroPedido} no se encuentra en un estado valido.`}

        let responsables = await this.pscsCtl().pscsHlp.pscsQry.obtenerResponsablesDelPedido(numeroPedido);
        console.log('desasignarPedidoCliente ::::::::::::::::', responsables);
        if(!responsables.length || responsables.length < 2)
            throw {msg: `El pedido ${numeroPedido} no ha registrado responsables`}
        let trx = await this.anpsQry.knex.transaction();
        await this.pscsCtl().pscsHlp.pscsQry.eliminarResponsablesPedidos(numeroPedido, '1', trx);
        await this.pscsCtl().pscsHlp.pscsQry.actualizarEstadoActualPedido(numeroPedido, '0', trx);
        trx.commit();
    }




}

export default AsignacionPedidosHelper;
