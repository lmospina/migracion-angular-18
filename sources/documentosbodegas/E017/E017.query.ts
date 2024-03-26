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

    async listarBodegas(obj, transaccion = null) {

        var query_0 = knex.raw(
            "SELECT * FROM \
                bodegas \
            where \
                not bodega = '" + obj.bodegaId + "' and descripcion ilike '%" + obj.termino_busqueda + "%' \
                and empresa_id in ('FD','01') \
                and not (bodega = '09' and centro_utilidad = '09' and empresa_id = 'FD')\
                and not (bodega = '60' and centro_utilidad = '60' and empresa_id = 'FD')\
            order by \
                descripcion asc");


        var query_1 = knex.raw(
            `select
                    *
                from
                    bodegas
                where
                    empresa_id =  '${obj.empresa_id_destino}'
                    and bodega = '${obj.bodega_destino}'
                    and centro_utilidad =  '${obj.centro_utilidad_destino}'`);


        var query = (obj.esTemporal == 'true' || obj.esTemporal == true) ? query_1 : query_0;

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de listarBodegas ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });

    }

    async consultarProductosTraslados(obj, transaccion = null) {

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
            .where('invD.doc_tmp_id', obj.doc_tmp_id)
            .andWhere("invD.usuario_id", obj.usuarioId);

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de consultarProductosTraslados ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });

    }

    async agregarItem(obj, transaccion = null) {
        var query = knex("inv_bodegas_movimiento_tmp_d")
            .insert({
                empresa_id: obj.empresaId,
                bodega: obj.bodegaId,
                centro_utilidad: obj.centroUtilidadId,
                cantidad: obj.cantidad,
                codigo_producto: obj.codigo_producto,
                doc_tmp_id: obj.doc_tmp_id,
                fecha_vencimiento: obj.fecha_vencimiento,
                lote: obj.lote,
                usuario_id: obj.usuarioId,
                total_costo: obj.total_costo
            });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de agregarItem ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al agregar el producto.', null, null, transaccion);
    }

    async insertarBodegasMovimientoTmp(parametros, transaccion = null) {

        var query = knex("inv_bodegas_movimiento_tmp")
            .where('doc_tmp_id', parametros.doc_tmp_id)
            .update('empresa_destino', parametros.bodega_seleccionada.bodega);

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de insertarBodegasMovimientoTmp ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el temporal del movimiento.', null, null, transaccion);
    }

    async insertarTrasladoFarmaciaTmp(parametros, transaccion = null) {
        var query = knex("inv_bodegas_movimiento_tmp_traslados_farmacia").
            insert({
                usuario_id: parametros.usuarioId,
                doc_tmp_id: parametros.doc_tmp_id,
                farmacia_id: parametros.farmacia_id,
                centro_utilidad: parametros.centro_utilidad,
                bodega: parametros.bodega
            });


        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de insertarTrasladoFarmaciaTmp ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el temporal del traslado.', null, null, transaccion);
    }

    async agregarMovimientoTrasladoFarmacia(parametros, transaccion = null) {

        var query = knex("inv_bodegas_movimiento_traslados_farmacia").
            insert({
                farmacia_id: parametros.bodega_destino.empresa_id,
                empresa_id: parametros.empresaId,
                prefijo: parametros.prefijoDocumento,
                numero: parametros.numeracionDocumento,
                sw_estado: parametros.sw_estado,
                centro_utilidad: parametros.bodega_destino.centro_utilidad,
                bodega: parametros.bodega_destino.bodega
            });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de agregarMovimientoTrasladoFarmacia ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el movimeinto del traslado.', null, null, transaccion);

    }
   
    async eliminarMovimientoTrasladoFarmacia(parametros, transaccion = null) {

        var query = knex("inv_bodegas_movimiento_tmp_traslados_farmacia").
            where('doc_tmp_id', parametros.docTmpId).
            andWhere('usuario_id', parametros.usuarioId).
            del();

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de eliminarMovimientoTrasladoFarmacia ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el temporal del movimeinto del traslado.', null, null, transaccion);

    }
   
    async eliminarDocumentoTemporal_d(parametros, transaccion = null) 
    {
        var query = knex("inv_bodegas_movimiento_tmp_d").
            where('doc_tmp_id', parametros.docTmpId).
            andWhere('usuario_id', parametros.usuarioId).
            del();

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de eliminarDocumentoTemporal_d ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el detalle del temporal del documento de traslado.', null, null, transaccion);

    }
   
    async eliminarDocumentoTemporal(parametros, transaccion = null) 
    {
        var query = knex("inv_bodegas_movimiento_tmp").
            where('doc_tmp_id', parametros.docTmpId).
            andWhere('usuario_id', parametros.usuarioId).
            del();

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de eliminarDocumentoTemporal_d ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el temporal del documento de traslado.', null, null, transaccion);

    }

    async consultarCabeceraMovimientoTraslado(obj, transaccion = null) 
    {
       var query = knex.select()
        .from('inv_bodegas_movimiento_traslados_farmacia AS ibmtf')
        .leftJoin("bodegas as b", function () {
            this.on("b.empresa_id", "ibmtf.farmacia_id")
            .on("b.centro_utilidad", "ibmtf.centro_utilidad")
            .on("b.bodega", "ibmtf.bodega")
        })
        .where('prefijo', obj.prefijo)
        .where('numero', obj.numero)


        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de consultarCabeceraMovimientoTraslado ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al obtener el movimiento de traslado.', null, null, transaccion);
    }

    

}
export default Query;