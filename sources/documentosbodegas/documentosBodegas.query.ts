import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import knex from '../../config/db_connection';
import { format } from 'date-fns';
import Stns from '../../lib/Settings';
import { CLIENTES_ESPECIALES_SINCRONIZACION } from '../../shared/Constants';
import Constants from '../../lib/Constants';

class DocumentosBodegasQuery {

    Glb: Global;
    Error: Error;
    knex: any = knex;

    //TABLAS ADICIONALES POR DOCUMENTOS
    tblsAdc:any = {
        'E003TMP': {
            tabla: 'inv_bodegas_movimiento_tmp_ajustes', alias: 'ta',
            cols: ['ta.coordinador_auxiliar', 'ta.control_interno', 'ta.fecha_selectivo'],
        },
        'I003TMP': {
            tabla: 'inv_bodegas_movimiento_tmp_ajustes', alias: 'ta',
            cols: ['ta.coordinador_auxiliar', 'ta.control_interno', 'ta.fecha_selectivo'],
        },
        'E017TMP': {
            tabla: 'inv_bodegas_movimiento_tmp_traslados_farmacia', alias: 'tf',
            cols: ['tf.farmacia_id', 'tf.centro_utilidad as centroTf', 'tf.bodega as bodegaTf'],
        },
        'E007TMP': {
            tabla: 'inv_bodegas_movimiento_tmp_conceptos_egresos', alias: 'ce',
            cols: ['ce.tipo_id_tercero', 'ce.tercero_id', 'ce.concepto_egreso_id as bodegaTf'],
        },
        'I007TMP': {
            tabla: 'inv_bodegas_movimiento_tmp_prestamo', alias: 'tp',
            cols: ['tp.tipo_id_tercero', 'tp.tercero_id', 'tp.tipo_prestamo_id as bodegaTf'],
        },
        'I011TMP': {
            tabla: 'inv_bodegas_movimiento_tmp_devolucion_farmacia', alias: 'df',
            cols: ['df.numero as numero_edb', 'df.farmacia_id', 'df.prefijo as prefijo_edb'],
        },
        'I012TMP': {
            tabla: 'inv_bodegas_movimiento_tmp_devolucion_cliente', alias: 'dc',
            cols: ['dc.numero as numero_factura', 'dc.tercero_id', 'dc.tipo_id_tercero', 'dc.prefijo as prefijo_idc'],
        },
        'I014TMP': {
            tabla: 'inv_bodegas_movimiento_tmp_devolucion_cliente', alias: 'dc',
            cols: ['dc.numero as NUMERO', 'dc.tercero_id', 'dc.tipo_id_tercero', 'dc.prefijo as prefijo_idc'],
        },
        'I015TMP': {
            tabla: 'inv_bodegas_movimiento_tmp_ingresos_traslados_farmacia', alias: 'it',
            cols: ['it.numero as numero_factura', 'it.prefijo as prefijo_idc'],
        },
        
        'I002TMP': {
            tabla: 'inv_bodegas_movimiento_tmp_ordenes_compra', alias: 'oc',
            cols: ['cop.codigo_proveedor_id', 'oc.orden_pedido_id as orden'], 
        },
        'I013TMP': {
            tabla: 'inv_bodegas_movimientos_tmp_devoluciones_formula_medica', alias: 'adc',
            cols: ['adc.formula_id', 'adc.formula_papel'],
        },



        'I013': {
            tabla: 'inv_bodegas_movimiento_devoluciones_formula_medica', alias: 'dfm',
            cols: ['dfm.formula_id', 'dfm.formula_papel'],
        }
    }

    constructor() {
        this.Glb = new Global();
        this.Error = new Error();
    }

    /**
     * consulta SQL que obtiene los documentos bodegas
     * @param obj array {empresaId: string,centroUtilidadId: string,bodegaId: string,usuarioId: string}
     * @returns
     */
    //DUPLICADOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO _consultarDocumentosUsuario
    async _consultarDocumentosUsuario(obj) {
        console.log("consultarDocumentosUsuario >> ", obj);

        let sqlAux = (obj.tipoDocumento) ? `AND c.tipo_doc_general_id = '${obj.tipoDocumento}'` : ``
        let sql = ` SELECT d.inv_tipo_movimiento AS tipo_movimiento,
                        b.bodegas_doc_id,
                        b.empresa_id,
                        b.centro_utilidad,
                        b.bodega,
                        c.tipo_doc_general_id AS tipo_doc_bodega_id,
                        d.descripcion AS tipo_clase_documento,
                        c.prefijo,
                        c.descripcion,
                        c.prefijo as text
                FROM inv_bodegas_userpermisos a
                INNER JOIN inv_bodegas_documentos b ON a.documento_id = b.documento_id
                AND b.empresa_id = a.empresa_id
                AND a.centro_utilidad = b.centro_utilidad
                AND a.bodega = b.bodega
                INNER JOIN documentos c ON b.documento_id = c.documento_id
                AND b.empresa_id = c.empresa_id
                INNER JOIN tipos_doc_generales d ON c.tipo_doc_general_id = d.tipo_doc_general_id
                WHERE a.usuario_id = :1
                AND a.centro_utilidad = :2
                AND a.bodega= :3 ${sqlAux}
                AND a.empresa_id = :4
                ORDER BY tipo_movimiento, tipo_doc_bodega_id `;
        const query = knex.raw(sql, { 1: obj.usuarioId, 2: obj.centroUtilidadId, 3: obj.bodegaId , 4: obj.empresaId });
        console.log("consulta en consultarDocumentosUsuario -->>>> ---->>>>", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);

    }


    // async consultarDocumentosUsuario(obj) {


    //     console.log("consultarDocumentosUsuario >> ", obj);

    //     let sqlAux = (obj.tipoDocumento) ? `AND c.tipo_doc_general_id = '${obj.tipoDocumento}'` : `and true`
    //     let sql = ` SELECT d.inv_tipo_movimiento AS tipo_movimiento,
    //                     b.bodegas_doc_id,
    //                     b.empresa_id,
    //                     b.centro_utilidad,
    //                     b.bodega,
    //                     c.tipo_doc_general_id AS tipo_doc_bodega_id,
    //                     d.descripcion AS tipo_clase_documento,
    //                     c.prefijo,
    //                     c.descripcion,
    //                     c.prefijo as text
    //             FROM inv_bodegas_userpermisos a
    //             INNER JOIN inv_bodegas_documentos b ON a.documento_id = b.documento_id
    //             AND b.empresa_id = a.empresa_id
    //             AND a.centro_utilidad = b.centro_utilidad
    //             AND a.bodega = b.bodega
    //             INNER JOIN documentos c ON b.documento_id = c.documento_id
    //             AND b.empresa_id = c.empresa_id
    //             INNER JOIN tipos_doc_generales d ON c.tipo_doc_general_id = d.tipo_doc_general_id
    //             WHERE a.usuario_id = :1
    //             AND a.centro_utilidad = :2
    //             AND a.bodega= :3 ${sqlAux}
    //             AND a.empresa_id = :4
    //             ORDER BY tipo_movimiento, tipo_doc_bodega_id `;
    //     const query_0 = knex.raw(sql, { 1: obj.usuarioId, 2: obj.centroUtilidadId, 3: obj.bodegaId , 4: obj.empresaId });
    //     console.log("consulta en consultarDocumentosUsuario -->>>> ---->>>>", query_0.toString());
    //     const query = await query_0;
    //     return query;

    // }

    // async _consultarDocumentosUsuario(empresaId, centroUtilidadId, bodegaId, tipoDocumento, usuarioId) {
    //     let sqlAux = tipoDocumento ? `AND c.tipo_doc_general_id = '${tipoDocumento}'` : ``;
    //     let sql = ` SELECT d.inv_tipo_movimiento AS tipo_movimiento,
    //                     b.bodegas_doc_id,
    //                     b.empresa_id,
    //                     b.centro_utilidad,
    //                     b.bodega,
    //                     c.tipo_doc_general_id AS tipo_doc_bodega_id,
    //                     d.descripcion AS tipo_clase_documento,
    //                     c.prefijo,
    //                     c.descripcion,
    //                     c.prefijo as text
    //             FROM inv_bodegas_userpermisos a
    //             INNER JOIN inv_bodegas_documentos b ON a.documento_id = b.documento_id
    //             AND b.empresa_id = a.empresa_id
    //             AND a.centro_utilidad = b.centro_utilidad
    //             AND a.bodega = b.bodega
    //             INNER JOIN documentos c ON b.documento_id = c.documento_id
    //             AND b.empresa_id = c.empresa_id
    //             INNER JOIN tipos_doc_generales d ON c.tipo_doc_general_id = d.tipo_doc_general_id
    //             WHERE a.usuario_id = :1
    //             AND a.centro_utilidad = :2
    //             AND a.bodega= :3 ${sqlAux}
    //             AND a.empresa_id = :4
    //             ORDER BY tipo_movimiento, tipo_doc_bodega_id `;
    //     let query = knex.raw(sql, { 1: usuarioId, 2: centroUtilidadId, 3: bodegaId, 4: empresaId });
    //     let result = await this.Glb.builderSelectResponse(query);
    //     return this.Glb.checkQueryAll(result);
    // }

