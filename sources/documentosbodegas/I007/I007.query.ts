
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

    async listarTerceros(obj, transaccion = null) {
        var query = knex
            .distinct('ter.*')
            .select(knex.raw(`ter.tipo_id_tercero || ' ' ||ter.tercero_id || ' - ' || ter.nombre_tercero as descripcion`))
            .from('terceros as ter')

            if (obj.esTemporal==true) {
                query.where(function () {
                    this.andWhere(knex.raw(`ter.tercero_id  ilike = ${obj.termino_busqueda}`))
                })
                .limit(1);
            } else {
                query.where(function () {
                    this.andWhere(knex.raw(`ter.nombre_tercero  ilike '%${obj.termino_busqueda}%'`))
                    this.orWhere(knex.raw(`ter.tercero_id  ilike '%${obj.termino_busqueda}%'`))
                })
                .limit(25)
            }
            // query.where(function () {
            //     this.andWhere(knex.raw(`ter.nombre_tercero  ilike '%${obj.termino_busqueda}%'`))
            //     this.orWhere(knex.raw(`ter.tercero_id  ilike '%${obj.termino_busqueda}%'`))
            // })
            query.orderBy('ter.nombre_tercero')
            

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de listarTerceros ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async listarPrestamos(obj, transaccion = null)
    {
        var query = knex.select()
            .from('inv_bodegas_tipos_prestamos')
            .where('sw_estado', '1');

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de listarPrestamos ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.query({ result, transaccion });
        return this.Glb.checkQueryAll(result, 'Error al obtener los tipos prestamos.', null, null, transaccion);
    }
    
    async listarPrefijosIngresos(obj, transaccion = null)
    {
        var query = knex.distinct('a.prefijo as descripcion')
        .select()
        .from('inv_bodegas_movimiento_ordenes_compra as a');

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de listarPrefijosIngresos ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.query({ result, transaccion });
        return this.Glb.checkQueryAll(result, 'Error al obtener los tipos prestamos.', null, null, transaccion);
    }

    async validarFacturacionFactura (obj, transaccion = null)
    {

        var query = knex.select([
            "ifp.numero_factura",
            "ifp.recepcion_parcial_id",
            "irp.prefijo",
            "irp.numero"
        ])
            .from("inv_facturas_proveedores_d AS ifp")
            .innerJoin("inv_recepciones_parciales AS irp", function () {
                this.on("ifp.recepcion_parcial_id", "irp.recepcion_parcial_id");
            })
            .where("irp.prefijo", obj.prefijo)
            .andWhere("irp.numero", obj.numero_ingreso)
            .groupBy(knex.raw(`1, 2, 3, 4`))   

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de validarFacturacionFactura ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async validarIngresoProveedor (obj, transaccion = null)
    {
        var query = knex.select([
            "a.prefijo",
            "a.numero",
            "b.orden_pedido_id",
            "b.codigo_proveedor_id",
            "c.tipo_id_tercero",
            "c.tercero_id"
        ])
        .from("inv_bodegas_movimiento_ordenes_compra as a")
        .innerJoin("compras_ordenes_pedidos as b", function () {
            this.on(" b.orden_pedido_id", "a.orden_pedido_id");
            this.on("  b.empresa_id","a.empresa_id");
        })
        .innerJoin("terceros_proveedores as c", function () {
            this.on("c.codigo_proveedor_id","b.codigo_proveedor_id");
            this.on("b.empresa_id","c.empresa_id");
        })
        .where("a.prefijo", obj.prefijo)
        .andWhere("a.numero", obj.numero_ingreso)
        .andWhere("c.tipo_id_tercero", obj.tipo_id_tercero)
        .andWhere("c.tercero_id", obj.tercero_id)


        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de validarIngresoProveedor ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async validarIngresoBonificadosExixtentes(obj, transaccion = null)
    {
        var query = knex.select([
            "prefijo_bonificado",
            "numero_bonificado"
        ])
            .from("inv_recepciones_parciales")
            .where("prefijo", obj.prefijo)
            .andWhere("numero", obj.numero_ingreso);


        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de validarIngresoBonificadosExixtentes ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });

    }

    async actualizarCostoTotalBonificado(parametros, transaccion = null) {
        var query = knex("inv_bodegas_movimiento_d")
            .where('prefijo', parametros.prefijoDocumento)
            .andWhere('numero', parametros.numeracionDocumento)
            .update({
                total_costo: 0
            });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de actualizarCostoTotalBonificado ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el costo total del bonificado.', null, null, transaccion);
    }
    
    async actualizarRececionesParcialesIngreso(parametros, transaccion = null) {

        var query = knex("inv_recepciones_parciales")
            .where('prefijo', parametros.prefijoIngreso)
            .andWhere('numero', parametros.numeroIngreso)
            .update({
                prefijo_bonificado: parametros.prefijoDocumento,
                numero_bonificado: parametros.numeracionDocumento
            })

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de actualizarRececionesParcialesIngreso ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar la recepcion parcial.', null, null, transaccion);
    }

    async consultar_Productos(obj, transaccion = null) {
        var columnas = [
            "prefijo",
            "numero",
            "codigo_producto",
            knex.raw(`sum(cantidad) as cantidad`),
            knex.raw(`sum(total_costo) as total_costo`),
            "empresa_id"];

        var query = knex.select(columnas)
            .from('inv_bodegas_movimiento_d')
            .where('prefijo', obj.prefijoDocumento)
            .andWhere('numero', obj.numeracionDocumento)
            .andWhere('empresa_id', obj.empresaId)
            .groupBy(knex.raw(`1,2,3,6`));

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de consultar_Productos ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al obtener los productos .', null, null, transaccion);

    }

    async actualizar_costo_bonificado(prefijo, numero, producto_promediado, transaccion = null)
    {

        var query = knex('inv_bodegas_movimiento_d')
        .where('codigo_producto', producto_promediado.codigo_producto)
        .andWhere('prefijo', prefijo)
        .andWhere('numero', numero)                 
        .andWhere('empresa_id', producto_promediado.empresa )

        .update({
            costo_bonificado: producto_promediado.promedio
        });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de actualizar_costo_bonificado ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el costo del bonificado.', null, null, transaccion);

    }

    async actualizar_peultima_compra(producto_promediado, transaccion = null)
    {
        var sql = `update inventarios
                    set costo_penultima_compra = (
                        select costo_ultima_compra
                        from inventarios
                        where
                            "codigo_producto" = :1 
                            and "empresa_id" = :2
                        )
                    where
                        "codigo_producto" = :1 
                        and "empresa_id" = :2 `;

        var query = knex.raw(sql, { 1: producto_promediado.codigo_producto, 2: producto_promediado.empresa });
        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de actualizar_peultima_compra ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar la penultima ultima compra.', null, null, transaccion);
    }

    async actualizar_ultima_compra(producto_promediado, transaccion = null)
    {
        var query = knex('inventarios')
        .where('codigo_producto', producto_promediado.codigo_producto)
        .andWhere('empresa_id', producto_promediado.empresa )
        .update({
            costo_ultima_compra: producto_promediado.promedio
        });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de actualizar_ultima_compra ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar la ultima compra.', null, null, transaccion);
    }

    async agregarMovimientoPrestamo(parametros, transaccion = null)
    {
        var query = knex("inv_bodegas_movimiento_prestamos").
            insert({empresa_id: parametros.empresaId, prefijo: parametros.prefijoDocumento, numero: parametros.numeracionDocumento,
                tipo_id_tercero: parametros.tipo_id_tercero, tercero_id: parametros.tercero_id, tipo_prestamo_id: parametros.tipo_prestamo_id,
                tipo_movimiento: parametros.tipo_movimiento
            });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de agregarMovimientoPrestamo ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar al agregar el movimiento del prestamo.', null, null, transaccion);
    }

    async eliminarPrestamoTemporal (parametros, transaccion = null)
    {
        var query = knex("inv_bodegas_movimiento_tmp_prestamo").
        where('doc_tmp_id', parametros.docTmpId).
        andWhere('usuario_id', parametros.usuarioId).
        del();

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de eliminarPrestamoTemporal ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el temporal del prestamo.', null, null, transaccion);
    }
    
    async eliminarDocumentoTemporal_d (parametros, transaccion = null)
    {
        var query = knex("inv_bodegas_movimiento_tmp_d").
            where('doc_tmp_id', parametros.docTmpId).
            andWhere('usuario_id', parametros.usuarioId).
            del();

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de eliminarDocumentoTemporal_d ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el detalle de documento temporal.', null, null, transaccion);
    }
    
    async eliminarDocumentoTemporal (parametros, transaccion = null)
    {
        var query = knex("inv_bodegas_movimiento_tmp").
            where('doc_tmp_id', parametros.docTmpId).
            andWhere('usuario_id', parametros.usuarioId).
            del();

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de eliminarDocumentoTemporal_d ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el documento temporal.', null, null, transaccion);
    }

    async agregarItem (parametros, transaccion = null)
    {
        var query = knex("inv_bodegas_movimiento_tmp_d")
            .insert({
                empresa_id: parametros.empresaId,
                centro_utilidad: parametros.centroUtilidadId,
                bodega: parametros.bodegaId,
                cantidad: parametros.cantidad,
                codigo_producto: parametros.codigo_producto,
                doc_tmp_id: parametros.doc_tmp_id,
                usuario_id: parametros.usuarioId,
                fecha_vencimiento: parametros.fecha_vencimiento,
                lote: parametros.lote,
                porcentaje_gravamen: parametros.porc_iva,
                valor_unitario: parametros.costo,
                total_costo: parametros.total
            });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de agregarItem ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al agregar el item.', null, null, transaccion);
    }
    async generarMovimientoPrestamoTmp (parametros, transaccion = null)
    {

        
        var query = knex("inv_bodegas_movimiento_tmp_prestamo").
            insert({
                usuario_id: parametros.usuarioId, doc_tmp_id: parametros.doc_tmp_id, tipo_prestamo_id: parametros.prestamo,
                tipo_id_tercero: parametros.tipo_id_tercero, tercero_id: parametros.tercero_id
            });
        

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de generarMovimientoPrestamoTmp ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al agregar el temporal del movimiento del prestamo.', null, null, transaccion);
    }

}
export default Query;