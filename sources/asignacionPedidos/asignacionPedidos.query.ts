import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Sttgs from '../../lib/Settings';
import Cnts from '../../lib/Constants';
import { G } from '@angular/cdk/keycodes';

class AsignacionPedidosQuery {

    Error: Error;
    Glb: any;
    knex: any = knex;

    constructor() {
        this.Error = new Error();
        this.Glb = new Global();
    }

    async listarIndicadorPedidos(fechaInicial: string, fechaFinal: string, filtro: string, terminoBusqueda: string, estados: [], empresas: [], page = 1, obj){
        const pagina = obj.page || 1 // Puedes ajustar la variable según tu implementación
        const elementosPorPagina =obj. pageSize  // Puedes ajustar la variable según tu implementación
        const offset = (pagina - 1) * elementosPorPagina

        var estadoFiltro = ``;
        var zonaFiltro = ``;
        var separadorFiltro = ``;


        if (estados.find(item => item == 'Todos'))
            estadoFiltro = ``;
        else
            estadoFiltro = `AND a.descripcion_estado_actual_pedido in ('${estados.join("','")}')`;

        if(terminoBusqueda){
            if (filtro == 'Separador')
                    separadorFiltro = `and a.separador ilike '%${terminoBusqueda}%'`;
            else if (filtro == 'Zona')
                    zonaFiltro = `and a.zona ilike '%${terminoBusqueda}%'`;
        }


        var sql = `select
            a.separador,
            a.descripcion_estado_actual_pedido,
            a.fecha_registro,
            a.descripcion_tipo_producto,
            a.urgencia,
            a.numero_pedido,
            a.numero_producto,
            a.unidades_x_producto,
            a.fecha_asignacion,
            a.zona,
            case
                when a.avance is null then '100%'
                when a.avance is not null then a.avance
            end	as pendiente,
            a.estado_pedido_id,
            a.bodega
            from
                (
                    SELECT
                ob.nombre AS separador,
                    CASE
                        WHEN a.estado = '2' THEN 'Anulado'
                        WHEN a.estado_pedido = '0'
                            AND a.estado != '4' THEN 'No Asignado'
                        WHEN a.estado_pedido = '1' THEN 'Asignado'
                        WHEN a.estado_pedido = '2' THEN 'Auditado'
                        WHEN a.estado_pedido = '3' THEN 'En Zona Despacho'
                        WHEN a.estado_pedido = '4' THEN 'Despachado'
                        WHEN a.estado_pedido = '5' THEN 'Despachado con Pendientes'
                        WHEN a.estado_pedido = '6' THEN 'Separacion Finalizada'
                        WHEN a.estado_pedido = '7' THEN 'En Auditoria'
                        WHEN a.estado_pedido = '8' THEN 'Auditado con pdtes'
                        WHEN a.estado_pedido = '9' THEN 'En zona con pdtes'
                        WHEN a.estado = '4' THEN 'Debe autorizar cartera'
                        WHEN a.estado_pedido = '10' THEN 'Por Autorizar'
                    END AS descripcion_estado_actual_pedido,
                    to_char(a.fecha_registro, 'dd-mm-yyyy hh:mm:ss') AS fecha_registro,
                    f.descripcion AS descripcion_tipo_producto,
                    urg.descripcion AS urgencia,
                    a.pedido_cliente_id AS numero_pedido,
                    COUNT(vop.codigo_producto) AS numero_producto,
                    sum(vop.numero_unidades::integer) AS unidades_x_producto
                    ,to_char(vope.fecha_registro, 'dd-mm-yyyy hh:mm:ss') as fecha_asignacion
                    ,zb.descripcion as zona
                    ,(sum(vop.numero_unidades::integer)-(select
                            sum(asd.cantidad)::integer
                        from
                            inv_bodegas_movimiento_tmp_despachos_clientes as ibmtdc,
                            inv_bodegas_movimiento_tmp_d as asd
                        where
                            ibmtdc.pedido_cliente_id = a.pedido_cliente_id
                            and ibmtdc.doc_tmp_id = asd.doc_tmp_id
                            ))*100/sum(COALESCE(NULLIF(vop.numero_unidades, 0), 1)::integer)||'%' as avance,
                    a.estado_pedido as estado_pedido_id,
                    '' as bodega
            FROM ventas_ordenes_pedidos AS a
            INNER JOIN terceros AS b ON a.tipo_id_tercero = b.tipo_id_tercero
            AND a.tercero_id = b.tercero_id
            INNER JOIN system_usuarios AS c ON a.usuario_id = c.usuario_id
            LEFT JOIN inv_bodegas_movimiento_despachos_clientes AS d ON a.pedido_cliente_id = d.pedido_cliente_id
            INNER JOIN bodegas AS e ON a.empresa_id = e.empresa_id
            AND a.bodega_destino = e.bodega
            INNER JOIN zonas_bodegas as zb on e.zona_id = zb.id
            INNER JOIN inv_tipo_producto AS f ON a.tipo_producto = f.tipo_producto_id
            LEFT JOIN terceros AS g ON a.tipo_id_sede = g.tipo_id_tercero
            AND a.sede_id = g.tercero_id
            LEFT JOIN ventas_ordenes_pedidos_d AS vop ON vop.pedido_cliente_id = a.pedido_cliente_id --and vop.numero_unidades > 0 and vop.numero_unidades != null
            LEFT JOIN ventas_ordenes_pedidos_estado AS vope ON vope.pedido_cliente_id = a.pedido_cliente_id AND vope.estado='1' --and vope.responsable_id is not null
            LEFT JOIN operarios_bodega AS ob ON vope.responsable_id = ob.operario_id and ob.nombre is not null
            LEFT JOIN solicitud_productos_a_bodega_principal_urgencia AS urg ON urg.urgencia_id = a.urgencia_id
            WHERE (a.empresa_id in ('${empresas.join("','")}')
                and CAST ( a.fecha_registro AS DATE ) between  '${fechaInicial} 00:00:00' and '${fechaFinal} 23:59:59')
                    group by 1,2,3,4,5,6,9,10
            UNION ALL
            SELECT
                            ob.nombre AS separador,
                            CASE
                                WHEN a.estado = '0' THEN 'No Asignado'
                                WHEN a.estado = '1' THEN 'Asignado'
                                WHEN a.estado = '2' THEN 'Auditado'
                                WHEN a.estado = '3' THEN 'En Zona Despacho'
                                WHEN a.estado = '4' THEN 'Despachado'
                                WHEN a.estado = '5' THEN 'Despachado con Pendientes'
                                WHEN a.estado = '6' THEN 'Separacion Finalizada'
                                WHEN a.estado = '7' THEN 'En Auditoria'
                                WHEN a.estado = '8' THEN 'Auditado con pdtes'
                                WHEN a.estado = '9' THEN 'En zona con pdtes'
                                WHEN a.estado = '10' THEN 'Por Autorizar'
                                WHEN a.estado = '11' THEN 'Anulado'
                            END AS descripcion_estado_actual_pedido,
                            to_char(a.fecha_registro, 'dd-mm-yyyy hh:mm:ss') AS fecha_registro,
                            i.descripcion AS descripcion_tipo_producto,
                            urg.descripcion AS urgencia,
                            a.solicitud_prod_a_bod_ppal_id AS numero_pedido,
                            count(spb.codigo_producto) AS numero_producto
                            ,sum(spb.cantidad_solic::integer) AS unidades_x_producto
                            ,to_char(spbe.fecha_registro, 'dd-mm-yyyy hh:mm:ss') as fecha_asignacion
                            ,zb.descripcion as zona
                            ,(sum(spb.cantidad_solic::integer)-(select
                                    sum(asd.cantidad)::integer
                                from
                                    inv_bodegas_movimiento_tmp_despachos_farmacias as ibmtdc,
                                    inv_bodegas_movimiento_tmp_d as asd
                                where
                                    ibmtdc.solicitud_prod_a_bod_ppal_id = a.solicitud_prod_a_bod_ppal_id
                                    and ibmtdc.doc_tmp_id = asd.doc_tmp_id
                                    ))*100/sum(COALESCE(NULLIF(spb.cantidad_solic, 0), 1)::integer)||'%' as avance,
                            a.estado as estado_pedido_id,
                            c.descripcion as bodega
            FROM solicitud_productos_a_bodega_principal AS a
            INNER JOIN centros_utilidad AS b ON a.farmacia_id = b.empresa_id
            AND a.centro_utilidad = b.centro_utilidad
            LEFT JOIN bodegas AS c ON c.empresa_id = b.empresa_id
            AND c.centro_utilidad = b.centro_utilidad
            AND a.bodega = c.bodega
            INNER JOIN zonas_bodegas as zb on c.zona_id = zb.id
            INNER JOIN empresas AS d ON b.empresa_id = d.empresa_id
            INNER JOIN system_usuarios AS e ON a.usuario_id = e.usuario_id
            LEFT JOIN inv_bodegas_movimiento_tmp_despachos_farmacias AS f ON a.solicitud_prod_a_bod_ppal_id = f.solicitud_prod_a_bod_ppal_id
            LEFT JOIN inv_tipo_producto AS i ON a.tipo_pedido = i.tipo_producto_id
            LEFT JOIN inv_bodegas_movimiento_despachos_farmacias AS g ON a.solicitud_prod_a_bod_ppal_id = g.solicitud_prod_a_bod_ppal_id
            LEFT JOIN solicitud_productos_a_bodega_principal_detalle AS spb ON spb.solicitud_prod_a_bod_ppal_id = a.solicitud_prod_a_bod_ppal_id --and spb.cantidad_solic > 0
            --and spb.cantidad_solic != null
            LEFT JOIN solicitud_productos_a_bodega_principal_estado AS spbe ON spbe.solicitud_prod_a_bod_ppal_id = a.solicitud_prod_a_bod_ppal_id AND spbe.estado='1'
            and spbe.responsable_id is not null
            LEFT JOIN operarios_bodega AS ob ON spbe.responsable_id = ob.operario_id and ob.nombre is not null
            LEFT JOIN solicitud_productos_a_bodega_principal_urgencia AS urg ON urg.urgencia_id = a.urgencia_id
            WHERE (a.farmacia_id = 'FD'
                    OR a.farmacia_id = '03'
                    OR a.farmacia_id = '01'
                    OR a.farmacia_id = '02'
                    OR a.farmacia_id = '99')
            and CAST ( a.fecha_registro AS DATE ) between  '${fechaInicial} 00:00:00' and '${fechaFinal} 23:59:59'
            group by 1,2,3,4,5,6,9,10,13
            ) as a where CASE WHEN null is not null then a.numero_pedido = null else true end
                                ${estadoFiltro}
                                ${separadorFiltro}
                                ${zonaFiltro}
            union all
        select
                a.separador,
                '' as descripcion_estado_actual_pedido,
                '' as fecha_registro,
                '' as descripcion_tipo_producto,
                '' as urgencia,
                count(a.numero_pedido) as numero_pedido,
                sum(a.numero_producto) as numero_producto,
                sum(a.unidades_x_producto) as unidades_x_producto,
                '' as fecha_asignacion,
                '' as zona,
                '' as avance,
                '' as estado_pedido_id,
                '' as bodega
            from
                (
                    SELECT
                ob.nombre AS separador,
                    CASE
                        WHEN a.estado = '2' THEN 'Anulado'
                        WHEN a.estado_pedido = '0'
                            AND a.estado != '4' THEN 'No Asignado'
                        WHEN a.estado_pedido = '1' THEN 'Asignado'
                        WHEN a.estado_pedido = '2' THEN 'Auditado'
                        WHEN a.estado_pedido = '3' THEN 'En Zona Despacho'
                        WHEN a.estado_pedido = '4' THEN 'Despachado'
                        WHEN a.estado_pedido = '5' THEN 'Despachado con Pendientes'
                        WHEN a.estado_pedido = '6' THEN 'Separacion Finalizada'
                        WHEN a.estado_pedido = '7' THEN 'En Auditoria'
                        WHEN a.estado_pedido = '8' THEN 'Auditado con pdtes'
                        WHEN a.estado_pedido = '9' THEN 'En zona con pdtes'
                        WHEN a.estado = '4' THEN 'Debe autorizar cartera'
                        WHEN a.estado_pedido = '10' THEN 'Por Autorizar'
                    END AS descripcion_estado_actual_pedido,
                    to_char(a.fecha_registro, 'dd-mm-yyyy hh:mm:ss') AS fecha_registro,
                    f.descripcion AS descripcion_tipo_producto,
                    urg.descripcion AS urgencia,
                    a.pedido_cliente_id AS numero_pedido,
                    COUNT(vop.codigo_producto) AS numero_producto,
                    vope.fecha_registro as fecha_asignacion,
                    zb.descripcion as zona,
                    a.estado_pedido as estado_pedido_id,
                    '' as bodega,
                    sum(vop.numero_unidades::integer) AS unidades_x_producto
            FROM ventas_ordenes_pedidos AS a
            INNER JOIN terceros AS b ON a.tipo_id_tercero = b.tipo_id_tercero
            AND a.tercero_id = b.tercero_id
            INNER JOIN system_usuarios AS c ON a.usuario_id = c.usuario_id
            LEFT JOIN inv_bodegas_movimiento_despachos_clientes AS d ON a.pedido_cliente_id = d.pedido_cliente_id
            INNER JOIN bodegas AS e ON a.empresa_id = e.empresa_id
            AND a.bodega_destino = e.bodega
            INNER JOIN zonas_bodegas as zb on e.zona_id = zb.id
            INNER JOIN inv_tipo_producto AS f ON a.tipo_producto = f.tipo_producto_id
            LEFT JOIN terceros AS g ON a.tipo_id_sede = g.tipo_id_tercero
            AND a.sede_id = g.tercero_id
            LEFT JOIN ventas_ordenes_pedidos_d AS vop ON vop.pedido_cliente_id = a.pedido_cliente_id --and vop.numero_unidades > 0 and vop.numero_unidades != 0
            LEFT JOIN ventas_ordenes_pedidos_estado AS vope ON vope.pedido_cliente_id = a.pedido_cliente_id AND vope.estado='1' and vope.responsable_id is not null
            LEFT JOIN operarios_bodega AS ob ON vope.responsable_id = ob.operario_id and ob.nombre is not null
            LEFT JOIN solicitud_productos_a_bodega_principal_urgencia AS urg ON urg.urgencia_id = a.urgencia_id
            WHERE (a.empresa_id in ('${empresas.join("','")}')
                and CAST ( a.fecha_registro AS DATE ) between  '${fechaInicial} 00:00:00' and '${fechaFinal} 23:59:59')
                    group by 1,2,3,4,5,6,8,9
            UNION ALL SELECT
                            ob.nombre AS separador,
                            CASE
                                WHEN a.estado = '0' THEN 'No Asignado'
                                WHEN a.estado = '1' THEN 'Asignado'
                                WHEN a.estado = '2' THEN 'Auditado'
                                WHEN a.estado = '3' THEN 'En Zona Despacho'
                                WHEN a.estado = '4' THEN 'Despachado'
                                WHEN a.estado = '5' THEN 'Despachado con Pendientes'
                                WHEN a.estado = '6' THEN 'Separacion Finalizada'
                                WHEN a.estado = '7' THEN 'En Auditoria'
                                WHEN a.estado = '8' THEN 'Auditado con pdtes'
                                WHEN a.estado = '9' THEN 'En zona con pdtes'
                                WHEN a.estado = '10' THEN 'Por Autorizar'
                                WHEN a.estado = '11' THEN 'Anulado'
                            END AS descripcion_estado_actual_pedido,
                            to_char(a.fecha_registro, 'dd-mm-yyyy') AS fecha_registro,
                            i.descripcion AS descripcion_tipo_producto,
                            urg.descripcion AS urgencia,
                            a.solicitud_prod_a_bod_ppal_id AS numero_pedido,
                            count(spb.codigo_producto) AS numero_producto,
                            spbe.fecha_registro  as fecha_asignacion,
                            zb.descripcion as zona,
                            a.estado as estado_pedido_id,
                            '' as bodega,
                            sum(spb.cantidad_solic::integer) AS unidades_x_producto
            FROM solicitud_productos_a_bodega_principal AS a
            INNER JOIN centros_utilidad AS b ON a.farmacia_id = b.empresa_id
            AND a.centro_utilidad = b.centro_utilidad
            LEFT JOIN bodegas AS c ON c.empresa_id = b.empresa_id
            AND c.centro_utilidad = b.centro_utilidad
            AND a.bodega = c.bodega
            INNER JOIN zonas_bodegas as zb on c.zona_id = zb.id
            INNER JOIN empresas AS d ON b.empresa_id = d.empresa_id
            INNER JOIN system_usuarios AS e ON a.usuario_id = e.usuario_id
            LEFT JOIN inv_bodegas_movimiento_tmp_despachos_farmacias AS f ON a.solicitud_prod_a_bod_ppal_id = f.solicitud_prod_a_bod_ppal_id
            LEFT JOIN inv_tipo_producto AS i ON a.tipo_pedido = i.tipo_producto_id
            LEFT JOIN inv_bodegas_movimiento_despachos_farmacias AS g ON a.solicitud_prod_a_bod_ppal_id = g.solicitud_prod_a_bod_ppal_id
            LEFT JOIN solicitud_productos_a_bodega_principal_detalle AS spb ON spb.solicitud_prod_a_bod_ppal_id = a.solicitud_prod_a_bod_ppal_id --and spb.cantidad_solic > 0
            --and spb.cantidad_solic != null
            LEFT JOIN solicitud_productos_a_bodega_principal_estado AS spbe ON spbe.solicitud_prod_a_bod_ppal_id = a.solicitud_prod_a_bod_ppal_id AND spbe.estado='1'
            and spbe.responsable_id is not null
            LEFT JOIN operarios_bodega AS ob ON spbe.responsable_id = ob.operario_id and ob.nombre is not null
            LEFT JOIN solicitud_productos_a_bodega_principal_urgencia AS urg ON urg.urgencia_id = a.urgencia_id
            WHERE (a.farmacia_id = 'FD'
                    OR a.farmacia_id = '03'
                    OR a.farmacia_id = '01'
                    OR a.farmacia_id = '02'
                    OR a.farmacia_id = '99')
            and CAST ( a.fecha_registro AS DATE ) between  '${fechaInicial} 00:00:00' and '${fechaFinal} 23:59:59'
            group by 1,2,3,4,5,6,8,9
            ) as a
                                where CASE WHEN null is not null then a.numero_pedido = null else true end
                                ${estadoFiltro}
                                ${separadorFiltro}
                                ${zonaFiltro}
                                group by 1
                                order by 1,2 desc`
                                // limit ${pagina * Cnts.db.limit} offset ${(pagina-1) * Cnts.db.limit}`;
        let query = knex.raw(sql, {1: fechaInicial, 2: fechaFinal});
        console.log('listarIndicadorPedidos ::::::::::::::::::::::::::', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query , true);
        return this.Glb.checkQueryAll(result);


    }

}

export default AsignacionPedidosQuery;
