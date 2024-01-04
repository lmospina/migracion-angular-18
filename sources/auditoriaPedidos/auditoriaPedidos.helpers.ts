import AuditoriaPedidosQuery from './auditoriaPedidos.query';
import PedidosFarmaciasController from './../pedidosFarmacias/pedidosFarmacias.controller';


class AuditoriaPedidosHelper {
    aapsQry: AuditoriaPedidosQuery;

    constructor() {
        this.aapsQry = new AuditoriaPedidosQuery();
    }

    psfsCtl(): PedidosFarmaciasController { return new PedidosFarmaciasController(); }

}

export default AuditoriaPedidosHelper;
