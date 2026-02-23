import knex from '../../config/db_connection';
import Global from '../../global_helpers/global.helpers';
import Stns from '../../lib/Settings';
import Cnts from '../../lib/Constants'
import { query } from 'express';


export default class FacturacionDespachosQry {

    Glb: Global;
    knex: any = knex;
    Cnts = Cnts;
    Stns = Stns;
    readonly FACTDESP = '0'
    readonly FACTAGRU = '1'
    readonly FACTSERV = '2'

    constructor() {
        this.Glb = new Global();
    }

    async listarClientes(empresaId, terminoBusqueda, filtro, pagina){
        const columnas = [
            knex.raw("DISTINCT a.tipo_id_tercero as tipo_id_tercero"),
            "a.tercero_id",
            "a.direccion",
            "a.telefono",
            "a.email",
            "a.nombre_tercero",
            knex.raw("a.tipo_id_tercero || ' ' || a.tercero_id || ' - ' || a.nombre_tercero as descripcion"),
            "a.tipo_bloqueo_id",
            "f.departamento",
            "g.pais",
            "municipio",
            knex.raw("COALESCE(cntrtos.contrato_cliente_id, (SELECT contrato_cliente_id FROM vnts_contratos_clientes WHERE estado = '1' and contrato_generico = '1')) as contrato_cliente_id")
        ];

        const query = knex.select(columnas)
            .from('terceros as a')
            .innerJoin('terceros_clientes as b', function () {
                this.on("a.tipo_id_tercero", "b.tipo_id_tercero")
                    .on("a.tercero_id", "b.tercero_id");
            })
            .leftJoin('inv_tipos_bloqueos as c', "a.tipo_bloqueo_id", "c.tipo_bloqueo_id")
            .leftJoin('vnts_contratos_clientes as cntrtos', function () {
                this.on("a.tipo_id_tercero", "cntrtos.tipo_id_tercero")
                    .on("a.tercero_id", "cntrtos.tercero_id")
                    .on('cntrtos.empresa_id', "b.empresa_id")
                    .on("cntrtos.estado", knex.raw("'1'"));
            })
            .leftJoin('inv_bodegas_movimiento_despachos_clientes as d', function () {
                this.on("a.tipo_id_tercero", "b.tipo_id_tercero")
                    .on("a.tercero_id", "d.tercero_id");
            })
            .leftJoin('tipo_mpios as e', function () {
                this.on("a.tipo_pais_id", "e.tipo_pais_id")
                    .on("a.tipo_dpto_id", "e.tipo_dpto_id")
                    .on("a.tipo_mpio_id", "e.tipo_mpio_id");
            })
            .leftJoin('tipo_dptos as f', function () {
                this.on("e.tipo_pais_id", "f.tipo_pais_id")
                    .on("e.tipo_dpto_id", "f.tipo_dpto_id");
            })
            .leftJoin('tipo_pais as g', "f.tipo_pais_id", "g.tipo_pais_id")
            .groupBy(
                "a.tipo_id_tercero",
                "a.tercero_id",
                "a.direccion",
                "a.telefono",
                "a.email",
                "a.nombre_tercero",
                "a.tipo_bloqueo_id",
                "c.descripcion",
                "g.pais",
                "f.departamento",
                "municipio",
                "contrato_cliente_id"
            )
            .orderBy("a.nombre_tercero")
            .where('b.empresa_id', empresaId)
        //.andWhere("cntrtos.estado", 1);


        if ((filtro.tipo == 'TipoTercero') && terminoBusqueda)
            query.where('b.tipo_id_tercero', filtro.tipoTercero).andWhere(knex.raw("a.tercero_id  " +Cnts.db.LIKE + "'%" + terminoBusqueda + "%'"))
        else if ((filtro.tipo === 'Todos') && terminoBusqueda) {
            query.where(knex.raw("a.nombre_tercero  " + Cnts.db.LIKE + "'%" + terminoBusqueda + "%'")).orWhere(knex.raw("a.tercero_id  " +Cnts.db.LIKE + "'%" + terminoBusqueda + "%'"));
        } else //component
            query.where(knex.raw("a.nombre_tercero  " + Cnts.db.LIKE + "'%" + terminoBusqueda + "%'"));
        // console.log('.toString()', query.toString());

        query.limit(Stns.limit).offset(((pagina || 1) - 1) * Stns.limit);
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async listarFacturasTemporales(obj){
        var query = knex.select([
            "a.empresa_id as empresa", "a.*", "b.*",
            knex.raw("case when a.tipo_pago_id=1 then 'Efectivo' \
            when a.tipo_pago_id=2 then 'Cheque'\
            when a.tipo_pago_id=3 then 'Credito' end as descripcion_tipo_pago"),
            "a.tipo_pago_id",
            knex.raw("(SELECT e.razon_social FROM empresas as e WHERE e.empresa_id = a.empresa_id) as nombre_empresa"),
            knex.raw("(SELECT s.nombre FROM system_usuarios as s WHERE s.usuario_id = a.usuario_id) as nombre_usuario"),
            knex.raw("COALESCE(cntrtos.contrato_cliente_id,(SELECT contrato_cliente_id FROM vnts_contratos_clientes WHERE estado = '1' and contrato_generico = '1')) as contrato_cliente_id"),
            knex.raw("to_char(a.fecha_registro, 'yyyy-mm-dd') as fecha_registro_corte"),
            knex.raw(`case when
                a.sw_facturacion='0' then 'Sin facturar'
                when a.sw_facturacion='1' then 'Terminado'
                when a.sw_facturacion='2' then 'Facturando'
                when a.sw_facturacion='3' then 'Error' end as descripcion_estado_facturacion
            `)
        ]).from('inv_facturas_xconsumo_tmp as a')
        .innerJoin("terceros as b", function () {
            this.on("b.tipo_id_tercero", "a.tipo_id_tercero")
                .on("b.tercero_id", "a.tercero_id");
        }).leftJoin('vnts_contratos_clientes as cntrtos', function () {
            this.on("a.tipo_id_tercero", "cntrtos.tipo_id_tercero")
                .on("a.tercero_id", "cntrtos.tercero_id")
                .on('a.empresa_id', "cntrtos.empresa_id")
                .on("cntrtos.estado", knex.raw(`'1'`));
        }).where(function () {
            if ((obj.tipo === 'Todos')){
                this.andWhere(knex.raw(`b.nombre_tercero ${Cnts.db.LIKE} '%${obj.terminoBusqueda}%'`))
                    .orWhere(knex.raw(`b.tercero_id ${Cnts.db.LIKE} '%${obj.terminoBusqueda}%'`));
            } if ((obj.tipo === 'Nombre'))
                this.andWhere(knex.raw(`b.nombre_tercero ${Cnts.db.LIKE} '%${obj.terminoBusqueda}%'`));
            if ((obj.tipo === 'Identificacion'))
                this.andWhere(knex.raw(`b.tercero_id ${Cnts.db.LIKE} '%${obj.terminoBusqueda}%'`));
            if (obj.terceroId)
                this.andWhere("a.tercero_id", obj.terceroId);
            if (obj.tipoIdTercero)
                this.andWhere("a.tipo_id_tercero", obj.tipoIdTercero);
            if (obj.idFacturaXConsumo)
                this.andWhere("a.id_factura_xconsumo", obj.idFacturaXConsumo);
            if(obj.sinFacturar == true)
                this.andWhere(knex.raw('(a.factura_fiscal is null and a.documento_id is null and a.prefijo is null)'));
        }).andWhere("a.empresa_id", obj.empresaId).orderBy(knex.raw(`CASE sw_facturacion
                WHEN '0' THEN 1
                WHEN '3' THEN 2
                WHEN '2' THEN 3
                WHEN '1' THEN 4
                ELSE 5
            END`)).orderBy("descripcion_estado_facturacion");
        query.limit(Stns.limit).offset(((obj.pagina || 1) - 1) * Stns.limit);
        console.log('listarFacturasTemporales ::::::::::::::', query.toString());

        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async listarDocumentosPorFacturar(obj){
        const columnQuery = [
            "a.prefijo",
            "a.numero",
            "b.tipo_id_tercero",
            "b.tercero_id",
            "b.fecha_registro",
            "b.pedido_cliente_id",
            "b.empresa_id",
            knex.raw(`a.prefijo || '-' || a.numero as descripcion`)
        ];

        const query = knex
            .select(columnQuery)
            .from("inv_bodegas_movimiento_despachos_clientes as a")
            .innerJoin("ventas_ordenes_pedidos as b", "a.pedido_cliente_id", "b.pedido_cliente_id")
            .innerJoin("inv_bodegas_movimiento AS c", function () {
                this.on("a.empresa_id", "c.empresa_id")
                        .on("a.prefijo", "c.prefijo")
                        .on("a.numero", "c.numero")
            }).leftJoin("inv_bodegas_movimiento_devolucion_cliente AS d", function () {
                this.on("a.prefijo", "d.prefijo_doc_cliente")
                        .on("a.numero", "d.numero_doc_cliente")
                        .on(knex.raw(`a.tipo_id_tercero = '${obj.tipoTerceroId}'`))
                        .on(knex.raw(`a.tercero_id = '${obj.terceroId}'`))
            }).leftJoin("inv_bodegas_movimiento_tmp_devolucion_cliente AS e", function () {
                this.on("a.prefijo", "e.prefijo")
                        .on("a.numero", "e.numero")
                        .on(knex.raw(`a.tipo_id_tercero = '${obj.tipoTerceroId}'`))
                        .on(knex.raw(`a.tercero_id = '${obj.terceroId}'`))
            })
            .where("b.tipo_id_tercero", obj.tipoTerceroId)
            .andWhere("b.tercero_id", obj.terceroId)
            .andWhere("a.factura_gener", "0")
            .andWhere('c.sw_estado', '1')
            .andWhere(knex.raw("d.numero is NULL"))
            .andWhere(knex.raw("e.numero is NULL"))
            .orderBy("a.fecha_registro", 'desc');
        if(obj.numeroDocumento)
            query.where(knex.raw(`a.numero::text ${Cnts.db.LIKE} '%${obj.numeroDocumento}%'`))
        console.log('listarDocumentosPorFacturar :::::::::::::::::::::::::::' , query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }


    // async consultarCabeceraTemporalFacturaConsumo(obj, transaccion = null){
    //     let query = knex.select('*')
    //         .from('inv_facturas_xconsumo_tmp as a')
    //         .where(this.buildFacturaXConsumoWhere(obj, false));
    //     console.log('consultarCabeceraTemporalFacturaConsumo :::::::::::::::::::::::::', this.Glb.sql(query));
    //     let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
    //     return this.Glb.checkQueryAll(result, null, true);
            
    // }

    async consultarDetalleTemporalFacturaConsumo(obj, transaccion = null){
        console.log('obj :::::::', obj);

        var campos = [
            knex.raw("sum(b.cantidad_despachada) as cantidad_despachada"),
            "b.tipo_id_vendedor",
            "b.vendedor_id",
            "b.empresa_id",
            "b.prefijo",
            "b.factura_fiscal",
            "b.observacion",
            "b.codigo_producto",
            knex.raw("fc_descripcion_producto(b.codigo_producto) as descripcion"),
            knex.raw("to_char(b.fecha_vencimiento, 'yyyy-mm-dd') as fecha_vencimiento"),
            "b.lote",
            "b.porc_iva",
            "b.valor_unitario",
            "a.id_factura_xconsumo",
            "b.inv_facturas_xconsumo_tmp_d_id as id",
            "a.valor_total",
            "a.valor_sub_total",
            "a.valor_total_iva",
            knex.raw("b.valor_unitario * ((b.porc_iva/100)+1) * b.cantidad_despachada as valor_total_producto"),
            "a.porcentaje_rtf",
            "a.porcentaje_ica",
            "a.porcentaje_reteiva",
            "b.pedido_cliente_id",
            knex.raw("(SELECT total_costo\
            FROM inv_bodegas_movimiento_d as mov \
            WHERE mov.prefijo = b.prefijo\
            AND mov.numero = b.factura_fiscal\
            AND mov.empresa_id = b.empresa_id\
            AND mov.codigo_producto = b.codigo_producto\
            AND mov.lote = b.lote AND mov.fecha_vencimiento = b.fecha_vencimiento  ) as total_costo_producto")
        ];
        var camposGroupBy = ["b.tipo_id_vendedor", 
            "b.vendedor_id", 
            "b.empresa_id",
            "b.prefijo",
            "b.factura_fiscal",
            "b.observacion",
            "b.codigo_producto",
            "b.fecha_vencimiento",
            "b.lote", "b.porc_iva",
            "b.valor_unitario",
            "a.id_factura_xconsumo",
            "b.inv_facturas_xconsumo_tmp_d_id",
            "a.valor_total",
            "a.valor_sub_total",
            "a.valor_total_iva",
            "a.porcentaje_rtf",
            "a.porcentaje_ica",
            "a.porcentaje_reteiva", 
            "b.pedido_cliente_id",
            "total_costo_producto"
        ];

        if (obj.estado == 1) {
            //distinct on

            campos.push(knex.raw("round(((((b.valor_unitario * cantidad_despachada) * (SELECT DISTINCT (mov.porcentaje_gravamen)\
            FROM inv_bodegas_movimiento_d as mov \
            WHERE mov.prefijo = b.prefijo\
            AND mov.numero = b.factura_fiscal\
            AND mov.empresa_id = b.empresa_id\
            AND mov.codigo_producto = b.codigo_producto\
            AND mov.lote = b.lote ))) / 100 ),2) as porc_iva_total"));

            camposGroupBy.push("porc_iva_total");
        }

        var query = knex.select(campos)
            .from('inv_facturas_xconsumo_tmp as a')
            .innerJoin('inv_facturas_xconsumo_tmp_d as b', function () {
                this.on("a.id_factura_xconsumo", "b.id_factura_xconsumo");
            })
            .where(this.buildFacturaXConsumoWhere(obj))
            .groupBy(camposGroupBy);
        console.log('consultarDetalleTemporalFacturaConsumo :::::::::::::::::::::::::', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result);
    }


    buildFacturaXConsumoWhere(obj, detalle = true) {
        return function() {
            if (obj.estado === 0 || obj.estado === 1 || obj.estado === 2) {
                
                this.andWhere("a.tipo_id_tercero", obj.tipoIdTercero)
                    .andWhere("a.tercero_id", obj.terceroId)
                    .andWhere("b.empresa_id", obj.empresaId);

                if (obj.estado === 0 || obj.estado === 2) {

                    this.andWhere("a.sw_facturacion", 0);
                }

                if (obj.estado !== 2 && detalle) {

                    this.andWhere("b.prefijo", obj.prefijo)
                        .andWhere("b.factura_fiscal", obj.numero);
                }
                if (obj.estado === 1 && detalle) {

                    this.andWhere("b.codigo_producto", obj.codigoProducto)
                        .andWhere("b.lote", obj.lote);
                }
            }

            if (obj.estado === 3 && detalle) {
                this.andWhere("b.pedido_cliente_id", obj.pedidoClienteId);
            }

            if (obj.estado === 4) {
                this.andWhere("a.tipo_id_tercero", obj.tipoIdTercero)
                    .andWhere("a.tercero_id", obj.terceroId)
                    .andWhere("a.empresa_id", obj.empresaId)
                    .andWhere("a.sw_facturacion", 0);
                if(detalle){
                    this.andWhere("b.empresa_id", obj.empresaId)
                }
            }

            if (obj.idFacturaXConsumo) {
                this.andWhere("a.id_factura_xconsumo", obj.idFacturaXConsumo);
            }

            if (obj.estado === 5) {
                this.andWhere("a.id_factura_xconsumo", obj.idFacturaXConsumo);
            }

            if (obj.estado === 6) {
                this.andWhere("a.tipo_id_tercero", obj.tipoIdTercero)
                    .andWhere("a.tercero_id", obj.terceroId)
                    .andWhere("a.empresa_id", obj.empresaId)
                    .andWhere("a.sw_facturacion", 0)
                    .andWhere("a.id_factura_xconsumo", obj.idFacturaXConsumo);
                if(detalle){
                    this.andWhere("b.empresa_id", obj.empresaId)
                }
            }
            if(detalle === false){
                this.andWhere("a.tipo_id_tercero", obj.tipoIdTercero)
                    .andWhere("a.tercero_id", obj.terceroId)
                    .andWhere("a.empresa_id", obj.empresaId)
                    .andWhere("a.sw_facturacion", 0);
            }
        };
    }

    async obtenerDetallePorFacturar(obj){
        let parametros = [];
        let parametrosGrup = ["a.codigo_producto",
            "a.fecha_vencimiento",
            "a.lote",
            "cant",
            "pedido_cliente_id",
            "a.prefijo",
            "a.numero",
            "c.porc_iva"
        ];

        if (obj.estado === 1) {
            parametros.push(knex.raw("distinct on (a.codigo_producto, a.fecha_vencimiento, a.lote, a.valor_unitario) a.prefijo"));
            parametros.push(knex.raw("round(sum(a.cantidad))::integer as cantidad_despachada")),
            parametros.push(knex.raw("round(sum(coalesce(a.cantidad_pendiente_por_facturar, 0)))::integer as cantidad_pendiente_por_facturar"));
            // parametros.push(knex.raw("split_part(coalesce(fc_precio_producto_contrato_cliente('"+obj.contratoClienteId+"', a.codigo_producto, '"+obj.empresa_id+"' ),'0'), '@', 1) as valor_unitario")),
            parametros.push(knex.raw(`coalesce((SELECT sum(cantidad_despachada)
                FROM inv_facturas_xconsumo_tmp_d as tmp
                WHERE tmp.codigo_producto = a.codigo_producto AND tmp.lote = a.lote
                AND tmp.empresa_id = '${obj.empresaDocumento}'
                AND tmp.prefijo = '${obj.prefijo}'
                AND tmp.factura_fiscal = ${obj.numero}), 0)::integer as cantidad_tmp_despachada`));
            parametrosGrup.push("cantidad_tmp_despachada");
            parametrosGrup.push("a.valor_unitario");
        }


        parametros.push("a.numero"),
        parametros.push("a.valor_unitario");
        parametros.push("a.codigo_producto");
        parametros.push(knex.raw("fc_descripcion_producto(a.codigo_producto) as descripcion"));
        parametros.push("a.lote");
        parametros.push(knex.raw("a.cantidad::integer as cant"));
        parametros.push(knex.raw("b.pedido_cliente_id"));
        parametros.push(knex.raw("TO_CHAR(a.fecha_vencimiento,'yyyy-mm-dd') as fecha_vencimiento"));
        parametros.push("c.porc_iva");

        if (obj.estado === 0) {
            parametros.push(knex.raw("(round(a.cantidad) - coalesce(a.cantidad_facturada, 0)) as cantidad"));
            parametros.push("a.numero_caja");
            parametros.push("a.movimiento_id");
            parametros.push("a.prefijo");
        }

        var query = knex.column(parametros).from("inv_bodegas_movimiento_d as a").
            innerJoin("inv_bodegas_movimiento_despachos_clientes as b", function () {
                this.on("a.numero", "b.numero")
                    .on("a.prefijo", "b.prefijo");
                }).innerJoin("inventarios_productos as c", function () {
                this.on("c.codigo_producto", "a.codigo_producto");
            })
            .innerJoin("inv_bodegas_movimiento AS d", function () {
                this.on("b.empresa_id", "d.empresa_id")
                .on("b.prefijo", "d.prefijo")
                .on("b.numero", "d.numero")
            }).leftJoin("inv_bodegas_movimiento_devolucion_cliente AS e", function () {
                this.on("b.prefijo", "e.prefijo_doc_cliente")
                .on("b.numero", "e.numero_doc_cliente")
                .on("b.tipo_id_tercero", "e.tipo_id_tercero")
                .on("b.tercero_id", "e.tercero_id")
            }).leftJoin("inv_bodegas_movimiento_tmp_devolucion_cliente AS f", function () {
                this.on("b.prefijo", "f.prefijo")
                .on("b.numero", "f.numero")
                .on("b.tipo_id_tercero", "f.tipo_id_tercero")
                .on("b.tercero_id", "f.tercero_id")
            })
            .where(function () {
                this.andWhere("b.factura_gener", '0')
                    .andWhere('d.sw_estado', '1')
                    .andWhere(knex.raw("e.numero is NULL"))
                    .andWhere(knex.raw("f.numero is NULL"));
                    if(obj.documentos){
                        this.andWhere(knex.raw(`(a.empresa_id, a.prefijo, a.numero) in (${obj.documentos.map(el => `('${el.empresaId}', '${el.prefijo}', ${el.numero})`).join(',')})`));
                    } else {
                        this.andWhere("a.empresa_id", obj.empresaDocumento)
                            .andWhere("a.prefijo", obj.prefijo)
                            .andWhere("a.numero", obj.numero)
                    }
            if (obj.estado === 0) this.andWhere(knex.raw("round(a.cantidad) > coalesce(a.cantidad_facturada, 0)"));
        }).as("a");

        if (obj.estado === 1) query.groupBy(parametrosGrup);

        let query2 = knex.select(knex.raw("a.*")).from(query);
        if (obj.estado === 0) {
            query2.orderBy("a.cantidad", "desc");
        } if (obj.estado === 1) {
            query2 = knex.select(knex.raw(["a.*",knex.raw("case when  a.cantidad_pendiente_por_facturar = 0 then 0 else 1 end as estado_entrega")]))
            .from(query);
        }
        console.log('obtenerDetallePorFacturar :::::::::::::::::', query2.toString());
        let result = await this.Glb.builderSelectResponse(query2);
        return this.Glb.checkQueryAll(result);
    }


    async listarPedidosClientes(obj){
        // const fechaInicial = moment(obj.fechaInicial).format(formato) + ' 00:00:00';
        // const fechaFinal = moment(obj.fechaFinal).format(formato) + ' 23:59:59';
        const columnQuery = [
            "b.prefijo",
            "b.numero",
            "a.tipo_id_tercero",
            "a.tercero_id",
            "c.nombre_tercero",
            "c.direccion",
            "a.pedido_cliente_id",
            "a.fecha_registro",
            "a.tipo_id_vendedor",
            "a.vendedor_id",
            "a.empresa_id",
            "d.nombre",
            "a.observacion",
            "c.telefono",
            "a.seleccionado"
        ];

        const subQuery1 = knex
            .select([
                knex.raw("DISTINCT ON (x.pedido_cliente_id) x.*")/*,  "x.numero", "x.prefijo"*/
            ])
            .from("inv_bodegas_movimiento_despachos_clientes as x")
            .innerJoin("inv_bodegas_movimiento AS c", function () {
                this.on("x.empresa_id", "c.empresa_id")
                    .on("x.prefijo", "c.prefijo")
                    .on("x.numero", "c.numero")
            }).leftJoin("inv_bodegas_movimiento_devolucion_cliente AS d", function () {
                this.on("x.prefijo", "d.prefijo_doc_cliente")
                    .on("x.numero", "d.numero_doc_cliente")
                    .on(knex.raw("d.tipo_id_tercero = '" + obj.tipoIdTercero + "'"))
                    .on(knex.raw("d.tercero_id = '" + obj.terceroId + "'"))
            }).leftJoin("inv_bodegas_movimiento_tmp_devolucion_cliente AS e", function () {
                this.on("x.prefijo", "e.prefijo")
                    .on("x.numero", "e.numero")
                    .on(knex.raw("e.tipo_id_tercero = '" + obj.tipoIdTercero + "'"))
                    .on(knex.raw("e.tercero_id = '" + obj.terceroId + "'"))
            })
            .where("x.factura_gener", '0')
            .andWhere("x.empresa_id", obj.empresaId)
            .andWhere('c.sw_estado', '1')
            .andWhere(knex.raw("d.numero is NULL"))
            .andWhere(knex.raw("e.numero is NULL"));



        if (obj.pedidoClienteId) subQuery1.andWhere('x.pedido_cliente_id', obj.pedidoClienteId);
        if (obj.pedidoMultipleFarmacia === '1') {
            subQuery1.andWhere(knex.raw(`x.fecha_registro >= '${obj.fechaInicial}' `));
            subQuery1.andWhere(knex.raw(`x.fecha_registro <= '${obj.fechaFinal}' `));
        }

        if (obj.terceroId && obj.tipoIdTercero) {
            subQuery1.andWhere('x.tipo_id_tercero', obj.tipoIdTercero)
            subQuery1.andWhere('x.tercero_id', obj.terceroId)
        }

        subQuery1.as('b');

        const query = knex
            .select(columnQuery)
            .from("ventas_ordenes_pedidos as a")
            .innerJoin(subQuery1, "a.pedido_cliente_id", "b.pedido_cliente_id")
            .innerJoin("terceros as c", function () {
                this.on("a.tipo_id_tercero", "c.tipo_id_tercero")
                    .on("a.tercero_id", "c.tercero_id");
            })
            .innerJoin("vnts_vendedores as d", function () {
                this.on("a.tipo_id_vendedor", "d.tipo_id_vendedor")
                    .on("a.vendedor_id", "d.vendedor_id");
            })
            .where('estado_factura_fiscal', 'not in', [2, '2'])
            .andWhere('a.bodega_destino', obj.bodegaId)
            .andWhere('a.pedido_multiple_farmacia', obj.pedidoMultipleFarmacia)
            .andWhere('estado_proceso', obj.estadoProcesoPedido);

            if (obj.tipoIdTercero) query.andWhere('a.tipo_id_tercero', obj.tipoIdTercero);
            if (obj.terceroId) query.andWhere('a.tercero_id', obj.terceroId);
        //quitar
        query.limit(2);
        console.log('si paso ::::::::::::::::::::::::::');

        query.orderBy("a.fecha_registro", 'desc');
        console.log('listarPedidosClientes ::::::::::::::::::::::', query.toString());

        if (obj.pagina) query.limit(Stns.limit).offset((obj.pagina - 1) * Stns.limit);
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }


    async consultarDocumentosPedidos(obj){
        let campos = [knex.raw(" x.pedido_cliente_id"), "x.numero", "x.prefijo", "x.empresa_id"];
        if (obj.estado === 1) {
            campos = [knex.raw(" x.pedido_cliente_id as bodegas_doc_id"), "x.numero", "x.prefijo", knex.raw("x.empresa_id as empresa")];
        }
        campos = [...campos, "x.tipo_id_tercero", "x.tercero_id", knex.raw(`CASE WHEN
            (SELECT SUM(b.porcentaje_gravamen)
            FROM inv_bodegas_movimiento_d as b
            WHERE
            b.prefijo = x.prefijo AND b.numero = x.numero) > 0 THEN 'IVA' ELSE '' END as tiene_iva`)];
        let query = knex.column(campos)
            .select().from("inv_bodegas_movimiento_despachos_clientes as x")
            .where("x.factura_gener", '0')
            .andWhere("x.empresa_id", obj.empresaId)
            .andWhere(knex.raw(`x.pedido_cliente_id  ${Array.isArray(obj.pedidoClienteId) ? `in (` + obj.pedidoClienteId.join(`,`) + `)` : `= ` + obj.pedidoClienteId} `))
            .as("b");
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async despachoClientes(obj){
        let columnas = [
            "a.prefijo",
            "a.numero"
        ];
        let filtro = '';
        console.log('obj.pedidos ::::::::::..', obj.pedidos);
        
        if(obj.pedidos?.length){
            filtro = ` and x.pedido_cliente_id in (${obj.pedidos.join(',')})`
        }
        let query = knex.distinct(columnas)
            .from('inv_bodegas_movimiento_despachos_clientes as a')
            .innerJoin("inv_bodegas_movimiento AS c", function () {
                this.on("a.empresa_id", "c.empresa_id")
                    .on("a.prefijo", "c.prefijo")
                    .on("a.numero", "c.numero")
            }).leftJoin("inv_bodegas_movimiento_devolucion_cliente AS d", function () {
                this.on("a.prefijo", "d.prefijo_doc_cliente")
                    .on("a.numero", "d.numero_doc_cliente")
            }).leftJoin("inv_bodegas_movimiento_tmp_devolucion_cliente AS e", function () {
                this.on("a.prefijo", "e.prefijo")
                    .on("a.numero", "e.numero")
            })
            .where(knex.raw(`(a.prefijo,a.numero) in (${obj.documentos.map(el => `('${el.prefijo}', ${el.numero})`).join(',')})`))
            .andWhere('c.sw_estado', '1')
            .andWhere(knex.raw("d.numero is NULL"))
            .andWhere(knex.raw("e.numero is NULL"))
            .andWhere("a.factura_gener", '0');
            if(!(obj.esFacturaConsumo === true)){
                query.andWhere(knex.raw(`pedido_cliente_id not in (
                select distinct  x.pedido_cliente_id  from inv_facturas_despacho x where x.pedido_cliente_id > 0  ${filtro}
                union all
                select distinct x.pedido_cliente_id
                from inv_facturas_agrupadas_despacho_d x
                where x.pedido_cliente_id > 0 ${filtro}
               )`));
            }
            
        console.log('despachoClientes :::::::::::::::::::::: ....', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }


    async validacionProductosFacturados(obj){
        let query = knex.distinct([
            "ifadd.pedido_cliente_id",
            "ifadd.codigo_producto ",
            "ifadd.lote",
            knex.raw("to_char(ifadd.fecha_vencimiento, 'yyyy-mm-dd') as fecha_vencimiento"),
        ]).from('inv_facturas_agrupadas_despacho_d as ifadd')
        .where(knex.raw(`(ifadd.pedido_cliente_id, ifadd.codigo_producto , ifadd.lote, ifadd.fecha_vencimiento) in (${obj.productos.map(el => `(${el.pedido_cliente_id}, '${el.codigo_producto}', '${el.lote}', '${el.fecha_vencimiento}')`).join(',')})`));            
        console.log('validacionProductosFacturados ::::::::::::::::::::::', query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }


    async validarProductosRegulados(obj:any){
        let wherein = '';
        obj.documentos.forEach((desp)=>{
            wherein += wherein ? ', ' : '';
            wherein += `('${desp.prefijo}',${desp.numero} ${obj.tieneProductos ? ",'"  + desp.codigo_producto + "'" : ""})`;
        })

        console.log('wherein ====================',wherein);
        var query = knex.select([
                    "ibmd.codigo_producto",
                    "ibmd.valor_unitario",
                    knex.raw('fc_descripcion_producto(ibmd.codigo_producto) as descripcion'),
                    "i.precio_regulado",
                    "ip.sw_regulado",
                ]).from("inv_bodegas_movimiento_d as ibmd")
                .innerJoin('inventarios as i', function () {
                    this.on('ibmd.codigo_producto','i.codigo_producto')
                        .on('ibmd.empresa_id','i.empresa_id');
                })
                .innerJoin('inventarios_productos as ip', function () {
                    this.on('ibmd.codigo_producto','ip.codigo_producto')
                })
                .where(knex.raw("(prefijo,numero" + (obj.tieneProductos ? ", ibmd.codigo_producto" : "") +") IN (" + wherein +")"))
        // console.log('query validarProductosRegulados', this.Glb.sql(query))
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al validar precio regulado');
    }

    async validarProductosReguladosPenitas(obj:any){
        let query = knex.select([
            "pc.grupo_id",
            "pc.codigo_producto",
            "pc.valor_unitario",
            knex.raw('fc_descripcion_producto(pc.codigo_producto) as descripcion'),
            "i.precio_regulado",
            "ip.sw_regulado",
        ]).from("productos_consumo as pc")
        .innerJoin('inventarios as i', function () {
            this.on('pc.codigo_producto','i.codigo_producto')
                .on('pc.empresa_id','i.empresa_id');
        })
        .innerJoin('inventarios_productos as ip', function () {
            this.on('pc.codigo_producto','ip.codigo_producto')
        });
        if(obj.grupalId){
            query.where('pc.grupal_id',obj.grupalId)
                .where('pc.sw_facturacion', '0');
        } else
            query.where('pc.grupo_id',obj.facturaEspecial);
        console.log('query validarProductosReguladosPenitas', this.Glb.sql(query))
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al validar precio regulado consumo');
    }   


    async listarPrefijosFacturas(obj:any){
        const query = knex.select([
            knex.raw('prefijo as id'),
            knex.raw('prefijo as descripcion'),
            "empresa_id",
        ]).from('documentos')
        .where("tipo_doc_general_id", 'FV01')
        .orderBy('documento_id', 'DESC');
        if (obj.empresaId)
            query.andWhere("empresa_id", obj.empresaId);
        else
            query.select(['numeracion', 'documento_id']).andWhere("documento_id", obj.documentoId);


        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, obj.validar == false ? null : 'Error al obtener el prefijo de la factura', !obj.empresaId);
    }

    async consultarTerceroContrato(obj:any){
        var retenciones = [
            knex.raw("CASE WHEN a.sw_rtf = '1' THEN a.porcentaje_rtf ELSE 0 END as porcentaje_rtf"),
            knex.raw("CASE  WHEN a.sw_ica = '1' THEN a.porcentaje_ica ELSE 0 END as porcentaje_ica"),
            knex.raw("CASE WHEN a.sw_reteiva = '1' THEN a.porcentaje_reteiva ELSE 0 END as porcentaje_reteiva"),
            knex.raw("CASE WHEN a.sw_cree = '1' THEN a.porcentaje_cree ELSE 0 END as porcentaje_cree")
        ];
        if (obj.tipoFact) {
            var retenciones = [
                knex.raw("CASE WHEN a.sw_retefuente_servicios = '1' THEN a.porcentaje_retefuente_servicios ELSE 0 END as porcentaje_rtf"),
                knex.raw("CASE  WHEN a.sw_ica_servicios = '1' THEN a.porcentaje_ica_servicios ELSE 0 END as porcentaje_ica"),
                knex.raw("0 as porcentaje_reteiva"),
                knex.raw("0 as porcentaje_cree")
            ];
        }


        var columnQuery = [
            "a.tipo_id_tercero",
            "a.tercero_id",
            "e.nombre_tercero",
            "e.direccion",
            "e.telefono",
            "a.observacion",
            "a.tipo_cliente",
            "a.cuenta_contable",
            knex.raw(retenciones),
            // knex.raw(`CASE WHEN c.condiciones_cliente IS NOT NULL THEN c.condiciones_cliente 
            //     WHEN d.condiciones_cliente IS NOT NULL THEN d.condiciones_cliente
            //     ELSE (SELECT condiciones_cliente FROM vnts_contratos_clientes WHERE estado = '1' and contrato_generico = '1' ) END as condiciones_cliente`),
            // knex.raw(`CASE WHEN c.contrato_cliente_id IS NOT NULL THEN c.contrato_cliente_id 
            //     WHEN d.contrato_cliente_id IS NOT NULL THEN d.contrato_cliente_id
            //     ELSE (SELECT contrato_cliente_id FROM vnts_contratos_clientes WHERE estado = '1' and contrato_generico = '1')  END as contrato`),
            // knex.raw(`CASE WHEN c.contrato_cliente_id IS NOT NULL THEN 'Contrato: <b>TERCERO - CLIENTE</b>' 
            //     WHEN d.contrato_cliente_id IS NOT NULLTHEN 'Contrato: UNIDAD DE NEGOCIO: <b>'||b.descripcion||'</b>' 
            //     ELSE 'Contrato: <b>GENERICO</b>' END as tipo_contrato`),
            // knex.raw(`CASE WHEN c.vendedor_id IS NOT NULL THEN c.tipo_id_vendedor||'@'||c.vendedor_id 
            //     WHEN d.vendedor_id IS NOT NULL THEN d.tipo_id_vendedor||'@'||d.vendedor_id END as vendedor_id`),
            knex.raw(`CASE WHEN c.condiciones_cliente IS NOT NULL THEN c.condiciones_cliente 
                ELSE (SELECT condiciones_cliente FROM vnts_contratos_clientes WHERE estado = '1' and contrato_generico = '1' ) END as condiciones_cliente`),
            "c.facturar_iva"
        ];

        var query = knex.select(columnQuery)
            .from("terceros_clientes as a")
            .leftJoin("unidades_negocio as b", function () {
                this.on("a.codigo_unidad_negocio", "b.codigo_unidad_negocio");
            }).leftJoin("vnts_contratos_clientes as c", function () {
                this.on("a.tipo_id_tercero", "c.tipo_id_tercero")
                    .on("a.tercero_id", "c.tercero_id")
                    .on(knex.raw(`c.empresa_id = '${obj.empresaId}'`))// + obj.empresaId
                    .on(knex.raw("c.estado = '1'"));
            })
            // .leftJoin("vnts_contratos_clientes as d", function () {
            //     this.on("a.codigo_unidad_negocio", "d.codigo_unidad_negocio")
            //         .on(knex.raw(`d.empresa_id = '${obj.empresaId}'`))//+ obj.empresaId
            //         .on(knex.raw("d.estado = '1'"));
            // })
            .join("terceros as e", function () {
                this.on("a.tipo_id_tercero", "e.tipo_id_tercero")
                    .on(knex.raw(`a.empresa_id = '${obj.empresaId}'`))//
                    .on("a.tercero_id", "e.tercero_id");
            }).where(function () {
                if(obj.terceros){
                    this.andWhere(knex.raw(`(a.tipo_id_tercero, a.tercero_id) in (` + (obj.terceros.map(item => `('${item.tipoIdTercero}', '${item.terceroId}')`).join(',')) + `)`));
                } else {
                    this.andWhere("a.tipo_id_tercero", obj.tipoIdTercero)
                        .andWhere("a.tercero_id", obj.terceroId);
                } 
            });
        console.log('consultarTerceroContrato :::::::::::::::::::::::', query.toString());
        
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al consultar tercero contrato', obj.terceros ? null : true);
    }


    async consultarDireccionIp(ip: string){
        let query = knex.select('*')
            .from('pc_crea_facturacion')
            .where("ip", ip);
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'La direccion ip no se encuentra regustrada.', true);
    }

    async insertarHeaderfacturaIndividual(obj, transaccion = null){
        let query = knex('inv_facturas_despacho').returning('factura_fiscal').insert({
            empresa_id: obj.empresa,
            tipo_id_tercero: obj.tipoIdTercero,
            tercero_id: obj.terceroId,
            factura_fiscal: obj.numeracion,
            prefijo: obj.prefijo,
            documento_id: obj.documentoId,
            usuario_id: obj.usuarioId,
            tipo_id_vendedor: obj.pedido.tipo_id_vendedor,
            vendedor_id: obj.pedido.vendedor_id,
            pedido_cliente_id: obj.pedido.pedido_cliente_id,
            observaciones: obj.terceroContrato.condiciones_cliente,
            porcentaje_rtf: obj.porcentajeRtf,
            porcentaje_ica: obj.porcentajeIca,
            porcentaje_reteiva: obj.porcentajeReteiva,
            porcentaje_cree: obj.porcentajeCree,
            tipo_pago_id: obj.tipoPago,
            facturacion_cosmitet: obj.facturacionCosmitet
        });
        console.log('insertarHeaderfacturaIndividual :::::::::::', query.toString());
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Se ha presentado un error al insertar la factura.', null, null, transaccion);
    }

    async insertarHeaderfacturaAgrupada(obj, transaccion = null){
        console.log('insertarHeaderfacturaAgrupada ::::::::::', {
            empresa_id: obj.empresaId,
            tipo_id_tercero: obj.tipoIdTercero,
            tercero_id: obj.terceroId,
            // factura_fiscal: knex.raw(`(SELECT (numeracion) FROM documentos WHERE empresa_id = '${empresa_id}' AND prefijo = '${prefijo}' LIMIT 1)`),
            factura_fiscal: obj.numeracion,
            prefijo: obj.prefijo,
            documento_id: obj.documentoId,
            usuario_id: obj.usuarioId,
            observaciones: obj.terceroContrato.condiciones_cliente,
            porcentaje_rtf: obj.porcentajeRtf,
            porcentaje_ica: obj.porcentajeIca,
            porcentaje_reteiva: obj.porcentajeReteiva,
            porcentaje_cree: obj.porcentajeCree,
            tipo_pago_id: obj.tipoPago,
            facturacion_cosmitet: obj.facturacionCosmitet
        });

        let query = knex('inv_facturas_agrupadas_despacho').returning('factura_fiscal').insert({
            empresa_id: obj.empresaId,
            tipo_id_tercero: obj.tipoIdTercero,
            tercero_id: obj.terceroId,
            // factura_fiscal: knex.raw(`(SELECT (numeracion) FROM documentos WHERE empresa_id = '${empresa_id}' AND prefijo = '${prefijo}' LIMIT 1)`),
            factura_fiscal: obj.numeracion,
            prefijo: obj.prefijo,
            documento_id: obj.documentoId,
            usuario_id: obj.usuarioId,
            observaciones: obj.terceroContrato.condiciones_cliente,
            porcentaje_rtf: obj.porcentajeRtf,
            porcentaje_ica: obj.porcentajeIca,
            porcentaje_reteiva: obj.porcentajeReteiva,
            porcentaje_cree: obj.porcentajeCree,
            tipo_pago_id: obj.tipoPago,
            facturacion_cosmitet: obj.facturacionCosmitet
        });
        console.log('insertarHeaderfacturaAgrupada :::::::::::', query.toString());
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Se ha presentado un error al insertar la factura.', null, null, transaccion);
    }


    async insertarPcFactura(obj, transaccion = null){
        var query = knex('pc_factura_clientes').insert({
            ip: obj.clientIp,
            prefijo: obj.prefijo,
            factura_fiscal: obj.facturaFiscal,
            sw_tipo_factura: obj.swTipoFactura,
            fecha_registro: knex.raw('now()'),
            empresa_id: obj.empresaId || obj.empresa
        });
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Se ha presentado un error al insertar pc factura.', null, null, transaccion);
    }

    async actualizarDespacho(obj, transaccion = null){
        console.log('obj ::::::::::', obj);
        let query = knex('inv_bodegas_movimiento_despachos_clientes')
            .where(obj.docts?.length ? knex.raw(`(empresa_id, prefijo, numero) in (${obj.docts.map(el => `('${el.empresa_id}', '${el.prefijo}', ${el.numero})`).join(',')})`) : {
                empresa_id: obj.empresaId || obj.empresaId,
                prefijo: obj.prefijo,
                numero: obj.numero
            }).update({ factura_gener: '1' });
        console.log('actualizarDespacho :::::::::::', query.toString());
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        result = await this.Glb.checkQueryAll(result, 'Se ha presentado un error al actualizar despacho.', null, null, transaccion);
        if(obj.docts?.length && result != obj.docts.length) throw {msg: `Error al actualizar despachos`};
        return result;
    }


    async __insertarFacturaIndividualDetalle(docts, transaccion = null){
        var query = knex('inv_facturas_despacho_d').insert(docts.map(producto => {
            return {
                item_id: knex.raw('DEFAULT'),
                prefijo: producto.prefijo,
                factura_fiscal: producto.numeracion,
                observacion: '',
                codigo_producto: producto.codigo_producto,
                cantidad: parseInt(producto.cantidad),
                fecha_vencimiento: producto.fecha_vencimiento,
                lote: producto.lote,
                //        valor_unitario: parseInt(obj.valor_unitario), //se comenta porque las facturas estaban quedando sin sus decimales
                valor_unitario: producto.valor_unitario,
                empresa_id: producto.empresa_id,
                cantidad_devuelta: 0,
                porc_iva: producto.porcentaje_gravamen
            };
        }));
        console.log('__insertarFacturaIndividualDetalle :::::::::::', query.toString());
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        result = await this.Glb.checkQueryAll(result, 'Se ha presentado un error al insertar el detalle de la factura.', null, null, transaccion);
        if(docts.length && result != docts.length) throw {msg: `Error al ingresar el detalle`};
        return result;
    }


    async insertarFacturaAgrupadaDetalle(docts, tabla, transaccion = null){
        var query = knex(tabla).insert(docts.map(producto => {
            return {
                item_id: knex.raw('DEFAULT'),
                prefijo: producto.prefijo,
                factura_fiscal: producto.numeracion,
                observacion: '',
                codigo_producto: producto.codigo_producto,
                cantidad: parseInt(producto.cantidad),
                fecha_vencimiento: producto.fecha_vencimiento,
                lote: producto.lote,
                //        valor_unitario: parseInt(obj.valor_unitario), //se comenta porque las facturas estaban quedando sin sus decimales
                valor_unitario: producto.valor_unitario,
                empresa_id: producto.empresa_id,
                cantidad_devuelta: 0,
                porc_iva: producto.porcentaje_gravamen,
                prefijo_documento: producto.prefijoDocumento,
                numeracion_documento: producto.numeroDocumento,
                pedido_cliente_id: producto.numeroPedido,
                tipo_id_vendedor: producto.tipoIdVendedor,
                vendedor_id: producto.vendedorId,
            };
        }));
        console.log('__insertarFacturaIndividualDetalle :::::::::::', query.toString());
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        result = await this.Glb.checkQueryAll(result, 'Se ha presentado un error al insertar el detalle de la factura.', null, null, transaccion);
        if(docts.length && result != docts.length) throw {msg: `Error al ingresar el detalle`};
        return result;
    }


    async __ValidarValorFactura(obj, transaccion = null){
        const sql = `
            select  ifd.empresa_id, ifd.prefijo , ifd.factura_fiscal, valor_total, valor ,
            ${obj.facturaEspecial ? `0` : `(select count(*) from inv_bodegas_movimiento_despachos_clientes b where (empresa_id, prefijo, numero) in (${obj.docts.map(el => `('${el.empresa_id}','${el.prefijo}',${el.numero})`).join(', ')}) and b.factura_gener = '0')`} as incorrectos
            from ${obj.agrupada ? 'inv_facturas_agrupadas_despacho' : 'inv_facturas_despacho'} ifd
            inner join
            (select   ifdd.empresa_id, ifdd.prefijo, ifdd.factura_fiscal  , sum(ifadd.valor_unitario * ((ifadd.porc_iva/100)+1) * ifadd.cantidad) as valor
            from ${obj.agrupada ? 'inv_facturas_agrupadas_despacho' : 'inv_facturas_despacho'} ifdd
            inner join ${obj.agrupada ? 'inv_facturas_agrupadas_despacho_d' : 'inv_facturas_despacho_d'} ifadd
            on ifdd.empresa_id = ifadd.empresa_id and ifdd.prefijo = ifadd.prefijo and ifdd.factura_fiscal = ifadd.factura_fiscal
            where ifdd.empresa_id = '${obj.empresaId}' and ifdd.prefijo = '${obj.prefijo}' and ifdd.factura_fiscal = ${obj.facturaFiscal}
            group by 1,2,3) ifad  on ifd.empresa_id = ifad.empresa_id and ifd.prefijo = ifad.prefijo and ifd.factura_fiscal = ifad.factura_fiscal
            where ifd.empresa_id = '${obj.empresaId}' and ifd.prefijo = '${obj.prefijo}' and ifd.factura_fiscal = ${obj.facturaFiscal}
        `;

        const query = knex.raw(sql);
        console.log('__ValidarValorFactura ::::::::::::',sql );
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al validar el valor de la factura.', true, null, transaccion);
    }


    //Originalmente: __ValidarErrorAgrupada
    async __ValidarEstadoDesapachos(obj, transaccion = null){
        console.log('__ValidarEstadoDesapachos ::::::::::::::::::', transaccion);
        
        //select string_agg(prefijo  || '-' || numero || ' Pedido:' || pedido_cliente_id,', ') as invalidas from
        //NUEVO: En caso de que se hagan facturas consumo sacar de la consuulta inv_facturas_despacho
        const sql = `
            select prefijo,numero,pedido_cliente_id from inv_bodegas_movimiento_despachos_clientes
            where factura_gener  = '0'  and pedido_cliente_id in (
            select distinct  pedido_cliente_id  from inv_facturas_despacho ifdd where pedido_cliente_id > 0
            union all
            select distinct ifadd.pedido_cliente_id
            from inv_facturas_agrupadas_despacho  ifdd
            inner join inv_facturas_agrupadas_despacho_d ifadd
            on ifdd.empresa_id = ifadd.empresa_id and ifdd.prefijo = ifadd.prefijo and ifdd.factura_fiscal = ifadd.factura_fiscal
            --where (ifdd.prefijo, ifdd.factura_fiscal) not in (('FCD', 24664))
        );
            `;
        const query = knex.raw(sql);
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.query({result,transaccion});
    }


    async __obtenerCantidadProductosFactura(empresaId: string, prefijo: string, facturaFiscal: string|number, agrupada: boolean, transaccion = null){
        const sql = `select CAST(COUNT(*) AS INTEGER) as productos from ${agrupada ? 'inv_facturas_agrupadas_despacho_d': 'inv_facturas_despacho_d'} a
            where a.empresa_id = :1 and prefijo = :2 and factura_fiscal  = :3;`;
        const query = knex.raw(sql, {1:empresaId, 2:prefijo, 3: facturaFiscal});
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al validar el detalle de la factura.', 'productos', null, transaccion);
    }

    /**
        * Descripcion: [CONTINGENCIA] Busca si hay alguno salto de conseutivo
        * @return {any[]}}
    */
    async __ValidarSaltoConsetivo(prefijo: string, transaccion = null){
        const sql = `SELECT t1.factura_fiscal AS actual, t2.factura_fiscal AS siguiente
                    FROM (select factura_fiscal  from inv_facturas_despacho ifd where prefijo  = :1 and fecha_registro >= '2023-05-01' and factura_fiscal > 0
                    union all
                    select factura_fiscal  from inv_facturas_agrupadas_despacho ifd where prefijo  = :1 and fecha_registro >= '2023-05-01' and factura_fiscal > 0
                    union all
                    select factura_fiscal  from fac_facturas ifd where prefijo  = :1 and fecha_registro >= '2023-05-01' and factura_fiscal > 0
                    order  by 1) t1
                    LEFT JOIN (select factura_fiscal  from inv_facturas_despacho ifd where prefijo  = :1 and fecha_registro >= '2023-05-01' and factura_fiscal > 0
                    union all
                    select factura_fiscal  from inv_facturas_agrupadas_despacho ifd where prefijo  = :1 and fecha_registro >= '2023-05-01' and factura_fiscal > 0
                    union all
                    select factura_fiscal  from fac_facturas ifd where prefijo  = :1 and fecha_registro >= '2023-05-01' and factura_fiscal > 0
                    order  by 1) t2 ON t1.factura_fiscal + 1 = t2.factura_fiscal
                    WHERE t2.factura_fiscal IS NULL
                    ORDER BY t1.factura_fiscal;`;
        const query = knex.raw(sql, {1:prefijo});
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al validar consecutivos factura.', null, null, transaccion);
    }



    async actualizarEstadoFacturaPedido(obj, transaccion = null){
        const query = knex("ventas_ordenes_pedidos")
            .where(obj.pedidos ? knex.raw(`pedido_cliente_id in (${obj.pedidos.join(', ')})`) : {pedido_cliente_id: obj.pedido})
            .update({ estado_factura_fiscal: obj.estado });
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        result = await this.Glb.checkQueryAll(result, 'Error al actualizar el estado factura pedido.', null, null, transaccion);
        if(obj.pedidos){
            if(result != obj.pedidos.length) throw {msg: 'error al actualizar el estado factura pedido.'}
        }
        return result;
    }



    async actualizarNumeroFacturaT(obj:any  , transaccion = null){
        const sql = `
            UPDATE ${obj.agrupada === true ? 'inv_facturas_agrupadas_despacho' : 'inv_facturas_despacho'}
            SET factura_fiscal =
            (SELECT numeracion FROM documentos
                WHERE empresa_id = '${obj.empresaId}' AND prefijo = '${obj.prefijo}' LIMIT 1)
            WHERE factura_fiscal = ${obj.numeracion} RETURNING factura_fiscal;
        `;
        const query = knex.raw(sql);
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el numero de la factura', 'factura_fiscal', null, transaccion);
    }


    async actualizarNumeracionT(obj:any  , transaccion = null){
        const sql = `
            UPDATE documentos SET numeracion =
                ((SELECT numeracion FROM documentos WHERE empresa_id = '${obj.empresaId}' AND prefijo = '${obj.prefijo}' LIMIT 1) + 1)
            WHERE empresa_id = '${obj.empresaId}' AND prefijo = '${obj.prefijo}' RETURNING numeracion;`;
        const query = knex.raw(sql);
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        console.log('actualizarNumeracionT ::::::::::', result);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el numero de la factura', 'numeracion', null, transaccion);
    }

    async insertarFacturaEnProceso(obj:any  , transaccion = null){
        var query = knex("proceso_facturacion").returning(['id']).insert({
            id: knex.raw('DEFAULT'),
            usuario_id: obj.usuarioId,
            fecha_inicial: obj.fechaInicial,
            fecha_final: obj.fechaFinal,
            estado: '1',
            empresa_id: obj.empresaId,
            tipo_id_cliente: obj.tipoIdTercero,
            cliente_id: obj.terceroId,
            tipo_pago_id: obj.tipoPago,
            ip: obj.clientIp,
            fecha_creacion: 'now()'
        });
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar factura en proceso', 'id', null, transaccion);
    }

    async insertarFacturaEnProcesoDetalle(idProceso:number | string ,detalle:any  ,transaccion = null){
        var query = knex("proceso_facturacion_detalle").insert(detalle.map(pedido => {
            return {
                id: knex.raw('DEFAULT'),
                id_proceso: idProceso,
                pedido: pedido.pedido_cliente_id,
                tercero_id: pedido.vendedor_id,
                tipo_id_tercero: pedido.tipo_id_vendedor
            };
        }));
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        result = await this.Glb.checkQueryAll(result, 'Error al insertar los pedidos en la factura en proceso', null, null, transaccion);
        if(result != detalle.length) throw {msg: 'Error con los pedidos en la factura en proceso'}
        return result;
    }

    async actualizarEstadoProcesoPedido(numeroPedido:any ,transaccion = null){
        let query = knex("ventas_ordenes_pedidos")
        .where(knex.raw(`pedido_cliente_id ${Array.isArray(numeroPedido) ? `in (${numeroPedido.join(',')})` :`= ${numeroPedido}`}`)).update({ estado_proceso: '1' });
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        result = await this.Glb.checkQueryAll(result, 'Error al actualizar el estado proc del pedido', null, null, transaccion);
        if(Array.isArray(numeroPedido) && result != numeroPedido.length) throw {msg: 'Error con el estado proc del pedido'}
        return result;
    }

    async insertarProductosConsumo(obj:any, productos:any ,transaccion = null){
        let query = knex("productos_consumo")
        .insert(productos.map(producto => { 
            let insert:any = {
                empresa_id: obj.empresaId,
                centro_utilidad: obj.centroUtilidadId,
                bodega: obj.bodega_id,
                observacion: producto.observacion ? producto.observacion : obj.observacion,
                nombre_producto_consumo: obj.nombreCorte,
                codigo_producto: producto.codigo,
                lote: producto.lote,
                fecha_vencimiento: producto.fecha_vencimiento,
                cantidad: producto.cantidad,
                valor_unitario: producto.valor_unitario,
                porcentaje_gravamen: producto.iva,
                grupo_id: producto.grupoId ? producto.grupoId : obj.grupoId,
                tipo_id_tercero: obj.tipoIdTercero,
                tercero_id: obj.terceroId
            }
            if(obj.grupal)
                insert.grupal_id = obj.grupalId;
            return insert;
        }));
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        result = await this.Glb.checkQueryAll(result, 'Error al registrar productos consumo', null, null, transaccion);
        if(result != productos.length) throw {msg: 'Error con el registro de los productos consumo'}
        return result;
    }

    async procesosFacturacion(obj: any, transaccion = null){
        let query;
        if ((obj.filtro !== '1') || (obj.factura_fiscal !== undefined && obj.prefijo !== undefined)) {
            var columnas = [
                knex.raw("a.*"),
                knex.raw(`
                        case
                            when a.estado='1' then 'Procesando'
                            when a.estado='2' then 'Error'
                            when a.estado='3' then 'Terminado'
                            when a.estado='4' then 'Facturando'
                        end as descripcion_estado_facturacion`),
                knex.raw("(SELECT e.razon_social FROM empresas as e WHERE e.empresa_id = a.empresa_id) as nombre_empresa"),
                knex.raw("(SELECT s.nombre FROM system_usuarios as s WHERE s.usuario_id = a.usuario_id) as nombre_usuario"),
                knex.raw("TO_CHAR(a.fecha_creacion,'yyyy-mm-dd hh:mm:ss') AS fecha_registro"),
                knex.raw("TO_CHAR(a.fecha_inicial,'yyyy-mm-dd hh:mm:ss') AS fecha_inicio"),
                knex.raw("TO_CHAR(a.fecha_final,'yyyy-mm-dd hh:mm:ss') AS fecha_fin"),
                knex.raw("(select count(*) from proceso_facturacion_detalle where id_proceso = a.id) AS productos")
            ];
            query = knex.select(columnas).from('proceso_facturacion as a');
            if (obj.filtro === '0') {
                query.andWhere("estado", '1');
            }
            if (obj.empresaId)
                query.andWhere('empresa_id', obj.empresaId);
            if(obj.facturaFiscal && obj.prefijo) {
                query.andWhere("factura_fiscal", obj.facturaFiscal)
                    .andWhere("prefijo", obj.prefijo);
            }
            if (obj.filtro === '2')
                query.andWhere(knex.raw("(TO_CHAR(a.fecha_creacion,'yyyy-mm-dd')::date >= TO_CHAR(now(),'yyyy-mm-dd' )::date - interval '1 days') or a.fecha_creacion is null"));
            if (obj.idProceso)
                query.andWhere('id', obj.idProceso);
            if(obj.terminoBusqueda)
                query.andWhere('id', obj.terminoBusqueda);
            if(obj.fechaInicial)
                query.where(knex.raw(`fecha_creacion >= '${obj.fechaInicial}'`));
            if(obj.fechaFinal)
                query.where(knex.raw(`fecha_creacion <= '${obj.fechaFinal} 23:59:59'`));
            query.orderBy('fecha_creacion', 'DESC');
            if(obj.pagina)
                query.limit(Stns.limit).offset((obj.pagina - 1) * Stns.limit);
            // if (obj.filtro !== '2') { query.limit(1); }
            // console.log('query :::::::::::::::::::::::', query.toString());

        }

        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, obj.idProceso ? 'Error al obtener el proceso facturacón.' : null, obj.idProceso ? true : false, null, transaccion);
    }

    async listarFacturasConsumoBarranquillaTemporales(filtro: any, transaccion = null){
        let columnas = [
            "grupo_id",
            "nombre_producto_consumo",
            "observacion",
            knex.raw("to_char(fecha_registro,'DD/MM/YYYY') as fecha_registro"),
            "sw_facturacion",
            knex.raw("to_char(fecha_registro,'YYYY-MM-DD') as ff"),
            "empresa_id",
            knex.raw("case when sw_facturacion ='1' then 'FACTURADO' \
            when sw_facturacion='0' then 'SIN FACTURAR'\
            end as descripcion_estado_facturacion"),
            "prefijo",
            "factura_fiscal",
            "tipo_id_tercero",
            "tercero_id",
            "grupal_id",
        ];
        let queryPpal = knex.distinct(columnas)
            .from('productos_consumo')
            .where(function () {
                if (filtro.tipo === 'id' && filtro.terminoBusqueda)
                    this.andWhere(knex.raw(`grupo_id::text ${Cnts.db.LIKE} '%${filtro.terminoBusqueda}%'`));
                if (filtro.grupalId)
                    this.andWhere("grupal_id", filtro.grupalId);
                if (filtro.facturados){
                    this.andWhere(knex.raw(`factura_fiscal is not null`));
                    this.andWhere(knex.raw(`prefijo is not null`));
                }
            }).andWhere("empresa_id", filtro.empresaId)
                .orderBy('grupo_id', 'desc');
        if(filtro.pagina) queryPpal.limit(Stns.limit).offset((filtro.pagina - 1) * Stns.limit);
        let query = knex
            .select([
                'a.*',
                "dian.*",
                "fi.mensaje",
                knex.raw(`(case when fi.estado_fi='0' then true else false end ) as estado_fi`),
            ]).from(queryPpal.as('a'))
            .crossJoin(knex.raw(`
                LATERAL (
                    SELECT count(*) as estado_dian
                    FROM facturas_dian x
                    WHERE  "a".prefijo IS NOT NULL
                        AND x.factura_fiscal = "a".factura_fiscal 
                        AND x.prefijo = "a".prefijo 
                        AND x.sw_factura_dian = '1'
                ) as dian
            `)).leftJoin(knex.raw(`
                LATERAL (
                    SELECT estado as estado_fi, mensaje
                    FROM logs_facturacion_clientes_ws_fi x
                    WHERE "a".prefijo IS NOT NULL
                    AND x.prefijo = "a".prefijo 
                    AND x.factura_fiscal = "a".factura_fiscal
                    ORDER BY estado, fecha_registro
                    LIMIT 1
                ) as fi ON TRUE
            `));

        if(filtro.noSincronizadoDian)
            query.where('dian.estado_dian', 0);

        console.log('query listarFacturasConsumoBarranquillaTemporales ::::::::::::::::::::::::', this.Glb.sql(query))
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.query({result, transaccion});
    }

    /**
        * Descripcion: [CONTINGENCIA] Busca si hay alguno salto de conseutivo
        * @return {any[]}}
    */
     async procesosDetalleFacturacion(idProceso: string, transaccion = null){
        let query = knex.select(['*', knex.raw('pedido as pedido_cliente_id')])
        .from('proceso_facturacion_detalle')
        .where(function () {
            this.andWhere("id_proceso",idProceso);
        });
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al validar consecutivos factura.', null, null, transaccion);
    }


    /**
        * Descripcion: Obtiene del ultimo consecutivo del serial especificado
        * @return {any[]}}
    */
    async consultarUltimoGrupo(transaccion = null){
        var query = knex.select(knex.raw("NEXTVAL ('grupo_producto_consumo')"));
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al consultar ultimo grupo', 'nextval', null, transaccion);
    }


    /**
        * Descripcion: Obtiene del ultimo consecutivo del serial especificado
        * @return {any[]}}
    */
    async consultarConsecutivosGrupo(obj){
        var query = knex.select(knex.raw(`NEXTVAL('grupo_producto_consumo') AS id FROM GENERATE_SERIES(1, ${obj.cantidad})`));
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al consultar ultimo grupo');
    }

    /**
        * Descripcion: [CONTINGENCIA] Busca si hay alguno salto de conseutivo
        * @return {any[]}}
    */
    async consultarProductosConsumo(facturaEspecial, transaccion = null){
        let query = knex.column("*")
            .from('productos_consumo as a')
            .where(function () {
                this.andWhere(knex.raw("a.grupo_id = " + facturaEspecial));
                this.andWhere(knex.raw("a.sw_facturacion = '0'"));
            });
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al consultar prodictos plano', null, null, transaccion);
    }


    async consultarGruposSinFactura(obj, transaccion = null){
        let query = knex.distinct("grupo_id")
            .from('productos_consumo as a')
            .where(function () {
                this.andWhere('grupo_id', 'in', obj.grupos)
                this.andWhere(knex.raw("a.sw_facturacion = '0'"));
            });
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'La lista de gtu´ps esta vacia o todos estan facturados', null, null, transaccion);
    }

    /**
        * Descripcion: [CONTINGENCIA] Busca si hay alguno salto de conseutivo
        * @return {any[]}}
    */
     async listarProductosConsumo(data){
        var columnas = [
            "grupo_id",
            "producto_consumo_id",
            "codigo_producto",
            knex.raw("fc_descripcion_producto(codigo_producto) as descripcion"),
            "lote",
            knex.raw("to_char(fecha_vencimiento,'DD/MM/YYYY') as fecha_vencimiento"),
            "cantidad",
            "sw_facturacion",
            "valor_unitario",
            "porcentaje_gravamen as iva",
            knex.raw("(((cantidad))*(valor_unitario+(valor_unitario*(porcentaje_gravamen/100)))) as total")
        ];
        var query = knex.select(columnas)
            .from('productos_consumo')
            .where("empresa_id", data.empresaId)
            .andWhere("grupo_id", data.grupoId);
        
        if(data.filtroBusqueda){
            if(data.tipoBusqueda == 0){
                query.andWhere(function() {
                    this.orWhere('codigo_producto', Cnts.db.LIKE, "%" + data.filtroBusqueda + "%")
                    .orWhere(knex.raw("fc_descripcion_producto(codigo_producto)"), Cnts.db.LIKE, "%" + data.filtroBusqueda + "%")
                    .orWhere('lote', Cnts.db.LIKE, "%" + data.filtroBusqueda + "%");
                })
            } else if(data.tipoBusqueda == 1)
                query.andWhere('codigo_producto', Cnts.db.LIKE, "%" + data.filtroBusqueda + "%");
            else if(data.tipoBusqueda == 2)
                query.andWhere(knex.raw("fc_descripcion_producto(codigo_producto)"), Cnts.db.LIKE, "%" + data.filtroBusqueda + "%");
            else if(data.tipoBusqueda == 3)
                query.andWhere('lote', Cnts.db.LIKE, "%" + data.filtroBusqueda + "%");
        }

        if(data.pagina) query.limit(Stns.limit).offset((data.pagina - 1) * Stns.limit);
        console.log('listarProductosConsumo :::::::::::::::', query.toString());
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result);
    }


    async actualizarEstadoProcesoFacturacion(obj:any  , transaccion = null){
        let parametros:any = { estado: obj.estado, fecha_creacion: 'now()' };
        if (obj.estado === '3') {
            parametros = {
                estado: obj.estado,
                fecha_creacion: 'now()',
                factura_fiscal: obj.facturaFiscal,
                prefijo: obj.prefijo
            };
        }
        if(obj.msg) parametros.error = obj.msg;
        const query = knex("proceso_facturacion")
            .where(function () {
                this.andWhere("id", obj.idProceso);
            }).update(parametros);
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizarEstadoProcesoFacturacion', null, null, transaccion);
    }




    async actualizarSaldo(obj:any  , transaccion = null){
        const sql = `UPDATE ${obj.agrupada === true ? 'inv_facturas_agrupadas_despacho' : 'inv_facturas_despacho'} SET saldo = valor_total WHERE empresa_id = '${obj.empresaId}' AND prefijo = '${obj.prefijo}' and factura_fiscal = ${obj.facturaFiscal};`;
        const query = knex.raw(sql);
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        console.log('actualizarSaldo ::::::::::', result);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el numero de la factura', 'numeracion', null, transaccion);
    }

    async consultarExisteFactura(empresaId: string, prefijo: string, facturaFiscal: number, transaccion = null){
        const query = knex.select(['empresa_id', 'prefijo', 'factura_fiscal'])
        .from('inv_facturas_agrupadas_despacho')
        .where("empresa_id", empresaId)
        .andWhere("prefijo", prefijo)
        .andWhere("factura_fiscal", facturaFiscal)
        .unionAll(function () {
            this.select(['empresa_id', 'prefijo', 'factura_fiscal'])
                .from('inv_facturas_despacho')
                .where("empresa_id", empresaId)
                .andWhere("prefijo", prefijo)
                .andWhere("factura_fiscal", facturaFiscal);
        }).unionAll(function () {
            this.select(['empresa_id', 'prefijo', 'factura_fiscal'])
                .from('fac_facturas')
                .where("empresa_id", empresaId)
                .andWhere("prefijo", prefijo)
                .andWhere("factura_fiscal", facturaFiscal);
        });
        console.log('consultarExisteFactura :::::::::::::::', query.toString());
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.query({result, transaccion});
    }




    async insertarLogFacturaDian(obj){
        const parametros = {
            empresa_id: obj.empresa_id, // obj.parametros.parametros.direccion_ip.replace("::ffff:", ""),
            prefijo: obj.prefijo,
            factura_fiscal: obj.factura_fiscal,
            sw_factura_dian: (obj.sincronizado) ? '1' : '0',
            fecha_registro: 'now()',
            json_envio: obj.json_envio,
            respuesta_ws: obj.respuesta_ws
        };
        var query = knex('facturas_dian').insert(parametros);
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.query({result, cero: 'Se ha presentado un error al insertar pc factura.'});
    }




    async listarFacturasGeneradas(filtro){

        //CAMPOS FINALES DE LA CONSULTA
        let campos = [
            "a.*",
            //SE COMENTA ESTE BLOQUE POR QUUE SE AGREGA AL LEFT
            // knex.raw(`(SELECT estado FROM logs_facturacion_clientes_ws_fi WHERE prefijo = a.prefijo and factura_fiscal = a.factura_fiscal ORDER BY estado, fecha_registro DESC limit 1) as estado`),
            // knex.raw("(select count(*) from  facturas_dian where factura_fiscal=a.factura_fiscal and prefijo=a.prefijo and sw_factura_dian ='1') as sincronizacion"),
            // knex.raw(`(SELECT case when estado='0' then 'Sincronizado' else 'NO sincronizado' end as descripcion_estado FROM logs_facturacion_clientes_ws_fi WHERE prefijo = a.prefijo and factura_fiscal = a.factura_fiscal ORDER BY estado, fecha_registro DESC limit 1) as descripcion_estado`),
            // knex.raw(`(SELECT mensaje FROM logs_facturacion_clientes_ws_fi WHERE prefijo = a.prefijo and factura_fiscal = a.factura_fiscal ORDER BY estado, fecha_registro DESC limit 1) as mensaje`),
            "dian.*",
            "fi.mensaje",
            knex.raw(`(case when fi.estado_fi='0' then true else false end ) as estado_fi`),
            knex.raw("TO_CHAR(a.fecha_registro,'yyyy-mm-dd hh:mm:ss') AS fecha_registro"),
            knex.raw("TO_CHAR(a.fecha_vencimiento_factura,'YYYY-MM-DD') AS fecha_vencimiento_factura"),
            knex.raw("TO_CHAR(a.fecha_registro,'YYYY') as anio_factura"),
            knex.raw("CASE WHEN ter_clie.sw_regimen_comun = '1' THEN '48' ELSE '49' END as regimen_comun"),
            "e.razon_social",
            "e.tipo_id_tercero as tipo_id_empresa",
            "e.id",
            knex.raw("e.direccion as direccion_empresa"),
            knex.raw("e.telefonos as telefono_empresa"),
            "e.digito_verificacion",
            "d.firmaUrl as FirmaCartera",
            "c.nombre_tercero",
            "c.email",
            "c.tipo_pais_id",
            "c.tipo_dpto_id",
            "c.tipo_mpio_id",
            "c.codigo_postal",
            "c.direccion",
            "c.telefono",
            "c.dv",
            "c.sw_persona_juridica",

        ];
        //NUEVO: filtro.infoAdicional se mete aqui por que es información que solo se requiere por el momento para IMPRIMIR o SINC DIAN
        if(filtro.infoAdicional){
            campos = campos.concat([
                "k.nombre",
                "i.descripcion",
                "i.texto1",
                "i.texto2",
                "i.texto3",
                "i.mensaje",
                "f.municipio",
                knex.raw("h.pais||'-'||g.departamento ||'-'||f.municipio as ubicacion"),
                "g.departamento",
                "l.numero_resolucion",
                knex.raw("TO_CHAR(l.fecha_inicio,'yyyy-mm-dd') as fecha_inicio"),
                knex.raw("TO_CHAR(l.fecha_fin,'yyyy-mm-dd') as fecha_fin"),
                "l.numeracion_desde",
                "l.numeracion_hasta",
                "l.clave_tecnica",
                "l.texto",
                //NUEVO: por el momento se comenta ya que no se usa
                // knex.raw("l.pais as pais_empresa"),
                // knex.raw("k.departamento as departamento_empresa"),
                // knex.raw("j.municipio as municipio_empresa"),
                "m.descripcion as tipo_pago",
                knex.raw(`CASE WHEN a.tipo_pago_id = 0  THEN 'CONTADO' ELSE 'CREDITO' END AS medio_pago`),
            ]);
        }


        const whereComun = (builder, filtro) => {
            builder.andWhere('a.empresa_id', filtro.empresaId);
            //LA UNICA FORMA OPTIMA DE HACER ESTA busqueda es dentro de la subconsulta, pero al tenerlo dentro añade un poco de complejidad por lo que se qquita la busqueda por nombre
            // if (filtro.nombreTercero) {
            //     builder.andWhere('c.nombre_tercero', Cnts.db.LIKE, "%" + filtro.nombreTercero + "%");
            // }
            if (filtro.terceroId) {
                builder.andWhere('a.tercero_id', Cnts.db.LIKE, "%" + filtro.terceroId + "%");
            }
            if (filtro.tipoIdTercero) {
                builder.andWhere('a.tipo_id_tercero', filtro.tipoIdTercero);
            }
            if(filtro.fechaInicial)
                builder.where(`a.fecha_registro >= '${filtro.fechaInicial}'`);
            if(filtro.fechaFinal)
                builder.where(`a.fecha_registro <= '${filtro.fechaFinal}'`);
            if (filtro.facturaFiscal)
                builder.andWhere('a.factura_fiscal', filtro.facturaFiscal);
            if (filtro.prefijoFactura)
                builder.andWhere('a.prefijo', filtro.prefijoFactura);      
            if (filtro.facturas)
                builder.andWhere(knex.raw(`(a.prefijo, a.factura_fiscal) in (${ filtro.facturas.map(el => `('${el.prefijo}', ${el.facturaFiscal})`).join(',') })`));
        };


        const colSubQuery = (tipoFact=this.FACTDESP) => {
            return [
                "a.empresa_id",
                "a.prefijo",
                "a.factura_fiscal",
                "a.tipo_pago_id",
                tipoFact == this.FACTSERV ? knex.raw("NULL as firmaUrl") : "a.firmaUrl",
                tipoFact == this.FACTSERV ? knex.raw("NULL as fechaFirma") : "a.fechaFirma",
                "a.tipo_id_tercero",
                "a.tercero_id",
                "a.usuario_id",
                "a.documento_id",
                "a.fecha_registro",
                tipoFact == this.FACTSERV ? knex.raw("a.total_factura as valor_total") : "a.valor_total",
                "a.saldo",
                tipoFact == this.FACTSERV ? knex.raw("NULL as observaciones") : "a.observaciones",
                "a.fecha_vencimiento_factura",
                "a.porcentaje_rtf",
                "a.porcentaje_ica",
                "a.porcentaje_reteiva",
                tipoFact == this.FACTSERV ? knex.raw("false as inhabilitarFactura") : "a.inhabilitarFactura",
                knex.raw("case when TO_CHAR(a.fecha_registro, 'YYYY-MM') = TO_CHAR(CURRENT_TIMESTAMP, 'YYYY-MM') then 1 else 0 end as mes_actual"),
                tipoFact == this.FACTSERV ? knex.raw(`
                    jsonb_build_object(
                        'fecha_inicio', TO_CHAR(a.fecha_inicio, 'YYYY-MM-DD'),
                        'fecha_fin', TO_CHAR(a.fecha_fin, 'YYYY-MM-DD')
                    ) as info
                `) : knex.raw("NULL::jsonb as info"), 
            ]
        };
        //CAMPOS GENERALES ENTRE TABLAS DE FACTURAS
        

        


        //ESTRUCTURA COLUMNAS DE LA SUBCONSULTA
        // 1 - campos diferentes entre tablas
        // 2 - generales colSubQuery
        // 3 - filtro.infoAdicional == true
        // 4 - campos direntes entre tablas pero por funciones de agrupacióion , lo del agrup van en la var facturasAgrupadas, para que no los tome el group

        const colSubQueryGrop = [
            knex.raw("SUM((valor_unitario*cantidad)) as subtotal"),
            knex.raw("SUM(((valor_unitario*cantidad)*(porc_iva/100))) as iva_total")
        ]
        //-----------------------------------------
        //FACTURAS DESPACHO
        //-----------------------------------------
        const colSubQueryDesp = [
            knex.raw(`'${this.FACTDESP}' as tipo_fact`),
            "a.pedido_cliente_id",
            // "a.fecha_registro as fecha_registro_pedido"
        ].concat(colSubQuery(), 
            filtro.infoAdicional == true ? [
                knex.raw(`
                (pedi.observacion || '' || (
                    case when (pedi.observacion is null or pedi.observacion='')
                    then (select observacion from productos_consumo where factura_fiscal = a.factura_fiscal and empresa_id=a.empresa_id and prefijo=a.prefijo limit 1)
                    else '' end)
                ) as observacion`),
            ] : []
            //CAMPOS QUE NO COINCIDEN ENTE LOS DOS POR FUNCIONES DE AgREGACIOB
            ,[
                "a.tipo_id_vendedor",
                "a.vendedor_id",
            ]
        );
        const facturasDesp = knex.column(colSubQueryDesp.concat(colSubQueryGrop))
            .select()
            .from("inv_facturas_despacho as a")
            .join('inv_facturas_despacho_d as b', function () {
                this.on("b.empresa_id", "a.empresa_id")
                    .on("b.prefijo", "a.prefijo")
                    .on("b.factura_fiscal", "a.factura_fiscal");
            })
            // .join('terceros as c', function () {
            //     this.on("a.tipo_id_tercero", "c.tipo_id_tercero")
            //         .on("a.tercero_id", "c.tercero_id");
            // })
            .modify(qb => whereComun(qb, filtro))
            .groupBy(this.Glb.generarArrayNumerico(colSubQueryDesp.length));
        if(filtro.infoAdicional == true){
            facturasDesp.join('ventas_ordenes_pedidos as pedi', function () {
                this.on("pedi.empresa_id", "a.empresa_id")
                    .on("pedi.pedido_cliente_id", "a.pedido_cliente_id");
            })
        }
        if(filtro.pedidoClienteId)
            facturasDesp.andWhere('a.pedido_cliente_id', filtro.pedidoClienteId);


        //-----------------------------------------
        //FACTURAS AGRUPADAS
        //-----------------------------------------
        const colSubQueryAgrup = [
            knex.raw(`'${this.FACTAGRU}' as tipo_fact`),
            knex.raw("0 as pedido_cliente_id"),
            // knex.raw("'0001-01-01' as fecha_registro_pedido")
        ].concat(colSubQuery(), 
            filtro.infoAdicional == true ? [
                knex.raw("'' as observacion"),
            ] : []
        );
        const facturasAgrupadas = knex.column(colSubQueryAgrup.concat([
                knex.raw('(ARRAY_AGG(b.tipo_id_vendedor ORDER BY b.pedido_cliente_id ASC))[1] as tipo_id_vendedor'),
                knex.raw('(ARRAY_AGG(b.vendedor_id ORDER BY b.pedido_cliente_id ASC))[1] as vendedor_id')
            ],colSubQueryGrop)).select()
            .from("inv_facturas_agrupadas_despacho as a")
            .join('inv_facturas_agrupadas_despacho_d as b', function () {
                this.on("b.empresa_id", "a.empresa_id")
                    .on("b.prefijo", "a.prefijo")
                    .on("b.factura_fiscal", "a.factura_fiscal");
            })
            // .join('terceros as c', function () {
            //         this.on("a.tipo_id_tercero", "c.tipo_id_tercero")
            //             .on("a.tercero_id", "c.tercero_id");
            // })
            .modify(qb => whereComun(qb, filtro))
            .groupBy(this.Glb.generarArrayNumerico(colSubQueryAgrup.length));

        //Solo en caso de que el filtro sea por pedidos ya que el pedido en fact agrup esta en el detalle
        if(filtro.pedidoClienteId){
            facturasAgrupadas.where(function() {
                this.whereExists(function() {
                    this.select(1)
                        .from('inv_facturas_agrupadas_despacho_d as det')
                        .whereRaw('det.empresa_id = a.empresa_id')
                        .andWhereRaw('det.prefijo = a.prefijo')
                        .andWhereRaw('det.factura_fiscal = a.factura_fiscal')
                        .andWhere('det.pedido_cliente_id', filtro.pedidoClienteId);
                });
                
            });
        }


        //-----------------------------------------
        //FACTURAS SERVICIO - OPCIONAL - SOLO PARA FACT DIAN
        //-----------------------------------------
        let facturasServicio;
        if(filtro.infoAdicional){
            const colSubQueryServicio = [
                knex.raw(`'${this.FACTSERV}' as tipo_fact`),
                knex.raw("0 as pedido_cliente_id"),
                // knex.raw("'0001-01-01' as fecha_registro_pedido")
            ].concat(colSubQuery(this.FACTSERV), 
                filtro.infoAdicional == true ? [
                    knex.raw("'' as observacion"),
                ] : []
            );
            facturasServicio = knex.column(colSubQueryServicio.concat([
                knex.raw("'NIT' as tipo_id_vendedor"),
                knex.raw("'830080649' as vendedor_id"),
                knex.raw("SUM(((b.precio - b.valor_gravamen)*cantidad)) as subtotal"),
                knex.raw("SUM((b.valor_gravamen*cantidad)) as iva_total")
        
            ])).select()
            .from("fac_facturas as a")
            .join('fac_facturas_conceptos as b', function () {
                this.on("b.empresa_id", "a.empresa_id")
                    .on("b.prefijo", "a.prefijo")
                    .on("b.factura_fiscal", "a.factura_fiscal");
            })
            // .join('terceros as c', function () {
            //         this.on("a.tipo_id_tercero", "c.tipo_id_tercero")
            //             .on("a.tercero_id", "c.tercero_id");
            // })
            .modify(qb => whereComun(qb, filtro))
            .groupBy(this.Glb.generarArrayNumerico(colSubQueryServicio.length));
        }


        let consultas = [facturasDesp, facturasAgrupadas];
        if(filtro.infoAdicional)
            consultas.push(facturasServicio);
        

        //no se agrego esm_facturacion

        const subQueryPaginada = knex
        .select('*')
        .from(knex.raw(`(${consultas.map(() => '(?)').join(' UNION ALL ')}) as union_base`, consultas))
        .orderBy('fecha_registro', 'desc'); // Importante ordenar antes de limitar
        if (filtro.pagina) {
            subQueryPaginada.limit(Stns.limit).offset((filtro.pagina - 1) * Stns.limit);
        }

        const query = knex
        .select(campos)
        .from(subQueryPaginada.as('a'))
        .join('terceros_clientes as ter_clie', function () {
            this.on("a.tipo_id_tercero", "ter_clie.tipo_id_tercero")
                .on("a.tercero_id", "ter_clie.tercero_id")
                .on("a.empresa_id", "ter_clie.empresa_id");
        }).join('terceros as c', function () {
            this.on("a.tipo_id_tercero", "c.tipo_id_tercero")
                .on("a.tercero_id", "c.tercero_id");
        }).join('system_usuarios as d', function () {
            this.on("a.usuario_id", "d.usuario_id");
        }).join('empresas as e', function () {
            this.on("a.empresa_id", "e.empresa_id");
        })//ESTA PARTE SE PUEDE HACER POR LEFT NORMAL PERO SE HACER POR LATERAL PARA METERLE LIMIT
        .crossJoin(knex.raw(`
            LATERAL (
                SELECT count(*) as estado_dian
                FROM facturas_dian x
                WHERE x.factura_fiscal = "a".factura_fiscal 
                    AND x.prefijo = "a".prefijo 
                    AND x.sw_factura_dian = '1'
            ) as dian
        `)).leftJoin(knex.raw(`
            LATERAL (
                SELECT estado as estado_fi, mensaje
                FROM logs_facturacion_clientes_ws_fi x
                WHERE x.prefijo = "a".prefijo 
                AND x.factura_fiscal = "a".factura_fiscal
                ORDER BY estado, fecha_registro
                LIMIT 1
            ) as fi ON TRUE
        `));

        
        if(filtro.infoAdicional == true){
            query.join('documentos as i', function () {
                this.on("a.empresa_id", "i.empresa_id")
                    .on("a.documento_id", "i.documento_id");
            }).join('tipo_mpios as f', function () {
                this.on("c.tipo_pais_id", "f.tipo_pais_id")
                    .on("c.tipo_dpto_id", "f.tipo_dpto_id")
                    .on("c.tipo_mpio_id", "f.tipo_mpio_id");
            }).join('tipo_dptos as g', function () {
                this.on("f.tipo_pais_id", "g.tipo_pais_id")
                    .on("f.tipo_dpto_id", "g.tipo_dpto_id");
            }).join('tipo_pais as h', function () {
                this.on("g.tipo_pais_id", "h.tipo_pais_id");
            }).join('vnts_vendedores as k', function () {
                this.on("a.tipo_id_vendedor", "k.tipo_id_vendedor")
                    .on("a.vendedor_id", "k.vendedor_id");
            }).leftJoin('resolucion_parametros as l', function () {
                this.on("a.prefijo", "l.prefijo")
                    .on(knex.raw(`l.numeracion_desde <= a.factura_fiscal `))
                    .on(knex.raw(`l.numeracion_hasta >= a.factura_fiscal `))
                    .on(knex.raw(`l.estado = '1'`));
            }).leftJoin('tipo_pago as m', function () {
                this.on("a.tipo_pago_id", "m.tipo_pago_id")
            })
            //NUEVO: por el momento se comenta ya que no se usa y cuando se va a hacer sincrnozación DIAN usa litarEmpresas para traer esta info de la empresa
            // .join('tipo_mpios as j', function () {
            //     this.on("e.tipo_pais_id ", "j.tipo_pais_id")
            //         .on("e.tipo_dpto_id", "j.tipo_dpto_id")
            //         .on("e.tipo_mpio_id", "j.tipo_mpio_id");
            // }).join('tipo_dptos as k', function () {
            //     this.on("j.tipo_pais_id", "k.tipo_pais_id")
            //         .on("j.tipo_dpto_id", "k.tipo_dpto_id");
            // }).join('tipo_pais as l', function () {
            //     this.on("k.tipo_pais_id", "l.tipo_pais_id");
            // })
        }
        

        //  knex.column(colQuery)
        // .from(subQuery1_complete.union(subQuery1B_complete))
        // .orderBy("fecha_registro", "desc");

        
        
        // console.log('query :::::::::', query.toString());
        console.log('query :::::::::::::::::::::::::::::::::::::::::::::::::', query.toString());
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result, filtro.obtenerUna === true ? 'Error al encontrar la factura' : null, filtro.obtenerUna === true ? true : null);
    }

