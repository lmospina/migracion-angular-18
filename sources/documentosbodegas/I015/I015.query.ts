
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
        var query = knex
            .distinct('a.*')
            .select()
            .from('inv_bodegas_movimiento_traslados_farmacia as c')
            .innerJoin("inv_bodegas_movimiento  as b", function () {
                this.on("b.prefijo", "c.prefijo")
                        .on("b.numero", "c.numero");
            })
            .innerJoin("bodegas as a", function () {
                this.on("b.empresa_id ", "a.empresa_id")
                        .on("b.centro_utilidad", "a.centro_utilidad")
                        .on("b.bodega", "a.bodega");
            });

            if ('prefijo' in obj && 'numero' in obj) {

                query.where('b.prefijo', obj.prefijo)
                    .andWhere('b.numero', obj.numero);
                
            } else {
                query.whereNot('a.bodega', obj.bodegaId)
                    // .whereIn('a.empresa_id', obj.empresaId)

                    .andWhere('c.farmacia_id', obj.empresaId)
                    .andWhere('c.centro_utilidad', obj.centroUtilidadId)
                    .andWhere('c.bodega', obj.bodegaId)
                    .andWhere('c.sw_estado', '1')
                    .orderBy('a.descripcion', 'asc');

            }
            
            if(Array.isArray( obj.empresaId)) query.whereIn('a.empresa_id',  obj.empresaId);
            else query.where('a.empresa_id',  obj.empresaId);

        if (transaccion) query.transacting(transaccion);
        // console.log("\n\nQuery de listarBodegas ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'No se encontraron bodegas', null, null, transaccion);
    }


    async listarTraslados(obj, transaccion = null)
    {
        var query = knex
        .select([
            knex.raw("(a.prefijo || ' - ' || a.numero) as descripcion"),
            '*'
        ])
        .from('inv_bodegas_movimiento as a')
        .innerJoin("inv_bodegas_movimiento_traslados_farmacia as b", function () {
            this.on("b.prefijo", "a.prefijo")
                    .on("b.numero", "a.numero");
        })
        .where('a.empresa_id', obj.empresa_id)
        .andWhere('a.centro_utilidad', obj.centro_utilidad)
        .andWhere('a.bodega', obj.bodega)
        .andWhere('b.farmacia_id', obj.empresaId)
        .andWhere('b.centro_utilidad', obj.centroUtilidadId)
        .andWhere('b.bodega', obj.bodegaId)
        .andWhere('b.sw_estado', '1')
        .orderBy('a.numero', 'desc');

        if (transaccion) query.transacting(transaccion);
        // console.log("\n\nQuery de listarTraslados ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'No se encontraron traslados', null, null, transaccion);

    }
    
    async listarProductosTraslados(obj, transaccion = null)
    {
        // var subQuery = knex.raw("(\"invD\".\"cantidad\" -\"invD\".\"cantidad_recibida\")>0");
        var columnas = [
            "invD.movimiento_id",
            "invD.codigo_producto",
            "invD.total_costo",
            "invenPro.tipo_producto_id",
            knex.raw(`(("invD"."cantidad" -"invD"."cantidad_recibida"))::integer as  cantidad`),
            // knex.raw("fc_descripcion_producto(\"invenPro\".\"codigo_producto\") as descripcion"),
            knex.raw(`fc_descripcion_producto("invenPro"."codigo_producto") as descripcion`),
            "invD.lote",
            "invD.fecha_vencimiento",
            knex.raw(`TO_CHAR("invD"."fecha_vencimiento", 'YYYY-MM-DD') as fecha_vencimiento_formato`)
        ];

        var query = knex.select(columnas)
            .from('inv_bodegas_movimiento_d AS invD')
            .innerJoin("inventarios_productos AS invenPro", function () {
                this.on("invD.codigo_producto", "invenPro.codigo_producto")
            })
            .where('invD.numero', obj.numero)
            .andWhere("invD.prefijo", obj.prefijo)
            .andWhere( knex.raw(`("invD"."cantidad" -"invD"."cantidad_recibida")>0`));

        if (transaccion) query.transacting(transaccion);
        // console.log("\n\nQuery de listarProductosTraslados ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result);

    }
    
    
    async listarProductosValidados(obj, transaccion = null)
    {
        var query = knex.select([
            "invD.item_id",
            "invD.codigo_producto",
            "invD.item_id_compras",
            "invenPro.tipo_producto_id",
            knex.raw(`fc_descripcion_producto("invD"."codigo_producto") as descripcion`),
            knex.raw(`("invD"."cantidad")::integer as cantidad `),
            "invD.lote",
            "invD.fecha_vencimiento",
            knex.raw(`TO_CHAR("invD"."fecha_vencimiento", 'YYYY-MM-DD') as fecha_vencimiento_formato`)
        ])
            .from('inv_bodegas_movimiento_tmp_d AS invD')
            .innerJoin("inventarios_productos AS invenPro ", function () {
                this.on("invD.codigo_producto", "invenPro.codigo_producto")
            })
            .where('invD.doc_tmp_id', obj.doc_tmp_id)
            .andWhere("invD.usuario_id", obj.usuarioId);
        
        if (transaccion) query.transacting(transaccion);
        // console.log("\n\nQuery de listarProductosValidados ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'No se encontraron los productos validados', null, null, transaccion);
    }
    async insertarTrasladoFarmaciaTmp(obj, transaccion = null)
    { 

        var query = knex("inv_bodegas_movimiento_tmp_ingresos_traslados_farmacia").
            insert({
                usuario_id: obj.usuarioId,
                doc_tmp_id: obj.doc_tmp_id,
                farmacia_id: obj.farmacia_id,
                prefijo: obj.prefijo,
                numero: obj.numero
            });

        if (transaccion) query.transacting(transaccion);
        // console.log("\n\nQuery de listarProductosTraslados ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'No se loogro insertar el traslado.', null, null, transaccion);

    }

    async modificarAgregarItem(obj, transaccion = null)
    {
        var query = knex("inv_bodegas_movimiento_tmp_d")
            .where('empresa_id', obj.empresaId)
            .andWhere('doc_tmp_id', obj.doc_tmp_id)
            .andWhere('centro_utilidad', obj.centroUtilidadId)
            .andWhere('bodega', obj.bodegaId)
            .andWhere('codigo_producto', obj.codigo_producto)
            .andWhere('lote', obj.lote)
            .andWhere('fecha_vencimiento', obj.fechaVencimiento)
            .update('cantidad', knex.raw('cantidad +' + obj.cantidad_enviada));

        if (transaccion) query.transacting(transaccion);
        // console.log("\n\nQuery de modificarAgregarItem ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'error al modificar la cantidad.', null, null, transaccion);

    }
   
    /**
     * 
     * @param obj 
     * @param opeacion operacion indica que debe hacer >> 0 es suma, 1 es resta
     * @param transaccion 
     * @returns 
     */
    async updateMovimientoD(obj, opeacion, transaccion = null)
    {  

        // console.log("obj >>>>>>>>>>>> ", obj);
        

        var operador = (opeacion === 0)? '+': '-';
        var item = (opeacion === 0)? obj.item_id : obj.item_id_compras;


            var sql = `UPDATE inv_bodegas_movimiento_d SET cantidad_recibida =  (cantidad_recibida ${operador} ${obj.cantidad_enviada})  where movimiento_id = '${item}'`
            let query = knex.raw(sql, {});


        if (transaccion) query.transacting(transaccion);
        // console.log("\n\nQuery de updateMovimientoD ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'error al modificar la cantidad.', null, null, transaccion);

    }


    async eliminarDocumentoTrasladoFarmaciaTemporal (obj, transaccion = null)
    {
        var query = knex("inv_bodegas_movimiento_tmp_ingresos_traslados_farmacia").
            where('doc_tmp_id', obj.doc_tmp_id).
            andWhere('usuario_id', obj.usuarioId).
            del();

        if (transaccion) query.transacting(transaccion);
        // console.log("\n\nQuery de eliminarDocumentoTrasladoFarmaciaTemporal ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'error al eliminar el temporal del traslado farmacia.', null, null, transaccion);
    }
    
    async actualizarEstadoTraslado (obj, transaccion = null)
    {
        // var query = knex("inv_bodegas_movimiento_traslados_farmacia")
        //     .where('prefijo', obj.prefijo_documento.toString())
        //     .andWhere('numero', obj.numero_documento.toString())
        //     .andWhere('empresa_id', 'FD')
        //     .update('sw_estado', 1);


        var query = knex("inv_bodegas_movimiento_traslados_farmacia")
            .where('empresa_id', obj.bodega_origen)
            .andWhere('prefijo', obj.prefijo_documento.toString())
            .andWhere('numero', obj.numero_documento.toString())
            .update('sw_estado', obj.sw_estado);

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de actualizarEstadoTraslado ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'error al actualizar el traslado farmacia.', null, null, transaccion);
    }
   
    async restarCantidadMovimientoD (obj, transaccion = null)
    {
        
        // let query = knex("esm_acta_tecnica_evaluacion_visual")
        //     .where(knex.raw(`(movimiento_id) in (${obj.productosValidados.map(producto => `('${producto.item_id_compras}')`).join(',')})`))
        //     .update('cantidad_recibida',  knex.raw('cantidad_recibida -' + obj.cantidad));

        var sql = obj.productosValidados.map(producto => {
           return `UPDATE inv_bodegas_movimiento_d SET cantidad_recibida = cantidad_recibida - ${producto.cantidad} where movimiento_id = '${producto.item_id_compras}'`
        })

        // console.log("sql  >>>>>>>>> ", sql);
        
        const consultaUnica = sql.join('; ');

        let query = knex.raw(consultaUnica, {});

        if (transaccion) query.transacting(transaccion);
        // console.log("\n\nQuery de restarCantidadMovimientoD ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'error al restar las cantidades.', null, null, transaccion);
    }

    async agregarMovimientoIngresoTrasladoFarmacia (obj, transaccion = null)
    {
        var query = knex("inv_bodegas_movimiento_ingresos_traslados_farmacia").
            insert({
                empresa_id: obj.empresaId,
                prefijo: obj.prefijoDocumento,
                numero: obj.numeracionDocumento,
                farmacia_id: obj.bodega_origen.empresa_id,
                prefijo_doc_farmacia: obj.prefijo_documento,
                numero_doc_farmacia: obj.numero_documento
            });

        if (transaccion) query.transacting(transaccion);
        // console.log("\n\nQuery de agregarMovimientoIngresoTrasladoFarmacia ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'error al insertar el movimiento traslado.', null, null, transaccion);
    }
   
   


    
}
export default Query;