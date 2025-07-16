import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Stns from '../../lib/Settings';
import Cnts from '../../lib/Constants';
import { Console } from 'console';

class Query {

    Error: Error;
    Settings: any;
    Glb: Global;
    knex: any = knex;

    constructor() {
        this.Error = new Error();
        this.Glb = new Global();
    }

    /**
        * +Descripcion: consulta del listado de cotizaicones segun el criterio de busqueda,
        * @param {empresaId} string : empresa en la cual se encuentra el usuario
        * @param {bodegaId} string : bodega en la cual se encuentra el usuario
        * @param {fechaInicial} string : fecha inicial de la busqueda
        * @param {fechaFinal} string : fecha final de la busqueda
        * @param {terminoBusqueda} string : cirterio de busqueda
        * @param {tipoBusqueda} number : tipo del criterio de busqueda 0=No. Pedido, 1=Cliente, 2=Vendedor
        * @param {estadoCotizacion} number : nmero del estado de la cotizacion en caso de que se desee ahrehar este filtro
        * @returns {response {error: bool, payload: any[]}}
    */

    async listarCotizaciones(empresaId: string,bodegaId: string, fechaInicial:string, fechaFinal:string, terminoBusqueda: string, tipoBusqueda: string,pagina:number, estadoCotizacion?:number){


        let filtroCotizacion = "", filtroEstadoCotizacion = "";
        fechaInicial = `${fechaInicial} 00:00:00`;
        fechaFinal = `${fechaFinal} 23:59:59`;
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
        console.log('tipoBusqueda', tipoBusqueda)
        if (tipoBusqueda === '0') {
            filtroCotizacion = ` AND (a.pedido_cliente_id_tmp::varchar  ${Cnts.db.LIKE} :5) `;
            parametros["5"] = '%' + terminoBusqueda + '%';
        }

        if (tipoBusqueda === '1') {
            filtroCotizacion = ` AND (b.nombre_tercero  ${Cnts.db.LIKE} :5 OR a.tercero_id  ${Cnts.db.LIKE} :5)`;
            parametros["5"] = '%' + terminoBusqueda + '%';
        }

        if (tipoBusqueda === '2') {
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
        //COALESCE(g.contrato_cliente_id,(SELECT contrato_cliente_id FROM vnts_contratos_clientes WHERE estado = '1' and contrato_generico = '1')) as contrato_cliente_id
        //LEFT JOIN vnts_contratos_clientes as g ON a.tipo_id_tercero = g.tipo_id_tercero AND a.tercero_id = g.tercero_id AND g.empresa_id = a.empresa_id AND g.estado='1'

        const query = knex.select(knex.raw(sql, parametros)).
        limit(Cnts.db.limit).
        offset((pagina - 1) * Cnts.db.limit).orderBy("a.fecha_registro", "desc").as("a");


        let queryPrincipal = knex.column([
            knex.raw("to_char(a.fechaReg,'yyyy-mm-dd hh24:mi:ss') AS  fecha_registro"),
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
        }).orderBy(knex.raw("to_char(a.fechaReg,'yyyy-mm-dd hh24:mi:ss')"), "DESC");

        // console.log("Query de listar_cotizaciones -------------", queryPrincipal.toString());


        let result = await this.Glb.builderSelectResponse(queryPrincipal);
        return this.Glb.checkQueryAll(result);
    }

    /**
        * +Descripcion: consulta del listado de cotizaicones segun el criterio de busqueda,
        * @param {empresaId} string : empresa en la cual se encuentra el usuario
        * @param {bodegaId} string : bodega en la cual se encuentra el usuario
        * @param {fechaInicial} string : fecha inicial de la busqueda
        * @param {fechaFinal} string : fecha final de la busqueda
        * @param {terminoBusqueda} string : cirterio de busqueda
        * @param {tipoBusqueda} number : tipo del criterio de busqueda 0=No. Pedido, 1=Cliente, 2=Vendedor
        * @param {estadoCotizacion} number : nmero del estado de la cotizacion en caso de que se desee ahrehar este filtro
        * @returns {response {error: bool, payload: any[]}}
    */

     async listarPedidosClientes(empresaId: string,bodegaId: string, fechaInicial:string, fechaFinal:string, terminoBusqueda: string, tipoBusqueda: string, estado:string, estadoPedido:string, pagina:number, urgenciaId:number, estadoCotizacion?:number){
        let _this = this;
        console.log(empresaId,bodegaId, fechaInicial, fechaFinal, terminoBusqueda, tipoBusqueda, estado, estadoPedido, pagina, urgenciaId, estadoCotizacion);

        let facturaFiscal =knex.raw("CASE WHEN e.factura_gener = '1' THEN 'FACTURADO' ELSE 'NO FACTURADO' END as factura_fiscal ");
        let estadoFacturaFiscal = "estado_factura_fiscal";

        //Query para traer el ultimo separador del pedido
        let subQuery = knex.column([
            "bb.nombre as nombre_separador"
        ]).from("ventas_ordenes_pedidos_estado as aa").
                leftJoin("operarios_bodega as bb", "aa.responsable_id", "bb.operario_id").
                where("aa.estado", "1").
                andWhere("aa.pedido_cliente_id", "=",knex.raw("a.numero_pedido::integer"))
                subQuery.orderBy("aa.fecha_registro", "desc").limit(1).as("nombre_separador");

        let strEstado = "case when a.estado = '0' then 'Inactivo '\
            when a.estado = '1' then 'Activo'\
            when a.estado = '2' then 'Anulado'\
            when a.estado = '3' then 'Entregado'\
            when a.estado = '4' then 'Autorizar cartera'\
            when a.estado = '5' then 'Denegado cartera' end";
        let columns = [
            estadoFacturaFiscal,
            "a.empresa_id",
            "a.centro_destino as centro_utilidad_id",
            "a.bodega_destino as bodega_id",
            "a.pedido_cliente_id as numero_pedido",
            "a.urgencia_id",
            "taburg.descripcion as descripcion_urgencia",
            "taburg.icon as icono_urgencia",
            "a.pedido_cliente_id_tmp as numero_cotizacion",
            "b.tipo_id_tercero as tipo_id_cliente",
            "b.tercero_id as identificacion_cliente",
            "b.nombre_tercero as nombre_cliente",
            "b.direccion as direccion_cliente",
            "b.telefono as telefono_cliente",
            "c.tipo_id_vendedor",
            "c.vendedor_id as idetificacion_vendedor",
            "c.nombre as nombre_vendedor",
            "a.estado",
            knex.raw('(select count(*) from ventas_ordenes_pedidos_d d where d.pedido_cliente_id = a.pedido_cliente_id) as num_productos'),
            knex.raw(strEstado + ' as descripcion_estado'),
            "a.estado_pedido as estado_actual_pedido",
            knex.raw("case when a.estado_pedido = '0' AND a.estado = '1' then 'No Asignado'\
                        when a.estado_pedido = '1' then 'Asignado'\
                        when a.estado_pedido = '2' then 'Auditado'\
                        when a.estado_pedido = '3' then 'En Zona Despacho'\
                        when a.estado_pedido = '4' then 'Despachado'\
                        when a.estado_pedido = '5' then 'Despachado con Pendientes'\
                        when a.estado_pedido = '6' then 'Separacion Finalizada'\
                        when a.estado_pedido = '7' then 'En Auditoria'\
                        when a.estado_pedido = '8' then 'Auditado con pdtes'\
                        when a.estado_pedido = '9' then 'En zona con pdtes'\
                        when a.estado = '4' then 'Autorizar cartera'\
                        when a.estado_pedido = '10' then 'Por Autorizar' when a.estado_pedido = '11' then 'Denegado'\
                        when a.estado <> '1' then ("+ strEstado +") end as descripcion_estado_actual_pedido"),
            "d.estado as estado_separacion",
            knex.raw("to_char(a.fecha_registro, 'yyyy-mm-dd hh24:mi:ss') as fecha_registro"),
            knex.raw("to_char(a.fecha_registro, 'yyyy-mm-dd') as fecha"),
            "f.descripcion as descripcion_tipo_producto",
            knex.raw("'1' as tipo_pedido"),
            "a.observacion"
        ];


        let query = knex.column(columns).from("ventas_ordenes_pedidos as a")
        .innerJoin("solicitud_productos_a_bodega_principal_urgencia as taburg", function(){
            this.on("a.urgencia_id","taburg.urgencia_id")
        })

        .innerJoin("terceros as b", function () {
            this.on("a.tipo_id_tercero", "b.tipo_id_tercero").on("a.tercero_id", "b.tercero_id");
        }).innerJoin("vnts_vendedores as c", function () {
            this.on("a.tipo_id_vendedor", "c.tipo_id_vendedor").on("a.vendedor_id", "c.vendedor_id");
        }).leftJoin("inv_bodegas_movimiento_tmp_despachos_clientes as d", "a.pedido_cliente_id", "d.pedido_cliente_id").where(function () {
            this.where("a.empresa_id", empresaId).andWhere("a.bodega_destino", bodegaId);
            if (!(_this.Glb.isEmpty(fechaFinal)))
                this.where(knex.raw("a.fecha_registro between '" + fechaInicial + " 00:00:00' and '" + fechaFinal + " 23:59:59'"));
        }).innerJoin("inv_tipo_producto as f", "a.tipo_producto", "f.tipo_producto_id")
        .andWhere(function () {
            //` AND (a.estado ${Cnts.db.LIKE} :7)`
            if (tipoBusqueda == '0')
                this.where(knex.raw("a.pedido_cliente_id::varchar"), Cnts.db.LIKE, "%" + terminoBusqueda + "%");
            if (tipoBusqueda == '1')
                this.where("b.tercero_id", Cnts.db.LIKE, "%" + terminoBusqueda + "%").orWhere("b.nombre_tercero", Cnts.db.LIKE, "%" + terminoBusqueda + "%");
            if (tipoBusqueda == '2')
                this.where("c.nombre", Cnts.db.LIKE, "%" + terminoBusqueda + "%").orWhere("c.vendedor_id", Cnts.db.LIKE, "%" + terminoBusqueda + "%");


        });


        if (estado)
            query.andWhere('a.estado', estado);
        if (urgenciaId)
            query.andWhere('a.urgencia_id', urgenciaId);

        /*
        if (estado !== "") {
            if (estado === '11') {
                query.where("a.estado", '2')
            }else if (estado != '11' && filtro.no_asignados) {
                query.where("a.estado_pedido", estado).andWhere("a.estado", '=', '1')
            }else
            {
                query.where("a.estado_pedido", estado).andWhere("a.estado", '!=', '2')
            }
        }
        */

        if (estadoPedido) {
            query.andWhere('a.estado_pedido', estadoPedido);
            if(['0', '1'].includes(estadoPedido)) query.andWhere('a.estado', '1');
        }

        query.orderByRaw("6 DESC, 5 DESC").limit(Cnts.db.limit).offset((pagina - 1) * Cnts.db.limit).as("a");


        // Es debido a que cuado busca en la tabla _multiple por pedido ayuda a identificar si es cliente o farmacia
        //let numeroConsecutivo =  (Stns.prod) ? 45000 : 45000;//18000 : 18000//20;se comenta porque interpreta que no es prod
        //and ventas_ordenes_pedido_multiple_clientes_id >   ${numeroConsecutivo}  and vopmc.sw_tipo_pedido = '1'
        //id_orden_pedido_origen = a.numero_pedido and vopmc.ventas_ordenes_pedido_multiple_clientes_id >  ${numeroConsecutivo}  and vopmc.sw_tipo_pedido = '1'

        //id_orden_pedido_destino = a.numero_pedido and ventas_ordenes_pedido_multiple_clientes_id > ${numeroConsecutivo} and vopmc.sw_tipo_pedido = '1'
        //id_orden_pedido_destino = a.numero_pedido and vopmc.ventas_ordenes_pedido_multiple_clientes_id > ${numeroConsecutivo}  and vopmc.sw_tipo_pedido = '1'

        //id_orden_pedido_final = a.numero_pedido and ventas_ordenes_pedido_multiple_clientes_id > ${numeroConsecutivo}  and vopmc.sw_tipo_pedido = '1'
        //id_orden_pedido_final = a.numero_pedido and vopmc.ventas_ordenes_pedido_multiple_clientes_id > ${numeroConsecutivo} and vopmc.sw_tipo_pedido = '1'

        let queryPrincipal =knex.column([
            "a.*",
            "e.empresa_id as despacho_empresa_id",
            "e.prefijo as despacho_prefijo",
            "e.numero as despacho_numero",
            facturaFiscal,
           knex.raw("CASE WHEN e.numero IS NOT NULL THEN true ELSE false END as tiene_despacho"),



           knex.raw(
                `(select
                    CASE WHEN id_orden_pedido_origen IS NULL THEN (select 'CT' || cast(id_orden_cotizacion_origen as text)  from ventas_ordenes_pedido_multiple_clientes
                        where  id_orden_pedido_origen = a.numero_pedido and sw_tipo_pedido = '1'





                        and vopmc.sw_tipo_pedido = '1'








                    ORDER BY ventas_ordenes_pedido_multiple_clientes_id DESC limit 1)
                        ELSE cast(id_orden_pedido_origen as text)
                    END   || ' - ' ||
                                CASE
                        WHEN id_orden_pedido_destino IS NULL THEN 'PP'
                        ELSE cast(id_orden_pedido_destino as text)
                    END  || ' - ' ||
                    CASE
                        WHEN id_orden_pedido_final IS NULL OR id_orden_pedido_final = 0 THEN 'PP'
                        ELSE cast(id_orden_pedido_final as text)
                                END || ' - ' || cast(coalesce(t.nombre_tercero, '') as text) || '' || cast(coalesce(b.descripcion, '') as text) as destino
                    from
                        ventas_ordenes_pedido_multiple_clientes as vopmc
                                            left join ventas_ordenes_pedidos_tmp vopt on (vopmc.id_orden_cotizacion_origen = vopt.pedido_cliente_id_tmp)
                                            left join terceros t on (vopt.tercero_id = t.tercero_id and vopt.tipo_id_tercero = t.tipo_id_tercero)
                                            left join bodegas b on (vopmc.farmacia_id = b.empresa_id and vopmc.centro_utilidad = b.centro_utilidad and vopmc.bodega = b.bodega)
                    where

                        id_orden_pedido_origen = a.numero_pedido and vopmc.sw_tipo_pedido = '1'

                        ORDER BY vopmc.ventas_ordenes_pedido_multiple_clientes_id DESC limit 1
                    ) as es_pedido_origen`
            ),







           knex.raw(
                `(SELECT
                    CASE
                        WHEN id_orden_pedido_origen IS NULL and id_orden_cotizacion_origen IS NOT NULL  THEN  (
                                                select
                                                        'CT' || cast(id_orden_cotizacion_origen as text)
                                                from
                                                        ventas_ordenes_pedido_multiple_clientes
                                                where
                                                        id_orden_pedido_destino = a.numero_pedido and
                                                        vopmc.sw_tipo_pedido = '1'
                                                        ORDER BY ventas_ordenes_pedido_multiple_clientes_id DESC limit 1)
                    WHEN id_orden_pedido_origen IS NULL and id_orden_cotizacion_origen IS NULL  THEN
                        'PF'
                        ELSE cast(id_orden_pedido_origen as text)
                    END   || ' - ' || CASE
                        WHEN id_orden_pedido_destino IS NULL THEN 'PP'
                        ELSE cast(id_orden_pedido_destino as text)
                    END  || ' - ' || CASE
                        WHEN id_orden_pedido_final IS NULL OR id_orden_pedido_final = 0 THEN 'PP'
                        ELSE cast(id_orden_pedido_final as text)
                    END || ' - ' || cast(coalesce(t.nombre_tercero, '') as text) || '' || cast(coalesce(b.descripcion, '') as text) as destino
                from
                    ventas_ordenes_pedido_multiple_clientes as vopmc
                                    left join ventas_ordenes_pedidos_tmp vopt on (vopmc.id_orden_cotizacion_origen = vopt.pedido_cliente_id_tmp)
                                    LEFT JOIN ventas_ordenes_pedidos vop ON (vopmc.id_orden_pedido_destino = vop.pedido_cliente_id)
                                    left join terceros t on (vopt.tercero_id = t.tercero_id and vopt.tipo_id_tercero = t.tipo_id_tercero)
                                    left join bodegas b on (vopmc.farmacia_id = b.empresa_id and vopmc.centro_utilidad = b.centro_utilidad and vopmc.bodega = b.bodega)
                where
                id_orden_pedido_destino = a.numero_pedido and ((vopmc.sw_tipo_pedido = '0' and vop.tercero_id = '830023202') or vopmc.sw_tipo_pedido = '1')
                    ORDER BY vopmc.ventas_ordenes_pedido_multiple_clientes_id DESC limit 1
                ) as es_pedido_destino`
            ),







           knex.raw(
                `(
                    select
                        CASE
                            WHEN id_orden_pedido_origen IS NULL THEN (select
                                'CT' || cast(id_orden_cotizacion_origen as text)
                            from
                                ventas_ordenes_pedido_multiple_clientes
                            where
                                vopmc.sw_tipo_pedido = '1' and id_orden_pedido_final = a.numero_pedido
                                ORDER BY ventas_ordenes_pedido_multiple_clientes_id DESC limit 1)
                            ELSE cast(id_orden_pedido_origen as text)
                        END   || ' - ' || CASE
                            WHEN id_orden_pedido_destino IS NULL THEN 'PP'
                            ELSE cast(id_orden_pedido_destino as text)
                        END  || ' - ' || CASE
                            WHEN id_orden_pedido_final IS NULL OR id_orden_pedido_final = 0 THEN 'PP'
                            ELSE cast(id_orden_pedido_final as text)
                        END || ' - ' || cast(coalesce(t.nombre_tercero, '') as text) || '' || cast(coalesce(b.descripcion, '') as text) as destino
                    from
                        ventas_ordenes_pedido_multiple_clientes as vopmc
                                    left join ventas_ordenes_pedidos_tmp vopt on (vopmc.id_orden_cotizacion_origen = vopt.pedido_cliente_id_tmp)
                                    left join terceros t on (vopt.tercero_id = t.tercero_id and vopt.tipo_id_tercero = t.tipo_id_tercero)
                                    left join bodegas b on (vopmc.farmacia_id = b.empresa_id and vopmc.centro_utilidad = b.centro_utilidad and vopmc.bodega = b.bodega)
                    where
                        id_orden_pedido_final = a.numero_pedido and vopmc.sw_tipo_pedido = '1'
                        ORDER BY vopmc.ventas_ordenes_pedido_multiple_clientes_id DESC limit 1
                    ) as es_pedido_final`
                ),







            subQuery
        ]).from(query).
                leftJoin("inv_bodegas_movimiento_despachos_clientes as e", "a.numero_pedido", "e.pedido_cliente_id");


        console.log('listarPedidosClientes ::::::::::', this.Glb.sql(queryPrincipal));
        let result = await this.Glb.builderSelectResponse(queryPrincipal);
        return this.Glb.checkQueryAll(result);
    }

     /**
        * +Descripcion: consulta para verificar si la cotizacion es el origen en caso de sea multiple
        * @param {numeroCotizacion} stringnumber : numero de cotizacion a verificar
        * @returns {response {error: bool, payload: any[]}}
    */
    async generadoEnCosmitet(numeroCotizacion:string|number){
        let query = knex.select('id_orden_cotizacion_origen')
            .from('ventas_ordenes_pedido_multiple_clientes')
            .where('id_orden_cotizacion_origen', numeroCotizacion)
            .andWhere('sw_tipo_pedido', '1');
        return await this.Glb.rawSelectResponse(query);
    }

    /**
        * +Descripcion: consulta del listado de empresas (o bodegas) que son las permitidas para pedidos multiple
        * @param {obj} {}any : {sw_modulo: '0-modulo farmacia 1-modulo cliente'}
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarBodegasPedidos(obj:any){
        let estado = '1';
        let columnas = [
            "a.empresa_id",
            "a.centro_utilidad as centro_utilidad_id",
            "a.bodega as bodega_id",
            "a.orden",
            "a.tercero_id",
            "a.codigo_unidad_negocio",
            "a.codigo_proveedor_id",
            "a.bodegas_doc_id"
        ];
        let query =  knex.column(columnas).
            from("bodegas_pedidos as a").
            where("a.estado", estado).
            andWhere("a.sw_modulo", obj.sw_modulo).
            orderByRaw("orden asc");

        let result =  await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'No hay bodegas pedidos parametrizados');
    }

    /**
        * +Descripcion: consulta del listado de productos para la seleccion en una cotizacion o en un pedido de cliente.
        * @param {empresaId} string : empresa en la cual se encuentra el usuario
        * @param {centroUtilidadId} string :centro de u en elcual se encuentra el usuario
        * @param {bodegaId} string : bodega en la cual se encuentra el usuario
        * @param {contratoClienteId} string : contrato del cliente, bajo ek cual se va a realizar la busqueda
        * @param {tipoProducto} string : id del tipo producto
        * @param {tipoPedido} string : 0=Individual 1=Multiple
        * @param {tipoBusqueda} string : 0=Descripcion, 2=Codigo, 1=Molecula
        * @param {tipoFiltro} string : 0=normal 1=avanzada
        * @param {terminoBusqueda} string : criterio de busqeda en caso de que el tipo tipoFiltro sea 1
        * @param {filtroAvanzado} {}any informacion busquda avanzada y adicional { laboratorioId: 'id laboratorio ya sea tipoFiltro 1 o 2', filtroProducto: 'Para saber si la busque es por =(0) o con ilike(1), tipo: 'pues no se sabe', codigo: 'cod en caso de que sea avamzada', descripcion: 'des en caso de que sea avanzada', molecula: 'mol en caso de que sea avanzada', concentracion: 'con en caso de que sea avanzada', convencion: true (en caos de que sea true valida los que tengan contrato) }
        * @param {pagina} stringnumber : pagina actual para paginado
        * @param {bodega} []any : informacion de la bodega en la cual se va a realizar la busqueda { empresa_id: empresaId, centro_utilidad_id: centroUtilidadId, bodega_id: bodegaId, orden: 1 }
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarProductosClientes(empresaId:string, centroUtilidadId:string, bodegaId:string, contratoClienteId:string, tipoProducto:string,tipoPedido: string,tipoBusqueda:string, tipoFiltro:string, terminoBusqueda:string, filtroAvanzado: any, pagina:string|number, bodega:any, disponibleEnCero = false){
        console.log('estes es el termino *********************************************', bodega,contratoClienteId, terminoBusqueda);
        console.log('En cuanto a las empresas ::::::::::::::::::::', empresaId, centroUtilidadId, bodegaId, bodega);

        let filtroProducto = "";
        // let filtroNumeroCotizacion = "";
        // let filtroNumeroPedido = "";
        let sql_filtro_2 = ""
        let sql_aux = "";
        let sql_limit = 'LIMIT 25';
        let sql_order = '';
        let porcentaje = empresaId && empresaId != bodega.empresa_id ? 1.07 : 1;
        //IMPORTANTE LA INFORMACION DE LA EMPRESA QUE VA A OBTENER ES LA QUE LLEGA EN EL PARAMETRO bodega
        let parametros = {1: bodega.empresa_id, 2: bodega.centro_utilidad_id, 3: bodega.bodega_id, 4: contratoClienteId};
        let validacion = Cnts.db.LIKE;

        //caso busqueda normal
        if (tipoBusqueda === '0') {

            if (!this.Glb.isEmpty(tipoProducto)) {
                sql_aux = " and b.tipo_producto_id = '" + tipoProducto + "'";
            }
            if (!this.Glb.isEmpty(filtroAvanzado.laboratorioId)) {
                // sql_aux += " and f.clase_id = '" + filtroAvanzado.laboratorioId + "'";
                sql_aux += " and f.laboratorio_id = '" + filtroAvanzado.laboratorioId + "'";
            }

            //Este bloque es para en caso de sea busqueda normal identificar el tipo de busquda
            if (tipoFiltro === '0') {
                filtroProducto = "AND (b.descripcion " + validacion + " :5)";
                sql_filtro_2 = "AND (xa.descripcion " + validacion + " :5)";
                parametros["5"] = '%' + terminoBusqueda + '%';
            }

            if (tipoFiltro === '1') {
                filtroProducto = "AND (e.descripcion " + validacion + " :5)";
                sql_filtro_2 = "AND (xa.descripcion " + validacion + " :5)";
                parametros["5"] = '%' + terminoBusqueda + '%';
            }

            if (tipoFiltro === '2') {
                //Para saber si la busque es por = o con ilike
                if (filtroAvanzado.filtroProducto === 0) {
                    filtroProducto = "AND (a.codigo_producto " + validacion + " :5)";
                    sql_filtro_2 = "AND (xa.codigo_producto " + validacion + " :5)";
                    parametros["5"] = '%' + terminoBusqueda + '%';

                } else {
                    filtroProducto = "AND (a.codigo_producto = :5)";
                    sql_filtro_2 = "AND (xa.codigo_producto = :5)";
                    parametros["5"] = terminoBusqueda;
                }

                // if (filtros.numero[0] !== null) {
                //     if (filtroAvanzado.tipo === 1) {
                //         filtroNumeroCotizacion = "AND a.pedido_cliente_id_tmp NOT IN ( :6 )";
                //         parametros["6"] = filtroAvanzado.numero.join();
                //     }

                //     if (filtroAvanzado.tipo === 2) {
                //         filtroNumeroPedido = "AND a.pedido_cliente_id NOT IN ( :6 )";
                //         parametros["6"] = filtroAvanzado.numero.join();
                //     }
                // }

            }

            //En caso de que tipoBusqueda este vacio
            if (tipoFiltro === '') {
                filtroProducto = "AND (a.codigo_producto " + validacion + " :5)";
                sql_filtro_2 = "AND (xa.codigo_producto " + validacion + " :5)";
                parametros["5"] = '%' + terminoBusqueda + '%';
            }


        }

        //Caso busqueda avanzada
        if (tipoBusqueda === '1') {
            sql_aux = '';
            if(!this.Glb.isEmpty(filtroAvanzado.molecula)){
                parametros["5"] = '%' + filtroAvanzado.molecula + '%';
                sql_aux += "AND e.descripcion " + validacion + " :5 ";
            }
            if(!this.Glb.isEmpty(filtroAvanzado.descripcion)){
                parametros["6"] = '%' + filtroAvanzado.descripcion + '%';
                sql_aux += "AND fc_descripcion_producto(b.codigo_producto) " + validacion + " :6 ";
            }
            if(!this.Glb.isEmpty(filtroAvanzado.concentracion)){
                parametros["7"] = '%' + filtroAvanzado.concentracion + '%';
                sql_aux += "AND b.contenido_unidad_venta " + validacion + " :7 ";
            }
            if(!this.Glb.isEmpty(filtroAvanzado.codigo)){
                parametros["8"] = '%' + filtroAvanzado.codigo + '%';
                sql_aux += "AND a.codigo_producto " + validacion + " :8 ";
            }
            if(!this.Glb.isEmpty(filtroAvanzado.laboratorioId)){
                parametros["9"] = '%' + filtroAvanzado.laboratorioId + '%';
                // sql_aux += "AND f.clase_id " + validacion + " :9 ";
                sql_aux += "AND f.laboratorio_id " + validacion + " :9 ";
            }
            if(!this.Glb.isEmpty(tipoProducto)){
                sql_aux += "and b.tipo_producto_id  " + validacion + " '%" + tipoProducto + "%' ";
            }
        }

        //Caso especial para buquueda de productos cuando se esta subiendo un archivo plano
        if (tipoBusqueda === '5') {
            sql_aux = terminoBusqueda;
            sql_limit = '';
            sql_order = 'a.codigo_producto ,';
        }

        const sql = `
            select
                a.codigo_producto,
                fc_descripcion_producto(a.codigo_producto) as descripcion_producto,
                b.tipo_producto_id,
                d.descripcion as descripcion_tipo_producto,
                b.codigo_cum,
                b.codigo_invima,
                to_char(b.vencimiento_codigo_invima, 'yyyy-mm-dd') as vencimiento_codigo_invima,
                b.porc_iva as iva,
                a.existencia::integer as existencia,
                coalesce(h.cantidad_total_pendiente, 0)::integer as cantidad_total_pendiente,
                ${disponibleEnCero ? `case
                    when coalesce((a.existencia - coalesce(h.cantidad_total_pendiente, 0) - coalesce(0, 0) )::integer, 0) < 0
                        then 0
                        else coalesce((a.existencia - coalesce(h.cantidad_total_pendiente, 0) - coalesce(0, 0) )::integer, 0)
                end` : `(a.existencia - coalesce(h.cantidad_total_pendiente, 0))::integer`} as cantidad_disponible,
                case when g.precio_pactado > 0
                    then true
                    else false
                end as tiene_precio_pactado,
                round(split_part(coalesce(fc_precio_producto_contrato_cliente( :4, a.codigo_producto, :1 ),'0'), '@', 1)::numeric * (case when g.precio_pactado > 0 then 1 else ${porcentaje} end), 4) as precio_producto,
                round(split_part(coalesce(fc_precio_producto_contrato_cliente( :4, a.codigo_producto, :1 ),'0'), '@', 1)::numeric * (case when g.precio_pactado > 0 then 1 else ${porcentaje} end), 4)::double precision as precio,
                b.sw_regulado,
                c.precio_regulado,
                b.estado,
                ei.estado AS estado_invima,
                c.costo_ultima_compra,
                CASE WHEN (SELECT con.contrato_cliente_id FROM vnts_contratos_clientes con WHERE con.contrato_cliente_id = :4 AND con.porcentaje_genericos > 0) is null then false else true end as contrato,
                b.unidad_medida,
                a.empresa_id,
                a.centro_utilidad,
                a.bodega,
                (select permite_modificar_precios from vnts_contratos_clientes where contrato_cliente_id = :4) as permite_modificar_precios,
                (select alias from bodegas where bodega = a.bodega and empresa_id = a.empresa_id and centro_utilidad = a.centro_utilidad) as nombre_bodega,
                case when exists(select * from existencias_bodegas where empresa_id='${empresaId}' and centro_utilidad='${centroUtilidadId}' and bodega='${bodegaId}' and codigo_producto=a.codigo_producto) then 1 else 0 end as existe_producto_bodega_actual,
                case when exists(select * from inventarios where empresa_id='${empresaId}' and codigo_producto=a.codigo_producto and costo > 0 and costo_ultima_compra > 0) then true else false end as costo_contraria,
                case when c.costo_ultima_compra <=0 or c.costo <= 0 then false else true end tiene_costos,
                0 as cantidad_solicitada
            from inventarios_productos as b
            inner join existencias_bodegas as a
                    on a.codigo_producto = b.codigo_producto
                    AND a.empresa_id = :1
                    and a.centro_utilidad = :2
                    and a.bodega = :3
            inner join inventarios c
                on b.codigo_producto = c.codigo_producto
                and a.empresa_id = c.empresa_id
            inner join
            inv_tipo_producto d
                ON b.tipo_producto_id = d.tipo_producto_id
            inner join
            inv_subclases_inventarios e
                ON b.grupo_id = e.grupo_id
                and b.clase_id = e.clase_id
                and b.subclase_id = e.subclase_id
            inner join
            inv_clases_inventarios f
                ON e.grupo_id = f.grupo_id
                and e.clase_id = f.clase_id
            left join
            estados_invima ei
                ON b.estado_invima = ei.id
            ${filtroAvanzado.convencion === '1' ? 'inner' : 'left'} join
            (
                select
                    b.codigo_producto, coalesce(b.precio_pactado, 0) as precio_pactado
                from
                    vnts_contratos_clientes a
                inner join vnts_contratos_clientes_productos b
                    on a.contrato_cliente_id = b.contrato_cliente_id
                where a.contrato_cliente_id = :4
            ) g
                on c.codigo_producto = g.codigo_producto
                left join (\
                    select aa.empresa_id, aa.codigo_producto, sum(aa.cantidad_total_pendiente) as cantidad_total_pendiente\
                            from(\
                                  select a.empresa_destino as empresa_id,  b.codigo_producto, SUM( b.cantidad_pendiente) AS cantidad_total_pendiente\
                                  from inventarios_productos as xa\
                                  inner join\
                                  solicitud_productos_a_bodega_principal_detalle b \
                                  on xa.codigo_producto = b.codigo_producto\
                                  INNER JOIN\
                                  solicitud_productos_a_bodega_principal a\
                                  ON a.solicitud_prod_a_bod_ppal_id = b.solicitud_prod_a_bod_ppal_id\
                                  left join autorizaciones_productos_pedidos app on a.solicitud_prod_a_bod_ppal_id  = app.pedido_id  and app.tipo_pedido = '1' and b.codigo_producto  = app.codigo_producto and app.estado = '2'\
                                  where b.cantidad_pendiente > 0  and a.bodega_destino = :3 AND 	autorizaciones_productos_pedidos_id	 is null
                                   ${sql_filtro_2}
                                  group by 1, 2\
                                  union all\
                                  SELECT\
                                  a.empresa_id, b.codigo_producto, SUM((b.numero_unidades - b.cantidad_despachada)) as cantidad_total_pendiente\
                                  FROM ventas_ordenes_pedidos a\
                                  inner join ventas_ordenes_pedidos_d b ON a.pedido_cliente_id = b.pedido_cliente_id\
                                  left join autorizaciones_productos_pedidos app on a.pedido_cliente_id  = app.pedido_id  and app.tipo_pedido = '0' and b.codigo_producto  = app.codigo_producto and app.estado = '2'\
                                  where (b.numero_unidades - b.cantidad_despachada) > 0 and (a.estado = '1' or a.estado = '4') and a.bodega_destino = :3 AND autorizaciones_productos_pedidos_id	 is null\
                                  GROUP BY 1, 2\
                                  \
                                  \
                                  union all\
                                  \
                                  \
                                  \
                                  select\
                                          b.empresa_origen_producto as empresa_id,\
                                          b.codigo_producto,\
                                          SUM( b.cantidad_solic) AS cantidad_total_pendiente \
                                          from\
                                          inventarios_productos as xa                  \
                                          inner join\
                                          solicitud_pro_a_bod_prpal_tmp b \
                                          on xa.codigo_producto = b.codigo_producto \
                                          where \
                                          b.cantidad_solic > 0  \
                                          and b.bodega_origen_producto = :3
                                          ${sql_filtro_2}
                                          group by\
                                          1,\
                                          2   \
                                          \
                                          \
                                          \
                                          \
                                          \
                                  union all\
                                  \
                                  \
                                  \
                                  \
                                  select\
                                          b.empresa_origen_producto as empresa_id,\
                                          b.codigo_producto,\
                                          SUM( b.numero_unidades) AS cantidad_total_pendiente \
                                          from\
                                          inventarios_productos as xa\
                                          inner join\
                                          ventas_ordenes_pedidos_d_tmp b\
                                          on xa.codigo_producto = b.codigo_producto\
                                          inner join ventas_ordenes_pedidos_tmp as vopt on
                                                vopt.pedido_cliente_id_tmp = b.pedido_cliente_id_tmp and
                                                vopt.estado not in ('0', '2', '4', '5', '3')
                                          where\

                                          b.sw_cotizacion_destino = 0 and\
                                          b.numero_unidades > 0  \
                                          and b.bodega_origen_producto = :3
                                          ${sql_filtro_2}
                                          group by\
                                          1,\
                                          2   \
                                          \
                                          \
                                          \
                                          \
                                          \
                                          \
                                          \
                                          \
                                          \
                                          \
                               ) aa group by 1,2\
                ) h on (a.empresa_id = h.empresa_id) and c.codigo_producto = h.codigo_producto\
            LEFT JOIN
            (
                SELECT
                    aa.empresa_id,
                    aa.codigo_producto,
                    SUM(aa.total_reservado) AS total_solicitado
                FROM
                (
                    SELECT
                        b.codigo_producto,
                        a.empresa_destino AS empresa_id,
                        SUM(cantidad_solic)::integer AS total_reservado
                    FROM
                        solicitud_bodega_principal_aux AS a
                    INNER JOIN
                        solicitud_pro_a_bod_prpal_tmp AS b
                            ON a.farmacia_id = b.farmacia_id
                            AND a.centro_utilidad = b.centro_utilidad
                            AND a.bodega = b.bodega
                            AND a.usuario_id = b.usuario_id
                    WHERE
                        b.bodega = :3
                    GROUP BY
                        b.codigo_producto,
                        a.empresa_destino

                    UNION ALL

                    SELECT
                        b.codigo_producto,
                        a.empresa_id,
                        sum(b.numero_unidades)::integer AS total_reservado
                    FROM
                        ventas_ordenes_pedidos_tmp AS a
                    LEFT JOIN
                        ventas_ordenes_pedidos_d_tmp AS b
                            ON b.pedido_cliente_id_tmp = a.pedido_cliente_id_tmp
                    WHERE
                        a.estado NOT IN ('0','2','5')
                        AND a.bodega_destino = :3
                    GROUP BY
                        b.codigo_producto,
                        a.empresa_id
                ) AS aa
                GROUP BY
                    aa.empresa_id,
                    aa.codigo_producto
            ) AS i
                ON (a.empresa_id = i.empresa_id)
                AND i.codigo_producto = c.codigo_producto
            WHERE
                true
                ${sql_aux}
                ${filtroProducto}
            ORDER BY
            ` + ('esCotizacionPedido' in filtroAvanzado ? `a.codigo_producto = '${terminoBusqueda}' desc,`  : ``) + ` ${sql_order} cantidad_disponible DESC
            ${sql_limit}
            `;


        let query = knex.raw(sql, parametros);
        //console.log('listarProductosClientes', this.Glb.sql(query));
        return await this.Glb.rawSelectResponse(query);
    }

    /**
        * +Descripcion: realiza las validadicones e inserta la cotizacio
        * @param {cotizacion} any{} : obj de la cotizacion
        * @param {empresaId} string : empresa en la cual se encuentra el usuario
        * @param {centroUtilidadId} string :centro de u en elcual se encuentra el usuario
        * @param {bodegaId} string : bodega en la cual se encuentra el usuario
        * @param {cliente} any{} : obj del cliente
        * @param {observacion} string : observacion de la cotizacion
        * @param {sedeSeleccionada} any{} : obj de la sede seleccionada
        * @param {tipo} string : cotizacion 0=individual 1=multiple
        * @param {tipoProductoId} string : id del tipo producto
        * @param {usuarioId} string :centro de u en elcual se encuentra el usuario
        * @param {vendedorSelecionado} any{} : obj del vendedor
        * @return {response {error: bool, payload: any[]}}
    */
    async insertarCaberceraCotizacion(cotizacion: any, transaccion = null){
        console.log('cotizacion.cliente *********************+', cotizacion);
        let inserts:any = {
            empresa_id: cotizacion.empresaId,
            tipo_id_tercero: cotizacion.cliente.tipo_id_tercero,
            tercero_id: cotizacion.cliente.tercero_id,
            usuario_id: cotizacion.usuarioId,
            fecha_envio: null,
            estado_multiple_pedido: cotizacion.tipo,
            tipo_id_vendedor: cotizacion.vendedorSelecionado.tipo_id_vendedor,
            vendedor_id: cotizacion.vendedorSelecionado.vendedor_id,
            estado: '1',
            observaciones: cotizacion.observacion,
            tipo_producto: cotizacion.tipoProductoId,
            centro_utilidad_id: cotizacion.centroUtilidadId,
            bodega_id: cotizacion.bodegaId,
            observacion_cartera: '',
            sw_aprobado_cartera: '0',
            centro_destino: cotizacion.centroUtilidadId,
            bodega_destino: cotizacion.bodegaId,
            urgencia_id: cotizacion.urgenciaId || 0
        };

        if (cotizacion?.sedeSeleccionada?.tercero_id) {
            inserts.sede_id = cotizacion.sedeSeleccionada.tercero_id;
            inserts.tipo_id_sede = cotizacion.sedeSeleccionada.tipo_id_tercero;
        }
        console.log('inserts ******************************************', inserts );

        let query = knex("ventas_ordenes_pedidos_tmp").returning('pedido_cliente_id_tmp').insert(inserts);
        if (transaccion) query.transacting(transaccion);
        console.log('insertarCaberceraCotizacion', this.Glb.sql(query));
        return await this.Glb.rawSelectResponse(query, false, transaccion);
    }



    /**
        * +Descripcion: consulta encargada de consultar el total de productos de un pedido
        * @param {numeroCotizacion} stringnumber : numero de cotizacion a verificar
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarTotalProductosCotizacion(numeroCotizacion:string|number){

        let query = knex('ventas_ordenes_pedidos_d_tmp')
                    .where({pedido_cliente_id_tmp: numeroCotizacion})
                    .count('pedido_cliente_id_tmp as total');

        return await this.Glb.rawSelectResponse(query);
    }

    /**
        * +Descripcion: consulta encargada de consultar el estado de una cotizacion
        * @param {numeroCotizacion} stringnumber : numero de cotizacion a verificar
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarEstadoCotizacion(numeroCotizacion:string|number, transaccion = null){
        let columns = [
            'estado',
            'usuario_id', 'estado_multiple_pedido',
            knex.raw(`(select count(*) from ventas_ordenes_pedidos where observacion_cartera ilike '%Aprobado automatico de ` + numeroCotizacion + `%' or pedido_cliente_id_tmp = ` + numeroCotizacion + `)::int as pedidos   `)
        ]
        columns.push(knex.raw(`(select sum(((a.valor_unitario+(a.valor_unitario*(a.porc_iva/100))) * a.numero_unidades))::double precision as total from ventas_ordenes_pedidos_d_tmp a where pedido_cliente_id_tmp = ${numeroCotizacion})`));
        let query = knex('ventas_ordenes_pedidos_tmp').where({
            pedido_cliente_id_tmp: numeroCotizacion
        }).select(columns);
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query , true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al consultar el estado de la contización', true, null, transaccion);
    }

    /**
        * +Descripcion: consulta encargada de consultar un producto en espcifico del detalle una cotizacion
        * @param {numeroCotizacion} stringnumber : numero de cotizacion a verificar
        * @param {obj} {}any : obj
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarProductoDetalleCotizacion(numeroCotizacion: string|number, cotizacion: any){

        let query = knex('ventas_ordenes_pedidos_d_tmp').where({
            pedido_cliente_id_tmp: numeroCotizacion,
            codigo_producto: cotizacion.codigoProducto,
            empresa_origen_producto: cotizacion.empresa,
            centro_utilidad_origen_producto: cotizacion.centro,
            bodega_origen_producto: cotizacion.bodega
        });

        return await this.Glb.rawSelectResponse(query);
    }


    /**
        * +Descripcion: consulta para insertar la cotizacion
        * @param {cotizacion} any{} : obj de la cotizacion
        * @param {empresaId} string : empresa en la cual se encuentra el usuario
        * @param {centroUtilidadId} string :centro de u en elcual se encuentra el usuario
        * @param {bodegaId} string : bodega en la cual se encuentra el usuario
        * @param {cliente} any{} : obj del cliente
        * @param {observacion} string : observacion de la cotizacion
        * @param {sedeSeleccionada} any{} : obj de la sede seleccionada
        * @param {tipo} string : cotizacion 0=individual 1=multiple
        * @param {tipoProductoId} string : id del tipo producto
        * @param {usuarioId} string :centro de u en elcual se encuentra el usuario
        * @param {vendedorSelecionado} any{} : obj del vendedor
        * @return {response {error: bool, payload: any[]}}
    */
     async insercionDetalleCotizacion(cotizacion: any){
        console.log('cotizacion.cliente *********************+', cotizacion.cliente);
        let sql = `INSERT INTO ventas_ordenes_pedidos_d_tmp (pedido_cliente_id_tmp,
                    codigo_producto,
                    porc_iva,
                    numero_unidades,
                    valor_unitario,
                    usuario_id,
                    fecha_registro,
                    empresa_origen_producto,
                    centro_utilidad_origen_producto,
                    bodega_origen_producto,
                    costo_unitario)
                    VALUES ( :1, :2, :3, :4, :5, :6, NOW(), :7, :8, :9, :10 ) ; `;

        let query = knex.raw(sql, {1: cotizacion.numeroCotizacion,
            2: cotizacion.codigoProducto,
            3: cotizacion.iva,
            4: cotizacion.cantidadSolicitada,
            5: cotizacion.precioVentaIva,
            6: cotizacion.usuarioId,
            7: cotizacion.empresa,
            8: cotizacion.centro,
            9: cotizacion.bodega,
            10: cotizacion.costoUnitario || 0})


        //console.log('Glb', this.Glb.sql(query));
        return await this.Glb.rawSelectResponse(query , true);
    }

    /**
        * +Descripcion: consulta encargada de obterner el detalle de una cotizacion segun el criterio de busqueda
        * @param {numeroCotizacion} stringnumber : numero de cotizacion a verificar
        * @param {bodegaId} stringn : id de la bodega
        * @param {terminoBusquda} string : indica el tipo de busqueda a realizar
        * @param {bodegaOrigenId} string :
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarDetalleCotizacion(numeroCotizacion: string|number, bodegaId: string, terminoBusquda = '', bodegaOrigenId = ''){

        console.log("PASO 1. ACÁ CONSULTA DETALLE DE LA COTIZACION ORIGEN, PARA CREAR DETALLE DE DESTINO")
        let objParametrosBusqueda = "";
        let parametros;
        let andSql = "";
        let campos = "";
        let sw_modulo = '1';

        console.log('\n\nTermino_busqueda: ', terminoBusquda);
        console.log('\nCotizacion: ', bodegaId);

        bodegaOrigenId = bodegaOrigenId || '';

        //Este es el caso  genral
        if (this.Glb.isEmpty(terminoBusquda)) {
            objParametrosBusqueda = '';
            parametros = {1: numeroCotizacion, 2: '%' + objParametrosBusqueda + '%'};
            andSql = "";
            campos = "a.codigo_producto,a.numero_unidades as cantidad_solicitada,";
        }
        if(terminoBusquda === '1') {
            objParametrosBusqueda = '';
            parametros = {1: numeroCotizacion,
                2: '%' + objParametrosBusqueda + '%',
                3: bodegaOrigenId
            };
            andSql = "  a.bodega_origen_producto != :3 AND pedido_farmacia != '1' AND "; //a.empresa_origen_producto = :3 AND a.centro_utilidad_origen_producto = :4 AND
            campos = "a.codigo_producto as codigo,a.numero_unidades as cantidad,";
        }
        if(terminoBusquda === '2') {
            objParametrosBusqueda = '';
            parametros = {1: numeroCotizacion,
                2: '%' + objParametrosBusqueda + '%',
                3: bodegaOrigenId
            };
            andSql = " pedido_farmacia != '1' AND "; //  a.bodega_origen_producto = :3 AND --   a.empresa_origen_producto = :3 AND a.centro_utilidad_origen_producto = :4 AND
            campos = "a.codigo_producto,a.numero_unidades as cantidad_solicitada,";
        }
        if(terminoBusquda === '3') {

            objParametrosBusqueda = '';
            parametros = {1: numeroCotizacion,
                2: '%' + objParametrosBusqueda + '%',
                3: bodegaOrigenId
            };
            andSql = "  a.bodega_origen_producto = :3 AND pedido_farmacia = '0' AND "; //a.empresa_origen_producto = :3 AND a.centro_utilidad_origen_producto = :4 AND
            campos = "a.codigo_producto as codigo,a.numero_unidades as cantidad,";
        }
        const sql = `
            SELECT
                a.pedido_cliente_id_tmp as numero_cotizacion,
                a.codigo_producto,
                a.numero_unidades as cantidad_solicitada,
                a.numero_unidades as cantidad,
                fc_descripcion_producto(a.codigo_producto) as descripcion_producto,
                a.porc_iva as iva,
                a.porc_iva::integer as porcentaje_iva,
                coalesce(exis_bod.existencia, 0)::numeric as existencia,
                a.valor_unitario,
                (a.valor_unitario + (a.valor_unitario * (a.porc_iva/100))) as precio_venta_iva,
                (a.valor_unitario)::double precision as valor_venta,
                (a.numero_unidades * a.valor_unitario) as subtotal,
                (a.numero_unidades * (a.valor_unitario * (a.porc_iva/100))) as valor_iva,
                ((a.valor_unitario+(a.valor_unitario*(a.porc_iva/100))) * a.numero_unidades) as total,
                c.costo_ultima_compra,
                z.codigo_cum,
                (a.numero_unidades * (c.costo_ultima_compra * (a.porc_iva/100))) as iva_costo,
                (c.costo_ultima_compra* a.numero_unidades) as total_costo,
                a.empresa_origen_producto,
                a.centro_utilidad_origen_producto,
                a.bodega_origen_producto,
                (SELECT descripcion FROM bodegas WHERE empresa_id = a.empresa_origen_producto AND centro_utilidad = a.centro_utilidad_origen_producto AND bodega = a.bodega_origen_producto) as nombre_bodega,
                b.estado_multiple_pedido,
                (SELECT alias FROM bodegas WHERE empresa_id = a.empresa_origen_producto AND centro_utilidad = a.centro_utilidad_origen_producto AND bodega = a.bodega_origen_producto) as alias_bodega,
                (SELECT vcc.contrato_cliente_id FROM vnts_contratos_clientes as vcc WHERE vcc.tipo_id_tercero = b.tipo_id_tercero AND vcc.tercero_id = b.tercero_id AND vcc.estado = '1' LIMIT 1) as contrato_cliente_id,
                (SELECT tercero_id from bodegas_pedidos where empresa_id = a.empresa_origen_producto and centro_utilidad = a.centro_utilidad_origen_producto and bodega = a.bodega_origen_producto and sw_modulo = '${sw_modulo}') as tercero_pedido_id


            FROM ventas_ordenes_pedidos_tmp as b




            INNER JOIN ventas_ordenes_pedidos_d_tmp AS a ON b.pedido_cliente_id_tmp = a.pedido_cliente_id_tmp
            INNER JOIN inventarios_productos z on a.codigo_producto = z.codigo_producto
            INNER JOIN inventarios AS c ON a.codigo_producto = c.codigo_producto and b.empresa_id = c.empresa_id
            INNER JOIN existencias_bodegas as exis_bod ON
                exis_bod.empresa_id = a.empresa_origen_producto AND
                exis_bod.centro_utilidad = a.centro_utilidad_origen_producto AND
                exis_bod.bodega = a.bodega_origen_producto AND
                exis_bod.codigo_producto = a.codigo_producto
            LEFT JOIN
                (
                    SELECT
                        aa.empresa_id,
                        aa.codigo_producto,
                        sum(aa.cantidad_total_pendiente) AS cantidad_total_pendiente
                    FROM
                    (
                        SELECT
                            a.empresa_destino AS empresa_id,
                            b.codigo_producto,
                            SUM(b.cantidad_pendiente) AS cantidad_total_pendiente
                        FROM
                            solicitud_productos_a_bodega_principal AS a
                        INNER JOIN
                            solicitud_productos_a_bodega_principal_detalle AS b
                                ON a.solicitud_prod_a_bod_ppal_id = b.solicitud_prod_a_bod_ppal_id
                        WHERE
                            b.cantidad_pendiente > 0
                            AND a.bodega_destino = '${bodegaId}'
                        GROUP BY
                            a.empresa_destino,
                            b.codigo_producto

                        UNION ALL

                        SELECT a.empresa_id,
                            b.codigo_producto,
                            SUM((b.numero_unidades - b.cantidad_despachada)) AS cantidad_total_pendiente
                        FROM
                            ventas_ordenes_pedidos AS a
                        INNER JOIN
                            ventas_ordenes_pedidos_d AS b
                                ON a.pedido_cliente_id = b.pedido_cliente_id
                        WHERE
                            (b.numero_unidades - b.cantidad_despachada) > 0
                            AND a.estado = '1'
                            AND a.bodega_destino = '${bodegaId}'
                        GROUP BY
                            a.empresa_id,
                            b.codigo_producto
                    ) AS aa
                    GROUP BY
                        aa.empresa_id,
                        aa.codigo_producto
                ) AS h
                    ON (exis_bod.empresa_id = h.empresa_id)
                    AND c.codigo_producto = h.codigo_producto
                LEFT JOIN
                (
                    SELECT
                        aa.empresa_id,
                        aa.codigo_producto,
                        SUM(aa.total_reservado) AS total_solicitado
                    FROM
                    (
                        SELECT
                            b.codigo_producto,
                            a.empresa_destino AS empresa_id,
                            SUM(cantidad_solic)::integer AS total_reservado
                        FROM
                            solicitud_bodega_principal_aux AS a
                        INNER JOIN
                            solicitud_pro_a_bod_prpal_tmp AS b
                                ON a.farmacia_id = b.farmacia_id
                                AND a.centro_utilidad = b.centro_utilidad
                                AND a.bodega = b.bodega
                                AND a.usuario_id = b.usuario_id
                        WHERE
                            b.bodega = '${bodegaId}'
                        GROUP BY
                            b.codigo_producto,
                            a.empresa_destino

                        UNION ALL

                        SELECT
                            b.codigo_producto,
                            a.empresa_id,
                            sum(b.numero_unidades)::integer AS total_reservado
                        FROM
                            ventas_ordenes_pedidos_tmp AS a
                        LEFT JOIN
                            ventas_ordenes_pedidos_d_tmp AS b
                                ON b.pedido_cliente_id_tmp = a.pedido_cliente_id_tmp
                        WHERE
                            a.estado NOT IN ('0','2','5')
                            AND a.bodega_destino = '${bodegaId}'
                        GROUP BY
                            b.codigo_producto,
                            a.empresa_id
                    ) AS aa
                    GROUP BY
                        aa.empresa_id,
                        aa.codigo_producto
                ) AS i
                    ON (exis_bod.empresa_id = i.empresa_id)
                    AND i.codigo_producto = c.codigo_producto
            WHERE
                a.pedido_cliente_id_tmp = :1 and
                (a.codigo_producto ilike :2 or fc_descripcion_producto(a.codigo_producto) ilike :2)
        `;

        let query = knex.raw(sql, parametros);
        //console.log('consultarDetalleCotizacion', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }



     /**
        * +Descripcion: consulta para modificar el detalle de la cotizacion
        * @param {cotizacion} any{} : obj de la cotizacion
        * @param {numeroCotizacion} string : num de la cotizacion a modificar
        * @param {empresa} string : empresa del producto a modificar
        * @param {centro} string : centro de utilidad del producto a modificar
        * @param {bodega} any{} : bodega del producto a modificar
        * @param {iva} string : porcentaje de iva del prodyucto
        * @param {cantidadSolicitada} any{} : cantidad solicitada del producto (puede ser la amodificada)
        * @param {precioProducto} string : precio con iva del producto (puede ser el amodificado)
        * @param {precioVenta} string : precio calculado por el sistema
        * @param {usuarioId} string : id del usuario que modifica
        * @return {response {error: bool, payload: any[]}}
    */
    async modificarDetalleCotizacion(cotizacion: any){
        console.log('cotizacion.cliente *********************+', cotizacion);
        let query = knex('ventas_ordenes_pedidos_d_tmp')
            .where('pedido_cliente_id_tmp', cotizacion.numeroCotizacion)
            .andWhere('codigo_producto', cotizacion.codigoProducto)
            .andWhere('empresa_origen_producto', cotizacion.empresa)
            .andWhere('centro_utilidad_origen_producto', cotizacion.centro)
            .andWhere('bodega_origen_producto', cotizacion.bodega)
            .update({
                numero_unidades: cotizacion.cantidadSolicitada,
                valor_unitario: (Number(cotizacion.precioProducto > 0)) ? Number(cotizacion.precioProducto) : cotizacion.precioVenta,
                usuario_id: cotizacion.usuarioId,
                fecha_registro: 'NOW()'
            });
        return await this.Glb.rawSelectResponse(query , true);
    }


    /**
        * +Descripcion: se encarga de consultar el estado de una cotizacion
        * @param {numero} any{} : numero de pedido o de cotizacion
        * @param {tipo} string : determina si es una cotizacion un producto
        * @param {pendiente} string :  cotizacion o pedido, pendiente =0, terminado =1
        * @return {response {error: bool, payload: any[]}}
    */
     async logConsultarExistenciaNumero(numero:any, tipo:any, pendiente:any){
        let obj: any = { numero: numero, tipo: tipo,}
        if(pendiente === 0)
            obj.pendiente = pendiente;
        let query = knex('ventas_trazabilidad').where(obj).select('pendiente')
        console.log('logConsultarExistenciaNumero', this.Glb.sql(query));
        return await this.Glb.rawSelectResponse(query);
    }

    /**
        * +Descripcion: se encarga de consultar el estado de una cotizacion
        * @param {data} any{} : numero de pedido o de cotizacion
    */
     async logActualizarSolicitudProducto(data:any){
        let query = knex('ventas_trazabilidad')
        .where('numero', data.detalle.numero)
        .andWhere('pendiente',data.detalle.pendiente)
        .andWhere('tipo',data.detalle.tipo)
        .update({
                tipo: data.detalle.tipo,
                pendiente:data.detalle.pendiente,
                numero:data.detalle.numero,
                solicitud:data.detalle.solicitud,
                fecha_solicitud: data.detalle.fecha_solicitud,
                usuario_id:data.detalle.usuario_id
        })
        return await this.Glb.builderSelectResponse(query);
    }



    /**
        * +Descripcion: consulta para eliminar un producto de la cotizacion
        * @param {cotizacion} any{} : obj de la cotizacion
        * @param {numeroCotizacion} string : num de la cotizacion a modificar
        * @param {empresa} string : empresa del producto a modificar
        * @param {centro} string : centro de utilidad del producto a modificar
        * @param {bodega} any{} : bodega del producto a modificar
        * @param {iva} string : porcentaje de iva del prodyucto
        * @param {cantidadSolicitada} any{} : cantidad solicitada del producto (puede ser la amodificada)
        * @param {precioProducto} string : precio con iva del producto (puede ser el amodificado)
        * @param {precioVenta} string : precio calculado por el sistema
        * @param {usuarioId} string : id del usuario que modifica
        * @return {response {error: bool, payload: any[]}}
    */
     async eliminarProductoCotizacion(cotizacion: any){
        let query = knex('ventas_ordenes_pedidos_d_tmp')
            .where('pedido_cliente_id_tmp', cotizacion.numeroCotizacion)
            .andWhere('codigo_producto', cotizacion.codigoProducto)
            .andWhere('empresa_origen_producto', cotizacion.empresa)
            .andWhere('centro_utilidad_origen_producto', cotizacion.centro)
            .andWhere('bodega_origen_producto', cotizacion.bodega)
            .del();
        return await this.Glb.rawSelectResponse(query , true);
    }


    /**
        * +Descripcion: Verifica que la cotizacion no tenga pedido
        * @param {data} any{} : numero de pedido o de cotizacion
    */
     async verificacionExistenciaPedido(numeroCotizacion:any){
        let columns = ['a.pedido_cliente_id'];
        let query = knex("ventas_ordenes_pedidos as a").
                select(columns).
                where("a.pedido_cliente_id_tmp", numeroCotizacion).
                orWhere(knex.raw(`a.observacion_cartera ilike '%Aprobado automatico de ${numeroCotizacion}%'`));
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    /**
        * +Descripcion: Verifica que la cotizacion no tenga pedido
        * @param {data} any{} : numero de pedido o de cotizacion
    */
     async modificarEstadoCotizacion(numeroCotizacion:string|number, estado: string){
        let query =knex('ventas_ordenes_pedidos_tmp')
            .where('pedido_cliente_id_tmp', numeroCotizacion)
            .update({
                estado: estado
            })
        return await this.Glb.builderSelectResponse(query);
    }


    /**
        * +Descripcion: Verifica  si un pedido cliente tiene despachos
        * @param {numeroPedido} any{} : numero de pedido a verificar
    */
     async consultarDespachosPedido(numeroPedido:string|number){
        let query = knex.select('dc.pedido_cliente_id', 'ibm.prefijo', 'ibm.numero')
        .from('inv_bodegas_movimiento_despachos_clientes as dc')
        .innerJoin("inv_bodegas_movimiento as ibm", function () {
            this.on("ibm.prefijo", "dc.prefijo").
                on("ibm.numero", "dc.numero").
                on("ibm.empresa_id", "dc.empresa_id")
        }).where('dc.pedido_cliente_id', numeroPedido)
        .andWhere('ibm.sw_estado', '1');
        return await this.Glb.builderSelectResponse(query);
    }


    /**
        * Descripcion: Actualiza todo el detalle de un pedido a una cantidad especifica
        * @param {numeroPedido} any{} : numero de pedido a actulizar
        * @param {numeroUnidades} any{} : numero de unidades con la cual se actualizara el detalle del pedido
    */
     async actualizarNumeroUnidades(numeroPedido:string|number, numeroUnidades:number , transaccion: any){
        let query = knex("ventas_ordenes_pedidos_d")
            .where({pedido_cliente_id: numeroPedido})
            .update({numero_unidades: numeroUnidades});
        if (transaccion) query.transacting(transaccion);
        return await this.Glb.builderSelectResponse(query, false, transaccion);
    }


    /**
        * +Descripcion: Verifica  si un pedido cliente tiene despachos
        * @param {numeroPedido} any{} : numero de pedido a verificar
    */
     async actualizarEstado(numeroPedido:string|number, estado:string , transaccion: any){
        let query = knex('ventas_ordenes_pedidos')
            .where('pedido_cliente_id', numeroPedido)
            .update({
                estado: estado
            });
        if (transaccion) query.transacting(transaccion);
        return await this.Glb.builderSelectResponse(query, false, transaccion);
    }

    /**
        * +Descripcion: consulta encargado de insertar los registros a una tabla log de seguimiento
        * @param {data} any{} : numero de pedido o de cotizacion
    */
     async logTrazabilidadVentas(data, transaccion = null){
        let query = knex("ventas_trazabilidad").
        insert({
                tipo: data.detalle.tipo,
                pendiente:data.detalle.pendiente,
                numero:data.detalle.numero,
                solicitud:data.detalle.solicitud,
                fecha_solicitud: data.detalle.fecha_solicitud,
                aprobacion: data.detalle.aprobacion,
                fecha_aprobacion:data.detalle.fecha_aprobacion,
                usuario_id:data.detalle.usuario_id
        });
        if(transaccion) query.transacting(transaccion);
        return await this.Glb.builderSelectResponse(query, true, transaccion);
    }

    /**
        * +Descripcion: consulta encargada de obterner la cabecera de una cotizacion segun el criterio de busqueda
        * @param {numeroCotizacion} stringnumber : numero de cotizacion a verificar
        * @param {empresaId} stringn : id de la empresa
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarCabeceraCotizacion(numeroCotizacion: string|number, empresaId = ''){

        let sql = ` select
                    a.empresa_id,
                    a.centro_destino as centro_utilidad_id,
                    a.bodega_destino as bodega_id,
                    a.pedido_cliente_id_tmp as numero_cotizacion,
                    coalesce(h.contrato_cliente_id, (SELECT contrato_cliente_id FROM vnts_contratos_clientes WHERE estado = '1' and contrato_generico = '1')) as contrato_cliente_id,
                    a.tipo_id_tercero,
                    a.tercero_id,
                    b.nombre_tercero,
                    b.tipo_id_tercero || ' ' || b.tercero_id || ' - ' || b.nombre_tercero as descripcion,
                    b.direccion,
                    b.telefono,
                    b.email,
                    a.tipo_id_sede,
                    a.sede_id,
                    s.nombre_tercero as nombre_sede,
                    s.direccion as direccion_sede,
                    s.telefono as telefono_sede,
                    s.email as email_sede,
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
                    coalesce(g.descripcion,'') as descripcion_tipo_producto,
                    a.estado,
                    case when a.estado = '0' then 'Inactivo'
                        when a.estado = '1' then 'Activo'
                        when a.estado = '2' then 'Anulado'
                        when a.estado = '3' then 'Aprobado cartera'
                        when a.estado = '5' then 'Tiene un pedido'
                        when a.estado = '6' then 'Se solicita autorizacion'
                        when a.estado = '4' then 'Desaprobado por cartera' end as descripcion_estado,
                    a.fecha_registro as fecha_registro,
                    j.razon_social,
                    k.nombre as usuario_cotizacion,
                    a.estado_multiple_pedido,
                    z.sw_tipo_producto,
                    z.sw_unidad_medida,
                    h.condiciones_cliente,
                    h.dias_plazo
                    from ventas_ordenes_pedidos_tmp a
                    inner join terceros b on a.tipo_id_tercero = b.tipo_id_tercero and a.tercero_id = b.tercero_id
                    JOIN terceros_clientes z ON a.tipo_id_tercero = z.tipo_id_tercero AND a.tercero_id = z.tercero_id AND z.empresa_id = a.empresa_id
                    left join terceros s on a.tipo_id_sede = s.tipo_id_tercero and a.sede_id = s.tercero_id
                    inner join tipo_mpios c on b.tipo_pais_id = c.tipo_pais_id and b.tipo_dpto_id = c.tipo_dpto_id and b.tipo_mpio_id = c.tipo_mpio_id
                    inner join tipo_dptos d on c.tipo_pais_id = d.tipo_pais_id and c.tipo_dpto_id = d.tipo_dpto_id
                    inner join tipo_pais e on d.tipo_pais_id = e.tipo_pais_id
                    inner join vnts_vendedores f on a.tipo_id_vendedor = f.tipo_id_vendedor and a.vendedor_id = f.vendedor_id
                    left join inv_tipo_producto g on a.tipo_producto = g.tipo_producto_id
                    left join vnts_contratos_clientes h ON b.tipo_id_tercero = h.tipo_id_tercero AND b.tercero_id = h.tercero_id and a.empresa_id = h.empresa_id and h.estado = '1'
                    INNER JOIN empresas j ON j.empresa_id = a.empresa_id
                    INNER JOIN system_usuarios k ON k.usuario_id = a.usuario_id
                    where a.pedido_cliente_id_tmp = :1 ${empresaId ? 'and a.empresa_id = :2' : ''}`;


        let params = {1: numeroCotizacion};
        if(empresaId)
            params['2'] = empresaId;
        let query = knex.raw(sql, params);
        console.log('consultarCabeceraCotizacion', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'No se encontro la cotización.', true);
    }


    /**
        * +Descripcion: consulta encargada de obterner la cabecera de un pedido segun el criterio de busqueda
        * @param {numeroCotizacion} stringnumber : numero de pedido a verificar
        * @param {empresaId} stringn : id de la empresa
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarCabeceraPedido(numeroPedido: string|number, empresaId = '', transaccion = null){

        var columnas = [
            "a.pedido_cliente_id as numero_pedido",
            "b.tipo_id_tercero as tipo_id_cliente",
            "b.tercero_id as identificacion_cliente",
            "b.nombre_tercero as nombre_cliente",
            "b.direccion as direccion_cliente",
            "b.telefono as telefono_cliente",
            "s.tipo_id_tercero as tipo_id_sede",
            "s.tercero_id as sede_id",
            "s.nombre_tercero as nombre_sede",
            "s.direccion as direccion_sede",
            "s.telefono as telefono_sede",
            knex.raw("coalesce(f.contrato_cliente_id, (SELECT contrato_cliente_id FROM vnts_contratos_clientes WHERE estado = '1' and contrato_generico = '1')) as contrato_cliente_id"),
            "c.tipo_id_vendedor",
            "c.vendedor_id as idetificacion_vendedor",
            "c.nombre as nombre_vendedor",
            "a.estado",
            "a.centro_destino",
            "a.bodega_destino",
            "a.empresa_id",
            "a.usuario_id",
            knex.raw("case when a.estado = '0' then 'Inactivo '\
                 when a.estado = '1' then 'Activo'\
                 when a.estado = '2' then 'Anulado'\
                 when a.estado = '3' then 'Entregado' end as descripcion_estado"),
            "a.estado_pedido as estado_actual_pedido",
            knex.raw("case when a.estado_pedido = '0' then 'No Asignado'\
                 when a.estado_pedido = '1' then 'Asignado'\
                 when a.estado_pedido = '2' then 'Auditado'\
                 when a.estado_pedido = '3' then 'En Zona Despacho'\
                 when a.estado_pedido = '4' then 'Despachado'\
                 when a.estado_pedido = '5' then 'Despachado con Pendientes'\
                 when a.estado_pedido = '6' then 'Separacion Finalizada'\
                 when a.estado_pedido = '7' then 'En Auditoria'\
                 when a.estado_pedido = '8' then 'Auditado con pdtes'\
                 when a.estado_pedido = '9' then 'En zona con pdtes'\
                 when a.estado_pedido = '10' then 'Por Autorizar' end as descripcion_estado_actual_pedido"),
            "d.estado as estado_separacion",
            "a.observacion",
            "a.observacion_cartera",
            "a.sw_aprobado_cartera",
            knex.raw("coalesce(a.tipo_producto,'') as tipo_producto"),
            knex.raw("coalesce(e.descripcion,'') as descripcion_tipo_producto"),

            knex.raw("a.fecha_registro::text as fecha_registro"),
            knex.raw("a.pedido_cliente_id_tmp as numero_cotizacion"),

            "g.nombre",
            "h.razon_social",
            "z.sw_tipo_producto",
            "z.sw_unidad_medida",
            "a.urgencia_id",
            "mp.municipio"
        ];

        let query = knex.column(columnas).from("ventas_ordenes_pedidos as a").innerJoin("terceros as b", function () {
            this.on("a.tipo_id_tercero", "b.tipo_id_tercero").
                    on("a.tercero_id", "b.tercero_id");
        }).leftJoin("terceros as s", function () {
            this.on("a.tipo_id_sede", "s.tipo_id_tercero").
                    on("a.sede_id", "s.tercero_id");
        }).leftJoin("tipo_mpios as mp", function () {
            this.on("mp.tipo_mpio_id", "s.tipo_mpio_id").
                    on("mp.tipo_dpto_id", "s.tipo_dpto_id").
                    on("mp.tipo_pais_id", "s.tipo_pais_id");
        }).leftJoin("terceros_clientes as z", function () {
            this.on("b.tipo_id_tercero", "z.tipo_id_tercero").
                 on("b.tercero_id", "z.tercero_id").
                 on("a.empresa_id", "z.empresa_id");
        }).innerJoin("vnts_vendedores as c", function () {
            this.on("a.tipo_id_vendedor", "c.tipo_id_vendedor").
                    on("a.vendedor_id", "c.vendedor_id");
        }).leftJoin("inv_bodegas_movimiento_tmp_despachos_clientes as d", "a.pedido_cliente_id", "d.pedido_cliente_id").
                leftJoin("inv_tipo_producto as e", "a.tipo_producto", "e.tipo_producto_id").
                leftJoin("vnts_contratos_clientes as f", function () {
                    this.on("b.tipo_id_tercero", "f.tipo_id_tercero").
                            on("b.tercero_id", "f.tercero_id").
                            on("a.empresa_id", "f.empresa_id").
                            on(knex.raw("f.estado = '1'"));
                }).innerJoin("system_usuarios as g", "g.usuario_id", "a.usuario_id")
                .innerJoin("empresas as h", "h.empresa_id", "a.empresa_id")
                .where("a.pedido_cliente_id", numeroPedido).orderByRaw("1 desc");

        if(empresaId)
            query.where("a.empresa_id", empresaId);

        //console.log('consultarCabeceraCotizacion', this.Glb.sql(query));
        if (transaccion) query.transacting(transaccion);
        let result =  await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'No se encontro el pedido cliente', true, 'Error 2x', transaccion);
    }

    async consultarDetallePedidoClientes(numeroPedido: any, empresaId = '', filtro = null, transaccion = null){
        let sqlAux = '';
        let data = {};
        if(empresaId){
            sqlAux = `and h.empresa_id = :2 `;
            data = {...data, 2: empresaId};
        }
        if (filtro?.codigoBarras)
            sqlAux += ` and c.codigo_barras = '${filtro.terminoBusqueda}'`;
        else if (filtro?.descripcionProducto)
            sqlAux += ` and  fc_descripcion_producto(a.codigo_producto) ilike '%${filtro.terminoBusqueda}%'`;
        else if (filtro?.codigoProducto)
            sqlAux += ` and  a.codigo_producto = '${filtro.terminoBusqueda}'`;

        console.log("ENTRA EN PedidosClienteModel.prototype.consultar_detalle_pedido ******************************** CAMBIAR ACÁ???--", numeroPedido)
        let validacion = Array.isArray(numeroPedido) ? `in (` + numeroPedido.join(`,`) + `)` : `= ` + numeroPedido;
        var sql = ` select c.estado,
            a.pedido_cliente_id as numero_pedido,
            a.codigo_producto,
            fc_descripcion_producto(a.codigo_producto) as descripcion_producto,
            COALESCE((trunc((a.numero_unidades::numeric / c.unidad_medida::numeric),1)::double precision::text), 'Sin unidad de medida') as cantidad_cajas_necesarias,
            a.numero_unidades::integer as cantidad_solicitada,
            a.numero_unidades::integer as cantidad,
            a.cantidad_despachada::integer as cantidad_despachada_real,
            (a.numero_unidades - a.cantidad_despachada)::integer as cantidad_pendiente_real,
            COALESCE(b.cantidad_temporalmente_separada,0)::integer as cantidad_temporalmente_separada,
            ABS( a.cantidad_despachada +  COALESCE(b.cantidad_temporalmente_separada,0) )::integer as cantidad_despachada,
            (a.numero_unidades - ABS( a.cantidad_despachada +  COALESCE(b.cantidad_temporalmente_separada,0) ) )::integer as cantidad_pendiente,
            /*a.cantidad_facturada::integer,*/
            a.valor_unitario,
            (a.valor_unitario)::double precision as valor_venta,
            to_char(a.valor_unitario,'LFM9,999,999.00') as valor_unitario_format,
            a.porc_iva as porcentaje_iva,
            a.porc_iva as iva,
            (a.valor_unitario+(a.valor_unitario*(a.porc_iva/100)))as valor_unitario_con_iva,
            to_char((a.numero_unidades*a.valor_unitario),'LFM9,999,999.00') as valor_total_sin_iva_format,
            (a.numero_unidades*a.valor_unitario) as valor_total_sin_iva,
            to_char((round((a.numero_unidades*(a.valor_unitario+(a.valor_unitario*(a.porc_iva/100)))), 2)),'LFM9,999,999.00')as valor_total_con_iva,
            (a.numero_unidades*(a.valor_unitario*(a.porc_iva/100))) as valor_iva,
            COALESCE(b.justificacion, '') as justificacion,
            COALESCE(b.justificacion_auditor, '') as justificacion_auditor,
            j.alias as alias_bodega,
            b.tipo_estado_auditoria,
            b.cantidad_ingresada,
            COALESCE(b.auditado, '0') as auditado,
            c.codigo_barras,
        (a.numero_unidades * a.valor_unitario)  as subtotal,
        ((a.valor_unitario+(a.valor_unitario*(a.porc_iva/100))) * a.numero_unidades) as total,
            g.existencia as existencia_bodega,
            c.estado as bloqueado,
            c.codigo_cum,
            (
                select case when j.estado = '1' then 'Aprobado' when j.estado = '2' then 'Denegado' end as descripcion_autorizacion from autorizaciones_productos_pedidos  as j
                where  tipo_pedido = '0' and j.codigo_producto = a.codigo_producto and j.pedido_id = a.pedido_cliente_id
                order by fecha_verificacion desc limit 1
            ) as descripcion_autorizacion,
            b.observacion_justificacion_separador,
            b.observacion_justificacion_auditor,
            string_agg(COALESCE(i.torre, ''), ', ') AS torre,
            c.sw_requiereautorizacion_despachospedidos,
            h.bodega_destino,
            h.empresa_id as empresa_origen_producto,
            h.centro_destino as centro_utilidad_origen_producto,
            j.descripcion as descripcion_bodega,
            e.descripcion as descripcion_calse
            from ventas_ordenes_pedidos_d a
            inner join inventarios_productos c on a.codigo_producto = c.codigo_producto
            inner join inv_subclases_inventarios d on c.grupo_id = d.grupo_id and c.clase_id = d.clase_id and c.subclase_id = d.subclase_id
            inner join inv_clases_inventarios e on d.grupo_id = e.grupo_id and d.clase_id = e.clase_id
            left join (
                select a.numero_pedido, a.codigo_producto, a.justificacion, a.justificacion_auditor, sum(a.cantidad_temporalmente_separada) as cantidad_temporalmente_separada,
                sum(a.cantidad_temporalmente_separada) as cantidad_ingresada, a.tipo_estado_auditoria, min(a.auditado) as auditado, a.empresa_id, a.centro_utilidad, a.bodega, a.observacion_justificacion_separador, a.observacion_justificacion_auditor
                from (
                    select
                    a.pedido_cliente_id as numero_pedido,
                    b.codigo_producto,
                    c.observacion as justificacion,
                    c.justificacion_auditor,
                    SUM(b.cantidad) as cantidad_temporalmente_separada,
                    '2' as tipo_estado_auditoria,
                    min(b.auditado) as auditado,
                    b.empresa_id,
                    b.centro_utilidad,
                    b.bodega,
                    c.observacion_justificacion_separador,
                    c.observacion_justificacion_auditor
                  from
                    inv_bodegas_movimiento_tmp_despachos_clientes a
                    inner join inv_bodegas_movimiento_tmp_d b on a.usuario_id = b.usuario_id
                    and a.doc_tmp_id = b.doc_tmp_id
                    left join inv_bodegas_movimiento_tmp_justificaciones_pendientes c on b.doc_tmp_id = c.doc_tmp_id
                    and b.usuario_id = c.usuario_id
                    and b.codigo_producto = c.codigo_producto
                    where a.pedido_cliente_id ${validacion}
                  group by 1,2,3,4,6,8,9,10,11,12
                  union
                  select
                    a.pedido_cliente_id as numero_pedido,
                    b.codigo_producto,
                    b.observacion as justificacion,
                    b.justificacion_auditor,
                    0 as cantidad_temporalmente_separada,
                    '3' as tipo_estado_auditoria,
                    '1' as auditado,
                    '' as empresa_id,
                    '' as centro_utilidad,
                    '' as bodega,
                    b.observacion_justificacion_separador,
                    b.observacion_justificacion_auditor
                  from
                    inv_bodegas_movimiento_tmp_despachos_clientes a
                    left join inv_bodegas_movimiento_tmp_justificaciones_pendientes b on a.doc_tmp_id = b.doc_tmp_id
                    and a.usuario_id = b.usuario_id
                    and b.codigo_producto not in (
                      select
                        aa.codigo_producto
                      from
                        inv_bodegas_movimiento_tmp_d aa
                      where
                        aa.doc_tmp_id = b.doc_tmp_id
                        and aa.usuario_id = b.usuario_id
                    )
                    where a.pedido_cliente_id ${validacion} and b.codigo_producto is not null
                ) a group by 1,2,3,4, 7, 9, 10, 11,12,13
            ) as b on a.pedido_cliente_id = b.numero_pedido and a.codigo_producto = b.codigo_producto
            INNER join ventas_ordenes_pedidos h on h.pedido_cliente_id = a.pedido_cliente_id
            left join existencias_bodegas g on g.empresa_id = h.empresa_id and g.centro_utilidad = h.centro_destino and g.codigo_producto = a.codigo_producto and g.bodega = h.bodega_destino
            LEFT JOIN param_torreproducto i ON i.codigo_producto = a.codigo_producto AND i.empresa_id = h.empresa_id
            left join bodegas as j on  j.bodega = h.bodega_destino and j.empresa_id = h.empresa_id  and j.centro_utilidad = h.centro_destino
            where a.pedido_cliente_id ${validacion}  ${sqlAux}
            group by 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 39, 40, 41, 42, 43, 44
            order by e.descripcion ; `;

        var query = knex.raw(sql, data);
        // console.log('consultarDetallePedidoClientes --------------------------------------- ', this.Glb.sql(query));
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, null, null, null, transaccion);
    }



    /**
        * +Descripcion: consulta encargado de insertar los registros a una tabla log de seguimiento
        * @param {data} any{} : numero de pedido o de cotizacion
    */
     async tipoPedido(data){
        let columns = ['sw_tipo_pedido'];
        if(data?.camposAdicionales){
            columns = ['sw_tipo_pedido', 'id_orden_pedido_destino']
        }
        let query = knex
        .select().column(columns)
        .from('ventas_ordenes_pedido_multiple_clientes')
        .where(function () {
            if (data.numeroPedido) {
                console.log('obj.numero_pedido: ', data.numeroPedido);
                this.where('id_orden_pedido_origen', data.numeroPedido)
                    .orWhere('id_orden_pedido_destino', data.numeroPedido)
            } else if (data.numeroCotizacion) {
                console.log('obj.cotizacion: ', data.numeroCotizacion);
                this.where('id_orden_cotizacion_origen', data.numeroCotizacion)
                    .orWhere('id_orden_cotizacion_destino', data.numeroCotizacion)
            }
        }).andWhere('sw_tipo_pedido', !this.Glb.isEmpty(data.tipoPedido, false) ? data.tipoPedido : '1')
        .orderBy('ventas_ordenes_pedido_multiple_clientes_id', 'desc')
        .limit(1);
        console.log('query', this.Glb.sql(query));
        let result =  await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, null, columns.length == 1 ? 'sw_tipo_pedido' : null);
    }


    /**
        * +Descripcion: consulta encargado de insertar los registros a una tabla log de seguimiento
        * @param {data} any{} : numero de pedido o de cotizacion
    */
     async consultarPedidoMultipleCliente(data, transaccion=null){
         let _this = this;
        console.log('En consultarPedidoMultipleCliente', 'data', data);
        // let numeroConsecutivo =  (Stns.prod) ? 45000 : 45000;
        // console.log("el consecutivo es: ",numeroConsecutivo);

        let query = knex('ventas_ordenes_pedido_multiple_clientes')
            .where(function () {
                if (!_this.Glb.isEmpty(data.numeroPedido)) {
                    this.andWhere("id_orden_pedido_origen", data.numeroPedido);
                    this.orWhere(knex.raw(("id_orden_pedido_destino = '" + data.numeroPedido + "' AND  (sw_origen_destino = 0 or sw_origen_destino = 1)")));
                }

                if (!_this.Glb.isEmpty(data.numeroCotizacion)) {
                    this.andWhere("id_orden_cotizacion_origen", data.numeroCotizacion);
                }

                this.andWhere('sw_tipo_pedido', data.swTipoPedido)
                    // andWhere('ventas_ordenes_pedido_multiple_clientes_id','>', numeroConsecutivo).
                    // andWhere(
                    //     knex.raw(
                    //         "CASE\
                    //         WHEN fecha_registro IS NULL OR extract(epoch from fecha_registro) < 1605640247.86679\
                    //             THEN ventas_ordenes_pedido_multiple_clientes_id\
                    //         ELSE extract(epoch from fecha_registro)\
                    //         END"),
                    //     ">",
                    //     knex.raw(`CASE\
                    //         WHEN fecha_registro IS NULL OR extract(epoch from fecha_registro) < 1605640247.86679
                    //             THEN ${numeroConsecutivo}
                    //         ELSE extract(epoch from (current_date - interval '2 month'))
                    //         END`)
                    // )
                    .andWhere('sw_tipo_pedido', '1')
            })
            .select(['id_orden_pedido_origen',
                'id_orden_pedido_destino',
                'id_orden_cotizacion_origen',
                'id_orden_cotizacion_destino',
                'sw_origen_destino',
                'sw_tipo_pedido',
                'sw_estado',
                'id_orden_pedido_final',
                'farmacia_id',
                'centro_utilidad',
                'bodega',
                'fecha_registro'
            ]);

