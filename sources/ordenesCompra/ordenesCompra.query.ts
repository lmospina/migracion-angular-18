import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Settings from '../../lib/Settings';
import Constants from '../../lib/Constants';

class Query {

    Error: Error;
    Settings: any;
    Constants: any;

    constructor() {
        this.Error = new Error();
        this.Settings = Settings;
        this.Constants = Constants;
    }

    async obtenerRegistrosRecepcion(fechaInicial: String, fechaFinal: String, filtro: String) {
        var sql = `
            SELECT
                a.id,
                a.empresa_id,
                b.tipo_id_tercero AS tipo_id_empresa,
                b.id AS nit_empresa,
                b.razon_social AS nombre_empresa,
                a.codigo_proveedor_id,
                d.tipo_id_tercero AS tipo_id_proveedor,
                d.tercero_id AS tercero_id,
                d.nombre_tercero AS nombre_proveedor,
                d.direccion as direccion_proveedor,
                d.telefono AS telefono_proveedor,
                a.orden_pedido_id AS numero_orden,
                a.inv_transportador_id,
                e.descripcion AS nombre_transportadora,
                e.estado AS estado_transportadora,
                a.novedades_recepcion_id,
                f.codigo AS codigo_novedad,
                f.descripcion AS descripcion_novedad,
                f.estado AS estado_novedad,
                a.numero_guia,
                a.numero_factura,
                a.cantidad_cajas,
                a.cantidad_neveras,
                a.temperatura_neveras,
                a.contiene_medicamentos,
                a.contiene_dispositivos,
                a.estado,
                CASE
                    WHEN a.estado = '0' THEN 'Anulada'
                    WHEN a.estado = '1' THEN 'Activa'
                    WHEN a.estado = '2' THEN 'Finalizada'
                END AS descripcion_estado,
                TO_CHAR(a.fecha_recepcion, 'dd-mm-yyyy') AS fecha_recepcion,
                TO_CHAR(a.fecha_registro, 'dd-mm-yyyy') AS fecha_registro
            FROM
                recepcion_mercancia AS a
            INNER JOIN
                empresas AS b
                    ON a.empresa_id = b.empresa_id
            INNER JOIN
                terceros_proveedores AS c
                    ON a.codigo_proveedor_id = c.codigo_proveedor_id
            INNER JOIN
                terceros AS d
                    ON c.tipo_id_tercero = d.tipo_id_tercero
                    AND c.tercero_id = d.tercero_id
            INNER JOIN
                inv_transportadoras AS e
                    ON a.inv_transportador_id = e.transportadora_id
            LEFT JOIN
                novedades_recepcion_mercancia AS f
                    ON a.novedades_recepcion_id = f.id
            WHERE
                a.fecha_registro between :1 AND :2
                AND (
                    d.tercero_id ilike :3
                    OR d.nombre_tercero ilike :3
                    OR a.orden_pedido_id::varchar ilike :3
                    OR e.descripcion ilike :3
                    OR a.numero_guia ilike :3
                    OR a.numero_factura::varchar ilike :3
                )
            ORDER BY
                a.fecha_registro DESC LIMIT '25'
                
        `;
        const query_0 = knex.raw(sql, {1: ""+fechaInicial+" 00:00:00", 2: ""+fechaFinal+" 23:59:00", 3: "%"+filtro+"%"});
        console.log(query_0.toString());
        const query = await query_0;
        return query;
    }

    async registrarRecepcionMercancia(obj: any) {
        var temperatura = (obj.temperatura === '') ? obj.temperatura : null;
        var medicamentos = (obj.medicamentos === 'true') ? '1' : '0';
        var dispositivos = (obj.dispositivos === 'true') ? '1' : '0';
        var sql = (obj.status == 0) ? "BEGIN;\n" : "";
        sql += `
            INSERT INTO 
                recepcion_mercancia (
                empresa_id,
                codigo_proveedor_id,
                orden_pedido_id,
                inv_transportador_id,
                novedades_recepcion_id,
                numero_guia,
                numero_factura,
                cantidad_cajas,
                cantidad_neveras,
                temperatura_neveras,
                contiene_medicamentos,
                contiene_dispositivos,
                usuario_id,
                fecha_recepcion,
                hora_recepcion,
                observacion) 
            VALUES 
                ( :1, :2, :3, :4, :5, :6, :7, :8, :9, :10, :11, :12, :13, :14, :15, :16 ) 
            RETURNING 
                id;`;

        var parametros = {
            1:obj.empresaId,
            2:obj.proveedor,
            3:obj.ordenCompraId,
            4:obj.transportador,
            5:obj.novedad,
            6:obj.guiaId,
            7:obj.facturaId,
            8:obj.cntCajas,
            9:obj.cntNeveras,
            10:temperatura,
            11:medicamentos,
            12:dispositivos,
            13:obj.usuarioId,
            14:obj.fecha,
            15:obj.horaIngreso,
            16:obj.observaciones
        };
        const query_0 = knex.raw(sql, parametros);
        console.log(query_0.toString());
        const query = await query_0;
        this.actualizarEstadoOrdenCompra(obj.ordenCompraId, '3');
        return query;
    }

