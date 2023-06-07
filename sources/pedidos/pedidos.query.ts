import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Stns from '../../lib/Settings';
import Cnts from '../../lib/Constants';

class PlanillasDespachoQuery {

    Error: Error;
    Settings: any;
    Cnts: any;
    Glb: Global;
    knex: any = knex;

    constructor() {
        this.Error = new Error();
        this.Cnts = Cnts;
        this.Glb = new Global();
    }

    /**
        * Descripcion: Metodo encargado de traer el id de la planilla por documento
        * @param {numeroPedido} any{} : numero del pedido
        * @param {tipoPedido} any{} : tipo del pedido
        * @param {empresaId} any{} : empresa del pedido
        * @returns {response {error: bool, payload: any[]}}
    */
    async consultarLogs(obj:any){
        var sql = " SELECT a.*, b.nombre, \
                CASE  WHEN a.codigo_producto != '0' THEN fc_descripcion_producto(a.codigo_producto) else 'N/A' END as descripcion_producto,\
                CASE  WHEN a.accion = '0' THEN 'Modificado' WHEN a.accion = '1' THEN 'Eliminado' else 'Pedido Anulado' END as descripcion_accion, \
                to_char(a.fecha, 'yyyy-mm-dd hh:mi:ss AM') as fecha_registro\
                FROM logs_pedidos as a\
                INNER JOIN system_usuarios b ON a.usuario_responsable = b.usuario_id\
                WHERE a.pedido = :1\
                AND a.tipo_pedido = :2\
                AND a.empresa_id = :3 ORDER BY a.codigo_producto, a.fecha ASC ";
        let query  = knex.raw(sql, {1:obj.numeroPedido, 2:obj.tipoPedido, 3:obj.empresaId});
        return await this.Glb.builderSelectResponse(query);
    }
}
export default PlanillasDespachoQuery;

