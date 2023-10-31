import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Settings from '../../lib/Settings';
import Constants from '../../lib/Constants';

class AutorizacionesQuery {

    Error: Error;
    Settings: any;
    Constants: any;
    Glb: Global;

    constructor() {
        this.Error = new Error();
        this.Settings = Settings;
        this.Constants = Constants;
        this.Glb = new Global();
    }



    /**
        * Descripcion: elimina los productos de la tabla autorizaciones_productos_pedidos
        * @return {response {error: bool, payload: any[]}}
    */
     async eliminarProductoDeAutorizaciones(numeroPedido: string, codigoProducto: string, transaccion = null) {
        let sql = `  DELETE FROM  autorizaciones_productos_pedidos WHERE pedido_id = :1 AND codigo_producto = :2;  `;
        let query = knex.raw(sql, {1: numeroPedido, 2: codigoProducto});
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query ,true ,transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar autorización producto', null, null, transaccion);
    }

    /**
        * Descripcion: elimina los productos de la tabla autorizaciones_productos_pedidos
        * @return {response {error: bool, payload: any[]}}
    */
     async verificarProductoAutorizadoFarmacia(numeroPedido: string, transaccion = null) {
        let sql = `  select count(*) as numero_productos,sum(verifica) as numero_denegados,sum(verificaAll) as numero_pendientes
                    from (
                    select(  select
                            case when (a.estado = '0')
                            then 0
                            when (a.estado = '2')
                            then 1  else 0 end AS estado_verificado
                            FROM autorizaciones_productos_pedidos  AS a
                            where a.pedido_id = b.solicitud_prod_a_bod_ppal_id  AND a.codigo_producto = c.codigo_producto
                            order by fecha_verificacion desc limit 1  ) as verifica,
                        (select
                            case when (a.estado = '0')
                            then 1
                            else 0 end AS estado_verificado
                            FROM autorizaciones_productos_pedidos  AS a
                            where a.pedido_id = b.solicitud_prod_a_bod_ppal_id  AND a.codigo_producto = c.codigo_producto
                            order by fecha_verificacion desc limit 1  ) as verificaAll
                    from solicitud_productos_a_bodega_principal AS b
                    INNER JOIN solicitud_productos_a_bodega_principal_detalle AS c ON (c.solicitud_prod_a_bod_ppal_id=b.solicitud_prod_a_bod_ppal_id)
                    where b.solicitud_prod_a_bod_ppal_id = :1
                    ) as d;   `;
        let query = knex.raw(sql, { 1: numeroPedido });
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query ,true ,transaccion);
        return this.Glb.checkQueryAll(result, 'No se ha encontrado el pedido autorización', true, null, transaccion);
    }

}

export default AutorizacionesQuery;