    async obtenerProductosRecepcion(recepcionId: String, ordenCompraId: String) {
        var sql = `
            SELECT
                a.id,
                a.recepcion_mercancia_id,
                b.orden_pedido_id AS numero_orden,
                a.codigo_producto,
                fc_descripcion_producto(a.codigo_producto) AS descripcion_producto,
                sum(d.numero_unidades::integer) AS cantidad_solicitada,
                sum(a.cantidad_recibida) AS cantidad_recibida,
                a.novedades_recepcion_id,
                e.codigo AS codigo_novedad,
                e.descripcion AS descripcion_novedad,
                e.estado AS estado_novedad,
                a.usuario_id,
                f.nombre AS nombre_usuario,
                a.fecha_registro,
                (SELECT 
                    sum(a.cantidad_pendiente) AS cantidad_pendiente 
                FROM
                    (SELECT 
                        (copd.numero_unidades::integer - sum(recd.cantidad_recibida)) AS cantidad_pendiente
                    FROM recepcion_mercancia rec
                        INNER JOIN recepcion_mercancia_detalle recd ON rec.id =  recd.recepcion_mercancia_id
                        INNER JOIN compras_ordenes_pedidos cop on rec.orden_pedido_id = cop.orden_pedido_id
                        INNER JOIN compras_ordenes_pedidos_detalle copd on cop.orden_pedido_id = copd.orden_pedido_id 
                        AND recd.codigo_producto = copd.codigo_producto
                    WHERE 
                        rec.orden_pedido_id = :2 
                        AND recd.codigo_producto = a.codigo_producto
                    GROUP BY copd.numero_unidades, rec.orden_pedido_id, recd.codigo_producto) AS a
                    ) AS cantidad_pendiente
            FROM recepcion_mercancia_detalle a
                INNER JOIN recepcion_mercancia b on a.recepcion_mercancia_id = b.id
                INNER JOIN compras_ordenes_pedidos c on b.orden_pedido_id = c.orden_pedido_id
                INNER JOIN compras_ordenes_pedidos_detalle d on c.orden_pedido_id = d.orden_pedido_id and a.codigo_producto = d.codigo_producto
                LEFT JOIN novedades_recepcion_mercancia e on a.novedades_recepcion_id = e.id
                INNER JOIN system_usuarios f on a.usuario_id = f.usuario_id
            WHERE 
                a.recepcion_mercancia_id = :1 
            GROUP BY a.id,
                a.recepcion_mercancia_id,
                b.orden_pedido_id,
                a.codigo_producto,
                fc_descripcion_producto(a.codigo_producto) ,
                a.cantidad_recibida,
                a.novedades_recepcion_id,
                e.codigo,
                e.descripcion,
                e.estado,
                a.usuario_id, 
                f.nombre,
                a.fecha_registro`;

        const query_0 = knex.raw(sql, {1: recepcionId, 2: ordenCompraId});
        console.log(query_0.toString());
        const query = await query_0;
        return query;
    }

    async modificarProductoRecepcion(obj: any) {
        var cantidadRecibida = (obj.cantidadPendiente - obj.cantidadRecibida >= 0) ? obj.cantidadPendiente - obj.cantidadRecibida : 0;
        var sql = `
            UPDATE 
                recepcion_mercancia_detalle
            SET novedades_recepcion_id = :3,
                cantidad_recibida = :4,
                cantidad_pendiente = :5
            WHERE  
                recepcion_mercancia_id = :1
                and codigo_producto = :2 
            RETURNING 
                cantidad_pendiente`;

        var novedad = (obj.novedadad === '') ? obj.novedad : null;
        var parametros = {
            1:obj.recepcionId,
            2:obj.codigo_producto,
            3:novedad,
            4:obj.cantidadRecibida,
            5:cantidadRecibida
        };
        const query_0 = knex.raw(sql, parametros);
        console.log(query_0.toString());
        const query = await query_0;
        return query;
    }

