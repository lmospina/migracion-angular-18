import autorizacionesProductosQry from './autorizacionesProductos.query';
import Global from '../../global_helpers/global.helpers';
import pedidosFarmaciasHelper from './../pedidosFarmacias/pedidosFarmacias.helpers';
import { glob } from '../../global_helpers/glob';;


export default  class AutorizacionesProductosHlp {

    apQry: autorizacionesProductosQry;
    Glb: Global;
    readonly PEDIDOCLIENTES = '0';
    readonly PEDIDOFARMACIAS = '1';


    constructor() {
        this.apQry = new autorizacionesProductosQry();
        this.Glb = new Global();
    }

    psfsHlp(): pedidosFarmaciasHelper { return new pedidosFarmaciasHelper(); }

    //retorna true si se finalizo por completo la utorizacion y false en el caso contrario
    async modificarAutorizacionProductos(empresaId, autorizacionId, estado, numeroPedido, tipoPedido, usuarioId){
        let psfsHlp = this.psfsHlp();
        let pscsHlp = psfsHlp.pscsCtl().pscsHlp;
        let pedido;
        let autorizacion = await this.apQry.verificarAutorizacionProducto(autorizacionId);
        if(!autorizacion) throw {msg: 'La autorización no fue encontrada'};
        if(autorizacion.fecha_verificacion) throw {msg: 'La autorización ya fue verificada'};
        // let contadorAutorizacion;
        if(!await this.apQry.tienePermisoOpcion(empresaId, 29, usuarioId, 'sw_cambiar_estado')) throw {msg: 'No tiene permiso para relizar esta opción'};

        if(tipoPedido === '0'){
            pedido = await pscsHlp.pscsQry.consultarCabeceraPedido(numeroPedido, empresaId);
        } else if (tipoPedido === '1'){
            pedido = await psfsHlp.psfsQry.consultarPedido([numeroPedido], empresaId);
        } else throw {msg: 'No existe tipo pedido'};
        console.log('pedido ::::::::', pedido);
        if(!(((pedido.estado_actual_pedido === '8' || pedido.estado_actual_pedido === '0' || pedido.estado_actual_pedido === '10')
            && estado === 2) || estado === 1)) throw {msg: 'El estado actual del pedido no puede ser modificado'};
        // let trx = await this.apQry.knex.transaction();
        // glob.trx = trx;
        let trx = await this.Glb.crearTrx();
        await this.apQry.modificarAutorizacionProductos(autorizacionId,estado, usuarioId, trx);
        pedido = null;
        let estadoPedido = '0';
        let contadorAutorizacion = tipoPedido === '0'
            ? await this.apQry.verificarProductoAutorizadoCliente(numeroPedido, trx)
            : await this.apQry.verificarProductoAutorizadoFarmacia(numeroPedido, trx);
        if(this.Glb.isEmpty(contadorAutorizacion.numero_pendientes, false)) {trx.rollback(); throw {msg: 'Se ha generado un error al validar la autorización'}};
        if(contadorAutorizacion.numero_productos !== contadorAutorizacion.numero_denegados ){
            if(contadorAutorizacion.tiene_pendientes === false) estadoPedido = '0';
            else if(contadorAutorizacion.tiene_pendientes === true){
                trx.commit();
                return false;
            } else {trx.rollback(); throw {msg: 'Error al valudar los pendientes de la autorización'}};
        } else estadoPedido = '11';
        if(tipoPedido === '0'){
            await pscsHlp.pscsQry.actualizarEstadoActualPedido(numeroPedido, estadoPedido, trx);
            pedido = await pscsHlp.pscsQry.consultarCabeceraPedido(numeroPedido, empresaId, trx);
        } else if (tipoPedido === '1'){
            await psfsHlp.psfsQry.actualizarEstadoActualPedido(numeroPedido, estadoPedido, trx);
            pedido = await psfsHlp.psfsQry.consultarPedido([numeroPedido], empresaId, trx);
        }
        if(pedido.estado_actual_pedido != estadoPedido) {trx.rollback(); throw {msg: 'Se ha generado un error al actualizar la autorización'}};
        trx.commit();
        return true;
    }

}
