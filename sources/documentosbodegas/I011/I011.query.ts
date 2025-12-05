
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

    async listarBodegas(parametros: any) {
        let query = knex
            .select()
            .from('bodegas')
            .where('empresa_id', parametros.empresaId)
            .andWhere('estado', 1)
            .andWhere('centro_utilidad', parametros.centroUtilidadId)

        // console.log("listarBodegas Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result);
    }

    async listarEmpresas() {
        let query = knex
            .select()
            .from('empresas')
            .whereIn('empresa_id', ['FD', 'HV', '01', 'FC'])
            .andWhere('sw_activa', '1');

        // console.log("listarEmpresas Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result);
    }

    async listarDevoluciones(parametros: any) {
        let subquery = knex
            .select('numero_doc_farmacia')
            .from('inv_documento_verificacion')
            .where('empresa_id', parametros.empresa);

        let query = knex
            .select()
            .from('inv_bodegas_movimiento')
            .where('prefijo', 'EDB')
            // .andWhere('empresa_destino', parametros.bodega)
            .andWhere(function () {


                if (parametros.bodega == 'EC') {
                    this.andWhere('empresa_destino', parametros.bodega)
                    this.orWhere('empresa_destino', '06')
                }
                else {
                    this.andWhere('empresa_destino', parametros.bodega)
                }
            })
            .andWhere('empresa_id', parametros.empresa)
            .andWhere('numero', 'not in', subquery)
            .orderBy('numero', 'desc')
            .limit(200);

        // console.log("listarDevoluciones Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result);
    }

    async consultarDetalleDevolucion(parametros: any) {
        let subQuery = knex.raw("(\"invD\".\"cantidad\" -\"invD\".\"cantidad_recibida\")>0");
        let columnas = [
            "invD.movimiento_id",
            "invD.codigo_producto",
            "invD.total_costo",
            "invenPro.tipo_producto_id",
            knex.raw("fc_descripcion_producto(\"invD\".\"codigo_producto\") as descripcion"),
            knex.raw("(\"invD\".\"cantidad\" -\"invD\".\"cantidad_recibida\")::integer as  cantidad"),
            "invD.lote",
            // "invD.fecha_vencimiento",
            knex.raw("to_char(\"invD\".\"fecha_vencimiento\", 'DD/MM/YYYY') as fecha_vencimiento"),
            // "param.torre"
            knex.raw("STRING_AGG(param.torre, ', ') AS torre")
        ];

        let query = knex.select(columnas)
            .from('inv_bodegas_movimiento_d AS invD')
            .innerJoin("inventarios_productos AS invenPro ", "invD.codigo_producto", "invenPro.codigo_producto")
            .innerJoin("existencias_bodegas AS exisLote", function () {
                this.on("invD.empresa_id", "exisLote.empresa_id")
                    .on("invD.centro_utilidad", "exisLote.centro_utilidad")
                    .on("invD.bodega", "exisLote.bodega")
                    .on("invD.codigo_producto", "exisLote.codigo_producto")
            })
            .innerJoin("inventarios AS i", function () {
                this.on("invenPro.codigo_producto", "i.codigo_producto")
                    .on("exisLote.empresa_id", "i.empresa_id")
                    .on("exisLote.codigo_producto", "i.codigo_producto")
            })
            // .leftJoin("param_torreproducto AS param", "invD.codigo_producto", "param.codigo_producto")
            .leftJoin('param_torreproducto as param', function () {
                this.on("param.codigo_producto", "invD.codigo_producto")
                    .on("param.empresa_id", "invD.empresa_id");
            })
            .where('invD.numero', parametros.numero_doc)
            .andWhere("invD.prefijo", parametros.prefijo)
            .andWhere("invD.empresa_id", parametros.empresa_id)
            .andWhere(subQuery)
            // .groupBy(knex.raw(`1, 4, 5, 9`));
            .groupBy(knex.raw(`1, 4, 5`));

        // console.log("consultarDetalleDevolucion Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result);
    }

    async listarNovedades() {
        let query = knex
            .select(
                'novedad_devolucion_id',
                knex.raw('novedad_devolucion_id as value'),
                knex.raw('descripcion as label'),
                'estado'
            )
            .from('inv_novedades_devoluciones')
            .where('estado', 1);

        // console.log("listarNovedades Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result);
    }

    async consultarProductosValidados(parametros: any) {
        let columnas = [
            "invD.item_id",
            "invD.item_id_compras as movimiento_id",
            "invD.codigo_producto",
            "invenPro.tipo_producto_id",
            knex.raw("fc_descripcion_producto(\"invD\".\"codigo_producto\") as descripcion"),
            // "invD.cantidad::integer",
            knex.raw("(\"invD\".\"cantidad\")::integer as cantidad"),
            "invD.lote",
            "n.descripcion as novedad",
            "invVer.novedad_anexa",
            // "invD.fecha_vencimiento",
            knex.raw("to_char(\"invD\".\"fecha_vencimiento\", 'DD/MM/YYYY') as fecha_vencimiento"),
            // "param.torre",
            knex.raw("STRING_AGG(param.torre, ', ') AS torre")
        ];

        let query = knex.select(columnas)
            .from('inv_bodegas_movimiento_tmp_d AS invD')
            .innerJoin("inventarios_productos AS invenPro", "invD.codigo_producto", "invenPro.codigo_producto")
            .innerJoin("inv_documento_verificacion_tmp_d AS invVer", function () {
                this.on("invD.doc_tmp_id", "invVer.doc_tmp_id")
                    .on("invD.codigo_producto", "invVer.codigo_producto")
                    .on("invD.item_id", "invVer.item_id")
            })
            .innerJoin("inv_novedades_devoluciones AS n", "invVer.novedad_devolucion_id", "n.novedad_devolucion_id")
            // .leftJoin("param_torreproducto AS param", "invD.codigo_producto", "param.codigo_producto")
            .leftJoin('param_torreproducto as param', function () {
                this.on("invD.codigo_producto", "param.codigo_producto")
                    .on("invD.empresa_id", "param.empresa_id");
            })
            .where('invD.doc_tmp_id', parametros.numero_doc)
            .andWhere("invD.usuario_id", parametros.usuarioId)
            // .groupBy(knex.raw(`1, 4, 5, 8, 9, 11`));
            .groupBy(knex.raw(`1, 4, 5, 8, 9`));

        // console.log("consultarProductosValidados Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result);
    }

    async eliminarDocumentoTemporal_d(parametros: any, transaccion = null) {
        let query = knex("inv_bodegas_movimiento_tmp_d").
            where('doc_tmp_id', parametros.docTmpId).
            andWhere('usuario_id', parametros.usuarioId).
            del();

        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        // console.log("eliminarDocumentoTemporal_d Query ---------------------------------- ", this.Glb.sql(query));
        return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al eliminar el detalle del temporal', null, null, transaccion)
    }

    async eliminarDocumentoTemporal(parametros: any, transaccion = null) {
        let query = knex("inv_bodegas_movimiento_tmp").
            where('doc_tmp_id', parametros.docTmpId).
            andWhere('usuario_id', parametros.usuarioId).
            del();

        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        // console.log("eliminarDocumentoTemporal Query ---------------------------------- ", this.Glb.sql(query));
        return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al eliminar la cabecera del temporal', null, null, transaccion)
    }

    async eliminarMovimientoDevolucionFarmacia(parametros: any, transaccion = null) {
        let query = knex("inv_bodegas_movimiento_tmp_devolucion_farmacia_productos").
            where('doc_tmp_id', parametros.docTmpId).
            andWhere('usuario_id', parametros.usuarioId).
            del();

        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        // console.log("eliminarMovimientoDevolucionFarmacia Query ---------------------------------- ", this.Glb.sql(query));
        return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al eliminar el movimiento devolucion farmacia', null, null, transaccion)
    }

    async updateAllMovimientoD(parametros: any, transaccion = null) {
        let query = knex("inv_bodegas_movimiento_d")
            // .where('movimiento_id', parametros.movimiento_id)
            .where(knex.raw(`(movimiento_id) in (${parametros.listado.map(doc => `('${doc.movimiento_id}')`).join(',')})`))
            .update('cantidad_recibida', parametros.cantidad);

        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        // console.log("updateAllMovimientoD Query ---------------------------------- ", this.Glb.sql(query));
        return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al actualizar la cantidad de los productos', null, null, transaccion)
    }

    async modificarIngresoDevolucionTmp(parametros: any, transaccion = null) {
        let query = knex("inv_bodegas_movimiento_tmp")
            .where('doc_tmp_id', parametros.doc_tmp_id)
            .update('abreviatura', parametros.abreviatura);

        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        // console.log("modificarIngresoDevolucionTmp Query ---------------------------------- ", this.Glb.sql(query));
        return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al actualizar la cantidad de los productos', null, null, transaccion)
    }

    async generarMovimientoDevolucionFarmaciaTmp(parametros: any, transaccion = null) {
        let query = knex("inv_bodegas_movimiento_tmp_devolucion_farmacia").
            insert({
                farmacia_id: parametros.empresa_envia, doc_tmp_id: parametros.doc_tmp_id, prefijo: parametros.prefijo,
                numero: parametros.numeracionDocumento, usuario_id: parametros.usuario_id
            });

        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Glb.builderSelectResponse(query, true, transaccion, 'Error al insertar la cabecera del temporal')
        // console.log("generarMovimientoDevolucionFarmaciaTmp Query ---------------------------------- ", this.Glb.sql(query));
        return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al actualizar la cantidad de los productos', null, null, transaccion)
    }

    async agregarDocumentoVerificacionTmp(parametros: any, transaccion = null) {
        let query = knex("inv_documento_verificacion_tmp").
            insert({
                farmacia_id: parametros.empresa_envia, prefijo: parametros.prefijo, numero: parametros.numero,
                empresa_id: parametros.empresaId, centro_utilidad: parametros.centroUtilidad, bodega: parametros.bodega,
                doc_tmp_id: parametros.doc_tmp_id, usuario_id: parametros.usuarioId
            });

        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        // console.log("agregarDocumentoVerificacionTmp Query ---------------------------------- ", this.Glb.sql(query));
        return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al actualizar la cantidad de los productos', null, null, transaccion)
    }

    async agregarItem(parametros: any, transaccion = null) {
        console.log('PARAMETROOOOS....', parametros)
        let query = knex("inv_bodegas_movimiento_tmp_d")
            .returning('item_id')
            .insert({
                bodega: parametros.bodega, cantidad: parametros.cantidad, centro_utilidad: parametros.centroUtilidad,
                codigo_producto: parametros.codigoProducto, doc_tmp_id: parametros.docTmpId, empresa_id: parametros.empresaId,
                fecha_vencimiento: parametros.fechaVencimiento, lote: parametros.lote, usuario_id: parametros.usuarioId,
                item_id_compras: parametros.movimiento_id, total_costo: parametros.total_costo
            });

        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        // console.log("agregarItem Query ---------------------------------- ", this.Glb.sql(query));
        return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al actualizar la cantidad de los productos', null, null, transaccion)
    }

    async agregarMovimientoDevolucionFarmaciaTmpD(parametros: any, transaccion = null) {
        let query = knex("inv_bodegas_movimiento_tmp_devolucion_farmacia_productos").
            insert({
                movimiento_id: parametros.movimiento_id, doc_tmp_id: parametros.docTmpId, lote: parametros.lote,
                codigo_producto: parametros.codigoProducto, usuario_id: parametros.usuarioId, fecha_vencimiento: parametros.fechaVencimiento,
                cantidad: parametros.cantidad
            });

        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        // console.log("agregarMovimientoDevolucionFarmaciaTmpD Query ---------------------------------- ", this.Glb.sql(query));
        return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al agregarMovimientoDevolucionFarmaciaTmpD', null, null, transaccion)
    }

    async agregarDocumentoVerificacionTmpD(parametros: any, transaccion = null) {
        let query = knex("inv_documento_verificacion_tmp_d").
            insert({
                farmacia_id: parametros.empresa_envia, prefijo: parametros.prefijo, numero: parametros.numero,
                item_id: parametros.item_id, codigo_producto: parametros.codigoProducto, doc_tmp_id: parametros.docTmpId,
                usuario_id: parametros.usuarioId, lote: parametros.lote, fecha_vencimiento: parametros.fechaVencimiento,
                cantidad: parametros.cantidad, novedad_devolucion_id: parametros.novedad_id, novedad_anexa: parametros.novedad_anexa
            });

        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        // console.log("agregarDocumentoVerificacionTmpD Query ---------------------------------- ", this.Glb.sql(query));
        return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al agregarDocumentoVerificacionTmpD', null, null, transaccion)
    }

    async updateMovimientoD(parametros: any, transaccion = null) {
        let query = knex("inv_bodegas_movimiento_d")
            .where('movimiento_id', parametros.movimiento_id)
            .update('cantidad_recibida', knex.raw('cantidad_recibida +' + parametros.cantidad));

        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        // console.log("updateMovimientoD Query ---------------------------------- ", this.Glb.sql(query));
        return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al actualizar el movimiento del producto', null, null, transaccion)
    }

    async eliminarItem(parametros: any, transaccion = null) {
        let query = knex("inv_bodegas_movimiento_tmp_d").
            where('doc_tmp_id', parametros.docTmpId).
            andWhere('usuario_id', parametros.usuarioId).
            andWhere('item_id', parametros.item_id).
            del()

        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        // console.log("eliminarItem Query ---------------------------------- ", this.Glb.sql(query));
        return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al eliminar el producto ', null, null, transaccion)
    }

    async eliminarItemMovimientoDevolucionFarmacia(parametros: any, transaccion = null) {
        let query = knex("inv_bodegas_movimiento_tmp_devolucion_farmacia_productos").
            where('doc_tmp_id', parametros.docTmpId).
            andWhere('usuario_id', parametros.usuarioId).
            andWhere('movimiento_id', parametros.movimiento_id).
            andWhere('lote', parametros.lote).
            del();

        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        // console.log("eliminarItemMovimientoDevolucionFarmacia Query ---------------------------------- ", this.Glb.sql(query));
        return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al eliminar el producto movimiento devolucion farmacia', null, null, transaccion)
    }

    async restarCantidadMovimientoD(parametros: any, transaccion = null) {
        let query = knex("inv_bodegas_movimiento_d")
            .where('movimiento_id', parametros.movimiento_id)
            .update('cantidad_recibida', knex.raw('cantidad_recibida -' + parametros.cantidad));

        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        // console.log("restarCantidadMovimientoD Query ---------------------------------- ", this.Glb.sql(query));
        return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al eliminar el producto movimiento devolucion farmacia', null, null, transaccion)
    }

    async agregarMovimientoFarmacia(parametros: any, transaccion = null) {
        let query = knex("inv_bodegas_movimiento_devolucion_farmacia").
            insert({
                farmacia_id: parametros.empresa_envia, empresa_id: parametros.empresa_id, prefijo: parametros.prefijoDocumento,
                numero: parametros.numeracionDocumento, prefijo_doc_farmacia: parametros.prefijo_doc, numero_doc_farmacia: parametros.numero_doc
            });

        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        // console.log("agregarMovimientoFarmacia Query ---------------------------------- ", this.Glb.sql(query));
        return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al insertar movimiento farmacia', null, null, transaccion)
    }

    async __ingresar_documento_verificacion(parametros: any, transaccion = null) {
        let query = knex("inv_documento_verificacion").
            insert({
                farmacia_id: parametros.empresa_envia, prefijo: parametros.prefijoDocumento, numero: parametros.numeracionDocumento,
                empresa_id: parametros.empresa_id, prefijo_doc_farmacia: parametros.prefijo_doc, numero_doc_farmacia: parametros.numero_doc,
                usuario_id: parametros.usuarioId
            });

        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        // console.log("__ingresar_documento_verificacion Query ---------------------------------- ", this.Glb.sql(query));
        return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al insertar verificacion documento', null, null, transaccion)
    }

    async __ingresar_detalle_documento_verificacion(parametros: any, transaccion = null) {
        var columnasConsulta = [
            "a.farmacia_id",
            "a.prefijo",
            "a.numero",
            knex.raw("'" + parametros.empresa_id + "' AS empresa_id"),
            knex.raw("'" + parametros.prefijoDocumento + "' AS prefijo"),
            knex.raw("'" + parametros.numeracionDocumento + "' AS numeracion"),
            "a.codigo_producto",
            "a.lote",
            "a.fecha_vencimiento",
            "a.cantidad",
            "a.novedad_devolucion_id",
            "a.novedad_anexa",
            "b.cantidad_recibida"
        ];

        var columnasInsert = [
            "farmacia_id",
            "prefijo_doc_farmacia",
            "numero_doc_farmacia",
            "empresa_id",
            "prefijo",
            "numero",
            "codigo_producto",
            "lote",
            "fecha_vencimiento",
            "cantidad",
            "novedad_devolucion_id",
            "novedad_anexa",
            "cantidad_enviada"
        ];

        var sqlSelect = knex.queryBuilder().select(columnasConsulta)
            .from('inv_documento_verificacion_tmp_d as a')
            .innerJoin("inv_bodegas_movimiento_d as b", function () {
                this.on("b.prefijo", knex.raw("'" + parametros.prefijoDocumento + "'"))
                    .on("b.numero", parametros.numeracionDocumento)
                    .on("b.codigo_producto", "a.codigo_producto")
            })
            .where('a.doc_tmp_id', parametros.docTmpId)
            .andWhere("a.usuario_id", parametros.usuarioId);

        var query = knex.queryBuilder().
            insert(sqlSelect).into(knex.raw("inv_documento_verificacion_d (" + columnasInsert + ")"));

        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        // console.log("__ingresar_detalle_documento_verificacion Query ---------------------------------- ", this.Glb.sql(query));
        return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al insertar verificacion documento', null, null, transaccion)
    }


}
export default Query;
