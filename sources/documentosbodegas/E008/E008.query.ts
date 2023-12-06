import knex from '../../../config/db_connection';
import Error from '../../../global_helpers/error/error.helpers';
import Global from '../../../global_helpers/global.helpers';
import Cnts from '../../../lib/Settings';
import Constants from '../../../lib/Constants';

class E008Query {

    Error: Error;
    Glb: Global;

    constructor() {
        this.Error = new Error();
        this.Glb = new Global();
    }

    /**
        * +Descripcion: Obtiene la información de un documento de despacho
        * @param {numeroPedido} any{} : numero de pedido a verificar
    */
     async consultarDocumentoDespacho(empresaId: string, prefijo: string, numero: string|number, usuarioId: string|number){
        let sql = `select to_char(a.fecha_registro, 'dd-mm-yyyy hh:mi am') as fecha_registro,
        a.prefijo,
        a.numero,
        j.pedido_cliente_id as numero_pedido,
        j.estado_pedido,
        d.inv_tipo_movimiento as tipo_movimiento , d.descripcion as tipo_clase_documento,
        c.descripcion, e.pedido_cliente_id as numero_pedido,
        c.tipo_doc_general_id as tipo_doc_bodega_id,
        na.nombre_auditor as nombre_usuario,
        g.razon_social as nombre_empresa_destino,
        h.descripcion as nombre_bodega_destino,
        i.descripcion as nombre_centro_utilidad,
        (select nombre from system_usuarios where usuario_id = :4) as usuario_imprime,
        to_char(now(), 'dd-mm-yyyy hh:mi AM') as fecha_impresion,
        to_char(j.fecha_registro, 'dd-mm-yyyy hh:mi AM') as fecha_pedido,
        '1' as tipo_pedido,
        '' as farmacia_id,
        j.observacion as descripcion_pedido,
        (SELECT terc.direccion FROM terceros as terc WHERE terc.tipo_id_tercero = j.tipo_id_tercero AND terc.tercero_id = j.tercero_id) as direccion,
        (SELECT terc.direccion FROM terceros as terc WHERE terc.tipo_id_tercero = j.tipo_id_sede AND terc.tercero_id = j.sede_id) as direccion_sede,
        (SELECT k.departamento FROM terceros as a  left join tipo_dptos as k on k.tipo_pais_id=a.tipo_pais_id and k.tipo_dpto_id =a.tipo_dpto_id WHERE  a.tipo_id_tercero = j.tipo_id_sede AND a.tercero_id = j.sede_id ) as departamento,
        (SELECT ob.nombre FROM ventas_ordenes_pedidos_estado as vope LEFT JOIN operarios_bodega as ob ON ob.operario_id = vope.responsable_id WHERE vope.pedido_cliente_id = j.pedido_cliente_id AND vope.estado = '6' ORDER BY vope.fecha_registro DESC limit 1) as nombre_separador
        from  inv_bodegas_movimiento as a
        inner join inv_bodegas_documentos as b on  a.documento_id = b.documento_id AND a.empresa_id = b.empresa_id AND a.centro_utilidad = b.centro_utilidad AND a.bodega = b.bodega
        inner join documentos as c on  c.documento_id = a.documento_id AND c.empresa_id = a.empresa_id
        inner join tipos_doc_generales as d on  d.tipo_doc_general_id = c.tipo_doc_general_id
        inner join inv_bodegas_movimiento_despachos_clientes as e on  e.empresa_id = a.empresa_id AND e.prefijo = a.prefijo AND e.numero = a.numero
        inner join system_usuarios f on a.usuario_id = f.usuario_id
        inner join empresas g on g.empresa_id = a.empresa_id
        inner join bodegas h on h.bodega = a.bodega and h.centro_utilidad = a.centro_utilidad and h.empresa_id = a.empresa_id
        inner join centros_utilidad i on  i.centro_utilidad = a.centro_utilidad and i.empresa_id = a.empresa_id
        inner join ventas_ordenes_pedidos j on j.pedido_cliente_id = e.pedido_cliente_id
        left join(
             select distinct on (a1.pedido_cliente_id)
             b.nombre as nombre_auditor,
             a1.pedido_cliente_id
             from ventas_ordenes_pedidos a1
                     inner JOIN ventas_ordenes_pedidos_estado aa ON aa.pedido_cliente_id = a1.pedido_cliente_id
             inner join system_usuarios as b
             on aa.usuario_id = b.usuario_id
             WHERE a1.pedido_cliente_id = aa.pedido_cliente_id
             and aa.estado  in ('2','8')
             order by a1.pedido_cliente_id, aa.fecha
        ) as na on e.pedido_cliente_id = na.pedido_cliente_id
        where a.empresa_id = :3
        and a.prefijo = :2
        and a.numero = :1
    union
        select to_char(a.fecha_registro, 'dd-mm-yyyy hh:mi am') as fecha_registro,
        a.prefijo,
        a.numero,
        j.solicitud_prod_a_bod_ppal_id as numero_pedido,
        j.estado as estado_pedido,
        d.inv_tipo_movimiento as tipo_movimiento , d.descripcion as tipo_clase_documento,
        c.descripcion, e.solicitud_prod_a_bod_ppal_id as numero_pedido,
        c.tipo_doc_general_id as tipo_doc_bodega_id,
        na.nombre_auditor as nombre_usuario,
        g.razon_social as nombre_empresa_destino,
        h.descripcion as nombre_bodega_destino,
        i.descripcion as nombre_centro_utilidad,
        (select nombre from system_usuarios where usuario_id = :4) as usuario_imprime,
        to_char(now(), 'dd-mm-yyyy hh:mi AM') as fecha_impresion,
        to_char(j.fecha_registro, 'dd-mm-yyyy hh:mi AM') as fecha_pedido,
        '2' as tipo_pedido,
        j.farmacia_id,
        j.observacion as descripcion_pedido,
        '' as direccion,
        null as direccion_sede,
        null as departamento,
        (SELECT ob.nombre FROM solicitud_productos_a_bodega_principal_estado as spbpe LEFT JOIN operarios_bodega as ob ON ob.operario_id = spbpe.responsable_id WHERE spbpe.solicitud_prod_a_bod_ppal_id = j.solicitud_prod_a_bod_ppal_id AND spbpe.estado = '6' ORDER BY spbpe.fecha_registro DESC limit 1) as nombre_separador
        from  inv_bodegas_movimiento as a
        inner join inv_bodegas_documentos as b on  a.documento_id = b.documento_id AND a.empresa_id = b.empresa_id AND a.centro_utilidad = b.centro_utilidad AND a.bodega = b.bodega
        inner join documentos as c on  c.documento_id = a.documento_id AND c.empresa_id = a.empresa_id
        inner join tipos_doc_generales as d on  d.tipo_doc_general_id = c.tipo_doc_general_id
        inner join inv_bodegas_movimiento_despachos_farmacias as e on  e.empresa_id = a.empresa_id AND e.prefijo = a.prefijo AND e.numero = a.numero
        inner join system_usuarios f on a.usuario_id = f.usuario_id
        inner join empresas g on g.empresa_id = a.empresa_id
        inner join bodegas h on h.bodega = a.bodega and h.centro_utilidad = a.centro_utilidad and h.empresa_id = a.empresa_id
        inner join centros_utilidad i on  i.centro_utilidad = a.centro_utilidad and i.empresa_id = a.empresa_id
        inner join solicitud_productos_a_bodega_principal j on j.solicitud_prod_a_bod_ppal_id = e.solicitud_prod_a_bod_ppal_id
        left join(
            select distinct on (a.solicitud_prod_a_bod_ppal_id)
               b.nombre as nombre_auditor,
               a.solicitud_prod_a_bod_ppal_id
               from solicitud_productos_a_bodega_principal a
                       inner JOIN solicitud_productos_a_bodega_principal_estado aa ON aa.solicitud_prod_a_bod_ppal_id = a.solicitud_prod_a_bod_ppal_id
               inner join system_usuarios as b
               on aa.usuario_id = b.usuario_id
               WHERE a.solicitud_prod_a_bod_ppal_id = aa.solicitud_prod_a_bod_ppal_id
               and aa.estado in ('2','8')
               order by a.solicitud_prod_a_bod_ppal_id, aa.fecha
        ) as na on e.solicitud_prod_a_bod_ppal_id = na.solicitud_prod_a_bod_ppal_id
        where a.empresa_id = :3
        and a.prefijo = :2
        and a.numero = :1`;
        let query = knex.raw(sql, {1:numero, 2:prefijo, 3:empresaId, 4:usuarioId});
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error [[consultarDocumentoDespacho]]');
    }