            query.orderBy(knex.raw(
                `CASE
                WHEN fecha_registro IS NULL OR extract(epoch from fecha_registro) < 1605640247.86679
                    THEN ventas_ordenes_pedido_multiple_clientes_id
                ELSE
                    extract(epoch from fecha_registro)
                END`
            ), "DESC").limit(1);

        console.log('consultarPedidoMultipleCliente *********************************', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({result, value: true, transaccion})

    }

    /**
        * +Descripcion: consulta el valor_unitario, precio_regulado de los productos de una cotizacion
        * @param {numeroCotizacion} stringnumber : numero de cotizacion a verificar
        * @returns {response {error: bool, payload: any[]}}
    */
     async validacionReguladoProductoCotizacion(data, transaccion = null){
        let sql = ` select opd.codigo_producto, ip.sw_regulado, opd.empresa_origen_producto, op.empresa_id,i.precio_regulado::numeric,  opd.valor_unitario::numeric
                from  ventas_ordenes_pedidos_tmp op
                inner join ventas_ordenes_pedidos_d_tmp opd on opd.pedido_cliente_id_tmp = op.pedido_cliente_id_tmp
                inner join inventarios_productos ip on opd.codigo_producto = ip.codigo_producto
                inner join inventarios i on opd.codigo_producto = i.codigo_producto and opd.empresa_origen_producto = i.empresa_id
                where opd.pedido_cliente_id_tmp = :1; `;
        let query = knex.raw(sql, {1: data.numeroCotizacion});
        if(transaccion) query.transacting(transaccion);
        //console.log('validacionReguladoProductoCotizacion', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, false, transaccion);
        return this.Glb.checkQueryAll(result, 'La lista de productos para la validacoón del precio regulado esta vacia.', null, null, transaccion);
    }

