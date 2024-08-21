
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

    async listarProductos(obj: any){
        const pagina = obj.page || 1 // Puedes ajustar la variable según tu implementación
        const elementosPorPagina = obj.pageSize  // Puedes ajustar la variable según tu implementación
        const offset = (pagina - 1) * elementosPorPagina

        let filtro = ''

        if (obj.valueTipoBusqueda == '2') {
            filtro = `AND b.codigo_producto = '${obj.terminoBusqueda}' `
        }else if (obj.valueTipoBusqueda == '1'){
            filtro = `AND b.descripcion LIKE '%${obj.terminoBusqueda.toUpperCase()}%' `
        }

        let sql = `SELECT  b.codigo_producto,
                b.descripcion,
                b.unidad_id,
                c.descripcion as descripcion_unidad,
                fv.existencia_actual AS existencia,
                d.costo,
                e.concentracion_forma_farmacologica as concentracion,
                fv.lote,
                TO_CHAR(fv.fecha_vencimiento,'DD-MM-YYYY') AS fecha_vencimiento,
                b.tipo_producto_id,
                b.estado,
                b.porc_iva
            FROM    existencias_bodegas_lote_fv as fv
            JOIN    existencias_bodegas as ex ON (fv.empresa_id = ex.empresa_id) 
                and (fv.centro_utilidad = ex.centro_utilidad) 
                and (fv.bodega = ex.bodega) 
                and (fv.codigo_producto= ex.codigo_producto)
                and (fv.existencia_actual > 0)
                and (fv.estado = '1')
            JOIN    inventarios as d ON (ex.empresa_id = d.empresa_id)
                and (ex.codigo_producto = d.codigo_producto)
            JOIN    inventarios_productos as b ON (d.codigo_producto = b.codigo_producto)
                and (b.estado = '1')
            LEFT JOIN    medicamentos as e ON (b.codigo_producto = e.codigo_medicamento)
            LEFT JOIN    unidades as c ON (b.unidad_id = c.unidad_id)
            WHERE   
                fv.empresa_id = '${obj.empresaId}'
            AND     fv.centro_utilidad = '${obj.centroUtilidadId}'
            AND     fv.bodega = '${obj.bodegaId}'
            ${filtro}
            order by b.descripcion ASC
            limit ${elementosPorPagina}
            offset ${offset}`

        const query = knex.raw(sql)
        // console.log("listarProductos Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result);
    }

    async GetDocTemporal(doc_tmp_id, usuario_id){
        let sql = `SELECT
                t.*,
                to_char(t.fecha_registro, 'YYYY-MM-DD HH24:MI:SS') AS fecha_reg,
                c.inv_tipo_movimiento as tipo_movimiento,
                b.tipo_doc_general_id as tipo_doc_bodega_id,
                c.descripcion as tipo_clase_documento,
                b.prefijo,
                b.descripcion,
                a.documento_id,
                a.empresa_id,
                a.centro_utilidad,
                a.bodega
            FROM
                inv_bodegas_movimiento_tmp as t,
                inv_bodegas_documentos as a,
                documentos as b,
                tipos_doc_generales as c
            WHERE
                doc_tmp_id = ${doc_tmp_id}
                AND usuario_id = ${usuario_id}
                AND a.bodegas_doc_id = t.bodegas_doc_id
                AND b.documento_id = a.documento_id
                AND b.empresa_id = a.empresa_id
                AND c.tipo_doc_general_id = b.tipo_doc_general_id`

        const query = knex.raw(sql)
        // console.log("GetDocTemporal Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result, `EL DOCUMENTO TEMPORAL ${doc_tmp_id} DEL USUARIO ${usuario_id} NO EXISTE.`, null, null);
    }

    async listarProductosTemporal(obj: any){
        let sql = `SELECT
                b.codigo_producto,
                b.descripcion,
                b.unidad_id,
                c.descripcion as descripcion_unidad,
                fv.existencia_actual AS existencia,
                d.costo,
                e.concentracion_forma_farmacologica as concentracion,
                fv.lote,
                TO_CHAR(fv.fecha_vencimiento, 'DD-MM-YYYY') AS fecha_vencimiento,
                b.tipo_producto_id,
                b.estado,
                b.porc_iva,
                a.cantidad::integer,
                a.total_costo,
                a.item_id
            from
                inv_bodegas_movimiento_tmp_d a
                join existencias_bodegas_lote_fv as fv
                on a.empresa_id = fv.empresa_id 
                and a.centro_utilidad = fv.centro_utilidad 
                and a.bodega = fv.bodega 
                and a.codigo_producto = fv.codigo_producto 
                and a.lote = fv.lote 
                JOIN existencias_bodegas as ex ON (fv.empresa_id = ex.empresa_id)
                and (fv.centro_utilidad = ex.centro_utilidad)
                and (fv.bodega = ex.bodega)
                and (fv.codigo_producto = ex.codigo_producto)
                and (fv.existencia_actual > 0)
                and (fv.estado = '1')
                JOIN inventarios as d ON (ex.empresa_id = d.empresa_id)
                and (ex.codigo_producto = d.codigo_producto)
                JOIN inventarios_productos as b ON (d.codigo_producto = b.codigo_producto)
                and (b.estado = '1')
                LEFT JOIN medicamentos as e ON (b.codigo_producto = e.codigo_medicamento)
                LEFT JOIN unidades as c ON (b.unidad_id = c.unidad_id)
            WHERE
                fv.empresa_id = '${obj.empresaId}'
                AND fv.centro_utilidad = '${obj.centroUtilidadId}'
                AND fv.bodega = '${obj.bodegaId}'
                and a.doc_tmp_id = ${obj.docTempId}
            order by
                b.descripcion asc;`

        const query = knex.raw(sql)
        // console.log("listarProductosTemporal Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result);
    }

    async actualizarProductoTemporal(obj: any, transaccion = null){
        let sql = `update
                inv_bodegas_movimiento_tmp_d
            set	
                cantidad = ${obj.producto.cantidad},	
                total_costo = ${obj.producto.cantidad * parseFloat(obj.producto.costo)}
            where	
                item_id = ${obj.producto.item_id}`

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // console.log("actualizarProductoTemporal Query ---------------------------------- ", this.Glb.sql(query));
        return this.Glb.checkQueryAll(result, 'Error al actualizar el producto ('+obj.producto.codigo_producto+')', null, null, transaccion);
    }

    async eliminarProductosDocTemporal(obj: any, transaccion = null){
        let sql = `delete from inv_bodegas_movimiento_tmp_d
            where
                doc_tmp_id = ${obj.docTempId}
                and usuario_id = ${obj.usuarioId}`

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // console.log("eliminarProductosDocTemporal Query ---------------------------------- ", this.Glb.sql(query));
        return this.Glb.checkQueryAll(result, null, null, null, transaccion);
    }

    async eliminarDocTemporal(obj: any, transaccion = null){
        let sql = `delete
            from
                inv_bodegas_movimiento_tmp
            where
                usuario_id = ${obj.usuarioId}
                and doc_tmp_id = ${obj.docTempId};`

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // console.log("eliminarDocTemporal Query ---------------------------------- ", this.Glb.sql(query));
        return this.Glb.checkQueryAll(result, 'Error al eliminar la cabecera del temporal ', null, null, transaccion);
    }

    async eliminarMovTransladoTemporal(obj: any, transaccion = null){
        let sql = `delete
            from
                inv_bodegas_movimiento_tmp_traslados
            where
                usuario_id = ${obj.usuarioId}
                and doc_tmp_id = ${obj.docTempId};`

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // console.log("eliminarDocTemporal Query ---------------------------------- ", this.Glb.sql(query));
        return this.Glb.checkQueryAll(result, 'Error al eliminar el movimiento translado ', null, null, transaccion);
    }

    async newMovTranslado(obj: any, transaccion = null){
        let sql = `INSERT INTO inv_bodegas_movimiento_tmp_traslados
                (
                    usuario_id,
                    doc_tmp_id,
                    empresa_id,
                    centro_utilidad_origen,
                    bodega_origen,
                    centro_utilidad_destino,
                    bodega_destino
                )
            VALUES
                (
                    ${obj.usuarioId},
                    ${obj.docTempId},
                    '${obj.empresaId}',
                    '${obj.centroUtilidadId}',
                    '${obj.bodegaId}',
                    '${obj.centroSeleccionado}',
                    '${obj.bodegaSeleccionada}'
                )`
    
        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // console.log("newMovTrnaslado Query ---------------------------------- ", this.Glb.sql(query));
        return this.Glb.checkQueryAll(result, 'Error al insertar temporal movimiento transalado ', null, null, transaccion);
    }

    async GetDocTemporalTranslado(obj: any){
        let sql = `SELECT  a.*,
                b.centro_utilidad_destino,
                b.bodega_destino,
                c.documento_id,
                c.empresa_id,
                c.centro_utilidad,
                c.bodega
            FROM
                inv_bodegas_movimiento_tmp as a
                LEFT JOIN inv_bodegas_movimiento_tmp_traslados as b
                ON (b.usuario_id = a.usuario_id AND b.doc_tmp_id = a.doc_tmp_id),
                inv_bodegas_documentos as c
            WHERE
                a.usuario_id = ${obj.usuarioId}
                AND a.doc_tmp_id = ${obj.docTempId}
                AND c.bodegas_doc_id = a.bodegas_doc_id`

        const query = knex.raw(sql)
        // console.log("GetDocTemporalTranslado Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result, 'El documento Temporal no existe');
    }

}
export default Query;