    //NUEVO
    // async listarFacturasGeneradasold(filtro){
    //     const colQuery = [
    //         knex.raw("a.*"),
    //         knex.raw(`(SELECT estado FROM logs_facturacion_clientes_ws_fi WHERE prefijo = a.prefijo and factura_fiscal = a.factura_fiscal ORDER BY estado, fecha_registro DESC limit 1) as estado`),
    //         knex.raw(`(SELECT case when estado='0' then 'Sincronizado' else 'NO sincronizado' end as descripcion_estado FROM logs_facturacion_clientes_ws_fi WHERE prefijo = a.prefijo and factura_fiscal = a.factura_fiscal ORDER BY estado, fecha_registro DESC limit 1) as descripcion_estado`),
    //         knex.raw(`(SELECT mensaje FROM logs_facturacion_clientes_ws_fi WHERE prefijo = a.prefijo and factura_fiscal = a.factura_fiscal ORDER BY estado, fecha_registro DESC limit 1) as mensaje`)
    //     ];

    //     let colSubQuery2 = this.__camposListaFacturasGeneradas(filtro).concat([
    //         knex.raw("'0' as factura_agrupada"),
    //         "a.tipo_id_vendedor",
    //         "a.vendedor_id",
    //         "a.pedido_cliente_id",
    //         "a.fecha_registro as fecha_registro_pedido",
    //         "a.tipo_pago_id",
    //         "a.firmaUrl",
    //         "a.fechaFirma",
    //         "d.firmaUrl as FirmaCartera",
    //         knex.raw("case when TO_CHAR(a.fecha_registro, 'YYYY-MM') = TO_CHAR(CURRENT_TIMESTAMP, 'YYYY-MM') then 1 else 0 end as mes_actual"),
    //         "a.inhabilitarFactura as inhabilitarFactura",