    async finalizarProductoRecepcion(obj: any) {
        var sql = `
            UPDATE 
                recepcion_mercancia 
            SET estado = '2' 
            WHERE  id = :1`;

        const query_0 = knex.raw(sql, {1: obj.recepcionId});
        console.log(query_0.toString());
        const query = await query_0;

        var estado = (obj.cantidadPendiente > 0) ? '6' : '4';
        this.actualizarEstadoOrdenCompra(obj.ordenCompraId, estado);
        return query;
    }

    async actualizarEstadoOrdenCompra(ordenCompra: any, estado:String){
        var sql_aux = " ";

        if (estado === '3')
            sql_aux = " ,fecha_recibido = now() ";
        if (estado === '4')
            sql_aux = " ,fecha_verificado = now() ";
        if (estado === '6')
            sql_aux = " ,fecha_verificado = now() ";
        var sql = " UPDATE compras_ordenes_pedidos SET estado = :2 " + sql_aux + " WHERE orden_pedido_id = :1  ";
        const query_0 = knex.raw(sql, {1: ordenCompra, 2:estado});
        console.log(query_0.toString());
        const query = await query_0;
    }

    async listarProveedores(obj: string){
        var sql = `
            SELECT 
                b.codigo_proveedor_id,
                a.tipo_id_tercero,
                a.tercero_id,
                a.nombre_tercero AS nombre_proveedor,
                a.direccion,
                a.telefono 
            FROM terceros a 
            INNER JOIN terceros_proveedores b on a.tipo_id_tercero = b.tipo_id_tercero and a.tercero_id = b.tercero_id
            WHERE a.nombre_tercero ILIKE '%${obj}%' 
            LIMIT 20`;
        
        const query_0 = knex.raw(sql);
        console.log(query_0.toString());
        const query = await query_0;
        return query;
    }

    async listarTransportadoras(obj: string){
        var sql = `
            SELECT
                a.transportadora_id AS id,
                a.descripcion,
                a.placa_vehiculo AS placa,
                COALESCE(a.sw_solicitar_guia,'') AS sw_solicitar_guia,
                a.estado
            FROM inv_transportadoras a 
            WHERE a.estado =  '1' AND descripcion ILIKE '%${obj}%'
            LIMIT 20`;
        
        const query_0 = knex.raw(sql);
        console.log(query_0.toString());
        const query = await query_0;
        return query;
    }

    async listarNovedades(){
        var sql = `
            SELECT 
                a.id, 
                a.codigo, 
                a.descripcion, 
                a.estado, 
                a.fecha_registro 
            FROM novedades_recepcion_mercancia a 
            WHERE a.estado='1'`;
        
        const query_0 = knex.raw(sql);
        console.log(query_0.toString());
        const query = await query_0;
        return query;
    }

