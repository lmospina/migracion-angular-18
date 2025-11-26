
import knex from '../../../config/db_connection';
import Error from '../../../global_helpers/error/error.helpers';
import Global from '../../../global_helpers/global.helpers';


class I008Query {

    Error: Error;
    Glb: Global;
    knex: any = knex;


    constructor() {
        this.Error = new Error();
        this.Glb = new Global();
    }


    async listarTraslados(obj, transaccion = null) {

        var columnas = [
            "a.empresa_id",
            "a.prefijo",
            "a.numero",
            knex.raw("a.prefijo || '-' || a.numero as descripcion"),
            knex.raw("row_number() over (order by a.numero desc) as id")
        ];
        var query = knex
            .select(columnas);

        if (obj.empresaId !== '17') {
            query.from('inv_bodegas_movimiento_despachos_farmacias as a')
                .innerJoin("solicitud_productos_a_bodega_principal as b", "b.solicitud_prod_a_bod_ppal_id", "a.solicitud_prod_a_bod_ppal_id")
                .innerJoin("empresas as c", "c.empresa_id", "a.empresa_id")
                .where('b.farmacia_id', obj.empresaId)
                .andWhere('b.centro_utilidad', obj.centroUtilidadId)
                .andWhere('b.bodega', obj.bodegaId)
                .andWhere('a.sw_confirma', '0')
                .orderBy('a.numero', 'desc');

        } else {
            query.from('inv_bodegas_movimiento_despachos_clientes as a')
                .innerJoin("ventas_ordenes_pedidos as b", "b.pedido_cliente_id", "a.pedido_cliente_id")
                .innerJoin("empresas as c", "c.empresa_id", "a.empresa_id")
                .where('b.estado', '3')
                .andWhere('b.tercero_id', obj.empresaId)
                .andWhere('a.factura_gener', '0')
                .orderBy('a.numero', 'desc');

        }
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async listarProductosTraslados(obj, transaccion = null) {
        var subQuery = knex.raw("(\"invD\".\"cantidad\" -\"invD\".\"cantidad_recibida\")>0");
        var columnas = [
            "invD.movimiento_id",
            "invD.codigo_producto",
            "invD.total_costo",
            "invenPro.tipo_producto_id",
            knex.raw("(\"invD\".\"cantidad\" - \"invD\".\"cantidad_recibida\")::int as cantidad"),
            knex.raw("fc_descripcion_producto(\"invenPro\".\"codigo_producto\") as descripcion"),
            "invD.lote",
            knex.raw("to_char(\"invD\".\"fecha_vencimiento\", 'YYYY-MM-DD') as fecha_vencimiento")
        ];

        var query = knex.select(columnas)
            .from('inv_bodegas_movimiento_d AS invD')
            .innerJoin("inventarios_productos AS invenPro ", "invD.codigo_producto", "invenPro.codigo_producto")
            .where('invD.numero', obj.numero)
            .andWhere("invD.prefijo", obj.prefijo)
            .andWhere(subQuery);

        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async listarProductosValidados(obj, transaccion = null) {
        var columnas = [
            "invD.item_id",
            "invD.codigo_producto",
            "invD.total_costo",
            "invD.item_id_compras",
            "invenPro.tipo_producto_id",
            knex.raw("fc_descripcion_producto(\"invD\".\"codigo_producto\") as descripcion"),
            knex.raw("\"invD\".\"cantidad\"::int as cantidad"),
            "invD.lote",
            knex.raw("to_char(\"invD\".\"fecha_vencimiento\", 'YYYY-MM-DD') as fecha_vencimiento")
        ];

        var query = knex.select(columnas)
            .from('inv_bodegas_movimiento_tmp_d AS invD')
            .innerJoin("inventarios_productos AS invenPro ", function () {
                this.on("invD.codigo_producto", "invenPro.codigo_producto")
            })
            .where('invD.doc_tmp_id', obj.numero_doc)
            .andWhere("invD.usuario_id", obj.usuarioId);
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);

        return this.Glb.query({ result, transaccion });
    }

    async insertarIngresoDespachoTmp(obj, transaccion = null) {
        var query = knex(obj.tabla).
            insert({
                usuario_id: obj.usuario_id, doc_tmp_id: obj.doc_tmp_id, empresa_id: obj.empresa_id,
                prefijo: obj.prefijo, numero: obj.numero
            });
        console.log("\n\nQuery de insertarIngresoDespachoTmp ->   ", query.toString());
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);

        return this.Glb.checkQueryAll(result, 'Error al ingresar despacho temporal.', null, null, transaccion);
    }

    async consultarItem(obj, transaccion = null) {
        var query = knex
            .select()
            .from('inv_bodegas_movimiento_tmp_d')
            .where('empresa_id', obj.empresaId)
            .andWhere('doc_tmp_id', obj.docTmpId)
            .andWhere('centro_utilidad', obj.centroUtilidadId)
            .andWhere('bodega', obj.bodegaId)
            .andWhere('codigo_producto', obj.codProducto)
            .andWhere('lote', obj.lote)
            .andWhere('fecha_vencimiento', obj.fechaVencimiento);

        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.query({ result, transaccion });

    }

    async modificarAgregarItem(obj, transaccion = null) {
        var query = knex("inv_bodegas_movimiento_tmp_d")
            .where('empresa_id', obj.empresaId)
            .andWhere('doc_tmp_id', obj.docTmpId)
            .andWhere('centro_utilidad', obj.centroUtilidadId)
            .andWhere('bodega', obj.bodegaId)
            .andWhere('codigo_producto', obj.codProducto)
            .andWhere('lote', obj.lote)
            .andWhere('fecha_vencimiento', obj.fechaVencimiento)
            .update('cantidad', knex.raw('cantidad +' + obj.cantidad_enviada));
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar la cantidad del producto.', null, null, transaccion);
    }