    async consultarDocumentosPorTipo(empresaId, centroUtilidadId, bodegaId, tipoDocumento) {
        let sql = ` SELECT prefijo as text from inv_bodegas_documentos b
                    INNER JOIN documentos c ON b.documento_id = c.documento_id
                            AND b.empresa_id = c.empresa_id
                            INNER JOIN tipos_doc_generales d ON c.tipo_doc_general_id = d.tipo_doc_general_id
                    WHERE   b.empresa_id = :1
                            AND b.centro_utilidad = :2
                            AND b.bodega = :3
                            AND c.tipo_doc_general_id = :4 order by 1; `;
        let query = knex.raw(sql, { 1: empresaId, 2: centroUtilidadId, 3: bodegaId, 4: tipoDocumento });
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async listarEgresos(obj) {

        var sql = `select * from inv_bodegas_conceptos_egresos`;

        // if (obj.) {
        //     sql+= ` where concepto_egreso_id = ${obj.concepto_egreso_id}`;
        // } else {
        //     sql += ` where sw_estado = '1';`;
        // }

        sql += (obj.concepto_egreso_id ? ` where concepto_egreso_id = '${obj.concepto_egreso_id}'` : ` where sw_estado = '1';`);

        const query_0 = knex.raw(sql);
        console.log("consulta en listarEgresos -->>>> ---->>>>", query_0.toString());
        const query = await query_0;
        return query;
    }

    /**
     * consulta SQL que obtiene el clientes
     * @param obj array {filtroBusqueda}
     * @returns
     */
    async listarCleintesBodegas(obj) {


        console.log("-----/////-----/////-----/////-----/////-----/////-----/////-----/////-----/////-----/////", obj);
        var where = (obj.esTemporal == true) ? `ter.tercero_id ilike '%${obj.filtroBusqueda}%'` : `ter.nombre_tercero ilike '%${obj.filtroBusqueda}%' or ter.tercero_id ilike '%${obj.filtroBusqueda}%'`

        let sql = `select
                        distinct ter.*,
                        concat(ter.tipo_id_tercero ,' ', ter.tercero_id, ' - ', nombre_tercero) as descripcion
                    from
                        terceros as ter
                        left join inv_bodegas_movimiento_prestamos as b on ter.tipo_id_tercero = b.tipo_id_tercero
                        and ter.tercero_id = b.tercero_id
                        and b.empresa_id = '03'
                        inner join tipo_pais as tp on ter.tipo_pais_id = tp.tipo_pais_id
                    where
                        (
                            ${where}
                        )
                    order by
                        ter.nombre_tercero asc`

        const query_0 = knex.raw(sql, { 1: obj.empresaId });

        console.log("consulta en listarCleintesBodegas -->>>> ---->>>>", query_0.toString());

        const query = await query_0;
        return query;


    }

    async listarTiposTerceros() {


        console.log("-----/////-----/////-----/////-----/////-----/////-----/////-----/////-----/////-----/////");


        let sql = ` select
                        "tipo_id_tercero",
                        "descripcion"
                    from
                        "tipo_id_terceros"
                    order by
                        "tipo_id_tercero" asc`;

        const query_0 = knex.raw(sql);

        console.log("consulta en listarTiposTerceros -->>>> ---->>>>", query_0.toString());

        const query = await query_0;
        return query;


    }

    /**
     * Consulta SQL que lista productos bodegas para el documento I007
     * @param obj array { empresaId, centroUtilidadId, bodegaId, filtroBusqueda, filtroBusqueda }
     * @returns
     */
    async listarProductosBodegas_E007(obj, transaccion = null) {


        console.log(" listarProductosBodegas  -----/////-----/////-----/////  ", obj);

        var where = `true`;

        if (obj.tipobusqueda == '0') {

            where = `"invenPro"."descripcion" ilike :4`;

        } else if (obj.tipobusqueda == '2') {
            where = `"subclase"."descripcion" ilike :4`;

        } else {
            where = `"invenPro"."codigo_producto" = :5`;
        }


        let sql = ` select
        "invenPro"."codigo_producto",
        "invenPro"."tipo_producto_id",
        "inven"."costo",
        fc_descripcion_producto("invenPro"."codigo_producto") as descripcion,
        "exisBodega"."existencia" as "existencia",
        case
            when COALESCE(
                (
                    "exisBodega".existencia - COALESCE(h.cantidad_total_pendiente, '0') - COALESCE(i.total_solicitado, '0')
                ) :: integer,
                0
            ) < 0 then 0
            else COALESCE(
                (
                    "exisBodega".existencia - COALESCE(h.cantidad_total_pendiente, '0') - COALESCE(i.total_solicitado, '0')
                ) :: integer,
                0
            )
        end as cantidad_disponible
    from
        "existencias_bodegas" as "exisBodega"
        inner join "inventarios" as "inven" on "exisBodega"."codigo_producto" = "inven"."codigo_producto"
        and "exisBodega"."empresa_id" = "inven"."empresa_id"
        inner join "inventarios_productos" as "invenPro" on "exisBodega"."codigo_producto" = "invenPro"."codigo_producto"
        left join (
            select
                "aa"."empresa_id",
                "aa"."codigo_producto",
                "aa"."bodega",
                sum("aa"."cantidad_total_pendiente") as cantidad_total_pendiente
            from
                (
                    select
                        "a"."empresa_id",
                        "b"."codigo_producto",
                        "a"."bodega_destino" as "bodega",
                        sum(
                            (
                                "b"."numero_unidades" - "b"."cantidad_despachada"
                            )
                        ) as cantidad_total_pendiente,
                        1
                    from
                        "ventas_ordenes_pedidos" as "a"
                        inner join "ventas_ordenes_pedidos_d" as "b" on "a"."pedido_cliente_id" = "b"."pedido_cliente_id"
                    where
                        (
                            "b"."numero_unidades" - "b"."cantidad_despachada"
                        ) > 0
                        and "a"."estado" = '1'
                    group by
                        1,
                        2,
                        3
                    union
                    select
                        "a"."empresa_destino" as "empresa_id",
                        "b"."codigo_producto",
                        "a"."bodega_destino" as "bodega",
                        sum("b"."cantidad_pendiente") as cantidad_total_pendiente,
                        2
                    from
                        "solicitud_productos_a_bodega_principal" as "a"
                        inner join "solicitud_productos_a_bodega_principal_detalle" as "b" on "a"."solicitud_prod_a_bod_ppal_id" = "b"."solicitud_prod_a_bod_ppal_id"
                    where
                        (
                            "b"."cantidad_pendiente"
                        ) > 0
                    group by
                        1,
                        2,
                        3
                ) as aa
            group by
                1,
                2,
                3
        ) as h on "exisBodega"."empresa_id" = "h"."empresa_id"
        and "invenPro"."codigo_producto" = "h"."codigo_producto"
        and "exisBodega"."bodega" = "h"."bodega"
        left join (
            select
                "aa"."empresa_id",
                "aa"."codigo_producto",
                "aa"."bodega_origen_producto",
                sum("aa"."total_reservado") as total_solicitado
            from
                (
                    select
                        "b"."codigo_producto",
                        "a"."empresa_destino" as "empresa_id",
                        "b"."bodega_origen_producto",
                        sum("b"."cantidad_solic") :: integer as total_reservado
                    from
                        "solicitud_bodega_principal_aux" as "a"
                        inner join "solicitud_pro_a_bod_prpal_tmp" as "b" on "a"."farmacia_id" = "b"."farmacia_id"
                        and "a"."centro_utilidad" = "b"."centro_utilidad"
                        and "a"."bodega" = "b"."bodega"
                        and "a"."usuario_id" = "b"."usuario_id"
                    group by
                        1,
                        2,
                        3
                    union
                    select
                        "a"."empresa_id",
                        "b"."codigo_producto",
                        "b"."bodega_origen_producto",
                        sum("b"."numero_unidades") :: integer as total_reservado
                    from
                        "ventas_ordenes_pedidos_tmp" as "a"
                        inner join "ventas_ordenes_pedidos_d_tmp" as "b" on "b"."pedido_cliente_id_tmp" = "a"."pedido_cliente_id_tmp"
                    where
                        "a"."estado" = '1'
                    group by
                        1,
                        2,
                        3
                ) as aa
            group by
                1,
                2,
                3
        ) as i on "exisBodega"."empresa_id" = "i"."empresa_id"
        and "invenPro"."codigo_producto" = "i"."codigo_producto"
        and "exisBodega"."bodega" = "i"."bodega_origen_producto"
        left join "inv_subclases_inventarios" as "subclase"
            on "subclase"."grupo_id" = "invenPro"."grupo_id"
            and "subclase"."clase_id" = "invenPro"."clase_id"
            and "subclase"."subclase_id" = "invenPro"."subclase_id"
    where
        "exisBodega"."empresa_id" = :1
        and "exisBodega"."centro_utilidad" = :2
        and "exisBodega"."bodega" = :3
        and "exisBodega"."existencia" > '0'
        and (
            ${where}
        )
    limit
        '25'`;

        const query = knex.raw(sql, { 1: obj.empresaId, 2: obj.centroUtilidadId, 3: obj.bodegaId, 4: "%" + obj.filtroBusqueda + "%", 5: obj.filtroBusqueda });

        console.log("consulta en listarProductosBodegas -->>>> ---->>>>", query.toString());


        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de listarProductosBodegas_E007 ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
        // const query = await query_0;
        // return query;
    }

    /**
     * Consulta SQL que lista productos bodegas
     * @param obj array { empresaId, centroUtilidadId, bodegaId, filtroBusqueda, filtroBusqueda }
     * @returns
     */
    async listarProductosBodegas_I007(obj, transaccion = null) {
        console.log("obj >>>>>>>>>>> ", obj);

        var columnas = [
            "inven_pro.codigo_producto",
            "inven_pro.tipo_producto_id",
            "inven_pro.porc_iva",
            "inven.costo",
            knex.raw("fc_descripcion_producto(\"inven_pro\".\"codigo_producto\") as descripcion")
        ];

        var query = knex.distinct()
            .column(columnas)
            .from("existencias_bodegas as exisBodega")
            .innerJoin("inventarios_productos as inven_pro", "exisBodega.codigo_producto", "inven_pro.codigo_producto")
            .innerJoin("inventarios as inven", function () {
                this.on("exisBodega.codigo_producto", "inven.codigo_producto")
                    .on("exisBodega.empresa_id", "inven.empresa_id")
            })
            .where("exisBodega.empresa_id", obj.empresaId)
            .andWhere("exisBodega.centro_utilidad", obj.centroUtilidadId)
            .andWhere("exisBodega.bodega", obj.bodegaId)
            .andWhere(function () {
                if (obj.tipobusqueda === '0') {
                    this.andWhere(knex.raw(`inven_pro.descripcion ilike '%${obj.filtroBusqueda}%'`));
                } else if (obj.tipobusqueda === '2') {
                    this.andWhere(knex.raw(`subclase.descripcion ilike '%${obj.filtroBusqueda}%'`));
                } else {
                    this.andWhere(knex.raw(`inven_pro.codigo_producto ilike '%${obj.filtroBusqueda}%'`));
                }
            });


        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de listarProductosBodegas_I007 ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
        // const query = await query_0;
        // return query;
    }

    async listarProductosBodegas_E009(obj, transaccion = null) {

        var columnas = [
            "inven_pro.codigo_producto",
            "inven_pro.tipo_producto_id",
            "inven.costo",
            "tPro.descripcion as nombreTipo",
            knex.raw("fc_descripcion_producto(\"inven_pro\".\"codigo_producto\") as descripcion"),
            "exisLote.existencia_actual AS existencia",
            "subclase.descripcion AS subClase",
            "exisLote.lote",
            "exisLote.fecha_vencimiento"
        ];

        var query = knex.distinct()
            .column(columnas)
            .from("existencias_bodegas as exisBodega")
            .innerJoin("inventarios_productos as inven_pro", "exisBodega.codigo_producto", "inven_pro.codigo_producto")
            .innerJoin("inventarios AS inven", function () {
                this.on("exisBodega.codigo_producto", "inven.codigo_producto")
                    .on("exisBodega.empresa_id", "inven.empresa_id");
            })
            .innerJoin("inv_subclases_inventarios AS subclase", function () {
                this.on("inven_pro.subclase_id", "subclase.subclase_id")
                    .on("inven_pro.clase_id", "subclase.clase_id")
            })
            .innerJoin("existencias_bodegas_lote_fv AS exisLote", function () {
                this.on("exisBodega.empresa_id", "exisLote.empresa_id")
                    .on("exisBodega.centro_utilidad", "exisLote.centro_utilidad")
                    .on("exisBodega.bodega", "exisLote.bodega")
                    .on("exisBodega.codigo_producto", "exisLote.codigo_producto")
            })
            .innerJoin("inv_tipo_producto as tPro", "inven_pro.tipo_producto_id", "tPro.tipo_producto_id")
            .where("exisBodega.empresa_id", obj.empresaId)
            .andWhere("exisBodega.centro_utilidad", obj.centroUtilidadId)
            .andWhere("exisBodega.bodega", obj.bodegaId)
            .andWhere("exisLote.existencia_actual", '>', 0)

            .andWhere(function () {
                if (obj.tipobusqueda === '0') {
                    this.andWhere(knex.raw(`inven_pro.descripcion ilike '%${obj.filtroBusqueda}%'`));
                } else if (obj.tipobusqueda === '2') {
                    this.andWhere(knex.raw(`subclase.descripcion ilike '%${obj.filtroBusqueda}%'`));
                } else {
                    this.andWhere(knex.raw(`inven_pro.codigo_producto ilike '%${obj.filtroBusqueda}%'`));
                }

            });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de listarProductosBodegas_E009 ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    /**
     * Consulta SQL que lista productos bodegas para el documento e003
     * @param obj array { empresaId, centroUtilidadId, bodegaId, filtroBusqueda, filtroBusqueda }
     * @returns
     */
    async listarProductosBodegas_E003(obj, transaccion = null) {
        // obj['docTempId'] = 135156
        console.log("SI ENTRA A LISTAR PRODUCTOS E003 ////////////////////////////////////", obj)

        //falta traer docTmpId para excluir los productos que ya fueron agregados
        let query = knex
            .select([
                "b.codigo_producto",
                knex.raw("fc_descripcion_producto(b.codigo_producto) as descripcion"),
                "b.unidad_id as descripcion_unidad",
                "e.existencia_actual as existencia",
                "e.fecha_vencimiento",
                "e.lote",
                "g.costo"
            ])
            .from("existencias_bodegas_lote_fv as e")
            .join("inventarios as g", function () {
                this.on("e.empresa_id", "g.empresa_id")
                    .andOn("e.codigo_producto", "g.codigo_producto");
            })
            .join("inventarios_productos as b", "g.codigo_producto", "b.codigo_producto")
            .where("b.estado", "1")
            .andWhere("e.empresa_id", obj.empresaId)
            .andWhere("e.centro_utilidad", obj.centroUtilidadId)
            .andWhere("e.bodega", obj.bodegaId)
            .andWhere("e.existencia_actual", ">", 0)
            .andWhere("e.estado", "1")
            .where(function () {
                this.whereNotIn(
                    knex.raw("b.codigo_producto || '' || e.lote || '' || e.fecha_vencimiento"),
                    knex.select(knex.raw("codigo_producto || '' || lote || '' || fecha_vencimiento"))
                        .from("inv_bodegas_movimiento_tmp_d")
                        .where("usuario_id", obj.usuarioId)
                        .andWhere("empresa_id", obj.empresaId)
                        .andWhere("centro_utilidad", obj.centroUtilidadId)
                        .andWhere("bodega", obj.bodegaId)
                        .andWhere(function () {
                            if (obj.docTempId) {
                                this.where("doc_tmp_id", obj.docTempId);
                            } else {
                                this.orWhereNull("doc_tmp_id"); // Evita el whereNotIn si doc_tmp_id es null o ''
                            }
                        })
                );
            })
            .modify(function (queryBuilder) {
                if (obj.tipobusqueda == 1) {
                    queryBuilder.andWhere("b.codigo_producto", obj.filtroBusqueda);
                } else if (obj.tipobusqueda == 0) {
                    queryBuilder.andWhere("b.descripcion", "ILIKE", `%${obj.filtroBusqueda.toUpperCase()}%`);
                }
            })
        // .orderBy("e.fecha_vencimiento", "ASC")
        // .orderBy("b.descripcion", "ASC")
        // Aquí puedes procesar el conteo de resultados
        // const conteoQuery = knex.count('* as total').from(query.clone().as('subquery'));

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de listarProductosBodegas_E003 ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async listarProductosBodegas_I003(obj, transaccion = null) {
        // obj['docTempId'] = 135156
        console.log("SI ENTRA A LISTAR PRODUCTOS I003 ////////////////////////////////////", obj)

        //falta traer docTmpId para excluir los productos que ya fueron agregados
        let query = knex
            .select([
                "b.codigo_producto",
                knex.raw("fc_descripcion_producto(b.codigo_producto) as descripcion"),
                "b.descripcion as descripcion_unidad",
                "e.existencia",
                "g.costo"
            ])
            .from("existencias_bodegas as e")
            .join("inventarios as g", function () {
                this.on("e.empresa_id", "g.empresa_id")
                    .andOn("e.codigo_producto", "g.codigo_producto");
            })
            .join("inventarios_productos as b", "g.codigo_producto", "b.codigo_producto")
            .join("unidades as c", "b.unidad_id", "c.unidad_id")
            .where("b.estado", "1")
            .andWhere("e.empresa_id", obj.empresaId)
            .andWhere("e.centro_utilidad", obj.centroUtilidadId)
            .andWhere("e.bodega", obj.bodegaId)
            .andWhere("e.estado", "1")
            .andWhere(function () {
                if (obj.tipobusqueda === '1') {
                    this.andWhere(knex.raw(`b.codigo_producto ilike '%${obj.filtroBusqueda}%'`));
                } else {
                    this.andWhere(knex.raw(`b.descripcion ilike '%${obj.filtroBusqueda}%'`));
                }

            })
            .orderBy("b.codigo_producto", "asc")


        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery ->   ", query.toString());

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });

    }

    /**
     * consulta SQL que lista los lotes del producto
     * @param obj array {codigo, empresaId, centroUtilidadId, bodegaId}
     * @returns
     */
    async listarLotesDocumentos(obj) {


        console.log(" listarLotesDocumentos  -----/////-----/////-----/////  ", obj);

        let sql = ` select
                    TO_CHAR(fecha_vencimiento, 'YYYY-MM-DD') as fecha_v,
                        *
                    from
                        "existencias_bodegas_lote_fv"
                    where
                        "codigo_producto" = :1
                        and "empresa_id" = :2
                        and "centro_utilidad" = :3
                        and "bodega" = :4
                        and "estado" = '1'
                        and "existencia_actual" > '0' `;

        const query_0 = knex.raw(sql, { 1: obj.codigo, 2: obj.empresaId, 3: obj.centroUtilidadId, 4: obj.bodegaId });

        console.log("consulta en listarLotesDocumentos -->>>> ---->>>>", query_0.toString());

        const query = await query_0;
        return query;


    }

    /**
     * Consulta SQL que ontiene el ultimo valor (id) de la tabla inv_bodegas_movimiento_tmp
     * DUPICADO :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::: obtenerIdentificadorMovimientoTemporal
     * @returns
     */
    async obtener_identificicador_movimiento_temporal() {

        var sql = `SELECT (COALESCE(MAX(doc_tmp_id),0) + 1) as doc_tmp_id FROM inv_bodegas_movimiento_tmp;`

        const query_0 = knex.raw(sql);


        console.log("consulta en obtener_identificicador_movimiento_temporal -->>>> ---->>>>", query_0.toString());
        const query = await query_0;
        return query;
    }

    /**
     * Cosnutal SQL - ingresa el movimiento del temporal del documento
     * DIPLICADO ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::: ingresarMovimientoBodegaTemporal
     * @param obj array { doc_tmp_id, observacion, usuario_id, bodega_doc_id }
     * @returns
     */
    async ingresar_movimiento_bodega_temporal(obj) {

        var sql = `INSERT INTO inv_bodegas_movimiento_tmp (doc_tmp_id, usuario_id, bodegas_doc_id, observacion, fecha_registro) VALUES ( :1, :2, :3, :4, now())`;

        const query_0 = knex.raw(sql, { 1: obj.doc_tmp_id, 2: obj.usuario_id, 3: obj.bodega_doc_id, 4: obj.observacion });


        console.log("consulta en ingresar_movimiento_bodega_temporal -->>>> ---->>>>", query_0.toString());
        const query = await query_0;
        return query;
    }

    /**
     *
     * @param obj array {usuario_id,doc_tmp_id,sw_costo_manual,concepto_egreso_id,tipo_id_tercero,tercero_id }
     * @returns
     */
    async generarMovimientoConceptoEgresoTmp(obj) {

        var sql = `insert into
        inv_bodegas_movimiento_tmp_conceptos_egresos (usuario_id, doc_tmp_id, sw_costo_manual, concepto_egreso_id, tipo_id_tercero, tercero_id )
        values(:1, :2, :3, :4, :5, :6)`;

        const query_0 = knex.raw(sql, { 1: obj.usuario_id, 2: obj.doc_tmp_id, 3: obj.sw_costo_manual, 4: obj.concepto_egreso_id, 5: obj.tipo_id_tercero, 6: obj.tercero_id });


        console.log("consulta en ingresar_movimiento_bodega_temporal -->>>> ---->>>>", query_0.toString());
        const query = await query_0;
        return query;
    }

    /**
     * consulta los item del temporal del movimiento de bodega para saber si el item nuevo ya existe en este temporal
     * @param parametros que contiene los sigientes parametros:
     * empresaId, doc_tmp_id, centroUtilidadId, bodegaId, codigo_producto y lote
     * lote contiene los suguientes campos: lote y Fecha_Vencimiento
     * @returns lista de los item consultados
     */
    async consultarItem(parametros) {
        try {
            console.log("esperemos llegar aqui >>> ", parametros);

            var sql = `select * from inv_bodegas_movimiento_tmp_d where
            empresa_id = :1
            and doc_tmp_id = :2
            and centro_utilidad = :3
            and bodega = :4
            and codigo_producto = :5
            and lote = :6
            and fecha_vencimiento = :7`;

            const query_0 = knex.raw(sql, { 1: parametros.empresaId, 2: parametros.doc_tmp_id, 3: parametros.centroUtilidadId, 4: parametros.bodegaId, 5: parametros.codigo_producto, 6: parametros.lote.lote, 7: parametros.lote.fecha_vencimiento });

            console.log("consulta en consultarItem >>> ", query_0.toString());
            const query = await query_0;
            return query;


        } catch (error) {
            console.log("error sql >>>>>>>>>>>>>>>> ", error);

        }
    }
    /**
         * Consulta SQL para guardar los productos en temporal de movimiento de bodega
         * @param parametros array que contiene los campos
         * (empresaId, doc_tmp_id, centroUtilidadI bodegaId, codigo_producto lote.lote, lote.Fecha_Venc lote.Cantidad, usuarioId, disponibley total_costo)
         * @returns producto guardado en el temporal del movimiento bodega
         */
    async guardarItemE007(parametros) {

        console.log("parametros en guardarItemE007 >>> ", parametros);

        try {
            var sql = `insert into
        "inv_bodegas_movimiento_tmp_d" (
            "empresa_id",
            "doc_tmp_id",
            "centro_utilidad",
            "bodega",
            "codigo_producto",
            "lote",
            "fecha_vencimiento",
            "cantidad",
            "usuario_id",
            "cantidad_sistema",
            "total_costo"
        )
    values(
        :1, :2, :3, :4, :5, :6, :7, :8, :9, :10, :11
    )`
            const query_0 = knex.raw(sql, {

                1: parametros.empresaId,
                2: parametros.doc_tmp_id,
                3: parametros.centroUtilidadId,
                4: parametros.bodegaId,
                5: parametros.codigo_producto,
                6: parametros.lote.lote,
                7: parametros.lote.fecha_vencimiento,
                8: parametros.lote.Cantidad,
                9: parametros.usuarioId,
                10: parametros.disponible,
                11: parametros.total_costo
            });

            console.log("consulta en guardarItemE007 >>> ", query_0.toString());

            const query = await query_0;
            return query;
        } catch (error) {
            console.log("parametros en guardarItemE007 >>> ", parametros);

            console.log("error sql >>>>>>>>>>>>>>>> ", error);
            return error;

        }
    }

    /**
     * Consulta SQL para eliminar los productos de temporal de movimiento de bodega
     * @param obj array que contiene los campos doc_tmp_id, usuario_id y item_id
     * @returns # de registros eliminados del temporal del movimiento bodega
     */
    async eliminarItem(obj, transaccion = null) {
        var sql = `delete from inv_bodegas_movimiento_tmp_d
        where
            doc_tmp_id = :1
            and usuario_id = :2
            and item_id = :3`;


        var query = knex.raw(sql, { 1: obj.doc_tmp_id, 2: obj.usuarioId, 3: obj.item_id });


        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de eliminarItem ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el item.', null, null, transaccion);
    }

    /**
     * Obtiene la lista de los productos guardados en el temporal del documento
     * @param obj array que contiene los campos doc_tmp_id y usuario_id
     * @returns lista de los productos guardados en el temporal del documento
     */
    async listarProductosAdd(obj, transaccion = null) {
        var sql = ` select
                        "invD"."item_id",
                        "invD"."codigo_producto",
                        "invD"."total_costo",
                        "invenPro"."tipo_producto_id",
                        fc_descripcion_producto("invD"."codigo_producto") as descripcion,
                        "invD"."cantidad",
                        "invD"."fecha_vencimiento",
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

        var query = knex.raw(sql, { 1: obj.doc_tmp_id, 2: obj.usuarioId });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de listarProductosAdd ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });

        // const query_0 = knex.raw(sql, {1: obj.doc_tmp_id, 2: obj.usuarioId});
        // console.log("consulta en listarProductosAdd -->>>> ---->>>>", query_0.toString());
        // const query = await query_0;
        // return query;
    }

    /**
     * consulta SQL el cual otiene la cebacera del temporal del movimiento de bodega
     * @param obj array que contiene los campos doc_tmp_id y usuario_id
     * @returns array de la cebacera del documento temporal
     */
    async consultarDocumentoBodegaTemporal(obj) {
        var sql = `SELECT
                    t.*,
                    c.inv_tipo_movimiento as tipo_movimiento,
                    b.tipo_doc_general_id as tipo_doc_bodega_id,
                    c.descripcion as tipo_clase_documento,
                    b.prefijo,
                    b.descripcion,
                    a.documento_id,
                    a.empresa_id,
                    a.centro_utilidad,
                    a.bodega
                FROM inv_bodegas_movimiento_tmp t
                INNER JOIN inv_bodegas_documentos a ON t.bodegas_doc_id = a.bodegas_doc_id
                INNER JOIN documentos b ON a.empresa_id = b.empresa_id AND a.documento_id = b.documento_id
                INNER JOIN tipos_doc_generales c ON b.tipo_doc_general_id = c.tipo_doc_general_id
                WHERE doc_tmp_id = :1 AND usuario_id = :2;`

        const query_0 = knex.raw(sql, { 1: obj.doc_tmp_id, 2: obj.usuarioId });
        console.log("consulta en consultar_documento_bodega_temporal -->>>> ---->>>>", query_0.toString());
        const query = await query_0;
        return query;

    }

    /**
     * consulta SQL el cual otiene el detalle del temporal del movimiento de bodega
     * @param obj array que contiene los campos doc_tmp_id y usuario_id
     * @returns array del detalle del documento temporal
     */
    async consultarDetalleMovimientoBodegaTemporal(docTmpId, usuarioId) {
        var sql = `select
                    b.item_id,
                    b.doc_tmp_id,
                    b.empresa_id,
                    b.centro_utilidad as centro_utilidad_id,
                    b.bodega as bodega_id,
                    b.codigo_producto,
                    fc_descripcion_producto(b.codigo_producto) as descripcion_producto,
                    b.cantidad :: integer as cantidad_ingresada,
                    b.porcentaje_gravamen,
                    b.total_costo,
                    to_char(b.fecha_vencimiento, 'dd-mm-yyyy') as fecha_vencimiento,
                    b.fecha_vencimiento::varchar as fv,
                    b.lote,
                    b.local_prod,
                    b.observacion_cambio,
                    b.valor_unitario,
                    b.total_costo_pedido,
                    b.sw_ingresonc,
                    b.item_id_compras,
                    b.prefijo_temp,
                    b.lote_devuelto,
                    b.cantidad_sistema,
                    b.auditado,
                    c.codigo_barras,
                    b.numero_caja,
                    c.porc_iva as porcentaje_gravament,
                    a.usuario_id
                from
                    inv_bodegas_movimiento_tmp a
                    inner join inv_bodegas_movimiento_tmp_d b on a.doc_tmp_id = b.doc_tmp_id
                    and a.usuario_id = b.usuario_id
                    inner join inventarios_productos c on b.codigo_producto = c.codigo_producto
                where
                    a.doc_tmp_id = :1
                    and a.usuario_id = :2 `

        const query_0 = knex.raw(sql, { 1: docTmpId, 2: usuarioId });
        console.log("consulta en consultar_detalle_movimiento_bodega_temporal -->>>> ---->>>>", query_0.toString());
        let result = await this.Glb.builderSelectResponse(query_0, true);
        return this.Glb.checkQueryAll(result);
    }

    /**
     * obtiene el prefijo y la numeracion del documento solicitado
     * @param empresa_id en la que se realizo el documento
     * @param documento_id id del documento
     * @returns el prefijo y la numeracion del documento
     */
    async obtener_numeracion_documento(empresa_id, documento_id) {

        var sql = `SELECT prefijo, numeracion FROM documentos WHERE  empresa_id = :1 AND documento_id = :2;`;
        const query_0 = knex.raw(sql, { 1: empresa_id, 2: documento_id });
        console.log("consulta en obtener_numeracion_documento -->>>> ---->>>>", query_0.toString());
        const query = await query_0;
        return query;
    }

    /**
     *
     * @param empresa_id en la que se realizo el documento
     * @param documento_id id del documento
     * @returns # de registros que se actualizaron
     */
    async actualizar_numeracion_documento(empresa_id, documento_id, transaccion: any = null) {
        var sql = `UPDATE documentos SET numeracion = numeracion + 1 WHERE empresa_id = :1 AND  documento_id = :2 ;`;
        const query = knex.raw(sql, { 1: empresa_id, 2: documento_id });
        console.log("consulta en obtener_numeracion_documento -->>>> ---->>>>", query.toString());

        if (transaccion)
            query.transacting(transaccion);
        return await this.Glb.builderSelectResponse(query, false, transaccion);

    }

    /**
     * guarda el documento en la tabla inv_bodegas_movimiento
     * @param documento_idid del documento que se creo
     * @param empresa_id empresa donde se registro el documento
     * @param centro_utilidad centro de utilidad donde se registro el documento
     * @param bodega bodega donde se registro el documento
     * @param prefijo prefijo del documento
     * @param numero numero del documento
     * @param observacion
     * @param usuario_id id del usuario quien registro el documento
     * @returns # de registros insertados
     */
    async ingresar_movimiento_bodega(documento_id, empresa_id, centro_utilidad, bodega, prefijo, numero, observacion, usuario_id, transaccion: any = null) {

        console.log(`documento_id: ${documento_id}, empresa_id: ${empresa_id}, centro_utilidad: ${centro_utilidad}, bodega: ${bodega}, prefijo: ${prefijo}, numero: ${numero}, observacion: ${observacion}, usuario_id: ${usuario_id}`);

        var sql = `INSERT INTO
                    inv_bodegas_movimiento(
                    documento_id,
                    empresa_id,
                    centro_utilidad,
                    bodega,
                    prefijo,
                    numero,
                    observacion,
                    sw_estado,
                    usuario_id,
                    fecha_registro,
                    abreviatura
                    )
                VALUES
                (:1, :2, :3, :4, :5, :6, :7, '1', :8, NOW(), NULL); `;

        const query_0 = knex.raw(sql, { 1: documento_id, 2: empresa_id, 3: centro_utilidad, 4: bodega, 5: prefijo, 6: numero, 7: observacion, 8: usuario_id });
        console.log("consulta en obtener_numeracion_documento -->>>> ---->>>>", query_0.toString());

        if (transaccion)
            query_0.transacting(transaccion);
        return await this.Glb.builderSelectResponse(query_0, false, transaccion);
    }


    async agregarMovimientoConceptoEgreso(parametros, transaccion: any = null) {
        console.log("parametros en agregarMovimientoConceptoEgreso >>> ", parametros);

        var sql = `insert into
                    inv_bodegas_movimiento_conceptos_egresos (
                    concepto_egreso_id,
                    departamento,
                    empresa_id,
                    numero,
                    prefijo,
                    sw_costo_manual,
                    tercero_id,
                    tipo_id_tercero
                    )
                values
                    (
                        :1, :2, :3, :4, :5, :6, :7, :8
                     )`;

        const query = knex.raw(sql, { 1: parametros.concepto_egreso_id, 2: parametros.departamento, 3: parametros.empresa_id, 4: parametros.numeracion_documento, 5: parametros.prefijo_documento, 6: parametros.sw_costo_manual, 7: parametros.tercero_id, 8: parametros.tipo_id_tercero });
        if (transaccion)
            query.transacting(transaccion);
        console.log("consulta en agregarMovimientoConceptoEgreso >>> ", query.toString());

        return await this.Glb.builderSelectResponse(query, false, transaccion);
    }

    async agregardocumento_d(parametros, transaccion: any = null) {

        try {
            var sql = `  INSERT INTO
                    inv_bodegas_movimiento_d (
                        empresa_id,
                        prefijo,
                        numero,
                        centro_utilidad,
                        bodega,
                        codigo_producto,
                        cantidad,
                        porcentaje_gravamen,
                        total_costo,
                        fecha_vencimiento,
                        lote,
                        observacion_cambio,
                        total_costo_pedido,
                        valor_unitario,
                        cantidad_sistema,
                        numero_caja,
                        tipo_caja
                    )
                    SELECT
                        :3 AS empresa_id,
                        :4 AS prefijo,
                        :5 AS numeracion,
                        a.centro_utilidad,
                        a.bodega,
                        a.codigo_producto,
                        a.cantidad,
                        a.porcentaje_gravamen,
                        a.total_costo,
                        a.fecha_vencimiento,
                        a.lote,
                        a.observacion_cambio,
                        a.total_costo_pedido,
                        (a.total_costo / a.cantidad) as valor_unitario,
                        COALESCE(a.cantidad_sistema, 0) AS cantidad_sistema,
                        a.numero_caja,
                        a.tipo_caja
                    FROM
                        inv_bodegas_movimiento_tmp_d a
                        inner join inventarios_productos b on a.codigo_producto = b.codigo_producto
                        inner join unidades c on b.unidad_id = c.unidad_id
                    WHERE
                        a.doc_tmp_id = :1
                        AND a.usuario_id = :2;`

            const query = knex.raw(sql, { 1: parametros.doc_tmp_id, 2: parametros.usuarioId, 3: parametros.empresa_id, 4: parametros.prefijo_documento, 5: parametros.numeracion_documento });

            if (transaccion)
                query.transacting(transaccion);

            console.log("consulta en agregardocumento_d >>> ", query.toString());
            return await this.Glb.builderSelectResponse(query, false, transaccion);
        } catch (error) {
            console.log("error >>>>>>>>>>>>>>>>>>>>>>>>>> ", error);
            return { error: true, payload: error }
        }
    }

    async eliminarMovimientoConceptoEgreso(parametros, transaccion: any = null) {
        var query = knex('inv_bodegas_movimiento_tmp_conceptos_egresos')
            .where('doc_tmp_id', parametros.doc_tmp_id)
            .andWhere('usuario_id', parametros.usuarioId)
            .del();

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de eliminarMovimientoConceptoEgreso ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, false, transaccion);
        return this.Glb.query({ result, transaccion });

    }



    async deleteDocumentoTemporal(parametros: any, transaccion = null) {


        var query = knex('inv_bodegas_movimiento_tmp')
            .where('doc_tmp_id', parametros.doc_tmp_id)
            .andWhere('usuario_id', parametros.usuarioId)
            .del();

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de deleteDocumentoTemporal ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, false, transaccion);
        // return this.Glb.checkQueryAll(result, 'Error al eliminar el temporal (inv_bodegas_movimiento_tmp)', null, null, transaccion);
        return this.Glb.query({ result, transaccion });

    }

    async getDoc(parametros, transaccion: any = null) {
        try {
            var sql = `select
            y.documento_id,
            y.empresa_id,
            y.centro_utilidad,
            y.bodega,
            y.prefijo,
            y.numero,
            y.observacion,
            y.sw_estado,
            y.usuario_id,
            y.fecha_registro,
            y.total_costo,
            y.abreviatura,
            y.empresa_destino,
            y.sw_verificado,
            y.porcentaje_rtf,
            y.porcentaje_ica,
            y.porcentaje_reteiva,
            y.tipo_movimiento,
            y.tipo_doc_bodega_id,
            y.tipo_clase_documento,
            y.descripcion,
            list(y.obs_pedido) as obs_pedido,
            e.razon_social,
            c.descripcion as centro_utilidad,
            f.descripcion as bodega,
            nombre,
            l.centro_utilidad_destino,
            l.bodega_destino,
           	case
           		when l.fecha_confirmacion is null then 'SIN CONFIRMAR'
           		else 'COMFIRMADO'
           	end as comfirmacion,
            m.descripcion as nombre_bodega_destino,
            EXTRACT(DAY FROM y.fecha_registro) as dia_fecha_registro,
            EXTRACT(MONTH FROM y.fecha_registro) as mes_fecha_registro,
            EXTRACT(YEAR FROM y.fecha_registro) as ano_fecha_registro
        from
            (
                (
                    SELECT
                        m.*,
                        c.inv_tipo_movimiento as tipo_movimiento,
                        b.tipo_doc_general_id as tipo_doc_bodega_id,
                        c.descripcion as tipo_clase_documento,
                        b.descripcion,
                        vop.observacion as obs_pedido
                    FROM
                        inv_bodegas_movimiento as m
                        JOIN inv_bodegas_documentos as a ON a.documento_id = m.documento_id
                        AND a.empresa_id = m.empresa_id
                        AND a.centro_utilidad = m.centro_utilidad
                        AND a.bodega = m.bodega
                        JOIN documentos as b ON b.documento_id = a.documento_id
                        AND b.empresa_id = a.empresa_id
                        JOIN tipos_doc_generales as c ON c.tipo_doc_general_id = b.tipo_doc_general_id
                        left join inv_bodegas_movimiento_despachos_clientes as dc ON m.empresa_id = dc.empresa_id
                        AND m.prefijo = dc.prefijo
                        AND m.numero = dc.numero
                        Left JOIN ventas_ordenes_pedidos vop ON dc.pedido_cliente_id = vop.pedido_cliente_id
                    WHERE
                        m.empresa_id = :1
                        AND m.prefijo = :2
                        AND m.numero = :3
                )
                UNION
                (
                    SELECT
                        m.*,
                        c.inv_tipo_movimiento as tipo_movimiento,
                        b.tipo_doc_general_id as tipo_doc_bodega_id,
                        c.descripcion as tipo_clase_documento,
                        b.descripcion,
                        sp.observacion as obs_pedido
                    FROM
                        inv_bodegas_movimiento as m
                        JOIN inv_bodegas_documentos as a ON a.documento_id = m.documento_id
                        AND a.empresa_id = m.empresa_id
                        AND a.centro_utilidad = m.centro_utilidad
                        AND a.bodega = m.bodega
                        JOIN documentos as b ON b.documento_id = a.documento_id
                        AND b.empresa_id = a.empresa_id
                        JOIN tipos_doc_generales as c ON c.tipo_doc_general_id = b.tipo_doc_general_id
                        Left join inv_bodegas_movimiento_despachos_farmacias as df on m.empresa_id = df.empresa_id
                        AND m.prefijo = df.prefijo
                        AND m.numero = df.numero
                        left JOIN public.solicitud_productos_a_bodega_principal as sp ON df.solicitud_prod_a_bod_ppal_id = sp.solicitud_prod_a_bod_ppal_id
                    WHERE
                        m.empresa_id = :1
                        AND m.prefijo = :2
                        AND m.numero = :3
                )
            ) as y
            inner join empresas as e on (y.empresa_id = e.empresa_id)
            inner join centros_utilidad as c on (
                c.empresa_id = y.empresa_id
                and c.centro_utilidad = y.centro_utilidad
            )
            inner join bodegas as f on (
                y.empresa_id = f.empresa_id
                and y.centro_utilidad = f.centro_utilidad
                and f.bodega = y.bodega
            )
            inner join system_usuarios k on (k.usuario_id = y.usuario_id)
            left join inv_bodegas_movimiento_traslados l on (
            	y.empresa_id = l.empresa_id
            	and y.prefijo = l.prefijo
            	and y.numero = l.numero
            )
            left join bodegas as m on (
                l.empresa_id = m.empresa_id
                and l.centro_utilidad_destino = m.centro_utilidad
                and l.bodega_destino = m.bodega
            )
            group by 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 23, 24, 25, 26, 27, 28, 29, 30;`

            const query = knex.raw(sql, { 1: parametros.empresa_id || parametros.empresaId, 2: parametros.prefijo, 3: parametros.numero });

            if (transaccion) query.transacting(transaccion);
            console.log("\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\nconsulta en getDoc >>> ", query.toString());
            return await this.Glb.builderSelectResponse(query, false, transaccion);
        } catch (error) {
            console.log("error >>>>>>>>>>>>>>>>>>>>>>>>>> ", error);
            return { error: true, payload: error }
        }

    }


    async consultar_detalle_documento(parametros, transaccion: any = null) {
        console.log("PARAMETRO DETALLES DE DOCUMENTOS---------------------------",parametros)

        var empresa = parametros.empresaId || parametros.empresa_id;
        var sql = `select
            "a"."codigo_producto",
            "a"."lote",
            "a"."cantidad"::integer,
            "a"."cantidad_sistema"::integer,
            ABS(FLOOR("a"."cantidad_sistema" - "a"."cantidad")) AS diferencia,
            to_char("a"."fecha_vencimiento",
                    'dd-mm-yyyy') as fecha_vencimiento,
            fc_descripcion_producto("b"."codigo_producto") as nombre,
            "a"."total_costo",
            "a"."valor_unitario",
            "a"."observacion_cambio",
            "a"."porcentaje_gravamen",
            "a".valor_unitario * (("a".porcentaje_gravamen/100)+1) * "a".cantidad as valor_total_producto,
            "ip"."descripcion",
            "clas"."descripcion" as laboratorio,
            (coalesce(ip.contenido_unidad_venta, '') || ' ' || coalesce(uni.descripcion, '') || ' | ' || coalesce(ipre.descripcion, '') || ' X ' || coalesce(ip.cantidad, '')) as presentacion,
            STRING_AGG(param.torre, ', ') as torre,
            STRING_AGG(param.picking, ', ') as picking
        from
            "inv_bodegas_movimiento_d" as "a"
        inner join
                    "inventarios_productos" as "b"
                        on
            "a"."codigo_producto" = "b"."codigo_producto"
        left join
                    "param_torreproducto" as "param"
                        on
            "param"."codigo_producto" = "a"."codigo_producto"
            and "param"."empresa_id" = "a"."empresa_id"
        left join
                    "inventarios_productos" as "ip" on
            "ip"."codigo_producto" = "b"."codigo_producto"
        left join unidades uni on
            (ip.unidad_id = uni.unidad_id)
        left join inv_presentacioncomercial ipre on
            (ip.presentacioncomercial_id = ipre.presentacioncomercial_id)
        join inv_subclases_inventarios subcla on
            (ip.grupo_id = subcla.grupo_id)
            and (ip.clase_id = subcla.clase_id)
            and (ip.subclase_id = subcla.subclase_id)
        join inv_clases_inventarios clas on
            (subcla.grupo_id = clas.grupo_id)
            and (subcla.clase_id = clas.clase_id)
        where
            "a"."empresa_id" = '${empresa}'
            and "a"."prefijo" = '${parametros.prefijo}'
            and "a"."numero" = '${parametros.numero}'
        group by
            1,
            2,
            3,
            4,
            5,
            6,
            7,
            8,
            9,
            10,
            11,
            valor_total_producto,
            ip.descripcion,
            ip.contenido_unidad_venta,
            uni.descripcion,
            ipre.descripcion,
            ip.cantidad,
            clas.descripcion
        order by
           7, torre asc
            `;

        const query = knex.raw(sql, {});

        if (transaccion)
            query.transacting(transaccion);
        console.log("consulta en consultar_detalle_documento >>>  -----------------", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al obtener el detalle del documento.', null, null, transaccion);


    }

    async listarProveedores(obj: any) {

        let and = ''
        let where = ''

        if (obj.codigoProveedorId != undefined) {
            and = `and b.codigo_proveedor_id = ${obj.codigoProveedorId}`
        } else {
            where = `where
            a.tipo_id_tercero ilike '%${obj.terminoBusqueda}%'
            or a.tercero_id ilike '%${obj.terminoBusqueda}%'
            or a.nombre_tercero ilike '%${obj.terminoBusqueda}%'
            or a.direccion ilike '%${obj.terminoBusqueda}%'
            or a.telefono ilike '%${obj.terminoBusqueda}%'`
        }

        let sql = `select
                b.codigo_proveedor_id as id,
                a.tipo_id_tercero,
                a.tercero_id,
                a.nombre_tercero as nombre_proveedor,
                a.direccion,
                a.telefono,
                a.tipo_id_tercero || ' ' || a.tercero_id || ' - ' || a.nombre_tercero as descripcion
            from
                terceros a
            inner join terceros_proveedores b on
                a.tipo_id_tercero = b.tipo_id_tercero
                and a.tercero_id = b.tercero_id
                and b.empresa_id = '${obj.empresaId}'
            ${and}
            ${where}
            order by
                4`

        let query = knex.raw(sql)

        let result = await this.Glb.builderSelectResponse(query);
        console.log("listarProveedores Query ---------------------------------- "/*, result.toString()*/);
        return this.Glb.checkQueryAll(result);
    }

    async listarProductosParaAsignar(obj: any) {

        console.log("listarProductosParaAsignar --------- ", obj);


        let sqlAdd = ''
        let sqlTipoC = ''

        if (!this.Glb.isEmpty(obj.laboratorio)) {
            sqlAdd = `and "fabricante_id" = '${obj.laboratorio}'`
        }

        if (obj.tipoBusqueda == 1) {
            sqlTipoC = `"c"."descripcion" ilike '%${obj.terminoBusqueda}%'`
        }
        if (obj.tipoBusqueda == 2) {
            sqlTipoC = `"c"."codigo_producto" = '${obj.terminoBusqueda}'`
        }


        let sql = `select
                distinct c.codigo_producto,
                fc_descripcion_producto(c.codigo_producto) as descripcion,
                c.porc_iva,
                u.unidad_id,
                CASE
                    WHEN cd.item_id is not null
                    or prodfoc.item_id is not null  THEN '1'
                    ELSE '0'
                END as orden,
                CASE
                    WHEN prodfoc.item_id is not null THEN '1'
                    ELSE '0'
                END as foc
            from
                "inventarios_productos" as "c"
            inner join
                "unidades" as "u"
                    on "c"."unidad_id" = "u"."unidad_id"
            left join
                "compras_ordenes_pedidos_detalle" as "cd"
                    on "cd"."orden_pedido_id" = ${obj.ordenPedidoId}
                    and "cd"."codigo_producto" = "c"."codigo_producto"
            left join
                "compras_ordenes_pedidos_productosfoc" as "prodfoc"
                    on "cd"."orden_pedido_id" = "prodfoc"."orden_pedido_id"
                    and "cd"."codigo_producto" = "prodfoc"."codigo_producto"
                    and prodfoc.empresa_id = '${obj.empresaId}'
                    and prodfoc.centro_utilidad = '${obj.centroUtilidadId}'
                    and prodfoc.bodega = '${obj.bodegaId}'
                    and prodfoc.sw_autorizado = '0'
                    and "prodfoc"."doc_tmp_id" = ${obj.docTmpId}
            where
                "c"."estado" = '1'
                and (
                    ${sqlTipoC}
                    ${sqlAdd}
                )
                and substring(c.codigo_producto
            from
                1 for 2) <> 'FO'`

        let query = knex.raw(sql)
        let result = await this.Glb.builderSelectResponse(query);
        console.log("listarProductosParaAsignar Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.checkQueryAll(result);

    }


    async listarProductosPorAutorizar(obj: any) {

        let sql = `select
                *
            from
                (select
                    "c"."codigo_producto",
                    "c"."doc_tmp_id",
                    "c"."empresa_id",
                    "c"."centro_utilidad",
                    "c"."bodega",
                    "c"."orden_pedido_id",
                    "c"."usuario_id",
                    "c"."justificacion_ingreso",
                    "c"."fecha_ingreso",
                    "c"."cantidad",
                    "c"."lote",
                    to_char("c"."fecha_vencimiento", 'dd-mm-yyyy') as fecha_vencimiento,
                    "c"."porcentaje_gravamen",
                    "c"."total_costo",
                    "c"."local_prod",
                    "c"."sw_autorizado",
                    "c"."item_id",
                    "c"."valor_unitario_compra",
                    "c"."valor_unitario_factura",
                    fc_descripcion_producto(c.codigo_producto) as descripcion,
                    "b"."nombre",
                    0 as iva
                from
                    "inventarios_productos" as "a"
                inner join
                    "compras_ordenes_pedidos_productosfoc" as "c"
                        on "a"."codigo_producto" = "c"."codigo_producto"
                inner join
                    "system_usuarios" as "b"
                        on "c"."usuario_id" = "b"."usuario_id") as "d"
            where
                "d"."empresa_id" = '${obj.empresaId}'
                and "d"."orden_pedido_id" = '${obj.ordenPedidoId}'
                and "d"."sw_autorizado" = '0'`

        let query = knex.raw(sql)
        let result = await this.Glb.builderSelectResponse(query);
        // console.log("listarProductosPorAutorizar Query ---------------------------------- ", query.toString());
        return this.Glb.checkQueryAll(result);
    }

    async listarGetDocTemporal(obj: any, transaccion = null) {

        let sql = `select
                *
            from
                (select
                    "a"."usuario_id",
                    "a"."doc_tmp_id",
                    "a"."bodegas_doc_id",
                    "a"."observacion",
                    "a"."fecha_registro",
                    "a"."abreviatura",
                    "a"."empresa_destino",
                    "b"."orden_pedido_id",
                    "f"."documento_id",
                    "f"."empresa_id",
                    "f"."centro_utilidad",
                    "f"."bodega",
                    "e"."tipo_id_tercero",
                    "e"."tercero_id",
                    "e"."nombre_tercero",
                    CASE
                        WHEN d.sw_rtf = '1' THEN d.porcentaje_rtf::float
                        ELSE 0
                    END as porcentaje_rtf,
                    CASE
                        WHEN d.sw_ica = '1' THEN d.porcentaje_ica::float
                        ELSE 0
                    END as porcentaje_ica,
                    CASE
                        WHEN                             d.sw_reteiva = '1'
                        AND f.documento_id NOT IN (81,
                        79,
                        333)                         THEN                             d.porcentaje_reteiva::float
                        ELSE                             0
                    END as porcentaje_reteiva,
                    CASE
                        WHEN d.sw_cree = '1' THEN d.porcentaje_cree::float
                        ELSE 0
                    END as porcentaje_cree,
                    case
                        when vcc.tercero_id is not null then 2
                        when b.farmacia is not null then 3
                        else 1
                    end as tipo_ingreso,
                    "b"."contrato_id_legalizacion",
                    vcc.tipo_id_tercero as cot_tipo_id_tercero,
                    vcc.tercero_id as cot_tercero_id,
                    (select
                        ip.tipo_producto_id
                    from
                        compras_ordenes_pedidos_detalle cop
                    inner join
                        inventarios_productos ip
                            on ip.codigo_producto = cop.codigo_producto
                    where
                        cop.orden_pedido_id = b.orden_pedido_id limit 1) as tipo_prodcuto,
                    "b"."multiple",
                    "b"."farmacia" as "ped_farmacia"
                from
                    "inv_bodegas_movimiento_tmp" as "a"
                inner join
                    "inv_bodegas_movimiento_tmp_ordenes_compra" as "b"
                        on "b"."usuario_id" = "a"."usuario_id"
                        and "b"."doc_tmp_id" = "a"."doc_tmp_id"
                inner join
                    "compras_ordenes_pedidos" as "c"
                        on "b"."orden_pedido_id" = "c"."orden_pedido_id"
                inner join
                    "terceros_proveedores" as "d"
                        on "c"."codigo_proveedor_id" = "d"."codigo_proveedor_id"
                inner join
                    "terceros" as "e"
                        on "d"."tipo_id_tercero" = "e"."tipo_id_tercero"
                        and "d"."tercero_id" = "e"."tercero_id"
                inner join
                    "inv_bodegas_documentos" as "f"
                        on "f"."bodegas_doc_id" = "a"."bodegas_doc_id"
                left join
                    "vnts_contratos_clientes" as "vcc"
                        on "vcc"."contrato_cliente_id" = "b"."contrato_id_legalizacion"
                    ) as "a"
            where
                "a"."usuario_id" = '${obj.usuarioId}'
                and "a"."orden_pedido_id" = '${obj.ordenPedidoId}'`

        let query = knex.raw(sql);
        if (transaccion) query.transacting(transaccion);
        console.log("listarGetDocTemporal Query ---------------------------------- "/*, query.toString()*/);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async isExistenciaEnBodegaDestino(obj, transaccion = null) {
        let sql = `select
                *
            from
                "existencias_bodegas" as "a"
            where
                "a"."codigo_producto" = '${obj.codProducto}'
                and "a"."empresa_id" = '${obj.empresaId}'
                and "a"."centro_utilidad" = '${obj.centroUtilidadId}'
                and "a"."bodega" = '${obj.bodegaId}'`

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        // console.log("\n\nQuery de isExistenciaEnBodegaDestino ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'El producto ' + obj.codProducto + ' no se encuentra en existencias_bodegas', null, null, transaccion);
    }

    async insertItemFOC(obj: any, transaccion = null) {
        let sql = `insert
            into
                "compras_ordenes_pedidos_productosfoc"
                ("bodega", "cantidad", "centro_utilidad", "codigo_producto", "doc_tmp_id", "empresa_id", "fecha_ingreso", "fecha_vencimiento",
                "item_id", "justificacion_ingreso", "lote", "orden_pedido_id", "porcentaje_gravamen", "total_costo", "usuario_id",
                "valor_unitario_compra", "valor_unitario_factura", local_prod)
            values ('${obj.bodegaId}','${obj.cantidad}', '${obj.centroUtilidadId}', '${obj.codProducto}', '${obj.docTmpId}', '${obj.empresaId}', '${obj.fechaIngreso}',
                '${obj.fechaVencimiento}', '${obj.itemId}', '${obj.justificacionIngreso}', '${obj.lote}', '${obj.ordenPedidoId}', '${obj.porcentajeGravamen}', '${obj.totalCosto}',
                '${obj.usuarioId}', '${obj.valorUnitarioCompra}', '${obj.valorUnitarioFactura}', '')`


        let query = knex.raw(sql)
        // if (transaccion)
        //     query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, false);
        return this.Glb.checkQueryAll(result, 'Error al insertar producto ' + obj.codProducto);
    }

    async deleteProductoMovTem(obj: any, transaccion = null) {
        let sql = `delete
            from
                inv_bodegas_movimiento_tmp_d
            where
                item_id = '${obj.itemId}'`

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        console.log("deleteProductoMovTem Query ---------------------------------- ", query.toString());
        // return this.Glb.checkQueryAll(result, 'Error al eliminar el movimiento del producto', null, null, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async deleteItemProductoFOC(obj: any, transaccion = null) {

        let sqlAdd = ''

        if (obj.tipoDelete === 1) {
            sqlAdd = `and codigo_producto = '${obj.codProducto}'`
        } else {
            sqlAdd = ''
        }

        let sql = `delete
            from
                public.compras_ordenes_pedidos_productosfoc
            where
                item_id = '${obj.itemId}'
                ${sqlAdd}`

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        console.log("deleteItemProductoFOC Query ---------------------------------- ", query.toString());
        // return this.Glb.checkQueryAll(result, 'Error al eliminar el producto', null, null, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async deleteDocTemporal(obj: any, transaccion = null) {
        let sql = `delete
            from
                public.inv_bodegas_movimiento_tmp
            where
                usuario_id = ${obj.usuarioId}
                and doc_tmp_id = ${obj.docTmpId};`

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // console.log("deleteDocTemporal Query ---------------------------------- ", query.toString());
        return this.Glb.query({ result, transaccion });
    }

    async newDocTemp(obj: any, transaccion = null) {
        obj.observacion = ('observacion' in obj) ? obj.observacion : '';

        // let sql = `INSERT INTO inv_bodegas_movimiento_tmp
        //         (doc_tmp_id, usuario_id, bodegas_doc_id, fecha_registro, observacion)
        //     VALUES ( (SELECT (COALESCE(MAX(doc_tmp_id),0) + 1) as doc_tmp_id FROM inv_bodegas_movimiento_tmp),${obj.usuarioId}, ${obj.bodegasDocId}, now(), ' ${obj.observacion}') returning doc_tmp_id`

        let sql = '';
        if (obj.centroSeleccionado && obj.bodegaSeleccionada) {
            // SQL con los campos adicionales
            sql = `INSERT INTO inv_bodegas_movimiento_tmp
                    (doc_tmp_id, usuario_id, bodegas_doc_id, fecha_registro, observacion, empresa_destino, centro_utilidad_destino, bodega_destino)
                VALUES (
                    (SELECT (COALESCE(MAX(doc_tmp_id), 0) + 1) as doc_tmp_id FROM inv_bodegas_movimiento_tmp),
                    ${obj.usuarioId},
                    ${obj.bodegasDocId},
                    now(),
                    '${obj.observacion}',
                    '${obj.empresaId}',
                    '${obj.centroSeleccionado}',
                    '${obj.bodegaSeleccionada}'
                ) returning doc_tmp_id`;
        } else {
            // SQL original
            sql = `INSERT INTO inv_bodegas_movimiento_tmp
                    (doc_tmp_id, usuario_id, bodegas_doc_id, fecha_registro, observacion)
                VALUES (
                    (SELECT (COALESCE(MAX(doc_tmp_id), 0) + 1) as doc_tmp_id FROM inv_bodegas_movimiento_tmp),
                    ${obj.usuarioId},
                    ${obj.bodegasDocId},
                    now(),
                    '${obj.observacion}'
                ) returning doc_tmp_id`;
        }

        // let columns = ['doc_tmp_id', 'usuario_id', 'bodegas_doc_id', 'fecha_registro', 'observacion'];
        // let values = [
        //     `(SELECT (COALESCE(MAX(doc_tmp_id),0) + 1) as doc_tmp_id FROM inv_bodegas_movimiento_tmp)`,
        //     obj.usuarioId,
        //     obj.bodegasDocId,
        //     'now()',
        //     `'${obj.observacion}'`
        // ];

        // // Agregar columnas y valores adicionales si existen en obj
        // if ('centroSeleccionado' in obj && 'bodegaSeleccionada' in obj) {
        //     columns.push('empresa_destino', 'centro_utilidad_destino', 'bodega_destino');
        //     values.push(
        //         `'${obj.empresaId}'`,
        //         `'${obj.centroSeleccionado}'`,
        //         `'${obj.bodegaSeleccionada}'`
        //     );
        // }

        // // Construir la consulta SQL
        // let sql = `INSERT INTO inv_bodegas_movimiento_tmp (${columns.join(', ')})
        //         VALUES (${values.join(', ')}) returning doc_tmp_id`;

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        console.log("newDocTemp Query ---------------------------------- ", query.toString());
        return this.Glb.checkQueryAll(result, 'Error al insertar un temporal nuevo', obj.value ? obj.value :  null, null, transaccion);
    }

    async obtenerDiasVencimiento(obj: any) {

        let sql = `select
                *
            from
                "system_modulos_variables"
            where
                "variable" = 'dias_vencimiento_product_bodega_farmacia_${obj.empresaId}'`

        let query = knex.raw(sql)
        console.log("obtenerDiasVencimiento Query ---------------------------------- "/*, query.toString()*/);
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result, 'Error al obtener los dias vencimiento');
    }