    async listarOrdenesCompras(obj: any) {
        console.log("CodigoProveedor.....", obj.codigo_proveedor_id);
        var where = `(
                SELECT 
                    (copdt.total_unidades - copdt.total_unidades_recibidas) AS pendientes
                FROM (
                    SELECT 
                        SUM(copd.numero_unidades) AS total_unidades,
                        SUM(COALESCE(copd.numero_unidades_recibidas,0)) AS total_unidades_recibidas
                    FROM 
                        compras_ordenes_pedidos_detalle copd
                    WHERE 
                        copd.orden_pedido_id = a.orden_pedido_id
                    ) AS copdt 
                ) > 0 
                AND a.orden_pedido_id::varchar ILIKE '%${obj.filtro}%'`;
                
        if(obj.bloquearestado===true){
            where = ` 
                a.orden_pedido_id NOT IN (
                    SELECT 
                        orden_pedido_id 
                    FROM 
                        compras_ordenes_pedidos
                    WHERE 
                        estado = '0'
                ) 
                AND a.empresa_id_pedido = '${obj.empresaId}'
                AND a.centro_utilidad_pedido = '${obj.centroUtilidad}'`;
        }

        var sql = `
            SELECT
                a.orden_pedido_id AS numero_orden,
                a.empresa_id,
                d.tipo_id_tercero AS tipo_id_empresa,
                d.id AS nit_empresa,
                d.razon_social AS nombre_empresa,
                a.codigo_proveedor_id,
                c.tipo_id_tercero AS tipo_id_proveedor,
                c.tercero_id AS nit_proveedor,
                c.nombre_tercero AS nombre_proveedor,
                c.direccion AS direccion_proveedor,
                c.telefono AS telefono_proveedor,
                a.estado,
                CASE 
                    WHEN a.estado = '0' THEN 'Ingresada en bodega'
                    WHEN a.estado = '1' THEN 'Activa' 
                    WHEN a.estado = '2' THEN 'Anulado'
                    WHEN a.estado = '3' THEN 'Recibida en bodega'
                    WHEN a.estado = '4' THEN 'Verificada en bodega' 
                END AS descripcion_estado,
                a.sw_orden_compra_finalizada,
                CASE 
                    WHEN a.sw_orden_compra_finalizada = '0' THEN 'En Proceso ...'
                    WHEN a.sw_orden_compra_finalizada = '1' THEN 'Finalizada' 
                END AS estado_digitacion,
                a.observacion,
                f.codigo_unidad_negocio,
                f.imagen,
                f.descripcion AS descripcion_unidad_negocio,
                a.usuario_id,
                e.nombre AS nombre_usuario,
                TO_CHAR(a.fecha_orden,'dd-mm-yyyy') AS fecha_registro,
                coalesce(To_char(a.fecha_recibido,'dd-mm-yyyy'),'') AS fecha_recibido,
                coalesce(To_char(a.fecha_verificado,'dd-mm-yyyy'),'') AS fecha_verificado,
                CASE 
                    WHEN COALESCE (g.orden_pedido_id,0) = 0 then 0 else 1 
                END AS tiene_ingreso_temporal,
                a.fecha_ingreso
                FROM 
                    compras_ordenes_pedidos a
                    INNER JOIN
                        terceros_proveedores b on a.codigo_proveedor_id = b.codigo_proveedor_id
                    INNER JOIN
                        terceros c on b.tipo_id_tercero = c.tipo_id_tercero and b.tercero_id=c.tercero_id
                    INNER JOIN 
                        empresas d on a.empresa_id = d.empresa_id
                    INNER JOIN 
                        system_usuarios e on a.usuario_id = e.usuario_id
                    LEFT JOIN 
                        unidades_negocio f on a.codigo_unidad_negocio = f.codigo_unidad_negocio
                    LEFT JOIN (
                        SELECT 
                            aa.orden_pedido_id 
                        FROM 
                            inv_bodegas_movimiento_tmp_ordenes_compra aa
                        ) AS g on a.orden_pedido_id = g.orden_pedido_id
                WHERE 
                    ${where} 
                    AND a.codigo_proveedor_id = :1
                ORDER BY 1 DESC 
                LIMIT 10`;

        const query_0 = knex.raw(sql, {1: obj.codigo_proveedor_id});
        console.log(query_0.toString());
        const query = await query_0;
        return query;
    }

