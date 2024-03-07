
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

    async listarClientes(obj, transaccion =null)
    {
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
            .join('inv_facturas_despacho as b', function () {
                this.on("ter.tipo_id_tercero", "b.tipo_id_tercero")
                    .on("ter.tercero_id", "b.tercero_id")
                    .on('b.empresa_id', knex.raw("'" + obj.empresaId + "'"))
            }).join("tipo_pais AS tp ", "ter.tipo_pais_id", "tp.tipo_pais_id")
            if (obj.esTemporal==true) {
                query.where(function () {
                    this.andWhere(knex.raw(`ter.tercero_id  = ${obj.termino_busqueda}`))
                })
                .limit(1);
            }else{
                query.where(function () {
                    this.andWhere(knex.raw(`ter.nombre_tercero  ilike '%${obj.termino_busqueda}%'`))
                    this.orWhere(knex.raw(`ter.tercero_id  ilike '%${obj.termino_busqueda}%'`))
                });
            }

        query.union(function () {

            this.select(columnas)
                .from('terceros as ter')
                .join('inv_facturas_agrupadas_despacho as c', function () {
                    this.on("ter.tipo_id_tercero", "c.tipo_id_tercero")
                        .on("ter.tercero_id", "c.tercero_id")
                        .on('c.empresa_id', knex.raw("'" + obj.empresaId + "'"))
                }).join("tipo_pais AS tp ", "ter.tipo_pais_id", "tp.tipo_pais_id")
                if (obj.esTemporal==true) {
                    this.where(function () {
                        this.andWhere(knex.raw(`ter.tercero_id  = ${obj.termino_busqueda}`))
                    })
                    .limit(1);
                }else{
                    this.where(function () {
                        this.andWhere(knex.raw(`ter.nombre_tercero  ilike '%${obj.termino_busqueda}%'`))
                        this.orWhere(knex.raw(`ter.tercero_id  ilike '%${obj.termino_busqueda}%'`))
                    });
                }
                
        });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de listarClientes ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async listarFacturas(obj, transaccion =null)
    {

        var columnas = [
            "a.empresa_id",
            "a.factura_fiscal",
            "a.prefijo",
            "a.documento_id",
            "a.tipo_id_tercero",
            "a.tercero_id",
            "a.valor_notacredito",
            "a.valor_notadebito",
            "a.fecha_registro",
            "a.usuario_id",
            "a.valor_total",
            "a.fecha_vencimiento_factura",
            "a.observaciones",
            "a.porcentaje_rtf",
            "a.porcentaje_ica",
            "a.porcentaje_reteiva",
            "a.saldo",
            "a.porcentaje_cree",
            knex.raw("0 as fac_agrupada"),
            
            knex.raw(`a.prefijo ||' - ' || a.factura_fiscal as descripcion`)
        ];

        var columnas2 = [
            "a.empresa_id",
            "a.factura_fiscal",
            "a.prefijo",
            "a.documento_id",
            "a.tipo_id_tercero",
            "a.tercero_id",
            "a.valor_notacredito",
            "a.valor_notadebito",
            "a.fecha_registro",
            "a.usuario_id",
            "a.valor_total",
            "a.fecha_vencimiento_factura",
            "a.observaciones",
            "a.porcentaje_rtf",
            "a.porcentaje_ica",
            "a.porcentaje_reteiva",
            "a.saldo",
            "a.porcentaje_cree",
            knex.raw("1 as fac_agrupada"),
            knex.raw(`a.prefijo ||' - ' || a.factura_fiscal as descripcion`)
        ];

        var query = knex.select(columnas)
        .from('inv_facturas_despacho as a')
        .innerJoin("inv_facturas_despacho_d AS c", function () {
            this.on("a.empresa_id", "c.empresa_id")
                    .on("a.prefijo", "c.prefijo")
                    .on("a.factura_fiscal", "c.factura_fiscal")
        })
        
        if (obj.esTemporal==true||obj.esTemporal=='true') {
            query.where(function () {
                this.andWhere('a.prefijo', obj.prefijo)
                this.andWhere('a.factura_fiscal', obj.factura_fiscal)
            })
        } else {
            query.where('a.empresa_id', obj.empresaId)
                .andWhere('a.tipo_id_tercero', obj.tipo_documento)
                .andWhere('a.tercero_id', obj.documento)
                .andWhere(knex.raw("(\"c\".\"cantidad\" <> \"c\".\"cantidad_devuelta\")"));
        }
        

        query.union(function () {
            this.select(columnas2)
                .from('inv_facturas_agrupadas_despacho as a')
                .innerJoin("inv_facturas_agrupadas_despacho_d AS c", function () {
                    this.on("a.empresa_id", "c.empresa_id")
                        .on("a.prefijo", "c.prefijo")
                        .on("a.factura_fiscal", "c.factura_fiscal")
                })
                if (obj.esTemporal==true ||obj.esTemporal=='true' ) {
                    this.where(function () {
                        this.andWhere('a.prefijo', obj.prefijo)
                        this.andWhere('a.factura_fiscal', obj.factura_fiscal)
                    })
                } else {
                    this.where('a.empresa_id', obj.empresaId)
                        .andWhere('a.tipo_id_tercero', obj.tipo_documento)
                        .andWhere('a.tercero_id', obj.documento)
                        .andWhere(knex.raw("(\"c\".\"cantidad\" <> \"c\".\"cantidad_devuelta\")"));
                }
                this.groupBy(knex.raw("1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18"))
                .orderBy(knex.raw("2"));
        });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de listarFacturas ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }
    
    async listarProductosFacturas(obj, transaccion =null)
    {


        var columnas = [
            "a.item_id",
            "a.empresa_id",
            "a.prefijo",
            "a.factura_fiscal",
            "a.codigo_producto",
            knex.raw("fc_descripcion_producto(\"a\".\"codigo_producto\") as descripcion_producto"),
            "a.cantidad",
            "a.cantidad_devuelta",
            "a.cantidad_resta",
            "a.fecha_vencimiento",
            "a.lote",
            "a.valor_unitario",
            "a.porc_iva",
            knex.raw("(\"a\".\"valor_unitario\" * (\"a\".\"porc_iva\"/100)) as iva"),
            knex.raw("(\"a\".\"valor_unitario\" +(\"a\".\"valor_unitario\" *(\"a\".\"porc_iva\"/100))) as valor_unitario_iva"),
            knex.raw("((\"a\".\"cantidad\") * (\"a\".\"valor_unitario\" +(\"a\".\"valor_unitario\" *(\"a\".\"porc_iva\"/100)))) as valor_total_iva"),
            "i.costo",
            "param.torre",
            "invenPro.tipo_producto_id"
        ];
    
        var columnasQuery = [
            "item_id",
            "empresa_id",
            "prefijo",
            "factura_fiscal",
            "codigo_producto",
            "cantidad",
            "cantidad_devuelta",
            knex.raw(`cantidad - cantidad_devuelta as cantidad_resta`),
            "fecha_vencimiento",
            "lote",
            "valor_unitario",
            "porc_iva",
            0
        ];
        var columnasQuery2 = [
            "item_id",
            "empresa_id",
            "prefijo",
            "factura_fiscal",
            "codigo_producto",
            "cantidad",
            "cantidad_devuelta",
            knex.raw(`cantidad - cantidad_devuelta as cantidad_resta`),
            "fecha_vencimiento",
            "lote",
            "valor_unitario",
            "porc_iva",
            1
        ];

        var subQuery = knex.select(columnasQuery)
        .from('inv_facturas_despacho_d')
        .union(function () {
            this.select(columnasQuery2)
                    .from('inv_facturas_agrupadas_despacho_d');
        });

        var query = knex.select(columnas)
        .from(knex.raw("(" + subQuery + ") as a"))
        .innerJoin("inventarios AS i", function () {
            this.on("a.codigo_producto", "i.codigo_producto")
                    .on("a.empresa_id", "i.empresa_id")
        })
        .innerJoin("inventarios_productos AS invenPro ", "a.codigo_producto", "invenPro.codigo_producto")
            .leftJoin("param_torreproducto AS param", "a.codigo_producto", "param.codigo_producto")
            .where('a.prefijo', obj.prefijo)
            .andWhere("a.factura_fiscal", obj.numero_doc)
            .andWhere("a.empresa_id", obj.empresaId)
            .andWhere(knex.raw("(\"a\".\"cantidad\" <> \"a\".\"cantidad_devuelta\")"));
        
        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de listarProductosFacturas ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async consultarProductosDevueltos(obj, transaccion =null)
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
            .where('a.doc_tmp_id', obj.numero_doc)
            .andWhere("a.usuario_id", obj.usuarioId)
            .orderBy("a.item_id", "asc");

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de consultarProductosDevueltos ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async restarCantidadFacturaD(obj, transaccion =null) {
        console.log("obj de restarCantidadFacturaD >>> ", obj);
        

        const query = knex(`${obj.tabla}`)
            .where('prefijo', obj.prefijo)
            .andWhere('factura_fiscal', obj.numero_doc)
            .andWhere('item_id', obj.item_id_compras)
            .update('cantidad_devuelta', knex.raw('cantidad_devuelta -' + obj.cantidad));


        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de restarCantidadFacturaD ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar la cantidad de la factura.', null, null, transaccion);
    }

    async parametrosRetencion(obj, transaccion =null) {
        console.log("obj >>> ", obj);
        var query = knex
        .select()
        .from('vnts_bases_retenciones')
        .where('estado', 1)
        .andWhere('empresa_id', obj.empresaId)
        .andWhere('anio', obj.anio);

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de parametrosRetencion ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({result, transaccion});
    }
 
    async agregarMovimientoCliente(obj, transaccion =null) {
    
        var query = knex("inv_bodegas_movimiento_devolucion_cliente").
            insert({
                empresa_id: obj.empresaId,
                prefijo: obj.prefijoDocumento,
                numero: obj.numeracionDocumento,
                tipo_id_tercero: obj.tipo_id_tercero,
                tercero_id: obj.tercero_id,
                prefijo_doc_cliente: obj.prefijo_doc_cliente,
                numero_doc_cliente: obj.numero_doc_cliente
            });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de agregarMovimientoCliente ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al agregar el movimiento.', null, null, transaccion);

    }
   
    async updateCostoTotalDocumento(obj, transaccion =null) {
    
        var query = knex("inv_bodegas_movimiento")
            .where('prefijo', obj.prefijoDocumento)
            .andWhere('numero', obj.numeracionDocumento)
            .update('total_costo', obj.valorTotalFactura);

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de updateCostoTotalDocumento ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el costo total del documento.', null, null, transaccion);
    }
    
    async consultarSaldoFactura(obj, transaccion =null) {
    
        var query = knex.select()
            .from(`${obj.tablaUpdate}`)
            // .from(obj.tablaUpdate)
            .where('prefijo', obj.prefijo_doc_cliente)
            .andWhere('factura_fiscal', obj.numero_doc_cliente)
            .andWhere('empresa_id', obj.empresaId);

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de consultarSaldoFactura ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al consultar el saldo factura.', null, null, transaccion);
    }
   
    async updateSaldoFactura(obj, transaccion =null) {
    
        // var query = knex(obj.tablaUpdate)
        var query = knex(`${obj.tablaUpdate}`)
            .where('prefijo', obj.prefijo_doc_cliente)
            .andWhere('factura_fiscal', obj.numero_doc_cliente)
            .andWhere('empresa_id', obj.empresaId)
            .update('saldo',0);

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de updateSaldoFactura ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el saldo factura.', null, null, transaccion);
    }
  
    async eliminarMovimientoDevolucionCliente(obj, transaccion =null) {
    
        var query = knex("inv_bodegas_movimiento_tmp_devolucion_cliente").
        where('doc_tmp_id', obj.docTmpId).
        andWhere('usuario_id', obj.usuarioId).
        del();

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de eliminarMovimientoDevolucionCliente ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el movimiento de devolucion.', null, null, transaccion);
    }
    
    async eliminarDocumentoTemporal_d(obj, transaccion =null) {
    
        var query = knex("inv_bodegas_movimiento_tmp_d").
            where('doc_tmp_id', obj.docTmpId).
            andWhere('usuario_id', obj.usuarioId).
            del();

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de eliminarDocumentoTemporal_d ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el detalle del movimiento de devolucion.', null, null, transaccion);
    }
   
    async eliminarDocumentoTemporal(obj, transaccion =null) {
    
        var query = knex("inv_bodegas_movimiento_tmp").
        where('doc_tmp_id', obj.docTmpId).
        andWhere('usuario_id', obj.usuarioId).
        del();

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de eliminarDocumentoTemporal_d ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el detalle del movimiento de devolucion.', null, null, transaccion);
    }

    async generarMovimientoDevolucionClienteTmp(obj, transaccion =null) 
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
        return this.Glb.checkQueryAll(result, 'Error al insertar el movimiento devolucion del cliente.', null, null, transaccion);
    }
   
    async agregarItem(obj, transaccion =null) 
    {

        var query = knex("inv_bodegas_movimiento_tmp_d")
        .insert({
            empresa_id: obj.empresaId,
            centro_utilidad: obj.centroUtilidadId,
            bodega: obj.bodegaId,
            cantidad: obj.cantidad, 
            codigo_producto: obj.codigo_producto, 
            doc_tmp_id: obj.doc_tmp_id, 
            fecha_vencimiento: obj.fechaVencimiento, 
            lote: obj.lote, 
            usuario_id: obj.usuarioId,
            item_id_compras: obj.item_id,
             porcentaje_gravamen: obj.gravamen,
            total_costo: obj.totalCosto,
            valor_unitario: obj.valorU,
             total_costo_pedido: obj.totalCostoPedido
        });


        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de agregarItem ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el movimiento devolucion del cliente.', null, null, transaccion);
    }
    
    async updatefacturaD(obj, transaccion =null) 
    {

        const query = knex(`${obj.tablaUpdate}`)
        .where('prefijo', obj.prefijo)
        .andWhere('factura_fiscal', obj.numero_doc)
        .andWhere('item_id', obj.item_id)
        .update('cantidad_devuelta', knex.raw('cantidad_devuelta +' + obj.cantidad));

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de updatefacturaD ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el movimiento devolucion del cliente.', null, null, transaccion);
    }
    
}

export default Query;