    async updateMovimientoBodegaTemp(obj: any, transaccion = null) {
        let sql = `update
                "inv_bodegas_movimiento_tmp"
            set
                "bodegas_doc_id" = '${obj.bodegasDocId}',
                "fecha_registro" = 'now()',
                "observacion" = '${obj.observacion}'
            where
                "doc_tmp_id" = '${obj.docTmpId}'
                and "usuario_id" = '${obj.usuarioId}'`

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // console.log("updateMovimientoBodegaTemp Query ---------------------------------- ", query.toString());
        return this.Glb.query({ result, transaccion, cero: 'Error al actualizar movimiento bodega temporal' });
        // return this.Glb.checkQueryAll(result, 'Error al actualizar movimiento bodega temporal', null, null, transaccion);
    }

    async I002InsertBodegasMovimientoOrdenesCompraTmp(obj: any, transaccion = null) {
        let sql = `insert
            into
                public.inv_bodegas_movimiento_tmp_ordenes_compra (usuario_id,
                doc_tmp_id,
                orden_pedido_id,
                contrato_id_legalizacion,
                multiple,
                farmacia)
            values(${obj.usuarioId},
                ${obj.docTmpId},
                ${obj.ordenPedidoId},
                ${obj.cliente || 'null'},
                ${obj.multiple || 'null'},
                ${obj.farmacia ? "'" + obj.farmacia + "'" : 'null'});`

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // console.log("I002InsertBodegasMovimientoOrdenesCompraTmp Query ---------------------------------- ", query.toString());
        return this.Glb.checkQueryAll(result, 'Error al insertar movimiento bodegas ordenes compra temporal', null, null, transaccion);
    }

