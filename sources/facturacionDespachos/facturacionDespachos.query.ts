import knex from '../../config/db_connection';
import Global from '../../global_helpers/global.helpers';
import Stns from '../../lib/Settings';
import Cnts from '../../lib/Constants'


export default class FacturacionDespachosQry {

    Glb: Global;
    knex: any = knex;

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
            .where('estado_factura_fiscal', 'not in', [2])
            .andWhere('a.bodega_destino', obj.bodegaId)
            .andWhere('a.pedido_multiple_farmacia', obj.pedidoMultipleFarmacia)
            .andWhere('estado_proceso', obj.estadoProcesoPedido);

            if (obj.tipoIdTercero) query.andWhere('a.tipo_id_tercero', obj.tipoIdTercero);
            if (obj.terceroId) query.andWhere('a.tercero_id', obj.terceroId);

        query.limit(2);
        console.log('si paso ::::::::::::::::::::::::::');

        query.orderBy("a.fecha_registro", 'desc');
        // console.log('listarPedidosClientes ::::::::::::::::::::::', query.toString());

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

    async despachoClientes(documentos:Array<any>, empresaId:string = null){
        let columnas = [
            "a.prefijo",
            "a.numero"
        ];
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
            .where(knex.raw(`(a.prefijo,a.numero) in (${documentos.map(el => `('${el.prefijo}', ${el.numero})`).join(',')})`))
            .andWhere('c.sw_estado', '1')
            .andWhere(knex.raw("d.numero is NULL"))
            .andWhere(knex.raw("e.numero is NULL"))
            .andWhere("a.factura_gener", '0')
            .andWhere(knex.raw(`pedido_cliente_id not in (
                select distinct  pedido_cliente_id  from inv_facturas_despacho ifdd where pedido_cliente_id > 0
                union all
                select distinct ifadd.pedido_cliente_id
                from inv_facturas_agrupadas_despacho  ifdd
                inner join inv_facturas_agrupadas_despacho_d ifadd
                on ifdd.empresa_id = ifadd.empresa_id and ifdd.prefijo = ifadd.prefijo and ifdd.factura_fiscal = ifadd.factura_fiscal
               )`));
        console.log('listarPedidosClientes ::::::::::::::::::::::', query.toString());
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


    async listarPrefijosFacturas(obj:any){
        const query = knex.select([
            knex.raw('prefijo as id'),
            knex.raw('prefijo as descripcion'),
            "empresa_id",
        ]).from('documentos')
        .where("tipo_doc_general_id", 'FV01');
        if (obj.empresaId)
            query.andWhere("empresa_id", obj.empresaId);
        else
            query.select(['numeracion', 'documento_id']).andWhere("documento_id", obj.documentoId);


        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al obtener el prefijo de la factura', !obj.empresaId);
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
            knex.raw(`CASE WHEN c.condiciones_cliente IS NOT NULL THEN c.condiciones_cliente WHEN d.condiciones_cliente IS NOT NULL THEN d.condiciones_cliente
            ELSE (SELECT condiciones_cliente FROM vnts_contratos_clientes WHERE estado = '1' and contrato_generico = '1' ) END as condiciones_cliente`),
            knex.raw(`CASE WHEN c.contrato_cliente_id IS NOT NULL THEN c.contrato_cliente_id WHEN d.contrato_cliente_id IS NOT NULL THEN d.contrato_cliente_id
            ELSE (SELECT contrato_cliente_id FROM vnts_contratos_clientes WHERE estado = '1' and contrato_generico = '1')  END as contrato`),
            knex.raw(`CASE WHEN c.contrato_cliente_id IS NOT NULL THEN 'Contrato: <b>TERCERO - CLIENTE</b>' WHEN d.contrato_cliente_id IS NOT NULL
            THEN 'Contrato: UNIDAD DE NEGOCIO: <b>'||b.descripcion||'</b>' ELSE 'Contrato: <b>GENERICO</b>' END as tipo_contrato`),
            knex.raw(`CASE WHEN c.vendedor_id IS NOT NULL THEN c.tipo_id_vendedor||'@'||c.vendedor_id WHEN d.vendedor_id IS NOT NULL
            THEN d.tipo_id_vendedor||'@'||d.vendedor_id END as vendedor_id`),
            "c.facturar_iva"
        ];

        var query = knex.select(columnQuery)
            .from("terceros_clientes as a")
            .leftJoin("unidades_negocio as b", function () {
                this.on("a.codigo_unidad_negocio", "b.codigo_unidad_negocio");
            }).leftJoin("vnts_contratos_clientes as c", function () {
                this.on("a.tipo_id_tercero", "c.tipo_id_tercero")
                    .on("a.tercero_id", "c.tercero_id")
                    .on(knex.raw(`a.empresa_id = '${obj.empresaId}'`))// + obj.empresaId
                    .on(knex.raw("c.estado = '1'"));
            }).leftJoin("vnts_contratos_clientes as d", function () {
                this.on("a.codigo_unidad_negocio", "d.codigo_unidad_negocio")
                    .on(knex.raw(`d.empresa_id = '${obj.empresaId}'`))//+ obj.empresaId
                    .on(knex.raw("d.estado = '1'"));
            }).join("terceros as e", function () {
                this.on("a.tipo_id_tercero", "e.tipo_id_tercero")
                    .on(knex.raw(`a.empresa_id = '${obj.empresaId}'`))//
                    .on("a.tercero_id", "e.tercero_id");
            }).where(function () {
                this.andWhere("a.tipo_id_tercero", obj.tipoIdTercero)
                    .andWhere("a.tercero_id", obj.terceroId);
            });
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al consultar tercero contrato', true);
    }


