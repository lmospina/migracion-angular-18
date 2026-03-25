import knex from '../../config/db_connection';
import Global from '../../global_helpers/global.helpers';
import Stns from '../../lib/Settings';
import Cnts from '../../lib/Constants'


export default class autorizacionesAjusteQry {

    Glb: Global;
    knex: any = knex;


    constructor() {
        this.Glb = new Global();
    }


    async obtenerDocumentosPorAutorizar(obj: any, transaccion = null) {
        const query = knex('inv_bodegas_movimiento_tmp_ajustes as a')
            .select([
                knex.raw(`CONCAT_WS('-', h.razon_social, g.descripcion, f.descripcion) AS informacion_empresa`),
                knex.raw(`CONCAT_WS('-', d.prefijo, d.descripcion) AS prefijo`),
                knex.raw(`CONCAT_WS('-', e.usuario_id, e.nombre) AS informacion_usuario`),
                'e.usuario_id',
                'a.doc_tmp_id',
                knex.raw(`TO_CHAR(b.fecha_registro, 'YYYY-MM-DD HH24:MI:SS') AS fecha_registro`),
                'b.observacion',
                'a.usuario_control_interno',
                'a.usuario_jefe_bodega',
                'a.coordinador_auxiliar',
                'a.control_interno',
                knex.raw(`CASE WHEN a.usuario_control_interno IS NOT NULL THEN TRUE ELSE FALSE END as autorizado_CI`),
                knex.raw(`CASE WHEN a.usuario_jefe_bodega IS NOT NULL THEN TRUE ELSE FALSE END as autorizado_JB`)
            ])
            .join('inv_bodegas_movimiento_tmp as b', function () {
                this.on('a.doc_tmp_id', '=', 'b.doc_tmp_id')
                    .andOn('a.usuario_id', '=', 'b.usuario_id');
            })
            .join('inv_bodegas_documentos as c', 'b.bodegas_doc_id', 'c.bodegas_doc_id')
            .join('documentos as d', function () {
                this.on('c.empresa_id', '=', 'd.empresa_id')
                    .andOn('c.documento_id', '=', 'd.documento_id');
            })
            .join('system_usuarios as e', 'a.usuario_id', 'e.usuario_id')
            .join('bodegas as f', function () {
                this.on('c.empresa_id', '=', 'f.empresa_id')
                    .andOn('c.centro_utilidad', '=', 'f.centro_utilidad')
                    .andOn('c.bodega', '=', 'f.bodega');
            })
            .join('centros_utilidad as g', function () {
                this.on('f.empresa_id', '=', 'g.empresa_id')
                    .andOn('f.centro_utilidad', '=', 'g.centro_utilidad');
            })
            .join('empresas as h', 'g.empresa_id', 'h.empresa_id')
            .where('c.empresa_id', obj.empresaId)
            .andWhere('c.centro_utilidad', obj.centroUtilidadId)
            .andWhere('c.bodega', obj.bodegaId);

        if (obj.doc_tmp_id) {
            query.andWhere('a.doc_tmp_id', obj.doc_tmp_id.trim());
        }

        if (obj.usuario) {
            query.andWhere('e.nombre', 'ilike', `%${obj.usuario.trim()}%`);
        }

        if (obj.fecha_inicio) {
            query.andWhereRaw('b.fecha_registro::date >= ?', [obj.fecha_inicio.trim()]);
        }

        if (obj.fecha_final) {
            query.andWhereRaw('b.fecha_registro::date <= ?', [obj.fecha_final.trim()]);
        }

        if (transaccion) query.transacting(transaccion);
        // console.log("\n\nQuery ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });

    }

    async obtenerPermisoAutorizacionAjuste(obj: any, transaccion = null) {
        const query = knex('userpermisos_autorizacion_ajustes_inventarios')
            .select(knex.raw(`
            CASE
                WHEN tipo_usuario = '0' THEN 'usuario_control_interno'
                WHEN tipo_usuario = '1' THEN 'usuario_jefe_bodega'
            END as tipo_usuario_descripcion`))
            .where({
                empresa_id: obj.empresa_id,
                centro_utilidad: obj.centro_utilidad,
                usuario_id: obj.usuario
            });

        if (transaccion) query.transacting(transaccion);

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async autorizarDocumento(obj: any, transaccion = null) {
        const query = knex('inv_bodegas_movimiento_tmp_ajustes')
            .update({
                [obj.tipo_usuario]: obj.usuarioId, // usuario_jefe_bodega o usuario_control_interno
            })
            .where({
                doc_tmp_id: obj.doc_tmp_id,
                usuario_id: obj.doc_usuario_id,
            });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });

    }

    async consultarItemsDocumento(parametros, transaccion: any = null) {
        var sql = ` select
            "invD"."item_id",
            "invD"."codigo_producto",
            "invD"."total_costo",
            "invenPro"."tipo_producto_id",
            fc_descripcion_producto("invD"."codigo_producto") as descripcion,
            TRUNC("invD"."cantidad") as "cantidad",
            TO_CHAR("invD"."fecha_vencimiento", 'YYYY-MM-DD') as "fecha_vencimiento",
            "invD"."lote",
            "invD"."cantidad_sistema" as "cantidad_disponible",
            "invD"."observacion_cambio" as "justificacion"
        from
            "inv_bodegas_movimiento_tmp_d" as "invD"
        inner join
            "inventarios_productos" as "invenPro"
                on "invD"."codigo_producto" = "invenPro"."codigo_producto"
        where
            "invD"."doc_tmp_id" = :1
            and "invD"."usuario_id" = :2`;

        var query = knex.raw(sql, { 1: parametros.doc_tmp_id, 2: parametros.usuario_id });

        if (transaccion)
            query.transacting(transaccion);
        console.log("consulta en consultar_detalle_documento >>> ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al obtener el detalle del documento.', null, null, transaccion);


    }

}