    async isExistenciaBodega(obj: any) {
        let sql = `select
                "c"."empresa_id",
                "c"."centro_utilidad",
                "c"."bodega",
                "c"."codigo_producto"
            from
                "inv_bodegas_movimiento_tmp" as "a"
            inner join
                "inv_bodegas_documentos" as "b"
                    on "a"."bodegas_doc_id" = "b"."bodegas_doc_id"
            inner join
                "existencias_bodegas" as "c"
                    on "c"."empresa_id" = "b"."empresa_id"
                    and "c"."centro_utilidad" = "b"."centro_utilidad"
                    and "c"."bodega" = "b"."bodega"
            where
                "a"."usuario_id" = '${obj.usuarioId}'
                and "a"."doc_tmp_id" = '${obj.docTmpId}'
                and ${obj.codigosProducto ? `"c"."codigo_producto" in (${obj.codigosProducto})` : `"c"."codigo_producto" = '${obj.codProducto}'`}   `

        let query = knex.raw(sql)
        let result = await this.Glb.builderSelectResponse(query, true);
        console.log("isExistenciaBodega Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.checkQueryAll(result, 'Error al consultar existencia bodega');
    }

    async isExistenciaBodega2(obj: any, transaction = null) {
        let filtro = ''
        let sql = ''

        if (obj.docTmpId) {
            filtro = `and "a"."doc_tmp_id" = '${obj.docTmpId}'`

            sql = `select
                "c"."empresa_id",
                "c"."centro_utilidad",
                "c"."bodega",
                "c"."codigo_producto"
            from
                "inv_bodegas_movimiento_tmp" as "a"
            inner join
                "inv_bodegas_documentos" as "b"
                    on "a"."bodegas_doc_id" = "b"."bodegas_doc_id"
            inner join
                "existencias_bodegas" as "c"
                    on "c"."empresa_id" = "b"."empresa_id"
                    and "c"."centro_utilidad" = "b"."centro_utilidad"
                    and "c"."bodega" = "b"."bodega"
            where
                "a"."usuario_id" = '${obj.usuarioId}'
                --and "a"."doc_tmp_id" = '${obj.docTmpId}'
                ${filtro}
                and ${obj.codigosProducto ? `"c"."codigo_producto" in (${obj.codigosProducto})` : `"c"."codigo_producto" = '${obj.codProducto}'`}
                group by 1,2,3,4;`
        } else {

            let config = CLIENTES_ESPECIALES_SINCRONIZACION[`${obj.tipo_id_tercero}-${obj.tercero_id}`];
            if (config) {
                filtro = `and c.empresa_id = '${config.empresaId}'
                    and c.centro_utilidad = '${config.centroUtilidadId}'
                    and c.bodega= '${config.bodegaId}'`;
            }
            // if (obj.validaTipoDocTmp == '1') {
            //     filtro = `and c.empresa_id = 'FC'
            //         and c.centro_utilidad = 'FC'
            //         and c.bodega= 'FC'`
            // } else if (obj.validaTipoDocTmp == '2') {
            //     filtro = `and c.empresa_id = 'FC'
            //         and c.centro_utilidad = '01'
            //         and c.bodega= '01'`
            // } else if (obj.validaTipoDocTmp == '3') {
            //     filtro = `and c.empresa_id = 'FC'
            //         and c.centro_utilidad = '02'
            //         and c.bodega= '02'`
            // } else if (obj.validaTipoDocTmp == '4') {
            //     filtro = `and c.empresa_id = 'BQ'
            //         and c.centro_utilidad = 'BQ'
            //         and c.bodega= 'BQ'`
            // } else if (obj.validaTipoDocTmp == '5') {
            //     filtro = `and c.empresa_id = 'FC'
            //         and c.centro_utilidad = '03'
            //         and c.bodega= '03'`
            // } else if (obj.validaTipoDocTmp == '6') {
            //     filtro = `and c.empresa_id = 'FC'
            //         and c.centro_utilidad = '04'
            //         and c.bodega= '04'`
            // } else if (obj.validaTipoDocTmp == '6') {
            //     filtro = `and c.empresa_id = 'FC'
            //         and c.centro_utilidad = '05'
            //         and c.bodega= '05'`
            // }

            sql = `select
                    "c"."empresa_id",
                    "c"."centro_utilidad",
                    "c"."bodega",
                    "c"."codigo_producto"
                from
                    "existencias_bodegas" as "c"
                where ${obj.codigosProducto ? `"c"."codigo_producto" in (${obj.codigosProducto})` : `"c"."codigo_producto" = '${obj.codProducto}'`}
                    ${filtro}
                    group by 1,2,3,4;`
        }

        let query = knex.raw(sql)
        console.log("isExistenciaBodega2 Query ---------------------------------- ", query.toString());
        let result = await this.Glb.builderSelectResponseTrx(query, transaction);
        return this.Glb.checkQueryAll(result);
    }

    async isBodegaDestino(obj: any, transaction = null) {
        let sql = `select
                "a"."bodega_destino"
            from
                "inv_bodegas_movimiento_tmp_traslados" as "a"
            where
                "a"."usuario_id" = '${obj.usuarioId}'
                and "a"."doc_tmp_id" = '${obj.docTmpId}'`

        let query = knex.raw(sql)
        let result = await this.Glb.builderSelectResponseTrx(query, transaction);
        // console.log("isBodegaDestino Query ---------------------------------- ", query.toString());
        return this.Glb.checkQueryAll(result);
    }

    async listarGetItemsDocTemporal(obj: any, transaccion = null) {
        let sql = `select
                *
            from
                (select
                    "a"."item_id",
                    "a"."usuario_id",
                    "a"."doc_tmp_id",
                    "a"."empresa_id",
                    "a"."centro_utilidad",
                    "a"."bodega",
                    "a"."codigo_producto",
                    "a"."cantidad":: integer,
                    "a"."porcentaje_gravamen",
                    "a"."total_costo",
                    to_char(a.fecha_vencimiento,
                    'DD/MM/YYYY') as fecha_vencimiento,
                    "a"."lote",
                    "a"."local_prod",
                    "a"."valor_unitario",
                    "a"."total_costo_pedido",
                    "a"."sw_ingresonc",
                    "a"."item_id_compras",
                    "a"."lote_devuelto",
                    "a"."prefijo_temp",
                    "a"."observacion_cambio",
                    "d"."orden_pedido_id",
                    COALESCE(a.cantidad_sistema,
                    0)as cantidad_sistema,
                    fc_descripcion_producto(b.codigo_producto) as descripcion,
                    "b"."contenido_unidad_venta",
                    "b"."unidad_id",
                    "c"."descripcion" as "descripcion_unidad",
                    (((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad) as valor_unit,
                    ((a.total_costo/a.cantidad)-(((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad)) as iva,
                    ((((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad)*a.cantidad) as valor_total,
                    (((a.total_costo/a.cantidad)-(((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad))*a.cantidad) as iva_total,
                    e.codigo_proveedor_id
                   -- f.recepcion_parcial_id
                from
                    "inv_bodegas_movimiento_tmp_d" as "a"
                inner join
                    "inventarios_productos" as "b"
                        on "b"."codigo_producto" = "a"."codigo_producto"
                inner join
                    "unidades" as "c"
                        on "c"."unidad_id" = "b"."unidad_id"
                inner join
                    "inv_bodegas_movimiento_tmp_ordenes_compra" as "d"
                        on "d"."usuario_id" = "a"."usuario_id"
                        and "a"."doc_tmp_id" = "d"."doc_tmp_id"
                left join
                    compras_ordenes_pedidos as e
                	    on d.orden_pedido_id = e.orden_pedido_id
               /* left join
                    inv_recepciones_parciales as f
                        on d.orden_pedido_id = f.orden_pedido_id*/) as "a"
            where
                "a"."usuario_id" = '${obj.usuarioId}'
                and "a"."orden_pedido_id" = '${obj.ordenPedidoId}'
            order by
                "a"."item_id" desc`

        let query = knex.raw(sql)
        console.log("veamos la consulta en listarGetItemsDocTemporal >>> ", query.toString());

        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }


    async __consultarDocumentoBodegaTemporaltblsAdc(obj, transaccion = null) {
        let tb = this.gettblsAdc(obj)
        let sql = `Select * FROM ${tb.tabla} WHERE doc_tmp_id = :1 AND usuario_id = :2 ;`;
        let query = knex.raw(sql, { 1: obj.docTempId, 2: obj.usuarioId });
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'No se encontro ningun tempotal adiciones de bodega', true, null, transaccion);
    }

    async __consultarDocumentoBodegaTemporal(obj: any, transaccion = null) {
        const query = knex('inv_bodegas_movimiento_tmp as t')
            .select(
                't.*',
                'c.inv_tipo_movimiento as tipo_movimiento',
                'b.tipo_doc_general_id as tipo_doc_bodega_id',
                'c.descripcion as tipo_clase_documento',
                'b.prefijo',
                'b.descripcion',
                'a.documento_id',
                'a.empresa_id',
                'a.centro_utilidad',
                'a.bodega',
                'su.nombre as nombre_usuario'
            )
            .innerJoin('inv_bodegas_documentos as a', 't.bodegas_doc_id', 'a.bodegas_doc_id')
            .innerJoin('documentos as b', function() {
                this.on('a.empresa_id', '=', 'b.empresa_id')
                    .andOn('a.documento_id', '=', 'b.documento_id');
            })
            .innerJoin('tipos_doc_generales as c', 'b.tipo_doc_general_id', 'c.tipo_doc_general_id')
            .innerJoin('system_usuarios as su', 't.usuario_id', 'su.usuario_id')
            .where({
                't.doc_tmp_id': obj.docTempId,
                't.usuario_id': obj.usuarioId
            })
            .modify((q) => {
                if (obj.tb) {
                    const config = this.gettblsAdc(obj);
                    config.cols.forEach(col => q.select(col));
                    //El Join
                    q.join(`${config.tabla} as ${config.alias}`, function() {
                        this.on('t.usuario_id', '=', `${config.alias}.usuario_id`)
                            .andOn('t.doc_tmp_id', '=', `${config.alias}.doc_tmp_id`);
                    });
                }
            });
        console.log("consulta en __consultarDocumentoBodegaTemporal >>> ", query.toString());
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al consultar el documento termporal', true, null, transaccion);
    }

    async __consultarDetalleMovimientoBodegaTemporal(obj: any, transaccion = null) {
        let sql = `select
                b.item_id,
                b.doc_tmp_id,
                b.empresa_id,
                b.centro_utilidad as centro_utilidad_id,
                b.bodega as bodega_id,
                b.codigo_producto,
                fc_descripcion_producto(b.codigo_producto) as descripcion_producto,
                b.cantidad :: integer as cantidad_ingresada,
                b.porcentaje_gravamen,
                b.total_costo,
                to_char(b.fecha_vencimiento, 'dd-mm-yyyy') as fecha_vencimiento,
                b.lote,
                b.local_prod,
                b.observacion_cambio,
                b.valor_unitario,
                b.total_costo_pedido,
                b.sw_ingresonc,
                b.item_id_compras,
                b.prefijo_temp,
                b.lote_devuelto,
                b.cantidad_sistema,
                b.auditado,
                c.codigo_barras,
                b.numero_caja,
                c.porc_iva as porcentaje_gravament,
                a.usuario_id
            from inv_bodegas_movimiento_tmp a
                inner join inv_bodegas_movimiento_tmp_d b on a.doc_tmp_id = b.doc_tmp_id and a.usuario_id = b.usuario_id
                inner join inventarios_productos c on b.codigo_producto = c.codigo_producto
            where a.doc_tmp_id = ${obj.docTempId} and a.usuario_id = ${obj.usuarioId} `

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async __obtenerNumeracionDocumento(empresaId: any, documentoId: any, transaccion = null) {
        let sql = `SELECT prefijo, numeracion FROM documentos WHERE  empresa_id = '${empresaId}' AND documento_id = ${documentoId} `
        let query = knex.raw(sql)

        // let sql2 = `UPDATE documentos SET numeracion = numeracion + 1 WHERE empresa_id = '${empresaId}' AND  documento_id = ${documentoId}`
        // let query2 = knex.raw(sql2)

        console.log("__obtener_numeracion_documento Query ---------------------------------- ", query.toString());
        // console.log("__obtener_numeracion_documento Query ---------------------------------- ", query2.toString());
        if (transaccion) {
            query.transacting(transaccion);
            //    query2.transacting(transaccion);
        }
        // let result2 = await this.Glb.builderSelectResponse(query2, true, transaccion);
        // this.Glb.query({result: result2, transaccion});
        // this.Glb.checkQueryAll(result2, 'Error al actualizar la numeracion de la tabla documentos' , null, null, transaccion);

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result);
    }

    async __actualizarNumeracion(empresaId: any, documentoId: any, transaccion = null) {
        let sql = `UPDATE documentos SET numeracion = numeracion + 1 WHERE empresa_id = '${empresaId}' AND  documento_id = ${documentoId} returning numeracion`

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        console.log("__actualizarNumeracion Query ---------------------------------- ", this.Glb.sql(query));
        return this.Glb.checkQueryAll(result, 'Error al actualizar la numeracion', true, null, transaccion);
    }

    async __ingresarMovimientoBodega(documento_id: any, empresa_id: any, centro_utilidad: any, bodega: any, prefijo: any, numero: any, observacion: any, usuario_id: any, transaccion = null) {
        let sql = ` INSERT INTO inv_bodegas_movimiento (documento_id, empresa_id, centro_utilidad, bodega, prefijo, numero, observacion, sw_estado, usuario_id, fecha_registro, abreviatura ) \
            VALUES ( ${documento_id}, '${empresa_id}', '${centro_utilidad}', '${bodega}', '${prefijo}', ${numero}, '${observacion}', '1', ${usuario_id}, NOW(), NULL)`

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        console.log("__ingresar_movimiento_bodega Query ---------------------------------- ", query.toString());
        return this.Glb.checkQueryAll(result, 'Error al insertar movimiento bodega', null, null, transaccion);
    }

    async __ingresarDetalleMovimientoBodega(documento_temporal_id: any, usuario_id: any, empresa_id: any, prefijo_documento: any, numeracion_documento: any, transaccion = null) {
        let sql = ` INSERT INTO inv_bodegas_movimiento_d (
            empresa_id,
            prefijo,
            numero,
            centro_utilidad,
            bodega,
            codigo_producto,
            cantidad,
            porcentaje_gravamen,
            total_costo,
            fecha_vencimiento,
            lote,
            observacion_cambio,
            total_costo_pedido,
            valor_unitario,
            cantidad_sistema,
            numero_caja,
            tipo_caja
        )
            SELECT
            '${empresa_id}' AS empresa_id,
            '${prefijo_documento}' AS prefijo,
            '${numeracion_documento}' AS numeracion,
            a.centro_utilidad,
            a.bodega,
            a.codigo_producto,
            a.cantidad,
            a.porcentaje_gravamen,
            a.total_costo,
            a.fecha_vencimiento,
            a.lote,
            a.observacion_cambio,
            a.total_costo_pedido,
            CASE WHEN es_farmacia.doc_tmp_id IS NOT NULL
                THEN (a.total_costo/a.cantidad)
                ELSE ((a.total_costo/a.cantidad) )
                END as valor_unitario,
            COALESCE(a.cantidad_sistema,0) AS cantidad_sistema,
            a.numero_caja,
            a.tipo_caja
            FROM inv_bodegas_movimiento_tmp_d a
            inner join inventarios_productos b on a.codigo_producto = b.codigo_producto
            inner join unidades c on b.unidad_id = c.unidad_id
            LEFT JOIN (SELECT ibmtdf.* FROM inv_bodegas_movimiento_tmp_despachos_farmacias as ibmtdf
            WHERE ibmtdf.doc_tmp_id = ${documento_temporal_id}  AND ibmtdf.usuario_id = ${usuario_id} LIMIT 1) as es_farmacia ON 1 = 1
            WHERE a.doc_tmp_id = ${documento_temporal_id}  AND a.usuario_id = ${usuario_id} RETURNING numero;`

        // var query = G.knex.raw(sql, {1: documento_temporal_id, 2: usuario_id, 3: empresa_id, 4: prefijo_documento, 5: numeracion_documento});

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        console.log("__ingresar_detalle_movimiento_bodega Query ---------------------------------- ", query.toString());
        return this.Glb.checkQueryAll(result, 'Error al insertar detalle movimiento bodega', null, null, transaccion);
    }