    /**
        * +Descripcion: consulta el valor_unitario, precio_regulado de los productos de una cotizacion
        * @param {numeroCotizacion} stringnumber : numero de cotizacion a verificar
        * @returns {response {error: bool, payload: any[]}}
    */
     async ValidacionValorUnitarioProductoCotizacion(numeroCotizacion, transaccion = null){
        let sql = ` select * from (
                        select a.*, case when a.valor_unitario <= 0 then true else false end as sin_valor, case when i.costo <= 0 or i.costo_ultima_compra <= 0 then true else false end as sin_costos
                        from ventas_ordenes_pedidos_d_tmp a
                        left join inventarios i on a.codigo_producto = i.codigo_producto and a.empresa_origen_producto = i.empresa_id
                        where  a.pedido_cliente_id_tmp = :1
                    ) a where a.sin_valor = true or  a.sin_costos = true; `;
        let query = knex.raw(sql, {1: numeroCotizacion});
        if(transaccion) query.transacting(transaccion);
        //console.log('validacionReguladoProductoCotizacion', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, false, transaccion);
        return this.Glb.checkQueryAll(result, null, null, null, transaccion);
    }


    /**
        * +Descripcion: Metodo que permite guarda logs de cambios en los productos de pedidos de clientes o farmacias, en caso de modificacion o eliminacion
        * @param {numeroPedido} stringnumber : numero de pedido a verificar
        * @returns {response {error: bool, payload: any[]}}
    */
     async guardarLog(obj: any, transaccion){
        let sql = " INSERT INTO logs_pedidos ( usuario_responsable, fecha, accion, tipo_pedido, pedido, empresa_id, codigo_producto, cantidad_solicitada, cantidad_actual )\
                VALUES( :1, :2, :3, :4, :5, :6, :7, :8, :9 );";
        let query = knex.raw(sql, {1:obj.usuarioId, 2:'now()', 3:obj.accion, 4:obj.tipoPedido, 5:obj.numeroPedido,
                     6:obj.empresaId, 7:obj.codigoProducto, 8:parseInt(obj.cantidadSolicitada), 9:parseInt(obj.cantidadActual)});
        if(transaccion) query.transacting(transaccion);
        return await this.Glb.builderSelectResponse(query, false, transaccion);
    }


