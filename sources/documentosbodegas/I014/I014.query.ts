
import knex from '../../../config/db_connection';
import Error from '../../../global_helpers/error/error.helpers';
import Global from '../../../global_helpers/global.helpers';


class Query {

    Error: Error;
    Glb: Global;
    knex: any = knex;


    constructor() {
        this.Error = new Error();
        this.Glb = new Global();
    }


    async listarClientes(obj, transaccion = null) {
        var columnas = [knex.raw("DISTINCT ter.tipo_id_tercero as tipo_id_tercero"),
            "ter.tercero_id",
            "ter.direccion",
            "ter.telefono",
            "ter.nombre_tercero",
            "ter.dv",
            "tp.pais",
        knex.raw(`ter.tipo_id_tercero || ' ' ||ter.tercero_id || ' - ' || ter.nombre_tercero as descripcion`)

        ];

        var query = knex.select(columnas)
            .from('terceros as ter')
            .join('inv_bodegas_movimiento_despachos_clientes as b', function () {
                this.on("ter.tipo_id_tercero", "b.tipo_id_tercero")
                    .on("ter.tercero_id", "b.tercero_id")
                    .on('b.empresa_id', knex.raw("'" + obj.empresaId + "'"))
            }).join("tipo_pais AS tp ", "ter.tipo_pais_id", "tp.tipo_pais_id")
        if (obj.esTemporal == true|| obj.esTemporal == 'true') {
            query.where(function () {
                this.andWhere(knex.raw(`ter.tercero_id  = '${obj.termino_busqueda}'`))
                this.andWhere(knex.raw(`ter.tipo_id_tercero  = '${obj.tipo_id_tercero}'`))
            })
                .limit(1);
        } else {
            query.where(function () {
                this.andWhere(knex.raw(`ter.nombre_tercero  ilike '%${obj.termino_busqueda}%'`))
                this.orWhere(knex.raw(`ter.tercero_id  ilike '%${obj.termino_busqueda}%'`))
            });
        }

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de listarClientes ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async listarRemisiones(obj, transaccion = null) {
        var columnas = [
            "a.empresa_id",
            "a.numero",
            "a.prefijo",
            "c.documento_id",
            "a.tipo_id_tercero",
            "a.tercero_id",
            "a.fecha_registro",
            "a.usuario_id",
            knex.raw("a.prefijo || '-' || a.numero as descripcion"),
            knex.raw("c.total_costo as valor_total"),
            knex.raw("c.observacion as observaciones")
        ];

        var query = knex.select(columnas)
            .from('inv_bodegas_movimiento_despachos_clientes as a')
            .innerJoin("inv_bodegas_movimiento AS c", function () {
                this.on("a.empresa_id", "c.empresa_id")
                    .on("a.prefijo", "c.prefijo")
                    .on("a.numero", "c.numero")
            }).leftJoin("inv_bodegas_movimiento_devolucion_cliente AS d", function () {
                this.on("a.prefijo", "d.prefijo_doc_cliente")
                    .on("a.numero", "d.numero_doc_cliente")
            }).leftJoin("inv_facturas_xconsumo_tmp_d AS e", function () {
                this.on("a.prefijo", "e.prefijo")
                    .on("a.numero", "e.factura_fiscal")
            }).leftJoin("inv_facturas_xconsumo_tmp AS f", function () {
                this.on("e.id_factura_xconsumo", "f.id_factura_xconsumo")
            });

        if (obj.esTemporal == true || obj.esTemporal == 'true') {
            query.where('a.numero', obj.numero)
                .andWhere('a.prefijo', obj.prefijo_idc)
        }else{
            query.where('a.tipo_id_tercero', obj.tipo_documento)
            .andWhere('a.tercero_id', obj.documento)
            .andWhere('a.factura_gener', '0')
            .andWhere('c.sw_estado', '1')
            .andWhere(knex.raw("d.numero is NULL"))
        }

        query.where('a.empresa_id', obj.empresaId)
        .andWhere('c.centro_utilidad', obj.centroUtilidadId)
        .andWhere('c.bodega', obj.bodegaId)
        .andWhere(knex.raw("(f.prefijo is NULL  AND f.factura_fiscal is NULL)"))
        .groupBy(knex.raw("1,2,3,4,5,6,7,8,9,10,11"));

      

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de listarRemisiones ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async listarProductosRemision(obj, transaccion = null) {

        var columnas = [
            knex.raw("a.movimiento_id as item_id"),
            "a.empresa_id",
            "a.prefijo",
            "a.numero",
            "a.codigo_producto",
            knex.raw("fc_descripcion_producto(\"a\".\"codigo_producto\") as descripcion_producto"),
            "a.cantidad",
            "a.fecha_vencimiento",
            "a.lote",
            "a.valor_unitario",
            knex.raw("a.porcentaje_gravamen as porc_iva"),
            knex.raw("(\"a\".\"valor_unitario\" * (\"a\".\"porcentaje_gravamen\"/100)) as iva"),
            knex.raw("(\"a\".\"valor_unitario\" +(\"a\".\"valor_unitario\" *(\"a\".\"porcentaje_gravamen\"/100))) as valor_unitario_iva"),
            knex.raw("((\"a\".\"cantidad\") * (\"a\".\"valor_unitario\" +(\"a\".\"valor_unitario\" *(\"a\".\"porcentaje_gravamen\"/100)))) as valor_total_iva"),
            knex.raw("a.costo_inventario as costo"),
            "param.torre",
            "invenPro.tipo_producto_id"
        ];

        var query = knex.select(columnas)
            .from("inv_bodegas_movimiento_d AS a")
            .innerJoin("inventarios AS i", function () {
                this.on("a.codigo_producto", "i.codigo_producto")
                        .on("a.empresa_id", "i.empresa_id")
            })
            .innerJoin("inventarios_productos AS invenPro ", "a.codigo_producto", "invenPro.codigo_producto")
            .leftJoin("param_torreproducto AS param", "a.codigo_producto", "param.codigo_producto")
            .where('a.prefijo', obj.prefijo)
            .andWhere("a.numero", obj.numero_doc)
            .andWhere("a.empresa_id", obj.empresaId)
            .andWhere("a.centro_utilidad", obj.centroUtilidadId)
            .andWhere("a.bodega", obj.bodegaId);


        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de listarProductosRemision ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async modificarDevolucionFacturaTmp (obj, transaccion = null)
    {
        var query = knex("inv_bodegas_movimiento_tmp")
            .where('doc_tmp_id', obj.doc_tmp_id)
            .update({
                abreviatura: obj.abreviatura,
                empresa_destino: obj.destino
            });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de modificarDevolucionFacturaTmp ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar la factura de la devolucion .', null, null, transaccion);
    }
    async generarMovimientoDevolucionClienteTmp(obj, transaccion = null)
    {
        var query = knex("inv_bodegas_movimiento_tmp_devolucion_cliente").
            insert({
                empresa_id: obj.empresaId, 
                doc_tmp_id: obj.doc_tmp_id, 
                prefijo: obj.prefijo_factura,
                numero: obj.numero_factura, 
                usuario_id: obj.usuarioId, 
                tipo_id_tercero: obj.tipo_id_tercero,
                tercero_id: obj.tercero_id
            });

      if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de generarMovimientoDevolucionClienteTmp ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el temporal de la devolucion.', null, null, transaccion);
    }

    async insertarProductosDevolucionAutomaticamente(obj, transaccion = null)
    {
        var sql = ` INSERT INTO inv_bodegas_movimiento_tmp_d (bodega, cantidad, centro_utilidad,  codigo_producto, doc_tmp_id, empresa_id, fecha_vencimiento, lote, usuario_id, item_id_compras, porcentaje_gravamen, total_costo, valor_unitario, total_costo_pedido)
        SELECT 
        ibmd.bodega, 
        ibmd.cantidad, 
        ibmd.centro_utilidad,  
        ibmd.codigo_producto,
        :1 as doc_tmp_id, 
        ibmd.empresa_id, 
        ibmd.fecha_vencimiento, 
        ibmd.lote, 
        :2 as usuario_id, 
        ibmd.movimiento_id as item_id_compras, 
        ibmd.porcentaje_gravamen, 
        ibmd.total_costo, 
        NULL AS valor_unitario, 
        ibmd.total_costo_pedido 
        from inv_bodegas_movimiento_d ibmd 
        inner join (
            select * 
            from  inv_bodegas_movimiento_despachos_clientes  
            where prefijo = :3 and numero = :4 and empresa_id = :5  and factura_gener = '0' 
            limit 1
        ) ibmdc on ibmdc.prefijo = ibmd.prefijo and ibmdc.numero = ibmd.numero  
        where ibmd.prefijo = :3 and ibmd.numero = :4 and ibmd.empresa_id = :5 and ibmd.centro_utilidad = :6 and ibmd.bodega = :7;`;

        var params = {
            1: obj.doc_tmp_id,
            2: obj.usuarioId,
            3: obj.prefijo_factura,
            4: obj.numero_factura,
            5: obj.empresaId,
            6: obj.centroUtilidadId,
            7: obj.bodegaId
        };

        const query = knex.raw(sql, params);

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de insertarProductosDevolucionAutomaticamente ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar la devolucion de la factura.', null, null, transaccion);
    }


    async consultarProductosDevueltos(obj, transaccion = null)
    {
        var columnas = [
            "a.item_id",
            "a.usuario_id",
            "a.doc_tmp_id",
            "a.empresa_id",
            "a.centro_utilidad",
            "a.bodega",
            "a.codigo_producto",
            "a.cantidad",
            "a.porcentaje_gravamen",
            "a.total_costo",
            "a.fecha_vencimiento",
            "a.lote",
            "a.local_prod",
            "a.valor_unitario",
            "a.total_costo_pedido",
            "a.sw_ingresonc",
            "a.item_id_compras",
            "a.lote_devuelto",
            "a.prefijo_temp",
            "a.observacion_cambio",
            knex.raw("COALESCE(a.cantidad_sistema,0)as cantidad_sistema"),
            knex.raw("fc_descripcion_producto(\"b\".\"codigo_producto\") as descripcion"),
            "b.contenido_unidad_venta",
            "b.unidad_id",
            "c.descripcion as descripcion_unidad",
            knex.raw("(((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad) as valor_unit"),
            knex.raw("(a.total_costo * (a.porcentaje_gravamen/100)) as iva"),
            knex.raw("((((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad)*a.cantidad) as valor_total"),
            knex.raw("(((a.total_costo/a.cantidad)-(((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad))*a.cantidad) as iva_total"),
            "a.numero_caja",
            "param.torre",
            "b.tipo_producto_id"
        ];

        var query = knex.select(columnas)
            .from("inv_bodegas_movimiento_tmp_d as a")
            .innerJoin("inventarios_productos as b", "b.codigo_producto", "a.codigo_producto")
            .innerJoin("unidades as c", "c.unidad_id", "b.unidad_id")
            .leftJoin("param_torreproducto AS param", "a.codigo_producto", "param.codigo_producto")
            .where('a.doc_tmp_id', obj.doc_tmp_id)
            .andWhere("a.usuario_id", obj.usuarioId)
            .orderBy("a.item_id", "asc");

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de consultarProductosDevueltos ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar la devolucion de la factura.', null, null, transaccion);
    }

    async consultarEstadoRemision(obj, transaccion = null)
    {

        var query = knex.select(['a.prefijo', 'a.numero'])
        .from('inv_bodegas_movimiento_despachos_clientes as a')
        .innerJoin("inv_bodegas_movimiento AS b", function () {
            this.on("a.empresa_id", "b.empresa_id")
                    .on("a.prefijo", "b.prefijo")
                    .on("a.numero", "b.numero")
        }).leftJoin("inv_bodegas_movimiento_devolucion_cliente AS c", function () {
            this.on("a.prefijo", "c.prefijo_doc_cliente")
                    .on("a.numero", "c.numero_doc_cliente")
        }).leftJoin("inv_facturas_xconsumo_tmp_d AS e", function () {
            this.on("a.prefijo", "e.prefijo")
                    .on("a.numero", "e.factura_fiscal")
        }).leftJoin("inv_facturas_xconsumo_tmp AS f", function () {
            this.on("e.id_factura_xconsumo", "f.id_factura_xconsumo")
        })
        .where('a.prefijo', obj.prefijo_doc_cliente)
        .andWhere('a.numero', obj.numero_doc_cliente)
        .andWhere('a.factura_gener', '0')
        .andWhere("b.sw_estado", "1")
        .andWhere(knex.raw("c.numero is NULL"))
        .andWhere('a.empresa_id', obj.empresaId)
        .andWhere('b.centro_utilidad', obj.centroUtilidadId)
        .andWhere('b.bodega', obj.bodegaId)
        .andWhere(knex.raw("(f.prefijo is NULL  AND f.factura_fiscal is NULL)"))
        .groupBy(knex.raw("1,2"));



        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de consultarProductosDevueltos ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({result, transaccion});
    }

    async updateEstadoDocumentoDepacho(obj, transaccion = null)
    {
        var query = knex("inv_bodegas_movimiento")
            .where('prefijo', obj.prefijo_doc_cliente)
            .andWhere('numero', obj.numero_doc_cliente)
            .update({ 'sw_estado': '0' });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de updateEstadoDocumentoDepacho ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el documento de despacho.', null, null, transaccion);
    }
   
    async modificarEstadoDespacho(obj, transaccion = null)
    {
  
        var query = knex("inv_bodegas_movimiento_despachos_clientes")
        .where('prefijo', obj.prefijo_doc_cliente)
        .andWhere('numero', obj.numero_doc_cliente)
        .update({
            factura_gener: '2',
        });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de modificarEstadoDespacho ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el documento de despacho.', null, null, transaccion);
    }
}
export default Query;