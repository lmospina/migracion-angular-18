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

    async newDocAjusteTemp(obj: any, transaccion = null) {
        console.log("OBJ QUE LLEGA A NUEVO DOC AJUSTE", obj)
        let sql = `INSERT INTO inv_bodegas_movimiento_tmp_ajustes
            (usuario_id, doc_tmp_id, coordinador_auxiliar, control_interno, fecha_selectivo, toma_fisica_id)
        VALUES (${obj.usuarioId}, ${obj.doc_tmp_id}, '${obj.coordinadorAuxiliar}', '${obj.controlInterno}', '${obj.fechaSelectivo}', ${obj.tomaFisicaId ? obj.tomaFisicaId : 'NULL'})`

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        console.log("resultado de la insercion", result)
        // console.log("newDocTemp Query ---------------------------------- ", query.toString());
        return this.Glb.checkQueryAll(result, 'Error al insertar un temporal de ajuste nuevo', null, null, transaccion);
    }

    async listarBodegas(obj, transaccion = null) {
        let bod = { sw_modulo: '1' };
        var query = knex
            .select(knex.raw('b.*'))
            //.from('bodegas')
            //.whereIn('bodega', ['03', '06']);
            .from('bodegas_pedidos as bo')
            .where('sw_modulo', bod.sw_modulo)
            .andWhere('orden', 1)
            .innerJoin("bodegas AS b", function () {
                this.on("b.empresa_id", "bo.empresa_id")
                    .on("b.centro_utilidad", "bo.centro_utilidad")
                    .on("b.bodega", "bo.bodega");
            })

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de listarBodegas ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async verificarAutorizacion(obj, transaccion = null) {
        var query = knex
            .select('usuario_control_interno', 'usuario_jefe_bodega')
            .from('inv_bodegas_movimiento_tmp_ajustes')
            .where('doc_tmp_id', obj.doc_tmp_id);

        if (transaccion) query.transacting(transaccion);
        // console.log("\n\nQuery de obtenerUsuariosAjustes -> ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async eliminarAutorizacionCI(doc_tmp_id, transaccion = null) {
        console.log("\n\nQuery de eliminarAutorizacionCI -> ", doc_tmp_id)
        var query = knex('inv_bodegas_movimiento_tmp_ajustes')
            .update({ usuario_control_interno: null })
            .where('doc_tmp_id', doc_tmp_id);


        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de obtenerUsuariosAjustes -> ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    // async consultarDocumentosUsuario(obj, transaccion = null) {
    //     var sql_aux = " ";

    //     if ('tipo_documento' in obj && obj.tipo_documento !== '') {
    //         sql_aux = " AND c.tipo_doc_general_id = '" + obj + "' ";
    //     }

    //     var sql = " select \
    //             d.inv_tipo_movimiento as tipo_movimiento,\
    //             b.bodegas_doc_id,\
    //             b.empresa_id,\
    //             b.centro_utilidad,\
    //             b.bodega,\
    //             c.tipo_doc_general_id as tipo_doc_bodega_id,\
    //             d.descripcion as tipo_clase_documento, \
    //             c.prefijo,\
    //             c.descripcion\
    //             from inv_bodegas_userpermisos a\
    //             inner join inv_bodegas_documentos b on a.documento_id = b.documento_id and b.empresa_id = a.empresa_id and a.centro_utilidad = b.centro_utilidad and a.bodega = b.bodega\
    //             inner join documentos c on b.documento_id = c.documento_id and b.empresa_id = c.empresa_id\
    //             inner join tipos_doc_generales d on c.tipo_doc_general_id = d.tipo_doc_general_id\
    //             where a.usuario_id = :1 and a.centro_utilidad = :2 and a.bodega= :3 " + sql_aux + " order by tipo_movimiento, tipo_doc_bodega_id ";
    //     let query = knex.raw(sql, { 1: obj.usuarioId, 2: obj.centroUtilidadId, 3: obj.bodegaId });

    //     if (transaccion) query.transacting(transaccion);
    //     console.log("\n\nQuery de consultarDocumentosUsuario ->   ", query.toString());
    //     let result = await this.Glb.builderSelectResponse(query, true, transaccion);
    //     return this.Glb.query({ result, transaccion });
    // }

    async consultarDetalleDevolucion(parametros, transaccion = null) {
        var columnas = [
            "invD.item_id",
            "invD.codigo_producto",
            "invD.total_costo",
            "invenPro.tipo_producto_id",
            knex.raw("fc_descripcion_producto(\"invD\".\"codigo_producto\") as descripcion"),
            "invD.cantidad",
            "subclase.descripcion AS subClase",
            "invD.lote",
            "invD.fecha_vencimiento"
        ];

        var query = knex.select(columnas)
            .from('inv_bodegas_movimiento_tmp_d AS invD')
            .innerJoin("inventarios_productos AS invenPro ", function () {
                this.on("invD.codigo_producto", "invenPro.codigo_producto")
            })
            .innerJoin("inv_subclases_inventarios AS subclase", function () {
                this.on("invenPro.subclase_id", "subclase.subclase_id")
                    .on("invenPro.grupo_id", "subclase.grupo_id")
                    .on("invenPro.clase_id", "subclase.clase_id")
            })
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
            .where('invD.doc_tmp_id', parametros.doc_tmp_id)
            .andWhere("invD.usuario_id", parametros.usuarioId);

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de consultarDetalleDevolucion ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async listarBodegaId(parametros, transaccion = null) {

        var query = knex
            .select()
            .from('bodegas')
            .where('bodega', parametros.bodega);

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de listarBodegaId ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async insertarBodegasMovimientoDevolucionTmp(parametros, transaccion = null) {

        var query = knex("inv_bodegas_movimiento_tmp")
            .where('doc_tmp_id', parametros.doc_tmp_id)
            .update({
                abreviatura: parametros.abreviatura,
                empresa_destino: parametros.bodega_destino
            });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de insertarBodegasMovimientoDevolucionTmp ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async consultarItem(parametros, transaccion = null) {

        var query = knex
            .select()
            .from('inv_bodegas_movimiento_tmp_d')
            .where('empresa_id', parametros.empresaId)
            .andWhere('centro_utilidad', parametros.centroUtilidadId)
            .andWhere('bodega', parametros.bodegaId)
            .andWhere('doc_tmp_id', parametros.doc_tmp_id)
            .andWhere('codigo_producto', parametros.codigo_producto)
            .andWhere('lote', parametros.lote)
            .andWhere('fecha_vencimiento', parametros.fecha_vencimiento);


        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de consultarItem ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async agregarItem(parametros, transaccion = null) {
        var query = knex("inv_bodegas_movimiento_tmp_d").
            insert({
                item_id: knex.raw("nextval('inv_bodegas_movimiento_tmp_d_item_id_seq'::regclass)"),
                empresa_id: parametros.empresaId,
                bodega: parametros.bodegaId,
                centro_utilidad: parametros.centroUtilidadId,
                cantidad: parametros.cantidad,
                codigo_producto: parametros.codigo_producto,
                doc_tmp_id: parametros.doc_tmp_id,
                fecha_vencimiento: parametros.fecha_vencimiento,
                lote: parametros.lote,
                usuario_id: parametros.usuarioId,
                total_costo: parametros.total_costo
            })
            .returning('item_id');


        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de agregarItem ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async agregarJustificacion(parametros, transaccion = null) {
        var query = knex("inv_bodegas_movimiento_tmp_d")
            .where("item_id", parametros.item_id)
            .update({
                observacion_cambio: parametros.justificacion,
                cantidad_sistema: knex("existencias_bodegas_lote_fv as e")
                    .select("e.existencia_actual")
                    .join("inv_bodegas_movimiento_tmp_d as t", function () {
                        this.on("t.codigo_producto", "e.codigo_producto")
                            .andOn("t.empresa_id", "e.empresa_id")
                            .andOn("t.centro_utilidad", "e.centro_utilidad")
                            .andOn("t.bodega", "e.bodega")
                            .andOn("t.lote", "e.lote")
                            .andOn("t.fecha_vencimiento", "e.fecha_vencimiento")
                    })
                    .where("t.item_id", parametros.item_id)
            });

        if (transaccion) query.transacting(transaccion);
        // console.log("\n\nQuery de agregarJustificacion ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async getTipoProducto(parametros, transaccion = null) {
        var query = knex
            .select()
            .from('inv_tipo_producto')

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de getTipoProducto ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async actualizarExistenciasBodegasLotesFv(parametros, transaccion = null) {
        var query = knex.select('existencia_actual')
            .from('existencias_bodegas_lote_fv')
            .where({
                empresa_id: parametros.empresaId,
                centro_utilidad: parametros.centroUtilidadId,
                bodega: parametros.bodegaId,
                codigo_producto: parametros.codigo_producto,
                fecha_vencimiento: parametros.fecha_vencimiento.replace(/\//g, '-'),
                lote: parametros.lote
            });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de getTipoProducto ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }
    async actualizarExistenciasBodegas(parametros, transaccion = null) {
        var query = knex.select('existencia')
            .from('existencias_bodegas')
            .where({
                empresa_id: parametros.empresaId,
                centro_utilidad: parametros.centroUtilidadId,
                bodega: parametros.bodegaId,
                codigo_producto: parametros.codigo_producto
            });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de actualizarExistenciasBodegas ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async modificarDocumentoDevolucion(parametros, transaccion = null) {

        var query = knex("inv_bodegas_movimiento")
            .where('prefijo', parametros.prefijoDocumento)
            .andWhere('numero', parametros.numeracionDocumento)
            .update('empresa_destino', parametros.bodega_destino);

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de modificarDocumentoDevolucion ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async eliminarDocumentoTemporal_d(parametros, transaccion = null) {
        var query = knex("inv_bodegas_movimiento_tmp_d").
            where('doc_tmp_id', parametros.docTmpId).
            andWhere('usuario_id', parametros.usuarioId).
            del();

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de eliminarDocumentoTemporal_d ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el detalle documento temporal', null, null, transaccion);
    }


    async eliminarDocumentoTemporal(parametros, transaccion = null) {
        var query = knex("inv_bodegas_movimiento_tmp").
            where('doc_tmp_id', parametros.docTmpId).
            andWhere('usuario_id', parametros.usuarioId).
            del();

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de eliminarDocumentoTemporal ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el documento temporal', null, null, transaccion);
    }



}

export default Query;
