import knex from '../../../config/db_connection';
import Error from '../../../global_helpers/error/error.helpers';
import Global from '../../../global_helpers/global.helpers';
import Stns from '../../../lib/Settings';
import Cnts from '../../../lib/Constants';

class E008Query {

    Error: Error;
    Glb: Global;
    knex: any = knex;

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
        return this.Glb.checkQueryAll(result, 'Error consultarDocumentoDespacho');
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
        return this.Glb.checkQueryAll(result, 'Error [consultarDocumentoDespacho]');
    }


    async consultarDocumentoTemporalClientes(numeroPedido, empresaId = null){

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
            where a.pedido_cliente_id = ? ${empresaId ? `and c.empresa_id = '${empresaId}'` : ''}  `;
        let query = knex.raw(sql, [numeroPedido]);
        console.log('consultarDocumentoTemporalClientes :::::::::::::::::::::::::::', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, null , true);
    }

    async consultarDocumentoTemporalFarmacias(numeroPedido, empresaId = null){
        var sql = ` select
            a.doc_tmp_id as documento_temporal_id,
            a.usuario_id,
            b.bodegas_doc_id,
            a.solicitud_prod_a_bod_ppal_id as numero_pedido,
            c.farmacia_id,
            f.empresa_id,
            c.centro_utilidad,
            c.bodega as bodega_id,
            f.razon_social as nombre_farmacia,
            d.descripcion as nombre_bodega,
            c.usuario_id as usuario_genero,
            g.nombre as nombre_usuario,
            c.estado as esta_actual_pedido,
            case when c.estado = '0' then 'No Asignado'
                when c.estado = '1' then 'Asignado'
                when c.estado = '2' then 'Auditado'
                when c.estado = '3' then 'En Zona Despacho'
                when c.estado = '4' then 'Despachado'
                when c.estado = '5' then 'Despachado con Pendientes'
                when c.estado = '6' then 'Separacion Finalizada'
                when c.estado = '7' then 'En Auditoria'
                when c.estado = '8' then 'Auditado con pdtes'
                when c.estado = '9' then 'En zona con pdtes' end as descripcion_estado_actual_pedido,
            a.estado as estado_separacion,
            case when a.estado = '0' then 'Separacion en Proceso'
                when a.estado = '1' then 'Separacion Finalizada'
                when a.estado = '2' then 'En Auditoria' end as descripcion_estado_separacion,
            c.fecha_registro,
            b.fecha_registro as fecha_separacion_pedido,
            h.descripcion as zona,
            c.centro_destino,
            c.bodega_destino,
            c.empresa_destino
            from inv_bodegas_movimiento_tmp_despachos_farmacias a
            inner join inv_bodegas_movimiento_tmp b on a.doc_tmp_id = b.doc_tmp_id and a.usuario_id = b.usuario_id
            inner join solicitud_productos_a_bodega_principal c on a.solicitud_prod_a_bod_ppal_id = c.solicitud_prod_a_bod_ppal_id
            inner join bodegas d on c.farmacia_id = d.empresa_id and c.centro_utilidad = d.centro_utilidad and c.bodega = d.bodega
            inner join centros_utilidad e on d.empresa_id = e.empresa_id and d.centro_utilidad = e.centro_utilidad
            inner join empresas f ON e.empresa_id = f.empresa_id
            inner join system_usuarios g ON c.usuario_id = g.usuario_id
            left join zonas_bodegas as h ON h.id = d.zona_id
            where a.solicitud_prod_a_bod_ppal_id = ?   ${empresaId ? `and c.empresa_destino = '${empresaId}'` : ''} `;
        let query = knex.raw(sql, [numeroPedido]);
        // console.log('consultarDocumentoTemporalFarmacias :::::::::::::::::::::::::::', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, null , true);
    }

    /**
        * Descripcion: Eliminar Justificacion de Producto
        * @return {response {error: bool, payload: any[]}}
    */
    async eliminarJustificacionesTemporalesProducto(documentoTemporalId, codigoProducto, usuarioSeparador, transaccion = null){
        let sql = "DELETE FROM inv_bodegas_movimiento_tmp_justificaciones_pendientes WHERE doc_tmp_id = :1 AND usuario_id = :2 AND codigo_producto = :3;";
        let query = knex.raw(sql, {1:documentoTemporalId, 2:usuarioSeparador, 3:codigoProducto})
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, null, null, null, transaccion);
    }

    /**
        * Descripcion: Eliminar Justificacion de Producto
        * @return {response {error: bool, payload: any[]}}
    */
     async reiniciarJustificacionesTemporalesProducto(documentoTemporalId, codigoProducto, usuarioSeparador, tipo, transaccion = null){
        let sql = `update inv_bodegas_movimiento_tmp_justificaciones_pendientes SET ${tipo == 'auditor' ? 'justificacion_auditor = null , observacion_justificacion_auditor = null' : ( tipo == 'separador' ? 'observacion = null ,observacion_justificacion_separador = null' : '')}  WHERE doc_tmp_id = :1 AND usuario_id = :2 AND codigo_producto = :3;`;
        let query = knex.raw(sql, {1:documentoTemporalId, 2:usuarioSeparador, 3:codigoProducto})
        console.log('reiniciarJustificacionesTemporalesProducto :::::::', query.toString());
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, null, null, null, transaccion);
    }


    /**
        * Descripcion: Eliminar Justificacion de Producto
        * @return {response {error: bool, payload: any[]}}
    */
     async ingresarMovimientoTmpClientes(docTmpId, numeroPedido, tipoTerceroId, terceroId, usuarioId, transaccion = null){
        let sql = " INSERT INTO inv_bodegas_movimiento_tmp_despachos_clientes ( doc_tmp_id, pedido_cliente_id, tipo_id_tercero, tercero_id, usuario_id) VALUES ( :1, :2, :3, :4, :5 ) ;";
        let query = knex.raw(sql, {1:docTmpId, 2:numeroPedido, 3:tipoTerceroId, 4:terceroId, 5:usuarioId});
        if(transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result,null,null, null, transaccion);
    }

    /**
        * Descripcion: Eliminar Justificacion de Producto
        * @return {response {error: bool, payload: any[]}}
    */
     async ingresarMovimientoTmpFarmacias(movimientoTemporalId, numeroPedido, farmaciaId, usuarioId, transaccion = null){
        let sql = "INSERT INTO inv_bodegas_movimiento_tmp_despachos_farmacias ( doc_tmp_id, farmacia_id, solicitud_prod_a_bod_ppal_id, usuario_id ) \n\
                            VALUES ( :1, :2, :3, :4) ; ";
        let query = knex.raw(sql, {1:movimientoTemporalId, 2:farmaciaId, 3:numeroPedido, 4:usuarioId});
        if(transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result,null,null, null, transaccion);
    }


    /**
        * Descripcion: Eliminar Justificacion de Producto
        * @return {response {error: bool, payload: any[]}}
    */
     async eliminarJustificacionesTemporalesPendientes(docTmpId, usuarioId, transaccion = null){
        let sql = "DELETE FROM inv_bodegas_movimiento_tmp_justificaciones_pendientes WHERE doc_tmp_id = :1 AND usuario_id = :2;";
        let query = knex.raw(sql, {1:docTmpId, 2:usuarioId});
        if(transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result,null,null, null, transaccion);
    }


    /**
        * Descripcion: Eliminar el despachos temporal
        * @return {response {error: bool, payload: any[]}}
    */
     async eliminarDespachoTemporalClientes(docTmpId, usuarioId, transaccion = null){
        let sql = "DELETE FROM inv_bodegas_movimiento_tmp_despachos_clientes WHERE  doc_tmp_id = :1 AND usuario_id = :2;";
        let query = knex.raw(sql, {1:docTmpId, 2:usuarioId});
        if(transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'No se elimino el temporal del despacho cliente',null, null, transaccion);
    }

    /**
        * Descripcion: Eliminar el despachos temporal
        * @return {response {error: bool, payload: any[]}}
    */
     async eliminarDespachoTemporalFarmacias(docTmpId, usuarioId, transaccion = null){
        var sql = "DELETE FROM inv_bodegas_movimiento_tmp_despachos_farmacias WHERE  doc_tmp_id = :1 AND usuario_id = :2 ;";
        let query = knex.raw(sql, {1:docTmpId, 2:usuarioId});
        if(transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'No se elimino el temporal del despacho farmacia',null, null, transaccion);
    }


    /**
        * Descripcion: Actualizar estado documento temporal de clientes 0 = En Proceso separacion, 1 = Separacion Finalizada, 2 = En auditoria
        * @return {response {error: bool, payload: any[]}}
    */
     async actualizarEstadoDocumentoTemporalClientes(numeroPedido, estado, transaccion = null){
        let sql = "UPDATE inv_bodegas_movimiento_tmp_despachos_clientes SET estado = :2 WHERE pedido_cliente_id = :1;";
        let query = knex.raw(sql, {1:numeroPedido, 2:estado});
        if(transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'No se acutalizo el despacho termporal clientes',null, null, transaccion);
    }



    /**
        * Descripcion: Actualizar estado documento temporal de clientes 0 = En Proceso separacion, 1 = Separacion Finalizada, 2 = En auditoria
        * @return {response {error: bool, payload: any[]}}
    */
     async actualizarEstadoDocumentoTemporalFarmacias(numeroPedido, estado, transaccion = null){
        var sql = " UPDATE inv_bodegas_movimiento_tmp_despachos_farmacias SET estado = :2 WHERE solicitud_prod_a_bod_ppal_id = :1 ;";
        let query = knex.raw(sql, {1:numeroPedido, 2:estado});
        if(transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'No se acutalizo el despacho termporal farmacias',null, null, transaccion);
    }


    /**
        * Descripcion: Actualizar estado documento temporal de clientes 0 = En Proceso separacion, 1 = Separacion Finalizada, 2 = En auditoria
        * @return {response {error: bool, payload: any[]}}
    */
     async obtenerJustificaciones(empresaId){
        let query = knex.select().table("justificaciones_bodega").where({empresa_id:empresaId});
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }


     /**
        * Descripcion:Consultar Justificacion de Productos Pendientes
        * @return {response {error: bool, payload: any[]}}
    */
      async consultarJustificacionesTemporalesPendientes(docTmpId, usuarioId, codigoProducto){
        console.log('consultarJustificacionesTemporalesPendientes :::::::::::::::::');
        let sql = ` SELECT * FROM inv_bodegas_movimiento_tmp_justificaciones_pendientes a
                    WHERE a.doc_tmp_id = :1 and a.usuario_id = :2 and a.codigo_producto ${Array.isArray(codigoProducto) ? `in (${codigoProducto.join(',')})` :`= '${codigoProducto}'`} ;`;
        let query = knex.raw(sql, {1:docTmpId, 2:usuarioId});
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    /**
        * Descripcion: Actualizar Justificacion de Productos Pendientes
        * IMPORTANTE: en el campo observacion se guarda la justificación del separador y en el campo justificacion_auditor la del auditor
        * @return {response {error: bool, payload: any[]}}
    */
     async actualizarJustificacionesTemporalesPendientes(docTmpId, usuarioId, codigoProducto, justificacionSeparador, justificacionAuditor, cantidadPendiente, existencia, observacionSeparador = '', observacionAuditor = '', transaccion = null){
        // console.log('docTmpId: ' + docTmpId, 'usuarioId: ' + usuarioId, 'codigoProducto: ' + codigoProducto, 'justificacionSeparador: ' + justificacionSeparador, 'justificacionAuditor: ' + justificacionAuditor, 'cantidadPendiente: ' + cantidadPendiente, 'existencia: ' + existencia, 'observacionSeparador: ' + observacionSeparador, 'observacionAuditor: ' + observacionAuditor);

        let sqlAux = '';
        let params = {1:docTmpId, 2:usuarioId, 3:codigoProducto, 4:cantidadPendiente, 5:existencia,};
        if(justificacionSeparador){
            sqlAux = 'observacion = :6 ,observacion_justificacion_separador = :8 ';
            params['6'] =  justificacionSeparador;
            params['8'] =  observacionSeparador || null;
        } else //(justificacionAuditor)
        {
            sqlAux += 'justificacion_auditor = :7 ,observacion_justificacion_auditor = :9 ';
            params['7'] = justificacionAuditor;
            params['9'] = observacionAuditor || null;
        }
        let sql = ` UPDATE inv_bodegas_movimiento_tmp_justificaciones_pendientes SET cantidad_pendiente = :4 , existencia = :5,
                    ${sqlAux}
                    WHERE doc_tmp_id = :1 and usuario_id = :2 and codigo_producto = :3 ; `;
        let query = knex.raw(sql, params);
        console.log('actualizarJustificacionesTemporalesPendientes :::::::::::::::::..', this.Glb.sql(query));
        if(transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar la justificacion del pendiente', null, null, transaccion);
    }


     /**
        * Descripcion:Ingresar Justificacion de Productos Pendientes
        * * IMPORTANTE: en el campo observacion se guarda la justificación del separador y en el campo justificacion_auditor la del auditor
        * @return {response {error: bool, payload: any[]}}
    */
      async ingresarJustificacionesTemporalesPendientes(docTmpId, usuarioId, codigoProducto, justificacionSeparador, justificacionAuditor, cantidadPendiente, existencia, observacionSeparador = '', observacionAuditor = '', transaccion = null){
        var sql = ` INSERT INTO inv_bodegas_movimiento_tmp_justificaciones_pendientes ( doc_tmp_id, usuario_id, codigo_producto, cantidad_pendiente, observacion, existencia, justificacion_auditor,observacion_justificacion_separador, observacion_justificacion_auditor )
                    VALUES ( :1, :2, :3, :4, :5, :6, :7, :8, :9 ); `;
        let query =  knex.raw(sql, {1:docTmpId, 2:usuarioId, 3:codigoProducto, 4:cantidadPendiente, 5:justificacionSeparador, 6:existencia, 7:justificacionAuditor || null, 8:observacionSeparador || null, 9:observacionAuditor || null});
        console.log('ingresarJustificacionesTemporalesPendientes :::::::::', query.toString());
        if(transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al ingresar la justificacion del pendiente', null, null, transaccion);
    }


    /**
        * Descripcion:Ingresar Justificacion de Productos Pendientes
        * @return {response {error: bool, payload: any[]}}
    */
     async consultarDocumentosTemporalesClientes(empresaId, centroUtilidadId, bodegaId ,terminoBusqueda , tipo, pagina){
        var campos = [
            "a.doc_tmp_id as documento_temporal_id",
            "a.usuario_id",
            "b.bodegas_doc_id",
            "a.pedido_cliente_id as numero_pedido",
            "d.tipo_id_tercero as tipo_id_cliente",
            "d.tercero_id as identificacion_cliente",
            "d.nombre_tercero as nombre_cliente",
            "d.direccion as direccion_cliente",
            "d.telefono as telefono_cliente",
            "e.tipo_id_vendedor",
            "e.vendedor_id as idetificacion_vendedor",
            "e.nombre_corto as nombre_vendedor",
            "c.estado",
            "c.observacion",
            knex.raw("case when c.estado = '0' then 'Inactivo' when c.estado = '1' then 'Activo' end as descripcion_estado"),
            "c.estado_pedido as estado_actual_pedido",
            knex.raw(`case when c.estado_pedido = '0' then 'No Asignado' when c.estado_pedido = '1' then 'Asignado'
                        when c.estado_pedido = '2' then 'Auditado'
                        when c.estado_pedido = '3' then 'En Zona Despacho'
                        when c.estado_pedido = '4' then 'Despachado'
                        when c.estado_pedido = '5' then 'Despachado con Pendientes'when c.estado_pedido = '6' then 'Separacion Finalizada'
                        when c.estado_pedido = '7' then 'En Auditoria'
                        when c.estado_pedido = '8' then 'Auditado con pdtes'
                        when c.estado_pedido = '9' then 'En zona con pdtes' end as descripcion_estado_actual_pedido`),
            "a.estado as estado_separacion",
            knex.raw(`case when a.estado = '0' then 'Separacion en Proceso' when a.estado = '1' then 'Separacion Finalizada'
                        when a.estado = '2' then 'En Auditoria' end as descripcion_estado_separacion`),
            knex.raw("to_char(c.fecha_registro, 'dd-mm-yyyy') as fecha_registro"),
            knex.raw("to_char(b.fecha_registro, 'dd-mm-yyyy') as fecha_separacion_pedido"),
            "c.empresa_id",
            knex.raw(`(select
               CASE
                   WHEN id_orden_pedido_origen IS NULL THEN (select
                       'CT' || cast(id_orden_cotizacion_origen as text)
                   from
                       ventas_ordenes_pedido_multiple_clientes
                   where
                       id_orden_pedido_origen = a.pedido_cliente_id and sw_tipo_pedido = '1' limit 1)
                   ELSE cast(id_orden_pedido_origen as text)
               END   || ' - ' ||                         CASE
                   WHEN id_orden_pedido_destino IS NULL THEN 'PP'
                   ELSE cast(id_orden_pedido_destino as text)
               END  || ' - ' ||                         CASE
                   WHEN id_orden_pedido_final IS NULL OR id_orden_pedido_final = 0 THEN 'PP'
                   ELSE cast(id_orden_pedido_final as text)
               END || ' - ' || cast(coalesce(t.nombre_tercero,
               '') as text) || '' || cast(coalesce(b.descripcion,
               '') as text) as destino
           from
               ventas_ordenes_pedido_multiple_clientes as vopmc
           left join
               ventas_ordenes_pedidos_tmp vopt
                   on (
                       vopmc.id_orden_cotizacion_origen = vopt.pedido_cliente_id_tmp
                   )
           left join
               terceros t
                   on (
                       vopt.tercero_id = t.tercero_id
                       and vopt.tipo_id_tercero = t.tipo_id_tercero
                   )
           left join
               bodegas b
                   on (
                       vopmc.farmacia_id = b.empresa_id
                       and vopmc.centro_utilidad = b.centro_utilidad
                       and vopmc.bodega = b.bodega
                   )
           where
               id_orden_pedido_origen = a.pedido_cliente_id and vopmc.sw_tipo_pedido = '1' limit 1
           ) as es_pedido_origen`),
           knex.raw(`(
               SELECT
                   CASE
                       WHEN id_orden_pedido_origen IS NULL and id_orden_cotizacion_origen IS NOT NULL  THEN  (select 'CT' || cast(id_orden_cotizacion_origen as text)
                       from
                           ventas_ordenes_pedido_multiple_clientes
                       where
                           id_orden_pedido_destino = a.pedido_cliente_id and sw_tipo_pedido = '1' limit 1)
                    WHEN id_orden_pedido_origen IS NULL and id_orden_cotizacion_origen IS NULL  THEN
                           'PF'
                       ELSE cast(id_orden_pedido_origen as text)
                   END   || ' - ' || CASE
                       WHEN id_orden_pedido_destino IS NULL THEN 'PP'
                       ELSE cast(id_orden_pedido_destino as text)
                   END  || ' - ' || CASE
                       WHEN id_orden_pedido_final IS NULL OR id_orden_pedido_final = 0 THEN  'PP'
                       ELSE cast(id_orden_pedido_final as text)
                   END || ' - ' || cast(coalesce(t.nombre_tercero,
                   '') as text) || '' || cast(coalesce(b.descripcion,
                   '') as text) as destino
               from
                   ventas_ordenes_pedido_multiple_clientes as vopmc
               left join
                   ventas_ordenes_pedidos_tmp vopt
                       on (
                           vopmc.id_orden_cotizacion_origen = vopt.pedido_cliente_id_tmp
                       )
               left join
                   terceros t
                       on (
                           vopt.tercero_id = t.tercero_id
                           and vopt.tipo_id_tercero = t.tipo_id_tercero
                       )
               left join
                   bodegas b
                       on (
                           vopmc.farmacia_id = b.empresa_id
                           and vopmc.centro_utilidad = b.centro_utilidad
                           and vopmc.bodega = b.bodega
                       )
               where
                   id_orden_pedido_destino = a.pedido_cliente_id and vopmc.sw_tipo_pedido = '1' limit 1
               ) as es_pedido_destino`),
            knex.raw(`(
                   select
                       CASE
                           WHEN id_orden_pedido_origen IS NULL THEN (select
                               'CT' || cast(id_orden_cotizacion_origen as text)
                           from
                               ventas_ordenes_pedido_multiple_clientes
                           where
                               id_orden_pedido_final = a.pedido_cliente_id and sw_tipo_pedido = '1' limit 1)
                           ELSE cast(id_orden_pedido_origen as text)
                       END   || ' - ' || CASE
                           WHEN id_orden_pedido_destino IS NULL THEN 'PP'
                           ELSE cast(id_orden_pedido_destino as text)
                       END  || ' - ' || CASE
                           WHEN id_orden_pedido_final IS NULL OR id_orden_pedido_final = 0 THEN 'PP'
                           ELSE cast(id_orden_pedido_final as text)
                       END || ' - ' || cast(coalesce(t.nombre_tercero,
                       '') as text) || '' || cast(coalesce(b.descripcion,
                       '') as text) as destino
                   from
                       ventas_ordenes_pedido_multiple_clientes as vopmc
                   left join
                       ventas_ordenes_pedidos_tmp vopt
                           on (
                               vopmc.id_orden_cotizacion_origen = vopt.pedido_cliente_id_tmp
                           )
                   left join
                       terceros t
                           on (
                               vopt.tercero_id = t.tercero_id
                               and vopt.tipo_id_tercero = t.tipo_id_tercero
                           )
                   left join
                       bodegas b
                           on (
                               vopmc.farmacia_id = b.empresa_id
                               and vopmc.centro_utilidad = b.centro_utilidad
                               and vopmc.bodega = b.bodega
                           )
                   where
                       id_orden_pedido_final = a.pedido_cliente_id and vopmc.sw_tipo_pedido = '1' limit 1
                   ) as es_pedido_final`)
        ];

        let query=knex.column(campos).
        from("inv_bodegas_movimiento_tmp_despachos_clientes as a").
        innerJoin("inv_bodegas_movimiento_tmp as b", function(){
            this.on("a.doc_tmp_id"," b.doc_tmp_id").
            on("a.usuario_id" , "b.usuario_id");
        }).
        innerJoin("ventas_ordenes_pedidos as c", "a.pedido_cliente_id", "c.pedido_cliente_id").
        innerJoin("terceros as d", function(){
            this.on("c.tipo_id_tercero", "d.tipo_id_tercero").
            on("c.tercero_id" , "d.tercero_id");
        }).
        innerJoin("vnts_vendedores as e", function(){
            this.on("c.tipo_id_vendedor" , "e.tipo_id_vendedor").
            on("c.vendedor_id" , "e.vendedor_id");
        }).
        where(function(){
            this.where("c.empresa_id", empresaId);
                if (tipo == 'proceso') {
                    console.log('Por si las moscas');
                    this.where("a.estado" , "0");
                }
                else { //finalizados
                    //en auditoria se necesia filtrar por la empresa de donde sale el pedido ademas por centro de utilidad y bodega
                    this.whereRaw("a.estado IN ('1','2') and c.estado NOT IN ('2') and  c.bodega_destino = :1 and c.centro_destino = :2", {1: bodegaId, 2: centroUtilidadId});
                }


        }).andWhere(function() {
           this.where(knex.raw("a.pedido_cliente_id :: varchar"), Cnts.db.LIKE, "%" + terminoBusqueda + "%").
           orWhere("d.tercero_id", Cnts.db.LIKE, "%" + terminoBusqueda + "%").
           orWhere("d.nombre_tercero", Cnts.db.LIKE, "%" + terminoBusqueda + "%").
           orWhere("e.vendedor_id", Cnts.db.LIKE, "%" + terminoBusqueda + "%").
           orWhere("e.nombre", Cnts.db.LIKE, "%" + terminoBusqueda + "%");
        }).
        limit(Stns.limit).
        offset((pagina - 1) * Stns.limit);
        // console.log('consultarDocumentosTemporalesClientes :::::::::::::::::::::: ', this.Glb.sql(query));

        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async consultarDocumentosTemporalesFarmacias(empresaId, centroUtilidadId, bodegaId ,terminoBusqueda , tipo, pagina){
        let campos = [
            "a.doc_tmp_id as documento_temporal_id",
            "a.usuario_id",
            "a.solicitud_prod_a_bod_ppal_id as numero_pedido",
            "c.farmacia_id",
            "f.empresa_id",
            "c.centro_utilidad",
            "c.bodega as bodega_id",
            "f.razon_social as nombre_farmacia",
            "d.descripcion as nombre_bodega",
            "c.usuario_id as usuario_genero",
            "g.nombre as nombre_usuario",
            "c.estado as esta_actual_pedido",
            knex.raw("case when c.estado = '0' then 'No Asignado'\
                 when c.estado = '1' then 'Asignado'\
                 when c.estado = '2' then 'Auditado'\
                 when c.estado = '3' then 'En Zona Despacho'\
                 when c.estado = '4' then 'Despachado'\
                 when c.estado = '5' then 'Despachado con Pendientes'\
                 when c.estado = '6' then 'Separacion Finalizada'\
                 when c.estado = '7' then 'En Auditoria'\
                 when c.estado = '8' then 'Auditado con pdtes'\
                 when c.estado = '9' then 'En zona con pdtes' end as descripcion_estado_actual_pedido"),
            "a.estado as estado_separacion",
            knex.raw("case when a.estado = '0' then 'Separacion en Proceso'\
                 when a.estado = '1' then 'Separacion Finalizada'\
                 when a.estado = '2' then 'En Auditoria' end as descripcion_estado_separacion"),
            knex.raw("to_char(c.fecha_registro, 'dd-mm-yyyy') as fecha_registro"),
            knex.raw("to_char(b.fecha_registro, 'dd-mm-yyyy') as fecha_separacion_pedido")
        ];

        let query = knex.column(campos).
        from("inv_bodegas_movimiento_tmp_despachos_farmacias as a").
        innerJoin("inv_bodegas_movimiento_tmp as b", function(){
            this.on("a.doc_tmp_id"," b.doc_tmp_id").
            on("a.usuario_id" , "b.usuario_id");
        }).
        innerJoin("solicitud_productos_a_bodega_principal as c","a.solicitud_prod_a_bod_ppal_id ", "c.solicitud_prod_a_bod_ppal_id").
        innerJoin("bodegas as d", function(){
            this.on("c.farmacia_id","d.empresa_id").
            on("c.centro_utilidad" , "d.centro_utilidad").
            on("c.bodega", "d.bodega");
        }).
        innerJoin("centros_utilidad as e", function(){
            this.on("d.empresa_id" , "e.empresa_id").
            on("d.centro_utilidad" , "e.centro_utilidad");
        }).
        innerJoin("empresas as f", "e.empresa_id" , "f.empresa_id").
        innerJoin("system_usuarios as g", "c.usuario_id" , "g.usuario_id").
        where(function(){
            var sql_empresa = "c.farmacia_id";


            if (tipo == 'proceso') {
                this.where("a.estado" , "0");
            }
            else { //finalizados
                //en auditoria se necesia filtrar por la empresa de donde sale el pedido ademas por centro de utilidad y bodega
                sql_empresa = "c.empresa_destino";
                this.whereRaw("a.estado IN ('1','2') and  c.bodega_destino = :1 and c.centro_destino = :2", {1: centroUtilidadId, 2: bodegaId});
            }
            this.where(sql_empresa, empresaId);
        }).
        andWhere(function() {
           this.where(knex.raw("a.solicitud_prod_a_bod_ppal_id :: varchar"), Cnts.db.LIKE, "%" + terminoBusqueda + "%").
           orWhere("f.razon_social", Cnts.db.LIKE, "%" + terminoBusqueda + "%").
           orWhere("d.descripcion", Cnts.db.LIKE, "%" + terminoBusqueda + "%").
           orWhere("g.nombre", Cnts.db.LIKE, "%" + terminoBusqueda + "%");
        }).
        limit(Stns.limit).
        offset((pagina - 1) * Stns.limit);
        console.log('consultarDocumentosTemporalesFarmacias :::::::::::::::::::::: ', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }



    async __asignarResponsableDespacho(empresaId, prefijoDocumento, numeroDocumento, usuarioIdAuditor, transaccion = null){
        let sql = ` UPDATE inv_bodegas_movimiento SET usuario_id = :4 WHERE empresa_id = :1 AND prefijo = :2 AND numero = :3 ; `;
        let query =  knex.raw(sql, {1:empresaId, 2:prefijoDocumento, 3:numeroDocumento, 4:usuarioIdAuditor});
        if(transaccion) query.transacting(transaccion);
        // console.log('__asignarResponsableDespacho :::::::::::::::::::::: ', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al asignar responsable despacho', null, null, transaccion);
    }

    async __ingresarDocumentoDespachoClientes(docTmpId, usuarioId, usuarioSeparador, empresaId, prefijoDocumento, numeroDocumento, transaccion = null){
        let sql = " INSERT INTO inv_bodegas_movimiento_despachos_clientes(empresa_id, prefijo, numero, tipo_id_tercero, tercero_id, pedido_cliente_id, rutaviaje_destinoempresa_id, observacion, fecha_registro, usuario_id )\
                SELECT :3 as empresa_id, :4 as prefijo, :5 as numero, a.tipo_id_tercero, a.tercero_id, a.pedido_cliente_id, a.rutaviaje_destinoempresa_id, a.observacion, NOW() as fecha_registro, :6 as usuario_id \
                FROM inv_bodegas_movimiento_tmp_despachos_clientes a WHERE a.doc_tmp_id = :1 AND a.usuario_id = :2 ";
        let query = knex.raw(sql, {1:docTmpId, 2:usuarioSeparador, 3:empresaId, 4:prefijoDocumento, 5:numeroDocumento, 6:usuarioId});
        if(transaccion) query.transacting(transaccion);
        // console.log('__ingresarDocumentoDespachoClientes :::::::::::::::::::::: ', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al ingresar documento despacho clientes', null, null, transaccion);
    }


    async __ingresarDocumentoDespachoFarmacias(docTmpId, usuarioId, usuarioSeparador, empresaId, prefijoDocumento, numeroDocumento, transaccion = null){
        let sql = ` INSERT INTO inv_bodegas_movimiento_despachos_farmacias(empresa_id, prefijo, numero, farmacia_id, solicitud_prod_a_bod_ppal_id, usuario_id,fecha_registro,rutaviaje_destinoempresa_id, sw_revisado, sw_entregado_off )
                    SELECT :3 as empresa_id, :4 as prefijo, :5 as numero, a.farmacia_id, a.solicitud_prod_a_bod_ppal_id, :6 as usuario_id, NOW() as fecha_registro, a.rutaviaje_destinoempresa_id, '1' as sw_revisado, '1' as sw_entregado_off
                    FROM inv_bodegas_movimiento_tmp_despachos_farmacias a WHERE a.doc_tmp_id = :1 AND a.usuario_id = :2 `;
        let query = knex.raw(sql, {1:docTmpId, 2:usuarioSeparador, 3:empresaId, 4:prefijoDocumento, 5:numeroDocumento, 6: usuarioId});
        if(transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al ingresar documento despacho farmacias', null, null, transaccion);
    }


    async __ingresarJustificacionesDespachos(docTmpId, usuarioId, usuarioSeparador, empresaId, prefijoDocumento, numeroDocumento, transaccion = null){
        let sql = " INSERT INTO inv_bodegas_movimiento_justificaciones_pendientes ( empresa_id, prefijo, numero, codigo_producto, cantidad_pendiente, observacion, existencia, usuario_id, justificacion_auditor, observacion_justificacion_separador, observacion_justificacion_auditor ) \
                SELECT :3 AS empresa_id, :4 AS prefijo, :5 AS numero, codigo_producto, cantidad_pendiente, observacion, existencia, :6 as usuario_id, justificacion_auditor, observacion_justificacion_separador, observacion_justificacion_auditor  FROM inv_bodegas_movimiento_tmp_justificaciones_pendientes\
                WHERE doc_tmp_id = :1 AND usuario_id = :2 ;  ";
        let query = knex.raw(sql, {1:docTmpId, 2:usuarioSeparador, 3:empresaId, 4:prefijoDocumento, 5:numeroDocumento, 6:usuarioId});
        if(transaccion) query.transacting(transaccion);
        // console.log('__ingresarJustificacionesDespachos :::::::::::::::::::::: ', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({result,transaccion});
    }



    async obtenerTotalDetalleDespacho(empresaId, prefijoDocumento, numeroDocumento, transaccion = null, documentos = null){
        let sql = ` SELECT
                    a.*,
                    to_char(a.fecha_vencimiento, 'YYYY-MM-DD 11:59:00') AS fecha_vencimiento_producto,
                    b.descripcion,
                    b.unidad_id,
		    b.contenido_unidad_venta,
		    b.codigo_cum,
		    b.codigo_invima,
                    c.descripcion as descripcion_unidad,
                    fc_descripcion_producto(b.codigo_producto) as nombre,
                    (a.porcentaje_gravamen) as porcentaje_gravamen,
                    (a.valor_unitario*(a.porcentaje_gravamen/100)) as iva,
                    (a.valor_unitario) as valor_unitario_sin_iva,
                    (a.valor_unitario*a.cantidad) as valor_total_sin_iva,
                    (a.valor_unitario+(a.valor_unitario*(a.porcentaje_gravamen/100))) as valor_unitario_iva,
                    ((a.cantidad)*(a.valor_unitario+(a.valor_unitario*(a.porcentaje_gravamen/100)))) as valor_total_iva,
                    (((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad) as valor_unit_1,
                    ((a.total_costo/a.cantidad)-(((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad)) as iva_1,
                    ((((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad)*a.cantidad) as valor_total_1,
                    (((a.total_costo/a.cantidad)-(((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad))*a.cantidad) as iva_total_1,
                    to_char(((a.cantidad)*(a.valor_unitario+(a.valor_unitario*(a.porcentaje_gravamen/100)))),'LFM9,999,999.00') as valor_total_iva_2,
                    round(((a.cantidad)*(a.valor_unitario+(a.valor_unitario*(a.porcentaje_gravamen/100))))::numeric, 2) AS valor_total_iva_3,
                    to_char((a.valor_unitario+(a.valor_unitario*(a.porcentaje_gravamen/100))),'LFM9,999,999.00') as valor_unitario_iva_2,
                    round((a.valor_unitario+(a.valor_unitario*(a.porcentaje_gravamen/100)))::numeric,2) as valor_unitario_iva_3,
                    to_char(a.valor_unitario,'LFM9,999,999.00') as valor_unitario_2,(a.total_costo/a.cantidad) as costo
                FROM
                    inv_bodegas_movimiento_d as a
                    inner join inventarios_productos as b on b.codigo_producto = a.codigo_producto
                    inner join unidades as c on  c.unidad_id = b.unidad_id
                WHERE
                ${documentos ? `(a.empresa_id, a.prefijo, a.numero) in (${documentos.map(el => `('${el.empresa_id}', '${el.prefijo}', ${el.numero})`).join(', ')})` : `a.empresa_id = :1 AND a.prefijo = :2 AND a.numero = :3`}
                    ORDER BY a.codigo_producto `;
        let query = knex.raw(sql, {1:empresaId, 2:prefijoDocumento, 3:numeroDocumento});
        if(transaccion) query.transacting(transaccion);
        // console.log('obtenerTotalDetalleDespacho :::::::::::::::::::::: ', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({result, transaccion});
    }



    async obtenerTotalDetalleDespachoAutomatico(empresaId, prefijoDocumento, numeroDocumento, transaccion = null){
        let sql = `SELECT
                    a.movimiento_id,
                    a.empresa_id,
                    a.prefijo,
                    a.numero,
                    a.centro_utilidad,
                    a.bodega,
                    a.codigo_producto,
                    a.cantidad,
                    a.porcentaje_gravamen,

                    (
                        CASE WHEN a.porcentaje_gravamen > 0 AND d.sw_entregado_off  IS NOT NULL
                        THEN replace(to_char( ( (a.total_costo / ((a.porcentaje_gravamen / 100) + 1)) ) , '9999999999999999999999999999999999999999999999999999999999999999999999999999.99'),' ','')::numeric
                        ELSE a.total_costo
                        END
                    )as total_costo,

                    a.existencia_bodega,
                    a.existencia_inventario,
                    a.costo_inventario,
                    a.fecha_vencimiento,
                    a.lote,
                    a.fecha_vencimiento::varchar as fv,
                    a.observacion_cambio,
                    a.valor_unitario,
                    a.total_costo_pedido,
                    a.cantidad_recibida,
                    a.cantidad_sistema,
                    a.numero_caja,
                    a.tipo_caja,
                    a.cantidad_facturada,
                    a.cantidad_pendiente_por_facturar,
                    to_char(a.fecha_vencimiento, 'YYYY-MM-DD 11:59:00') AS fecha_vencimiento_producto,
                    b.descripcion,
                    b.unidad_id,
            b.contenido_unidad_venta,
            b.codigo_cum,
            b.codigo_invima,
                    c.descripcion as descripcion_unidad,
                    fc_descripcion_producto(b.codigo_producto) as nombre,
                    (a.valor_unitario*(a.porcentaje_gravamen/100)) as iva,
                    (a.valor_unitario+(a.valor_unitario*(a.porcentaje_gravamen/100))) as valor_unitario_iva,
                    ((a.cantidad)*(a.valor_unitario+(a.valor_unitario*(a.porcentaje_gravamen/100)))) as valor_total_iva,
                    (((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad) as valor_unit_1,
                    ((a.total_costo/a.cantidad)-(((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad)) as iva_1,
                    ((((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad)*a.cantidad) as valor_total_1,
                    d.sw_entregado_off
                    FROM
                    inv_bodegas_movimiento_d as a
                        INNER JOIN inventarios_productos as b
                            ON b.codigo_producto = a.codigo_producto
                        INNER JOIN unidades as c
                            ON c.unidad_id = b.unidad_id
                    LEFT JOIN inv_bodegas_movimiento_despachos_farmacias as d
                            ON d.numero = :4 AND d.prefijo = :2 AND d.empresa_id = :1
                    WHERE
                        a.empresa_id = :1
                        AND a.prefijo = :2
                        AND a.numero = :3
                    ORDER BY a.codigo_producto;`;

        let query = knex.raw(sql, {1:empresaId, 2:prefijoDocumento, 3:numeroDocumento, 4:Number(numeroDocumento)});
        if(transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({result, transaccion});
    }

    async __insertarOrdenCompraAutomatica(obj){
        let tercero = {tercero_id :null, tipo_id: null};
        if(obj.terceroDestino){
            tercero.tercero_id = obj.terceroDestino.tercero_id;
            tercero.tipo_id = obj.terceroDestino.tipo_id_tercero;
        }
        let parametros:any = {
            orden_pedido_id: knex.raw("(select max(orden_pedido_id) +1 from compras_ordenes_pedidos)"),
            codigo_unidad_negocio: obj.unidadNegocio,
            codigo_proveedor_id: obj.codigoProveedor,
            empresa_id: knex.raw(`(select empresa_id from unidades_negocio where codigo_unidad_negocio = '${obj.unidadNegocio}' and empresa_id = '${obj.empresaPedido}') `),
            observacion: obj.observacion,
            usuario_id: obj.usuarioId,
            estado: '1',
            fecha_orden: 'now()',
            empresa_id_pedido: knex.raw(`(select empresa_id from unidades_negocio where codigo_unidad_negocio = '${obj.unidadNegocio}' and empresa_id = '${obj.empresaPedido}') `),
            centro_utilidad_pedido: obj.centroUtilidadPedido || null,
            bodega_pedido: obj.bodegaPedido || null,
            tercero_id: tercero.tercero_id,
            tipo_id_tercero: tercero.tipo_id
        };

        if(obj.terminarOrden) parametros = {...parametros, estado: '0', fecha_verificado: 'now()', fecha_ingreso: 'now()', fecha_recibido: 'now()',}
        var query = knex("compras_ordenes_pedidos").returning("orden_pedido_id").insert(parametros);
        console.log('__insertarOrdenCompraAutomatica :::::::::::::::::::::: ', this.Glb.sql(query));
        if(obj.trx) query.transacting(obj.trx);
        let result = await this.Glb.builderSelectResponse(query, true, obj.trx);
        return this.Glb.checkQueryAll(result, 'Error al insertar la orden de compra automatica', 'orden_pedido_id', null, obj.trx);
    }

    async __gestionaDetalleOrdenCompraAutomatica(obj){
        let sql = ` INSERT INTO compras_ordenes_pedidos_detalle ( orden_pedido_id,codigo_producto,numero_unidades,valor,porc_iva,estado, lote_temp, fecha_vencimiento_temp)
                    select  :4 as orden_pedido_id, codigo_producto, cantidad  as numero_unidades, valor_unitario as valor, porcentaje_gravamen as porc_iva, 1 as estado,   lote as lote_temp , fecha_vencimiento  as fecha_vencimiento_temp
                    from inv_bodegas_movimiento_d ibmd where empresa_id = :1 and  prefijo = :2 and numero =  :3 `;
        let query = knex.raw(sql, {1:obj.empresaId, 2:obj.prefijoDocumento, 3:obj.numeracionDocumento, 4:obj.ordenCompraId});
        if(obj.trx) query.transacting(obj.trx);
        let result = await this.Glb.builderSelectResponse(query, true, obj.trx);
        return this.Glb.checkQueryAll(result, 'Error al insertar la orden de compra automatica', null, null, obj.trx);
    }

    async finalizarOrdenCompra(ordenCompraId, ordenCompraFinalizada, transaccion){
        let sql = `  update compras_ordenes_pedidos set sw_orden_compra_finalizada = :2 where orden_pedido_id = :1  -- and estado='1'`;
        let query = knex.raw(sql, {1:ordenCompraId, 2:ordenCompraFinalizada});
        if(transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al finalizar la orden de compra automatica', null, null, transaccion);
    }


    async obtenerDocumentoBodega(obj){
        let queryA:any;
        let queryB:any;
        let queryUnion:any;
        let queryBase = knex.select([ knex.raw("m.*"),
        knex.raw("c.inv_tipo_movimiento as tipo_movimiento"),
        knex.raw("b.tipo_doc_general_id as tipo_doc_bodega_id"),
        knex.raw("c.descripcion as tipo_clase_documento"),
        knex.raw("b.descripcion")
        ]).from('inv_bodegas_movimiento as m').join('inv_bodegas_documentos as a', function () {
            this.on("a.documento_id", "m.documento_id")
                    .on("a.empresa_id"," m.empresa_id")
                    .on("a.centro_utilidad"," m.centro_utilidad")
                    .on("a.bodega"," m.bodega");
        }).join('documentos as b', function(){
            this.on("b.documento_id","a.documento_id")
                    .on("b.empresa_id","a.empresa_id");
        }).join("tipos_doc_generales as c", function(){
            this.on("c.tipo_doc_general_id","b.tipo_doc_general_id");
        });

        if(obj.tipo === 1 || obj.tipo  == undefined){
            queryA = queryBase.clone()
            .select([knex.raw("vop.observacion as obs_pedido"), knex.raw("vop.pedido_cliente_id as pedido"), "vop.tipo_id_vendedor", "vop.vendedor_id"])
            .leftJoin("inv_bodegas_movimiento_despachos_clientes as dc", function(){
                this.on("m.empresa_id","dc.empresa_id")
                    .on("m.prefijo","dc.prefijo")
                    .on("m.numero","dc.numero");
            }).leftJoin("ventas_ordenes_pedidos as vop", function(){
                this.on("dc.pedido_cliente_id","vop.pedido_cliente_id");
            }).where(knex.raw(`(m.empresa_id, m.prefijo, m.numero) in (${obj.documentos.map(el => `('${el.empresa_id}', '${el.prefijo}', ${el.numero})`).join(', ')})`)).as("x");
            if(obj.terceroId && obj.tipoIdTercero)
                queryA.andWhere("vop.tipo_id_tercero", obj.tipoIdTercero).andWhere("vop.tercero_id", obj.terceroId);
            queryUnion = queryA.clone();
        } if(obj.tipo === 2 || obj.tipo  == undefined){
            queryB =  queryBase.clone()
            .select([knex.raw("sp.observacion as obs_pedido"), knex.raw("vop.solicitud_prod_a_bod_ppal_id as pedido"), knex.raw("null as tipo_id_vendedor"), knex.raw("null as vendedor_id")])
            .leftJoin("inv_bodegas_movimiento_despachos_farmacias as dc", function(){
                this.on("m.empresa_id","dc.empresa_id")
                    .on("m.prefijo","dc.prefijo")
                    .on("m.numero","dc.numero");
            }).leftJoin("solicitud_productos_a_bodega_principal as sp", function(){
                this.on("dc.solicitud_prod_a_bod_ppal_id","sp.solicitud_prod_a_bod_ppal_id");
            }).where(knex.raw(`(m.empresa_id, m.prefijo, m.numero) in (${obj.documentos.map(el => `('${el.empresa_id}', '${el.prefijo}', ${el.numero})`).join(', ')})`)).as("z");
            queryUnion = queryB.clone();
        } if(obj.tipo  == undefined){
            queryUnion = knex.select('*')
            .from(queryA)
            .union(function(){
                this.select('*')
                .from(queryB);
            })
        }
        queryUnion.as("y");
        let  query =  knex.column([
            "y.documento_id",
            "y.empresa_id",
            knex.raw("(SELECT e.razon_social FROM empresas as e WHERE e.empresa_id = y.empresa_id) as nombre_empresa"),
            "y.centro_utilidad",
            knex.raw("(SELECT c.descripcion FROM centros_utilidad as c WHERE c.centro_utilidad = y.centro_utilidad and c.empresa_id = y.empresa_id) as nombre_centro_utilidad"),
            "y.bodega",
            knex.raw("(SELECT b.descripcion FROM bodegas as b WHERE b.empresa_id = y.empresa_id AND b.centro_utilidad = y.centro_utilidad and b.bodega = y.bodega) as nombre_bodega"),
            knex.raw("(SELECT count(*) from inv_bodegas_movimiento_d xx where  xx.empresa_id = y.empresa_id and xx.prefijo = y.prefijo and xx.numero = y.numero) as numero_items"),
            "y.prefijo",
            "y.numero",
            "y.observacion",
            "y.sw_estado",
            "y.usuario_id",
            knex.raw("(SELECT u.nombre FROM system_usuarios as u WHERE u.usuario_id = y.usuario_id) as nombre_usuario"),
            "y.fecha_registro",
            "y.total_costo",
            "y.abreviatura",
            "y.empresa_destino",
            "y.sw_verificado",
            "y.porcentaje_rtf",
            "y.porcentaje_ica",
            "y.porcentaje_reteiva",
            "y.tipo_movimiento",
            "y.tipo_doc_bodega_id",
            "y.tipo_clase_documento",
            "y.descripcion",
            "y.pedido",
            "y.tipo_id_vendedor",
            "y.vendedor_id",
            knex.raw("list(y.obs_pedido) as obs_pedido")
        ])
            .select()
            .from(queryUnion)
            .groupBy(knex.raw("1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29"));

        // console.log('query for fix is: ', query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al finalizar la orden de compra automatica');
    }

    async listarProductosParaActas(ordenCompraId, transaccion){
        var columna = [
            "a.empresa_id_pedido",
            "a.centro_utilidad_pedido",
            "a.bodega_pedido",
            "b.orden_pedido_id",
            "b.codigo_producto",
            knex.raw("fc_descripcion_producto_alterno(b.codigo_producto) AS descripcion"),
            "b.numero_unidades",
            "b.valor",
            "b.porc_iva",
            "b.fecha_vencimiento_temp",
            knex.raw("to_char(b.fecha_vencimiento_temp,'YYYY-MM-DD') AS fv"),
            "b.lote_temp",
            "b.item_id",
            knex.raw(`CASE WHEN  b.codigo_producto in (
                                 select a.codigo_producto
                                 from esm_acta_tecnica a
                                 WHERE   \
                                 a.orden_pedido_id=b.orden_pedido_id
                                )
                               THEN '1' ELSE '0' END AS estado_acta `)
        ];

        var query = knex.select(columna)
            .from('compras_ordenes_pedidos_detalle as b')
            .innerJoin('compras_ordenes_pedidos as a',
                    function () {
                        this.on("b.orden_pedido_id", "a.orden_pedido_id");
                    })
            .where(function () {
                this.andWhere("b.orden_pedido_id", ordenCompraId);
            });
        if(transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({result, transaccion});
    }


    async listarDespachosAuditados(empresaId, prefijos, fechaInicial, fechaFinal, prefijo, numero, registroUnico, pagina){
        let fecha = !registroUnico ? `a.fecha_registro between :fechaInicial and :fechaFinal and` : ``;
        let sql1 = ` a.*,
            (select
                        CASE WHEN id_orden_pedido_origen IS NULL THEN (select 'CT' || cast(id_orden_cotizacion_origen as text)  from ventas_ordenes_pedido_multiple_clientes  where  id_orden_pedido_origen = a.pedido and sw_tipo_pedido = '1' limit 1)
                            ELSE cast(id_orden_pedido_origen as text)
                        END   || ' - ' ||
                                    CASE
                            WHEN id_orden_pedido_destino IS NULL THEN 'PP'
                            ELSE cast(id_orden_pedido_destino as text)
                        END  || ' - ' ||
                                    CASE
                            WHEN id_orden_pedido_final IS NULL  OR id_orden_pedido_final = 0 THEN 'PP'
                            ELSE cast(id_orden_pedido_final as text)
                                    END || ' - ' || cast(coalesce(t.nombre_tercero, '') as text) || '' || cast(coalesce(b.descripcion, '') as text) as destino
                    from
                        ventas_ordenes_pedido_multiple_clientes as vopmc
                                            left join ventas_ordenes_pedidos_tmp vopt on (vopmc.id_orden_cotizacion_origen = vopt.pedido_cliente_id_tmp)
                                            left join terceros t on (vopt.tercero_id = t.tercero_id and vopt.tipo_id_tercero = t.tipo_id_tercero)
                                            left join bodegas b on (vopmc.farmacia_id = b.empresa_id and vopmc.centro_utilidad = b.centro_utilidad and vopmc.bodega = b.bodega)
                    where
                        id_orden_pedido_origen = a.pedido and vopmc.sw_tipo_pedido = '1' limit 1
                    ) as es_pedido_origen,
                    (SELECT
                            CASE
                                WHEN id_orden_pedido_origen IS NULL and id_orden_cotizacion_origen IS NOT NULL  THEN  (
                                                        select
                                                                'CT' || cast(id_orden_cotizacion_origen as text)
                                                        from
                                                                ventas_ordenes_pedido_multiple_clientes
                                                        where
                                                                id_orden_pedido_destino = a.pedido and sw_tipo_pedido = '1' limit 1)
                            WHEN id_orden_pedido_origen IS NULL and id_orden_cotizacion_origen IS NULL  THEN
                                'PF'
                                ELSE cast(id_orden_pedido_origen as text)
                            END   || ' - ' || CASE
                                WHEN id_orden_pedido_destino IS NULL THEN 'PP'
                                ELSE cast(id_orden_pedido_destino as text)
                            END  || ' - ' || CASE
                                WHEN id_orden_pedido_final IS NULL  OR id_orden_pedido_final = 0 THEN 'PP'
                                ELSE cast(id_orden_pedido_final as text)
                            END || ' - ' || cast(coalesce(t.nombre_tercero, '') as text) || '' || cast(coalesce(b.descripcion, '') as text) as destino
                        from
                            ventas_ordenes_pedido_multiple_clientes as vopmc
                                            left join ventas_ordenes_pedidos_tmp vopt on (vopmc.id_orden_cotizacion_origen = vopt.pedido_cliente_id_tmp)
                                            left join terceros t on (vopt.tercero_id = t.tercero_id and vopt.tipo_id_tercero = t.tipo_id_tercero)
                                            left join bodegas b on (vopmc.farmacia_id = b.empresa_id and vopmc.centro_utilidad = b.centro_utilidad and vopmc.bodega = b.bodega)
                        where
                            id_orden_pedido_destino = a.pedido and vopmc.sw_tipo_pedido = '1' limit 1
                        ) as es_pedido_destino,
                (
                            select
                                CASE
                                    WHEN id_orden_pedido_origen IS NULL THEN (select
                                        'CT' || cast(id_orden_cotizacion_origen as text)
                                    from
                                        ventas_ordenes_pedido_multiple_clientes
                                    where
                                        id_orden_pedido_final = a.pedido and sw_tipo_pedido = '1' limit 1)
                                    ELSE cast(id_orden_pedido_origen as text)
                                END   || ' - ' || CASE
                                    WHEN id_orden_pedido_destino IS NULL THEN 'PP'
                                    ELSE cast(id_orden_pedido_destino as text)
                                END  || ' - ' || CASE
                                    WHEN id_orden_pedido_final IS NULL  OR id_orden_pedido_final = 0 THEN 'PP'
                                    ELSE cast(id_orden_pedido_final as text)
                                END || ' - ' || cast(coalesce(t.nombre_tercero, '') as text) || '' || cast(coalesce(b.descripcion, '') as text) as destino
                            from
                                ventas_ordenes_pedido_multiple_clientes as vopmc
                                            left join ventas_ordenes_pedidos_tmp vopt on (vopmc.id_orden_cotizacion_origen = vopt.pedido_cliente_id_tmp)
                                            left join terceros t on (vopt.tercero_id = t.tercero_id and vopt.tipo_id_tercero = t.tipo_id_tercero)
                                            left join bodegas b on (vopmc.farmacia_id = b.empresa_id and vopmc.centro_utilidad = b.centro_utilidad and vopmc.bodega = b.bodega)
                            where
                                id_orden_pedido_final = a.pedido and vopmc.sw_tipo_pedido = '1' limit 1
                            ) as es_pedido_final

            from
            (`;

            let sql = `a.prefijo,
                a.numero,
                b.razon_social,
                a.empresa_id,
                a.bodega,
                to_char(a.fecha_registro, 'DD Mon YYYY')as fecha_registro,
                a.empresa_destino,
                c.tipo_id_tercero,
                c.tercero_id,
                (SELECT empr.razon_social FROM empresas empr WHERE empr.empresa_id = a.empresa_destino) as desc_empresa_destino,
                a.observacion,
                CASE WHEN c.pedido_cliente_id is null THEN d.solicitud_prod_a_bod_ppal_id WHEN d.solicitud_prod_a_bod_ppal_id is null THEN c.pedido_cliente_id end as pedido,
                CASE WHEN c.pedido_cliente_id is not null THEN 1 WHEN d.solicitud_prod_a_bod_ppal_id is not null THEN 2 end as tipo_pedido,
                e.bodega as bodega_destino,
                e.farmacia_id as empresa_destino
                FROM inv_bodegas_movimiento a
                INNER JOIN  empresas b ON b.empresa_id = a.empresa_id
                LEFT JOIN inv_bodegas_movimiento_despachos_clientes c
                ON  a.prefijo = c.prefijo AND a.numero = c.numero AND a.empresa_id = c.empresa_id
                LEFT JOIN inv_bodegas_movimiento_despachos_farmacias d ON  a.prefijo = d.prefijo AND a.numero = d.numero AND a.empresa_id = d.empresa_id
                LEFT JOIN solicitud_productos_a_bodega_principal e ON d.solicitud_prod_a_bod_ppal_id = e.solicitud_prod_a_bod_ppal_id
                WHERE ${fecha}
                (
                    a.prefijo :: varchar ${Cnts.db.LIKE}  :prefijo and
                    a.numero  :: varchar ${Cnts.db.LIKE}  :numero

                ) AND a.empresa_id :: varchar ${Cnts.db.LIKE}  :empresa_id
                AND a.prefijo IN (${prefijos})) as a`;

            var query = knex.select(knex.raw(sql1 +" "+knex.select(knex.raw(sql, {
                fechaInicial: fechaInicial,
                fechaFinal: fechaFinal,
                prefijo: "%"+ prefijo +"%",
                numero: "%"+ numero  +"%",
                empresa_id: empresaId
            })))).
            limit(Stns.limit).
            offset((pagina - 1) * Stns.limit).orderBy("a.prefijo", "desc");

        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }


    async obtenerEncabezadoLog(obj){
        var sql = " SELECT * FROM  logs_despachos_ws  WHERE  numero = :1 AND prefijo = :2 ; ";
        let query = knex.raw(sql, { 1:obj.numeroDocumento, 2:obj.prefijoDocumento });
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async obtenerBodegaMovimiento(obj){
        let columna = [
            "documento_id",
            "bodega",
            "observacion",
            "sw_estado",
            "usuario_id",
            "fecha_registro",
            "total_costo",
            "abreviatura",
            "empresa_destino",
            "sw_verificado",
            "porcentaje_rtf",
            "porcentaje_ica",
            "porcentaje_reteiva",
            "porcentaje_cree"
        ];

        var query = knex.select(columna)
            .from('inv_bodegas_movimiento as a')
            .where(function() {
            })
            .andWhere('a.empresa_id', obj.empresa)
            .andWhere('a.prefijo', obj.prefijoDocumento)
            .andWhere('a.numero', obj.numeroDocumento);
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, null, true);
    }

    async ingresarLogsSincronizacionDespachos(obj){
        let sql = " insert into logs_despachos_ws (tipo_pedido, numero_pedido, empresa_id, prefijo, numero, datos_envidos, datos_recibidos, tipo, error)\
            values ( :1, :2, :3, :4, :5, :6, :7, :8, :9 ) ; ";
        let resultado = (obj.tipo === '1') ? obj.resultadoDetalle : obj.resultadoEncabezado;
        let query = knex.raw(sql, {
            1:(obj.tipoPedido === 1) ? "CL" : "FM",
            2:obj.numeroPedido,
            3:obj.empresa,
            4:obj.prefijoDocumento,
            5:obj.numeroDocumento,
            6:JSON.stringify(obj.parametros),
            7:JSON.stringify(resultado) || "",
            8:obj.tipo,
            9:(obj.error === true) ? '1' : '0'
        });
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al ingresar el log de la sincronización del despacho');
    }

    async detalleDocumentoAuditado(obj){
        let  sql = "SELECT a.codigo_producto,fc_descripcion_producto(a.codigo_producto) as descripcion, a.numero_caja, a.cantidad as cantidad_recibida,\
            CASE WHEN a.tipo_caja = '0' THEN 'CAJA' WHEN a.tipo_caja = '1' THEN 'Nevera' end as tipo, a.tipo_caja,\
            CASE WHEN b.pedido_cliente_id is null THEN c.solicitud_prod_a_bod_ppal_id WHEN c.solicitud_prod_a_bod_ppal_id is null THEN b.pedido_cliente_id end as pedido,\
            CASE WHEN b.pedido_cliente_id is not null THEN 0 WHEN c.solicitud_prod_a_bod_ppal_id is not null THEN 1 end as tipo_pedido,\n\
            to_char(a.fecha_vencimiento, 'YYYY-MM-DD') AS fecha_vencimiento,\
            a.lote,\
            a.porcentaje_gravamen,\
            a.valor_unitario,\
            (a.valor_unitario * a.cantidad) as total_costo\
            FROM inv_bodegas_movimiento_d a LEFT JOIN inv_bodegas_movimiento_despachos_clientes b\
            ON  a.prefijo = b.prefijo AND a.numero = b.numero AND a.empresa_id = b.empresa_id\
            LEFT JOIN inv_bodegas_movimiento_despachos_farmacias c\
            ON  a.prefijo = c.prefijo AND a.numero = c.numero AND a.empresa_id = c.empresa_id\
            WHERE a.prefijo :: varchar "+Cnts.db.LIKE+"  :prefijo\
            AND a.numero  :: varchar "+Cnts.db.LIKE+"  :numero\
            AND a.empresa_id :: varchar "+Cnts.db.LIKE+"  :empresa;";
   
        var parametros = {
            prefijo: "%"+ obj.prefijo +"%", 
            numero: "%"+ obj.numero +"%",
            empresa: obj.empresaId 
        };

        var query = knex.raw(sql, parametros);

        // console.log("detalleDocumentoAuditado Query ---------------------------------- ", this.Glb.sql(query))
        let result = await this.Glb.builderSelectResponse(query, true)
        return this.Glb.checkQueryAll(result)
    }



    async consultarNumeroMayorRotulo(obj){
        console.log("obj en consultarNumeroMayorRotulo = ", obj);
        

        var sql = " select coalesce(max(a.numero_caja), 0) as numero_caja from inv_rotulo_caja a \
                where   solicitud_prod_a_bod_ppal_id = :2 and (sw_despachado = '0' or sw_despachado is null) and a.tipo = :3 and tipo_pedido = :4 ";

        var query = knex.raw(sql,  { 2: obj.numero_pedido, 3: obj.tipo_contenedor, 4: obj.tipo_pedido});
        // console.log("consultarNumeroMayorRotulo Query ---------------------------------- ", this.Glb.sql(query))
        let result = await this.Glb.builderSelectResponse(query, true)
        return this.Glb.checkQueryAll(result);
    }

    async consultar_rotulo_caja(obj){
        console.log("obj en consultar_rotulo_caja = ", obj);
        var sql = " select * from inv_rotulo_caja a where  a.documento_temporal_id = :1 and  numero_caja = :2 and solicitud_prod_a_bod_ppal_id = :3 and (sw_despachado = '0' or sw_despachado is null) and tipo_pedido = :4; ";

         var query = knex.raw(sql,  { 1: obj.documento_temporal_id ,2: obj.numero_caja, 3: obj.numero_pedido, 4: obj.tipo_pedido});
        // console.log("consultar_rotulo_caja Query ---------------------------------- ", this.Glb.sql(query))
        let result = await this.Glb.builderSelectResponse(query, true)
        return this.Glb.checkQueryAll(result);
    }

    async generar_rotulo_caja(obj){


        var query = knex("inv_rotulo_caja").
        insert({ 
                documento_id: obj.documento_temporal_id,
                solicitud_prod_a_bod_ppal_id: obj.numero_pedido,
                cliente: obj.nombre_cliente,
                direccion: obj.direccion_cliente,
                cantidad: obj.cantidad,
                ruta: obj.ruta,
                contenido :obj.contenido,
                usuario_registro: obj.usuario_id,
                numero_caja: obj.numero_caja,
                tipo: obj.tipo,
                documento_temporal_id: obj.documento_temporal_id,
                tipo_pedido: obj.tipoPedido,
                sede :obj.sede 
            });

            // console.log("generar_rotulo_caja Query ---------------------------------- ", this.Glb.sql(query))
            let result = await this.Glb.builderSelectResponse(query, true)
            return this.Glb.checkQueryAll(result);
    }

    async actualizarCajaDeTemporales(obj)
    {
                
        var sql = ``
        obj.temporales.map(temporal => {
            
            sql += `UPDATE inv_bodegas_movimiento_tmp_d SET numero_caja= '${obj.numero_caja}', tipo_caja = '${obj.tipo}' WHERE item_id = ${temporal.item_id};\n` 
        })

        var query = knex.raw(sql);

        // console.log("actualizarCajaDeTemporales Query ---------------------------------- ", this.Glb.sql(query))
        let result = await this.Glb.builderSelectResponse(query, true)
        return this.Glb.checkQueryAll(result);
    }




}

export default E008Query;
