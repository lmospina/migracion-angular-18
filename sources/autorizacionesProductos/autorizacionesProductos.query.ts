import knex from '../../config/db_connection';
import Global from '../../global_helpers/global.helpers';
import Stns from '../../lib/Settings';
import Cnts from '../../lib/Constants'


export default class autorizacionesProductosQry {

    Glb: Global;
    knex: any = knex;


    constructor() {
        this.Glb = new Global();
    }

    async listarProductosBloqueadosClientes(empresaId, terminoBusqueda, tipoPedido, detalles, pagina){
        var WHERE1 = '';
        var WHERE2 = '';

        if (terminoBusqueda !== '') {
            WHERE2 = ` AND a.pedido_id = ${terminoBusqueda} `;
            WHERE1 = ` INNER JOIN (
                                SELECT max(fecha_verificacion) AS fecha_verificacion,codigo_producto
                                FROM  autorizaciones_productos_pedidos AS a
                                WHERE true AND tipo_pedido= :2 AND a.pedido_id = ${terminoBusqueda}
                                GROUP BY 2) AS t
                            ON ((t.fecha_verificacion=a.fecha_verificacion AND t.codigo_producto=a.codigo_producto) or a.fecha_verificacion is null) `;
        }

        var SELECT = '';
        if (detalles === '0') {
            SELECT = ` * from ( select DISTINCT  ON (a.pedido_id) a.pedido_id,`;
        } else {
            SELECT = ` * from ( select DISTINCT a.autorizaciones_productos_pedidos_id AS autorizaciones_productos_pedidos_id,`;
        }

        let filtroFecha = (terminoBusqueda === ``) ? ` AND b.fecha_registro >= '2021-01-01' AND a.estado = '0'` : ``;

        var sql =  `${SELECT}
                            a.autorizaciones_productos_pedidos_id,a.tipo_pedido,
                            a.pedido_id,a.codigo_producto,d.numero_unidades,
                            a.estado, case when a.estado='0'
                            then 'Por Verificar' when (a.estado='1')
                            then 'Aprobado'
                            else 'Denegado' end AS estado_verificado,
                            to_char(a.fecha_solicitud, 'DD-MM-YYYY HH12:MI:SS AM') AS fecha_solicitud,a.usuario_id AS usuario_verifica,
                            to_char(a.fecha_verificacion, 'DD-MM-YYYY HH12:MI:SS AM') AS fecha_verificacion,
                            a.usuario_id,
                            a.empresa_id,fc_descripcion_producto(a.codigo_producto) AS descripcion_producto,
                            c.nombre_tercero,e.nombre,f.estado as estado_productos,
                            b.tipo_id_tercero,b.tercero_id,
                    (CASE
                            WHEN a.estado='0' THEN count(pedido_id)
                            ELSE 0
                            END)::integer AS poraprobacion, b.observacion,
                            cast(coalesce(ter.nombre_tercero, '') as text) || '' || cast(coalesce(bo.descripcion, '') as text) as destino,  to_char(b.fecha_registro, 'DD-MM-YYYY HH12:MI:SS AM') AS fecha_pedido
                            FROM autorizaciones_productos_pedidos AS a
                            ${WHERE1}
                            INNER JOIN ventas_ordenes_pedidos AS b ON (a.pedido_id=b.pedido_cliente_id AND autorizaciones_productos_pedidos_id=autorizaciones_productos_pedidos_id)
                            INNER JOIN terceros AS c ON (b.tipo_id_tercero =c.tipo_id_tercero AND b.tercero_id=c.tercero_id)
                            INNER JOIN ventas_ordenes_pedidos_d AS d ON (b.pedido_cliente_id=d.pedido_cliente_id AND a.codigo_producto=d.codigo_producto)
                            LEFT  JOIN system_usuarios AS e ON (a.usuario_id=e.usuario_id)
                            INNER JOIN inventarios_productos as f ON (f.codigo_producto=a.codigo_producto)
                            left join ventas_ordenes_pedido_multiple_clientes as vopmc ON (b.pedido_cliente_id = vopmc.id_orden_pedido_destino)
                            left join ventas_ordenes_pedidos_tmp vopt on (vopmc.id_orden_cotizacion_origen = vopt.pedido_cliente_id_tmp)
                            left join terceros ter on (vopt.tercero_id = ter.tercero_id and vopt.tipo_id_tercero = ter.tipo_id_tercero)
                            left join bodegas bo on (vopmc.farmacia_id = bo.empresa_id and vopmc.centro_utilidad = bo.centro_utilidad and vopmc.bodega = bo.bodega)
                            WHERE true  ${WHERE2} ${filtroFecha}
                                AND a.empresa_id = :1
                                AND a.tipo_pedido = :2
                                AND a.tipo_pedido = :2
                GROUP BY 1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,21,22,23
                                ) as p
                        order by p.estado_verificado desc`;
        let query = knex.select(knex.raw(sql, {1: empresaId, 2: tipoPedido})).
        limit(Stns.limit).
        offset((pagina - 1) * Stns.limit);
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async listarProductosBloqueadosfarmacia(empresaId, terminoBusqueda, tipoPedido, detalles, pagina){
        let WHERE1 = ``;
        let WHERE2 = ``;
        let SELECT = ``;

        if (terminoBusqueda !== '') {
            WHERE2 = ` AND a.pedido_id = ${terminoBusqueda}`;
            WHERE1 = ` INNER JOIN (
                                SELECT max(fecha_verificacion) AS fecha_verificacion,codigo_producto
                                FROM  autorizaciones_productos_pedidos AS a
                                WHERE true AND tipo_pedido= :2 AND a.pedido_id = ${terminoBusqueda}
                                    GROUP BY 2) AS t
                                ON ((t.fecha_verificacion=a.fecha_verificacion AND t.codigo_producto=a.codigo_producto) or a.fecha_verificacion is null) `;
        }


        if (detalles === '0') {
            SELECT = " * from ( select DISTINCT  ON (a.pedido_id) a.pedido_id,";
        } else {
            SELECT = " * from ( select DISTINCT a.autorizaciones_productos_pedidos_id AS autorizaciones_productos_pedidos_id,";
        }

        let filtroFecha = (terminoBusqueda === "") ? " AND b.fecha_registro >= '2021-01-01' AND a.estado = '0'" : "";


        var sql =  `${SELECT}
                        a.autorizaciones_productos_pedidos_id,a.tipo_pedido,
                        a.pedido_id,a.codigo_producto,
                        a.estado, case when a.estado='0'
                        then 'Por Verificar' when (a.estado='1')
                        then 'Aprobado'
                        else 'Denegado' end AS estado_verificado,
                        to_char(a.fecha_solicitud, 'DD-MM-YYYY HH12:MI:SS AM') AS fecha_solicitud,a.usuario_id AS usuario_verifica,
                        to_char(a.fecha_verificacion, 'DD-MM-YYYY HH12:MI:SS AM') AS fecha_verificacion,
                        a.usuario_id,f.estado as estado_productos,
                        a.empresa_id,fc_descripcion_producto(a.codigo_producto) AS descripcion_producto,
                        d.descripcion AS nombre_tercero, '' AS tipo_id_tercero, '' AS tercero_id,
                        to_char(b.fecha_registro, 'DD-MM-YYYY HH12:MI:SS AM') AS fecha_pedido,c.cantidad_solic::integer AS numero_unidades,e.nombre,
                    (CASE
                            WHEN a.estado='0' THEN count(pedido_id)
                            ELSE 0
                        END)::integer AS poraprobacion, b.observacion
                    FROM autorizaciones_productos_pedidos  AS a
                    ${WHERE1}
                    INNER JOIN solicitud_productos_a_bodega_principal AS b ON (a.pedido_id=b.solicitud_prod_a_bod_ppal_id)
                    INNER JOIN solicitud_productos_a_bodega_principal_detalle AS c ON (c.solicitud_prod_a_bod_ppal_id=b.solicitud_prod_a_bod_ppal_id and a.codigo_producto=c.codigo_producto)
                    INNER JOIN bodegas AS d ON (b.farmacia_id=d.empresa_id AND b.centro_utilidad=d.centro_utilidad AND b.bodega=d.bodega)
                    INNER JOIN inventarios_productos as f ON (f.codigo_producto=a.codigo_producto)
                    LEFT JOIN system_usuarios AS e ON (a.usuario_id=e.usuario_id)
                    WHERE true ${WHERE2} ${filtroFecha} AND a.tipo_pedido = :2 AND b.empresa_destino = :1
                GROUP BY 1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,22
                ) as p
                order by p.estado_verificado desc`;

        let query = knex.select(knex.raw(sql, {1: empresaId, 2: tipoPedido})).
                limit(Stns.limit).
                offset((pagina - 1) * Stns.limit);
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async verificarAutorizacionProducto(autorizacionId){
        let sql = ` SELECT *
                    FROM
                    autorizaciones_productos_pedidos
                    WHERE  usuario_id is null AND autorizaciones_productos_pedidos_id = :1 ;`;
        let query = knex.raw(sql, {1: autorizacionId});
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, null, true);
    }


    async verificarProductoAutorizadoFarmacia(numeroPedido, transaccion = null){
        let sql = ` select f.*, case when f.numero_pendientes = 0 then false else true end as tiene_pendientes from (
            select count(*) as numero_productos,sum(verifica) as numero_denegados,sum(verificaAll) as numero_pendientes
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
                ) as d
            ) as f`;
        let query = knex.raw(sql, {1: numeroPedido});
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({result, cero: 'Error al validar producto autorizado farmacias' ,transaccion, value: true});
    }

    async verificarProductoAutorizadoCliente(numeroPedido, transaccion = null){
        let sql = ` select f.*, case when f.numero_pendientes = 0 then false else true end as tiene_pendientes from (
                select count(*) as numero_productos,sum(verifica) as numero_denegados,sum(verificaAll) as numero_pendientes
                        from (
                        select  ( select
                                case when (a.estado = '0')
                                then 0
                                when (a.estado='2')
                                then 1  else 0 end AS estado_verificado
                                FROM autorizaciones_productos_pedidos  AS a
                                where a.pedido_id = b.pedido_cliente_id  AND a.codigo_producto = c.codigo_producto
                                order by fecha_verificacion desc limit 1
                            ) as verifica,
                            ( select case when (a.estado = '0')
                                then 1 else 0 end AS estado_verificado
                                FROM autorizaciones_productos_pedidos  AS a
                            where a.pedido_id = b.pedido_cliente_id
                                AND a.codigo_producto = c.codigo_producto
                            order by fecha_verificacion desc limit 1
                            ) as verificaAll
                        from ventas_ordenes_pedidos AS b
                        INNER JOIN ventas_ordenes_pedidos_d AS c ON (c.pedido_cliente_id=b.pedido_cliente_id)
                        where b.pedido_cliente_id = :1
                        ) as d
                ) as f; `;
        let query = knex.raw(sql, {1: numeroPedido});
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({result, cero: 'Error al validar producto autorizado clientes', transaccion, value: true});
    }


    async tienePermisoOpcion(empresaId, moduloId, usuarioId,alidas){
        let sql = ` select *
        from login_empresas a
        inner join login_modulos_empresas bb  ON a.id = bb.login_empresas_id AND bb.modulo_id = :1
        INNER JOIN login_modulos_opciones cc ON cc.	login_modulos_empresa_id = bb.id
        inner join modulos_opciones mo on mo.id = cc.modulos_opcion_id
        where a.empresa_id = :2 and a.login_id = :3 and mo.alias = :4 and cc.estado = '1' `;
        let query = knex.raw(sql, {1: moduloId, 2: empresaId, 3:usuarioId, 4: alidas});
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, null, true);
    }

    async modificarAutorizacionProductos(autorizacionId, estado, usuarioId, transaccion = null){
        let sql = ` UPDATE
                autorizaciones_productos_pedidos SET estado = :1 ,fecha_verificacion=NOW(),usuario_id = :2
                WHERE autorizaciones_productos_pedidos_id = :3 ; `;
        let query = knex.raw(sql, {1: estado, 2: usuarioId, 3: autorizacionId});
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Se ha generado un error al modificar la autorización.', null, null, transaccion);
    }





}