    /**
        * +Descripcion: Obtiene la información de un documento de despacho
        * @param {numeroPedido} any{} : numero de pedido a verificar
    */
     async consultarDetalleDocumentoDespacho(empresaId: string, prefijo: string, numero: string|number){
        let sql = `SELECT
        a.codigo_producto,
        a.lote,
        a.cantidad::integer,
        to_char(a.fecha_vencimiento, 'dd-mm-yyyy') as fecha_vencimiento,
         b.descripcion,
         b.unidad_id,
         b.contenido_unidad_venta,
         c.descripcion as descripcion_unidad,
         b.codigo_invima,
         b.codigo_cum,
         fc_descripcion_producto(b.codigo_producto) as nombre,
         a.porcentaje_gravamen,
         a.total_costo,


         (
             CASE WHEN a.porcentaje_gravamen > 0 AND f.sw_entregado_off  IS NOT NULL
             THEN replace(to_char( ( (a.valor_unitario / ((a.porcentaje_gravamen / 100) + 1)) * (a.porcentaje_gravamen/100) ) , '9999999999999999999999999999999999999999999999999999999999999999999999999999.99'),' ','')::numeric
             ELSE (a.valor_unitario*(a.porcentaje_gravamen/100))
             END
         )as iva,

         (a.valor_unitario+(a.valor_unitario*(a.porcentaje_gravamen/100))) as valor_unitario_iva,
         ((a.cantidad)*(a.valor_unitario+(a.valor_unitario*(a.porcentaje_gravamen/100)))) as valor_total_iva_anterior,


         (
             CASE WHEN a.porcentaje_gravamen > 0 AND f.sw_entregado_off  IS NOT NULL
             THEN a.cantidad * a.valor_unitario
             ELSE ((a.cantidad)*(a.valor_unitario+(a.valor_unitario*(a.porcentaje_gravamen/100))))
             END
         )as valor_total_iva,


         (((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad) as valor_unit_1,
         ((a.total_costo/a.cantidad)-(((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad)) as iva_1,
         ((((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad)*a.cantidad) as valor_total_1,
         (((a.total_costo/a.cantidad)-(((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad))*a.cantidad) as iva_total_1,
         (
             CASE WHEN a.porcentaje_gravamen > 0 AND f.sw_entregado_off  IS NOT NULL
             THEN replace(to_char( ( (a.valor_unitario / ((a.porcentaje_gravamen / 100) + 1)) ) , '9999999999999999999999999999999999999999999999999999999999999999999999999999.99'),' ','')::numeric
             ELSE a.valor_unitario
             END
         )as valor_unitario,
         a.numero_caja,
         d.sw_insumos,
         d.sw_medicamento,
         f.sw_entregado_off
         FROM
             inv_bodegas_movimiento_d as a
             inner join inventarios_productos as b on b.codigo_producto = a.codigo_producto
             inner join unidades as c on c.unidad_id = b.unidad_id
             inner join inv_grupos_inventarios as d on  d.grupo_id = b.grupo_id
             LEFT JOIN inv_bodegas_movimiento_despachos_farmacias as f
             ON f.numero = (:1)::integer AND f.prefijo = :2 AND f.empresa_id = :3
         WHERE
         a.empresa_id = :3
         AND a.prefijo = :2
         AND a.numero = :1
         ORDER BY a.codigo_producto`;
        let query= knex.raw(sql, {1: numero, 2: prefijo, 3: empresaId});
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error [[consultarDocumentoDespacho]]');
    }