    /**
        * +Descripcion: Funcion encargada de consultar el total de productos de un pedido
        * @param {numeroPedido} stringnumber : numero de pedido a verificar
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarTotalProductosPedido(numeroPedido: string|number){
        let query = knex('ventas_ordenes_pedidos_d')
        .where({pedido_cliente_id: numeroPedido})
        .count('pedido_cliente_id as total')
        return await this.Glb.builderSelectResponse(query);
    }

    /**
        * +Descripcion: SQL Eliminar producto del pedido
        * @param {numeroPedido} stringnumber : numero de pedido del cual se va a eliminar el producto
        * * @param {codigoProducto} stringnumber : codigo producto del pedido a eliminar
        * @returns {response {error: bool, payload: any[]}}
    */
     async eliminarProductoPedido(numeroPedido: string|number, codigoProducto: string, transaccion = null){
        let query = knex('ventas_ordenes_pedidos_d')
            .where('pedido_cliente_id', numeroPedido)
            .andWhere('codigo_producto', codigoProducto)
            .del();
        if (transaccion) query.transacting(transaccion);
        console.log('eliminarProductoPedido', this.Glb.sql(query));
        return await this.Glb.builderSelectResponse(query, false, transaccion);
    }


    /**
        * +Descripcion: consulta  de generar las observaciones ingresadas por el area de cartera
        * @param {numeroCotizacion} stringnumber : numero de cotizacion a actualizar
        * @param {aprobadoCartera} string : estado aprobado cartera 4=no 1=si
        * @param {observacionCartera} string : la observacion realizada por la persoba de cartera
        * @returns {response {error: bool, payload: any[]}}
    */
     async observacionCarteraCotizacion(cotizacion){
        cotizacion.observacionCartera += ' - ' + cotizacion.nombreUsuario;
        let sqlAux =cotizacion.aprobadoCartera === 1 ? '3' : '4';

        const query = knex('ventas_ordenes_pedidos_tmp')
        .where('pedido_cliente_id_tmp', cotizacion.numeroCotizacion)
        .update({
            observacion_cartera: cotizacion.observacionCartera,
            sw_aprobado_cartera: cotizacion.aprobadoCartera,
            estado: sqlAux
        });
        console.log('observacionCarteraCotizacion', this.Glb.sql(query));
        return await this.Glb.builderSelectResponse(query);
    }