    //     ]);
    //     if(filtro.infoAdicional == true){
    //         colSubQuery2 = colSubQuery2.concat([
    //             "b.nombre",
    //             knex.raw(`
    //             (pedi.observacion || '' || (
    //                 case when (pedi.observacion is null or pedi.observacion='')
    //                 then (select observacion from productos_consumo where factura_fiscal = a.factura_fiscal and empresa_id=a.empresa_id and prefijo=a.prefijo limit 1)
    //                 else '' end)
    //             ) as observacion`)
    //         ])            
    //     }

    //     let colSubQuery2B = this.__camposListaFacturasGeneradas(filtro).concat([
    //         knex.raw("'1' as factura_agrupada"),
    //         knex.raw(`(SELECT bb.tipo_id_vendedor FROM inv_facturas_agrupadas_despacho_d bb WHERE bb.empresa_id = a.empresa_id and bb.prefijo = a.prefijo AND bb.factura_fiscal = a.factura_fiscal limit 1 ) as tipo_id_vendedor`),
    //         knex.raw(`(SELECT cc.vendedor_id FROM inv_facturas_agrupadas_despacho_d cc WHERE cc.empresa_id = a.empresa_id AND cc.prefijo = a.prefijo AND cc.factura_fiscal = a.factura_fiscal limit 1 ) as vendedor_id`),
    //         knex.raw("0 as pedido_cliente_id"),
    //         knex.raw("'0001-01-01' as fecha_registro_pedido"),
    //         "a.tipo_pago_id",
    //         "a.firmaUrl",
    //         "a.fechaFirma",
    //         "d.firmaUrl as FirmaCartera",
    //         knex.raw("case when TO_CHAR(a.fecha_registro, 'YYYY-MM') = TO_CHAR(CURRENT_TIMESTAMP, 'YYYY-MM') then 1 else 0 end as mes_actual"),
    //         "a.inhabilitarFactura as inhabilitarFactura",
    //     ]);
    //     if(filtro.infoAdicional == true){
    //         colSubQuery2B = colSubQuery2B.concat([
    //             knex.raw(`(SELECT ee.nombre FROM inv_facturas_agrupadas_despacho_d dd INNER JOIN vnts_vendedores ee on dd.tipo_id_vendedor = ee.tipo_id_vendedor and dd.vendedor_id = ee.vendedor_id WHERE dd.empresa_id = a.empresa_id and dd.prefijo = a.prefijo and dd.factura_fiscal = a.factura_fiscal limit 1 ) as nombre`),
    //             knex.raw("'' as observacion"),
    //         ])
            
