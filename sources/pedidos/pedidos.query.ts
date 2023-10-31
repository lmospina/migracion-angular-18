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


    /**
        * Descripcion: Metodo encargado de traer el id de la planilla por documento
        * @param {numeroPedido} any{} : numero del pedido
        * @param {tipoPedido} any{} : tipo del pedido
        * @param {empresaId} any{} : empresa del pedido
        * @returns {response {error: bool, payload: any[]}}
    */
     async insertarAutoriacionesFarmacia(numeroPedido:string, transaccion = null){
        let tipoPedido = '1';
        var sql = `
        INSERT INTO autorizaciones_productos_pedidos(
            tipo_pedido,
            pedido_id,
            codigo_producto,
            fecha_solicitud,
            empresa_id,
        estado)
        select :2 as tipo_pedido, 356558 as pedido_id, spd.codigo_producto, CURRENT_TIMESTAMP as fecha_solicitud,spd.farmacia_id  , '0' as estado
        from solicitud_productos_a_bodega_principal_detalle spd
        inner join inventarios_productos ip on ip.codigo_producto = spd.codigo_producto
        left join autorizaciones_productos_pedidos as au on au.codigo_producto = spd.codigo_producto and au.pedido_id = spd.solicitud_prod_a_bod_ppal_id  and au.empresa_id = spd.farmacia_id  and au.tipo_pedido = :2
        where spd.solicitud_prod_a_bod_ppal_id = :1 and au.autorizaciones_productos_pedidos_id is null and ip.estado  = '0' `;
        let query  = knex.raw(sql, {1: numeroPedido, 2: tipoPedido});
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }




}
export default PlanillasDespachoQuery;