    async agregarBodegasMovimientoOrdenesCompras(obj: any, transaccion = null) {

        // let validaPedFarmacia = obj.ped_farmacia ? obj.ped_farmacia : null
        let validaPedFarmacia = obj.ped_farmacia !== null ? `'${obj.ped_farmacia}'` : null;


        let sql = `insert
            into
                "inv_bodegas_movimiento_ordenes_compra"
                ("contrato_id_legalizacion", "empresa_id", "numero", "orden_pedido_id", "ped_farmacia", "prefijo")
            values
                (${obj.contrato_id_legalizacion ? obj.contrato_id_legalizacion : null},
                    '${obj.empresaId}',
                    '${obj.numeracionDocumento}',
                    '${obj.ordenPedidoId}',
                    ${validaPedFarmacia},
                    '${obj.prefijoDocumento}')`

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, false, transaccion);
        // console.log("agregarBodegasMovimientoOrdenesCompras Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.checkQueryAll(result, 'Error al insertar bodegas movimientos orden de compra', null, null, transaccion);
    }

    async updateInvBodegasMovimiento(obj: any, transaccion = null) {
        let sql = `update
                "inv_bodegas_movimiento"
            set
                "porcentaje_cree" = '${obj.porcentaje_cree}',
                "porcentaje_ica" = '${obj.porcentaje_ica}',
                "porcentaje_reteiva" = '${obj.porcentaje_reteiva}',
                "porcentaje_rtf" = '${obj.porcentaje_rtf}'
            where
                "prefijo" = '${obj.prefijoDocumento}'
                and "empresa_id" = '${obj.empresaId}'
                and "numero" = '${obj.numeracionDocumento}'`

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // console.log("updateInvBodegasMovimiento Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.query({ result, transaccion });
        // return this.Glb.checkQueryAll(result, 'Error al insertar bodegas movimientos orden de compra', null, null, transaccion);
    }

    async eliminarOrdenPedidoProductosFoc(obj: any, transaccion = null) {
        let sql = `delete
            from
                "compras_ordenes_pedidos_productosfoc"
            where
                "orden_pedido_id" = '${obj.ordenPedidoId}'
                and "sw_autorizado" = '0'`

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // console.log("eliminarOrdenPedidoProductosFoc Query ---------------------------------- "/*, query.toString()*/);
        // return this.Glb.checkQueryAll(result, 'Error al eliminar productos orden pedidos foc', null, null, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async eliminar_documento_temporal_d(obj: any, transaccion = null) {
        let sql = `delete from inv_bodegas_movimiento_tmp_d
            where
                doc_tmp_id = ${obj.docTempId}
                and usuario_id = ${obj.usuarioId}`

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // console.log("eliminar_documento_temporal_d Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.query({ result, transaccion });
        // return this.Glb.checkQueryAll(result, 'Error al eliminar documento temporal detalle', null, null, transaccion);
    }

    async fecha_ingreso_orden_compra(obj: any, transaccion = null) {
        const today = new Date();
        const formato = 'dd-MM-yyyy'; // Cambia el formato según tus necesidades
        const fechaToday = format(today, formato);

        let sql = `update
                "compras_ordenes_pedidos"
            set
                "fecha_ingreso" = '${fechaToday}'
            where
                "orden_pedido_id" = '${obj.ordenPedidoId}'`

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // console.log("fecha_ingreso_orden_compra Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.query({ result, transaccion });
        // return this.Glb.checkQueryAll(result, 'Error al actualizar la fecha de ingreso de la orden de compra', null, null, transaccion);
    }

    async updateComprasOrdenesPedidosDetalle(obj: any, transaccion = null) {

        let dato = await this.valorCantidad(obj)
        let result: any

        if (dato.length === 0) {
            return 1;
        } else {
            obj.dato = dato[0].valores;
            result = await this.updateComprasOrdenesPedidosDetalles(obj, transaccion)
        }

        return result
    }

    async valorCantidad(obj: any) {
        let sql = `select
                CASE
                    WHEN numero_unidades_recibidas is null THEN (0 + ${obj.cantidad})::integer
                    ELSE (numero_unidades_recibidas + ${obj.cantidad})::integer
                END  AS valores
            from
                "compras_ordenes_pedidos_detalle"
            where
                (
                    "orden_pedido_id" = '${obj.orden_pedido_id}'
                    and "codigo_producto" = '${obj.codigo_producto}'
                    and "item_id" = '${obj.item_id_compras}'
                )`

        let query = knex.raw(sql)
        let result = await this.Glb.builderSelectResponse(query);
        // console.log("valorCantidad Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.checkQueryAll(result);
    }

    async updateComprasOrdenesPedidosDetalles(obj: any, transaccion = null) {
        let sql = `update
                "compras_ordenes_pedidos_detalle"
            set
                "numero_unidades_recibidas" = '${obj.dato}',
                "sw_ingresonc" = ${obj.sw_ingresonc}
            where
                "orden_pedido_id" = '${obj.orden_pedido_id}'
                and "codigo_producto" = '${obj.codigo_producto}'
                and "item_id" = '${obj.item_id_compras}'`

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // console.log("updateComprasOrdenesPedidosDetalles Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.query({ result, transaccion });
        // return this.Glb.checkQueryAll(result, 'Error al actualizar el detalle de la orden de compra', null, null, transaccion);
    }

    async listarDocumentoTempIngresoCompras(obj: any, transaccion = null) {
        let sql = `select
                *
            from
                (select
                    "a"."usuario_id",
                    "a"."doc_tmp_id",
                    "a"."bodegas_doc_id",
                    "a"."observacion",
                    "a"."fecha_registro",
                    "a"."abreviatura",
                    "a"."empresa_destino",
                    "a"."porcentaje_rtf",
                    "a"."porcentaje_ica",
                    "a"."porcentaje_reteiva",
                    "b"."orden_pedido_id",
                    "c"."documento_id",
                    "c"."empresa_id",
                    "c"."centro_utilidad",
                    "c"."bodega"
                from
                    "inv_bodegas_movimiento_tmp" as "a"
                inner join
                    "inv_bodegas_documentos" as "c"
                        on "c"."bodegas_doc_id" = "a"."bodegas_doc_id"
                left join
                    "inv_bodegas_movimiento_tmp_ordenes_compra" as "b"
                        on "b"."usuario_id" = "a"."usuario_id"
                        and "b"."doc_tmp_id" = "a"."doc_tmp_id") as "a"
            where
                "usuario_id" = '${obj.usuarioId}'
                and "doc_tmp_id" = '${obj.docTempId}'`
        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        console.log("listarDocumentoTempIngresoCompras Query ---------------------------------- ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async insertarRecepcionParcialCabecera(obj: any, transaccion = null) {
        let sql = `insert
            into
                "inv_recepciones_parciales"
                ("bodega", "centro_utilidad", "empresa_id", "numero", "orden_pedido_id", "prefijo", "usuario_id")
            values
                ('${obj.bodega}', '${obj.centro_utilidad}', '${obj.empresa_id}', '${obj.numero}', '${obj.orden_pedido_id}', '${obj.prefijo}', '${obj.usuario_id}') returning "recepcion_parcial_id"`

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // console.log("insertarRecepcionParcialCabecera Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.checkQueryAll(result, 'Error al insertar recepcion parcial cabecera', null, null, transaccion);
    }

    async insertarRecepcionParcialDetalle(obj: any, transaccion = null) {
        console.log("obj en insertarRecepcionParcialDetalle >>>>> ", obj);

        let sql = `insert
        into
            "inv_recepciones_parciales_d"
            ("cantidad", "codigo_producto", "fecha_vencimiento", "lote", "porc_iva", "recepcion_parcial_id", "valor")
        values
            ('${obj.cantidad}', '${obj.codigo_producto}', '${obj.fecha_vencimiento}', '${obj.lote}', '${obj.porcentaje_gravamen}', '${obj.recepcion_parcial_id}', '${(obj.total_costo / obj.cantidad)}')`

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        console.log("insertarRecepcionParcialDetalle Query ---------------------------------- ", query.toString());
        return this.Glb.checkQueryAll(result, 'Error al insertar recepcion parcial cabecera', null, null, transaccion);
    }

    async listarIngresosAutorizados(obj: any) {
        let sql = `select
                *
            from
                (select
                    "orden_pedido_id",
                    "codigo_producto",
                    "usuario_id",
                    "justificacion_ingreso",
                    "fecha_ingreso",
                    "sw_autorizado",
                    "usuario_id_autorizador",
                    "observacion_autorizacion",
                    "doc_tmp_id",
                    "empresa_id",
                    "centro_utilidad",
                    "bodega",
                    "cantidad",
                    "lote",
                    "fecha_vencimiento",
                    "porcentaje_gravamen",
                    "total_costo",
                    "local_prod",
                    "item_id",
                    "usuario_id_autorizador_2",
                    "valor_unitario_compra",
                    "valor_unitario_factura"
                from
                    "compras_ordenes_pedidos_productosfoc") as "a"
            where
                "usuario_id" = '${obj.usuario_id}'
                and "doc_tmp_id" = '${obj.doc_tmp_id}'
                and "empresa_id" = '${obj.empresa_id}'
                and "centro_utilidad" = '${obj.centro_utilidad}'
                and "bodega" = '${obj.bodega}'
                and "orden_pedido_id" = '${obj.orden_pedido_id}'
                and "sw_autorizado" = '1'`

        let query = knex.raw(sql)
        let result = await this.Glb.builderSelectResponse(query);
        // console.log("listarIngresosAutorizados Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.checkQueryAll(result);
    }

    async consultar_detalle_documento_despacho(obj: any, transaccion = null) {

        let sql = `SELECT
                a.codigo_producto,
                a.lote,
                a.cantidad::integer,
                to_char(a.fecha_vencimiento, 'dd-mm-yyyy') as fecha_vencimiento,
                b.descripcion,
                b.unidad_id,
                b.contenido_unidad_venta,
                c.descripcion as descripcion_unidad,
                b.codigo_invima,
                b.codigo_cum,
                fc_descripcion_producto(b.codigo_producto) as nombre,
                a.porcentaje_gravamen,
                a.total_costo,
                (
                    CASE WHEN a.porcentaje_gravamen > 0 AND f.sw_entregado_off  IS NOT NULL
                    THEN replace(to_char( ( (a.valor_unitario / ((a.porcentaje_gravamen / 100) + 1)) * (a.porcentaje_gravamen/100) ) , '9999999999999999999999999999999999999999999999999999999999999999999999999999.99'),' ','')::numeric
                    ELSE (a.valor_unitario*(a.porcentaje_gravamen/100))
                    END
                )as iva,
                (a.valor_unitario+(a.valor_unitario*(a.porcentaje_gravamen/100))) as valor_unitario_iva,
                ((a.cantidad)*(a.valor_unitario+(a.valor_unitario*(a.porcentaje_gravamen/100)))) as valor_total_iva_anterior,
                (
                    CASE WHEN a.porcentaje_gravamen > 0 AND f.sw_entregado_off  IS NOT NULL
                    THEN a.cantidad * a.valor_unitario
                    ELSE ((a.cantidad)*(a.valor_unitario+(a.valor_unitario*(a.porcentaje_gravamen/100))))
                    END
                )as valor_total_iva,
                (((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad) as valor_unit_1,
                ((a.total_costo/a.cantidad)-(((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad)) as iva_1,
                ((((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad)*a.cantidad) as valor_total_1,
                (((a.total_costo/a.cantidad)-(((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad))*a.cantidad) as iva_total_1,
                (
                    CASE WHEN a.porcentaje_gravamen > 0 AND f.sw_entregado_off  IS NOT NULL
                    THEN replace(to_char( ( (a.valor_unitario / ((a.porcentaje_gravamen / 100) + 1)) ) , '9999999999999999999999999999999999999999999999999999999999999999999999999999.99'),' ','')::numeric
                    ELSE a.valor_unitario
                    END
                )as valor_unitario,
                a.numero_caja,
                d.sw_insumos,
                d.sw_medicamento,
                f.sw_entregado_off
            FROM
                inv_bodegas_movimiento_d as a
                inner join inventarios_productos as b on b.codigo_producto = a.codigo_producto
                inner join unidades as c on c.unidad_id = b.unidad_id
                inner join inv_grupos_inventarios as d on  d.grupo_id = b.grupo_id
                LEFT JOIN inv_bodegas_movimiento_despachos_farmacias as f
                ON f.numero = (${obj.numeracionDocumento})::integer AND f.prefijo = '${obj.prefijoDocumento}' AND f.empresa_id = '${obj.empresaId}'
            WHERE
                a.empresa_id = '${obj.empresaId}'
                AND a.prefijo = '${obj.prefijoDocumento}'
                AND a.numero = ${obj.numeracionDocumento}
                ORDER BY a.codigo_producto`

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ transaccion, result });
    }

    async ordenTercero(obj: any, transaccion = null) {
        let sql = `select
                a.orden_pedido_id as orden,
                d.tipo_id_tercero || ' ' || d.tercero_id || ' : '|| d.nombre_tercero as proveedor
            from
                "inv_bodegas_movimiento_ordenes_compra" as "a"
            inner join
                "compras_ordenes_pedidos" as "b"
                    on "b"."orden_pedido_id" = "a"."orden_pedido_id"
            inner join
                "terceros_proveedores" as "c"
                    on "c"."codigo_proveedor_id" = "b"."codigo_proveedor_id"
            inner join
                "terceros" as "d"
                    on "d"."tipo_id_tercero" = "c"."tipo_id_tercero"
                    and "d"."tercero_id" = "c"."tercero_id"
            where
                "a"."empresa_id" = '${obj.empresa_id}'
                and "a"."prefijo" = '${obj.prefijoDocumento}'
                and "a"."numero" = ${obj.numeracionDocumento}`

        let query = knex.raw(sql)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ transaccion, result });
    }

    async listarParametrosRetencion(obj: any) {

        // const now = new Date();
        // const fechaParametro = obj.fecha;
        // var anio =null


        // if ('anio' in obj && obj.anio != null && obj.anio != undefined) {
        //     anio = obj.anio
        // } else {
        //     const fechaUtilizar = fechaParametro ? new Date(fechaParametro) : now;
        //     console.log("fechaUtilizar >>>>>>> ", fechaUtilizar);
        //     anio = format(fechaUtilizar, 'yyyy');
        // }

        // const anio = (!obj || !obj.anio) ? G.moment(new Date()).format('YYYY') : obj.anio;

        let where = ''

        if (obj.anio) {
            where = `and "a"."anio" = '${obj.anio}'`
        } else {
            where = `and "a"."anio" = TO_CHAR(NOW(),'YYYY')`
        }

        let sql = `select
                *
            from
                (select
                    "anio",
                    "base_rtf",
                    "base_ica",
                    "base_reteiva",
                    "sw_rtf",
                    "sw_ica",
                    "sw_reteiva",
                    "porcentaje_rtf",
                    "porcentaje_ica",
                    "porcentaje_reteiva",
                    "estado",
                    "empresa_id"
                from
                    "vnts_bases_retenciones") as "a"
            where
                "a"."estado" = '1'
                and "a"."empresa_id" = '${obj.empresaId}'
                ${where}`

        let query = knex.raw(sql)
        let result = await this.Glb.builderSelectResponse(query);
        console.log("listarParametrosRetencion Query ---------------------------------- ", this.Glb.sql(query));
        return this.Glb.checkQueryAll(result);
    }

    async listarTiposDocumentosBodegaEmpresa(obj: any) {

        let sql = `SELECT
        DISTINCT b.tipo_doc_general_id as tipo_doc_bodega_id,
        CONCAT( b.tipo_doc_general_id ,' - ', c.descripcion) as descripcion
    FROM
        inv_bodegas_documentos as a
        inner join documentos as b on(
            b.documento_id = a.documento_id
            AND b.empresa_id = a.empresa_id
        )
        inner join tipos_doc_generales as c on(
            c.tipo_doc_general_id = b.tipo_doc_general_id
            AND c.inv_tipo_movimiento =:4
        )
    WHERE
        a.empresa_id =:1
        AND a.centro_utilidad =:2
        AND a.bodega =:3`;

        let query = knex.raw(sql, { 1: obj.empresaId, 2: obj.centroUtilidadId, 3: obj.bodegaId, 4: obj.invTipoMovimiento })

        let result = await this.Glb.builderSelectResponse(query);
        // console.log("listarTiposDocumentosBodegaEmpresa Query ---------------------------------- ", query.toString());
        return this.Glb.checkQueryAll(result);
    }

    async listarDocumetosTemporales(obj: any) {

        console.log("contenido en obj de listarDocumetosTemporales >>> ", obj);

        // 2. CONSTRUCCIÓN DEL QUERY BASE
        const query = knex('inv_bodegas_movimiento_tmp as t')
            .select(
                't.*',
                knex.raw("to_char(t.fecha_registro, 'YYYY-MM-DD HH24:MI:SS') AS fecha_reg"),
                'c.inv_tipo_movimiento AS tipo_movimiento',
                'b.tipo_doc_general_id AS tipo_doc_bodega_id',
                'c.descripcion AS tipo_clase_documento',
                'b.prefijo',
                'b.descripcion',
                'a.empresa_id',
                'a.centro_utilidad',
                'a.bodega',
                'su.nombre as nombre'
            )
            // Joins Nucleares
            .join('inv_bodegas_documentos as a', 't.bodegas_doc_id', 'a.bodegas_doc_id')
            .join('documentos as b', function() {
                this.on('a.documento_id', '=', 'b.documento_id')
                    .andOn('a.empresa_id', '=', 'b.empresa_id');
            })
            .join('tipos_doc_generales as c', 'b.tipo_doc_general_id', 'c.tipo_doc_general_id')
            .join('system_usuarios as su', 't.usuario_id', 'su.usuario_id')
            
            // Filtros Nucleares
            .where({
                'a.empresa_id': obj.empresaId,
                'a.centro_utilidad': obj.centroUtilidadId,
                'a.bodega': obj.bodegaId,
                'b.tipo_doc_general_id': obj.tipoDocGeneralId,
                'c.inv_tipo_movimiento': obj.invTipoMovimiento
            })

            // 3. LÓGICA DINÁMICA (Aquí procesamos todo)
            .modify((q) => {
                const config = this.gettblsAdc({tb:`${obj.tipoDocGeneralId}TMP`, throws: false});
                if(config){
                    //Agregamos las columnas
                    config.cols.forEach(col => q.select(col));
                    //El Join
                    q.join(`${config.tabla} as ${config.alias}`, function() {
                        this.on('t.usuario_id', '=', `${config.alias}.usuario_id`)
                            .andOn('t.doc_tmp_id', '=', `${config.alias}.doc_tmp_id`);
                    });
                }

                if (obj.tipoDocGeneralId === 'I002') {
                    q.join('compras_ordenes_pedidos as cop', 'oc.orden_pedido_id', 'cop.orden_pedido_id');
                }

                if (obj.numeroDocumento) {
                    q.where('t.doc_tmp_id', obj.numeroDocumento);
                }
            })
            .orderBy('t.fecha_registro', 'desc');
        

        let result = await this.Glb.builderSelectResponse(query);
        console.log("listarDocumetosTemporales Query ---------------------------------- ", this.Glb.sql(query));
        // console.log("listarDocumetosTemporales Query ---------------------------------- ", query.toString());
        // console.log("listarDocumetosTemporales resultado  >>>>>>>>>>>  ", result);
        return this.Glb.checkQueryAll(result);
    }

    async listarDocumetosTemporalesOld(obj: any) {

        console.log("contenido en obj de listarDocumetosTemporales >>> ", obj);


        var inner = '';
        var select = "''";
        var select2 = "''";
        var select3 = "''";
        var select4 = "''";
        var select5 = "''";
        var where = "";
        if (obj.tipoDocGeneralId === 'E003') {
            select5 = " ta.coordinador_auxiliar, ta.control_interno, ta.fecha_selectivo ";
            inner = " join inv_bodegas_movimiento_tmp_ajustes as ta on (t.usuario_id= ta.usuario_id and t.doc_tmp_id= ta.doc_tmp_id) ";
        }
        if (obj.tipoDocGeneralId === 'I003') {
            select5 = " ta.coordinador_auxiliar, ta.control_interno, ta.fecha_selectivo ";
            inner = " join inv_bodegas_movimiento_tmp_ajustes as ta on (t.usuario_id= ta.usuario_id and t.doc_tmp_id= ta.doc_tmp_id) ";
        }
        if (obj.tipoDocGeneralId === 'E017') {
            select4 = " tf.farmacia_id, tf.centro_utilidad as centroTf, tf.bodega ";
            inner = " join inv_bodegas_movimiento_tmp_traslados_farmacia as tf on (t.usuario_id= tf.usuario_id and t.doc_tmp_id= tf.doc_tmp_id) ";
        }
        if (obj.tipoDocGeneralId === 'E007') {
            select4 = " ce.tipo_id_tercero, ce.tercero_id, ce.concepto_egreso_id ";
            inner = " join inv_bodegas_movimiento_tmp_conceptos_egresos as ce on (t.usuario_id= ce.usuario_id and t.doc_tmp_id= ce.doc_tmp_id) ";
        }
        if (obj.tipoDocGeneralId === 'I002') {
            select = " cop.codigo_proveedor_id, oc.orden_pedido_id ";
            inner = " join inv_bodegas_movimiento_tmp_ordenes_compra as oc on (t.usuario_id=oc.usuario_id and t.doc_tmp_id=oc.doc_tmp_id) ";
            inner += " join compras_ordenes_pedidos as cop on (oc.orden_pedido_id=cop.orden_pedido_id)";
        }

        if (obj.tipoDocGeneralId === 'I007') {
            select4 = " tp.tipo_id_tercero, tp.tercero_id, tp.tipo_prestamo_id";
            inner = " join inv_bodegas_movimiento_tmp_prestamo as tp on (t.usuario_id = tp.usuario_id and t.doc_tmp_id = tp.doc_tmp_id)";
        }

        if (obj.tipoDocGeneralId === 'I011') {
            select2 = " df.numero as numero_edb, df.farmacia_id, df.prefijo";
            inner = " join inv_bodegas_movimiento_tmp_devolucion_farmacia as df on (t.usuario_id=df.usuario_id and t.doc_tmp_id=df.doc_tmp_id)";
        }

        if (obj.tipoDocGeneralId === 'I012') {
            select3 = " dc.numero as numero_factura, dc.tercero_id, dc.tipo_id_tercero, dc.prefijo";
            inner = " join inv_bodegas_movimiento_tmp_devolucion_cliente as dc on (t.usuario_id = dc.usuario_id and t.doc_tmp_id = dc.doc_tmp_id)";
        }
        if (obj.tipoDocGeneralId === 'I014') {
            select3 = " dc.numero as NUMERO, dc.tercero_id, dc.tipo_id_tercero, dc.prefijo";
            inner = " join inv_bodegas_movimiento_tmp_devolucion_cliente as dc on (t.usuario_id = dc.usuario_id and t.doc_tmp_id = dc.doc_tmp_id)";
        }
        if (obj.tipoDocGeneralId === 'I015') {
            select3 = " it.numero as numero_factura, it.prefijo";
            inner = " join inv_bodegas_movimiento_tmp_ingresos_traslados_farmacia as it on (t.usuario_id = it.usuario_id and t.doc_tmp_id = it.doc_tmp_id)";
        }

        if (obj.numeroDocumento !== '') {
            where = ` AND t.doc_tmp_id = ${obj.numeroDocumento}`;
        }

        var sql2 = `select
		t.*,
        to_char(t.fecha_registro, 'YYYY-MM-DD HH24:MI:SS') AS fecha_reg,
		c.inv_tipo_movimiento AS tipo_movimiento,
		b.tipo_doc_general_id AS tipo_doc_bodega_id,
		c.descripcion AS tipo_clase_documento,
		b.prefijo,
		b.descripcion,
		a.empresa_id,
		a.centro_utilidad,
		a.bodega,
		SU.nombre,
                 ${select2} as prefijo_edb ,
                 ${select3} as prefijo_idc,
                 ${select4} as bodegaTf,
                 ${select5},
                 ${select} as  orden
		FROM inv_bodegas_movimiento_tmp t
		JOIN inv_bodegas_documentos as a ON (t.bodegas_doc_id = a.bodegas_doc_id)
		JOIN documentos as b  ON (a.documento_id = b.documento_id)
		AND (a.empresa_id = b.empresa_id)
		JOIN tipos_doc_generales as c ON (b.tipo_doc_general_id = c.tipo_doc_general_id)
		JOIN system_usuarios as SU ON (t.usuario_id = SU.usuario_id)
        ${inner}
        WHERE TRUE AND a.empresa_id ='${obj.empresaId}' AND a.centro_utilidad = '${obj.centroUtilidadId}' AND a.bodega =  '${obj.bodegaId}' AND b.tipo_doc_general_id = '${obj.tipoDocGeneralId}' AND c.inv_tipo_movimiento = '${obj.invTipoMovimiento}' ${where}
                ORDER BY t.fecha_registro desc`;
        // WHERE TRUE AND a.empresa_id = :1 AND a.centro_utilidad = :2 AND a.bodega = :3 AND b.tipo_doc_general_id = :4 AND c.inv_tipo_movimiento = :5 ${where}


        let query = knex.raw(sql2, { 1: obj.empresaId, 2: obj.centroUtilidadId, 3: obj.bodegaId, 5: obj.invTipoMovimiento, 4: obj.tipoDocGeneralId })

        let result = await this.Glb.builderSelectResponse(query);
        console.log("listarDocumetosTemporales Query ---------------------------------- ", this.Glb.sql(query));
        // console.log("listarDocumetosTemporales Query ---------------------------------- ", query.toString());
        // console.log("listarDocumetosTemporales resultado  >>>>>>>>>>>  ", result);
        return this.Glb.checkQueryAll(result);
    }

    async insertarCabeceraCotizacionIngreso(parametros: any, transaccion = null) {
        let sq = "(select <bloque> from bodegas_pedidos  where sw_modulo = '1' AND concat(empresa_id, '-', centro_utilidad,'-', bodega) <> '" + parametros.empresa_id + "-" + parametros.centro_utilidad + '-' + parametros.bodega + "')";
        var inserts = {
            empresa_id: parametros.multiple ? knex.raw(sq.replace('<bloque>', 'empresa_id')) : parametros.empresa_id,
            tipo_id_tercero: parametros.cot_tipo_id_tercero,
            tercero_id: parametros.cot_tercero_id,
            usuario_id: 4530,
            fecha_envio: null,
            estado_multiple_pedido: parametros.multiple ? '1' : '0',
            tipo_id_vendedor: 'NIT',
            vendedor_id: '830080649',
            estado: '1',
            observaciones: 'LEGALIZACION ORDEN DE COMPRA # ' + parametros.orden_pedido_id,
            tipo_producto: parametros.tipo_prodcuto,
            centro_utilidad_id: parametros.multiple ? knex.raw(sq.replace('<bloque>', 'centro_utilidad')) : parametros.centro_utilidad,
            bodega_id: parametros.multiple ? knex.raw(sq.replace('<bloque>', 'bodega')) : parametros.bodega,
            observacion_cartera: '',
            sw_aprobado_cartera: '0',
            centro_destino: parametros.multiple ? knex.raw(sq.replace('<bloque>', 'centro_utilidad')) : parametros.centro_utilidad,
            bodega_destino: parametros.multiple ? knex.raw(sq.replace('<bloque>', 'bodega')) : parametros.bodega,
            urgencia_id: 0
        };

        var query = knex("ventas_ordenes_pedidos_tmp").returning('pedido_cliente_id_tmp').insert(inserts);
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // console.log("insertarCabeceraCotizacionIngreso Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.checkQueryAll(result, 'Error al insertar cabecera cotizacion ingreso', null, null, transaccion);
    }

    async insertarDestalleCotizacionIngreso(parametros: any, transaccion = null) {
        var params = { 1: parametros.doc_tmp_id, 2: parametros.usuario_id };
        var sql = ` INSERT INTO ventas_ordenes_pedidos_d_tmp(
                   pedido_cliente_id_tmp,
                   codigo_producto,
                   porc_iva,
                   numero_unidades,
                   valor_unitario,
                   fecha_registro,
                   usuario_id,
                   empresa_origen_producto,
                   centro_utilidad_origen_producto,
                   bodega_origen_producto,
                   pedido_farmacia,
                   costo_unitario,
                   sw_cotizacion_destino
               )(
                select ${parametros.numero_cotizacion} as pedido_cliente_id_tmp,
                a.codigo_producto,
                a.porcentaje_gravamen as porc_iva,
                a.numero_unidades,
                split_part(coalesce(fc_precio_producto_contrato_cliente( '${parametros.contrato_id_legalizacion}',
                a.codigo_producto,
                '${parametros.empresa_id}' ),
                '0'),
                '@',
                1)::numeric as valor_unitario,
                now() as fecha_registro,
                4530 as usuario_id,
                '${parametros.empresa_id}' as empresa_origen_producto,
                '${parametros.centro_utilidad}' as centro_utilidad_origen_producto,
                '${parametros.bodega}' as bodega_origen_producto,
                0 as pedido_farmacia,
                (select b.total_costo/b.cantidad from inv_bodegas_movimiento_tmp_d b where b.doc_tmp_id = :1 and b.usuario_id = :2 and b.codigo_producto = a.codigo_producto limit 1) as costo_unitario,
                0 as sw_cotizacion_destino
                from ( select c.codigo_producto, c.porcentaje_gravamen, sum(c.cantidad) as numero_unidades from inv_bodegas_movimiento_tmp_d c where c.doc_tmp_id = :1 and c.usuario_id = :2 group by 1,2 ) a
               ) ;`;

        let query = knex.raw(sql, params)
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        console.log("insertarDestalleCotizacionIngreso Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.checkQueryAll(result, 'Error al insertar recepcion parcial cabecera', null, null, transaccion);
    }

    async insertarCabecerTemporalFarmacia(obj: any, tipoPedido, transaccion = null) {

        let multiple = tipoPedido == true ? '1' : '0'

        var sql = " INSERT INTO solicitud_Bodega_principal_aux ( farmacia_id, centro_utilidad, bodega, empresa_destino, centro_destino, bogega_destino, observacion, usuario_id, urgencia_id, multiple )\
                VALUES( :1, :2, :3, :4, :5, :6, :7, :8, :9, :10 );";

        var query = knex.raw(sql, {
            1: obj.empresaDestino, 2: obj.centroDestino, 3: obj.bodegaDestino, 4: obj.empresaId, 5: obj.centroUtilidadId,
            6: obj.bodegaId, 7: obj.observacion, 8: obj.usuario_id, 9: obj.urgencia_id, 10: multiple
        })

        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        console.log("insertarCabecerTemporalFarmacia Query ---------------------------------- ", query.toString());
        return this.Glb.checkQueryAll(result, 'Error al insertar recepcion parcial cabecera', null, null, transaccion);
    }

    async insertarDestalleTemporalFarmacia(obj: any, transaccion = null) {
        var sql = `INSERT INTO solicitud_pro_a_bod_prpal_tmp ( soli_a_bod_prpal_tmp_id, farmacia_id, centro_utilidad, bodega, codigo_producto, cantidad_solic,
            tipo_producto, cantidad_pendiente, usuario_id,empresa_origen_producto,centro_utilidad_origen_producto,bodega_origen_producto,nombre_bodega)
                (SELECT
                    '${obj.empresaDestino}${obj.centroDestino}' || a.codigo_producto || '${obj.empresa_id}${obj.centro_utilidad}${obj.bodega}' as numero_pedido,
                    '${obj.empresaDestino}' as farmacia_id,
                    '${obj.centroDestino}' as centro_utilidad,
                    '${obj.bodegaDestino}' as bodega,
                    a.codigo_producto,
                    a.cantidad as cantidad_solic,
                    ip.tipo_producto_id  as tipo_producto,
                    0 as cantidad_pendiente,
                    a.usuario_id,
                    '${obj.empresa_id}' as empresa_origen_producto,
                    '${obj.centro_utilidad}'  as centro_utilidad_origen_producto,
                    '${obj.bodega}' as bodega_origen_producto,
                    b.descripcion as nombre_bodega
                from (select codigo_producto, sum(cantidad) as cantidad , usuario_id from inv_bodegas_movimiento_tmp_d where doc_tmp_id = ${obj.doc_tmp_id} and usuario_id = ${obj.usuario_id} group by 1, 3) as a
                inner join inventarios_productos ip on ip.codigo_producto  = a.codigo_producto
                inner join bodegas b on b.empresa_id = '${obj.empresa_id}' and b.centro_utilidad  = '${obj.centro_utilidad}' and b.bodega = '${obj.bodega}'
            )`;

        var query = knex.raw(sql)

        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        console.log("insertarDestalleTemporalFarmacia Query ---------------------------------- ", query.toString());
        return this.Glb.checkQueryAll(result, 'Error al insertar recepcion parcial cabecera', null, null, transaccion);
    }

    async consultar_detalle_documento_despacho_trx(numero: any, prefijo: any, empresa: any, transaccion = null) {
        var sql = "SELECT\
               a.codigo_producto,\
               a.lote,\
               a.cantidad::integer,\
               to_char(a.fecha_vencimiento, 'dd-mm-yyyy') as fecha_vencimiento,\
                b.descripcion,\
                b.unidad_id,\
                b.contenido_unidad_venta,\
                c.descripcion as descripcion_unidad,\
                b.codigo_invima,\
                b.codigo_cum,\
                fc_descripcion_producto(b.codigo_producto) as nombre,\
                a.porcentaje_gravamen,\
                a.total_costo,\
                \
                \
                (\
                    CASE WHEN a.porcentaje_gravamen > 0 AND f.sw_entregado_off  IS NOT NULL\
                    THEN replace(to_char( ( (a.valor_unitario / ((a.porcentaje_gravamen / 100) + 1)) * (a.porcentaje_gravamen/100) ) , '9999999999999999999999999999999999999999999999999999999999999999999999999999.99'),' ','')::numeric\
                    ELSE (a.valor_unitario*(a.porcentaje_gravamen/100))\
                    END\
                )as iva,\
                \
                (a.valor_unitario+(a.valor_unitario*(a.porcentaje_gravamen/100))) as valor_unitario_iva,\
                ((a.cantidad)*(a.valor_unitario+(a.valor_unitario*(a.porcentaje_gravamen/100)))) as valor_total_iva_anterior,\
                \
                \
                (\
                    CASE WHEN a.porcentaje_gravamen > 0 AND f.sw_entregado_off  IS NOT NULL\
                    THEN a.cantidad * a.valor_unitario\
                    ELSE ((a.cantidad)*(a.valor_unitario+(a.valor_unitario*(a.porcentaje_gravamen/100))))\
                    END\
                )as valor_total_iva,\
                \
                \
                (((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad) as valor_unit_1,\
                ((a.total_costo/a.cantidad)-(((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad)) as iva_1,\
                ((((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad)*a.cantidad) as valor_total_1,\
                (((a.total_costo/a.cantidad)-(((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad))*a.cantidad) as iva_total_1,\
                (\
                    CASE WHEN a.porcentaje_gravamen > 0 AND f.sw_entregado_off  IS NOT NULL\
                    THEN replace(to_char( ( (a.valor_unitario / ((a.porcentaje_gravamen / 100) + 1)) ) , '9999999999999999999999999999999999999999999999999999999999999999999999999999.99'),' ','')::numeric\
                    ELSE a.valor_unitario\
                    END\
                )as valor_unitario,\
                a.numero_caja,\
                d.sw_insumos,\
                d.sw_medicamento,\
                f.sw_entregado_off\
                FROM\
                    inv_bodegas_movimiento_d as a \
                    inner join inventarios_productos as b on b.codigo_producto = a.codigo_producto\
                    inner join unidades as c on c.unidad_id = b.unidad_id\
                    inner join inv_grupos_inventarios as d on  d.grupo_id = b.grupo_id\
                    LEFT JOIN inv_bodegas_movimiento_despachos_farmacias as f  \
                    ON f.numero = (:1)::integer AND f.prefijo = :2 AND f.empresa_id = :3 \
                WHERE\
                a.empresa_id = :3\
                AND a.prefijo = :2\
                AND a.numero = :1\
                ORDER BY a.codigo_producto";

        var query = knex.raw(sql, { 1: numero, 2: prefijo, 3: empresa });

        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        console.log("consultar_detalle_documento_despacho_trx Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.checkQueryAll(result, 'Error al insertar recepcion parcial cabecera', null, null, transaccion);
    }

    async productos_ingreso_ingreso_orden_compra(ordenPedidoId: any) {
        let sql = `select ibmd.codigo_producto , sum(ibmd.cantidad) as cantidad
                from inv_bodegas_movimiento_ordenes_compra ibmoc
                inner join inv_bodegas_movimiento_d ibmd on ibmd.prefijo = ibmoc.prefijo and ibmd.numero = ibmoc.numero and ibmd.empresa_id = ibmoc.empresa_id
                where ibmoc.orden_pedido_id = :1
                group  by 1;`;

        var query = knex.raw(sql, { 1: ordenPedidoId });
        let result = await this.Glb.builderSelectResponse(query);
        console.log("productos_ingreso_ingreso_orden_compra Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.checkQueryAll(result);
    }

    async ingresoAutorizacion(parametros: any, transaccion = null) {
        var query = knex("inv_bodegas_movimiento_ordenes_compra_prod_autorizados").
            insert({
                orden_pedido_id: parametros.orden_pedido_id,
                codigo_producto: parametros.codigo_producto,
                justificacion_ingreso: parametros.justificacion_ingreso,
                usuario_id_autorizador: parametros.usuario_id_autorizador,
                usuario_id_autorizador_2: parametros.usuario_id_autorizador_2,
                observacion_autorizacion: parametros.observacion_autorizacion,
                lote: parametros.lote,
                fecha_vencimiento: parametros.fecha_vencimiento,
                cantidad: parametros.cantidad,
                fecha_solicitud: parametros.fecha_ingreso,
                porcentaje_gravamen: parametros.porcentaje_gravamen,
                valor_unitario_compra: parametros.valor_unitario_compra,
                valor_unitario_factura: parametros.valor_unitario_factura,
                total_costo: parametros.total_costo,
                empresa_id: parametros.empresa_id,
                prefijo: parametros.prefijo,
                numero: parametros.numero
            });

        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        console.log("ingresoAutorizacion Query ---------------------------------- ", query.toString());
        return this.Glb.checkQueryAll(result, 'Error al insertar en inv_bodegas_movimiento_ordenes_compra_prod_autorizados', null, null, transaccion);
    }

    async listarClienteId(parametros) {

        var query = knex('terceros')
            .select()
            .where('tipo_id_tercero', parametros.tipo_id_tercero)
            .andWhere('tercero_id', parametros.tercero_id);

        console.log("cosulta en listarClienteId >>>> ", query.toString());


        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result, 'Error al obtener el tercero');
    }


    /**
        * +Descripcion: Obtiene la información de un documento de despacho
        * @param {empresaId} string: empresa id del documento
        * @param {prefijo} string : prefijo del documento
        * @param {numero} string :  numero del documento
        * @param {usuarioId} string : usuario que imprime
    */
    async consultarDocumentoDespacho(empresaId: string, prefijo: string, numero: string | number, usuarioId: string | number, transaccion = null) {
        let sql = `select to_char(a.fecha_registro, 'dd-mm-yyyy hh:mi am') as fecha_registro,
        a.prefijo,
        a.numero,
        j.pedido_cliente_id as numero_pedido,
        j.estado_pedido,
        d.inv_tipo_movimiento as tipo_movimiento , d.descripcion as tipo_clase_documento,
        c.descripcion, e.pedido_cliente_id as numero_pedido,
        c.tipo_doc_general_id as tipo_doc_bodega_id,
        na.nombre_auditor as nombre_usuario,
        g.razon_social as nombre_empresa_destino,
        h.descripcion as nombre_bodega_destino,
        i.descripcion as nombre_centro_utilidad,
        (select nombre from system_usuarios where usuario_id = :4) as usuario_imprime,
        to_char(now(), 'dd-mm-yyyy hh:mi AM') as fecha_impresion,
        to_char(j.fecha_registro, 'dd-mm-yyyy hh:mi AM') as fecha_pedido,
        '1' as tipo_pedido,
        '' as farmacia_id,
        j.observacion as descripcion_pedido,
        (SELECT terc.direccion FROM terceros as terc WHERE terc.tipo_id_tercero = j.tipo_id_tercero AND terc.tercero_id = j.tercero_id) as direccion,
        (SELECT terc.direccion FROM terceros as terc WHERE terc.tipo_id_tercero = j.tipo_id_sede AND terc.tercero_id = j.sede_id) as direccion_sede,
        (SELECT k.departamento FROM terceros as a  left join tipo_dptos as k on k.tipo_pais_id=a.tipo_pais_id and k.tipo_dpto_id =a.tipo_dpto_id WHERE  a.tipo_id_tercero = j.tipo_id_sede AND a.tercero_id = j.sede_id ) as departamento,
        (SELECT ob.nombre FROM ventas_ordenes_pedidos_estado as vope LEFT JOIN operarios_bodega as ob ON ob.operario_id = vope.responsable_id WHERE vope.pedido_cliente_id = j.pedido_cliente_id AND vope.estado = '6' ORDER BY vope.fecha_registro DESC limit 1) as nombre_separador,
        df.direccion_domicilio,
        df.telefono_domicilio,
        byvc.barrio as barrio_domicilio,
        p.primer_nombre ||' '|| p.segundo_nombre ||' '|| p.primer_apellido ||' '|| p.segundo_apellido as nombre_paciente
        from  inv_bodegas_movimiento as a
        inner join inv_bodegas_documentos as b on  a.documento_id = b.documento_id AND a.empresa_id = b.empresa_id AND a.centro_utilidad = b.centro_utilidad AND a.bodega = b.bodega
        inner join documentos as c on  c.documento_id = a.documento_id AND c.empresa_id = a.empresa_id
        inner join tipos_doc_generales as d on  d.tipo_doc_general_id = c.tipo_doc_general_id
        inner join inv_bodegas_movimiento_despachos_clientes as e on  e.empresa_id = a.empresa_id AND e.prefijo = a.prefijo AND e.numero = a.numero
        inner join system_usuarios f on a.usuario_id = f.usuario_id
        inner join empresas g on g.empresa_id = a.empresa_id
        inner join bodegas h on h.bodega = a.bodega and h.centro_utilidad = a.centro_utilidad and h.empresa_id = a.empresa_id
        inner join centros_utilidad i on  i.centro_utilidad = a.centro_utilidad and i.empresa_id = a.empresa_id
        inner join ventas_ordenes_pedidos j on j.pedido_cliente_id = e.pedido_cliente_id
        left join(
             select distinct on (a1.pedido_cliente_id)
             b.nombre as nombre_auditor,
             a1.pedido_cliente_id
             from ventas_ordenes_pedidos a1
                     inner JOIN ventas_ordenes_pedidos_estado aa ON aa.pedido_cliente_id = a1.pedido_cliente_id
             inner join system_usuarios as b
             on aa.usuario_id = b.usuario_id
             WHERE a1.pedido_cliente_id = aa.pedido_cliente_id
             and aa.estado  in ('2','8')
             order by a1.pedido_cliente_id, aa.fecha
        ) as na on e.pedido_cliente_id = na.pedido_cliente_id
        left join tramites_dispensacion_pendientes as tdp on tdp.pedido_duana = j.pedido_cliente_id
        left join domicilios_formula as df on df.id = tdp.detalles_domicilio
        left join barrios_y_veredas_cali byvc on df.id_barrio_domicilio = byvc.id
        left join pacientes as p on p.paciente_id = df.paciente_id
        where a.empresa_id = :3
        and a.prefijo = :2
        and a.numero = :1
    union
        select to_char(a.fecha_registro, 'dd-mm-yyyy hh:mi am') as fecha_registro,
        a.prefijo,
        a.numero,
        j.solicitud_prod_a_bod_ppal_id as numero_pedido,
        j.estado as estado_pedido,
        d.inv_tipo_movimiento as tipo_movimiento , d.descripcion as tipo_clase_documento,
        c.descripcion, e.solicitud_prod_a_bod_ppal_id as numero_pedido,
        c.tipo_doc_general_id as tipo_doc_bodega_id,
        na.nombre_auditor as nombre_usuario,
        g.razon_social as nombre_empresa_destino,
        h.descripcion as nombre_bodega_destino,
        i.descripcion as nombre_centro_utilidad,
        (select nombre from system_usuarios where usuario_id = :4) as usuario_imprime,
        to_char(now(), 'dd-mm-yyyy hh:mi AM') as fecha_impresion,
        to_char(j.fecha_registro, 'dd-mm-yyyy hh:mi AM') as fecha_pedido,
        '2' as tipo_pedido,
        j.farmacia_id,
        j.observacion as descripcion_pedido,
        '' as direccion,
        null as direccion_sede,
        null as departamento,
        (SELECT ob.nombre FROM solicitud_productos_a_bodega_principal_estado as spbpe LEFT JOIN operarios_bodega as ob ON ob.operario_id = spbpe.responsable_id WHERE spbpe.solicitud_prod_a_bod_ppal_id = j.solicitud_prod_a_bod_ppal_id AND spbpe.estado = '6' ORDER BY spbpe.fecha_registro DESC limit 1) as nombre_separador,
        df.direccion_domicilio,
        df.telefono_domicilio,
        byvc.barrio as barrio_domicilio,
        p.primer_nombre ||' '|| p.segundo_nombre ||' '|| p.primer_apellido ||' '|| p.segundo_apellido as nombre_paciente
        from  inv_bodegas_movimiento as a
        inner join inv_bodegas_documentos as b on  a.documento_id = b.documento_id AND a.empresa_id = b.empresa_id AND a.centro_utilidad = b.centro_utilidad AND a.bodega = b.bodega
        inner join documentos as c on  c.documento_id = a.documento_id AND c.empresa_id = a.empresa_id
        inner join tipos_doc_generales as d on  d.tipo_doc_general_id = c.tipo_doc_general_id
        inner join inv_bodegas_movimiento_despachos_farmacias as e on  e.empresa_id = a.empresa_id AND e.prefijo = a.prefijo AND e.numero = a.numero
        inner join system_usuarios f on a.usuario_id = f.usuario_id
        inner join empresas g on g.empresa_id = a.empresa_id
        inner join bodegas h on h.bodega = a.bodega and h.centro_utilidad = a.centro_utilidad and h.empresa_id = a.empresa_id
        inner join centros_utilidad i on  i.centro_utilidad = a.centro_utilidad and i.empresa_id = a.empresa_id
        inner join solicitud_productos_a_bodega_principal j on j.solicitud_prod_a_bod_ppal_id = e.solicitud_prod_a_bod_ppal_id
        left join(
            select distinct on (a.solicitud_prod_a_bod_ppal_id)
               b.nombre as nombre_auditor,
               a.solicitud_prod_a_bod_ppal_id
               from solicitud_productos_a_bodega_principal a
                       inner JOIN solicitud_productos_a_bodega_principal_estado aa ON aa.solicitud_prod_a_bod_ppal_id = a.solicitud_prod_a_bod_ppal_id
               inner join system_usuarios as b
               on aa.usuario_id = b.usuario_id
               WHERE a.solicitud_prod_a_bod_ppal_id = aa.solicitud_prod_a_bod_ppal_id
               and aa.estado in ('2','8')
               order by a.solicitud_prod_a_bod_ppal_id, aa.fecha
        ) as na on e.solicitud_prod_a_bod_ppal_id = na.solicitud_prod_a_bod_ppal_id
        left join ventas_ordenes_pedido_multiple_clientes as vopmc on vopmc.id_orden_pedido_origen = j.solicitud_prod_a_bod_ppal_id or vopmc.id_orden_pedido_final = j.solicitud_prod_a_bod_ppal_id
        left join tramites_dispensacion_pendientes as tdp on tdp.pedido_farmacia = vopmc.id_orden_pedido_origen
        left join domicilios_formula as df on df.id = tdp.detalles_domicilio
        left join barrios_y_veredas_cali byvc on df.id_barrio_domicilio = byvc.id
        left join pacientes as p on p.paciente_id = df.paciente_id
        where a.empresa_id = :3
        and a.prefijo = :2
        and a.numero = :1`;
        let query = knex.raw(sql, { 1: numero, 2: prefijo, 3: empresaId, 4: usuarioId });
        // console.log("consultarDocumentoDespacho Query ---------------------------------- ", this.Glb.sql(query))
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error [[ consultarDocumentoDespacho ]]', true, null, transaccion);
    }

    /**
        * +Descripcion: Obtiene la información de un documento de despacho
        * @param {empresaId} string: empresa id del documento
        * @param {prefijo} string : prefijo del documento
        * @param {numero} string :  numero del documento
        * @param {usuarioId} string : usuario que imprime
    */
    async consultarDocumentoDespacho2(empresaId: string, prefijo: string, numero: string | number, usuarioId: string | number, transaccion = null) {
        let sql = `select to_char(a.fecha_registro, 'dd-mm-yyyy hh:mi am') as fecha_registro,
        a.prefijo,
        a.numero,
        j.pedido_cliente_id as numero_pedido,
        j.estado_pedido,
        d.inv_tipo_movimiento as tipo_movimiento , d.descripcion as tipo_clase_documento,
        c.descripcion, e.pedido_cliente_id as numero_pedido,
        c.tipo_doc_general_id as tipo_doc_bodega_id,
        na.nombre_auditor as nombre_usuario,
        g.razon_social as nombre_empresa_destino,
        h.descripcion as nombre_bodega_destino,
        i.descripcion as nombre_centro_utilidad,
        (select nombre from system_usuarios where usuario_id = :4) as usuario_imprime,
        to_char(now(), 'dd-mm-yyyy hh:mi AM') as fecha_impresion,
        to_char(j.fecha_registro, 'dd-mm-yyyy hh:mi AM') as fecha_pedido,
        '1' as tipo_pedido,
        '' as farmacia_id,
        j.observacion as descripcion_pedido,
        (SELECT terc.direccion FROM terceros as terc WHERE terc.tipo_id_tercero = j.tipo_id_tercero AND terc.tercero_id = j.tercero_id) as direccion,
        (SELECT terc.direccion FROM terceros as terc WHERE terc.tipo_id_tercero = j.tipo_id_sede AND terc.tercero_id = j.sede_id) as direccion_sede,
        (SELECT k.departamento FROM terceros as a  left join tipo_dptos as k on k.tipo_pais_id=a.tipo_pais_id and k.tipo_dpto_id =a.tipo_dpto_id WHERE  a.tipo_id_tercero = j.tipo_id_sede AND a.tercero_id = j.sede_id ) as departamento,
        (SELECT ob.nombre FROM ventas_ordenes_pedidos_estado as vope LEFT JOIN operarios_bodega as ob ON ob.operario_id = vope.responsable_id WHERE vope.pedido_cliente_id = j.pedido_cliente_id AND vope.estado = '6' ORDER BY vope.fecha_registro DESC limit 1) as nombre_separador
        from  inv_bodegas_movimiento as a
        inner join inv_bodegas_documentos as b on  a.documento_id = b.documento_id AND a.empresa_id = b.empresa_id AND a.centro_utilidad = b.centro_utilidad AND a.bodega = b.bodega
        inner join documentos as c on  c.documento_id = a.documento_id AND c.empresa_id = a.empresa_id
        inner join tipos_doc_generales as d on  d.tipo_doc_general_id = c.tipo_doc_general_id
        inner join inv_bodegas_movimiento_despachos_clientes as e on  e.empresa_id = a.empresa_id AND e.prefijo = a.prefijo AND e.numero = a.numero
        inner join system_usuarios f on a.usuario_id = f.usuario_id
        inner join empresas g on g.empresa_id = a.empresa_id
        inner join bodegas h on h.bodega = a.bodega and h.centro_utilidad = a.centro_utilidad and h.empresa_id = a.empresa_id
        inner join centros_utilidad i on  i.centro_utilidad = a.centro_utilidad and i.empresa_id = a.empresa_id
        inner join ventas_ordenes_pedidos j on j.pedido_cliente_id = e.pedido_cliente_id
        left join(
             select distinct on (a1.pedido_cliente_id)
             b.nombre as nombre_auditor,
             a1.pedido_cliente_id
             from ventas_ordenes_pedidos a1
                     inner JOIN ventas_ordenes_pedidos_estado aa ON aa.pedido_cliente_id = a1.pedido_cliente_id
             inner join system_usuarios as b
             on aa.usuario_id = b.usuario_id
             WHERE a1.pedido_cliente_id = aa.pedido_cliente_id
             and aa.estado  in ('2','8')
             order by a1.pedido_cliente_id, aa.fecha
        ) as na on e.pedido_cliente_id = na.pedido_cliente_id
        where a.empresa_id = :3
        and a.prefijo = :2
        and a.numero = :1
    union
        select to_char(a.fecha_registro, 'dd-mm-yyyy hh:mi am') as fecha_registro,
        a.prefijo,
        a.numero,
        j.solicitud_prod_a_bod_ppal_id as numero_pedido,
        j.estado as estado_pedido,
        d.inv_tipo_movimiento as tipo_movimiento , d.descripcion as tipo_clase_documento,
        c.descripcion, e.solicitud_prod_a_bod_ppal_id as numero_pedido,
        c.tipo_doc_general_id as tipo_doc_bodega_id,
        na.nombre_auditor as nombre_usuario,
        g.razon_social as nombre_empresa_destino,
        h.descripcion as nombre_bodega_destino,
        i.descripcion as nombre_centro_utilidad,
        (select nombre from system_usuarios where usuario_id = :4) as usuario_imprime,
        to_char(now(), 'dd-mm-yyyy hh:mi AM') as fecha_impresion,
        to_char(j.fecha_registro, 'dd-mm-yyyy hh:mi AM') as fecha_pedido,
        '2' as tipo_pedido,
        j.farmacia_id,
        j.observacion as descripcion_pedido,
        '' as direccion,
        null as direccion_sede,
        null as departamento,
        (SELECT ob.nombre FROM solicitud_productos_a_bodega_principal_estado as spbpe LEFT JOIN operarios_bodega as ob ON ob.operario_id = spbpe.responsable_id WHERE spbpe.solicitud_prod_a_bod_ppal_id = j.solicitud_prod_a_bod_ppal_id AND spbpe.estado = '6' ORDER BY spbpe.fecha_registro DESC limit 1) as nombre_separador
        from  inv_bodegas_movimiento as a
        inner join inv_bodegas_documentos as b on  a.documento_id = b.documento_id AND a.empresa_id = b.empresa_id AND a.centro_utilidad = b.centro_utilidad AND a.bodega = b.bodega
        inner join documentos as c on  c.documento_id = a.documento_id AND c.empresa_id = a.empresa_id
        inner join tipos_doc_generales as d on  d.tipo_doc_general_id = c.tipo_doc_general_id
        inner join inv_bodegas_movimiento_despachos_farmacias as e on  e.empresa_id = a.empresa_id AND e.prefijo = a.prefijo AND e.numero = a.numero
        inner join system_usuarios f on a.usuario_id = f.usuario_id
        inner join empresas g on g.empresa_id = a.empresa_id
        inner join bodegas h on h.bodega = a.bodega and h.centro_utilidad = a.centro_utilidad and h.empresa_id = a.empresa_id
        inner join centros_utilidad i on  i.centro_utilidad = a.centro_utilidad and i.empresa_id = a.empresa_id
        inner join solicitud_productos_a_bodega_principal j on j.solicitud_prod_a_bod_ppal_id = e.solicitud_prod_a_bod_ppal_id
        left join(
            select distinct on (a.solicitud_prod_a_bod_ppal_id)
               b.nombre as nombre_auditor,
               a.solicitud_prod_a_bod_ppal_id
               from solicitud_productos_a_bodega_principal a
                       inner JOIN solicitud_productos_a_bodega_principal_estado aa ON aa.solicitud_prod_a_bod_ppal_id = a.solicitud_prod_a_bod_ppal_id
               inner join system_usuarios as b
               on aa.usuario_id = b.usuario_id
               WHERE a.solicitud_prod_a_bod_ppal_id = aa.solicitud_prod_a_bod_ppal_id
               and aa.estado in ('2','8')
               order by a.solicitud_prod_a_bod_ppal_id, aa.fecha
        ) as na on e.solicitud_prod_a_bod_ppal_id = na.solicitud_prod_a_bod_ppal_id
        where a.empresa_id = :3
        and a.prefijo = :2
        and a.numero = :1`;
        let query = knex.raw(sql, { 1: numero, 2: prefijo, 3: empresaId, 4: usuarioId });
        // console.log("consultarDocumentoDespacho Query ---------------------------------- ", this.Glb.sql(query))
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result);
    }


    /**
        * +Descripcion: Obtiene la información de un documento de despacho
        * @param {empresaId} string: empresa id del documento
        * @param {prefijo} string : prefijo del documento
        * @param {numero} string :  numero del documento
    */
    async consultarDetalleDocumentoDespacho(empresaId: string, prefijo: string, numero: string | number, transaccion = null) {
        let sql = `SELECT
        a.codigo_producto,
        a.lote,
        a.cantidad::integer,
        to_char(a.fecha_vencimiento, 'dd-mm-yyyy') as fecha_vencimiento,
         b.descripcion,
         b.unidad_id,
         b.contenido_unidad_venta,
         c.descripcion as descripcion_unidad,
         b.codigo_invima,
         b.codigo_cum,
         fc_descripcion_producto(b.codigo_producto) as nombre,
         a.porcentaje_gravamen,
         a.total_costo,


         (
             CASE WHEN a.porcentaje_gravamen > 0 AND f.sw_entregado_off  IS NOT NULL
             THEN replace(to_char( ( (a.valor_unitario / ((a.porcentaje_gravamen / 100) + 1)) * (a.porcentaje_gravamen/100) ) , '9999999999999999999999999999999999999999999999999999999999999999999999999999.99'),' ','')::numeric
             ELSE (a.valor_unitario*(a.porcentaje_gravamen/100))
             END
         )as iva,

         (a.valor_unitario+(a.valor_unitario*(a.porcentaje_gravamen/100))) as valor_unitario_iva,
         ((a.cantidad)*(a.valor_unitario+(a.valor_unitario*(a.porcentaje_gravamen/100)))) as valor_total_iva_anterior,


         (
             CASE WHEN a.porcentaje_gravamen > 0 AND f.sw_entregado_off  IS NOT NULL
             THEN a.cantidad * a.valor_unitario
             ELSE ((a.cantidad)*(a.valor_unitario+(a.valor_unitario*(a.porcentaje_gravamen/100))))
             END
         )as valor_total_iva,


         (((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad) as valor_unit_1,
         ((a.total_costo/a.cantidad)-(((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad)) as iva_1,
         ((((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad)*a.cantidad) as valor_total_1,
         (((a.total_costo/a.cantidad)-(((a.total_costo)/((a.porcentaje_gravamen/100)+1))/a.cantidad))*a.cantidad) as iva_total_1,
         (
             CASE WHEN a.porcentaje_gravamen > 0 AND f.sw_entregado_off  IS NOT NULL
             THEN replace(to_char( ( (a.valor_unitario / ((a.porcentaje_gravamen / 100) + 1)) ) , '9999999999999999999999999999999999999999999999999999999999999999999999999999.99'),' ','')::numeric
             ELSE a.valor_unitario
             END
         )as valor_unitario,
         a.numero_caja,
         d.sw_insumos,
         d.sw_medicamento,
         f.sw_entregado_off
         FROM
             inv_bodegas_movimiento_d as a
             inner join inventarios_productos as b on b.codigo_producto = a.codigo_producto
             inner join unidades as c on c.unidad_id = b.unidad_id
             inner join inv_grupos_inventarios as d on  d.grupo_id = b.grupo_id
             LEFT JOIN inv_bodegas_movimiento_despachos_farmacias as f
             ON f.numero = (:1)::integer AND f.prefijo = :2 AND f.empresa_id = :3
         WHERE
         a.empresa_id = :3
         AND a.prefijo = :2
         AND a.numero = :1
         ORDER BY a.codigo_producto`;
        let query = knex.raw(sql, { 1: numero, 2: prefijo, 3: empresaId });
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error [[consultarDocumentoDespacho]]', null, null, transaccion);
    }


    /**
        * +Descripcion: Obtiene la información adicional segun el documento
        * @param {empresaId} string: empresa id del documento
        * @param {prefijo} string : prefijo del documento
        * @param {numero} string|number :  numero del documento
        * @param {tipoDocumento} string : tipo de documento E008, E007)
    */
    async consultarDatosAdicionalesDocumento(empresaId: string, prefijo: string, numero: string | number, tipoDocumento: string, transaccion = null) {
        let cases = ['E008'];
        let sql = "";
        switch (tipoDocumento) {
            case 'E008':
                sql = "select * From\
                        (\
                            (\
                            SELECT  'CLIENTES'  as tipo_de_despacho,\
                                a.tipo_id_tercero || ' ' || a.tercero_id || ' : '|| b.nombre_tercero as cliente,\
                                d.nombre_tercero as sede,k.departamento\
                                FROM    inv_bodegas_movimiento_despachos_clientes as a\
                                inner join terceros as b on (b.tipo_id_tercero = a.tipo_id_tercero AND b.tercero_id = a.tercero_id )\
                                left join ventas_ordenes_pedidos as c on (c.pedido_cliente_id = a.pedido_cliente_id)\
                                left join terceros as d on (d.tipo_id_tercero = c.tipo_id_sede AND d.tercero_id = c.sede_id)\
                                left join tipo_dptos as k on k.tipo_pais_id=b.tipo_pais_id and k.tipo_dpto_id =b.tipo_dpto_id\
                                WHERE   a.empresa_id = :3\
                                AND a.prefijo = :2\
                                AND a.numero = :1\
                            )\
                            UNION ALL\
                            (\
                                SELECT  'FARMACIAS'  as tipo_de_despacho,\
                                e.empresa_id || ' - '|| e.razon_social ||' ::: '||c.descripcion as farmacia,\
                                null as sede,f.departamento\
                                FROM    inv_bodegas_movimiento_despachos_farmacias as a\
                                JOIN solicitud_productos_a_bodega_principal as b ON (a.solicitud_prod_a_bod_ppal_id = b.solicitud_prod_a_bod_ppal_id)\
                                JOIN bodegas as c ON (b.farmacia_id = c.empresa_id)\
                                AND (b.centro_utilidad = c.centro_utilidad)\
                                AND (b.bodega = c.bodega)\
                                JOIN centros_utilidad as d ON (c.centro_utilidad = d.centro_utilidad)\
                                AND (c.empresa_id = d.empresa_id)\
                                JOIN empresas as e ON (d.empresa_id = e.empresa_id)\
                                left JOIN tipo_dptos as f on f.tipo_pais_id=d.tipo_pais_id and f.tipo_dpto_id =d.tipo_dpto_id\
                                WHERE   a.empresa_id = :3\
                                AND a.prefijo = :2\
                                AND a.numero = :1\
                            )\
                        )as x";
                break;
        }

        let query = knex.raw(sql, { 1: numero, 2: prefijo, 3: empresaId });
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, cases.includes(tipoDocumento) ? 'Error [[consultarDatosAdicionalesDocumento]]' : false, cases.includes(tipoDocumento), null, transaccion);
    }


    async listarDocumetosGenerados(parametros: any, transaccion = null) {
        console.log("parametros >>>> ", parametros);


        var where = "";
        var select = "";
        var inner = "";

        if (parametros.numeroDocumento !== '') {
            where = " WHERE numero_doc ilike '%" + parametros.numeroDocumento + "%' ";
        }

        if (parametros.tipoDocGeneralId === 'I012' || parametros.tipoDocGeneralId === 'I014') {
            select = ", dc.numero_doc_cliente, dc.tercero_id, dc.tipo_id_tercero, dc.prefijo_doc_cliente";
            inner = " join inv_bodegas_movimiento_devolucion_cliente as dc on (m.prefijo = dc.prefijo and m.numero = dc.numero)";
        } else if (parametros.tipoDocGeneralId === 'E007') {
            select = ", ce.concepto_egreso_id as numero_doc_cliente, ce.tercero_id, ce.tipo_id_tercero";
            inner = " join inv_bodegas_movimiento_conceptos_egresos as ce on (m.prefijo = ce.prefijo and m.numero = ce.numero and ce.empresa_id = m.empresa_id)";
        } else if (parametros.tipoDocGeneralId === 'I007') {
            select = ", mp.tipo_prestamo_id as numero_doc_cliente, mp.tercero_id, mp.tipo_id_tercero";
            inner = " join inv_bodegas_movimiento_prestamos as mp on (m.prefijo = mp.prefijo and m.numero = mp.numero)";
        } else if (parametros.tipoDocGeneralId === 'I011') {
            select = ", df.numero_doc_farmacia as numero_doc_cliente, df.prefijo_doc_farmacia as prefijo_doc_cliente";
            inner = " join inv_bodegas_movimiento_devolucion_farmacia as df on (m.prefijo = df.prefijo and m.numero = df.numero)";
        } else if (parametros.tipoDocGeneralId === 'I015') {
            select = ", itf.numero_doc_farmacia as numero_doc_cliente, itf.prefijo_doc_farmacia as prefijo_doc_cliente";
            inner = " join inv_bodegas_movimiento_ingresos_traslados_farmacia as itf on (m.prefijo = itf.prefijo and m.numero = itf.numero)";
        }

        var paginacion = `LIMIT ${Stns.limit}
                        OFFSET ${((parametros.pagina - 1) * Stns.limit)}`;

        paginacion = (parametros.numeroDocumento !== '') ? '' : paginacion;

        var sql = `select DISTINCT * from(
                    select
                        m.*,
                        m.prefijo || '-' || m.numero as numero_doc,
                        c.inv_tipo_movimiento as tipo_movimiento,
                        b.tipo_doc_general_id as tipo_doc_bodega_id,
                        c.descripcion as tipo_clase_documento,
                        b.descripcion  ${select}
                    FROM
                        inv_bodegas_movimiento as m
                        inner join inv_bodegas_documentos as a on(
                            a.documento_id = m.documento_id
                            AND a.empresa_id = m.empresa_id
                            AND a.centro_utilidad = m.centro_utilidad
                            AND a.bodega = m.bodega
                        )
                        inner join documentos as b on(
                            b.documento_id = a.documento_id
                            AND b.empresa_id = a.empresa_id
                            AND b.tipo_doc_general_id = :4
                        )
                        inner join tipos_doc_generales as c on(
                            c.tipo_doc_general_id = b.tipo_doc_general_id
                            AND c.inv_tipo_movimiento = :5
                        ) ${inner}
                    WHERE
                        m.empresa_id = :1
                        AND m.centro_utilidad = :2
                        AND m.bodega = :3
                    ORDER BY
                        m.fecha_registro DESC
                    ) as a ${where}
                    ORDER BY
                        a.fecha_registro DESC
                   ${paginacion} `;

        var query = knex.raw(sql, { 1: parametros.empresaId, 2: parametros.centroUtilidadId, 3: parametros.bodegaId, 4: parametros.tipoDocGeneralId, 5: parametros.invTipoMovimiento });
        if (transaccion) query.transacting(transaccion);
        console.log("listarDocumetosGenerados Query ---------------------------------- ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al consultar los documentos de bodegas', null, null, transaccion);

    }

    async consultarAutorizacionesIngreso(parametros: any) {

        var sql = `    select
        empresa_id,
        numero,
        prefijo,
        orden_pedido_id,
        codigo_producto,
        lote,
        to_char(fecha_vencimiento,'DD/MM/YYYY') as fecha_vencimiento,
        (select nombre from system_usuarios where usuario_id = usuario_id_autorizador)  as usuario_id_autorizadors_1,
        (select nombre from system_usuarios where usuario_id = usuario_id_autorizador_2)  as usuario_id_autorizadors_2,
        usuario_id_autorizador_2,
        observacion_autorizacion,
        porcentaje_gravamen,
        valor_unitario_compra,
        valor_unitario_factura,
        justificacion_ingreso,
        cantidad,
        total_costo,
        fecha_solicitud,
        autorizados_id,
        fc_descripcion_producto(codigo_producto) as descripcion_producto
    from
        inv_bodegas_movimiento_ordenes_compra_prod_autorizados
    where
        empresa_id = :1
        and prefijo = :2
        and numero = :3;`


        var query = knex.raw(sql, { 1: parametros.empresa_id, 2: parametros.prefijo, 3: parametros.numero });
        // console.log("consultarAutorizacionesIngreso Query ---------------------------------- ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result, 'NO TIENE PRODUCTOS AUTORIZADOS');


    }


    async consultarAutorizacionesProveedor(parametros: any) {

        var sql = `select
        a.orden_pedido_id,
        (d.tipo_id_tercero || ' ' || d.tercero_id || ' : '|| d.nombre_tercero) as proveedor
    from
        inv_bodegas_movimiento_ordenes_compra as a
    inner join
        compras_ordenes_pedidos as b
        on a.orden_pedido_id = b.orden_pedido_id
    inner join
        terceros_proveedores as c
        on b.codigo_proveedor_id = c.codigo_proveedor_id
        and c.empresa_id = :1
    inner  join
        terceros as d
        on c. tipo_id_tercero = d.tipo_id_tercero
        and c. tercero_id = d.tercero_id
    where
        a.empresa_id = :1
        and a.prefijo = :2
        and a.numero = :3;`;

        var query = knex.raw(sql, { 1: parametros.empresa_id, 2: parametros.prefijo, 3: parametros.numero });
        // console.log("consultarAutorizacionesProveedor Query ---------------------------------- ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result, 'Error al consultar la autorizacion de proveedor');

    }

    async listarTorres(parametros: any) {
        var sql = `  select
                        distinct case
                            when t.torre is null then 'Sin Torre'
                            else t.torre
                        end as torre
                    from
                        "inv_bodegas_movimiento_d" as "d"
                    left join
                            "param_torreproducto" as "t"
                                on
                        "d"."codigo_producto" = "t"."codigo_producto"
                    where
                        "d"."prefijo" = :1
                        and "d"."numero" = :2`;

        var query = knex.raw(sql, { 1: parametros.prefijo, 2: parametros.numero });
        // console.log("listarTorres Query ---------------------------------- ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result, 'Error al consultar las torres del documento');

    }

    async consultar_torre_documento(parametros: any) {
        var sql = `select
                        "a"."codigo_producto",
                        "a"."lote",
                        "a"."cantidad"::integer,
                        to_char("a"."fecha_vencimiento", 'dd-mm-yyyy') as fecha_vencimiento,
                        fc_descripcion_producto("b"."codigo_producto") as nombre,
                        "param"."torre"
                    from
                        "inv_bodegas_movimiento_d" as "a"
                        inner join "inventarios_productos" as "b" on "a"."codigo_producto" = "b"."codigo_producto"
                        left join "param_torreproducto" as "param" on "param"."codigo_producto" = "a"."codigo_producto"
                    where
                        "a"."empresa_id" = :1
                        and "a"."prefijo" = :2
                        and "a"."numero" = :3
                        and "param"."torre" = :4
                    order by
                        "param"."torre" asc`;

        var query = knex.raw(sql, { 1: parametros.empresaId, 2: parametros.prefijo, 3: parametros.numero, 4: parametros.torre });
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result, 'Error al consultar la torre');

    }


    async eliminarProductoMovimientoBodegaTemporal(itemId, transaccion = null) {
        let query = knex("inv_bodegas_movimiento_tmp_d").
            where('item_id', itemId).del();
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error Eliminado el Producto del Documento Temporal Clientes', null, null, transaccion);
    }



    /**
     * Consulta SQL que ontiene el ultimo valor (id) de la tabla inv_bodegas_movimiento_tmp
     * @returns
     */
    async obtenerIdentificadorMovimientoTemporal() {
        let sql = `SELECT (COALESCE(MAX(doc_tmp_id),0) + 1) as doc_tmp_id FROM inv_bodegas_movimiento_tmp;`
        const query = knex.raw(sql);
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al ontener el identificador del movimineto temporal', 'doc_tmp_id');
    }

    /**
     * Cosnutal SQL - ingresa el movimiento del temporal del documento
     * @param obj array { doc_tmp_id, observacion, usuario_id, bodega_doc_id }
     * @returns
     */
    async ingresarMovimientoBodegaTemporal(docTmpId, usuarioId, bodegaDocId, observacion, transaccion = null) {
        let sql = `INSERT INTO inv_bodegas_movimiento_tmp (doc_tmp_id, usuario_id, bodegas_doc_id, observacion, fecha_registro) VALUES ( :1, :2, :3, :4, now())`;
        const query = knex.raw(sql, { 1: docTmpId, 2: usuarioId, 3: bodegaDocId, 4: observacion });
        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de ingresarMovimientoBodegaTemporal ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el docuemento temporal', null, null, transaccion);
    }

    /**
     * Cosnutal SQL - valodar la cantidad de unidades en un temporal
     * @return
     */
    async obtenerCantidadTotalIngresada(docTmpId, empresaId, centroUtilidadId, bodegaId, codigoProducto, transaccion = null) {
        var sql = ` select ${Array.isArray(codigoProducto) ? `codigo_producto, ` : ``} coalesce(sum(cantidad), 0) as cantidad_total from inv_bodegas_movimiento_tmp_d  where doc_tmp_id = :1 and empresa_id = :2 and centro_utilidad = :3 and bodega = :4 and codigo_producto ${Array.isArray(codigoProducto) ? `in (` + codigoProducto.join(`,`) + `) GROUP BY 1` : `= '${codigoProducto}'`} ; `;
        const query = knex.raw(sql, { 1: docTmpId, 2: empresaId, 3: centroUtilidadId, 4: bodegaId, 5: codigoProducto })
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, null, 'cantidad_total', null, transaccion);
    }

    /**
     * Cosnutal SQL - Inserta registros (detalle) en la tabla principal (temporal) de los detalles de movimientos de bodega
     * @returns
     */
    async ingresarDetalleMovimientoBodegaTemporal(empresaId, centroUtilidadId, bodegaId, docTmpId, codigoProducto, cantidad, lote, fechaVencimiento, iva, valorUnitario, totalCosto, totalCostoPedido, usuarioId) {
        console.log("entra en MovimientosBodegasModel.prototype.ingresar_detalle_movimiento_bodega_temporal ****************************************************");
        console.log("total_costo = ", totalCosto);
        let sql = " INSERT INTO inv_bodegas_movimiento_tmp_d (doc_tmp_id, empresa_id, centro_utilidad, bodega, codigo_producto, cantidad, \
            porcentaje_gravamen, total_costo, fecha_vencimiento, lote, local_prod, total_costo_pedido, valor_unitario, usuario_id) \
            VALUES ( :1, :2, :3, :4, :5, :6, :7, :8, :9, :10, :11, :12, :13, :14) RETURNING item_id; ";
        const query = knex.raw(sql, { 1: docTmpId, 2: empresaId, 3: centroUtilidadId, 4: bodegaId, 5: codigoProducto, 6: cantidad, 7: iva, 8: totalCosto, 9: fechaVencimiento, 10: lote, 11: '', 12: totalCostoPedido, 13: valorUnitario, 14: usuarioId });
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al agregar item al detalle', 'item_id');
    }


    /**
        * Descripcion: Eliminar Justificacion de Producto
        * @return {response {error: bool, payload: any[]}}
    */
    async eliminarDetalleMovimientoBodegaTemporal(docTmpId, usuarioId, transaccion = null) {
        let sql = "DELETE FROM inv_bodegas_movimiento_tmp_d WHERE doc_tmp_id = :1 AND usuario_id = :2 ;";
        let query = knex.raw(sql, { 1: docTmpId, 2: usuarioId });
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'No se elimino ningun producto del temporal de bodega', null, null, transaccion);
    }


    /**
        * Descripcion: Eliminar Justificacion de Producto
        * @return {response {error: bool, payload: any[]}}
    */
    async eliminarMovimientoBodegaTemporal(docTmpId, usuarioId, transaccion = null) {
        let sql = "DELETE FROM inv_bodegas_movimiento_tmp WHERE doc_tmp_id = :1 AND usuario_id = :2 ;";
        let query = knex.raw(sql, { 1: docTmpId, 2: usuarioId });
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'No se elimino ningun tempotal de bodega', null, null, transaccion);
    }

    gettblsAdc(obj){
        let tb = this.tblsAdc[obj.tb];
        if(!tb && obj.throws !== false) throw {msg: 'Informacion de la tabla adicional no identificada.'}
        return tb;
    }


    async eliminarMovimientoBodegaTemporaltblsAdc(obj, transaccion = null) {
        let tb = this.gettblsAdc(obj)
        let sql = `DELETE FROM ${tb.tabla} WHERE doc_tmp_id = :1 AND usuario_id = :2 ;`;
        let query = knex.raw(sql, { 1: obj.docTempId, 2: obj.usuarioId });
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'No se elimino ningun tempotal de bodega', null, null, transaccion);
    }

    async insertarMovimientoBodegaTemporaltblsAdc(obj, transaccion = null) {
        let tb = this.gettblsAdc(obj)
        var query = knex(tb.tabla).insert(obj.data);
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'No se elimino ningun tempotal de bodega', null, null, transaccion);
    }

    

    /**
        * Descripcion:  Actualizar bodegas_doc_id en documento temporal.
        * @return {response {error: bool, payload: any[]}}
    */
    async actualizarTipoDocumentoTemporal(docTmpId, usuarioId, bodegasDocId, transaccion = null) {
        let sql = " update inv_bodegas_movimiento_tmp set bodegas_doc_id = :3 where doc_tmp_id = :1  and usuario_id = :2; ";
        let query = knex.raw(sql, { 1: docTmpId, 2: usuarioId, 3: bodegasDocId });
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error Actualizando el documento Temporal', null, null, transaccion);
    }


    /**
    * Cosnutal SQL - valodar la cantidad de unidades en un temporal
    * @return
    */
    async consultarProductosAuditados(docTmpId, usuarioSeparador) {
        var sql = `SELECT DISTINCT doc_tmp_id, *
            FROM
            (SELECT b.item_id,
                    b.doc_tmp_id,
                    b.codigo_producto,
                    fc_descripcion_producto(b.codigo_producto) AS descripcion_producto,
                    b.cantidad :: integer AS cantidad_ingresada,
                    to_char(b.fecha_vencimiento, 'dd-mm-yyyy') AS fecha_vencimiento,
                    b.lote,
                    b.auditado,
                    b.empresa_id,
                    b.centro_utilidad,
                    c.existencia_actual,
                    d.existencia::integer AS existencia_bodega,
                    b.numero_caja,
                    (b.numero_caja ||' - ' || case b.tipo_caja when'0' then 'caja' when '1' then 'nevera' else 'bolsa' end) as tipo_numero_caja
            FROM inv_bodegas_movimiento_tmp a
            INNER JOIN inv_bodegas_movimiento_tmp_d b ON a.doc_tmp_id = b.doc_tmp_id
            AND a.usuario_id = b.usuario_id
            AND b.auditado = '1'
            LEFT JOIN existencias_bodegas_lote_fv c ON c.empresa_id = b.empresa_id
            AND c.centro_utilidad = b.centro_utilidad
            AND c.codigo_producto = b.codigo_producto
            AND c.lote = b.lote
            AND c.fecha_vencimiento = b.fecha_vencimiento
            AND c.bodega = b.bodega
            LEFT JOIN existencias_bodegas d ON d.empresa_id = b.empresa_id
            AND d.centro_utilidad = b.centro_utilidad
            AND d.codigo_producto = b.codigo_producto
            AND b.bodega = d.bodega
            WHERE a.doc_tmp_id = :1
                AND a.usuario_id = :2
            UNION SELECT 0 AS item_id,
                            b.doc_tmp_id,
                            b.codigo_producto,
                            fc_descripcion_producto(b.codigo_producto) AS descripcion_producto,
                            0 AS cantidad_ingresada,
                            NULL AS fecha_vencimiento,
                            '' AS lote,
                            '1' AS auditado,
                            '' AS empresa_id,
                            '' AS centro_utilidad,
                            0 AS existencia_actual,
                            0 AS existencia_bodega,
                            0 AS numero_caja,
                            null as tipo_numero_caja
            FROM inv_bodegas_movimiento_tmp a
            INNER JOIN inv_bodegas_movimiento_tmp_justificaciones_pendientes b ON a.doc_tmp_id = b.doc_tmp_id
            AND a.usuario_id = b.usuario_id
            WHERE a.doc_tmp_id = :1
                AND a.usuario_id = :2
                AND b.codigo_producto not in
                (SELECT aa.codigo_producto
                    FROM inv_bodegas_movimiento_tmp_d aa
                    WHERE aa.doc_tmp_id = :1
                    AND aa.usuario_id = :2 )
                AND COALESCE(b.justificacion_auditor, '') <> '' ) AS a`;
        const query = knex.raw(sql, { 1: docTmpId, 2: usuarioSeparador })
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }


    async consultarDetalleMovimientoBodegaTemporalPorTermino(docTmpId, terminoBusqueda, filtro, usuarioSeparador) {
        let sqlAux = "";
        let termino = `%${terminoBusqueda}%`;

        if (filtro.codigoBarras) {
            termino = terminoBusqueda;
            sqlAux = ` where a.codigo_barras = :3 ${filtro.sinAuditar ? "" : "and a.auditado = '0'"}`;
        } else if (filtro.descripcionProducto) {
            sqlAux = ` where a.descripcion_producto ilike :3 ${filtro.sinAuditar ? "" : "and a.auditado = '0'"}`;
        } else if (filtro.codigoProducto) {
            termino = terminoBusqueda;
            sqlAux = " where  a.codigo_producto = :3";
        }

        if (filtro.noAuditados) sqlAux += " and a.auditado = '0' ";

        var sql = ` SELECT *
        FROM
          (SELECT b.item_id,
                  b.doc_tmp_id,
                  b.empresa_id,
                  b.centro_utilidad AS centro_utilidad_id,
                  b.bodega AS bodega_id,
                  b.codigo_producto,
                  fc_descripcion_producto(b.codigo_producto) AS descripcion_producto,
                  b.cantidad :: integer AS cantidad_ingresada,
                  b.porcentaje_gravamen,
                  b.total_costo,
                  to_char(b.fecha_vencimiento, 'dd-mm-yyyy') AS fecha_vencimiento,
                  to_char(b.fecha_vencimiento, 'yyyy-mm-dd') as fb,
                  b.lote,
                  b.local_prod,
                  b.observacion_cambio,
                  b.valor_unitario,
                  b.total_costo_pedido,
                  b.sw_ingresonc,
                  b.item_id_compras,
                  b.prefijo_temp,
                  b.lote_devuelto,
                  b.cantidad_sistema,
                  b.auditado,
                  c.codigo_barras,
                  b.numero_caja,
                  b.tipo_caja,
                  '1' AS tipo_estado_auditoria
           FROM inv_bodegas_movimiento_tmp a
           INNER JOIN inv_bodegas_movimiento_tmp_d b ON a.doc_tmp_id = b.doc_tmp_id
           AND a.usuario_id = b.usuario_id
           INNER JOIN inventarios_productos c ON b.codigo_producto = c.codigo_producto
           WHERE a.doc_tmp_id = :1
             AND a.usuario_id = :2 ) a ${sqlAux}
           order by a.codigo_producto`;
        let query = knex.raw(sql, { 1: docTmpId, 2: usuarioSeparador, 3: termino })

        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    // Auditar Producto del Documento Temporal 0 = false ; 1 = true
    async auditarProductoMovimientoBodegaTemporal(docTmpId, usuarioSeparador, codigoProducto, itemId, auditado: boolean, transaccion = null) {
        // si el item id viene con eso basta , sino lo hace por codigo
        let sql = ` UPDATE  inv_bodegas_movimiento_tmp_d SET auditado = :1 WHERE ${codigoProducto && !itemId ? " codigo_producto = '" + codigoProducto + "' and auditado = '0'" : ' item_id = ' + itemId}   and  doc_tmp_id = ${docTmpId} and usuario_id = ${usuarioSeparador}; `;
        let query = knex.raw(sql, { 1: auditado ? 1 : 0 });
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }


    // Audita el Documento Temporal 0 = false ; 1 = true
    async auditarMovimientoBodegaTemporal(docTmpId, usuarioSeparador, auditado: boolean, transaccion = null) {
        // let sql = ` UPDATE  inv_bodegas_movimiento_tmp_d SET auditado = :1,  numero_caja = coalesce((select  numero_caja from inv_bodegas_movimiento_tmp_d as ibmtd WHERE ibmtd.doc_tmp_id = ${docTmpId} and ibmtd.usuario_id =  ${usuarioSeparador}), 1) WHERE doc_tmp_id = ${docTmpId} and usuario_id = ${usuarioSeparador};`;
        let sql = ` UPDATE  inv_bodegas_movimiento_tmp_d SET auditado = :1 WHERE doc_tmp_id = ${docTmpId} and usuario_id = ${usuarioSeparador};`;
        let query = knex.raw(sql, { 1: auditado ? 1 : 0 });
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    // Auditar Producto del Documento Temporal 0 = false ; 1 = true
    async obtenerIdentificadorMovimientoTemporalReturning(bodegasDocId, usuarioId, transaccion = null) {
        let sql = ` INSERT INTO inv_bodegas_movimiento_tmp
                (doc_tmp_id, usuario_id, bodegas_doc_id, fecha_registro)
                VALUES ( (SELECT (COALESCE(MAX(doc_tmp_id),0) + 1) as doc_tmp_id FROM inv_bodegas_movimiento_tmp),:1, :2, now()) returning doc_tmp_id;`;
        let query = knex.raw(sql, { 1: usuarioId, 2: bodegasDocId });
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al obteneridentificador movimiento temporal r', 'doc_tmp_id', null, transaccion);
    }

    ////SE LE PUEDE PASAR EL ARRAY DE PRODUCTOS A INSERTAR CON SUS CAMPOS
    async ingresarBodegaMovimientoTmpProductosAutomatico(productosInsert, transaccion= null) {
        var query = knex("inv_bodegas_movimiento_tmp_d").insert(productosInsert);
        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de ingresarBodegaMovimientoTmpProductosAutomatico ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al ingresar productos al temporal automatico', null, null, transaccion);
    }


    async updateCostoTotalDocumento(obj, transaccion = null) {

        var query = knex("inv_bodegas_movimiento")
            .where('prefijo', obj.prefijoDocumento)
            .andWhere('numero', obj.numeracionDocumento)
            .update('total_costo', obj.valorTotalFactura);

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de updateCostoTotalDocumento ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el costo total del documento.', null, null, transaccion);
    }

    async agregarMovimientoCliente(obj, transaccion = null) {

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


    async eliminarMovimientoDevolucionCliente(obj, transaccion = null) {

        var query = knex("inv_bodegas_movimiento_tmp_devolucion_cliente").
            where('doc_tmp_id', obj.docTmpId).
            andWhere('usuario_id', obj.usuarioId).
            del();

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de eliminarMovimientoDevolucionCliente ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el movimiento de devolucion.', null, null, transaccion);
    }

    async eliminarDocumentoTemporal_d(obj, transaccion = null) {
        console.log("PARAMETROS EN ELIMINAR DOCUMENTO", obj)

        obj.docTmpId = ('doc_tmp_id' in obj) ? obj.doc_tmp_id : obj.docTmpId;

        let existe = await knex("inv_bodegas_movimiento_tmp_d")
            .where('doc_tmp_id', obj.docTmpId)
            .andWhere('usuario_id', obj.usuarioId)
            .first();

        if (existe) {

            var query = knex("inv_bodegas_movimiento_tmp_d")
                .where('doc_tmp_id', obj.docTmpId)
                .andWhere('usuario_id', obj.usuarioId)
                .del();

            if (transaccion) query.transacting(transaccion);
            console.log("\n\nQuery de eliminarDocumentoTemporal_d ->   ", query.toString());

            let result = await this.Glb.builderSelectResponse(query, true, transaccion);
            return this.Glb.checkQueryAll(result, 'Error al eliminar el detalle del movimiento de devolucion.', null, null, transaccion);
        } else return
    }

    async eliminarDocumentoTemporal(obj, transaccion = null) {

        var query = knex("inv_bodegas_movimiento_tmp").
            where('doc_tmp_id', obj.docTmpId).
            andWhere('usuario_id', obj.usuarioId).
            del();

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de eliminarDocumentoTemporal_d ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el detalle del movimiento de devolucion.', null, null, transaccion);
    }


    async validaCantidadTotalProductos(obj: any) {

        let sql = `select
                codigo_producto ,
                item_id,
                numero_unidades::integer,
                numero_unidades_recibidas::integer
            from
                compras_ordenes_pedidos_detalle
            where
                orden_pedido_id = :1
            group by
                codigo_producto, item_id;`

        var query = knex.raw(sql, { 1: obj.ordenId });
        // console.log("validaCantidadTotalProductos Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result);
    }

    async eliminarProductoDuplicado(obj: any, transaccion = null) {

        let query = knex("compras_ordenes_pedidos_detalle").
            where(knex.raw(`(item_id) not in (${obj.productosUnicos.map(item => `(${item.item_id})`).join(',')})`)).
            andWhere('orden_pedido_id', obj.ordenId).
            del();

        if (transaccion)
            query.transacting(transaccion)

        // console.log("actualizarProductosUbicaciones Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        return await this.Glb.checkQueryAll(result, null, null, null, transaccion)
    }

    async actualizarProductoDuplicado(obj: any, transaccion) {
        console.log("actualizarProductoDuplicado ----------------- ", obj);

        let lengthDatos = obj.productosDuplicados.length
        let count = 0
        let item: any

        while (count < lengthDatos) {
            let llave = Object.keys(obj.productosDuplicados)[count];
            item = obj.productosDuplicados[count];
            count++

            let cantidadTotal = obj.productosUnicos.find(cant => cant.codigo_producto == item)

            let query2 = knex('compras_ordenes_pedidos_detalle')
                .where('codigo_producto', item)
                .andWhere('orden_pedido_id', obj.ordenId)
                .update({
                    numero_unidades: cantidadTotal.numero_unidades,
                    numero_unidades_recibidas: cantidadTotal.numero_unidades_recibidas
                })

            if (transaccion)
                query2.transacting(transaccion)

            // console.log("insertNotaProveedorDetalle update Query ---------------------------------- ", this.Glb.sql(query2));
            let result2 = await this.Glb.builderSelectResponse(query2, true, transaccion)
            await this.Glb.checkQueryAll(result2, null, null, null, transaccion)
        }

    }

    //     const query = knex.raw(sql);

    //     if (transaccion) query.transacting(transaccion);
    //     console.log("\n\nQuery de update_costo_ultima_compra ->   ", query.toString());
    //     let result = await this.Glb.builderSelectResponse(query, true, transaccion);
    //     return this.Glb.checkQueryAll(result, 'Error al actualizar el costo ultima compra', null, null, transaccion);

    // }

    // }

    async validar_provedor_Ingreso(prefijo_documento: any, numeracion_documento: any, empresa_id: any, transaccion = null) {
        var sql = `SELECT
        tp.tercero_id as tercero_id
    FROM
        inv_bodegas_movimiento ibm
       INNER JOIN inv_recepciones_parciales irp ON ibm.prefijo = irp.prefijo
        AND ibm.numero = irp.numero
        INNER JOIN compras_ordenes_pedidos cop ON irp.orden_pedido_id = cop.orden_pedido_id
        INNER JOIN terceros_proveedores tp ON cop.codigo_proveedor_id = tp.codigo_proveedor_id
    WHERE
        tp.tipo_id_tercero = 'NIT'
        AND  ibm.empresa_id = :1
        AND ibm.prefijo = :2
        AND ibm.numero = :3
    LIMIT
        1`;
        let query = knex.raw(sql, { 1: empresa_id, 2: prefijo_documento, 3: numeracion_documento });

        console.log("\n\nQuery de validar_provedor_Ingreso ->   ", query.toString());

        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);

        return this.Glb.query({ result, transaccion });


        // let query = knex.raw(sql);
        if (transaccion) query.transacting(transaccion);
        console.log("listarGetDocTemporal Query ---------------------------------- "/*, query.toString()*/);
        // let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });

    }

    async get_productos_bodegas_documento_detalle(prefijo_documento: any, numeracion_documento: any, transaccion = null) {
        var sql = `select
                    prefijo,
                    numero,
                    empresa_id,
                    codigo_producto
                from
                    inv_bodegas_movimiento_d ibmd
                where
                    prefijo = :1
                    and numero = :2`;
        let query = knex.raw(sql, { 1: prefijo_documento, 2: numeracion_documento });


        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de get_productos_bodegas_documento_detalle ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });;

    }

    /**
     * consulta creada para solucionar problema donde al hacer 'ICD' o 'ICC' pero esta a ser de duana cosmite no deberia actualizar costo ultima compra,
     * sin enbargo lo esta haciendo, la idea es que verifique el proveedor y si es uno de esos dos vuelv a dejar el campo como estaba antes del documento
     *
     * @param empresa
     * @param codigo_producto
     * @param fin
     * @param sql
     * @param transaccion
     * @returns
     */
    async update_costo_ultima_compra(empresa, codigo_producto, fin: boolean, sql, transaccion = null) {

        console.log("veamoe el fin >> ", fin, !fin);

        if (!fin) {
            sql += `UPDATE
            public.inventarios
        SET
            costo_ultima_compra = costo_penultima_compra
        WHERE
            empresa_id = '${empresa}'
            AND codigo_producto = '${codigo_producto}';\n`


            return sql;
        } else {

            console.log("veamos el sql >>> ", sql);


            const query = knex.raw(sql);

            if (transaccion) query.transacting(transaccion);
            console.log("\n\nQuery de update_costo_ultima_compra ->   ", query.toString());
            let result = await this.Glb.builderSelectResponse(query, true, transaccion);
            return this.Glb.checkQueryAll(result, 'Error al actualizar el costo ultima compra', null, null, transaccion);

        }

    }

    async validaExistenciaTmp(params, transaccion = null) {
        var sql = "select * from inv_bodegas_movimiento_tmp_compras_directas where documento_compra = :1"

        let query = knex.raw(sql, { 1: params.documento_compra });

        console.log("\n\nQuery de get_productos_bodegas_documento_detalle ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });;
    }

    async newDocTemporalCompDirec(params, transaccion = null) {
        var sql = "INSERT INTO inv_bodegas_movimiento_tmp_compras_directas\
                (\
                    usuario_id,\
                    doc_tmp_id,\
                    tipo_id_tercero,\
                    tercero_id,\
                    documento_compra,\
                    fecha_doc_compra\
                )\
            VALUES\
                (:1,:2,:3,:4,:5,:6)"

        var query = knex.raw(sql, { 1: params.usuario_id, 2: params.doc_tmp_id, 3: params.tipo_id_tercero, 4: params.tercero_id, 5: params.documento_compra, 6: params.fecha_doc_compra });
        if (transaccion) query.transacting(transaccion);
        // console.log("newDocTemporalCompDirec ----------------------------- ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar temporal compra directa', null, null, transaccion);
    }

    async isTrasladosTmp(parametros) {
        var sql = " SELECT a.descripcion as dBodega, \
                    b.descripcion as dProducto \
            FROM   bodegas as a, \
                    inventarios_productos b \
            WHERE  a.bodega = :1 \
                    AND b.codigo_producto = :2 ";

        var query = knex.raw(sql, { 1: parametros.bodega, 2: parametros.codProducto });

        // console.log("isTrasladosTmp Query ---------------------------------- ", this.Glb.sql(query))
        let result = await this.Glb.builderSelectResponse(query, true)
        return this.Glb.checkQueryAll(result)
    }

    async isExistenciaEnBodega(parametros) {
        var columna = [
            "a.codigo_producto"
        ];

        var subQuery = knex.select(columna)
            .from("existencias_bodegas as a")
            .as("a");

        var query = knex(knex.raw("a.*")).from(subQuery)
            .where('a.codigo_producto', parametros.codProucto)
            .andWhere('a.bodega', parametros.bodegaDestino);

        // console.log("isExistenciaEnBodega Query ---------------------------------- ", this.Glb.sql(query))
        let result = await this.Glb.builderSelectResponse(query, true)
        return this.Glb.checkQueryAll(result)
    }

    async ingresarBodegaMovimientoTmpProducto(datos, transaccion = null) {

        let item_id = null

        if (datos.itemIdCompras == '' || datos.itemIdCompras == undefined) {
            item_id = null
        } else {
            item_id = datos.itemIdCompras
        }

        var sql = " insert into \
        inv_bodegas_movimiento_tmp_d ( \
            usuario_id,\
            doc_tmp_id,\
            empresa_id,\
            centro_utilidad,\
            bodega,\
            codigo_producto,\
            cantidad,\
            porcentaje_gravamen,\
            total_costo,\
            fecha_vencimiento,\
            lote,\
            local_prod,\
            total_costo_pedido,\
            valor_unitario,\
            item_id_compras\
            )\
        values( :1, :2, :3, :4, :5, :6, :7, :8, :9, :10, :11, :12, :13, :14, :15) ";

        var parametros = {
            1: datos.usuarioId,
            2: datos.docTmpId,
            3: datos.empresa,
            4: datos.centroUtilidad,
            5: datos.bodega,
            6: datos.codProducto,
            7: datos.cantidad,
            8: datos.porcentajeGravamen,
            9: datos.totalCosto,
            10: datos.fechaVencimiento,
            11: datos.lote,
            12: datos.localProd,
            13: datos.totalCostoPed,
            14: datos.valorUnitario,
            15: item_id
        };

        var query = knex.raw(sql, parametros);

        if (transaccion) query.transacting(transaccion);
        console.log("ingresarBodegaMovimientoTmpProducto ----------------------------- ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar detalle temporal', null, null, transaccion);
    }

    async complementosPdfI015 (obj, transaccion = null)
    {

        console.log("obj >>>>>>>>> ", obj);

        var columnas = [
            "a.codigo_producto",
            "a.lote",
            // knex.raw("\"a\".\"cantidad\"::integer"),
            // knex.raw("to_char(\"a\".\"fecha_vencimiento\", 'dd-mm-yyyy') as fecha_vencimiento"),
            // knex.raw("fc_descripcion_producto(\"b\".\"codigo_producto\") as nombre")
            knex.raw(`"a"."cantidad"::integer`),
            knex.raw(`to_char("a"."fecha_vencimiento", 'dd-mm-yyyy') as fecha_vencimiento`),
            knex.raw(`fc_descripcion_producto("b"."codigo_producto") as nombre`),
            // "c.descripcion ",
            knex.raw(`"c"."descripcion" as bodega_descripcion`),

        ];

        var query = knex.select(columnas)
                .from('inv_bodegas_movimiento_d  AS a')
                .innerJoin("inventarios_productos  AS b ", "a.codigo_producto", "b.codigo_producto")
                .innerJoin("bodegas as c", function () {
                    this.on("c.empresa_id", "a.empresa_id")
                            .on("c.centro_utilidad", "a.centro_utilidad")
                            .on("c.bodega", "a.bodega");
                })
                .where('a.empresa_id', obj.empresaId)
                .andWhere("a.prefijo", obj.prefijoDocumento)
                .andWhere("a.numero", obj.numeracionDocumento)

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de actualizarEstadoTraslado ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'error al obtener el complemento del traslado farmacia.', null, null, transaccion);
    }

}

export default DocumentosBodegasQuery;