    //     }

    //     const colSubQuery1 = [
    //         "a.empresa_id",
    //         "a.prefijo",
    //         "a.factura_fiscal",
    //         knex.raw("SUM((valor_unitario*cantidad)) as subtotal"),
    //         knex.raw("SUM(((valor_unitario*cantidad)*(porc_iva/100))) as iva_total")
    //     ];

    //     let consulta = knex
    //     .join('terceros as c', function () {
    //         this.on("a.tipo_id_tercero", "c.tipo_id_tercero")
    //             .on("a.tercero_id", "c.tercero_id");
    //     }).join('terceros_clientes as ter_clie', function () {
    //         this.on("a.tipo_id_tercero", "ter_clie.tipo_id_tercero")
    //             .on("a.tercero_id", "ter_clie.tercero_id")
    //             .on("a.empresa_id", "ter_clie.empresa_id");
    //     }).join('system_usuarios as d', function () {
    //         this.on("a.usuario_id", "d.usuario_id");
    //     }).join('empresas as e', function () {
    //         this.on("a.empresa_id", "e.empresa_id");
    //     });
        
    //     if(filtro.infoAdicional == true){
    //         consulta.join('documentos as i', function () {
    //             this.on("a.empresa_id", "i.empresa_id")
    //                 .on("a.documento_id", "i.documento_id");
    //         }).join('tipo_mpios as f', function () {
    //             this.on("c.tipo_pais_id", "f.tipo_pais_id")
    //                 .on("c.tipo_dpto_id", "f.tipo_dpto_id")
    //                 .on("c.tipo_mpio_id", "f.tipo_mpio_id");
    //         }).join('tipo_dptos as g', function () {
    //             this.on("f.tipo_pais_id", "g.tipo_pais_id")
    //                 .on("f.tipo_dpto_id", "g.tipo_dpto_id");
    //         }).join('tipo_pais as h', function () {
    //             this.on("g.tipo_pais_id", "h.tipo_pais_id");
    //         })
    //         //NUEVO: por el momento se comenta ya que no se usa y cuando se va a hacer sincrnozación DIAN usa litarEmpresas para traer esta info de la empresa
    //         // .join('tipo_mpios as j', function () {
    //         //     this.on("e.tipo_pais_id ", "j.tipo_pais_id")
    //         //         .on("e.tipo_dpto_id", "j.tipo_dpto_id")
    //         //         .on("e.tipo_mpio_id", "j.tipo_mpio_id");
    //         // }).join('tipo_dptos as k', function () {
    //         //     this.on("j.tipo_pais_id", "k.tipo_pais_id")
    //         //         .on("j.tipo_dpto_id", "k.tipo_dpto_id");
    //         // }).join('tipo_pais as l', function () {
    //         //     this.on("k.tipo_pais_id", "l.tipo_pais_id");
    //         // })
    //     }
    //     consulta.where(function () {
    //         this.andWhere('a.empresa_id', filtro.empresaId);
    //         if (filtro.nombreTercero) {
    //             this.andWhere('c.nombre_tercero', Cnts.db.LIKE, "%" + filtro.nombreTercero + "%");
    //         }
    //         if (filtro.terceroId) {
    //             this.andWhere('a.tercero_id', Cnts.db.LIKE, "%" + filtro.terceroId + "%");
    //         }
    //         if (filtro.tipoIdTercero) {
    //             this.andWhere('a.tipo_id_tercero', filtro.tipoIdTercero);
    //         }
    //         if(filtro.fechaInicial)
    //             query.where(`a.fecha_registro >= '${filtro.fechaInicial}'`);
    //         if(filtro.fechaFinal)
    //             query.where(`a.fecha_registro <= '${filtro.fechaFinal}'`);
    //     });