    async agregarItem(obj, transaccion = null) {
        var query = knex("inv_bodegas_movimiento_tmp_d").
            insert({
                bodega: obj.bodegaId, cantidad: obj.cantidad_enviada, centro_utilidad: obj.centroUtilidadId,
                codigo_producto: obj.codProducto, doc_tmp_id: obj.docTmpId, empresa_id: obj.empresaId,
                fecha_vencimiento: obj.fechaVencimiento, lote: obj.lote, usuario_id: obj.usuarioId,
                item_id_compras: obj.item_id, total_costo: obj.total_costo
            });
        console.log("\n\nQuery de agregarItem ->   ", query.toString());
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el item temporal.', null, null, transaccion);

    }

    async actualizarMovimientoD(obj, transaccion = null) {
        var query = knex("inv_bodegas_movimiento_d")
            .where('movimiento_id', obj.item_id)
            .update('cantidad_recibida', knex.raw('cantidad_recibida +' + obj.cantidad_enviada));
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el movimiento.', null, null, transaccion);
    }

    async eliminarItem(obj, transaccion = null) {
        var query = knex("inv_bodegas_movimiento_tmp_d").
            where('doc_tmp_id', obj.docTmpId).
            andWhere('usuario_id', obj.usuarioId).
            andWhere('item_id', obj.item_id).
            del();
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el producto.', null, null, transaccion);
    }

    async restarCantidadMovimientoD(obj, transaccion = null) {
        var query = knex("inv_bodegas_movimiento_d")
            .where('movimiento_id', obj.item_id_compras)
            .update('cantidad_recibida', knex.raw('cantidad_recibida -' + obj.cantidad));

        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Error en restarCantidadMovimiento.', null, null, transaccion);

    }

    async consultarMovimientoIngresoDespachoFarmacia(obj, transaccion = null) {
        var query = knex
            .select()
            .from(obj.tabla_1)
            .where('empresa_despacho', obj.empresa_origen)
            .andWhere('prefijo_despacho', obj.prefijo_despacho)
            .andWhere('numero_despacho', obj.numero_despacho);
        console.log("\n\nQuery de consultarMovimientoIngresoDespachoFarmacia ->   ", query.toString());
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);

        return this.Glb.query({ result, transaccion });
    }

    async agregarMovimientoIngresoDespachoFarmacia(obj, transaccion = null) {
        console.log("AQUI FALLA.............", obj)

        var query = knex(obj.tabla_1).
            insert({
                empresa_id: obj.empresaId, prefijo: obj.prefijoDocumento, numero: obj.numeracionDocumento,
                empresa_despacho: obj.empresa_origen, prefijo_despacho: obj.prefijo_despacho, numero_despacho: obj.numero_despacho
            });
        console.log("\n\nQuery de agregarMovimientoIngresoDespachoFarmacia ->   ", query.toString());
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);

        return this.Glb.query({ result, transaccion });
    }

    async eliminarDocumentoIngresoDespachoTemporal(obj, transaccion = null) {
        var query = knex(obj.tabla).
            where('doc_tmp_id', obj.docTmpId).
            andWhere('usuario_id', obj.usuarioId).
            del();
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el documento temporal.', null, null, transaccion);
    }

    async eliminarDocumentoTemporal_d(obj, transaccion = null) {
        var query = knex("inv_bodegas_movimiento_tmp_d").
            where('doc_tmp_id', obj.docTmpId).
            andWhere('usuario_id', obj.usuarioId).
            del();
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el documento temporal.', null, null, transaccion);
    }

    async consultarBodegaOrigen(obj, transaccion = null) {
        console.log("AQUI FALLA", obj)
        var columnas = ["b.descripcion"];
        var join;

        if (obj.empresa_id === '17') {
            columnas.push("c.pedido_cliente_id as pedido");
            join = "inv_bodegas_movimiento_despachos_clientes";
        } else {
            columnas.push("c.solicitud_prod_a_bod_ppal_id as pedido");
            join = "inv_bodegas_movimiento_despachos_farmacias";
        }

        var query = knex
            .select(columnas)
            .from('inv_bodegas_movimiento as a')
            .innerJoin("bodegas as b", function () {
                this.on("b.empresa_id", "a.empresa_id")
                    .on("b.centro_utilidad", "a.centro_utilidad")
                    .on("b.bodega", "a.bodega");
            })
            .innerJoin(knex.raw(join + " as c"), function () {
                this.on("c.prefijo", "a.prefijo")
                    .on("c.numero", "a.numero");

            })
            .where('a.prefijo', obj.prefijo_despacho)
            .andWhere('a.numero', obj.numero_despacho);


        console.log("\n\nQuery de consultarBodegaOrigen ->   ", query.toString());
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al consultar bodega origen.', null, null, transaccion);
    }

    async consultarEfc(obj, transaccion = null) {
        var query = knex
            .select()
            .from(obj.tabla_1)
            .where('prefijo', obj.prefijo)
            .andWhere('numero', obj.numero)
            .andWhere('empresa_id', obj.empresa_id);
        console.log("\n\nQuery de consultarEfc ->   ", query.toString());
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al consultar EFC.', null, null, transaccion);
    }

    async consultarTrasladoPorDocumento(obj, transaccion = null) {
        var columnas = [
            "empresa_id",
            "prefijo",
            "numero",
            knex.raw("prefijo || '-' || numero as descripcion")
        ];

        var query = knex
            .select(columnas)
            .from(obj.tabla)
            .where('doc_tmp_id', obj.doc_tmp_id);

        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al consultar EFC.', null, null, transaccion);
    }
}
export default I008Query;