    async listarOrdenes(obj: any){
        console.log("listarOrdenes", obj.tipoBusqueda);
        var sql = `
            SELECT
                a.*,
                    (SELECT
                        count(bbb.item_id)                    
                    FROM
                        compras_ordenes_pedidos_detalle aaa                    
                    INNER JOIN
                        novedades_ordenes_compras bbb ON aaa.item_id = bbb.item_id                    
                    WHERE
                        aaa.orden_pedido_id = a.numero_orden) 
                AS total_novedades,
                    (SELECT
                        count(ccc.id)                    
                    FROM
                        compras_ordenes_pedidos_detalle aaa                        
                    INNER JOIN
                        novedades_ordenes_compras bbb ON aaa.item_id = bbb.item_id                    
                    INNER JOIN
                        archivos_novedades_ordenes_compras ccc ON bbb.id = ccc.novedad_orden_compra_id                    
                    WHERE
                        aaa.orden_pedido_id = a.numero_orden)
                AS total_archivos 
            FROM
                (SELECT
                    "a"."orden_pedido_id" AS "numero_orden",
                    "a"."empresa_id",
                    TO_CHAR(fecha_ingreso, 'DD-MM-YYYY') AS fecha_ingreso,
                    "d"."tipo_id_tercero" AS "tipo_id_empresa",
                    "d"."id" AS "nit_empresa",
                    "d"."razon_social" AS "nombre_empresa",
                    "a"."codigo_proveedor_id",
                    "c"."tipo_id_tercero" AS "tipo_id_proveedor",
                    "c"."tercero_id" AS "nit_proveedor",
                    "c"."nombre_tercero" AS "nombre_proveedor",
                    "c"."direccion" AS "direccion_proveedor",
                    "c"."telefono" AS "telefono_proveedor",
                    "a"."estado",
                    CASE 
                        WHEN a.estado = '0' THEN 'Ingresada en bodega'             
                        WHEN a.estado = '1' THEN 'Activa'             
                        WHEN a.estado = '2' THEN 'Anulado'             
                        WHEN a.estado = '3' THEN 'Recibida en bodega'             
                        WHEN a.estado = '4' THEN 'Verificada en bodega'             
                        WHEN a.estado = '5' THEN 'Bloqueada'              
                        WHEN a.estado = '6' THEN 'Verificado con Pdt' 
                    END AS descripcion_estado,
                    a.sw_orden_compra_finalizada,
                    CASE 
                        WHEN a.sw_orden_compra_finalizada = '0' THEN 'En Proceso ...'             
                        WHEN a.sw_orden_compra_finalizada = '1' THEN 'Finalizada' 
                    END AS estado_digitacion,
                    "a"."observacion",
                    "f"."codigo_unidad_negocio",
                    "f"."imagen",
                    "f"."descripcion" AS "descripcion_unidad_negocio",
                    "a"."usuario_id",
                    "e"."nombre" AS "nombre_usuario",
                    TO_CHAR(a.fecha_orden, 'dd-mm-yyyy') AS fecha_registro,
                    COALESCE(TO_CHAR(a.fecha_recibido, 'dd-mm-yyyy'), '') AS fecha_recibido,
                    COALESCE(TO_CHAR(a.fecha_verificado, 'dd-mm-yyyy'), '') AS fecha_verificado,
                    CASE 
                        WHEN COALESCE (g.orden_pedido_id, 0)=0 then 0 else 1 
                    END AS tiene_ingreso_temporal,
                    COALESCE(
                        CASE 
                            WHEN  (date_part('day', age(now(), a.fecha_orden)) > 5) AND (a.fecha_ingreso IS NULL) THEN '1' 
                        END,'0')
                    AS alerta_ingreso,
                    "h"."descripcion" AS "nombre_bodega" 
                FROM
                    "compras_ordenes_pedidos" AS "a" 
                    inner join
                        "terceros_proveedores" AS "b" ON "a"."codigo_proveedor_id" = "b"."codigo_proveedor_id" 
                INNER JOIN
                    "terceros" AS "c" ON "b"."tipo_id_tercero" = "c"."tipo_id_tercero" AND "b"."tercero_id" = "c"."tercero_id" 
                INNER JOIN
                    "empresas" AS "d" ON "a"."empresa_id" = "d"."empresa_id" 
                INNER JOIN
                    "system_usuarios" AS "e" ON "a"."usuario_id" = "e"."usuario_id" 
                LEFT JOIN
                    "unidades_negocio" AS "f" ON "a"."codigo_unidad_negocio" = "f"."codigo_unidad_negocio" 
                LEFT JOIN
                    (SELECT
                        "aa"."orden_pedido_id" 
                    FROM
                        "inv_bodegas_movimiento_tmp_ordenes_compra" AS "aa"
                    ) AS "g" ON "a"."orden_pedido_id" = "g"."orden_pedido_id" 
                LEFT JOIN
                    "bodegas" AS "h" 
                        ON "h"."empresa_id" = "a"."empresa_id_pedido" 
                        AND "h"."centro_utilidad" = "a"."centro_utilidad_pedido" 
                        AND "h"."bodega" = "a"."bodega_pedido" 
                WHERE
                    "a"."fecha_orden" between (:1) AND (:2) 
                    AND "a"."sw_unificada" = '0' 
                    AND (`;
        if (obj.tipoBusqueda == 4){
            sql +=      `date_part('day',age(now(), a.fecha_orden)) > 5 
                        AND a.fecha_ingreso IS NULL
                        AND (
                            c.tercero_id ilike :3
                            OR c.nombre_tercero ilike :3 
                            OR d.razon_social ilike :3 
                            OR a.orden_pedido_id::varchar ilike :3
                        )`;
        }
        if (obj.tipoBusqueda == 3){
            sql +=      `d.razon_social ilike :3`;
        }
        if (obj.tipoBusqueda == 2){
            sql +=      `c.tercero_id ilike :3 
                         OR c.nombre_tercero ilike :3`;
        }
        if (obj.tipoBusqueda == 1){
            sql +=      `a.orden_pedido_id::varchar ilike :3`;
        }
        sql +=    `) 
                ORDER BY 1 DESC LIMIT '25') AS "a"`;
        
        const query_0 = knex.raw(sql, {1: ""+obj.fechaInicial+" 00:00:00", 2: ""+obj.fechaFinal+" 23:59:00", 3: "%"+obj.terminoBusqueda+"%"});
        console.log(query_0.toString());
        const query = await query_0;
        return query;
    }