    //     const subQuery1_complete = consulta.clone();
    //     subQuery1_complete.select(colSubQuery2)
    //     .from("inv_facturas_despacho as a")
    //     .join(knex.column(colSubQuery1)
    //             .select().from("inv_facturas_despacho_d as a").where(function () {
    //                 this.andWhere('a.empresa_id', filtro.empresaId);
    //                 if (filtro.facturaFiscal)
    //                     this.andWhere('a.factura_fiscal', filtro.facturaFiscal);
    //                 if (filtro.prefijoFactura)
    //                     this.andWhere('a.prefijo', filtro.prefijoFactura);
    //             })
    //             .groupBy("a.empresa_id", "a.prefijo", "a.factura_fiscal").as("m")
    //         , function () {
    //             this.on("m.empresa_id", "a.empresa_id")
    //             .on("m.prefijo", "a.prefijo")
    //             .on("m.factura_fiscal", "a.factura_fiscal");
    //     }).join('vnts_vendedores as b', function () {
    //         this.on("a.tipo_id_vendedor", "b.tipo_id_vendedor")
    //             .on("a.vendedor_id", "b.vendedor_id");
    //     }).join('ventas_ordenes_pedidos as pedi', function () {
    //         this.on("pedi.empresa_id", "a.empresa_id")
    //             .on("pedi.pedido_cliente_id", "a.pedido_cliente_id");
    //     }).as("a");
    //     if(filtro.pedidoClienteId)
    //         subQuery1_complete.andWhere('a.pedido_cliente_id', filtro.pedidoClienteId);



    //     const subQuery1B_complete = consulta.clone();
    //     subQuery1B_complete.select(colSubQuery2B).from("inv_facturas_agrupadas_despacho as a")
    //     .join(knex.column(colSubQuery1).select()
    //             .from("inv_facturas_agrupadas_despacho_d as a").where(function () {
    //                 this.andWhere('a.empresa_id', filtro.empresaId);
    //                 if (filtro.facturaFiscal)
    //                     this.andWhere('a.factura_fiscal', filtro.facturaFiscal);
    //                 if (filtro.prefijoFactura)
    //                     this.andWhere('a.prefijo', filtro.prefijoFactura);
    //                 if(filtro.pedidoClienteId)
    //                     this.andWhere('a.pedido_cliente_id', filtro.pedidoClienteId);
    //             }).groupBy("a.empresa_id", "a.prefijo", "a.factura_fiscal").as("m")
    //         , function () {
    //             this.on("m.empresa_id", "a.empresa_id")
    //             .on("m.prefijo", "a.prefijo")
    //             .on("m.factura_fiscal", "a.factura_fiscal");
    //     });

    //     //no se agrego esm_facturacion

    //     const query = knex.column(colQuery)
    //     .from(subQuery1_complete.union(subQuery1B_complete))
    //     .orderBy("fecha_registro", "desc");

        
    //     if(filtro.pagina)
    //         query.limit(Stns.limit).offset((filtro.pagina - 1) * Stns.limit);
    //     // console.log('query :::::::::', query.toString());
    //     console.log('query :::::::::::::::::::::::::::::::::::::::::::::::::', this.Glb.sql(query));
    //     let result = await this.Glb.builderSelectResponse(query, true);
    //     return this.Glb.checkQueryAll(result, filtro.obtenerUna === true ? 'Error al encontrar la factura' : null, filtro.obtenerUna === true ? true : null);
    // }

    //NUEVO
    // __camposListaFacturasGeneradas(filtro:any = {}){
    //     let campos = [
    //         "a.empresa_id",
    //         "a.factura_fiscal",
    //         "a.prefijo",
    //         "a.documento_id",
    //         knex.raw("TO_CHAR(a.fecha_registro,'yyyy-mm-dd hh:mm:ss') AS fecha_registro"),
    //         "a.usuario_id",
    //         "a.valor_total",
    //         "a.saldo",
    //         "a.observaciones",
    //         knex.raw("TO_CHAR(a.fecha_vencimiento_factura,'YYYY-MM-DD') AS fecha_vencimiento_factura"),
    //         "a.porcentaje_rtf",
    //         "a.porcentaje_ica",
    //         "a.porcentaje_reteiva",
    //         "a.tipo_id_tercero",
    //         "a.tercero_id",
    //         knex.raw("TO_CHAR(a.fecha_registro,'YYYY') as anio_factura"),
    //         knex.raw("CASE WHEN ter_clie.sw_regimen_comun = '1' THEN '48' ELSE '49' END as regimen_comun"),
    //         "c.nombre_tercero",
    //         "c.email",
    //         "c.tipo_dpto_id",
    //         "c.tipo_mpio_id",
    //         "c.codigo_postal",
    //         "c.direccion",
    //         "c.telefono",
    //         "c.dv",
    //         "c.sw_persona_juridica",
    //         "e.razon_social",
    //         "e.tipo_id_tercero as tipo_id_empresa",
    //         "e.id",
    //         knex.raw("e.direccion as direccion_empresa"),
    //         knex.raw("e.telefonos as telefono_empresa"),
    //         "e.digito_verificacion",
    //         knex.raw("(select count(*) from  facturas_dian where factura_fiscal=a.factura_fiscal and prefijo=a.prefijo and sw_factura_dian ='1') as sincronizacion"),


    //         // "m.subtotal",
    //         // "m.iva_total",
    //         //DE LA NUEVA FUNCION
    //         "a.subtotal",
    //         "a.iva_total",
    //         "d.firmaUrl as FirmaCartera",

    //     ];
    //     //NUEVO: se mete aqui por que es información que solo se requiere por el momento para IMPRIMIR o SINC DIAN
    //     if(filtro.infoAdicional){
    //         campos = campos.concat([
    //             "i.descripcion",
    //             "i.texto1",
    //             "i.texto2",
    //             "i.texto3",
    //             "i.mensaje",
    //             "f.municipio",
    //             knex.raw("h.pais||'-'||g.departamento ||'-'||f.municipio as ubicacion"),
    //             "g.departamento",
    //             //NUEVO: por el momento se comenta ya que no se usa
    //             // knex.raw("l.pais as pais_empresa"),
    //             // knex.raw("k.departamento as departamento_empresa"),
    //             // knex.raw("j.municipio as municipio_empresa"),
    //         ]);
    //     }
    //     return campos;
    // }