    /**
        * +Descripcion: etodo encargado de actualizar los registros del log
        * @param {data} any{} : numero de pedido o de cotizacion
    */
     async logAprobacionCotizacion(cotizacion:any, transaccion = null){

        let parametros = {
            tipo: cotizacion.detalle.tipo,
            pendiente:cotizacion.detalle.pendiente,
            numero:cotizacion.detalle.numero,
            solicitud: cotizacion.detalle.solicitud,
            aprobacion: cotizacion.detalle.aprobacion,
            fecha_aprobacion:cotizacion.detalle.fecha_aprobacion,
            usuario_aprobacion:cotizacion.detalle.usuario_aprobacion
        };

        let subquery = knex('ventas_trazabilidad').where('numero',cotizacion.detalle.numero).max('id');
        let condicional = {numero: cotizacion.detalle.numero,id:subquery};

        let query = knex('ventas_trazabilidad')
            .where(condicional)
            .update(parametros);
        if (transaccion) query.transacting(transaccion);
        console.log('logAprobacionCotizacion', this.Glb.sql(query));
        return await this.Glb.builderSelectResponse(query, false, transaccion);

    }

    /**
        * +Descripcion: consulta encargada de vericiar si una cotizacion tiene pedidos
        * @param {numeroCotizacion} stringnumber : numero de cotizacion
        * @returns {response {error: bool, payload: any[]}}
    */
     async confirmacionExistenciaPedido(numeroCotizacion){
        let query = knex("ventas_ordenes_pedidos_tmp as a").
            where("a.pedido_cliente_id_tmp", numeroCotizacion).
            leftJoin("ventas_ordenes_pedidos as b", "a.pedido_cliente_id_tmp", "b.pedido_cliente_id_tmp").
            select(['a.observacion_cartera', 'a.sw_aprobado_cartera', 'b.pedido_cliente_id']);

        console.log('confirmacionExistenciaPedido', this.Glb.sql(query));
        return await this.Glb.builderSelectResponse(query);
    }

    /**
        * +Descripcion: Funcion encargada de consultar si la cotizacion ya tiene un pedido
        * @param {numeroCotizacion} stringnumber : numero de cotizacion
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarExistenciaPedidoCotizacion(numeroCotizacion, transaccion = null){
        let query = knex('ventas_ordenes_pedidos').where({
            pedido_cliente_id_tmp: numeroCotizacion
        }).select('pedido_cliente_id_tmp')
        if (transaccion) query.transacting(transaccion);
        console.log('consultarExistenciaPedidoCotizacion', this.Glb.sql(query));
        return await this.Glb.builderSelectResponse(query, false, transaccion);
    }


    async __insertarEncabezadoPedidoCliente(cotizacion:any, transaccion:any = null){
        // let urgenciaId = 0;

        console.log("");
        
        let sql = `
            INSERT INTO ventas_ordenes_pedidos(
                empresa_id,
                centro_destino,
                bodega_destino,
                tipo_id_tercero,
                tercero_id,
                tipo_id_vendedor,
                vendedor_id,
                observacion,
                observacion_cartera,
                sw_aprobado_cartera,
                estado,
                estado_pedido,
                tipo_producto,
                usuario_id,
                fecha_registro,
                pedido_cliente_id_tmp,
                valor_total_cotizacion,
                pedido_multiple_farmacia,
                tipo_id_sede,
                sede_id,
                urgencia_id,
                observacion_anulacion
            )( select
                a.empresa_id,
                a.centro_destino,
                a.bodega_destino,
                a.tipo_id_tercero,
                a.tercero_id,
                a.tipo_id_vendedor,
                a.vendedor_id,
                a.observaciones,
                a.observacion_cartera,
                a.sw_aprobado_cartera,
                '1' as estado,
                '0' as estado_pedido,
                a.tipo_producto,
                a.usuario_id,
                now() as fecha_registro,
                :1 as pedido_cliente_id_tmp,
                :2 as valor_total_cotizacion,
                COALESCE(b.sw_facturacion_agrupada, '0') as pedido_multiple_farmacia,
                a.tipo_id_sede,
                a.sede_id,
                a.urgencia_id,
                'Dusoft nuevo'
                from ventas_ordenes_pedidos_tmp a
                left join vnts_contratos_clientes AS b on b.tipo_id_tercero = a.tipo_id_tercero and b.tercero_id = a.tercero_id and b.empresa_id = '${(cotizacion.empresaId == 'BQ' ? 'BQ' :'03')}'
                where a.pedido_cliente_id_tmp = :1
                and b.estado = '1'
            ) returning pedido_cliente_id as numero_pedido; `;
        let query = knex.raw(sql, {1: cotizacion.numeroCotizacion, 2: cotizacion.total});
        console.log('__insertarEncabezadoPedidoCliente', this.Glb.sql(query));
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, false, transaccion);
        return this.Glb.checkQueryAll(result, 'La cotización no puedo ser creada', 'numero_pedido', null, transaccion);
    }

    async __generarDetallePedidoCliente(cotizacion:any, transaccion:any = null){
        let sql = ` INSERT INTO ventas_ordenes_pedidos_d(
                pedido_cliente_id,
                codigo_producto,
                porc_iva,
                numero_unidades,
                valor_unitario,
                usuario_id,
                fecha_registro,
                empresa_origen_producto,
                centro_utilidad_origen_producto,
                bodega_origen_producto,
                costo_unitario
            )(
                SELECT
                :1 as numero_pedido,
                codigo_producto,
                porc_iva,
                numero_unidades,
                valor_unitario,
                usuario_id,
                NOW() as fecha_registro,
                empresa_origen_producto,
                centro_utilidad_origen_producto,
                bodega_origen_producto,
                costo_unitario
                FROM ventas_ordenes_pedidos_d_tmp
                WHERE pedido_cliente_id_tmp = :2
                AND empresa_origen_producto = :3
                AND centro_utilidad_origen_producto = :4
                AND bodega_origen_producto = :5
                AND pedido_farmacia = '0'
            )`;

        let query = knex.raw(sql, {1: cotizacion.numeroPedido, 2: cotizacion.numeroCotizacion, 3: cotizacion.empresaId, 4: cotizacion.centroUtilidadId, 5: cotizacion.bodegaId});
        if (transaccion) query.transacting(transaccion);
        console.log('__generarDetallePedidoCliente', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'No se inserto ningun producto en la pedido', null, null, transaccion);
    }

    async __CambioEstadoCotizacionCreacionProducto(cotizacion:any, transaccion:any){
        let sql = " UPDATE ventas_ordenes_pedidos_tmp SET sw_aprobado_cartera = '1', estado = '5' WHERE pedido_cliente_id_tmp = :1";
        let query = knex.raw(sql, {1: cotizacion.numeroCotizacion});
        if (transaccion) query.transacting(transaccion);
        console.log('__CambioEstadoCotizacionCreacionProducto', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'No se puedo actualizar el estado del pedido', null, 'No se puedo actualizar el estado del pedido.', transaccion);
    }


    /**
        * +Descripcion: Funcion encargada de consultar si el estado del pedido se encuentra registrado
        * @param {numeroCotizacion} stringnumber : numero de cotizacion
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarResponsableEstadoPedido(numeroPedido, estadoPedido, transaccion = null){
        let query = knex.column("*").
            from("ventas_ordenes_pedidos_estado as a").
            where("a.pedido_cliente_id", numeroPedido).
            andWhere("a.estado", estadoPedido).
            whereRaw("(a.sw_terminado is null or a.sw_terminado = '0')");
        // console.log('consultarResponsableEstadoPedido', this.Glb.sql(query));
        if (transaccion) query.transacting(transaccion);
        let result =  await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result);
    }


    async consultarResponsablePedido(numeroPedido, estadoPedido, transaccion = null){
        var query = knex.select('responsable_id')
            .from('ventas_ordenes_pedidos_estado')
            .where('pedido_cliente_id', numeroPedido)
            .andWhere('estado', estadoPedido);
        console.log('consultarResponsablePedido ::::::::::::::::::::::::', this.Glb.sql(query));
        if (transaccion) query.transacting(transaccion);
        let result =  await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al consultar responsable pedidos', 'responsable_id', null, transaccion);
    }


    /**
        * +Descripcion: Funcion encargada de actualizar responsables pedido
        * @param {numeroPedido} stringnumber : Numero del pedido a asignar
        * @param {estadoPedido} string : Estado del pedido
        * @param {responsable} any : Id del Operario de bodega
        * @param {usuarioId} stringnumber : Id del usuario que registra la asignacion.
        * @returns {response {error: bool, payload: any[]}}
    */
     async actualizarResponsablesPedidos(numeroPedido: string|number, estadoPedido: string, responsable: any, usuarioId:string|number, transaccion = null){
        let resp;
        if(estadoPedido == '1' && responsable !== null){
            resp = responsable
        }else{
            resp = (estadoPedido == '1' || estadoPedido == '2' || estadoPedido == '6' || estadoPedido == '7') ? knex.raw(`(SELECT operario_id FROM operarios_bodega WHERE usuario_id = ${usuarioId} LIMIT 1)`) : null;
        }
        let query = knex("ventas_ordenes_pedidos_estado").
                where("pedido_cliente_id", numeroPedido).
                andWhere("estado", estadoPedido).
                whereRaw("(sw_terminado is null or sw_terminado = '0')").
                returning('venta_orden_pedido_estado_id').
                update({responsable_id: resp, fecha: 'NOW()', usuario_id: usuarioId});
        console.log('actualizarResponsablesPedidos', this.Glb.sql(query));
        if (transaccion) query.transacting(transaccion);
        let result =  await this.Glb.builderSelectResponse(query, false, transaccion);
        return this.Glb.checkQueryAll(result, 'El responsable del pedido ' + numeroPedido + ' no fue actualizado', 'venta_orden_pedido_estado_id', 'Se actualizaron mas de dos responsables del pedido.', transaccion);
    }