    async listarUndNegocios(){
        var sql = `
            SELECT 
                codigo_unidad_negocio, 
                descripcion, 
                imagen
            FROM 
                unidades_negocio
            WHERE
                estado = '1'`;
        
        const query_0 = knex.raw(sql);
        console.log(query_0.toString());
        const query = await query_0;
        return query;
    }

    async listarBodegas(){
        var sql = `
            SELECT
                tipo_id_tercero,
                tercero_id,
                direccion,
                nombre_tercero,
                telefono
            FROM
                terceros
            LIMIT 
                '15'`;
        
        const query_0 = knex.raw(sql);
        console.log(query_0.toString());
        const query = await query_0;
        return query;
    }

    async listarLaboratorios(filtro: string){
        var sql = `
            SELECT 
                laboratorio_id,
                descripcion AS descripcion_laboratorio 
            FROM 
                inv_laboratorios 
            WHERE 
                estado = '1'
                AND descripcion ilike '%${filtro}%'
            LIMIT 20`;
        
        const query_0 = knex.raw(sql);
        console.log(query_0.toString());
        const query = await query_0;
        return query;
    }

    async listarAllProductsOrdenes(obj: any){
        var sql = `
            SELECT
                e.descripcion AS descripcion_grupo,
                d.descripcion AS descripcion_clase,
                c.descripcion AS descripcion_subclase,
                a.codigo_producto,
                fc_descripcion_producto(a.codigo_producto) AS descripcion_producto,
                a.porc_iva AS iva,
                e.sw_medicamento,
                CASE 
                    WHEN COALESCE (aa.valor_pactado,
                    0)=0 then round((b.costo_ultima_compra)/((COALESCE(a.porc_iva,
                    0)/100)+1),
                    2) 
                    else aa.valor_pactado 
                END AS costo_ultima_compra,
                CASE 
                    WHEN COALESCE (aa.valor_pactado,
                    0)=0 then 0 
                    else 1 
                END AS tiene_valor_pactado,
                a.cantidad,
                f.descripcion AS presentacion,
                a.sw_regulado  
            FROM
                inventarios_productos AS a 
            INNER JOIN
                inventarios AS b 
                    on a.codigo_producto = b.codigo_producto 
            INNER JOIN
                inv_subclases_inventarios AS c 
                    on a.subclase_id = c.subclase_id 
                    and a.clase_id = c.clase_id 
                    and a.grupo_id = c.grupo_id 
            INNER JOIN
                inv_clases_inventarios AS d 
                    on c.clase_id = d.clase_id 
                    and c.grupo_id = d.grupo_id 
            INNER JOIN
                inv_grupos_inventarios AS e 
                    ON d.grupo_id = e.grupo_id 
            INNER JOIN
                inv_presentacioncomercial AS f 
                    ON a.presentacioncomercial_id = f.presentacioncomercial_id 
            LEFT JOIN
                (
                    SELECT
                        b.codigo_producto,
                        b.valor_pactado 
                    FROM
                        contratacion_produc_proveedor AS a 
                    INNER JOIN
                        contratacion_produc_prov_detalle AS b 
                            ON a.contratacion_prod_id = b.contratacion_prod_id 
                    WHERE
                        a.empresa_id = :1 
                        and a.codigo_proveedor_id = :3
                ) AS aa 
                    ON a.codigo_producto = aa.codigo_producto 
            WHERE
                b.empresa_id = :1 
                AND a.clase_id = :3
                AND(
                    a.descripcion ilike :2 OR
                    c.descripcion ilike :2 OR
                    a.contenido_unidad_venta ilike :2 OR
                    a.codigo_producto ilike :2
                ) 
            LIMIT '25'`;
        
        var parametros = {
            1: ""+obj.empresaId+"",
            2: "%"+obj.terminoBusqueda+"%",
            3: ""+obj.laboratorioId+""
        };
        const query_0 = knex.raw(sql, parametros);
        console.log(query_0.toString());
        const query = await query_0;
        return query;
    }

}

export default Query;