    async inahilitarDespachoFactura(empresaId:string,  prefijo:string, facturaFiscal:string, opcion: boolean, agrupada:boolean = false, validar:boolean = false, transaccion = null){
        const query = knex.raw(` update ${agrupada ? `inv_facturas_agrupadas_despacho` : `inv_facturas_despacho`} set "inhabilitarFactura"= ${opcion} where factura_fiscal = ${facturaFiscal} and prefijo = '${prefijo}' and empresa_id = '${empresaId}'; `);
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, validar ? 'Error al inhabilitar factura.' : null, null, 'Error al inhabilitar facturas.', transaccion);
    }

    async eliminarTemporalFacturaConsumoBarranquilla(obj){
        var query = knex("productos_consumo").
            where('empresa_id', obj.empresaId).
            andWhere('grupo_id', obj.grupoId).
            andWhere('sw_facturacion', '0').
            del();
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result, 'Error al eliminar temporal');
    }

    async actualizarProductoConsumo(obj, transaccion = null){
        const query = knex('productos_consumo')
            .where({
                grupo_id: obj.facturaEspecial,
                sw_facturacion: 0
            }).update({
                prefijo: obj.prefijo,
                factura_fiscal: obj.facturaFiscal,
                sw_facturacion: 1
            });
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        result = await this.Glb.checkQueryAll(result, 'Error al actualizar productos comsumo', null, null, transaccion);
        if(obj.numeroProductosInsertados && obj.numeroProductosInsertados != result) throw {msg: 'Error en la actualización de los producto insumo'}
        return result;
    }


    async mofidicarProductoTemporalFactFarmacias(obj, transaccion = null){
        const query = knex('productos_consumo')
            .where({
                empresa_id: obj.empresaId,
                grupo_id: obj.grupoId,
                codigo_producto: obj.codigoProducto,
                sw_facturacion: '0'
            }).update({
                valor_unitario: obj.valor,
                fecha_actualizacion: 'now()'
            });
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        result = await this.Glb.checkQueryAll(result, 'Error al actualizar producto comsumo', null, null, transaccion);
        return result;
    }


    async eliminararProductoTemporalFactFarmacias(obj, transaccion = null){
        const query = knex('productos_consumo')
            .where({
                empresa_id: obj.empresaId,
                grupo_id: obj.grupoId,
                producto_consumo_id: obj.productoConsumoId,
                sw_facturacion: '0'
            }).delete();
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        result = await this.Glb.checkQueryAll(result, 'Error al eliminar producto comsumo', null, 'Error al eliminar producto comsumo.', transaccion);
        return result;
    }

    

    async eliminarProductoTemporalFacturaConsumo(obj: any ,transaccion = null){
        const query = knex('inv_facturas_xconsumo_tmp_d')
        .where({
            inv_facturas_xconsumo_tmp_d_id: obj.id
        }).del().returning('pedido_cliente_id');
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        console.log('actualizarSaldo ::::::::::', result);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el producto del temporal', 'pedido_cliente_id', null, transaccion);
    }

    async actualizarValorTotalTemporalFacturaConsumo(obj: any ,transaccion = null){
        let parametros:any = {
            valor_total: obj.valorTotal,
            valor_sub_total: obj.valorSubTotal,
            valor_total_iva: obj.valorTotalIva
        };

        if (obj.estado === 1) {
            parametros = { sw_facturacion: obj.swFacturacion };
        }

        if (obj.estado === 2) {
            parametros = {
                sw_facturacion: obj.swFacturacion,
                prefijo: obj.prefijo,
                factura_fiscal: obj.facturaFiscal,
                documento_id: obj.documentoId
            };
        }

        var query = knex('inv_facturas_xconsumo_tmp')
            .where({ id_factura_xconsumo: obj.idFacturaXConsumo })
            .update(parametros);
        console.log('actualizarValorTotalTemporalFacturaConsumo :::::::::::', query.toString());
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar valor total temporal factura consumo', null, null, transaccion);
    }



    async insertarFacturaConsumo(obj, transaccion = null){
        let query = knex('inv_facturas_xconsumo_tmp').insert({
            empresa_id: obj.empresaId,
            tipo_id_tercero: obj.tipoIdTercero,
            tercero_id: obj.terceroId,
            usuario_id: obj.usuarioId,
            observaciones: `${obj.terceroContrato.condiciones_cliente}-${obj.observaciones}`,
            fecha_corte: obj.fechaCorte,
            porcentaje_rtf: obj.porcentajeRtf,
            porcentaje_ica: obj.porcentajeIca,
            porcentaje_reteiva: obj.porcentajeReteiva,
            porcentaje_cree: obj.porcentajeCree,
            tipo_pago_id: obj.tipoPago
        }).returning(['id_factura_xconsumo']);;
        console.log('insertarHeaderfacturaIndividual :::::::::::', query.toString());
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Se ha presentado un error al insertar la factura.', 'id_factura_xconsumo', null, transaccion);
    }


    async eliminarDetalleTemporalFacturaConsumo(obj, transaccion = null){
        let query = knex('inv_facturas_xconsumo_tmp_d').delete().where('id_factura_xconsumo', obj.idFacturaXConsumo);
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.query({result, transaccion});
    }

    async eliminarTemporalFacturaConsumo(obj, transaccion = null){
        let query = knex('inv_facturas_xconsumo_tmp').delete().where('id_factura_xconsumo', obj.idFacturaXConsumo);
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.query({result, transaccion});
    }

    async guardarLogEstadoFirmaFactura(obj:any, transaccion = null){
        console.log('guardarLogEstadoFirmaFactura :::::::::::::::::::::::::', obj);
        let params = Array.isArray(obj) ? obj.map(el => { return {
            factura_fiscal: el.facturaFiscal,
            prefijo: el.prefijo,
            estado: el.estado,
            usuario_id: el.usuarioId
        }}) : {
            factura_fiscal: obj.facturaFiscal,
            prefijo: obj.prefijo,
            estado: obj.estado,
            usuario_id: obj.usuarioId
        };
        const query = knex('logs_estado_firma_factura').insert(params);
        console.log('guardarLogEstadoFirmaFactura :::::::::::::::::::::::::', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.query({result, transaccion, cero: 'Error al guardar log firma factura.'});
    }

    //Se hizo de esta forma pero se necesita obtener el total de update
    // async guardarFirma(obj:any, transaccion = null){
    //     let sql = Array.isArray(obj) ? obj.map(el => `UPDATE inv_facturas_despacho SET "firmaUrl" = '${el.firma}', "fechaFirma" = now()  WHERE empresa_id='${el.empresaId}' AND factura_fiscal= ${el.facturaFiscal} AND prefijo='${el.prefijo}';
    //                                                   UPDATE inv_facturas_agrupadas_despacho SET "firmaUrl" = '${el.firma}', "fechaFirma" = now()  WHERE empresa_id='${el.empresaId}' AND factura_fiscal= ${el.facturaFiscal} AND prefijo='${el.prefijo}';`).join(' ')
    //                                                 :`UPDATE inv_facturas_despacho SET "firmaUrl" = '${obj.firma}', "fechaFirma" = now()  WHERE empresa_id='${obj.empresaId}' AND factura_fiscal= ${obj.facturaFiscal} AND prefijo='${obj.prefijo}';
    //                                                   UPDATE inv_facturas_agrupadas_despacho SET "firmaUrl" = '${obj.firma}', "fechaFirma" = now()  WHERE empresa_id='${obj.empresaId}' AND factura_fiscal= ${obj.facturaFiscal} AND prefijo='${obj.prefijo}';`
    //     const query = knex.raw(sql);
    //     if (transaccion) query.transacting(transaccion);
    //     let result = await this.Glb.builderSelectResponse(query, true, transaccion);
    //     return this.Glb.query({result, transaccion, cero: 'Error al guardar log firma factura.'});
    // }


    async guardarFirma(obj:any, agrupada:boolean ,transaccion = null){
        console.log('obj ::::::::::::::::::::::', obj);
        const query = knex(agrupada ? 'inv_facturas_agrupadas_despacho' : 'inv_facturas_despacho')
        .update({firmaUrl: obj.firma, fechaFirma: 'now()'})
        .where(knex.raw(`(empresa_id, prefijo, factura_fiscal) in (${obj.facturas ? obj.facturas.map(el => `('${obj.empresaId}', '${el.prefijo}', ${el.facturaFiscal})`).join(',') : `('${obj.empresaId}', '${obj.prefijo}', ${obj.facturaFiscal})` })`));
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.query({result, transaccion});
    }


    async insertarDetalleFacturaConsumo(obj, transaccion = null){
        let query = knex('inv_facturas_xconsumo_tmp_d').insert({
            id_factura_xconsumo: obj.idFacturaXConsumo,
            tipo_id_vendedor: 'NIT',
            vendedor_id: '830080649',
            pedido_cliente_id: obj.documentoDetalle.pedido_cliente_id,
            empresa_id: obj.empresaId,
            prefijo: obj.documentoDetalle.prefijo,
            factura_fiscal: obj.documentoDetalle.numero,
            observacion: '',
            codigo_producto: obj.documentoDetalle.codigo_producto,
            fecha_vencimiento: obj.documentoDetalle.fecha_vencimiento,
            lote: obj.documentoDetalle.lote,
            valor_unitario: obj.documentoDetalle.valor_unitario,
            cantidad_despachada: obj.documentoDetalle.cant,
            cantidad_devuelta: 0,
            porc_iva: obj.documentoDetalle.porc_iva
        }).returning('id_factura_xconsumo');
        console.log('insertarHeaderfacturaIndividual :::::::::::', query.toString());
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Se ha presentado un error al insertar la factura.', 'id_factura_xconsumo', null, transaccion);
    }


    async obtenerPedidosClientes(obj){
        var sql = `
            select
                vop.pedido_cliente_id,
                itp.descripcion
            from
                ventas_ordenes_pedidos vop
                left join inv_facturas_despacho ifd on ifd.pedido_cliente_id = vop.pedido_cliente_id
                left join inv_facturas_despacho_d ifdd on ifdd.prefijo = ifd.prefijo
                and ifd.factura_fiscal = ifdd.factura_fiscal
                and ifdd.empresa_id = ifd.empresa_id
                left join inv_tipo_producto itp on vop.tipo_producto = itp.tipo_producto_id
            where
                ifd.prefijo = :1
                and ifd.factura_fiscal = :2
                group by 1,2
            union
            all
            select
                vop.pedido_cliente_id,
                itp.descripcion
            from
                ventas_ordenes_pedidos vop
                left join inv_facturas_agrupadas_despacho_d ifadd on vop.pedido_cliente_id = ifadd.pedido_cliente_id
                left join inv_tipo_producto itp on vop.tipo_producto = itp.tipo_producto_id
            where
                ifadd.empresa_id = :3
                and ifadd.prefijo = :1
                and ifadd.factura_fiscal = :2
                group by 1,2;`;
        let query = knex.raw(sql,{1:obj.prefijo, 2: obj.facturaFiscal, 3: obj.empresaId});
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }


    async consultarDetalleFacturaConsumo(obj: any, transaccion = null){
        let campos = [
            knex.raw("sum(b.cantidad) as cantidad"), knex.raw("sum(b.cantidad) as cantidad2"),
            "b.tipo_id_vendedor",
            "b.vendedor_id",
            "b.pedido_cliente_id",
            "b.empresa_id",
            "b.codigo_producto",
            knex.raw("to_char(b.fecha_vencimiento, 'yyyy-mm-dd') as fecha_vencimiento"),
            "b.lote",
            "b.prefijo_documento",
            "b.numeracion_documento"
        ];
        let query = knex.column(campos)
            .select()
            .from('inv_facturas_agrupadas_despacho as a')
            .innerJoin('inv_facturas_agrupadas_despacho_d as b', function () {
                this.on("a.prefijo", "b.prefijo")
                    .on("a.factura_fiscal", "b.factura_fiscal")
                    .on("a.empresa_id", "b.empresa_id");
            }).where(function () {
                this.andWhere("a.prefijo", obj.prefijo)
                    .andWhere("a.factura_fiscal", obj.facturaFiscal)
                    .andWhere("a.empresa_id", obj.empresaId);
                    // .andWhere("b.prefijo_documento", obj.prefijo)
                    // .andWhere("b.numeracion_documento", obj.numero)
                    // .andWhere("b.codigo_producto", obj.codigo_producto)
                    // .andWhere("b.lote", obj.lote)
                    // .andWhere("b.tipo_id_vendedor", obj.tipo_id_vendedor)
                    // .andWhere("b.vendedor_id", obj.vendedor_id)
                    // .andWhere("b.factura_fiscal", obj.factura_fiscal);
            })
            .groupBy("b.tipo_id_vendedor", "b.vendedor_id", "b.pedido_cliente_id", "b.empresa_id",
                "b.codigo_producto", "b.fecha_vencimiento", "b.lote",
                "b.prefijo_documento", "b.numeracion_documento");
        console.log('consultarDetalleFacturaConsumo :::::::::::::::', query.toString());
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.query({result, transaccion});
    }

    async actualizarCantidadFacturadaXConsumo(obj:any,transaccion = null){
        var query = knex('inv_bodegas_movimiento_d')
        .where({
            prefijo: obj.prefijo,
            numero: obj.numero,
            codigo_producto: obj.codigo_producto,
            lote: obj.lote,
            fecha_vencimiento: obj.fecha_vencimiento,
            numero_caja: obj.numero_caja
        })
        .update({
            cantidad_facturada:
                knex.select([knex.raw('coalesce(cantidad_facturada, 0)+' + obj.cantidad_facturada)])
                    .from('inv_bodegas_movimiento_d')
                    .where({
                        prefijo: obj.prefijo,
                        numero: obj.numero,
                        codigo_producto: obj.codigo_producto,
                        lote: obj.lote,
                        fecha_vencimiento: obj.fecha_vencimiento,
                        numero_caja: obj.numero_caja
                    }),
            cantidad_pendiente_por_facturar:
                knex.select([knex.raw(`
                        CASE WHEN coalesce(cantidad_pendiente_por_facturar, 0) = 0
                        THEN cantidad-${obj.cantidad_facturada} ELSE
                        coalesce(cantidad_pendiente_por_facturar, 0)-${obj.cantidad_facturada} END as cantidad_des`)])
                    .from('inv_bodegas_movimiento_d')
                    .where({
                        prefijo: obj.prefijo,
                        numero: obj.numero,
                        codigo_producto: obj.codigo_producto,
                        lote: obj.lote,
                        fecha_vencimiento: obj.fecha_vencimiento,
                        numero_caja: obj.numero_caja
                    })
        });
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar cantidad facturada x consumo', null, 'Error al actualizar cantidad facturada x consumo', transaccion);
    }

    async consultarEstadoPedido(obj: any, transaccion = null){
        var campos = [
            knex.raw("sum(coalesce(cantidad_facturada, 0))::integer as total_cantidad_facturada"),
            knex.raw("sum(cantidad)::integer as total_cantidad")
        ];
        if(obj.documentos) campos = ['a.empresa_id', 'a.prefijo', 'a.numero', 'b.pedido_cliente_id', ...campos]
        var query = knex.column(campos)
            .select()
            .from('inv_bodegas_movimiento_d as a')
            .leftJoin('inv_bodegas_movimiento_despachos_clientes as b', function () {
                this.on("a.empresa_id", "b.empresa_id")
                    .on("a.prefijo", "b.prefijo")
                    .on("a.numero", "b.numero");
            })
            .where(function () {
                if(obj.documentos){
                    this.andWhere(knex.raw(`(a.empresa_id, a.prefijo, a.numero) in (${obj.documentos.map(el => `('${el.empresaId}', '${el.prefijo}', ${el.numero})`).join(',')})`));
                } else this.andWhere("prefijo ", obj.prefijo).andWhere("numero", obj.numeracion).andWhere("empresa_id", obj.empresaId);

            }).as("a");
        if(obj.documentos) campos = query.groupBy(knex.raw(`a.prefijo, a.empresa_id, a.numero, b.pedido_cliente_id`))
        let campos2 = [knex.raw('CASE WHEN a.total_cantidad_facturada = a.total_cantidad THEN 1 ELSE 0 END as estado_pedido')];
        if(obj.documentos) campos2 = ['prefijo', 'numero', 'pedido_cliente_id', 'empresa_id', ...campos2];
        var query2 = knex.select(campos2).
                        from(query);
        console.log('consultarEstadoPedido :::::::::::::::', query2.toString());
        let result = await this.Glb.builderSelectResponseTrx(query2, transaccion);
        return this.Glb.query({result, transaccion});
    }


    async listarEmpresa(obj: any){
        let columna = [
            "a.id",
            "a.razon_social",
            "a.direccion",
            "a.telefonos as telefono_empresa",
            "a.tipo_id_tercero as tipo_id_empresa",
            "a.digito_verificacion",
            "b.departamento	",
            "tp.pais",
            "c.municipio"
        ];

        let query = knex.select(columna)
            .from('empresas as a')
            .innerJoin('tipo_dptos as b',
                function () {
                    this.on("b.tipo_pais_id", "a.tipo_pais_id")
                        .on("b.tipo_dpto_id", "a.tipo_dpto_id");
                })
            .innerJoin('tipo_pais as tp',
                function () {
                    this.on("tp.tipo_pais_id", "b.tipo_pais_id");
                })
            .innerJoin('tipo_mpios as c',
                function () {
                    this.on("c.tipo_pais_id", "a.tipo_pais_id")
                        .on("c.tipo_dpto_id", "a.tipo_dpto_id")
                        .on("c.tipo_mpio_id", "a.tipo_mpio_id");
                }).where("empresa_id", obj.empresaId);
        console.log('listarEmpresa :::::::::::::::', query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.query({result, cero: 'Error al consultar empresas', value: true});
    }


    async __consultaDetalleFacturaGenerada(obj: any){
        console.log('obj ::::::::::::::', obj);

        let { prefijo, facturaFiscal, empresaId } = obj;
        prefijo = `'${prefijo}'`;
        let jsonFacts = '';
        console.log('prefijo ::::::::::::::', prefijo);
        console.log('facturaFiscal ::::::::::::::', facturaFiscal);
        console.log('empresaId ::::::::::::::', empresaId);
        //DUSOFT NUEVO SE COMENTA YA QUE NO SE SABE CUAL ES EL PUNTO DE ESTO
        // if(!obj.fechaFactura) {
        //     let encabezado = await this.encabezadoFacturasNew(obj);
        //     obj.fechaFactura = encabezado.fecha_registro
        // }
        // obj.fechaFactura = this.Glb.dateFrmt4(new Date(obj.fechaFactura));
        // obj.fechaCambio = '2025-01-17 23:59:59';

        
        const groupBy = this.sqlGroupByFacturaGenerada({});
        // const groupBy2 = (groupBy).concat(['c.observacion']);
        const columnas = this.sqlSelectFacturaGenerada(obj);
        columnas.push(
            knex.raw(
                `c.observacion ||''|| (case when c.observacion is null or c.observacion=''
            then (
                select observacion from productos_consumo
                where ABS(factura_fiscal) = a.factura_fiscal and empresa_id=a.empresa_id and prefijo=a.prefijo limit 1
            )
            else '' end) as observacion`)
        );
        // const columnas2 = (columnas).concat([  // const columnas2 = (columnas).concat([
        //     knex.raw(
        //         `c.observacion ||''|| (case when c.observacion is null or c.observacion=''
        //     then (
        //         select observacion from productos_consumo
        //         where factura_fiscal = a.factura_fiscal and empresa_id=a.empresa_id and prefijo=a.prefijo limit 1
        //     )
        //     else '' end) as observacion`)
        // ]);
        //en la version anterior metia la siguiente consulta  en la sqlDetalleFacutraGenerada, para llamarla dos veces con la unica direfencia en que le añadia un campo
        // observacion que se puede apreciar en columnas2, y le asignaba los campos porcentaje_rtf,porcentaje_ica,porcentaje_cree,porcentaje_reteiva,observacion del primer registro de la primera consulta
        // a todos lo productos de la segunda pero no se entiende la razon por la cual se hace por lo tanto por ahora solo se corre la primera consulta.


        //NUEVO: Se implementa para permitir buscar varias facturas en una sola consulta
        let query = knex
        .select(columnas);

        if(obj.facturas){
               prefijo = `NULL`;
               facturaFiscal = `NULL`;
               jsonFacts = JSON.stringify(obj.facturas.map(item => { return {p: item.prefijo, n: item.facturaFiscal}}));
        } else {
            query.andWhere('a.factura_fiscal', facturaFiscal)
            .andWhere('a.prefijo', obj.prefijo);
        }
         
        // .from(knex.raw(
        //     `(SELECT * FROM encabezadofacturasnew(NULL,NULL,NULL,NULL, '${prefijo}', ${facturaFiscal}, '${empresaId}')) as b`
        // ))
        // .innerJoin(knex.raw(
        query.from(knex.raw(
            `(SELECT * FROM detallefacturasnewagrup(NULL, NULL, NULL, NULL, ${prefijo}, ${facturaFiscal}, '${empresaId}', ${obj.sincronizarFi === false ? false : true}, ${jsonFacts ? "'"  + jsonFacts + "'::jsonb" : 'NULL'})) as a`
        ), knex.raw(`COALESCE(a.pedido_cliente_id, 1)`), knex.raw(`COALESCE(a.pedido_cliente_id, 1)`))
        .leftJoin('ventas_ordenes_pedidos as c', function () {
            this.on('c.pedido_cliente_id', 'a.pedido_cliente_id')
                .on('c.empresa_id', 'a.empresa_id');
        })
        .leftJoin('inventarios_productos as d', function () {
            this.on('a.codigo_producto', 'd.codigo_producto');
        })
        .leftJoin('inv_grupos_inventarios as e', function () {
            this.on('d.grupo_id', 'e.grupo_id');
        })
        .leftJoin('inventarios as f', function () {
            this.on('d.codigo_producto', 'f.codigo_producto')
                .on('a.empresa_id', 'f.empresa_id');
        })
        .where('a.empresa_id', empresaId);

        // if (groupBy && groupBy.length) {
        //     query.groupBy(groupBy);
        //     query2.groupBy(groupBy2);
        // }
        console.log('query __consultaDetalleFacturaGenerada ::::::::::::::::::::::::', this.Glb.sql(query))
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al consultar el detalle de la factura!');
    }

    async encabezadoFacturasNew(obj: any){
        var query = knex.select()
        .from(knex.raw(`encabezadofacturasnew(1,NULL,NULL,NULL,'${obj.prefijo}',${obj.facturaFiscal},NULL)`));
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al conseguir encabezado de la factura!', true);
    }

    async consultaEncabezadoFactura(obj){
        const aplicarFiltros = (builder) => {
            builder.andWhere('ifd.empresa_id', obj.empresaId);
            if (obj.facturaFiscal) builder.andWhere('ifd.factura_fiscal', obj.facturaFiscal);
            if (obj.prefijo) builder.andWhere('ifd.prefijo', obj.prefijo);
            if(obj.facturas) builder.andWhere(knex.raw(`(ifd.prefijo, ifd.factura_fiscal) in (` + (obj.facturas.map(item => `('${item.prefijo}', ${item.facturaFiscal})`).join(',')) + `)`));
            
        };

        const colsComunes = [
            "ifd.factura_fiscal",
            "ifd.prefijo",
            "ifd.tipo_id_tercero",
            "ifd.tercero_id",
            knex.raw("CAST(ifd.fecha_registro AS date) as fecha_registro"),
            "ifd.saldo",
            "ifd.porcentaje_rtf",
            "ifd.porcentaje_ica",
            "ifd.porcentaje_reteiva as porc_rtiva",
            "ifd.empresa_id"
        ];

        const queryA = knex.select(
                knex.raw("distinct ON (ifd.empresa_id, ifd.factura_fiscal, ifd.prefijo) " + colsComunes.join(',')+ ", ifd.observaciones"),
                knex.raw("0 as tipo_factura"),
                knex.raw("false as factura_de_servicio"),
                "ifd.valor_total",
                "ibmdc.empresa_id AS empresa_id_devolucion",
                "ibmdc.prefijo AS prefijo_devolucion"
            )
            .from('inv_facturas_despacho as ifd')
            .leftOuterJoin('inv_bodegas_movimiento_devolucion_cliente as ibmdc', function() {
                this.on("ibmdc.empresa_id", "ifd.empresa_id")
                    .on("ibmdc.numero_doc_cliente", "ifd.factura_fiscal")
                    .on("ibmdc.prefijo_doc_cliente", "ifd.prefijo");
            })
            .where(b => aplicarFiltros(b));

        const queryB = knex.select(
                knex.raw("distinct ON (ifd.empresa_id, ifd.factura_fiscal, ifd.prefijo) " + colsComunes.join(',') + ", ifd.observaciones"),
                knex.raw("1 as tipo_factura"),
                knex.raw("false as factura_de_servicio"),
                "ifd.valor_total",
                "ibmdc.empresa_id AS empresa_id_devolucion",
                "ibmdc.prefijo AS prefijo_devolucion"
            )
            .from('inv_facturas_agrupadas_despacho as ifd')
            .leftOuterJoin('inv_bodegas_movimiento_devolucion_cliente as ibmdc', function() {
                this.on("ibmdc.empresa_id", "ifd.empresa_id")
                    .on("ibmdc.numero_doc_cliente", "ifd.factura_fiscal")
                    .on("ibmdc.prefijo_doc_cliente", "ifd.prefijo");
            })
            .where(b => aplicarFiltros(b));

        const queryC = knex.select(
                knex.raw("distinct ON (ifd.empresa_id, ifd.factura_fiscal, ifd.prefijo) " + colsComunes.join(',') + ", COALESCE(ifd.concepto || ', ', '') || COALESCE(ifd.rango, '') as observaciones"),
                knex.raw("1 as tipo_factura"),
                knex.raw("true as factura_de_servicio"),
                "ifd.total_factura as valor_total", 
                knex.raw("NULL as empresa_id_devolucion"),
                knex.raw("NULL as prefijo_devolucion")
            )
            .from('fac_facturas as ifd')
            .innerJoin('fac_facturas_conceptos as xa', function() {
                this.on("ifd.empresa_id", "xa.empresa_id")
                    .on("ifd.prefijo", "xa.prefijo")
                    .on("ifd.factura_fiscal", "xa.factura_fiscal");
            })
            .where(b => aplicarFiltros(b));

        const mainQuery = knex
            .from(knex.raw('((?) UNION ALL (?) UNION ALL (?)) as facturas_unidas', [queryA, queryB, queryC]))
            .innerJoin('terceros as t', function() {
                this.on("t.tipo_id_tercero", "facturas_unidas.tipo_id_tercero")
                    .on("t.tercero_id", "facturas_unidas.tercero_id");
            })
            .select(
                "facturas_unidas.*",
                // knex.raw("CAST(facturas_unidas.fecha_registro AS date) AS fecha_registro_date"),
                knex.raw("to_char(facturas_unidas.fecha_registro, 'dd/mm/yyyy') AS fecha_factura"),
                knex.raw("to_char(facturas_unidas.fecha_registro, 'yyyy') as anio_factura"),
                "t.nombre_tercero",
        );
        console.log("Query de obtener_prefijo_fi ->   ", mainQuery.toString());
        let result = await this.Glb.builderSelectResponse(mainQuery);
        return this.Glb.checkQueryAll(result, 'Error al consultar encabezado factura.', obj.facturas ? null : true);

    }

    async consultaEncabezadoFacturaOld(obj){
        const columna_a = [
            "ifd.factura_fiscal",
            "ifd.prefijo",
            "t.tipo_id_tercero",
            // knex.raw(`CASE WHEN t.tipo_id_tercero = 'NIT' THEN t.tercero_id ELSE '' END as tercero_id`),
            "t.tercero_id",
            "t.nombre_tercero",
            knex.raw("0 as tipo_factura"),
            knex.raw(`'false' as factura_de_servicio`),
            knex.raw("CAST(ifd.fecha_registro AS date) AS fecha_registro"),
            knex.raw("to_char(ifd.fecha_registro, 'dd/mm/yyyy')  AS fecha_factura"),
            "ifd.observaciones",
            "ifd.valor_total",
            "ifd.saldo",
            "ibmdc.empresa_id AS empresa_id_devolucion",
            "ibmdc.prefijo AS prefijo_devolucion",
            knex.raw("to_char(ifd.fecha_registro, 'yyyy') as anio_factura"),
            "ifd.porcentaje_rtf",
            "ifd.porcentaje_ica",
            "ifd.porcentaje_reteiva as porc_rtiva",
            "ifd.empresa_id",
        ];

        const columna_b = [
            "ifd.factura_fiscal",
            "ifd.prefijo",
            "t.tipo_id_tercero",
            // knex.raw(`CASE WHEN t.tipo_id_tercero = 'NIT' THEN t.tercero_id ELSE '' END as tercero_id`),
            "t.tercero_id",
            "t.nombre_tercero",
            knex.raw("1 as tipo_factura"),
            knex.raw(`'false' as factura_de_servicio`),
            knex.raw("CAST(ifd.fecha_registro AS date) AS fecha_registro"),
            knex.raw("to_char(ifd.fecha_registro, 'dd/mm/yyyy') AS fecha_factura"),
            "ifd.observaciones",
            "ifd.valor_total",
            "ifd.saldo",
            "ibmdc.empresa_id AS empresa_id_devolucion",
            "ibmdc.prefijo AS prefijo_devolucion",
            knex.raw("to_char(ifd.fecha_registro, 'yyyy') as anio_factura"),
            "ifd.porcentaje_rtf",
            "ifd.porcentaje_ica",
            "ifd.porcentaje_reteiva as porc_rtiva",
            "ifd.empresa_id",
        ];

        const columna_c = [
            "ifd.factura_fiscal",
            "ifd.prefijo",
            "t.tipo_id_tercero",
            // knex.raw(`CASE WHEN t.tipo_id_tercero = 'NIT' THEN t.tercero_id ELSE '' END as tercero_id`),
            "t.tercero_id",
            "t.nombre_tercero",
            knex.raw("1 as tipo_factura"),
            knex.raw(`'true' as factura_de_servicio`),
            knex.raw("CAST(ifd.fecha_registro AS date) AS fecha_registro"),
            knex.raw("to_char(ifd.fecha_registro, 'dd/mm/yyyy') AS fecha_factura"),
            knex.raw(`COALESCE(ifd.concepto || ', ', '') || COALESCE(ifd.rango, '') as observaciones`),
            "ifd.total_factura as valor_total",
            "ifd.saldo",
            knex.raw(`NULL AS empresa_id_devolucion`),
            knex.raw(`NULL AS prefijo_devolucion`),
            knex.raw(`to_char(ifd.fecha_registro, 'yyyy') as anio_factura`),
            "ifd.porcentaje_rtf",
            "ifd.porcentaje_ica",
            "ifd.porcentaje_reteiva as porc_rtiva",
            "ifd.empresa_id",
        ];


        const query = knex.select(knex.raw("distinct ON (ifd.empresa_id, ifd.factura_fiscal, ifd.prefijo)" + columna_a))
            .from('inv_facturas_despacho as ifd')
            .innerJoin('terceros as t', function () {
                this.on("t.tipo_id_tercero", "ifd.tipo_id_tercero")
                    .on("t.tercero_id", "ifd.tercero_id");
            })
            .leftOuterJoin('inv_bodegas_movimiento_devolucion_cliente as ibmdc', function () {
                this.on("ibmdc.empresa_id", "ifd.empresa_id")
                    .on("ibmdc.numero_doc_cliente", "ifd.factura_fiscal")
                    .on("ibmdc.prefijo_doc_cliente", "ifd.prefijo");
            })
            .leftOuterJoin('inv_bodegas_movimiento as ibm', function () {
                this.on("ibm.empresa_id", "ibmdc.empresa_id")
                    .on("ibm.prefijo", "ibmdc.prefijo_doc_cliente")
                    .on("ibm.numero", "ibmdc.numero_doc_cliente");
            })
            .where(function () {
                if (obj.empresaId !== undefined) { this.andWhere('ifd.empresa_id ', obj.empresaId); }
                if (obj.facturaFiscal !== 'undefined') { this.andWhere('ifd.factura_fiscal', obj.facturaFiscal); }
                if (obj.prefijo !== 'seleccionar') { this.andWhere('ifd.prefijo', obj.prefijo); }
            });

        query.unionAll(function () {
            this.select(knex.raw("distinct ON (ifd.empresa_id, ifd.factura_fiscal, ifd.prefijo)" + columna_b))
                .from('inv_facturas_agrupadas_despacho as ifd')
                .innerJoin('terceros as t', function () {
                    this.on("t.tipo_id_tercero", "ifd.tipo_id_tercero")
                        .on("t.tercero_id", "ifd.tercero_id");
                })
                .leftOuterJoin('inv_bodegas_movimiento_devolucion_cliente as ibmdc', function () {
                    this.on("ibmdc.empresa_id", "ifd.empresa_id")
                        .on("ibmdc.numero_doc_cliente", "ifd.factura_fiscal")
                        .on("ibmdc.prefijo_doc_cliente", "ifd.prefijo");
                })
                .leftOuterJoin('inv_bodegas_movimiento as ibm', function () {
                    this.on("ibm.empresa_id", "ibmdc.empresa_id")
                        .on("ibm.prefijo", "ibmdc.prefijo_doc_cliente")
                        .on("ibm.numero", "ibmdc.numero_doc_cliente");
                })
                .where(function () {
                    if (obj.empresaId !== undefined) { this.andWhere('ifd.empresa_id ', obj.empresaId); }
                    if (obj.facturaFiscal !== 'undefined') { this.andWhere('ifd.factura_fiscal', obj.facturaFiscal); }
                    if (obj.prefijo !== 'seleccionar') { this.andWhere('ifd.prefijo', obj.prefijo); }
                });
        });

        query.unionAll(function () {
            this.select(knex.raw("distinct ON (ifd.empresa_id, ifd.factura_fiscal, ifd.prefijo)" + columna_c))
                .from('fac_facturas as ifd')
                .innerJoin('terceros as t', function () {
                    this.on("t.tipo_id_tercero", "ifd.tipo_id_tercero")
                        .on("t.tercero_id", "ifd.tercero_id");
                })
                .where(function () {
                    if (obj.empresaId !== undefined) { this.andWhere('ifd.empresa_id ', obj.empresaId); }
                    if (obj.facturaFiscal !== 'undefined') { this.andWhere('ifd.factura_fiscal', obj.facturaFiscal); }
                    if (obj.prefijo !== 'seleccionar') { this.andWhere('ifd.prefijo', obj.prefijo); }
                });
        });
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al consultar encabezado factura.', true);

    }


    async consultarPedidosFacturaAgrupada(obj: any){
        var query = knex.distinct('a.pedido_cliente_id as pedido')
        .select(knex.raw("TO_CHAR(b.fecha_registro,'YYYY-MM-DD') as fecha"))
        .from('inv_facturas_agrupadas_despacho_d as a')
        .innerJoin("ventas_ordenes_pedidos as b", "b.pedido_cliente_id", "a.pedido_cliente_id ")
        .where(function () {
            this.andWhere("a.empresa_id", obj.empresaId);
            this.andWhere("a.factura_fiscal", obj.facturaFiscal);
            this.andWhere("a.prefijo", obj.prefijo);
        });
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al conseguir los pedidos de la factura agrupada');
    }


    sqlGroupByFacturaGenerada(parametros) {
        // let groupBy = [];

        /* if (parametros.totalizar === 1 || parametros.tercero_id && (parametros.tercero_id === '830023202')) {

            groupBy = [
                'a.codigo_producto',
                'a.lote',
                'a.fecha_vencimiento',
                'a.valor_unitario',
                'a.porc_iva',
                'a.cantidad' // ,
                // 'codigo_cum',
                // 'codigo_invima',
                // 'a.empresa_id',
                // 'c.observacion',
                // 'a.factura_fiscal',
                // 'a.prefijo'
            ];sqlGroupByFacturaGenerada

            groupBy = [
                'a.codigo_producto', 'descripcion_producto','a.lote','a.fecha_vencimiento','codigo_cum',
                'codigo_invima', 'valor_unitario2', 'a.porc_iva'
            ];


        } */

        //DUSOFT NUEVO SE COMENTA YA QUE NO SE SABE CUAL ES EL PUNTO DE ESTO
        // const groupBy = (parametros.fechaFactura < parametros.fechaCambio) ?
        //     []
        //     :
        //     [
        //         'a.codigo_producto', 'descripcion_producto', 'a.lote', 'a.fecha_vencimiento', 'codigo_cum',
        //         'codigo_invima', 'valor_unitario2', 'a.porc_iva', 'a.empresa_id', 'a.prefijo', 'a.factura_fiscal',
        //         'e.sw_medicamento', 'e.sw_insumos',

        //         //COLUMNAS AÑADIDAD RETEICA, RETEFUENTE
        //         'b.porcentaje_ica',
        //         'b.porcentaje_rtf',
        //         'b.porcentaje_reteiva'
        //     ];
        const groupBy = [];
        return groupBy;
    }

    sqlSelectFacturaGenerada(parametros) {
        console.log("C_Metodo************************************************ sqlSelectFacturaGenerad");
        /*

        let columnas = [
            "a.codigo_producto",
            'a.lote',
            knex.raw(`TO_CHAR(a.fecha_vencimiento,'yyyy-mm-dd') AS fecha_vencimiento`),
            knex.raw(`a.valor_unitario as valor_unitario`),
            knex.raw(`a.valor_unitario as valor_unitario1`),
            knex.raw(`a.valor_unitario as valor_unitario2`),
            knex.raw(`trunc(a.valor_unitario, 2) as valor_unitario_redondeado`),
            knex.raw(
              `(SELECT codigo_invima FROM inventarios_productos WHERE codigo_producto=a.codigo_producto) as codigo_invima`),
            knex.raw(
              `(SELECT codigo_cum FROM inventarios_productos WHERE codigo_producto=a.codigo_producto) AS codigo_cum`),
            knex.raw(`fc_descripcion_producto(a.codigo_producto) as descripcion`),
            knex.raw(`fc_descripcion_producto(a.codigo_producto) as descripcion_producto`),
            knex.raw(`${parametros.campo} as campo`)
        ];

        console.log('Primer condicion: ',  (parametros.totalizar === 1));
        console.log('Segunda condicion: ', (parametros.tercero_id && (parametros.tercero_id === '830023202')));

         if (parametros.totalizar === 1 || (parametros.tercero_id && (parametros.tercero_id === '830023202'))) {

            columnas = [
                "a.codigo_producto",
                'a.lote',
                knex.raw(`SUM(a.cantidad) as cantidad`),
                knex.raw(`TO_CHAR(a.fecha_vencimiento,'yyyy-mm-dd') AS fecha_vencimiento`),
                knex.raw(`a.valor_unitario as valor_unitario`),
                knex.raw(`a.valor_unitario as valor_unitario1`),
                knex.raw(`a.valor_unitario as valor_unitario2`),
                knex.raw(`trunc(a.valor_unitario, 2) as valor_unitario_redondeado`),
                knex.raw(
                    `(SELECT codigo_invima FROM inventarios_productos WHERE codigo_producto=a.codigo_producto) as codigo_invima`),
                knex.raw(
                    `(SELECT codigo_cum FROM inventarios_productos WHERE codigo_producto=a.codigo_producto) AS codigo_cum`),
                knex.raw(`fc_descripcion_producto(a.codigo_producto) as descripcion`),
                knex.raw(`fc_descripcion_producto(a.codigo_producto) as descripcion_producto`),
                knex.raw(`${parametros.campo} as campo`),
                knex.raw(`a.porc_iva as porc_iva`),
                knex.raw(`SUM(a.valor_unitario * a.cantidad) as subtotal`),
                knex.raw(`SUM(a.valor_unitario * a.cantidad) as subtotal2`),
                knex.raw(`trunc(SUM(a.valor_unitario * a.cantidad), 2) as subtotal_redondeado`),
                knex.raw(`SUM(a.valor_unitario * a.cantidad) as subtotal_factura`),
                knex.raw(`to_char((
                            SUM((a.valor_unitario * ((a.porc_iva/100)+0)))),
                            'LFM9,999,999,999.00') as iva`),
                knex.raw(`SUM((a.valor_unitario * ((a.porc_iva/100)+0)) * a.cantidad) as iva_total`),
                knex.raw(`trunc(SUM(a.valor_unitario * ((a.porc_iva/100)+0)) * SUM(a.cantidad), 2) as iva_total_redondeado`),
                knex.raw(`SUM(a.valor_unitario * ((a.porc_iva/100)+1) * a.cantidad) as total1`),
                knex.raw(
                    `to_char(SUM(a.valor_unitario * ((a.porc_iva/100)+1)),
                    'LFM9,999,999,999.00') as valor_unitario_iva`),
                knex.raw(
                    `to_char(SUM((a.valor_unitario * ((a.porc_iva/100)+1)) * a.cantidad),
                    'LFM9,999,999,999.0000') as total`),
                knex.raw(
                    `to_char(SUM(trunc(a.valor_unitario * ((a.porc_iva/100)+1)) * a.cantidad),
                    'LFM9,999,999,999.0000') as total_redondeado`)
            ];

        } else {
            columnas = columnas.concat([
                'a.empresa_id','a.prefijo','a.factura_fiscal','e.sw_medicamento',
                'e.sw_insumos','a.item_id', 'a.cantidad','a.total_costo as costo',
                knex.raw(`round(a.porc_iva, 2) as porc_iva`),
                knex.raw(`(a.valor_unitario * a.cantidad) as subtotal`),
                knex.raw(`(a.valor_unitario * a.cantidad) as subtotal2`),
                knex.raw(`trunc(a.valor_unitario * a.cantidad, 2) as subtotal_redondeado`),
                knex.raw(`(a.valor_unitario * a.cantidad) as subtotal_factura`),
                knex.raw(`to_char((
                            (a.valor_unitario * ((a.porc_iva/100)+0))),
                            'LFM9,999,999,999.00') as iva`),
                knex.raw(`((a.valor_unitario * ((a.porc_iva/100)+0)) * a.cantidad) as iva_total`),
                knex.raw(`trunc((a.valor_unitario * ((a.porc_iva/100)+0)) * a.cantidad, 2) as iva_total_redondeado`),
                knex.raw(`(a.valor_unitario * ((a.porc_iva/100)+1) * a.cantidad) as total1`),
                knex.raw(
                   `to_char((a.valor_unitario * ((a.porc_iva/100)+1)),
                   'LFM9,999,999,999.00') as valor_unitario_iva`),
                knex.raw(
                   `to_char((a.valor_unitario * ((a.porc_iva/100)+1)) * a.cantidad,
                   'LFM9,999,999,999.0000') as total`),
                knex.raw(
                   `to_char(trunc(a.valor_unitario * ((a.porc_iva/100)+1)) * a.cantidad,
                   'LFM9,999,999,999.0000') as total_redondeado`)
            ]);
        } */
        let columnas = [];

        //DUSOFT NUEVO SE COMENTA YA QUE NO SE SABE CUAL ES EL PUNTO DE ESTO
        // if (parametros.fechaFactura < parametros.fechaCambio) {

        //     columnas = [
        //         "a.codigo_producto",
        //         'a.lote',
        //         knex.raw(`TO_CHAR(a.fecha_vencimiento,'yyyy-mm-dd') AS fecha_vencimiento`),
        //         knex.raw(`a.valor_unitario as valor_unitario`),
        //         knex.raw(`a.valor_unitario as valor_unitario1`),
        //         knex.raw(`a.valor_unitario as valor_unitario2`),
        //         knex.raw(`trunc(a.valor_unitario, 2) as valor_unitario_redondeado`),
        //         knex.raw(
        //             `(SELECT codigo_invima FROM inventarios_productos WHERE codigo_producto=a.codigo_producto) as codigo_invima`),
        //         knex.raw(
        //             `(SELECT codigo_cum FROM inventarios_productos WHERE codigo_producto=a.codigo_producto) AS codigo_cum`),
        //         knex.raw(`fc_descripcion_producto(a.codigo_producto) as descripcion`),
        //         knex.raw(`fc_descripcion_producto(a.codigo_producto) as descripcion_producto`),
        //         knex.raw(`${parametros.campo} as campo`),
        //         'a.empresa_id', 'a.prefijo', 'a.factura_fiscal', 'e.sw_medicamento',
        //         'e.sw_insumos', 'a.item_id', 'a.cantidad', 'a.total_costo as costo',
        //         knex.raw(`round(a.porc_iva, 2) as porc_iva`),
        //         knex.raw(`(a.valor_unitario * a.cantidad) as subtotal`),
        //         knex.raw(`(a.valor_unitario * a.cantidad) as subtotal2`),
        //         knex.raw(`(a.valor_unitario * a.cantidad) as subtotal_detalle`),
        //         knex.raw(`trunc(a.valor_unitario * a.cantidad, 2) as subtotal_redondeado`),
        //         knex.raw(`(a.valor_unitario * a.cantidad) as subtotal_factura`),
        //         knex.raw(`to_char((
        //                     (a.valor_unitario * ((a.porc_iva/100)+0))),
        //                     'LFM9,999,999,999.00') as iva`),
        //         knex.raw(`((a.valor_unitario * ((a.porc_iva/100)+0)) * a.cantidad) as iva_total`),
        //         knex.raw(`trunc((a.valor_unitario * ((a.porc_iva/100)+0)) * a.cantidad, 2) as iva_total_redondeado`),
        //         knex.raw(`(a.valor_unitario * ((a.porc_iva/100)+1) * a.cantidad) as total1`),
        //         knex.raw(
        //             `to_char((a.valor_unitario * ((a.porc_iva/100)+1)),
        //            'LFM9,999,999,999.00') as valor_unitario_iva`),
        //         knex.raw(
        //             `to_char((a.valor_unitario * ((a.porc_iva/100)+1)) * a.cantidad,
        //            'LFM9,999,999,999.0000') as total`),
        //         knex.raw(
        //             `to_char(trunc(a.valor_unitario * ((a.porc_iva/100)+1)) * a.cantidad,
        //            'LFM9,999,999,999.0000') as total_redondeado`),


        //         //COLUMNAS AÑADIDAD RETEICA, RETEFUENTE
        //         "b.porcentaje_ica",
        //         knex.raw(`((a.valor_unitario * ((b.porcentaje_ica/100)+0)) * a.cantidad) as ica_total`),
        //         "b.porcentaje_rtf",
        //         knex.raw(`((a.valor_unitario * ((b.porcentaje_rtf/100)+0)) * a.cantidad) as rtf_total`),

        //         //COLUMNAS AÑADIDAS RETEIVA
        //         "b.porcentaje_reteiva",
        //         knex.raw(`(   (((a.valor_unitario * ((a.porc_iva/100)+0)) * a.cantidad) * ((b.porcentaje_reteiva/100)+0))  ) as rtiva_total`)
        //     ];

        // } else {

        //     columnas = [
        //         'a.empresa_id',
        //         'a.prefijo',
        //         'a.factura_fiscal',
        //         'e.sw_medicamento',
        //         'e.sw_insumos',
        //         //'a.item_id',
        //         knex.raw(`SUM(a.total_costo) as costo`),
        //         'a.codigo_producto',
        //         'a.lote',
        //         knex.raw(`SUM(a.cantidad) as cantidad`),
        //         knex.raw(`TO_CHAR(a.fecha_vencimiento,'yyyy-mm-dd') AS fecha_vencimiento`),
        //         knex.raw(`a.valor_unitario as valor_unitario`),
        //         knex.raw(`a.valor_unitario as valor_unitario1`),
        //         knex.raw(`a.valor_unitario as valor_unitario2`),
        //         knex.raw(`trunc(a.valor_unitario, 2) as valor_unitario_redondeado`),
        //         knex.raw(
        //             `(SELECT codigo_invima FROM inventarios_productos WHERE codigo_producto=a.codigo_producto) as codigo_invima`),
        //         knex.raw(
        //             `(SELECT codigo_cum FROM inventarios_productos WHERE codigo_producto=a.codigo_producto) AS codigo_cum`),
        //         knex.raw(`fc_descripcion_producto(a.codigo_producto) as descripcion`),
        //         knex.raw(`fc_descripcion_producto(a.codigo_producto) as descripcion_producto`),
        //         knex.raw(`${parametros.campo} as campo`),
        //         knex.raw(`a.porc_iva as porc_iva`),
        //         knex.raw(`SUM(a.valor_unitario * a.cantidad) as subtotal`),
        //         knex.raw(`SUM(a.valor_unitario * a.cantidad) as subtotal2`),
        //         knex.raw(`trunc(SUM(a.valor_unitario * a.cantidad), 2) as subtotal_redondeado`),
        //         knex.raw(`SUM(a.valor_unitario * a.cantidad) as subtotal_factura`),
        //         knex.raw(`to_char((
        //                     SUM((a.valor_unitario * ((a.porc_iva/100)+0)))),
        //                     'LFM9,999,999,999.00') as iva`),
        //         knex.raw(`SUM((a.valor_unitario * ((a.porc_iva/100)+0)) * a.cantidad) as iva_total`),
        //         knex.raw(`trunc(SUM(a.valor_unitario * ((a.porc_iva/100)+0)) * SUM(a.cantidad), 2) as iva_total_redondeado`),
        //         knex.raw(`SUM(a.valor_unitario * ((a.porc_iva/100)+1) * a.cantidad) as total1`),
        //         knex.raw(
        //             `to_char(SUM(a.valor_unitario * ((a.porc_iva/100)+1)),
        //             'LFM9,999,999,999.00') as valor_unitario_iva`),
        //         knex.raw(
        //             `to_char(SUM((a.valor_unitario * ((a.porc_iva/100)+1)) * a.cantidad),
        //             'LFM9,999,999,999.0000') as total`),
        //         knex.raw(
        //             `to_char(SUM(trunc(a.valor_unitario * ((a.porc_iva/100)+1)) * a.cantidad),
        //             'LFM9,999,999,999.0000') as total_redondeado`),

        //         //COLUMNAS AÑADIDAD RETEICA, RETEFUENTE
        //         "b.porcentaje_ica",
        //         knex.raw(`((a.valor_unitario * ((b.porcentaje_ica/100)+0)) * a.cantidad) as ica_total`),
        //         "b.porcentaje_rtf",
        //         knex.raw(`((a.valor_unitario * ((b.porcentaje_rtf/100)+0)) * a.cantidad) as rtf_total`),

        //         //COLUMNAS AÑADIDAS RETEIVA
        //         "b.porcentaje_reteiva",
        //         knex.raw(`(   (((a.valor_unitario * ((a.porc_iva/100)+0)) * a.cantidad) * ((b.porcentaje_reteiva/100)+0))  ) as rtiva_total`)

        //     ];
        // }
        columnas = [
            "a.codigo_producto",
            'a.lote',
            knex.raw(`TO_CHAR(a.fecha_vencimiento,'yyyy-mm-dd') AS fecha_vencimiento`),
            knex.raw(`a.valor_unitario as valor_unitario`),
            knex.raw(`a.valor_unitario as valor_unitario1`),
            knex.raw(`a.valor_unitario as valor_unitario2`),
            knex.raw(`trunc(a.valor_unitario, 2) as valor_unitario_redondeado`),
            // knex.raw(
            //     `(SELECT codigo_invima FROM inventarios_productos WHERE codigo_producto=a.codigo_producto) as codigo_invima`),
            'd.codigo_invima',
            // knex.raw(
            //     `(SELECT codigo_cum FROM inventarios_productos WHERE codigo_producto=a.codigo_producto) AS codigo_cum`),
            'd.codigo_cum',
            knex.raw(`a.descripcion`),
            knex.raw(`fc_descripcion_producto(a.codigo_producto) as descripcion_producto`),
            knex.raw(`${parametros.campo} as campo`),
            'a.empresa_id', 
            'a.prefijo', 
            'a.factura_fiscal', 
            'e.sw_medicamento',
            'e.sw_insumos', 
            //'a.item_id', 
            'a.cantidad', 
            'a.total_costo as costo',
            knex.raw(`round(a.porc_iva, 2) as porc_iva`),
            knex.raw(`(a.valor_unitario * a.cantidad) as subtotal`),
            knex.raw(`(a.valor_unitario * a.cantidad) as subtotal2`),
            //knex.raw(`(a.valor_unitario * a.cantidad) as subtotal_detalle`),
            knex.raw(`trunc(a.valor_unitario * a.cantidad, 2) as subtotal_redondeado`),
            knex.raw(`(a.valor_unitario * a.cantidad) as subtotal_factura`),
            knex.raw(`to_char((
                        (a.valor_unitario * ((a.porc_iva/100)+0))),
                        'LFM9,999,999,999.00') as iva`),
            knex.raw(`((a.valor_unitario * ((a.porc_iva/100)+0)) * a.cantidad) as iva_total`),
            knex.raw(`trunc((a.valor_unitario * ((a.porc_iva/100)+0)) * a.cantidad, 2) as iva_total_redondeado`),
            knex.raw(`(a.valor_unitario * ((a.porc_iva/100)+1) * a.cantidad) as total1`),
            knex.raw(
                `to_char((a.valor_unitario * ((a.porc_iva/100)+1)),
               'LFM9,999,999,999.00') as valor_unitario_iva`),
            knex.raw(
                `to_char((a.valor_unitario * ((a.porc_iva/100)+1)) * a.cantidad,
               'LFM9,999,999,999.0000') as total`),
            knex.raw(
                `to_char(trunc(a.valor_unitario * ((a.porc_iva/100)+1)) * a.cantidad,
               'LFM9,999,999,999.0000') as total_redondeado`),

            //NUEVO: SE COMENTA
            //COLUMNAS AÑADIDAD RETENCIONES
            "a.porcentaje_ica",
            knex.raw(`((a.valor_unitario * ((a.porcentaje_ica/100)+0)) * a.cantidad) as ica_total`),
            "a.porcentaje_rtf",
            knex.raw(`((a.valor_unitario * ((a.porcentaje_rtf/100)+0)) * a.cantidad) as rtf_total`),
            "a.porcentaje_reteiva",
            knex.raw(`(   (((a.valor_unitario * ((a.porc_iva/100)+0)) * a.cantidad) * ((a.porcentaje_reteiva/100)+0))  ) as rtiva_total`),
            "a.porcentaje_rtf as porc_rtf",
            "a.porcentaje_ica as porc_ica",
            "a.porcentaje_cree as porc_cree",
            "a.porcentaje_reteiva as porc_rtiva",
            
        ];
        return columnas;

    }

    async buscarTerceroFactura(obj: any){
        let filtro = {
            empresa_id: obj.empresaId,
            factura_fiscal: obj.facturaFiscal,
            prefijo: obj.prefijo,
        };
        let query = knex
            .select(['tipo_id_tercero', 'tercero_id'])
            .from('inv_facturas_despacho')
            .where(filtro)
            .unionAll(function () {
                this.select(['tipo_id_tercero', 'tercero_id'])
                    .from('inv_facturas_agrupadas_despacho')
                    .where(filtro)
            })
            .unionAll(function () {
                this.select(['tipo_id_tercero', 'tercero_id'])
                    .from('fac_facturas')
                    .where(filtro)
            });
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Buscar tercero factura', true, 'Buscar tercero factura.');
    }

    async actualizarCodigoRegimen(obj, transaccion = null){
        if (!obj.empresaId || !obj.tipoIdTercero || !obj.terceroId || (obj.codigoRegimen !== '0' && obj.codigoRegimen !== '1'))
            throw { msg: 'Formato incorrecto para actualizar el codigo del regimen!' };
        const query = knex('terceros_clientes').where({
            empresa_id: obj.empresaId,
            tipo_id_tercero: obj.tipoIdTercero,
            tercero_id: obj.terceroId
        }).update({sw_regimen_comun: obj.codigoRegimen});
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el codigo regimen', true, 'Error al actualizar el codigo regimen.', transaccion)
    }

    async borrarTerceroResponsabilidadesFiscales(obj, transaccion = null){
        const query = knex('terceros_responsabilidades_fiscales').where({
            tipo_id_tercero: obj.tipoIdTercero,
            tercero_id: obj.terceroId
        }).del();
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.query({result, transaccion});
    }

    async insertTerceroResponsabilidadesFiscales(obj, transaccion = null){
        console.log('epa', obj.responsabilidades.map(codigo_responsabilidad_fiscal => {
                return {codigo_responsabilidad_fiscal, tipo_id_tercero: obj.tipoIdTercero, tercero_id: obj.terceroId};
        }));
        const query = knex('terceros_responsabilidades_fiscales')
            .insert(obj.responsabilidades.map(codigo_responsabilidad_fiscal => {
                return {codigo_responsabilidad_fiscal, tipo_id_tercero: obj.tipoIdTercero, tercero_id: obj.terceroId};
            }));
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        result = await this.Glb.checkQueryAll(result, 'Error al crear las responsabilidades fiscales', null, null, transaccion)
        console.log('result ::::::::::::::::::::::::::::::::::::::::::::', result);
        if(result != obj.responsabilidades.length)  throw {msg: 'Error al crear las responsabilidades fiscales.'};
        return result;
    }

    async borrarTerceroResponsabilidadesTributarias(obj, transaccion = null){
        const query = knex('terceros_responsabilidades_tributarios').where({
            tipo_id_tercero: obj.tipoIdTercero,
            tercero_id: obj.terceroId
        }).del();
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.query({result, transaccion});
    }

    async insertTerceroResponsabilidadesTributarias(obj, transaccion = null){
        console.log('epa', obj.responsabilidades.map(codigo_responsabilidad_fiscal => {
                return {codigo_responsabilidad_fiscal, tipo_id_tercero: obj.tipoIdTercero, tercero_id: obj.terceroId};
        }));
        const query = knex('terceros_responsabilidades_tributarios')
            .insert(obj.responsabilidades.map(resp => {
                return {codigo_responsabilidad_tributaria: resp.codigo, tipo_id_tercero: obj.tipoIdTercero, tercero_id: obj.terceroId};
            }));
        console.log('insertTerceroResponsabilidadesTributarias :::::::::::::', query.toString());
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        result = await this.Glb.checkQueryAll(result, 'Error al crear las responsabilidades tributarias', null, null, transaccion)
        console.log('result ::::::::::::::::::::::::::::::::::::::::::::', result);
        if(result != obj.responsabilidades.length)  throw {msg: 'Error al crear las responsabilidades tributarias.'};
        return result;
    }


    async actualizarIoformacionTercero(obj, transaccion = null){
        const query = knex('terceros').update({ codigo_postal: obj.codigoPostal })
        .where({  tipo_id_tercero: obj.tipoIdTercero, tercero_id: obj.terceroId });
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar información tercero.', null, null, transaccion);
    }

    async responsabilidadesTributarias(obj: any, transaccion = null){
        const query = knex('terceros_responsabilidades_tributarios as tr')
            .select([
                'r.codigo_responsabilidad_tributaria as codigo',
                'r.nombre_responsabilidad_tributaria as nombre'
            ])
            .innerJoin('responsabilidades_tributarios as r', 'r.codigo_responsabilidad_tributaria', 'tr.codigo_responsabilidad_tributaria')
            .where('tipo_id_tercero', obj.tipoIdTercero)
            .andWhere('tercero_id', obj.terceroId);
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.query({result, transaccion, cero: 'El tercero no tinene responsabilidades tributarias'});
    }


    async responsabilidadesFiscales(obj: any, transaccion = null){
        const query = knex('terceros_responsabilidades_fiscales as tr').select([
                'r.codigo_responsabilidad_fiscal as codigo',
                'r.significado_responsabilidad_fiscal as nombre'
            ]).innerJoin('responsabilidades_fiscales as r', 'r.codigo_responsabilidad_fiscal', 'tr.codigo_responsabilidad_fiscal')
            .where('tipo_id_tercero', obj.tipoIdTercero)
            .andWhere('tercero_id', obj.terceroId);
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.query({result, transaccion, cero: 'El tercero no tinene responsabilidades fiscales'});
    }

    async responsabilidadesFiscalesSistema(){
        const query = knex('responsabilidades_fiscales as tr').select()
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'No hay responsabilidades registradas el el sistema');
    }


    async obtenerConceptoFactServicio(obj){
        const sql = `
            SELECT
            a.prefijo,
            a.factura_fiscal,
            c.descripcion as desconcepto,
            c.concepto_id,
            c.centro_utilidad as centro_utilidad_asiento, 
            c.centro_costo as centro_costos_asientos,  
            c.linea_costo as cod_linea_costo_asiento 
            from
                fac_facturas_conceptos as a
            inner join
                fac_facturas_conceptos_dc as b 
                    on a.fac_factura_concepto_id = b.fac_factura_concepto_id 
            inner join
                conceptos_caja_conceptos as c 
                    on b.concepto_id = c.concepto_id 
                    and b.grupo_concepto = c.grupo_concepto 
                    and b.empresa_id = c.empresa_id 
            inner join
                fac_facturas as d 
                    on a.prefijo = d.prefijo 
                    and a.factura_fiscal = d.factura_fiscal 
                    and a.empresa_id = d.empresa_id
            where
                (` + ( obj.facturas ?
                    `(a.prefijo,a.factura_fiscal) in (${obj.facturas.map(el => `('${el.prefijo}', ${el.facturaFiscal})`).join(',')})`
                    : `a.prefijo = '${obj.prefijo}'  and a.factura_fiscal = ${obj.facturaFiscal}`
                ) + `) 
            and a.empresa_id = '${obj.empresaId}'    
        `;

        const query = knex.raw(sql);
        console.log("Query de obtenerConceptoFactServicio ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        // return this.Glb.query({ result, transaccion });
        return this.Glb.checkQueryAll(result, 'No se encontro el prefijo FI de la factura!', null);
    }


}