    async consultarDocumentoTemporalClientes(numeroPedido){

        var sql = ` select
            a.doc_tmp_id as documento_temporal_id,
            a.usuario_id,
            b.bodegas_doc_id,
            a.pedido_cliente_id as numero_pedido,
            d.tipo_id_tercero as tipo_id_cliente,
            d.tercero_id as identificacion_cliente,
            d.nombre_tercero as nombre_cliente,
            d.direccion as direccion_cliente,
            d.telefono as telefono_cliente,
            e.tipo_id_vendedor,
            e.vendedor_id as idetificacion_vendedor,
            e.nombre as nombre_vendedor,
            c.estado,
            case when c.estado = '0' then 'Inactivo'
                    when c.estado = '1' then 'Activo' end as descripcion_estado,
            c.estado_pedido as estado_actual_pedido,
            case when c.estado_pedido = '0' then 'No Asignado'
                    when c.estado_pedido = '1' then 'Asignado'
                    when c.estado_pedido = '2' then 'Auditado'
                    when c.estado_pedido = '3' then 'En Zona Despacho'
                    when c.estado_pedido = '4' then 'Despachado'
                    when c.estado_pedido = '5' then 'Despachado con Pendientes'
                    when c.estado_pedido = '6' then 'Separacion Finalizada'
                    when c.estado_pedido = '7' then 'En Auditoria'
                    when c.estado_pedido = '8' then 'Auditado con pdtes'
                    when c.estado_pedido = '9' then 'En zona con pdtes' end as descripcion_estado_actual_pedido,
            a.estado as estado_separacion,
            case when a.estado = '0' then 'Separacion en Proceso'
                    when a.estado = '1' then 'Separacion Finalizada'
                    when a.estado = '2' then 'En Auditoria' end as descripcion_estado_separacion,
            c.fecha_registro,
            b.fecha_registro as fecha_separacion_pedido,
            c.centro_destino,
            c.bodega_destino,
            c.empresa_id
            from inv_bodegas_movimiento_tmp_despachos_clientes a
            inner join inv_bodegas_movimiento_tmp b on a.doc_tmp_id = b.doc_tmp_id and a.usuario_id = b.usuario_id
            inner join ventas_ordenes_pedidos c on a.pedido_cliente_id = c.pedido_cliente_id
            inner join terceros d on c.tipo_id_tercero = d.tipo_id_tercero and c.tercero_id = d.tercero_id
            inner join vnts_vendedores e on c.tipo_id_vendedor = e.tipo_id_vendedor and c.vendedor_id = e.vendedor_id
            where a.pedido_cliente_id = ? `;
        let query = knex.raw(sql, [numeroPedido]);
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, null , true);
    }



}

export default E008Query;
