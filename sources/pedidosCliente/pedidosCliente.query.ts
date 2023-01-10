import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Settings from '../../lib/Settings';
import Cnts from '../../lib/Constants';

class Query {

    Error: Error;
    Settings: any;
    Cnts: any;
    Global: Global;

    constructor() {
        this.Error = new Error();
        this.Settings = Settings;
        this.Cnts = Cnts;
        this.Global = new Global();
    }

    async listarCotizaciones(empresaId: string,bodegaId: string, fechaInicial:string, fechaFinal:string, terminoBusqueda: string, tipoBusqueda: number,pagina:number, estadoCotizacion?:number){


        let filtroCotizacion = "", filtroEstadoCotizacion = "";
        let parametros = {1: empresaId, 2: fechaInicial, 3: fechaFinal, 4: bodegaId};

        //Descripcion Se valida si se envia el estado de cotizacion=6 cuando se accede desde el cliente al TAB Aprobacion cotizaciones para consultar unicamente las cotizaciones que solicitan
        //autorizacion aÃ±adiendo al vector de parametros el criterio de busqueda por estado de cotizacion
        if (estadoCotizacion) {
            filtroEstadoCotizacion = ` AND (a.estado ${Cnts.db.LIKE} :7)`;
            if (estadoCotizacion === 6) {
                parametros["7"] = `${estadoCotizacion}%`;
                filtroEstadoCotizacion += ` AND observacion_cartera = ''`;
            } else {
                parametros["7"] = `%${estadoCotizacion}%`;
            }
        }


        //Descripcion El criterio de busqueda para una cotizacion sera dependiento el tipo de busqueda numero Cotizacion=0, Cliente =1, Vendedor =2 añadiendo al vector de parametros el criterio de busqueda
        if (tipoBusqueda === 0) {
            filtroCotizacion = ` AND (a.pedido_cliente_id_tmp::varchar  ${Cnts.db.LIKE} :5) `;
            parametros["5"] = '%' + terminoBusqueda + '%';
        }

        if (tipoBusqueda === 1) {
            filtroCotizacion = ` AND (b.nombre_tercero  ${Cnts.db.LIKE} :5 OR a.tercero_id  ${Cnts.db.LIKE} :5)`;
            parametros["5"] = '%' + terminoBusqueda + '%';
        }

        if (tipoBusqueda === 2) {
            filtroCotizacion = ` AND (f.nombre  ${Cnts.db.LIKE} :5 OR f.vendedor_id  ${Cnts.db.LIKE} :5)`;
            parametros["5"] = '%' + terminoBusqueda + '%';

        }

        // Obtiene las cotizaciones segun la empresa , la bodega y el rango de fecha
        let sql = `
            a.empresa_id,
            a.centro_destino as centro_utilidad_id,
            a.bodega_destino as bodega_id,
            a.pedido_cliente_id_tmp as numero_cotizacion,
            a.tipo_id_tercero,
            a.tercero_id,
            b.nombre_tercero,
            b.direccion,
            b.telefono,
            b.email,
            e.pais,
            d.departamento,
            c.municipio,
            f.tipo_id_vendedor,
            f.vendedor_id,
            f.nombre as nombre_vendendor,
            f.telefono as telefono_vendedor,
            a.observaciones,
            coalesce(a.observacion_cartera, '') as observacion_cartera,
            coalesce(a.sw_aprobado_cartera, '') as sw_aprobado_cartera,
            coalesce(a.tipo_producto,'') as tipo_producto,
            a.estado,
            a.estado_multiple_pedido,
            case when a.estado = '0' then 'Inactivo'
            when a.estado = '1' then 'Activo'
            when a.estado = '2' then 'Anulado'
            when a.estado = '3' then 'Aprobado cartera'
            when a.estado = '5' then 'Tiene un pedido'
            when a.estado = '6' then 'Se solicita autorizacion'
            when a.estado = '4' then 'No autorizado por cartera' end as descripcion_estado,
            a.fecha_registro as fechaReg
            from ventas_ordenes_pedidos_tmp a
            inner join terceros b on a.tipo_id_tercero = b.tipo_id_tercero and a.tercero_id = b.tercero_id
            inner join tipo_mpios c on b.tipo_pais_id = c.tipo_pais_id and b.tipo_dpto_id = c.tipo_dpto_id and b.tipo_mpio_id = c.tipo_mpio_id
            inner join tipo_dptos d on c.tipo_pais_id = d.tipo_pais_id and c.tipo_dpto_id = d.tipo_dpto_id
            inner join tipo_pais e on d.tipo_pais_id = e.tipo_pais_id
            inner join vnts_vendedores f on a.tipo_id_vendedor = f.tipo_id_vendedor and a.vendedor_id = f.vendedor_id
            where a.empresa_id= :1 and a.bodega_id = :4 and a.fecha_registro between :2 and :3
        ${filtroCotizacion} ${filtroEstadoCotizacion}`;

        const query = knex.select(knex.raw(sql, parametros)).
        limit(Cnts.db.limit).
        offset((pagina - 1) * Cnts.db.limit).orderBy("a.fecha_registro", "desc").as("a");


        let queryPrincipal = knex.column([
            knex.raw("to_char(a.fechaReg,'yyyy-mm-dd hh12:mi:ss AM') AS  fecha_registro"),
            "a.*",
            "h.pedido_cliente_id as numero_pedido",
            "j.sw_autorizacion",
            "j.sw_facturacion_agrupada",
            knex.raw("coalesce(g.descripcion,'') as descripcion_tipo_producto"),
            knex.raw("(select\
                CASE WHEN id_orden_pedido_origen IS NULL THEN (select 'CT' || cast(id_orden_cotizacion_origen as text)  from ventas_ordenes_pedido_multiple_clientes  where  id_orden_pedido_origen = h.pedido_cliente_id and sw_tipo_pedido = '1' limit 1)\
                    ELSE cast(id_orden_pedido_origen as text)\
                END   || ' - ' || \
                            CASE\
                    WHEN id_orden_pedido_destino IS NULL THEN 'PP'\
                    ELSE cast(id_orden_pedido_destino as text)\
                END  || ' - ' || \
                            CASE\
                    WHEN id_orden_pedido_final IS NULL  OR id_orden_pedido_final = 0 THEN 'PP'\
                    ELSE cast(id_orden_pedido_final as text)\
                            END || ' - ' || cast(coalesce(t.nombre_tercero, '') as text) || '' || cast(coalesce(b.descripcion, '') as text) as destino\
            from\
                ventas_ordenes_pedido_multiple_clientes as vopmc \
                                    left join ventas_ordenes_pedidos_tmp vopt on (vopmc.id_orden_cotizacion_origen = vopt.pedido_cliente_id_tmp) \
                                    left join terceros t on (vopt.tercero_id = t.tercero_id and vopt.tipo_id_tercero = t.tipo_id_tercero)\
                                    left join bodegas b on (vopmc.farmacia_id = b.empresa_id and vopmc.centro_utilidad = b.centro_utilidad and vopmc.bodega = b.bodega)\
            where\
                id_orden_pedido_origen = h.pedido_cliente_id and vopmc.sw_tipo_pedido = '1' limit 1\
            ) as es_pedido_origen"),
            knex.raw("(SELECT\
                    CASE\
                        WHEN id_orden_pedido_origen IS NULL THEN (\
                                                select\
                                                        'CT' || cast(id_orden_cotizacion_origen as text)\
                                                from\
                                                        ventas_ordenes_pedido_multiple_clientes\
                                                where\
                                                        id_orden_pedido_destino = h.pedido_cliente_id and sw_tipo_pedido = '1' limit 1)\
                    WHEN id_orden_pedido_origen IS NULL and id_orden_cotizacion_origen IS NULL  THEN \
                           'PF'\
                        ELSE cast(id_orden_pedido_origen as text)\
                    END   || ' - ' || CASE\
                        WHEN id_orden_pedido_destino IS NULL THEN 'PP'\
                        ELSE cast(id_orden_pedido_destino as text)\
                    END  || ' - ' || CASE\
                        WHEN id_orden_pedido_final IS NULL  OR id_orden_pedido_final = 0 THEN 'PP'\
                        ELSE cast(id_orden_pedido_final as text)\
                    END || ' - ' || cast(coalesce(t.nombre_tercero, '') as text) || '' || cast(coalesce(b.descripcion, '') as text) as destino\
                from\
                    ventas_ordenes_pedido_multiple_clientes as vopmc \
                                    left join ventas_ordenes_pedidos_tmp vopt on (vopmc.id_orden_cotizacion_origen = vopt.pedido_cliente_id_tmp) \
                                    left join terceros t on (vopt.tercero_id = t.tercero_id and vopt.tipo_id_tercero = t.tipo_id_tercero)\
                                    left join bodegas b on (vopmc.farmacia_id = b.empresa_id and vopmc.centro_utilidad = b.centro_utilidad and vopmc.bodega = b.bodega)\
                where\
                    id_orden_pedido_destino = h.pedido_cliente_id and vopmc.sw_tipo_pedido = '1' limit 1\
                ) as es_pedido_destino"),
            knex.raw("(select\
                        CASE\
                            WHEN id_orden_pedido_origen IS NULL THEN (select\
                                'CT' || cast(id_orden_cotizacion_origen as text)\
                            from\
                                ventas_ordenes_pedido_multiple_clientes\
                            where\
                                id_orden_pedido_final = h.pedido_cliente_id and sw_tipo_pedido = '1' limit 1)\
                            ELSE cast(id_orden_pedido_origen as text)\
                        END   || ' - ' || CASE\
                            WHEN id_orden_pedido_destino IS NULL THEN 'PP'\
                            ELSE cast(id_orden_pedido_destino as text)\
                        END  || ' - ' || CASE\
                            WHEN id_orden_pedido_final IS NULL  OR id_orden_pedido_final = 0 THEN 'PP'\
                            ELSE cast(id_orden_pedido_final as text)\
                        END || ' - ' || cast(coalesce(t.nombre_tercero, '') as text) || '' || cast(coalesce(b.descripcion, '') as text) as destino\
                    from\
                        ventas_ordenes_pedido_multiple_clientes as vopmc \
                                            left join ventas_ordenes_pedidos_tmp vopt on (vopmc.id_orden_cotizacion_origen = vopt.pedido_cliente_id_tmp) \
                                            left join terceros t on (vopt.tercero_id = t.tercero_id and vopt.tipo_id_tercero = t.tipo_id_tercero)\
                                            left join bodegas b on (vopmc.farmacia_id = b.empresa_id and vopmc.centro_utilidad = b.centro_utilidad and vopmc.bodega = b.bodega)\
                    where id_orden_pedido_final = h.pedido_cliente_id and vopmc.sw_tipo_pedido = '1' limit 1\
                ) as es_pedido_final")
        ]).from(query).
        leftJoin("inv_tipo_producto as g", "a.tipo_producto", "g.tipo_producto_id").
        leftJoin("ventas_ordenes_pedidos as h", "a.numero_cotizacion", "h.pedido_cliente_id_tmp").
        leftJoin("vnts_contratos_clientes as j", function () {
            this.on("a.tipo_id_tercero", "j.tipo_id_tercero")
                    .on("a.tercero_id", "j.tercero_id")
                    .on("a.empresa_id", "j.empresa_id")
                    .on(knex.raw("a.bodega_id = '" + parametros[4] + "'"))
                    .on(knex.raw("j.estado = '1'"));
        }).orderBy(knex.raw("to_char(a.fechaReg,'yyyy-mm-dd hh24:mi:ss AM')"), "DESC");

        //console.log("Query de listar_cotizaciones", this.Global.sql(queryPrincipal));



        return await this.Global.rawSelectResponse(queryPrincipal);
    }

}

export default Query;