    /**
        * +Descripcion: Funcion encargada de actualizar responsables pedido
        * @param {numeroPedido} stringnumber : Numero del pedido a asignar
        * @param {estadoPedido} string : Estado del pedido
        * @param {responsable} any : Id del Operario de bodega
        * @param {usuarioId} stringnumber : Id del usuario que registra la asignacion.
        * @returns {response {error: bool, payload: any[]}}
    */
     async insertarResponsablesPedidos(numeroPedido: string|number, estadoPedido: string, responsable: any, usuarioId:string|number, transaccion:any = null){
        let resp = (responsable === '0') ? `(SELECT operario_id FROM operarios_bodega WHERE usuario_id = '${usuarioId}' LIMIT 1)` : `${responsable}`;
        let sql = ` INSERT INTO
                        ventas_ordenes_pedidos_estado (estado, fecha, responsable_id, pedido_cliente_id, usuario_id)
                    VALUES
                        ('${estadoPedido}', 'now()', ${resp}, '${numeroPedido}', '${usuarioId}')
                    RETURNING
                    venta_orden_pedido_estado_id`;
        let query = knex.raw(sql);
        if (transaccion) query.transacting(transaccion);
        // console.log('insertarResponsablesPedidos', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'El responsable del pedido ' + numeroPedido + ' no fue actualizado', 'venta_orden_pedido_estado_id', 'Se actualizaron mas de dos responsables del pedido.', transaccion);
    }


