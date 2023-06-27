import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import knex from '../../config/db_connection';

class Query {

    Glb: Global;
    Error: Error;
    knex: any = knex;

    constructor() {
        this.Glb = new Global();
        this.Error = new Error();
    }


    async consultarDocumentosUsuario(obj) {

        // var obj = {
        //     usuario_id: '1350',
        //     centro_utilidad: '1 ',
        //     bodega: '03'
        // }

        console.log("consultarDocumentosUsuario >> ", obj);


        var sql = ` select
        d.inv_tipo_movimiento as tipo_movimiento,
        b.bodegas_doc_id,
        b.empresa_id,
        b.centro_utilidad,
        b.bodega,
        c.tipo_doc_general_id as tipo_doc_bodega_id,
        d.descripcion as tipo_clase_documento,
        c.prefijo,
        c.descripcion
    from
        inv_bodegas_userpermisos a
    inner join
        inv_bodegas_documentos b
            on a.documento_id = b.documento_id
            and b.empresa_id = a.empresa_id
            and a.centro_utilidad = b.centro_utilidad
            and a.bodega = b.bodega
    inner join
        documentos c
            on b.documento_id = c.documento_id
            and b.empresa_id = c.empresa_id
    inner join
        tipos_doc_generales d
            on c.tipo_doc_general_id = d.tipo_doc_general_id
    where
        a.usuario_id = :1
        and a.centro_utilidad = :2
        and a.bodega= :3
    order by
        tipo_movimiento,
        tipo_doc_bodega_id`;


        const query_0 = knex.raw(sql, { 1: obj.usuarioId, 2: obj.centroUtilidadId, 3: obj.bodegaId });
        console.log("consulta en consultarDocumentosUsuario -->>>> ---->>>>", query_0.toString());
        const query = await query_0;
        return query;

    }
    async listarEgresos() {

        var sql = `select * from inv_bodegas_conceptos_egresos where sw_estado = '1';`;

        const query_0 = knex.raw(sql);
        console.log("consulta en listarEgresos -->>>> ---->>>>", query_0.toString());
        const query = await query_0;
        return query;
    }

