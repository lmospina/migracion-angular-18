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

    async datosDocumentoTemporal(obj: any, transaccion = null) {
        const query = knex('inv_bodegas_movimiento_tmp as a')
            .select([
                'a.*',
                'b.coordinador_auxiliar',
                'b.control_interno',
                'b.fecha_selectivo',
                'c.documento_id',
                'c.empresa_id',
                'c.centro_utilidad',
                'c.bodega',
                knex.raw("e.descripcion || '-' || d.descripcion as establecimiento"),
                'b.usuario_control_interno',
                'b.usuario_jefe_bodega',
                knex.raw(`
              CASE
                WHEN b.usuario_control_interno IS NOT NULL
                AND b.usuario_jefe_bodega IS NOT NULL
                THEN '1'
                ELSE '0'
              END as autorizado
            `),
                'b.toma_fisica_id',
                knex.raw(`
              CASE
                WHEN b.usuario_control_interno IS NOT NULL
                THEN '1'
                ELSE '0'
              END as autorizadoci
            `)
            ])
            .leftJoin('inv_bodegas_movimiento_tmp_ajustes as b', function () {
                this.on('b.usuario_id', '=', 'a.usuario_id')
                    .andOn('b.doc_tmp_id', '=', 'a.doc_tmp_id');
            })
            .join('inv_bodegas_documentos as c', 'c.bodegas_doc_id', 'a.bodegas_doc_id')
            .join('bodegas as d', function () {
                this.on('c.empresa_id', '=', 'd.empresa_id')
                    .andOn('c.centro_utilidad', '=', 'd.centro_utilidad')
                    .andOn('c.bodega', '=', 'd.bodega');
            })
            .join('centros_utilidad as e', function () {
                this.on('d.empresa_id', '=', 'e.empresa_id')
                    .andOn('d.centro_utilidad', '=', 'e.centro_utilidad');
            })
            .where({
                'a.usuario_id': obj.usuarioId,
                'a.doc_tmp_id': obj.docTempId
            });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async getDocumentoAjuste(obj: any, transaccion = null) {
        // console.log("OBJ QUE LLEGA A DOCUMENTOS TEMPORALES DE AJUSTE >>>>>>>>>>>>>>>>>> ", obj)

        const query = knex('inv_bodegas_movimiento_ajustes as a')
            .select([
                'a.*',
                knex.raw("e.descripcion || '-' || d.descripcion as establecimiento"),
                knex.raw("e.descripcion as farmacia"),
                knex.raw("d.descripcion as bodega")
            ])
            .join('inv_bodegas_movimiento as b', function () {
                this.on('b.empresa_id', '=', 'a.empresa_id')
                    .andOn('b.prefijo', '=', 'a.prefijo')
                    .andOn('b.numero', '=', 'a.numero');
            })
            .join('inv_bodegas_documentos as c', function () {
                this.on('c.documento_id', '=', 'b.documento_id')
                    .andOn('c.empresa_id', '=', 'b.empresa_id')
                    .andOn('c.centro_utilidad', '=', 'b.centro_utilidad')
                    .andOn('c.bodega', '=', 'b.bodega');
            })
            .join('bodegas as d', function () {
                this.on('c.empresa_id', '=', 'd.empresa_id')
                    .andOn('c.centro_utilidad', '=', 'd.centro_utilidad')
                    .andOn('c.bodega', '=', 'd.bodega');
            })
            .join('centros_utilidad as e', function () {
                this.on('d.empresa_id', '=', 'e.empresa_id')
                    .andOn('d.centro_utilidad', '=', 'e.centro_utilidad');
            })
            .where({
                'a.empresa_id': obj.empresa_id,
                'a.prefijo': obj.prefijo,
                'a.numero': obj.numero
            });


        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async crearDocumentoAjuste(obj: any, transaccion = null) {
        const query = knex('inv_bodegas_movimiento_ajustes').insert({
            empresa_id: obj.empresaId,
            prefijo: obj.prefijoDocumento,
            numero: obj.numeracionDocumento,
            coordinador_auxiliar: obj.coordinador_auxiliar,
            control_interno: obj.control_interno,
            fecha_selectivo: obj.fecha_selectivo,
            tipo_ajuste: 'I',
            usuario_control_interno: obj.usuario_control_interno || '0',
            usuario_jefe_bodega: obj.usuario_jefe_bodega || '0',
            toma_fisica_id: obj.toma_fisica_id || null
        });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async eliminarDocumentoTemporalAjuste(obj, transaccion = null) {
        var query = knex("inv_bodegas_movimiento_tmp_ajustes").
            where('doc_tmp_id', obj.docTempId).
            andWhere('usuario_id', obj.usuarioId).
            del();

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de eliminarDocumentoTemporal_d ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el temporal del documento de traslado.', null, null, transaccion);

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

    async agregarJustificacion(obj, transaccion = null) {

        console.log(obj)
        // Primera consulta
        let sql1 = `UPDATE inv_bodegas_movimiento_tmp_d
        SET observacion_cambio = :observacion
        WHERE item_id = :itemId`;

        // Segunda consulta
        let sql2 = `UPDATE inv_bodegas_movimiento_tmp_d
        SET cantidad_sistema = a.existencia_actual
        FROM (SELECT e.existencia_actual
            FROM inv_bodegas_movimiento_tmp_d AS t
            JOIN existencias_bodegas_lote_fv AS e
                ON t.codigo_producto = e.codigo_producto
                AND t.empresa_id = e.empresa_id
                AND t.centro_utilidad = e.centro_utilidad
                AND t.bodega = e.bodega
                AND t.lote = e.lote
                AND t.fecha_vencimiento = e.fecha_vencimiento
            WHERE t.item_id = :itemId) AS a
        WHERE item_id = :itemId`;

        let parametros = { observacion: obj.justificacion, itemId: obj.item_id };

        try {
            await (transaccion || knex).transaction(async (trx) => {
                const result1 = await trx.raw(sql1, parametros);
                if (result1.error) throw new Error();

                const result2 = await trx.raw(sql2, parametros);
                if (result2.error) throw new Error();

                console.log("Actualización exitosa");
            });

            return { error: false, payload: "Actualización exitosa" };

        } catch (error) {
            console.error("Error ejecutando consultas:", error);
            return { error: true, payload: {} };
        }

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