    /**
        * +Descripcion: Funcion encargada de actualizar Estado Actual del Peedido
        * @param {numeroPedido} stringnumber : Numero del pedido a asignar
        * @param {estadoPedido} string : Estado del pedido
        * @returns {response {error: bool, payload: any[]}}
    */
     async actualizarEstadoActualPedido(numeroPedido: string|number, estadoPedido: string, transaccion:any = null){
        let query = knex("ventas_ordenes_pedidos").
            where("pedido_cliente_id", numeroPedido).
            update({estado_pedido: estadoPedido});
        console.log('actualizarEstadoActualpedido', this.Glb.sql(query));
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, `El estado del pedido ${numeroPedido} no fue actulizado`, null, `Se actulizo mas de un pedido`, transaccion);
    }



    /**
        * +Descripcion: Funcion encargada de consultar el estado de un pedido
        * @param {numeroPedido} stringnumber : Numero del pedido a asignar
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarEstadoPedidoEstado(numeroPedido: string|number){
        let query = knex('ventas_ordenes_pedidos').where({
            pedido_cliente_id: numeroPedido
        }).select('estado', 'estado_pedido')
        //sconsole.log('consultarEstadoPedidoEstado', this.Glb.sql(query));
        return await this.Glb.builderSelectResponse(query);
    }


    /**
        * +Descripcion: Funcion encargada de consultar el valor total en un pedido
        * @param {numeroPedido} stringnumber : Numero del pedido a consultar
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarTotalValorPedidoCliente(numeroPedido: string|number){
        let query = knex.select(
            knex.raw('sum(ventas_ordenes_pedidos_d_tmp.valor_unitario * ventas_ordenes_pedidos_d_tmp.numero_unidades) as valor_total_cotizacion')
            ).from('ventas_ordenes_pedidos_d_tmp').leftJoin('ventas_ordenes_pedidos',
            'ventas_ordenes_pedidos_d_tmp.pedido_cliente_id_tmp',
            'ventas_ordenes_pedidos.pedido_cliente_id_tmp').where('ventas_ordenes_pedidos.pedido_cliente_id', numeroPedido)
        //console.log('consultarTotalValorPedidoCliente', this.Glb.sql(query));
        return await this.Glb.builderSelectResponse(query);
    }


    /**
        * +Descripcion: Funcion encargada de consultar el estado de autorizacion de un cliente
        * @param {numeroPedido} stringnumber : Numero del pedido a consultar
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarEstadoAutorizacionCliente(tipoIdTercero: string|number, terceroId: string|number){
        let query = knex('vnts_contratos_clientes').where({
            tipo_id_tercero: tipoIdTercero,
            tercero_id: terceroId,
            estado: '1'
        }).select(['contrato_cliente_id', 'sw_autorizacion', 'sw_facturacion_agrupada'])

        //console.log('consultarEstadoAutorizacionCliente', this.Glb.sql(query));
        return await this.Glb.builderSelectResponse(query);
    }



    /**
        * +Descripcion: Funcion encargada de consultar el estado de autorizacion de un cliente
        * @param {numeroPedido} stringnumber : Numero del pedido a consultar
        * @returns {response {error: bool, payload: any[]}}
    */
     async modificarDetallePedido(pedido, transaccion:any = null){
        let cantidadDespachar;
        let campoDespacho = '';
        let producto = pedido.producto;
        if (pedido.estadoPedido === '5' || pedido.estadoPedido === '8' || pedido.estadoPedido === '9') {
            cantidadDespachar = parseInt(producto.cantidad_pendiente) + (parseInt(producto.cantidad) - parseInt(producto.cantidad_pendiente_despachar));
            campoDespacho = " numero_unidades = :2,";
        } else {
            cantidadDespachar = producto.cantidad_solicitada;
            campoDespacho = " numero_unidades = :2, ";
        }

        //valor_unitario = :7,
        var sql = "UPDATE ventas_ordenes_pedidos_d SET porc_iva= :1," + campoDespacho + "  usuario_id = :3, fecha_registro = :4 \
                WHERE  pedido_cliente_id = :5 AND codigo_producto = :6\
                    returning( select numero_unidades  from ventas_ordenes_pedidos_d where\
                                pedido_cliente_id = :5 and codigo_producto = :6 \
                    ) as cantidad_solicitada_anterior";

        //7: producto.precio_venta
        var parametros = {
            1: producto.iva, 2: cantidadDespachar,
            3: pedido.usuarioId, 4: 'NOW()', 5: pedido.numeroPedido, 6: producto.codigo_producto
        };



        var query = knex.raw(sql, parametros);
        if (transaccion) query.transacting(transaccion);
        console.log('modificarDetallePedido', this.Glb.sql(query));
        return await this.Glb.builderSelectResponse(query, false, transaccion);
    }



    /**
        * +Descripcion: Funcion encargada de consultar el estado de autorizacion de un cliente
        * @param {numeroPedido} stringnumber : Numero del pedido a consultar
        * @returns {response {error: bool, payload: any[]}}
    */

     async actualizarEstadoPedido(pedido: any, estadoPedido: string|number, transaccion:any = null){
        var aprobacionCartera;
        if (estadoPedido === 4) {
            aprobacionCartera = pedido.aprobadoCartera;
        } else {
            aprobacionCartera = 0;
            if(estadoPedido === 1){//Si el valor del pedido es menor ahora que antes, no solicite autorización de cartera
                aprobacionCartera = 1
            }
        }
        var query = knex('ventas_ordenes_pedidos').where('pedido_cliente_id', pedido.numeroPedido).update({
            observacion_cartera: pedido.observacionCartera,
            sw_aprobado_cartera: aprobacionCartera,
            estado: estadoPedido
        });

        if (transaccion) query.transacting(transaccion);
        //console.log('consultarEstadoAutorizacionCliente', this.Glb.sql(query));
        return await this.Glb.builderSelectResponse(query, false , transaccion);
    }



    /**
        * +Descripcion: Funcion encargada de verificar si es pedido final
        * @param {numeroPedido} stringnumber : Numero del pedido a asignar
        * @param {estadoPedido} string : Estado del pedido
        * @returns {response {error: bool, payload: any[]}}
    */
     async validarPedidoMultipleCliente(numeroPedido: string|number, transaccion:any = null){
        //let numeroConsecutivo =  (Stns.prod) ? 45000 : 45000;
        let query = knex.column("*").
        from("ventas_ordenes_pedido_multiple_clientes as a").
        where("a.id_orden_pedido_final", numeroPedido).
        andWhere('a.sw_tipo_pedido', 1);

        if (transaccion) query.transacting(transaccion);
        // andWhere(
        //     knex.raw(
        //        "CASE\
        //        WHEN a.fecha_registro IS NULL OR extract(epoch from a.fecha_registro) < 1605640247.86679\
        //            THEN a.ventas_ordenes_pedido_multiple_clientes_id\
        //        ELSE extract(epoch from a.fecha_registro)\
        //        END"),
        //    ">",
        //    knex.raw(`CASE\
        //        WHEN a.fecha_registro IS NULL OR extract(epoch from a.fecha_registro) < 1605640247.86679
        //            THEN ${numeroConsecutivo}
        //         ELSE extract(epoch from (current_date - interval '2 month'))
        //        END`)
        // );
        console.log('validarPedidoMultipleCliente', this.Glb.sql(query));
        return await this.Glb.builderSelectResponse(query, false, transaccion);
    }


    /**
        * +Descripcion: Funcion encargada de verificar si es pedido final
        * @param {numeroPedido} stringnumber : Numero del pedido a asignar
        * @param {estadoPedido} string : Estado del pedido
        * @returns {response {error: bool, payload: any[]}}
    */
     async actualizarPedidoCarteraEstadoNoAsigando(pedido: any){
        pedido.observacionCartera += ' - ' + pedido.nombreUsuario;

        console.log("ARG que llegan a PedidosClienteModel.prototype.actualizarPedidoCarteraEstadoNoAsigando");
        console.log(pedido);

        //5 es el estado 'pedido denegado por cartera'
        const estadoAprobado = (pedido.estadoDesaprobado == 4) ? '5' : '1';

        var query = knex('ventas_ordenes_pedidos')
        .where('pedido_cliente_id', pedido.numeroPedido)
        .update({
            observacion_cartera: pedido.observacionCartera,
            sw_aprobado_cartera: pedido.aprobado,
            estado: estadoAprobado //antes siempre era '1' //pedido.estado_desaprobado
        });
        console.log('validarPedidoMultipleCliente', this.Glb.sql(query));
        return await this.Glb.builderSelectResponse(query);
    }


    /**
        * +Descripcion: No se-
        * @param {numeroPedido} stringnumber : Numero del pedido a asignar
        * @param {estadoPedido} string : Estado del pedido
        * @returns {response {error: bool, payload: any[]}}
    */
     async actualizarResponsableAuditorBodegas(numeroPedido: string|number, usuarioId, estado, transaccion:any = null){
        //let numeroConsecutivo =  (Stns.prod) ? 45000 : 45000;//20 se comenta porque interpreta que no es prod;
        let subsql;
        if (estado === '0'){
            subsql = knex.raw(`(SELECT numero FROM inv_bodegas_movimiento_despachos_clientes WHERE pedido_cliente_id = '${numeroPedido}' order by numero desc limit 1)`);
        } else {
            let subsql1 = knex.raw(`(SELECT id_orden_pedido_destino FROM ventas_ordenes_pedido_multiple_clientes WHERE id_orden_pedido_final = '${numeroPedido}' AND sw_tipo_pedido = '1' order by fecha_registro desc limit 1)`);
            // let subsql1 = knex.raw(`(SELECT id_orden_pedido_destino FROM ventas_ordenes_pedido_multiple_clientes WHERE id_orden_pedido_final = '${numeroPedido}' AND
            //     CASE
            //         WHEN fecha_registro IS NULL OR extract(epoch from fecha_registro) < 1605640247.86679
            //             THEN ventas_ordenes_pedido_multiple_clientes_id
            //         ELSE extract(epoch from fecha_registro)
            //         END
            //     >
            //     CASE
            //         WHEN fecha_registro IS NULL OR extract(epoch from fecha_registro) < 1605640247.86679
            //             THEN ${numeroConsecutivo}
            //         ELSE extract(epoch from (current_date - interval '2 month'))
            //         END order by fecha_registro desc limit 1)`);

            subsql = knex.raw(`(SELECT numero FROM inv_bodegas_movimiento_despachos_clientes WHERE pedido_cliente_id = ${subsql1})`);
        }

        let query = knex('inv_bodegas_movimiento').
            returning("usuario_id").
            where("numero", subsql).
            update("usuario_id", usuarioId);
        if (transaccion) query.transacting(transaccion);
        return await this.Glb.builderSelectResponse(query, false, transaccion);
    }

    /**
        * +Descripcion: consulta  de actualizar la observacion cartera de una cotización
        * @param {numeroCotizacion} stringnumber : numero de cotizacion a actualizar
        * @param {aprobadoCartera} string : estado aprobado cartera 4=no 1=si
        * @param {observacionCartera} string : la observacion realizada por la persoba de cartera
        * @returns {response {error: bool, payload: any[]}}
    */
     async actualizarCabeceraCotizacion(cotizacion){
        let query = knex('ventas_ordenes_pedidos_tmp')
            .where('pedido_cliente_id_tmp', cotizacion.numeroCotizacion)
            .update({
                observaciones: cotizacion.observacion
            });
        console.log('actualizarCabeceraCotizacion', this.Glb.sql(query));
        return await this.Glb.builderSelectResponse(query);
    }

    /**
        * +Descripcion: Veifica si la cotización tiene un pedido creadp
        * @param {numeroCotizacion} stringnumber : numero de cotizacion de la bodega origen
        * @param {nit} string : identificacion de lciente
        * @param {empresa} string : empresa
        * @param {bodega} string : bodega
        * @returns {response {error: bool, payload: any[]}}
    */
     async verificarExistenciaCotAutomatica(cotizacion){
        let sql = `SELECT
                a.*
            FROM
                ventas_ordenes_pedidos_tmp as a
            left join ventas_ordenes_pedidos as b on a.pedido_cliente_id_tmp = b.pedido_cliente_id_tmp
            WHERE
                a.observacion_cartera ilike '%Aprobado automatico de ${cotizacion.numeroCotizacion}%'
                AND a.tipo_id_tercero = 'NIT'
                AND (a.estado = '5' or b.estado not in ('0', '2'))
                AND a.tercero_id = '${cotizacion.nit}'
                AND a.empresa_id = '${cotizacion.empresa}'
                AND a.bodega_id = '${cotizacion.bodega}'
                AND a.bodega_destino = '${cotizacion.bodega}'
        `;
        let query = knex.raw(sql);
        console.log('verificarExistenciaCotAutomatica', this.Glb.sql(query));
        return await this.Glb.rawSelectResponse(query);
    }

    /**
        * +Descripcion: Inserta la cabecera de una cotización automatica (multiple)
        * @param {numeroCotizacion} stringnumber : numero de cotizacion de la bodega origen
        * @param {nit} string : identificacion de lciente
        * @param {empresa} string : empresa
        * @param {bodega} string : bodega
        * @returns {response {error: bool, payload: any[]}}
    */
     async insertarEncabezadoCotizacionCliente(cotizacion: any, transaccion = null){

        if(cotizacion.control == true){
            let observacionCartera = 'Aprobado automatico de ' + cotizacion.numeroCotizacion + ' - ' + cotizacion.nombreUsuario;
            let sql = `
            INSERT INTO ventas_ordenes_pedidos_tmp(
                empresa_id,
                tipo_id_tercero,
                tercero_id,
                fecha_registro,
                usuario_id,
                fecha_envio,
                tipo_id_vendedor,
                vendedor_id,
                estado,
                observaciones,
                tipo_producto,
                centro_utilidad_id,
                bodega_id,
                observacion_cartera,
                sw_aprobado_cartera,
                centro_destino,
                bodega_destino,
                estado_multiple_pedido,
                tipo_id_sede,
                sede_id
            )
            (select
                '${cotizacion.empresa}' as empresa_id,
                'NIT' as tipo_id_tercero,
                '${cotizacion.nit}' as tercero_id,
                fecha_registro,
                usuario_id,
                fecha_envio,
                tipo_id_vendedor,
                vendedor_id,
                '5' as estado,
                observaciones,
                tipo_producto,
                '${cotizacion.centroUtilidad}' as centro_utilidad_id,
                '${cotizacion.bodega}' as bodega_id,
                '${observacionCartera}' as observacion_cartera,
                '0' as sw_aprobado_cartera,
                '${cotizacion.centroUtilidad}' as centro_destino,
                '${cotizacion.bodega}' as bodega_destino,
                estado_multiple_pedido,
                tipo_id_sede,
                sede_id
            from ventas_ordenes_pedidos_tmp
            where pedido_cliente_id_tmp = :1
            ) returning pedido_cliente_id_tmp as numero_cotizacion`;
            let query = knex.raw(sql, {1: cotizacion.numeroCotizacion});
            console.log('insertarEncabezadoCotizacionCliente', this.Glb.sql(query));

            if (transaccion) query.transacting(transaccion);

            return await this.Glb.rawSelectResponse(query, true, transaccion);
        } else
            return {error: false, payload: []};
    }


    /**
        * +Descripcion: Inserta la cabecera de una cotización automatica (multiple)
        * @param {numeroCotizacion} stringnumber : numero de cotizacion de la bodega origen
        * @param {nit} string : identificacion de lciente
        * @param {empresa} string : empresa
        * @param {bodega} string : bodega
        * @returns {response {error: bool, payload: any[]}}
    */
     async insertarDetalleCotizacionCliente(cotizacion:any, transaccion = null){

        if(cotizacion.control == true){
            // let observacionCartera = 'Aprobado automatico de ' + cotizacion.numeroCotizacion + ' - ' + cotizacion.nombreUsuario;
            let sql = `
            INSERT INTO ventas_ordenes_pedidos_d_tmp(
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
                nombre_bodega,
                costo_unitario,
                sw_cotizacion_destino
            )(
                SELECT
                '${cotizacion.numeroCotizacionAutomatica}' as pedido_cliente_id_tmp,
                a.codigo_producto,
                a.porc_iva,
                a.numero_unidades,
                (select case when ((i.costo_ultima_compra / (1+(a.porc_iva/100))) * (1 + ${cotizacion.porcentaje})) > i.precio_regulado and i.precio_regulado > 0 then i.precio_regulado else ((i.costo_ultima_compra / (1+(a.porc_iva/100))) * (1 + ${cotizacion.porcentaje})) end  from inventarios i inner join bodegas_pedidos bp on bp.empresa_id = i.empresa_id and bp.sw_modulo = '1' where i.codigo_producto = a.codigo_producto and  bp.empresa_id != b.empresa_id)  as valor_unit_sin_iva,
                a.fecha_registro,
                a.usuario_id,
                a.empresa_origen_producto,
                a.centro_utilidad_origen_producto,
                '${cotizacion.bodega}' as bodega_origen_producto,
                0 AS pedido_farmacia,
                a.nombre_bodega,
                a.costo_unitario,
                1 as sw_cotizacion_destino
                FROM ventas_ordenes_pedidos_tmp b
                inner join ventas_ordenes_pedidos_d_tmp a on b.pedido_cliente_id_tmp = a.pedido_cliente_id_tmp
                WHERE a.pedido_cliente_id_tmp = :1
                AND a.bodega_origen_producto = :2
            );`;
            let query = knex.raw(sql, {1: cotizacion.numeroCotizacionOrigen, 2: cotizacion.bodega});

            if (transaccion) query.transacting(transaccion);
            console.log('insertarDetalleCotizacionCliente', this.Glb.sql(query));
            return await this.Glb.rawSelectResponse(query, true, transaccion);
        } else
            return {error: false, payload: []};
    }



    /**
        * +Descripcion: inserta en tabla de multiples
        * @param {numeroCotizacionOrigen} stringnumber : numero de cotizacion en la empresa act
        * @param {numeroCotizacionDestino} string : numero de cotizacion de la empresa contraria
        * @param {numeroPedidoOrigen} stringnumber : numero de pedido en la empresa act
        * @param {numeroPedidoDestino} string : numero de pedido de la empresa contraria
        * @param {swOrigenDestino} string :  identifica cual es el origen del multiple
        * @param {swTipoPedido} string : identifica si es farmacia o  cliente
        * @returns {response {error: bool, payload: any[]}}
    */
    async insertarVentasOrdenesPedidoMultipleClientes(obj, transaccion = null){
        let query = knex('ventas_ordenes_pedido_multiple_clientes')
            .insert(
                    {
                        id_orden_cotizacion_origen: obj.numeroCotizacionOrigen,
                        id_orden_cotizacion_destino: obj.numeroCotizacionDestino,
                        id_orden_pedido_origen: obj.numeroPedidoOrigen,
                        id_orden_pedido_destino: obj.numeroPedidoDestino,
                        sw_origen_destino: obj.swOrigenDestino,
                        sw_tipo_pedido: obj.swTipoPedido,
                        fecha_registro: 'now()'
                    }
            );
        console.log('insertarVentasOrdenesPedidoMultipleClientes', this.Glb.sql(query));
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el pedido multiple cliente', null, 'Error al insertar el pedido multiple cliente.', transaccion);
    }











    /**
        * +Descripcion: Funcion encargada de verificar si es pedido final
        * @param {numeroPedido} stringnumber : Numero del pedido a asignar
        * @param {estadoPedido} string : Estado del pedido
        * @returns {response {error: bool, payload: any[]}}
    */
   async listarPedidosPendientesByProducto(data: any){
       let sql = `select
                    a.pedido_cliente_id as numero_pedido,
                    b.numero_unidades as cantidad_solicitada,
                    ((b.numero_unidades - b.cantidad_despachada)) as cantidad_pendiente,
                    a.tipo_id_tercero,
                    a.tercero_id,
                    c.nombre_tercero,
                    d.usuario,
                    to_char(a.fecha_registro, 'dd-mm-yyyy') as fecha_registro,
                    e.justificacion_separador,
                    e.justificacion_auditor,
                    (
                    select
                        bb.nombre as nombre_responsable
                    from
                        ventas_ordenes_pedidos_estado as aa
                    inner join operarios_bodega as bb on
                        aa.responsable_id = bb.operario_id
                    where
                        aa.estado in('8')
                        and a.pedido_cliente_id = aa.pedido_cliente_id
                    order by
                        aa.fecha_registro desc
                    limit 1 ) as nombre_auditor,
                    (
                    select
                        bb.nombre as nombre_responsable
                    from
                        ventas_ordenes_pedidos_estado as aa
                    inner join operarios_bodega as bb on
                        aa.responsable_id = bb.operario_id
                    where
                        aa.estado in('1')
                            and a.pedido_cliente_id = aa.pedido_cliente_id
                        order by
                            aa.fecha_registro desc
                        limit 1 ) as nombre_separador
                from
                    ventas_ordenes_pedidos a
                inner join ventas_ordenes_pedidos_d as b on
                    a.pedido_cliente_id = b.pedido_cliente_id
                inner join terceros as c on
                    (a.tipo_id_tercero = c.tipo_id_tercero)
                    and (a.tercero_id = c.tercero_id)
                join system_usuarios as d on
                    (a.usuario_id = d.usuario_id)
                left join(
                    select
                        bb.observacion as justificacion_separador,
                        bb.justificacion_auditor,
                        aa.pedido_cliente_id,
                        bb.codigo_producto
                    from
                        inv_bodegas_movimiento_despachos_clientes aa
                    inner join inv_bodegas_movimiento_justificaciones_pendientes bb on
                        aa.numero = bb.numero
                        and aa.prefijo = bb.prefijo ) e on
                    e.pedido_cliente_id = a.pedido_cliente_id
                    and e.codigo_producto = b.codigo_producto
                where
                    a.estado <> '11'
                    and a.empresa_id = :1
                    and b.codigo_producto = :2
                    and a.estado = '1'
                    and b.numero_unidades <> b.cantidad_despachada
                    and a.bodega_destino = :3
                order by
                    a.pedido_cliente_id`

        let parametros = {1: data.empresaSeleccionada, 2: data.codigoProducto, 3: data.bodegaSeleccionada}

        const query_0 = knex.raw(sql, parametros)
        console.log("listarPedidosPendientesByProducto Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Glb.rawSelectResponse(query_0);


   }


   /**
        * +Descripcion:  Model encargado de consultar la lista de facturas de un pedido
        * @param {numeroPedido} stringnumber : numero de pedido a consultar
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarFacturasPedido(numeroPedido: string|number){
        let subColQuery = [
            knex.raw('distinct(invfa.factura_fiscal) as factura_fiscal'),
            'invfa.prefijo',
            'invfa.valor_total',
            'invfad.pedido_cliente_id as pedido_cliente_id',
            'invfa.fecha_registro as fecha_registro'
        ];
        let subQuery = knex.select(subColQuery)
            .from('inv_facturas_agrupadas_despacho as invfa')
            .innerJoin('inv_facturas_agrupadas_despacho_d as invfad',
                function () {
                    this.on('invfa.prefijo', 'invfad.prefijo')
                            .on('invfa.factura_fiscal', 'invfad.factura_fiscal');

            }).union(function () {
                this.select([knex.raw('distinct(factura_fiscal) as factura_fiscal'),
                    'b.prefijo',
                    'b.valor_total',
                    'b.pedido_cliente_id',
                    'b.fecha_registro'])
                        .from('inv_facturas_despacho as b');

            }).as('fac');

            let query = knex.select(['fac.pedido_cliente_id', 'fac.factura_fiscal', 'fac.prefijo', 'fac.valor_total', knex.raw("to_char(fac.fecha_registro, 'YYYY-MM-DD HH12:MI:SS') as fecha_registro")])
                .from(subQuery)
                .where('fac.pedido_cliente_id', numeroPedido);

        return await this.Glb.builderSelectResponse(query);
    }


    async validacionReguladoProductoPedido(pedidos){
        let sql = ` select opd.codigo_producto, ip.sw_regulado, opd.empresa_origen_producto, op.empresa_id,i.precio_regulado::numeric,  opd.valor_unitario::numeric, opd.pedido_cliente_id as numero_pedido
                from  ventas_ordenes_pedidos op
                inner join ventas_ordenes_pedidos_d opd on opd.pedido_cliente_id = op.pedido_cliente_id
                inner join inventarios_productos ip on opd.codigo_producto = ip.codigo_producto
                inner join inventarios i on opd.codigo_producto = i.codigo_producto and op.empresa_id = i.empresa_id
                where opd.pedido_cliente_id in (${pedidos.join(',')}) `;
        let query = knex.raw(sql);
        let result = await this.Glb.builderSelectResponse(query ,true);
        return this.Glb.checkQueryAll(result, 'No se encontro ningun pedido al validar el regulado');
    }



    async consultarPedidos(pedidos){
        let columnas = [
            "a.pedido_cliente_id as numero_pedido",
            "b.tipo_id_tercero as tipo_id_cliente",
            "b.tercero_id as identificacion_cliente",
            "b.nombre_tercero as nombre_cliente",
            "b.direccion as direccion_cliente",
            "b.telefono as telefono_cliente",
            "s.tipo_id_tercero as tipo_id_sede",
            "s.tercero_id as sede_id",
            "s.nombre_tercero as nombre_sede",
            "s.direccion as direccion_sede",
            "s.telefono as telefono_sede",
            knex.raw("coalesce(f.contrato_cliente_id, (SELECT contrato_cliente_id FROM vnts_contratos_clientes WHERE estado = '1' and contrato_generico = '1')) as contrato_cliente_id"),
            "c.tipo_id_vendedor",
            "c.vendedor_id as idetificacion_vendedor",
            "c.nombre as nombre_vendedor",
            "a.estado",
            "a.centro_destino",
            "a.bodega_destino",
            "a.empresa_id",
            knex.raw("case when a.estado = '0' then 'Inactivo '\
                 when a.estado = '1' then 'Activo'\
                 when a.estado = '2' then 'Anulado'\
                 when a.estado = '3' then 'Entregado' end as descripcion_estado"),
            "a.estado_pedido as estado_actual_pedido",
            knex.raw("case when a.estado_pedido = '0' then 'No Asignado'\
                 when a.estado_pedido = '1' then 'Asignado'\
                 when a.estado_pedido = '2' then 'Auditado'\
                 when a.estado_pedido = '3' then 'En Zona Despacho'\
                 when a.estado_pedido = '4' then 'Despachado'\
                 when a.estado_pedido = '5' then 'Despachado con Pendientes'\
                 when a.estado_pedido = '6' then 'Separacion Finalizada'\
                 when a.estado_pedido = '7' then 'En Auditoria'\
                 when a.estado_pedido = '8' then 'Auditado con pdtes'\
                 when a.estado_pedido = '9' then 'En zona con pdtes'\
                 when a.estado_pedido = '10' then 'Por Autorizar' end as descripcion_estado_actual_pedido"),
            "d.estado as estado_separacion",
            "a.observacion",
            "a.observacion_cartera",
            "a.sw_aprobado_cartera",
            knex.raw("coalesce(a.tipo_producto,'') as tipo_producto"),
            knex.raw("coalesce(e.descripcion,'') as descripcion_tipo_producto"),
            knex.raw("a.fecha_registro::text as fecha_registro"),
            "g.nombre",
            "h.razon_social",
            "z.sw_tipo_producto",
            "z.sw_unidad_medida",
            "a.urgencia_id"
        ];

        var query = knex.column(columnas).from("ventas_ordenes_pedidos as a")
        .innerJoin("terceros as b", function () {
            this.on("a.tipo_id_tercero", "b.tipo_id_tercero").
                    on("a.tercero_id", "b.tercero_id");
        }).leftJoin("terceros as s", function () {
            this.on("a.tipo_id_sede", "s.tipo_id_tercero").
                    on("a.sede_id", "s.tercero_id");
        }).leftJoin("terceros_clientes as z", function () {
            this.on("b.tipo_id_tercero", "z.tipo_id_tercero").
                 on("b.tercero_id", "z.tercero_id").
                 on("a.empresa_id", "z.empresa_id");
        }).innerJoin("vnts_vendedores as c", function () {
            this.on("a.tipo_id_vendedor", "c.tipo_id_vendedor").
                    on("a.vendedor_id", "c.vendedor_id");
        }).leftJoin("inv_bodegas_movimiento_tmp_despachos_clientes as d", "a.pedido_cliente_id", "d.pedido_cliente_id")
        .leftJoin("inv_tipo_producto as e", "a.tipo_producto", "e.tipo_producto_id")
        .leftJoin("vnts_contratos_clientes as f", function () {
            this.on("b.tipo_id_tercero", "f.tipo_id_tercero").
                    on("b.tercero_id", "f.tercero_id").
                    on("a.empresa_id", "f.empresa_id").
                    on(knex.raw("f.estado = '1'"));
        }).innerJoin("system_usuarios as g", "g.usuario_id", "a.usuario_id")
        .innerJoin("empresas as h", "h.empresa_id", "a.empresa_id")
        .where(knex.raw(`a.pedido_cliente_id in (${pedidos.join(',')})`))
        .orderByRaw("1 desc");
        let result = await this.Glb.builderSelectResponse(query ,true);
        return this.Glb.checkQueryAll(result, 'No se encontro ningun pedido con la información especificada.');
    }

    async consultarTemporalPedido(numeroPedido, transaccion = null){
        let query = knex.column("ibmt.doc_tmp_id").
        from("inv_bodegas_movimiento_tmp as ibmt").
        innerJoin("inv_bodegas_movimiento_tmp_despachos_clientes as ibmtdc", function () {
            this.on("ibmt.doc_tmp_id ", "ibmtdc.doc_tmp_id")}).
        where("ibmtdc.pedido_cliente_id", numeroPedido);
        if (transaccion) query.transacting(transaccion);

        let result = await this.Glb.builderSelectResponse(query ,true, transaccion);
        return this.Glb.checkQueryAll(result, null, null, null, transaccion);
    }


    async obtenerResponsablesDelPedido(numeroPedido, transaccion = null){
        let columnas = [
            "a.pedido_cliente_id as numero_pedido",
            "a.estado",
            knex.raw("case when a.estado='0' then 'No Asignado'\
                 when a.estado='1' then 'Asignado'\
                 when a.estado='2' then 'Auditado'\
                 when a.estado='3' then 'En Zona Despacho'\
                 when a.estado='4' then 'Despachado'\
                 when a.estado='5' then 'Despachado con Pendientes'\
                 when a.estado='6' then 'Separacion Finalizada'\
                 when a.estado='7' then 'En Auditoria'\
                 when a.estado='8' then 'Auditado con pdtes'\
                 when a.estado='9' then 'En zona con pdtes' end as descripcion_estado"),
            "b.operario_id",
            "b.nombre as nombre_responsable",
            "b.usuario_id as usuario_id_responsable",
            "a.usuario_id",
            "c.nombre as nombre_usuario",
            "a.fecha as fecha_asignacion",
            "a.fecha_registro",
            knex.raw("COALESCE(a.sw_terminado,'0') as sw_terminado")
        ];

        let query = knex.columns(columnas).
                from("ventas_ordenes_pedidos_estado as a").
                innerJoin("system_usuarios as c", "a.usuario_id", "c.usuario_id").
                leftJoin("operarios_bodega as b", "a.responsable_id", "b.operario_id").
                where(knex.raw(Array.isArray(numeroPedido) ? `a.pedido_cliente_id in (${numeroPedido.join(',')})` :`a.pedido_cliente_id = ${numeroPedido}`)).
                orderBy("a.fecha_registro", "desc");
        if (transaccion) query.transacting(transaccion);

        // console.log('obtenerResponsablesDelPedido :::::::::::::::::::::::::::', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query ,true, transaccion);
        return this.Glb.query({result, transaccion});
    }

    async terminarEstadoPedido(numeroPedido, estados, terminado, transaccion = null){
        let sql = `update ventas_ordenes_pedidos_estado set sw_terminado = :2
               where  pedido_cliente_id = :1 and estado :: integer in(${estados.join(',')}) and (sw_terminado is null or sw_terminado = '0')`;
        const query = knex.raw(sql, {1: numeroPedido, 2: terminado});
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query ,true, transaccion);
        return this.Glb.checkQueryAll(result, 'No se termino el estado del pedido', null, null, transaccion);
    }


    async __obtenerEstadoAutorizacionProducto(empresaId, numeroPedido, codigos, tipo, transaccion = null){
        let sql = `SELECT * FROM autorizaciones_productos_pedidos
                   WHERE codigo_producto in ('${codigos.join("','")}') AND pedido_id = :1 AND tipo_pedido = :2 AND empresa_id = :3`;
        let query = knex.raw(sql, {1: numeroPedido, 2: tipo, 3: empresaId});
        console.log('__obtenerEstadoAutorizacionProducto :::::::::::::::::::::::::::', this.Glb.sql(query));
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query ,true, transaccion);
        return this.Glb.checkQueryAll(result, null, null, null, transaccion);
    }


    async __insertarAutorizacionesProductosPedido(empresaId, numeroPedido, tipo, productos, transaccion = null){
        let productosInsert = productos.map(producto => {
            return {
                tipo_pedido: tipo,
                pedido_id: numeroPedido,
                empresa_id: empresaId,
                codigo_producto: producto.codigo_producto,
                fecha_solicitud:  'now()',
                estado: '0'
            };
        });
        let query = knex("autorizaciones_productos_pedidos").insert(productosInsert);
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query , true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar la autorización.', null, null, transaccion);
    }

    async eliminarResponsablesPedidos(numeroPedido, estado = null, transaccion = null){
        let query = knex("ventas_ordenes_pedidos_estado").
        where("pedido_cliente_id", numeroPedido).
        whereRaw("(sw_terminado is null or sw_terminado = '0')").del();
        if(estado || estado == '0')
            query.where("estado", estado);
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query , true, transaccion);
        return this.Glb.checkQueryAll(result, 'No fue posible eliminar el responsable del pedido.', null, null, transaccion);
    }


    async listaPedidosOperarioBodega(empresaId ,centroUtilidadId , bodegaId, usuarioId, terminoBusquda, tipo, pagina = 1, limite = null){
        let columnas = [
            "a.empresa_id as empresa_destino",
            "a.centro_destino",
            "a.bodega_destino",
            "f.doc_tmp_id as documento_temporal_id",
            "a.pedido_cliente_id as numero_pedido",
            "b.tipo_id_tercero as tipo_id_cliente",
            "b.tercero_id as identificacion_cliente",
            "b.nombre_tercero as nombre_cliente",
            "b.direccion as direccion_cliente",
            "s.tipo_id_tercero as tipo_id_sede",
            "s.tercero_id as identificacion_sede",
            "s.nombre_tercero as nombre_sede",
            "s.direccion as direccion_sede",
            "b.telefono as telefono_cliente",
            "c.tipo_id_vendedor",
            "c.vendedor_id as idetificacion_vendedor",
            "c.nombre as nombre_vendedor",
            "a.estado",
            knex.raw("(select count(*) from ventas_ordenes_pedidos_d detail where detail.pedido_cliente_id = a.pedido_cliente_id)::numeric as num_productos"),
            knex.raw("case when a.estado = '0' then 'Inactivo'\
                        when a.estado = '1' then 'Activo'\
                        when a.estado = '2' then 'Anulado'\
                        when a.estado = '3' then 'Entregado' end as descripcion_estado"),
            "a.estado_pedido as estado_actual_pedido",
            knex.raw("case when a.estado_pedido = '0' then 'No Asignado'\
                        when a.estado_pedido = '1' then 'Asignado'\
                        when a.estado_pedido = '2' then 'Auditado'\
                        when a.estado_pedido = '3' then 'En Zona Despacho'\
                        when a.estado_pedido = '4' then 'Despachado'\
                        when a.estado_pedido = '5' then 'Despachado con Pendientes'\
                        when a.estado_pedido = '6' then 'Separacion Finalizada'\
                        when a.estado_pedido = '7' then 'En Auditoria'\
                        when a.estado_pedido = '8' then 'Auditado con pdtes'\
                        when a.estado_pedido = '9' then 'En zona con pdtes' end as descripcion_estado_actual_pedido"),
            "f.estado as estado_separacion",
            knex.raw("case when f.estado = '0' then 'Separacion en Proceso'\
                        when f.estado = '1' then 'Separacion Finalizada' end as descripcion_estado_separacion"),
            "a.fecha_registro",
            "d.responsable_id",
            "e.nombre as responsable_pedido",
            "d.fecha as fecha_asignacion_pedido",
            "g.fecha_registro as fecha_separacion_pedido",
            "a.observacion",
            knex.raw("(select\
               CASE\
                   WHEN id_orden_pedido_origen IS NULL THEN (select\
                       'CT' || cast(id_orden_cotizacion_origen as text)\
                   from\
                       ventas_ordenes_pedido_multiple_clientes\
                   where\
                       id_orden_pedido_origen = a.pedido_cliente_id and sw_tipo_pedido = '1' limit 1)\
                   ELSE cast(id_orden_pedido_origen as text)\
               END   || ' - ' ||                         CASE\
                   WHEN id_orden_pedido_destino IS NULL THEN 'PP'\
                   ELSE cast(id_orden_pedido_destino as text)\
               END  || ' - ' ||                         CASE\
                   WHEN id_orden_pedido_final IS NULL OR id_orden_pedido_final = 0  THEN 'PP'\
                   ELSE cast(id_orden_pedido_final as text)\
               END || ' - ' || cast(coalesce(t.nombre_tercero,\
               '') as text) || '' || cast(coalesce(b.descripcion,\
               '') as text) as destino\
           from\
               ventas_ordenes_pedido_multiple_clientes as vopmc\
           left join\
               ventas_ordenes_pedidos_tmp vopt\
                   on (\
                       vopmc.id_orden_cotizacion_origen = vopt.pedido_cliente_id_tmp\
                   )\
           left join\
               terceros t\
                   on (\
                       vopt.tercero_id = t.tercero_id\
                       and vopt.tipo_id_tercero = t.tipo_id_tercero\
                   )\
           left join\
               bodegas b\
                   on (\
                       vopmc.farmacia_id = b.empresa_id\
                       and vopmc.centro_utilidad = b.centro_utilidad\
                       and vopmc.bodega = b.bodega\
                   )\
           where\
               id_orden_pedido_origen = a.pedido_cliente_id and vopmc.sw_tipo_pedido = '1' limit 1\
           ) as es_pedido_origen"),
            knex.raw("(\
               SELECT\
                   CASE\
                       WHEN id_orden_pedido_origen IS NULL and id_orden_cotizacion_origen IS NOT NULL   THEN (select 'CT' || cast(id_orden_cotizacion_origen as text)\
                       from\
                           ventas_ordenes_pedido_multiple_clientes\
                       where\
                           id_orden_pedido_destino = a.pedido_cliente_id and sw_tipo_pedido = '1' limit 1)\
                   WHEN id_orden_pedido_origen IS NULL and id_orden_cotizacion_origen IS NULL  THEN \
                           'PF'\
                       ELSE cast(id_orden_pedido_origen as text)\
                   END   || ' - ' || CASE\
                       WHEN id_orden_pedido_destino IS NULL THEN 'PP'\
                       ELSE cast(id_orden_pedido_destino as text)\
                   END  || ' - ' || CASE\
                       WHEN id_orden_pedido_final IS NULL OR id_orden_pedido_final = 0  THEN 'PP'\
                       ELSE cast(id_orden_pedido_final as text)\
                   END || ' - ' || cast(coalesce(t.nombre_tercero,\
                   '') as text) || '' || cast(coalesce(b.descripcion,\
                   '') as text) as destino\
               from\
                   ventas_ordenes_pedido_multiple_clientes as vopmc\
               left join\
                   ventas_ordenes_pedidos_tmp vopt\
                       on (\
                           vopmc.id_orden_cotizacion_origen = vopt.pedido_cliente_id_tmp\
                       )\
               left join\
                   terceros t\
                       on (\
                           vopt.tercero_id = t.tercero_id\
                           and vopt.tipo_id_tercero = t.tipo_id_tercero\
                       )\
               left join\
                   bodegas b\
                       on (\
                           vopmc.farmacia_id = b.empresa_id\
                           and vopmc.centro_utilidad = b.centro_utilidad\
                           and vopmc.bodega = b.bodega\
                       )\
               where\
                   id_orden_pedido_destino = a.pedido_cliente_id limit 1\
               ) as es_pedido_destino"),
            knex.raw("(\
                   select\
                       CASE\
                           WHEN id_orden_pedido_origen IS NULL THEN (select\
                               'CT' || cast(id_orden_cotizacion_origen as text)\
                           from\
                               ventas_ordenes_pedido_multiple_clientes\
                           where\
                               id_orden_pedido_final = a.pedido_cliente_id and sw_tipo_pedido = '1' limit 1)\
                           ELSE cast(id_orden_pedido_origen as text)\
                       END   || ' - ' || CASE\
                           WHEN id_orden_pedido_destino IS NULL THEN 'PP'\
                           ELSE cast(id_orden_pedido_destino as text)\
                       END  || ' - ' || CASE\
                           WHEN id_orden_pedido_final IS NULL OR id_orden_pedido_final = 0  THEN 'PP'\
                           ELSE cast(id_orden_pedido_final as text)\
                       END || ' - ' || cast(coalesce(t.nombre_tercero,\
                       '') as text) || '' || cast(coalesce(b.descripcion,\
                       '') as text) as destino\
                   from\
                       ventas_ordenes_pedido_multiple_clientes as vopmc\
                   left join\
                       ventas_ordenes_pedidos_tmp vopt\
                           on (\
                               vopmc.id_orden_cotizacion_origen = vopt.pedido_cliente_id_tmp\
                           )\
                   left join\
                       terceros t\
                           on (\
                               vopt.tercero_id = t.tercero_id\
                               and vopt.tipo_id_tercero = t.tipo_id_tercero\
                           )\
                   left join\
                       bodegas b\
                           on (\
                               vopmc.farmacia_id = b.empresa_id\
                               and vopmc.centro_utilidad = b.centro_utilidad\
                               and vopmc.bodega = b.bodega\
                           )\
                   where\
                       id_orden_pedido_final = a.pedido_cliente_id and vopmc.sw_tipo_pedido = '1' limit 1\
                   ) as es_pedido_final")
        ];

        let query = knex.column(columnas).from("ventas_ordenes_pedidos as a").innerJoin("terceros as b", function () {
            this.on("a.tipo_id_tercero", "b.tipo_id_tercero").
                    on("a.tercero_id", "b.tercero_id");
        }).leftJoin("terceros as s", function () {
            this.on("a.tipo_id_sede", "s.tipo_id_tercero").
                    on("a.sede_id", "s.tercero_id");
        }).innerJoin("vnts_vendedores as c", function () {
            this.on("a.tipo_id_vendedor", "c.tipo_id_vendedor").
                    on("a.vendedor_id", "c.vendedor_id");
        }).innerJoin("ventas_ordenes_pedidos_estado as d", function () {
            this.on("a.pedido_cliente_id", "d.pedido_cliente_id").
                    on("a.estado_pedido", "d.estado").
                    on(knex.raw("(d.sw_terminado is null or d.sw_terminado = ?)", ['0']));
        }).innerJoin("operarios_bodega as e", "d.responsable_id", "e.operario_id").
                leftJoin("inv_bodegas_movimiento_tmp_despachos_clientes as f", "a.pedido_cliente_id", "f.pedido_cliente_id").
                leftJoin("inv_bodegas_movimiento_tmp as g", function () {
                    this.on("f.usuario_id", "g.usuario_id").
                            on("f.doc_tmp_id", "g.doc_tmp_id");

        }).where(function () {

            /*=========================================================================*/
            // Se implementa este filtro, para poder filtrar los pedidos del clientes
            // asignados al operario de bodega y saber si el pedido tiene temporales o
            // fue finalizado correctamente.
            /*=========================================================================*/

            let estadoPedido = '1';

            if (tipo == 'temporales')
                this.whereRaw("  f.doc_tmp_id IS NOT NULL AND f.estado = '0' and  e.usuario_id = ? ", [usuarioId]);
            else if (tipo == 'finalizados') {
                estadoPedido = '7';
                this.whereRaw(" e.usuario_id = (select usuario_id from operarios_bodega where operario_id = d.responsable_id ) and  g.usuario_id = ?", [usuarioId]);
            } else  //tipo == 'asignados'
                this.whereRaw(" f.doc_tmp_id IS NULL and  e.usuario_id = ? ", [usuarioId]);

            this.where("a.empresa_id", empresaId).
                    andWhere("a.centro_destino", centroUtilidadId).
                    andWhere("a.bodega_destino", bodegaId);


            this.where("a.estado_pedido", estadoPedido);


        });

        query.andWhere(function () {
            this.where(knex.raw("a.fecha_registro >= ?", [(new Date().getFullYear() - 1) + "-01-12 00:00:00"]));
        });

        if (terminoBusquda) {
            if (!isNaN(terminoBusquda) && isFinite(terminoBusquda)) {
                query.where(knex.raw("a.pedido_cliente_id :: varchar"), "=", terminoBusquda).
                    orWhere("b.tercero_id", Cnts.db.LIKE, "%" + terminoBusquda + "%").
                    orWhere("c.vendedor_id", Cnts.db.LIKE, "%" + terminoBusquda + "%");
            } else {
                query.andWhere(function () {
                    this.where("b.nombre_tercero", Cnts.db.LIKE, "%" + terminoBusquda + "%").
                        orWhere("c.nombre", Cnts.db.LIKE, "%" + terminoBusquda + "%");
                });
            }
        }
        limite = limite || Cnts.db.limit;
        query.totalRegistros = 0;
        query.limit(limite).
        offset((pagina-1)*limite).
        orderBy("d.fecha", "asc");

        console.log('listaPedidosOperarioBodega :::::::::::::::::::::::::::::::::::::::::::::::', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query , true);
        return this.Glb.checkQueryAll(result);
    }

    async calcularCantidadReservadaTemporalesClientesPorFecha(empresaId, bodegaId, codigoProducto, fechaRegistroPedido){
        let sql = ` SELECT b.codigo_producto, sum(b.numero_unidades)::integer as total_reservado from ventas_ordenes_pedidos_tmp a
                INNER JOIN ventas_ordenes_pedidos_d_tmp b on b.pedido_cliente_id_tmp = a.pedido_cliente_id_tmp
                WHERE  b.codigo_producto = :1 and a.estado = '1' AND a.fecha_registro < :2 AND a.empresa_id = :3 AND a.bodega_destino = :4
                GROUP BY b.codigo_producto`;
        let query = knex.raw(sql, {1: codigoProducto, 2: fechaRegistroPedido, 3: empresaId, 4: bodegaId});
        let result = await this.Glb.builderSelectResponse(query , true);
        return this.Glb.checkQueryAll(result, null, 'total_reservado');
    }


    async actualizarDespachosPedidosCliente(numeroPedido, prefijoDocumento, numeroDocumento, transaccion = null){
        var sql = ` UPDATE ventas_ordenes_pedidos_d
                    SET cantidad_despachada = cantidad_total_despachada
                    FROM (select b.codigo_producto as codigo, sum(b.cantidad) AS cantidad_total_despachada, b.prefijo, b.numero
                        from inv_bodegas_movimiento_despachos_clientes a
                        inner join inv_bodegas_movimiento_d b on a.empresa_id =b.empresa_id and a.prefijo = b.prefijo and a.numero = b.numero
                        where a.pedido_cliente_id = :1 and a.numero = :3 and a.prefijo= :2 group by 1,3,4) c
                   where pedido_cliente_id = :1 and codigo_producto = codigo; `;
        var query = knex.raw(sql, {1: numeroPedido, 2: prefijoDocumento, 3: numeroDocumento})
        console.log('actualizarDespachosPedidosCliente :::::::::::::::::::::: ', this.Glb.sql(query));
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el despacho del pedidos cliente', null, null, transaccion);
    }


    async validacionValorProductoPedidoDespacho(docTmpId, usuarioId, numeroPedido){
        var sql = ` select DISTINCT mtd.codigo_producto, mtd.empresa_id as empresa_origen_producto, mtd.empresa_id, vopd.valor_unitario
                    from inv_bodegas_movimiento_tmp_d mtd
                    left join ventas_ordenes_pedidos_d vopd on  vopd.codigo_producto = mtd.codigo_producto and vopd.pedido_cliente_id = :1
                    where mtd.usuario_id = :2 and mtd.doc_tmp_id = :3; `;
        var query = knex.raw(sql, {1: numeroPedido, 2: usuarioId, 3: docTmpId})
        console.log('validacionValorProductoPedidoDespacho :::::::::::::::::::::: ', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'La lista de productos de la validacion del valor U esta vacia ');
    }

    async validacionCostoOrigenDestinoDespacho(docTmpId, usuarioId){
        var sql = ` select mtd.codigo_producto,
                    sum(case when mtd.empresa_id = bp.empresa_id then i.costo else 0 end) as costo_origen,
                    sum(case when mtd.empresa_id <> bp.empresa_id then i.costo else 0 end) as costo_destino,
                    sum(case when mtd.empresa_id = bp.empresa_id then i.costo_ultima_compra else 0 end) as costo_ultima_origen,
                    sum(case when mtd.empresa_id <> bp.empresa_id then i.costo_ultima_compra else 0 end) as costo_ultima_destino
                    from inv_bodegas_movimiento_tmp_d mtd
                    inner join bodegas_pedidos bp on sw_modulo = '0'
                    inner join inventarios i on i.codigo_producto = mtd.codigo_producto and bp.empresa_id = i.empresa_id
                    where mtd.usuario_id = :1 and mtd.doc_tmp_id = :2
                    group by 1; `;
        var query = knex.raw(sql,{1: usuarioId, 2: docTmpId})
        // console.log('validacionCostoOrigenDestinoDespacho :::::::::::::::::::::: ', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Se presento un error al validar el costo origen destino');
    }


    async verificarPedidoMultiple(obj){
        let query = knex('ventas_ordenes_pedido_multiple_clientes')
            .where(function () {
                if(obj.pedidoDestino)
                    this.andWhere("id_orden_pedido_destino", obj.pedidoDestino);
                if(obj.pedidoOrigen)
                    this.andWhere(" id_orden_pedido_origen", obj.pedidoOrigen);
                if(obj.pedidoFinal)
                    this.andWhere(" id_orden_pedido_final", obj.pedidoFinal);
                if(obj.swTipoPedido)
                    this.andWhere("sw_tipo_pedido", obj.swTipoPedido);
                if(!obj.pedidoDestino  && !obj.pedidoOrigen && !obj.pedidoFinal) //es una forma facil de que si no envian los datos devuelva vacio por que si no hace un select *
                    this.andWhere("id_orden_pedido_origen", -1000000);
            })
            .select('*')
            .orderBy('ventas_ordenes_pedido_multiple_clientes_id', 'desc')
            .limit(1);
        console.log('verificarPedidoMultiple :::::', query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, null, true);
    }

    async __consultarTerceroPedidoOrigen(numeroPedido, transaccion = null){
        let query = knex.select([
                'vop.tipo_id_tercero',
                'vop.tercero_id',
                'vopmc.sw_tipo_pedido',
                'vopmc.sw_estado',
                'vopmc.id_orden_cotizacion_origen',
                'vopmc.id_orden_cotizacion_destino'
            ])
            .from('ventas_ordenes_pedidos_tmp as vop')
            .innerJoin('ventas_ordenes_pedido_multiple_clientes as vopmc', function () {
                this.on('vopmc.id_orden_cotizacion_origen', 'vop.pedido_cliente_id_tmp')
                    .on('vopmc.sw_tipo_pedido', knex.raw(`'1'`))
            })
            .where('vopmc.id_orden_pedido_destino', numeroPedido);
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al consultar el tercero en el pedido origen', true, null, transaccion)
    }

    async actualizarEstadoActualPedidoCliente(obj:any, transaccion = null){
        var query = knex("ventas_ordenes_pedidos").
            where("pedido_cliente_id", obj.numero_pedido).
            update({estado_pedido: obj.estado_pedido, estado: obj.estadoEntrega});

        if (transaccion)
            query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query ,true);
        // console.log("actualizarEstadoActualPedidoCliente Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.checkQueryAll(result);
    }

    async __insertarEncabezadoPedidoClienteDuplicado(empresaPedido, centroUtilidadPedido, bodegaPedido, numeroPedido, tipoIdTercero, idTercero, transaccion = null){        var sql = `
            INSERT INTO ventas_ordenes_pedidos(
                empresa_id,
                centro_destino,
                bodega_destino,
                tipo_id_tercero,
                tercero_id,
                tipo_id_vendedor,
                vendedor_id,
                observacion,
                observacion_cartera,
                sw_aprobado_cartera,
                estado,
                estado_pedido,
                tipo_producto,
                usuario_id,
                fecha_registro,
                valor_total_cotizacion,
                pedido_multiple_farmacia,
                tipo_id_sede,
                sede_id,
                observacion_anulacion
            ) (
                select
                    '${empresaPedido}' AS empresa_id,
                    '${centroUtilidadPedido}' AS centro_destino,
                    '${bodegaPedido}' AS bodega_destino,
                    '${tipoIdTercero}' as tipo_id_tercero,
                    '${idTercero}' as tercero_id,
                    tipo_id_vendedor,
                    vendedor_id,
                    observacion,
                    observacion_cartera,
                    sw_aprobado_cartera,
                    '1' as estado,
                    '0' as estado_pedido,
                    tipo_producto,
                    usuario_id,
                    now(),
                    valor_total_cotizacion,
                    '0' as pedido_multiple_farmacia,
                    tipo_id_sede,
                    sede_id,
                    'Dusoft nuevo'
                    FROM ventas_ordenes_pedidos
                where pedido_cliente_id = :1
            ) returning pedido_cliente_id as numero_pedido `;
        let query = knex.raw(sql, {1: numeroPedido});
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insetar encabezado pedido duplicado', 'numero_pedido', null, transaccion)
    }

    async __generarDetallePedidoClienteDuplicado(empresaPedido, centroUtilidadPedido, bodegaPedido, numeroPedido, pedidoFinal, transaccion = null){
        var sql =  `INSERT INTO ventas_ordenes_pedidos_d(
            pedido_cliente_id,
            codigo_producto,
            porc_iva,
            numero_unidades,
            valor_unitario,
            usuario_id,
            fecha_registro,
            empresa_origen_producto,
            centro_utilidad_origen_producto,
            bodega_origen_producto,
            costo_unitario
        )(
            SELECT
            :1 as numero_pedido,
            a.codigo_producto,
            a.porc_iva,
            a.cantidad_despachada,
            c.valor_unitario,
            a.usuario_id,
            a.fecha_registro,
            '${empresaPedido}' AS empresa_origen_producto,
            '${centroUtilidadPedido}' AS centro_utilidad_origen_producto,
            '${bodegaPedido}' AS bodega_origen_producto,
            a.costo_unitario
            FROM ventas_ordenes_pedidos_d a
            inner join ventas_ordenes_pedido_multiple_clientes b on b.id_orden_pedido_destino = a.pedido_cliente_id and b.sw_tipo_pedido = '1'
            inner join ventas_ordenes_pedidos_d_tmp c on c.pedido_cliente_id_tmp = b.id_orden_cotizacion_origen
            and c.bodega_origen_producto = a.bodega_origen_producto and a.codigo_producto = c.codigo_producto
            WHERE pedido_cliente_id = :2 and a.cantidad_despachada > 0
        ); `;
        let query = knex.raw(sql, {1: pedidoFinal, 2: numeroPedido});
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insetar detalle pedido duplicado', 'pedido_cliente_id', null, transaccion)
    }

    async actualizarPedidoMultipleCliente(obj, transaccion = null){
        console.log('actualizarPedidoMultipleCliente ::::::::::::::::::::::', obj);

        let update;
        let where;
        let swEstado = 'cantidad_pendiente' in obj ? (obj.cantidad_pendiente > 0 ? '0' : '1') : '1';
        update = {sw_estado: swEstado, id_orden_pedido_final: obj.idOrdenPedidoFinal};
        if (obj.cotizacionOrigen !== null) {
            where = {id_orden_cotizacion_origen:  obj.cotizacionOrigen,  sw_tipo_pedido: obj.swTipoPedido };
        } else if (obj.cotizacionDestino !== null) {
            where = {id_orden_cotizacion_destino: obj.cotizacionDestino, sw_tipo_pedido: obj.swTipoPedido };
        } else {
            if(transaccion) transaccion.rollback();
            throw 'No hay parametro de orden';
        }
        var query = knex('ventas_ordenes_pedido_multiple_clientes').
                where(where).
                update(update).
                returning(['sw_tipo_pedido', 'id_orden_pedido_origen', 'id_orden_pedido_destino']);
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al consultar el tercero en el pedido origen', true, null, transaccion)
    }


    async consultarValorUnitarioCotizacionProducto(numeroPedido, codigoProducto, transaccion = null){
        let obj:any = { pedido_cliente_id_tmp: numeroPedido };
        if(codigoProducto) obj.codigo_producto = codigoProducto;

        let query = knex('ventas_ordenes_pedidos_d_tmp')
            .where(obj)
            .select(["codigo_producto", "valor_unitario"]);
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al cosnutlar el valor u  del producto en la cotizacion', null, null, transaccion)
    }

    /**
        * +Descripcion: Verifica que la cotizacion no tenga pedido
        * @param {data} any{} : numero de pedido o de cotizacion
    */
     async eliminarCotizacion(numeroCotizacion:string|number){
        let query = knex('ventas_ordenes_pedidos_tmp').where('pedido_cliente_id_tmp', numeroCotizacion).del();
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al eliminar la cotizacion');
    }

    async validarPrecioRegulado(obj, transaccion = null)
    {

        console.log("veamos el OBJ >>> ", obj);
        
        var columnas = [
            "ip.codigo_producto",
            "ip.sw_regulado",
            "i.precio_regulado",
            "i.costo "
        ]

        const query = knex
            .select(columnas)
            .from('inventarios_productos as ip')
            .innerJoin('inventarios as i', function () {
                this.on('i.codigo_producto', 'ip.codigo_producto ')
                    // .on('i.empresa_id', obj.empresaId)
                    .on(knex.raw(`i.empresa_id = '${obj.empresaId}'`))
                    .on(knex.raw("i.precio_regulado > 0"))
            })
            .where('ip.codigo_producto', obj.codigoProducto)
            .andWhere('ip.sw_regulado', '1')

        if (transaccion) query.transacting(transaccion);
        console.log("Query de validarPrecioRegulado ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });

    }



}

export default Query;
