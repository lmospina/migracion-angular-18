import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Stns from '../../lib/Settings';
import Cnts from '../../lib/Constants';
import { Console } from 'console';

class Query {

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

    async listarPedidosPendientesByProducto(data: any){

        let sql = `select
                        distinct a.farmacia_id,
                        c.razon_social,
                        (
                        select
                            g.descripcion
                        from
                            bodegas g
                        where
                            g.empresa_id = a.farmacia_id
                            and g.centro_utilidad = a.centro_utilidad
                            and g.bodega = a.bodega) as destino,
                        a.solicitud_prod_a_bod_ppal_id as numero_pedido,
                        b.cantidad_solic as cantidad_solicitada,
                        b.cantidad_pendiente,
                        d.usuario_id,
                        d.usuario,
                        to_char(a.fecha_registro, 'dd-mm-yyyy') as fecha_registro,
                        e.justificacion_separador,
                        e.justificacion_auditor,
                        (
                        select
                            bb.nombre as nombre_responsable
                        from
                            solicitud_productos_a_bodega_principal_estado as aa
                        inner join operarios_bodega as bb on
                            aa.responsable_id = bb.operario_id
                        where
                            aa.estado in('8')
                                and aa.solicitud_prod_a_bod_ppal_id = a.solicitud_prod_a_bod_ppal_id
                            order by
                                aa.fecha_registro desc
                            limit 1 ) as nombre_auditor,
                        (
                        select
                            bb.nombre as nombre_responsable
                        from
                            solicitud_productos_a_bodega_principal_estado as aa
                        inner join operarios_bodega as bb on
                            aa.responsable_id = bb.operario_id
                        where
                            aa.estado in('1')
                                and aa.solicitud_prod_a_bod_ppal_id = a.solicitud_prod_a_bod_ppal_id
                            order by
                                aa.fecha_registro desc
                            limit 1 ) as nombre_separador
                    from
                        solicitud_productos_a_bodega_principal a
                    inner join solicitud_productos_a_bodega_principal_detalle b on
                        a.solicitud_prod_a_bod_ppal_id = b.solicitud_prod_a_bod_ppal_id
                    inner join empresas c on
                        a.farmacia_id = c.empresa_id
                    inner join system_usuarios d on
                        a.usuario_id = d.usuario_id
                    left join(
                        select
                            bb.observacion as justificacion_separador,
                            bb.justificacion_auditor,
                            aa.solicitud_prod_a_bod_ppal_id,
                            bb.codigo_producto
                        from
                            inv_bodegas_movimiento_despachos_farmacias aa
                        inner join inv_bodegas_movimiento_justificaciones_pendientes bb on
                            aa.numero = bb.numero
                            and aa.prefijo = bb.prefijo ) e on
                        e.solicitud_prod_a_bod_ppal_id = a.solicitud_prod_a_bod_ppal_id
                        and e.codigo_producto = b.codigo_producto
                    where
                        a.estado <> '11'
                        and a.empresa_destino = :1
                        and b.codigo_producto = :2
                        and b.cantidad_pendiente > 0
                        and a.bodega_destino = :3`

        let parametros = {1: data.empresaSeleccionada, 2: data.codigoProducto, 3: data.bodegaSeleccionada}

        const query_0 = knex.raw(sql, parametros)
        console.log("listarPedidosPendientesByProducto Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Glb.rawSelectResponse(query_0);

    }
}

export default Query;