    async consultarDireccionIp(ip: string){
        let query = knex.select('*')
            .from('pc_crea_facturacion')
            .where("ip", ip);
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al consultar la direccion ip', true);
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
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Se ha presentado un error al insertar la factura.', null, null, transaccion);
    }

    async insertarHeaderfacturaAgrupada(obj, transaccion = null){
        console.log('insertarHeaderfacturaAgrupada ::::::::::', {
            empresa_id: obj.empresaId,
            tipo_id_tercero: obj.tipoIdTercero,
            tercero_id: obj.terceroId,
            // factura_fiscal: G.knex.raw(`(SELECT (numeracion) FROM documentos WHERE empresa_id = '${empresa_id}' AND prefijo = '${prefijo}' LIMIT 1)`),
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
            // factura_fiscal: G.knex.raw(`(SELECT (numeracion) FROM documentos WHERE empresa_id = '${empresa_id}' AND prefijo = '${prefijo}' LIMIT 1)`),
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
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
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
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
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
        if (transaccion) query.transacting(transaccion);
        console.log('actualizarDespacho :::::::::::', query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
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
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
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
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        result = await this.Glb.checkQueryAll(result, 'Se ha presentado un error al insertar el detalle de la factura.', null, null, transaccion);
        if(docts.length && result != docts.length) throw {msg: `Error al ingresar el detalle`};
        return result;
    }


    async __ValidarValorFactura(obj, transaccion = null){
        const sql = `
            select  ifd.empresa_id, ifd.prefijo , ifd.factura_fiscal, valor_total, valor ,
            (select count(*) from inv_bodegas_movimiento_despachos_clientes b where (empresa_id, prefijo, numero) in (${obj.docts.map(el => `('${el.empresa_id}','${el.prefijo}',${el.numero})`).join(', ')}) and b.factura_gener = '0') as incorrectos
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
        console.log('__ValidarValorFacturaIndividual ::::::::::::',sql );
        const query = knex.raw(sql);
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al validar el valor de la factura.', true, null, transaccion);
    }



    async __ValidarEstadoDesapachos(transaccion = null){
        const sql = `
        select string_agg(prefijo  || '-' || numero  ,', ') as invalidas from inv_bodegas_movimiento_despachos_clientes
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
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al validar numeracion.', 'invalidas', null, transaccion);
    }


    async __obtenerCantidadProductosFactura(empresaId: string, prefijo: string, facturaFiscal: string|number, agrupada: boolean, transaccion = null){
        const sql = `select CAST(COUNT(*) AS INTEGER) as productos from ${agrupada ? 'inv_facturas_agrupadas_despacho_d': 'inv_facturas_despacho_d'} a
            where a.empresa_id = :1 and prefijo = :2 and factura_fiscal  = :3;`;
        const query = knex.raw(sql, {1:empresaId, 2:prefijo, 3: facturaFiscal});
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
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
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al validar consecutivos factura.', null, null, transaccion);
    }



    async actualizarEstadoFacturaPedido(obj, transaccion = null){
        const query = knex("ventas_ordenes_pedidos")
            .where(obj.pedidos ? knex.raw(`pedido_cliente_id in (${obj.pedidos.join(', ')})`) : {pedido_cliente_id: obj.pedido})
            .update({ estado_factura_fiscal: obj.estado });
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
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
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el numero de la factura', 'factura_fiscal', null, transaccion);
    }


    async actualizarNumeracionT(obj:any  , transaccion = null){
        const sql = `
            UPDATE documentos SET numeracion =
                ((SELECT numeracion FROM documentos WHERE empresa_id = '${obj.empresaId}' AND prefijo = '${obj.prefijo}' LIMIT 1) + 1)
            WHERE empresa_id = '${obj.empresaId}' AND prefijo = '${obj.prefijo}' RETURNING numeracion;`;
        const query = knex.raw(sql);
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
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
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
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
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        result = await this.Glb.checkQueryAll(result, 'Error al insertar los pedidos en la factura en proceso', null, null, transaccion);
        if(result != detalle.length) throw {msg: 'Error con los pedidos en la factura en proceso'}
        return result;
    }

    async actualizarEstadoProcesoPedido(numeroPedido:any ,transaccion = null){
        let query = knex("ventas_ordenes_pedidos")
        .where(knex.raw(`pedido_cliente_id ${Array.isArray(numeroPedido) ? `in (${numeroPedido.join(',')})` :`= ${numeroPedido}`}`)).update({ estado_proceso: '1' });
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        result = await this.Glb.checkQueryAll(result, 'Error al actualizar el estado proc del pedido', null, null, transaccion);
        if(Array.isArray(numeroPedido) && result != numeroPedido.length) throw {msg: 'Error con el estado proc del pedido'}
        return result;
    }

    async procesosFacturacion(obj: any, transaccion = null){
        let query;
        if ((obj.filtro !== '1') || (obj.factura_fiscal !== undefined && obj.prefijo !== undefined)) {
            var columnas = [knex.raw("a.*"),
            knex.raw(`
                    case
                        when a.estado='1' then 'Procesando'
                        when a.estado='2' then 'Error'
                        when a.estado='3' then 'Terminado'
                        when a.estado='4' then 'Facturando'
                    end as descripcion_estado_facturacion`),
            knex.raw("(SELECT e.razon_social FROM empresas as e WHERE e.empresa_id = a.empresa_id) as nombre_empresa"),
            knex.raw("(SELECT s.nombre FROM system_usuarios as s WHERE s.usuario_id = a.usuario_id) as nombre_usuario")

            ];
            query = knex.select(columnas).from('proceso_facturacion as a');

            // if (obj.filtro === '0') {
            //     query.andWhere("estado", '1');
            // }
            if (obj.filtro === '1') {
                query.andWhere("factura_fiscal", obj.factura_fiscal)
                    .andWhere("prefijo", obj.prefijo);
            }
            if (obj.filtro === '2') {
                query.andWhere(knex.raw("(TO_CHAR(a.fecha_creacion,'yyyy-mm-dd')::date >= TO_CHAR(now(),'yyyy-mm-dd' )::date - interval '1 days') or a.fecha_creacion is null"));
            }

            if (obj.idProceso)
                query.andWhere('id', obj.idProceso);

            query.orderBy('fecha_creacion', 'DESC');

            if (obj.filtro !== '2') { query.limit(1); }
        }

        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, obj.idProceso ? 'Error al obtener el proceso facturacón.' : null, obj.idProceso ? true : false, null, transaccion);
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
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al validar consecutivos factura.', null, null, transaccion);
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
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizarEstadoProcesoFacturacion', null, null, transaccion);
    }




    async actualizarSaldo(obj:any  , transaccion = null){
        const sql = `UPDATE ${obj.agrupada === true ? 'inv_facturas_agrupadas_despacho' : 'inv_facturas_despacho'} SET saldo = valor_total WHERE empresa_id = '${obj.empresaId}' AND prefijo = '${obj.prefijo}' and factura_fiscal = ${obj.facturaFiscal};`;
        const query = knex.raw(sql);
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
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
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result);
    }







}