    async listarCleintesBodegas(obj) {


        console.log("-----/////-----/////-----/////-----/////-----/////-----/////-----/////-----/////-----/////", obj);
        
        //----------------------------------------------------------------------------------------------------------------------------------------------------------------------------
        // var where = ``;

        // if (obj.tipoTercero !== 'nombre' && obj.filtroBusqueda !== "") {
        //     where = `ter.tercero_id  ilike '%${obj.filtroBusqueda}%' 
        //             and ter.tipo_id_tercero  ilike '%${obj.tipoTercero}%' `;
        // }

        // if (obj.tipoTercero !== 'nombre' && obj.filtroBusqueda === "") {
        //     where = ` ter.tipo_id_tercero  ilike '%${obj.tipoTercero}%' `;
        // }

        // if (obj.tipoTercero === 'nombre' && obj.filtroBusqueda !== "") {
        //     where = ` ter.nombre_tercero  ilike '%${obj.filtroBusqueda}%' `;
        // }

        // if (obj.tipoTercero === 'nombre' && obj.filtroBusqueda === "") {
        //     where = `true`;
        // }



        // let sql = `select
        //                 distinct "ter".*
        //             from
        //                 "terceros" as "ter"
        //             left join
        //                 "inv_bodegas_movimiento_prestamos" as "b"
        //                     on "ter"."tipo_id_tercero" = "b"."tipo_id_tercero"
        //                     and "ter"."tercero_id" = "b"."tercero_id"
        //                     and "b"."empresa_id" = :1
        //             inner join
        //                 "tipo_pais" as "tp"
        //                     on "ter"."tipo_pais_id" = "tp"."tipo_pais_id"
        //             where
        //                 (
        //                     ${where}
        //                 )
        //             order by
        //                 "ter"."nombre_tercero" asc limit '25'`;
        //----------------------------------------------------------------------------------------------------------------------------------------------------------------------------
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
                            ter.nombre_tercero ilike '%${obj.filtroBusqueda}%'
                            or ter.tercero_id ilike '%${obj.filtroBusqueda}%'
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

    async listarProductosBodegas(obj) {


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

        const query_0 = knex.raw(sql, { 1: obj.empresaId, 2: obj.centroUtilidadId, 3: obj.bodegaId, 4: "%" + obj.filtroBusqueda + "%", 5: obj.filtroBusqueda });

        console.log("consulta en listarProductosBodegas -->>>> ---->>>>", query_0.toString());

        const query = await query_0;
        return query;
    }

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


    async obtener_identificicador_movimiento_temporal() {

        var sql = `SELECT (COALESCE(MAX(doc_tmp_id),0) + 1) as doc_tmp_id FROM inv_bodegas_movimiento_tmp;`

        const query_0 = knex.raw(sql);


        console.log("consulta en obtener_identificicador_movimiento_temporal -->>>> ---->>>>", query_0.toString());
        const query = await query_0;
        return query;
    }

    async ingresar_movimiento_bodega_temporal(obj) {

        var sql = `INSERT INTO inv_bodegas_movimiento_tmp (doc_tmp_id, usuario_id, bodegas_doc_id, observacion, fecha_registro) VALUES ( :1, :2, :3, :4, now())`;

        const query_0 = knex.raw(sql, { 1: obj.doc_tmp_id, 2: obj.usuario_id, 3: obj.bodega_doc_id, 4: obj.observacion });


        console.log("consulta en ingresar_movimiento_bodega_temporal -->>>> ---->>>>", query_0.toString());
        const query = await query_0;
        return query;
    }


    async generarMovimientoConceptoEgresoTmp(obj) {

        var sql = `insert into
        inv_bodegas_movimiento_tmp_conceptos_egresos (usuario_id, doc_tmp_id, sw_costo_manual, concepto_egreso_id, tipo_id_tercero, tercero_id )
        values(:1, :2, :3, :4, :5, :6)`;

        const query_0 = knex.raw(sql, {1: obj.usuario_id, 2: obj.doc_tmp_id, 3: obj.sw_costo_manual, 4: obj.concepto_egreso_id, 5: obj.tipo_id_tercero, 6: obj.tercero_id });


        console.log("consulta en ingresar_movimiento_bodega_temporal -->>>> ---->>>>", query_0.toString());
        const query = await query_0;
        return query;
    }


    async consultarItem(parametros){
        try {
            console.log("esperemos llegar aqui >>> ",parametros);


            // let query = knex.select("*")
            //     .from('inv_bodegas_movimiento_tmp_d')
            //     .where('empresa_id', parametros.empresaId)
            //     .andWhere('doc_tmp_id', parametros.doc_tmp_id)
            //     .andWhere('centro_utilidad', parametros.centroUtilidadId)
            //     .andWhere('bodega', parametros.bodegaId)
            //     .andWhere('codigo_producto', parametros.codigo_producto)
            //     .andWhere('lote', parametros.lote)
            //     .andWhere('fecha_vencimiento', parametros.vecha_vencimiento);

            //     console.log("consulta en consultarItem >>> ", query.toString());

            // return await this.Glb.builderSelectResponse(query);


            var sql = `select * from inv_bodegas_movimiento_tmp_d where 
            empresa_id = :1
            and doc_tmp_id = :2
            and centro_utilidad = :3
            and bodega = :4
            and codigo_producto = :5
            and lote = :6
            and fecha_vencimiento = :7`;

            const query_0 = knex.raw(sql, { 1: parametros.empresaId, 2: parametros.doc_tmp_id, 3: parametros.centroUtilidadId, 4: parametros.bodegaId, 5: parametros.codigo_producto, 6: parametros.lote.lote, 7: parametros.lote.Fecha_Vencimiento });

            console.log("consulta en consultarItem >>> ", query_0.toString());
            const query = await query_0;
            return query;
        

        } catch (error) {
            console.log("error sql >>>>>>>>>>>>>>>> ", error);
            
        }
    }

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
                7: parametros.lote.Fecha_Vencimiento,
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

    async eliminarItemE007(obj)
    {
     var sql = `delete from inv_bodegas_movimiento_tmp_d
        where
            doc_tmp_id = :1
            and usuario_id = :2
            and item_id = :3`;
        
        
        const query_0 = knex.raw(sql, { 1: obj.doc_tmp_id, 2: obj.usuarioId, 3: obj.item_id  });
        console.log("consulta en eliminarItemE007 -->>>> ---->>>>", query_0.toString());
        const query = await query_0;
        return query;
    }

    async listarProductosAdd(obj) {

        var sql = ` select
                        "invD"."item_id",
                        "invD"."codigo_producto",
                        "invD"."total_costo",
                        "invenPro"."tipo_producto_id",
                        fc_descripcion_producto("invD"."codigo_producto") as descripcion,
                        "invD"."cantidad",
                        "invD"."fecha_vencimiento",
                        "invD"."lote",
                        "invD"."cantidad_sistema" as "cantidad_disponible"
                    from
                        "inv_bodegas_movimiento_tmp_d" as "invD"
                    inner join
                        "inventarios_productos" as "invenPro"
                            on "invD"."codigo_producto" = "invenPro"."codigo_producto"
                    where
                        "invD"."doc_tmp_id" = :1
                        and "invD"."usuario_id" = :2`;

        const query_0 = knex.raw(sql, {1: obj.doc_tmp_id, 2: obj.usuarioId});
        console.log("consulta en listarProductosAdd -->>>> ---->>>>", query_0.toString());
        const query = await query_0;
        return query;
    }

    // obtiene la cebacera del documento temporal
    async consultar_documento_bodega_temporal(obj)
    {
        var sql =`SELECT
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

     // obtiene el detalle del documento temporal
    async consultar_detalle_movimiento_bodega_temporal(obj)
    {
        var sql =`select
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
                from
                    inv_bodegas_movimiento_tmp a
                    inner join inv_bodegas_movimiento_tmp_d b on a.doc_tmp_id = b.doc_tmp_id
                    and a.usuario_id = b.usuario_id
                    inner join inventarios_productos c on b.codigo_producto = c.codigo_producto
                where
                    a.doc_tmp_id = :1
                    and a.usuario_id = :2 `

        const query_0 = knex.raw(sql, { 1: obj.doc_tmp_id, 2: obj.usuarioId });
        console.log("consulta en consultar_detalle_movimiento_bodega_temporal -->>>> ---->>>>", query_0.toString());
        const query = await query_0;
        return query;    
    }
    
    async obtener_numeracion_documento(empresa_id, documento_id){
        
        var sql =`SELECT prefijo, numeracion FROM documentos WHERE  empresa_id = :1 AND documento_id = :2;`;
        const query_0 = knex.raw(sql, { 1: empresa_id, 2: documento_id });
        console.log("consulta en obtener_numeracion_documento -->>>> ---->>>>", query_0.toString());
        const query = await query_0;
        return query; 
    }

    async actualizar_numeracion_documento(empresa_id, documento_id){
        var sql =`UPDATE documentos SET numeracion = numeracion + 1 WHERE empresa_id = :1 AND  documento_id = :2 ;`;
        const query_0 = knex.raw(sql, { 1: empresa_id, 2: documento_id });
        console.log("consulta en obtener_numeracion_documento -->>>> ---->>>>", query_0.toString());

        const query_01 = knex.raw("select 1");
        const query = await query_01;
        return query; 
    }


    async ingresar_movimiento_bodega(documento_id, empresa_id, centro_utilidad, bodega, prefijo, numero, observacion, usuario_id)
    {
        var sql=`INSERT INTO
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
        
        const query_01 = knex.raw("select 1");
        const query = await query_01;
        // const query = await query_0;
        return query; 
    }
}

export default Query;
