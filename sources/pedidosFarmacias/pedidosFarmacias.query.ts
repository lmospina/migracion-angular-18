import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Stns from '../../lib/Settings';
import Cnts from '../../lib/Constants';

class Query {

    Error: Error;
    Glb: Global;
    knex: any = knex;

    constructor() {
        this.Error = new Error();
        this.Glb = new Global();
    }

    async listarPedidosPendientesByProducto(data: any){

        let sql = `select
                        distinct a.farmacia_id,
                        c.razon_social,
                        (
                        select
                            g.descripcion
                        from
                            bodegas g
                        where
                            g.empresa_id = a.farmacia_id
                            and g.centro_utilidad = a.centro_utilidad
                            and g.bodega = a.bodega) as destino,
                        a.solicitud_prod_a_bod_ppal_id as numero_pedido,
                        b.cantidad_solic as cantidad_solicitada,
                        b.cantidad_pendiente,
                        d.usuario_id,
                        d.usuario,
                        to_char(a.fecha_registro, 'dd-mm-yyyy') as fecha_registro,
                        e.justificacion_separador,
                        e.justificacion_auditor,
                        (
                        select
                            bb.nombre as nombre_responsable
                        from
                            solicitud_productos_a_bodega_principal_estado as aa
                        inner join operarios_bodega as bb on
                            aa.responsable_id = bb.operario_id
                        where
                            aa.estado in('8')
                                and aa.solicitud_prod_a_bod_ppal_id = a.solicitud_prod_a_bod_ppal_id
                            order by
                                aa.fecha_registro desc
                            limit 1 ) as nombre_auditor,
                        (
                        select
                            bb.nombre as nombre_responsable
                        from
                            solicitud_productos_a_bodega_principal_estado as aa
                        inner join operarios_bodega as bb on
                            aa.responsable_id = bb.operario_id
                        where
                            aa.estado in('1')
                                and aa.solicitud_prod_a_bod_ppal_id = a.solicitud_prod_a_bod_ppal_id
                            order by
                                aa.fecha_registro desc
                            limit 1 ) as nombre_separador
                    from
                        solicitud_productos_a_bodega_principal a
                    inner join solicitud_productos_a_bodega_principal_detalle b on
                        a.solicitud_prod_a_bod_ppal_id = b.solicitud_prod_a_bod_ppal_id
                    inner join empresas c on
                        a.farmacia_id = c.empresa_id
                    inner join system_usuarios d on
                        a.usuario_id = d.usuario_id
                    left join(
                        select
                            bb.observacion as justificacion_separador,
                            bb.justificacion_auditor,
                            aa.solicitud_prod_a_bod_ppal_id,
                            bb.codigo_producto
                        from
                            inv_bodegas_movimiento_despachos_farmacias aa
                        inner join inv_bodegas_movimiento_justificaciones_pendientes bb on
                            aa.numero = bb.numero
                            and aa.prefijo = bb.prefijo ) e on
                        e.solicitud_prod_a_bod_ppal_id = a.solicitud_prod_a_bod_ppal_id
                        and e.codigo_producto = b.codigo_producto
                    where
                        a.estado <> '11'
                        and a.empresa_destino = :1
                        and b.codigo_producto = :2
                        and b.cantidad_pendiente > 0
                        and a.bodega_destino = :3`

        let parametros = {1: data.empresaSeleccionada, 2: data.codigoProducto, 3: data.bodegaSeleccionada}

        const query_0 = knex.raw(sql, parametros)
        console.log("listarPedidosPendientesByProducto Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Glb.rawSelectResponse(query_0);

    }

    async consultarTiposUrgencia(){
        let sql = "SELECT a.* FROM solicitud_productos_a_bodega_principal_urgencia as a";
        const query = knex.raw(sql);
        return await this.Glb.builderSelectResponse(query);

    }


    async listarPedidos(data: any){
        console.log('data ::::::::::::', data);
        /*=========================================================================*/
        // Se implementa este filtro, para poder filtrar los pedidos por el estado actual
        // 0 - No Asignado
        // 1 - Asignado
        // 2 - Auditado
        // 3 - En Zona Despacho
        // 4 - Despachado
        // 5 - Despachado con Pendientes
        // 6 - separacion finalizada
        // 7 - En Auditoria
        // 8 - Auditado con Pdtes
        // 9 - En Zona con Pdtes
        /*=========================================================================*/

        // let estado = "";
        let filtro = data.filtro;
        let farmaciaId = data.empresaIdSeleccionada;
        let urgenciaId = data.urgenciaId;
        let tipoBusqueda = data.tipoBusqueda;
        let terminoBusqueda = data.terminoBusqueda;
        let fechaInicial = data.fechaInicial;
        let fechaFinal = data.fechaFinal;
        let pagina = data.paginaActual;



        // if (filtro) {
        //     if (filtro.noAsignados == 'true')
        //         estado = '0';
        //     if (filtro.asignados == 'true')
        //         estado = '1';
        //     if (filtro.auditados == 'true')
        //         estado = '2';
        //     if (filtro.enZonaDespacho == 'true')
        //         estado = '3';
        //     if (filtro.despachado == 'true')
        //         estado = '4';
        //     if (filtro.despachadoPendientes == 'true')
        //         estado = '5';
        //     if (filtro.separacionFinalizada == 'true')
        //         estado = '6';
        //     if (filtro.en_auditoria == 'true')
        //         estado = '7';
        //     if (filtro.auditadosPdtes == 'true')
        //         estado = '8';
        //     if (filtro.enZonaDespachoPdtes == 'true')
        //         estado = '9';
        //     if (filtro.porAutorizar == 'true')
        //         estado = '10';
        //     if (filtro.anulado)
        //         estado = '11';
        // }

        //Query para traer el ultimo separador del pedido
        var subQuery = knex.column([
            "bb.nombre as nombre_separador",
        ]).from("solicitud_productos_a_bodega_principal_estado as aa").
                leftJoin("operarios_bodega as bb", "aa.responsable_id", "bb.operario_id").
                where("aa.estado", "1").
                andWhere("aa.solicitud_prod_a_bod_ppal_id", "=", knex.raw("a.numero_pedido::integer")).
                orderBy("aa.fecha_registro", "desc").limit(1).as("nombre_separador");

        var columns = [
            "a.urgencia_id",
            "a.solicitud_prod_a_bod_ppal_id as numero_pedido",
            "a.farmacia_id",
            "d.empresa_id",
            "a.centro_utilidad",
            "a.bodega as bodega_id",
            "d.razon_social as nombre_farmacia",
            "c.descripcion as nombre_bodega",
            "a.usuario_id",
            "e.nombre as nombre_usuario",
            "a.estado as estado_actual_pedido",
            "taburg.descripcion as descripcion_urgencia",
            "taburg.horas_minimas as horas_minimas_urgencia",
            knex.raw("extract(day from (now() - a.fecha_registro)) as dias"),
            "taburg.icon as icono_urgencia",
            knex.raw("(select count(*) from solicitud_productos_a_bodega_principal_detalle d where d.solicitud_prod_a_bod_ppal_id = a.solicitud_prod_a_bod_ppal_id) as cant_productos"),
            knex.raw("case when a.estado = '0' then 'No Asignado' \
                        when a.estado = '1' then 'Asignado' \
                        when a.estado = '2' then 'Auditado' \
                        when a.estado = '3' then 'En Zona Despacho' \
                        when a.estado = '4' then 'Despachado' \
                        when a.estado = '5' then 'Despachado con Pendientes' \
                        when a.estado = '6' then 'Separacion Finalizada' \
                        when a.estado = '7' then 'En Auditoria'  \
                        when a.estado = '8' then 'Auditado con pdtes' \
                        when a.estado = '9' then 'En zona con pdtes'\
                        when a.estado = '10' then 'Por Autorizar'\
                        when a.estado = '11' then 'Anulado' end as descripcion_estado_actual_pedido"),
            "f.estado as estado_separacion",
            knex.raw("to_char(a.fecha_registro, 'dd-mm-yyyy') as fecha_registro"),
            "b.descripcion as nombre_centro_utilidad",
            "a.empresa_destino as empresa_origen_id",
            "a.observacion",
            "i.descripcion as descripcion_tipo_producto",
            "h.descripcion as zona",
            "a.pedido_cliente"
        ];

        var query = knex.column(columns).
                from("solicitud_productos_a_bodega_principal as a")

                .innerJoin("solicitud_productos_a_bodega_principal_urgencia as taburg", function(){
                    this.on("a.urgencia_id","taburg.urgencia_id")
                })


                .innerJoin("centros_utilidad as b", function () {
                    this.on("a.farmacia_id", "b.empresa_id").
                            on("a.centro_utilidad", "b.centro_utilidad");
                }).
                leftJoin("bodegas as c", function () {
                    this.on("c.empresa_id", "b.empresa_id").
                            on("c.centro_utilidad", "b.centro_utilidad").
                            on("a.bodega", "c.bodega");
                }).
                innerJoin("empresas as d", function () {
                    this.on("b.empresa_id", "d.empresa_id");
                }).
                innerJoin("system_usuarios as e", function () {
                    this.on("a.usuario_id", "e.usuario_id");
                }).
                leftJoin("inv_bodegas_movimiento_tmp_despachos_farmacias as f", "a.solicitud_prod_a_bod_ppal_id", "f.solicitud_prod_a_bod_ppal_id").
                leftJoin("zonas_bodegas as h", "c.zona_id", "h.id").
                leftJoin("inv_tipo_producto as i", "a.tipo_pedido", "i.tipo_producto_id").
                where(function () {
                    var _this = this;
                    this.where(function () {
                        this.where("a.farmacia_id", farmaciaId);
                    })

                    if(urgenciaId >= 0){ _this.andWhere("a.urgencia_id", urgenciaId); }
                    //this.andWhere("d.empresa_id", empresa_id_actual);
                }).andWhere('a.empresa_destino', data.empresaId)
                .andWhere(function () {

                    //filtro para el modulo de asignacion
                    if (tipoBusqueda) {

                        if (tipoBusqueda === 0) {
                            this.where(knex.raw("a.solicitud_prod_a_bod_ppal_id :: varchar"), Cnts.db.LIKE, "%" + terminoBusqueda + "%");
                        } else if (tipoBusqueda === 1) {
                            this.where(knex.raw("h.descripcion :: varchar"), Cnts.db.LIKE, "%" + terminoBusqueda + "%");
                        } else {
                            this.where(knex.raw("c.descripcion :: varchar"), Cnts.db.LIKE, "%" + terminoBusqueda + "%");
                        }


                    } else {
                        //filtros para el modulo de pedidos
                        if (filtro && data.usuario) {
                            this.where("e.nombre", Cnts.db.LIKE, "%" + terminoBusqueda + "%");
                        } else if (filtro && data.razonSocial) {
                            this.where("d.razon_social", Cnts.db.LIKE, "%" + terminoBusqueda + "%");
                        } else if (filtro && data.descripcionBodega) {
                            this.where("b.descripcion", Cnts.db.LIKE, "%" + terminoBusqueda + "%");
                        } else {
                            this.where(knex.raw("a.solicitud_prod_a_bod_ppal_id :: varchar"), Cnts.db.LIKE, "%" + terminoBusqueda + "%");
                        }
                    }

                    if (parseInt(data.estado) >= 0) {
                        this.where("a.estado", data.estado);
                    }


                    if (fechaInicial) {
                        this.where(knex.raw("a.fecha_registro between '" + fechaInicial + " 00:00:00' and '" + fechaFinal + " 23:59:59'"));
                    }
                    console.log('pagina: ', pagina);

                }).
                orderByRaw("1 DESC, 2 DESC").
                limit(Cnts.db.limit).
                offset((pagina > 0 ? pagina-1: pagina) * Cnts.db.limit).as("a");


        var queryPrincipal = knex.column([
            "a.*",
            "g.empresa_id as despacho_empresa_id",
            "g.prefijo as despacho_prefijo",
            "g.numero as despacho_numero",
            knex.raw("CASE WHEN g.numero IS NOT NULL THEN true ELSE false END as tiene_despacho"),
            subQuery
        ]).from(query).
                leftJoin("inv_bodegas_movimiento_despachos_farmacias as g", "a.numero_pedido", "g.solicitud_prod_a_bod_ppal_id ");
        let result =  await this.Glb.builderSelectResponse(queryPrincipal);

        console.log('listarPedidos ::::::::::::::', this.Glb.sql(queryPrincipal));
        return this.Glb.checkQueryAll(result);

    }


    async listarPedidosTemporales(data: any){

        let farmaciaId = data.empresaIdSeleccionada;
        let urgenciaId = data.urgenciaId;
        let pagina = data.paginaActual;
        // let estado = "";
        // let filtro = data.filtro;
        // let tipoBusqueda = data.tipoBusqueda;
        // let terminoBusqueda = data.terminoBusqueda;
        // let fechaInicial = data.fechaInicial;
        // let fechaFinal = data.fechaFinal;


        var columns = [
            "a.urgencia_id",
            "a.farmacia_id",
            "a.multiple",
            "d.empresa_id",
            "a.centro_utilidad",
            "a.bodega as bodega_id",
            "d.razon_social as nombre_farmacia",
            "c.descripcion as nombre_bodega",
            "a.usuario_id",
            "e.nombre as nombre_usuario",
            knex.raw("'0' as estado_actual_pedido"),
            "taburg.descripcion as descripcion_urgencia",
            "taburg.horas_minimas as horas_minimas_urgencia",
            "taburg.icon as icono_urgencia",
            knex.raw("'Temporal' as descripcion_estado_actual_pedido"),
            knex.raw("to_char(a.fecha_registro, 'dd-mm-yyyy') as fecha_registro"),
            "b.descripcion as nombre_centro_utilidad",
            "a.empresa_destino as empresa_origen_id",
            "a.observacion",
            "h.descripcion as zona"
        ];

        var query = knex.column(columns).
                from("solicitud_bodega_principal_aux as a")

                .innerJoin("solicitud_productos_a_bodega_principal_urgencia as taburg", function(){
                    this.on("a.urgencia_id","taburg.urgencia_id")
                })
                .innerJoin("centros_utilidad as b", function () {
                    this.on("a.farmacia_id", "b.empresa_id").
                            on("a.centro_utilidad", "b.centro_utilidad");
                }).
                leftJoin("bodegas as c", function () {
                    this.on("c.empresa_id", "b.empresa_id").
                            on("c.centro_utilidad", "b.centro_utilidad").
                            on("a.bodega", "c.bodega");
                }).
                innerJoin("empresas as d", function () {
                    this.on("b.empresa_id", "d.empresa_id");
                }).
                innerJoin("system_usuarios as e", function () {
                    this.on("a.usuario_id", "e.usuario_id");
                }).
                leftJoin("zonas_bodegas as h", "c.zona_id", "h.id").
                where('a.empresa_destino', data.empresaId).
                where('a.usuario_id', data.usuarioId).
                where(function () {
                    var _this = this;
                    this.where(function () {
                        this.where("a.farmacia_id", farmaciaId);
                    })

                    if(urgenciaId >= 0){ _this.andWhere("a.urgencia_id", urgenciaId); }
                    //this.andWhere("d.empresa_id", empresa_id_actual);
                }).
                orderByRaw("1 DESC, 2 DESC").
                limit(Cnts.db.limit).
                offset((pagina > 0 ? pagina-1: pagina) * Cnts.db.limit);

        return await this.Glb.builderSelectResponse(query);

    }

    async listarProductosFarmacia(empresaId, centroUtilidadId, bodegaId, empresaDestino, centroUtilidadDestino, bodegaDestino, tipoPedido, terminoBusqueda, tipoProductoId, tipoBusqueda, pagina, filtro, bodegasPedidos) {
        let sqlAux = "";
        let noIncluir = "";
        let parametros = {1: empresaId, 2: centroUtilidadId, 3: bodegaId, 4: empresaDestino,
            5: centroUtilidadDestino, 6: bodegaDestino, 7: "%" + terminoBusqueda + "%",8: terminoBusqueda };

        console.log('parametros ************************', parametros);

        if(terminoBusqueda == '168M0170001')//este producto en particular coincide con otro, por eso esta validacion
            parametros['7'] = terminoBusqueda;

        let sqlFiltro = "";
        let sqlFiltro2 = ""
        //let existe = bodega_id === '06' ? '03' : '06';
        let existe;
        if(bodegasPedidos.length > 1){
            bodegasPedidos.forEach(element => {
                if(element.bodega_id != bodegaId && element.centro_utilidad_id != centroUtilidadId)
                existe = element;
            })
        } else
            existe = bodegasPedidos[0];
        console.log('Existe ::::::::::::::::::::::::::', existe);

        // Se realiza este cambio para permitir buscar productos de un determiando tipo.
        if (parseInt(tipoProductoId)) {
            sqlAux = " and b.tipo_producto_id = '" + tipoProductoId + "' ";
        }



        if (tipoBusqueda === '0') {
            sqlFiltro = " and fc_descripcion_producto(a.codigo_producto) " + Cnts.db.LIKE + "  :7 ";
            sqlFiltro2 = " and fc_descripcion_producto(xa.codigo_producto) " + Cnts.db.LIKE + "  :7 ";
        } else if (tipoBusqueda === '1') {
            sqlFiltro = " and e.descripcion " + Cnts.db.LIKE + " :7 ";
            //sqlFiltro2 = " and xa.descripcion " + constants.db().LIKE + " :7 ";
        } else if (tipoBusqueda === '5') {
            sqlFiltro = " and a.codigo_producto = :8 ";
            sqlFiltro2 =   " and xa.codigo_producto = :8 ";
        } else if (tipoBusqueda === '9') {
            sqlFiltro = ` and a.codigo_producto in  (${terminoBusqueda}) `;
            sqlFiltro2 =   ` and xa.codigo_producto in (${terminoBusqueda}) `;
        }else {
            sqlFiltro = " and a.codigo_producto = :8 ";
            sqlFiltro2 = " and xa.codigo_producto = :8 "
        }

        if (filtro.pedidosNoIncluirDisponibilidad) {
            parametros['8'] = filtro.pedidosNoIncluirDisponibilidad.join();
            noIncluir = " and a.solicitud_prod_a_bod_ppal_id not in( :8 ) ";
        }

        if (filtro.existenciaCero === true) {
            sqlFiltro += " and a.existencia > 0 ";
            //sqlFiltro2 +=
        }
        /***
         * +Descripcion Campos para obtener la fecha actual
         */
        let fechaActual: any = new Date();
        let dd: any = fechaActual.getDate();
        let mm: any = fechaActual.getMonth() + 1; //hoy es 0!
        let yyyy: any = fechaActual.getFullYear();

        if (dd < 10) {
            dd = '0' + dd;
        }

        if (mm < 10) {
            mm = '0' + mm;
        }

        fechaActual = yyyy + '-' + mm + '-' + dd;

        let sql = ` b.codigo_producto,
                a.empresa_id,
                a.centro_utilidad,
                a.bodega,
                f.descripcion as descripcion_laboratorio,
                e.descripcion as descripcion_molecula,
                fc_descripcion_producto(b.codigo_producto) as nombre_producto,
                b.unidad_id,
                b.estado,
                b.codigo_invima,
                b.contenido_unidad_venta,
                b.sw_control_fecha_vencimiento,
                a.existencia_minima,
                a.existencia_maxima,
                a.existencia::integer as existencia,
                c.existencia as existencia_total,
                c.costo_anterior,
                CASE WHEN c.costo > 0 THEN ROUND(((c.precio_venta/c.costo)-1) * 100) ELSE NULL END as porcentaje_utilidad,
                c.costo_penultima_compra,
                c.costo_ultima_compra,
                c.precio_venta_anterior,
                c.precio_venta,
                c.precio_minimo,
                c.precio_maximo,
                c.sw_vende,
                c.grupo_contratacion_id,
                c.nivel_autorizacion_id,
                b.grupo_id,
                b.clase_id,
                b.subclase_id,
                (
                    CASE WHEN b.porc_iva > 0
                    THEN replace(to_char( ( (c.costo / ((b.porc_iva / 100) + 1)) ) , '9999999999999999999999999999999999999999999999999999999999999999999999999999.99'),' ','')::numeric
                    ELSE c.costo
                    END
                )as costo,
                b.tipo_producto_id,
                case when coalesce((a.existencia - coalesce(h.cantidad_total_pendiente, 0) - coalesce(0, 0))::integer, 0) < 0 then 0
                        else coalesce((a.existencia - coalesce(h.cantidad_total_pendiente, 0) - coalesce(0, 0))::integer, 0) end as disponibilidad_bodega,



                (a.existencia::integer - h.cantidad_total_pendiente::integer) as existencia_menos_ctpend,
                a.existencia::integer as existencia,
                h.cantidad_total_pendiente as col_cantidad_total_pendiente,
                i.total_solicitado as col_total_solicitado,





                        coalesce(j.existencias_farmacia, 0) as existencias_farmacia,
                b.unidad_medida,
                (select descripcion from bodegas where bodega = a.bodega and empresa_id = a.empresa_id and centro_utilidad =a.centro_utilidad) as nombre_bodega,
                case when exists(select * from existencias_bodegas where empresa_id='${empresaId}' and centro_utilidad='${centroUtilidadId}' and bodega='${bodegaId}' and codigo_producto=a.codigo_producto) then 1 else 0 end as existe_producto_bodega_actual,
                b.sw_regulado,
                c.precio_regulado,
                case when exists(select * from inventarios where empresa_id='${existe.empresa_id}' and costo > 0 and costo_ultima_compra > 0 and codigo_producto=a.codigo_producto) then true else false end as costo_contraria,
                case when c.costo_ultima_compra <= 0 or c.costo <= 0 then false else true end tiene_costos,
                0 as cantidad_solicitada
                from existencias_bodegas a
                inner join inventarios_productos b on a.codigo_producto = b.codigo_producto
                inner join inventarios c on b.codigo_producto = c.codigo_producto and a.empresa_id = c.empresa_id
                inner join inv_tipo_producto d ON b.tipo_producto_id = d.tipo_producto_id
                inner join inv_subclases_inventarios e ON b.grupo_id = e.grupo_id and b.clase_id = e.clase_id and b.subclase_id = e.subclase_id
                inner join inv_clases_inventarios f ON e.grupo_id = f.grupo_id and e.clase_id = f.clase_id
                left join (
            select aa.empresa_id, aa.codigo_producto, sum(aa.cantidad_total_pendiente) as cantidad_total_pendiente
                    from(
                        select a.empresa_destino as empresa_id,  b.codigo_producto, SUM( b.cantidad_pendiente) AS cantidad_total_pendiente
                        from inventarios_productos as xa
                        inner join
                        solicitud_productos_a_bodega_principal_detalle b
                        on xa.codigo_producto = b.codigo_producto
                        INNER JOIN
                        solicitud_productos_a_bodega_principal a
                        ON a.solicitud_prod_a_bod_ppal_id = b.solicitud_prod_a_bod_ppal_id
                        left join autorizaciones_productos_pedidos app on a.solicitud_prod_a_bod_ppal_id  = app.pedido_id  and app.tipo_pedido = '1' and b.codigo_producto  = app.codigo_producto and app.estado = '2'
                        where a.estado <> '11' and b.cantidad_pendiente > 0  and a.bodega_destino = :3 AND  autorizaciones_productos_pedidos_id  is null
                        ${sqlFiltro2}
                        group by 1, 2
                        union all
                        SELECT
                        a.empresa_id, b.codigo_producto, SUM((b.numero_unidades - b.cantidad_despachada)) as cantidad_total_pendiente
                        FROM ventas_ordenes_pedidos a
                        inner join ventas_ordenes_pedidos_d b ON a.pedido_cliente_id = b.pedido_cliente_id
                        left join autorizaciones_productos_pedidos app on a.pedido_cliente_id  = app.pedido_id  and app.tipo_pedido = '0' and b.codigo_producto  = app.codigo_producto and app.estado = '2'
                        where (b.numero_unidades - b.cantidad_despachada) > 0 and a.estado = '1' and a.bodega_destino = :3 AND autorizaciones_productos_pedidos_id   is null
                        GROUP BY 1, 2


                        union all



                        select
                                b.empresa_origen_producto as empresa_id,
                                b.codigo_producto,
                                SUM( b.cantidad_solic) AS cantidad_total_pendiente
                                from
                                inventarios_productos as xa
                                inner join
                                solicitud_pro_a_bod_prpal_tmp b
                                on xa.codigo_producto = b.codigo_producto
                                where
                                b.cantidad_solic > 0
                                and b.bodega_origen_producto = :3
                                ${sqlFiltro2}
                                group by
                                1,
                                2





                        union all




                        select
                                b.empresa_origen_producto as empresa_id,
                                b.codigo_producto,
                                SUM( b.numero_unidades) AS cantidad_total_pendiente
                                from
                                inventarios_productos as xa
                                inner join
                                ventas_ordenes_pedidos_d_tmp b
                                on xa.codigo_producto = b.codigo_producto
                                inner join ventas_ordenes_pedidos_tmp as vopt on
                                    vopt.pedido_cliente_id_tmp = b.pedido_cliente_id_tmp and
                                    vopt.estado not in ('0', '2', '4', '5', '3')
                                where
                                b.sw_cotizacion_destino = 0 and
                                b.numero_unidades > 0
                                and b.bodega_origen_producto = :3
                                ${sqlFiltro2}
                                group by
                                1,
                                2










                    ) aa group by 1,2
        ) h on (a.empresa_id = h.empresa_id) and c.codigo_producto = h.codigo_producto
                left join(
                SELECT aa.empresa_id, aa.codigo_producto,  SUM(aa.total_reservado) as total_solicitado FROM(
                        select b.codigo_producto, a.empresa_destino as empresa_id, SUM(cantidad_solic)::integer as total_reservado
                        from  solicitud_bodega_principal_aux a
                        inner join solicitud_pro_a_bod_prpal_tmp b on a.farmacia_id = b.farmacia_id and a.centro_utilidad = b.centro_utilidad and a.bodega = b.bodega and a.usuario_id = b.usuario_id
            where
                b.bodega = :3
                        group by 1,2
                        union
                        SELECT b.codigo_producto, a.empresa_id,  sum(b.numero_unidades)::integer as total_reservado from ventas_ordenes_pedidos_tmp a
                        LEFT JOIN ventas_ordenes_pedidos_d_tmp b on b.pedido_cliente_id_tmp = a.pedido_cliente_id_tmp
                        WHERE  a.estado NOT IN ('0','2','5') and a.bodega_destino = :3
                        GROUP BY 1,2
                    ) aa group by 1,2
                ) i on (a.empresa_id = i.empresa_id) and i.codigo_producto = c.codigo_producto
                left join (
                    select
                    a.codigo_producto,
                    a.existencia::integer as existencias_farmacia
                    from existencias_bodegas a
                    where a.empresa_id= :4 and a.centro_utilidad = :5 and a.bodega = :6
                    ORDER BY 1 ASC
                ) j on j.codigo_producto = c.codigo_producto
                where a.empresa_id= :1 and a.centro_utilidad = :2 and a.bodega = :3  ${sqlAux}  ${sqlFiltro}`;


        if (!terminoBusqueda) {
            sql = 'b.codigo_producto from inventarios_productos as b where b.codigo_producto=null ';
        }

        let query = knex.select(knex.raw(sql, parametros)).
                // limit(Cnts.db.limit).
                // offset((pagina - 1) * Cnts.db.limit).
                orderBy("b.codigo_producto", "ASC");
        console.log('listarProductosFarmacia :::::::::::::::::::', this.Glb.sql(query));
        return await this.Glb.builderSelectResponse(query);
    }



    // async listarProductosFarmaciaTwo(empresaId, centroUtilidadId, bodegaId, empresaDestino, centroUtilidadDestino, bodegaDestino, tipoPedido, terminoBusqueda, tipoProductoId, tipoBusqueda, pagina, filtro) {
    //     let sqlAux = "";
    //     let noIncluir = "";
    //     let parametros = {4: empresaDestino,
    //         5: centroUtilidadDestino, 6: bodegaDestino, 7: "%" + terminoBusqueda + "%",8: terminoBusqueda };

    //     let bodegasPedidos = "inner join bodegas_pedidos as bpe on bpe.sw_modulo = '0' ";
    //     if(tipoPedido == '0'){
    //         let bodsPedidos:any = await this.listaBodegasPedidos({sw_modulo: '0'})
    //         let bdg = bodsPedidos.find(item => item.empresa_id == empresaId && item.centro_utilidad_id == centroUtilidadId && item.bodega_id == bodegaId)
    //         if(!bdg) throw {msg: 'No se identifico la bodega individual'}
    //         bodegasPedidos += ` and bpe.orden = '${bdg.orden} '`;
    //     }

    //     console.log('parametros ************************',bodegasPedidos, parametros);

    //     if(terminoBusqueda == '168M0170001')//este producto en particular coincide con otro, por eso esta validacion
    //         parametros['7'] = terminoBusqueda;

    //     let sqlFiltro = "";
    //     let sqlFiltro2 = ""
    //     //let existe = bodega_id === '06' ? '03' : '06';
    //     let existe;

    //     // Se realiza este cambio para permitir buscar productos de un determiando tipo.
    //     if (parseInt(tipoProductoId)) {
    //         sqlAux = " and b.tipo_producto_id = '" + tipoProductoId + "' ";
    //     }



    //     if (tipoBusqueda === '0') {
    //         sqlFiltro = " and fc_descripcion_producto(a.codigo_producto) " + Cnts.db.LIKE + "  :7 ";
    //         sqlFiltro2 = " and fc_descripcion_producto(xa.codigo_producto) " + Cnts.db.LIKE + "  :7 ";
    //     } else if (tipoBusqueda === '1') {
    //         sqlFiltro = " and e.descripcion " + Cnts.db.LIKE + " :7 ";
    //         //sqlFiltro2 = " and xa.descripcion " + constants.db().LIKE + " :7 ";
    //     } else if (tipoBusqueda === '5') {
    //         sqlFiltro = " and a.codigo_producto = :8 ";
    //         sqlFiltro2 =   " and xa.codigo_producto = :8 ";
    //     } else {
    //         sqlFiltro = " and a.codigo_producto " + Cnts.db.LIKE + " :7 ";
    //         sqlFiltro2 = " and xa.codigo_producto " + Cnts.db.LIKE + " :7 "
    //     }

    //     if (filtro.pedidosNoIncluirDisponibilidad) {
    //         parametros['8'] = filtro.pedidosNoIncluirDisponibilidad.join();
    //         noIncluir = " and a.solicitud_prod_a_bod_ppal_id not in( :8 ) ";
    //     }

    //     if (filtro.existenciaCero === true) {
    //         sqlFiltro += " and a.existencia > 0 ";
    //         //sqlFiltro2 +=
    //     }
    //     /***
    //      * +Descripcion Campos para obtener la fecha actual
    //      */
    //     let fechaActual: any = new Date();
    //     let dd: any = fechaActual.getDate();
    //     let mm: any = fechaActual.getMonth() + 1; //hoy es 0!
    //     let yyyy: any = fechaActual.getFullYear();

    //     if (dd < 10) {
    //         dd = '0' + dd;
    //     }

    //     if (mm < 10) {
    //         mm = '0' + mm;
    //     }

    //     fechaActual = yyyy + '-' + mm + '-' + dd;

    //     let sql = " b.codigo_producto,\
    //                 a.empresa_id,\
    //                 a.centro_utilidad,\
    //                 a.bodega,\
    //                 f.descripcion as descripcion_laboratorio,\
    //                 e.descripcion as descripcion_molecula,\
    //                 fc_descripcion_producto(b.codigo_producto) as nombre_producto,\
    //                 b.unidad_id,\
    //                 b.estado,\
    //                 b.codigo_invima,\
    //                 b.contenido_unidad_venta,\
    //                 b.sw_control_fecha_vencimiento,\
    //                 a.existencia_minima,\
    //                 a.existencia_maxima,\
    //                 a.existencia::integer as existencia,\
    //                 c.existencia as existencia_total,\
    //                 c.costo_anterior,\
    //                 CASE WHEN c.costo > 0 THEN ROUND(((c.precio_venta/c.costo)-1) * 100) ELSE NULL END as porcentaje_utilidad,\
    //                 c.costo_penultima_compra,\
    //                 c.costo_ultima_compra,\
    //                 c.precio_venta_anterior,\
    //                 c.precio_venta,\
    //                 c.precio_minimo,\
    //                 c.precio_maximo,\
    //                 c.sw_vende,\
    //                 c.grupo_contratacion_id,\
    //                 c.nivel_autorizacion_id,\
    //                 b.grupo_id,\
    //                 b.clase_id,\
    //                 b.subclase_id,\
    //                 (\
    //                     CASE WHEN b.porc_iva > 0\
    //                     THEN replace(to_char( ( (c.costo / ((b.porc_iva / 100) + 1)) ) , '9999999999999999999999999999999999999999999999999999999999999999999999999999.99'),' ','')::numeric\
    //                     ELSE c.costo\
    //                     END\
    //                 )as costo,\
    //                 b.tipo_producto_id,\
    //                 case when coalesce((a.existencia - coalesce(h.cantidad_total_pendiente, 0) - coalesce(0, 0))::integer, 0) < 0 then 0\
    //                         else coalesce((a.existencia - coalesce(h.cantidad_total_pendiente, 0) - coalesce(0, 0))::integer, 0) end as disponibilidad_bodega,\
    //                         \
    //                         \
    //                         \
    //                 (a.existencia::integer - h.cantidad_total_pendiente::integer) as existencia_menos_ctpend,\
    //                 a.existencia::integer as existencia,\
    //                 h.cantidad_total_pendiente as col_cantidad_total_pendiente,\
    //                 i.total_solicitado as col_total_solicitado,\
    //                 \
    //                 \
    //                 \
    //                 \
    //                 \
    //                         coalesce(j.existencias_farmacia, 0) as existencias_farmacia,\
    //                 b.unidad_medida,\
    //                 (select descripcion from bodegas where bodega = a.bodega and empresa_id = a.empresa_id and centro_utilidad =a.centro_utilidad) as nombre_bodega,\
    //                 case when exists(select * from existencias_bodegas x inner join bodegas_pedidos z on z.sw_modulo = '0' and z.empresa_id <> bpe.empresa_id  and z.centro_utilidad <> bpe.centro_utilidad and z.bodega <> bpe.bodega where x.empresa_id=z.empresa_id and x.centro_utilidad=z.centro_utilidad and x.bodega=z.bodega and x.codigo_producto=a.codigo_producto) then 1 else 0 end as existe_producto_bodega_actual,\
    //                 b.sw_regulado,\
    //                 c.precio_regulado\
    //                 from existencias_bodegas a\
    //                 " + bodegasPedidos + " and bpe.empresa_id = a.empresa_id and bpe.centro_utilidad = a.centro_utilidad and bpe.bodega = a.bodega\
    //                 inner join inventarios_productos b on a.codigo_producto = b.codigo_producto\
    //                 inner join inventarios c on b.codigo_producto = c.codigo_producto and a.empresa_id = c.empresa_id\
    //                 inner join inv_tipo_producto d ON b.tipo_producto_id = d.tipo_producto_id\
    //                 inner join inv_subclases_inventarios e ON b.grupo_id = e.grupo_id and b.clase_id = e.clase_id and b.subclase_id = e.subclase_id\
    //                 inner join inv_clases_inventarios f ON e.grupo_id = f.grupo_id and e.clase_id = f.clase_id\
    //                 left join (\
    //             select aa.empresa_id, aa.codigo_producto, sum(aa.cantidad_total_pendiente) as cantidad_total_pendiente\
    //                     from(\
    //                         select a.empresa_destino as empresa_id,  b.codigo_producto, SUM( b.cantidad_pendiente) AS cantidad_total_pendiente\
    //                         from inventarios_productos as xa\
    //                         " + bodegasPedidos + "\
    //                         inner join\
    //                         solicitud_productos_a_bodega_principal_detalle b \
    //                         on xa.codigo_producto = b.codigo_producto\
    //                         INNER JOIN\
    //                         solicitud_productos_a_bodega_principal a\
    //                         ON a.solicitud_prod_a_bod_ppal_id = b.solicitud_prod_a_bod_ppal_id\
    //                         left join autorizaciones_productos_pedidos app on a.solicitud_prod_a_bod_ppal_id  = app.pedido_id  and app.tipo_pedido = '1' and b.codigo_producto  = app.codigo_producto and app.estado = '2'\
    //                         where a.estado <> '11' and b.cantidad_pendiente > 0  and a.bodega_destino = bpe.bodega AND   autorizaciones_productos_pedidos_id  is null"
    //                         + sqlFiltro2 + "\
    //                         group by 1, 2\
    //                         union all\
    //                         SELECT\
    //                         a.empresa_id, b.codigo_producto, SUM((b.numero_unidades - b.cantidad_despachada)) as cantidad_total_pendiente\
    //                         FROM ventas_ordenes_pedidos a\
    //                         " + bodegasPedidos + "\
    //                         inner join ventas_ordenes_pedidos_d b ON a.pedido_cliente_id = b.pedido_cliente_id\
    //                         left join autorizaciones_productos_pedidos app on a.pedido_cliente_id  = app.pedido_id  and app.tipo_pedido = '0' and b.codigo_producto  = app.codigo_producto and app.estado = '2'\
    //                         where (b.numero_unidades - b.cantidad_despachada) > 0 and a.estado = '1' and a.bodega_destino = bpe.bodega AND autorizaciones_productos_pedidos_id    is null\
    //                         GROUP BY 1, 2\
    //                         \
    //                         \
    //                         union all\
    //                         \
    //                         \
    //                         \
    //                         select\
    //                                 b.empresa_origen_producto as empresa_id,\
    //                                 b.codigo_producto,\
    //                                 SUM( b.cantidad_solic) AS cantidad_total_pendiente \
    //                                 from\
    //                                 inventarios_productos as xa                  \
    //                                 " + bodegasPedidos + "\
    //                                 inner join\
    //                                 solicitud_pro_a_bod_prpal_tmp b \
    //                                 on xa.codigo_producto = b.codigo_producto \
    //                                 where \
    //                                 b.cantidad_solic > 0  \
    //                                 and b.bodega_origen_producto = bpe.bodega  "
    //                                 + sqlFiltro2 + "\
    //                                 group by\
    //                                 1,\
    //                                 2   \
    //                                 \
    //                                 \
    //                                 \
    //                                 \
    //                                 \
    //                         union all\
    //                         \
    //                         \
    //                         \
    //                         \
    //                         select\
    //                                 b.empresa_origen_producto as empresa_id,\
    //                                 b.codigo_producto,\
    //                                 SUM( b.numero_unidades) AS cantidad_total_pendiente \
    //                                 from\
    //                                 inventarios_productos as xa\
    //                                 " + bodegasPedidos + "\
    //                                 inner join\
    //                                 ventas_ordenes_pedidos_d_tmp b\
    //                                 on xa.codigo_producto = b.codigo_producto\
    //                                 inner join ventas_ordenes_pedidos_tmp as vopt on\
    //                                     vopt.pedido_cliente_id_tmp = b.pedido_cliente_id_tmp and\
    //                                     vopt.estado not in ('0', '2', '4', '5', '3')\
    //                                 where\
    //                                 b.sw_cotizacion_destino = 0 and\
    //                                 b.numero_unidades > 0  \
    //                                 and b.bodega_origen_producto = bpe.bodega  "
    //                                 + sqlFiltro2 + "\
    //                                 group by\
    //                                 1,\
    //                                 2   \
    //                                 \
    //                                 \
    //                                 \
    //                                 \
    //                                 \
    //                                 \
    //                                 \
    //                                 \
    //                                 \
    //                                 \
    //                     ) aa group by 1,2\
    //         ) h on (a.empresa_id = h.empresa_id) and c.codigo_producto = h.codigo_producto\
    //                 left join(\
    //                 SELECT aa.empresa_id, aa.codigo_producto,  SUM(aa.total_reservado) as total_solicitado FROM(\
    //                         select b.codigo_producto, a.empresa_destino as empresa_id, SUM(cantidad_solic)::integer as total_reservado\
    //                         from  solicitud_bodega_principal_aux a\
    //                         " + bodegasPedidos + "\
    //                         inner join solicitud_pro_a_bod_prpal_tmp b on a.farmacia_id = b.farmacia_id and a.centro_utilidad = b.centro_utilidad and a.bodega = b.bodega and a.usuario_id = b.usuario_id\
    //             where\
    //                 b.bodega = bpe.bodega\
    //                         group by 1,2\
    //                         union\
    //                         SELECT b.codigo_producto, a.empresa_id,  sum(b.numero_unidades)::integer as total_reservado from ventas_ordenes_pedidos_tmp a\
    //                         " + bodegasPedidos + "\
    //                         LEFT JOIN ventas_ordenes_pedidos_d_tmp b on b.pedido_cliente_id_tmp = a.pedido_cliente_id_tmp\
    //                         WHERE  a.estado NOT IN ('0','2','5') and a.bodega_destino = bpe.bodega\
    //                         GROUP BY 1,2\
    //                     ) aa group by 1,2\
    //                 ) i on (a.empresa_id = i.empresa_id) and i.codigo_producto = c.codigo_producto\
    //                 left join (\
    //                     select\
    //                     a.codigo_producto,\
    //                     a.existencia::integer as existencias_farmacia\
    //                     from existencias_bodegas a\
    //                     where a.empresa_id= :4 and a.centro_utilidad = :5 and a.bodega = :6 \
    //                     ORDER BY 1 ASC \
    //                 ) j on j.codigo_producto = c.codigo_producto\
    //                 where true " + sqlAux + sqlFiltro;


    //     if (!terminoBusqueda) {
    //         sql = 'b.codigo_producto from inventarios_productos as b where b.codigo_producto=null ';
    //     }
    //     console.log('parametros ************', parametros);

    //     let query = knex.select(knex.raw(sql, parametros)).
    //             limit(Cnts.db.limit).
    //             offset((pagina - 1) * Cnts.db.limit).orderBy("b.codigo_producto", "ASC").orderBy(knex.raw("40"));
    //     console.log('listar_farmacia', this.Glb.sql(query));
    //     return await this.Glb.builderSelectResponse(query);
    // }


    async buscarUsuarioBloqueo(codigoTemporal){
        console.log('buscarUsuarioBloqueo *******************************************', codigoTemporal);
        var sql = ` SELECT b.nombre, b.usuario_id
                FROM solicitud_pro_a_bod_prpal_tmp a
                INNER JOIN system_usuarios b ON a.usuario_id = b.usuario_id
                WHERE (a.soli_a_bod_prpal_tmp_id, a.usuario_id) in (${codigoTemporal})`;
        const query = knex.raw(sql);
        console.log('buscarUsuarioBloqueo', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }


    async existeRegistroEncabezadoTemporal(farmaciaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, usuarioId: string){
        let sql = `SELECT COUNT(farmacia_id) as cantidad_registros  FROM solicitud_Bodega_principal_aux WHERE
                    farmacia_id = :1 and centro_utilidad = :2 and bodega = :3 and usuario_id = :4`;
        const query = knex.raw(sql, {1: farmaciaDestino, 2: centroUtilidadDestino, 3: bodegaDestino, 4: usuarioId});
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, null, 'cantidad_registros');
    }


    async insertarPedidoFarmaciaTemporal(farmaciaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, empresaOrigen: string, centroUtilidadOrigen: string, bodegaOrigen: string, observacion: string, urgenciaId: string, tipo: number, usuarioId: string, transaccion = null){
        let sql = ` INSERT INTO solicitud_Bodega_principal_aux ( farmacia_id, centro_utilidad, bodega, empresa_destino, centro_destino, bogega_destino, observacion, usuario_id, urgencia_id , multiple)
        VALUES( :1, :2, :3, :4, :5, :6, :7, :8, :9, :10 );`;
        let query = knex.raw(sql, {1: farmaciaDestino, 2: centroUtilidadDestino, 3: bodegaDestino, 4: empresaOrigen, 5: centroUtilidadOrigen,6: bodegaOrigen, 7: observacion, 8: usuarioId, 9: urgenciaId, 10: tipo});
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Se ha presentado un error al insertar el temporal farmacia.', null, null, transaccion);
    }

    async actualizarRegistroEncabezadoTemporal(farmaciaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, observacion: string, urgenciaId: string, usuarioId: string, transaccion = null){
        let sql = `UPDATE solicitud_Bodega_principal_aux SET observacion = :5, urgencia_id = :6 WHERE
               farmacia_id = :1 and centro_utilidad = :2 and bodega = :3 and usuario_id = :4`;
        let query = knex.raw(sql, {1: farmaciaDestino, 2: centroUtilidadDestino, 3: bodegaDestino, 4: usuarioId, 5: observacion, 6: urgenciaId});
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Se ha presentado un error al actualizar el temporal farmacia.', null, null, transaccion);
    }

    async insertarDetallePedidoFarmaciaTemporal(numeroPedido: string, farmaciaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, cantidadSolicitada: number,  usuarioId: string, producto: any){
        let sql = " INSERT INTO solicitud_pro_a_bod_prpal_tmp ( soli_a_bod_prpal_tmp_id, farmacia_id, centro_utilidad, bodega, codigo_producto, cantidad_solic, \
            tipo_producto, cantidad_pendiente, usuario_id,empresa_origen_producto,centro_utilidad_origen_producto,bodega_origen_producto,nombre_bodega) \
            VALUES ( :1, :2, :3, :4, :5, :6, :7, :8, :9 , :10, :11, :12 , :13);";

        let query = knex.raw(sql, {1: numeroPedido, 2: farmaciaDestino, 3: centroUtilidadDestino, 4: bodegaDestino, 5: producto.codigo_producto,
                6: cantidadSolicitada, 7: producto.tipo_producto_id, 8: 0, 9: usuarioId, 10: producto.empresa_id,
                11: producto.centro_utilidad, 12: producto.bodega, 13: producto.nombre_bodega});
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Se ha presentado un error al guardar el producto en el termporal.');
    }

    /**
        * Descripcion: Consulta si ya hay un pedido temporal en la farmacia
        * @return {response {error: bool, payload: any[]}}
    */
     async consultarPedidoFarmaciaTemporal(farmaciaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, usuarioId: string) {
        let sql = " SELECT farmacia_id, centro_utilidad, bodega, empresa_destino, centro_destino, bogega_destino as bodega_destino, observacion, usuario_id, urgencia_id, multiple::int\
                FROM solicitud_Bodega_principal_aux\
                WHERE farmacia_id = :1 and centro_utilidad = :2 and bodega = :3 and usuario_id = :4";

        let query = knex.raw(sql, {1: farmaciaDestino, 2: centroUtilidadDestino, 3: bodegaDestino, 4: usuarioId})
        console.log("consultarPedidoFarmaciaTemporal Query ---------------------------------- ", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }


    /**
        * Descripcion: Consulta si ya hay un pedido temporal en la farmacia
        * @return {response {error: bool, payload: any[]}}
    */
    async listarDetallePedidoTemporal(farmaciaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, usuarioId: string) {
        var sql = "SELECT codigo_producto, fc_descripcion_producto(codigo_producto) as descripcion_producto, cantidad_solic::integer as cantidad_solicitada, cantidad_pendiente, 0 as cantidad_solic, tipo_producto as tipo_producto_id,\
                empresa_origen_producto,centro_utilidad_origen_producto,bodega_origen_producto,nombre_bodega\
               FROM solicitud_pro_a_bod_prpal_tmp WHERE farmacia_id = :1 and centro_utilidad = :2 and bodega = :3 and usuario_id = :4 order by cantidad_pendiente asc";
        let query = knex.raw(sql, {1: farmaciaDestino, 2: centroUtilidadDestino, 3: bodegaDestino, 4: usuarioId});
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }


    /**
        * Descripcion: Elimina un producto del pedido temporal
        * @return {response {error: bool, payload: any[]}}
    */
     async eliminarRegistroDetalleTemporal(codigoProducto: string, farmaciaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, empresaOrigenProducto: string, centroUtilidadOrigenProducto: string, bodegaOrigenProducto: string, usuarioId: string) {
        let sql = ` DELETE FROM solicitud_pro_a_bod_prpal_tmp
                    WHERE farmacia_id = :1 and centro_utilidad = :2 and bodega = :3 and codigo_producto = :4 and usuario_id = :5 and empresa_origen_producto = :6 and  centro_utilidad_origen_producto = :7 and bodega_origen_producto = :8`;
        let query = knex.raw(sql, {1: farmaciaDestino, 2: centroUtilidadDestino, 3: bodegaDestino, 4: codigoProducto, 5: usuarioId, 6: empresaOrigenProducto, 7: centroUtilidadOrigenProducto, 8: bodegaOrigenProducto});
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el producto del temporal');
    }


    /**
        * Descripcion: Actualiza la observacion de la cabecera del temporal
        * @return {response {error: bool, payload: any[]}}
    */
     async actualizarCabeceraTemporal(observacion: string, farmaciaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, empresaOrigenProducto: string, centroUtilidadOrigenProducto: string, bodegaOrigenProducto: string, usuarioId: string) {
        let sql = ` UPDATE solicitud_bodega_principal_aux SET observacion = :1
                    WHERE farmacia_id = :2 and centro_utilidad = :3 and bodega = :4 and usuario_id = :5 and empresa_destino = :6 and  centro_destino = :7 and   bogega_destino = :8`;
        let query = knex.raw(sql, {1: observacion, 2: farmaciaDestino, 3: centroUtilidadDestino, 4: bodegaDestino, 5: usuarioId, 6: empresaOrigenProducto, 7: centroUtilidadOrigenProducto, 8: bodegaOrigenProducto});
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el temporal');
    }


    /**
        * Descripcion: Elimina un temporal de farmacia
        * @return {response {error: bool, payload: any[]}}
    */
     async eliminarDetalleTemporalCompleto(farmaciaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, usuarioId: string, transaccion = null) {
        var sql = "DELETE FROM solicitud_pro_a_bod_prpal_tmp WHERE farmacia_id = :1 and centro_utilidad = :2 and bodega = :3 and usuario_id = :4";
        let query = knex.raw(sql, {1: farmaciaDestino, 2: centroUtilidadDestino, 3: bodegaDestino, 4: usuarioId})
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, false , transaccion);
        console.log('result ::::::::::::::::::::::::::::::::::::::::::', result);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el detalle del temporal temporal', null, null, transaccion);
    }

    /**
        * Descripcion: Elimina un temporal de farmacia
        * @return {response {error: bool, payload: any[]}}
    */
     async eliminarRegistroEncabezadoTemporal(farmaciaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, usuarioId: string, transaccion = null) {
        let sql = "DELETE FROM solicitud_Bodega_principal_aux WHERE farmacia_id = :1 and centro_utilidad = :2 and bodega = :3 and usuario_id = :4";
        let query = knex.raw(sql, {1: farmaciaDestino, 2: centroUtilidadDestino, 3: bodegaDestino, 4: usuarioId})
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, false , transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el temporal', null, null, transaccion);
    }

    /**
        * Descripcion: Elimina un temporal de farmacia
        * @return {response {error: bool, payload: any[]}}
    */
     async insertarPedidoFarmacia(farmaciaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, empresaId: string, centroUtilidadId: string, bodegaId: string, observacion: string, pedidoCliente: string, tipoProductoId: string, urgenciaId: string, usuarioId: string, transaccion = null) {
        let sql = ` INSERT INTO solicitud_productos_a_bodega_principal(farmacia_id, centro_utilidad, bodega, observacion, usuario_id, fecha_registro, empresa_destino, centro_destino,
                    bodega_destino, sw_despacho, estado, tipo_pedido, pedido_cliente, urgencia_id)
                    SELECT farmacia_id, centro_utilidad, bodega, :5, usuario_id, CURRENT_TIMESTAMP, empresa_destino, centro_destino, bogega_destino, 0, 0, :6, :7, urgencia_id from solicitud_Bodega_principal_aux
                    WHERE farmacia_id = :1 and centro_utilidad = :2 and bodega = :3 and usuario_id = :4 and empresa_destino = :9 and centro_destino = :10 and bogega_destino = :11
                    RETURNING solicitud_prod_a_bod_ppal_id`;

        let query = knex.raw(sql, {1: farmaciaDestino, 2: centroUtilidadDestino, 3: bodegaDestino, 4: usuarioId, 5: observacion || "", 6: tipoProductoId, 7: pedidoCliente, 8: urgenciaId, 9: empresaId, 10: centroUtilidadId, 11: bodegaId});
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query ,true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al crear el pedido farmacia', 'solicitud_prod_a_bod_ppal_id', null, transaccion);
    }


    // asignarResponsablesPedidos

    /**
        * Descripcion: Consulta si esta registrado el estado
        * @return {response {error: bool, payload: any[]}}
    */
     async consultarEstadosPedidoFarmacia(numeroPedido: string, estadoPedido: string, transaccion = null) {
        let query = knex.column("*").
            from("solicitud_productos_a_bodega_principal_estado as a").
            where("a.solicitud_prod_a_bod_ppal_id", numeroPedido).
            andWhere("a.estado", estadoPedido).
            whereRaw("(a.sw_terminado is null or a.sw_terminado = '0')");
        console.log('consultarEstadosPedidoFarmacia', this.Glb.sql(query));
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, false, transaccion);
        return this.Glb.checkQueryAll(result, null, null, null, transaccion);
    }


    /**
        * Descripcion: Actualiza la observacion de la cabecera del temporal
        * @return {response {error: bool, payload: any[]}}
    */
     async actualizarResponsablesPedidos(numeroPedido: string, estadoPedido: string, responsable: string, usuarioId: string, transaccion = null) {
        let resp;
        if(estadoPedido == '1' && responsable !== null){
             resp = responsable;
        }else{
            resp = (estadoPedido == '1' || estadoPedido == '2' || estadoPedido == '6' || estadoPedido == '7') ? knex.raw(`(SELECT operario_id FROM operarios_bodega WHERE usuario_id = ${usuarioId} LIMIT 1)`) : null;
        }
        var query = knex("solicitud_productos_a_bodega_principal_estado").
                where("solicitud_prod_a_bod_ppal_id", numeroPedido).
                andWhere("estado", estadoPedido).
                whereRaw("(sw_terminado is null or sw_terminado = '0')").
                returning('solicitud_prod_a_bod_ppal_est_id').
                update({responsable_id: resp, fecha: 'NOW()', usuario_id: usuarioId});
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, false, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el responsable del pedido', null, null, transaccion);
    }

    /**
        * Descripcion: Actualiza la observacion de la cabecera del temporal
        * @return {response {error: bool, payload: any[]}}
    */
     async insertarResponsablesPedidos(numeroPedido: string, estadoPedido: string, responsable: string, usuarioId: string, transaccion = null) {
        let resp;
        if(estadoPedido == '1' && responsable !== null){
             resp = responsable;
        }else{
            resp = (estadoPedido == '1' || estadoPedido == '2' || estadoPedido == '6' || estadoPedido == '7') ? knex.raw(`(SELECT operario_id FROM operarios_bodega WHERE usuario_id = ${usuarioId} LIMIT 1)`) : null;
        }
        var query = knex("solicitud_productos_a_bodega_principal_estado").
                where("solicitud_prod_a_bod_ppal_id", numeroPedido).
                andWhere("estado", estadoPedido).
                whereRaw("(sw_terminado is null or sw_terminado = '0')").
                returning('solicitud_prod_a_bod_ppal_est_id').
                update({responsable_id: resp, fecha: 'NOW()', usuario_id: usuarioId});
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, false, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el responsable del pedido', null, null, transaccion);
    }



    /**
        * Descripcion: Elimina un temporal de farmacia
        * @return {response {error: bool, payload: any[]}}
    */
     async insertarResponsablesPedidoFarmacia(numeroPedido: string, estadoPedido: string, responsable: string, usuarioId: string, transaccion = null) {
        let resp = (responsable === '0') ? `(SELECT operario_id FROM operarios_bodega WHERE usuario_id = '${usuarioId}' LIMIT 1)` : `${responsable}`;
        let sql = ` INSERT INTO
                        solicitud_productos_a_bodega_principal_estado (estado, fecha, responsable_id, solicitud_prod_a_bod_ppal_id, usuario_id)
                    VALUES
                        ('${estadoPedido}', 'now()', ${resp}, '${numeroPedido}', '${usuarioId}')
                    RETURNING
                        solicitud_prod_a_bod_ppal_est_id`;
        let query = knex.raw(sql);
        if (transaccion) query.transacting(transaccion);
        console.log('insertarResponsablesPedidoFarmacia', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query ,true ,transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insetar el responsable', 'solicitud_prod_a_bod_ppal_est_id', null, transaccion);
    }


    /**
        * Descripcion: Consulta si esta registrado el estado
        * @return {response {error: bool, payload: any[]}}
    */
     async consultarPedidoMultipleFarmacia(numeroPedido: string, transaccion = null) {
        let query = knex.column("*").
                from("ventas_ordenes_pedido_multiple_clientes as a").
                where("a.id_orden_pedido_final", numeroPedido)
                .andWhere('a.sw_tipo_pedido', 0);
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, false, transaccion);
        return this.Glb.checkQueryAll(result, null, null, null, transaccion);
    }


    /**
        * Descripcion: Actualiza la observacion de la cabecera del temporal
        * @return {response {error: bool, payload: any[]}}
    */
     async actualizarResponsablePedidoFinalFarmacia(numeroPedido: string, usuarioId: string, transaccion = null) {
        let subsql = knex.raw(`(SELECT operario_id FROM operarios_bodega WHERE usuario_id = ${usuarioId} LIMIT 1)`);

        let query = knex('solicitud_productos_a_bodega_principal_estado').
                    returning("solicitud_prod_a_bod_ppal_id").
                    where("solicitud_prod_a_bod_ppal_id", numeroPedido).
                    update("responsable_id", subsql);
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, false, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el responsable del pedido final', null, null, transaccion);
    }

    /**
        * Descripcion: Actualiza la observacion de la cabecera del temporal
        * @return {response {error: bool, payload: any[]}}
    */
     async actualizarResponsableAuditorBodegasFarmacia(numeroPedido: string, usuarioId: string, estadoPedido: string, transaccion = null) {
        //var numeroConsecutivo =  (program.prod) ? 45000 : 45000;//20 se comenta porque interpreta que no es prod;
        let subsql;
        if (estadoPedido === '0'){
            subsql = knex.raw(`(SELECT numero FROM inv_bodegas_movimiento_despachos_farmacias WHERE solicitud_prod_a_bod_ppal_id = '${numeroPedido}' order by 1 desc limit 1)`);
        } else {
            // let subsql1 = knex.raw(`(SELECT id_orden_pedido_destino FROM ventas_ordenes_pedido_multiple_clientes WHERE id_orden_pedido_final = '${numeroPedido}'
            //             AND
            //             CASE
            //                 WHEN fecha_registro IS NULL OR extract(epoch from fecha_registro) < 1605640247.86679
            //                     THEN ventas_ordenes_pedido_multiple_clientes_id
            //                 ELSE extract(epoch from fecha_registro)
            //                 END
            //             >
            //             CASE
            //                 WHEN fecha_registro IS NULL OR extract(epoch from fecha_registro) < 1605640247.86679
            //                     THEN ${numeroConsecutivo}
            //                 ELSE extract(epoch from (current_date - interval '2 month'))
            //                 END)`);
            let subsql1 = knex.raw(`(SELECT id_orden_pedido_destino FROM ventas_ordenes_pedido_multiple_clientes WHERE id_orden_pedido_final = '${numeroPedido}' and sw_tipo_pedido = '0' `);
            subsql = knex.raw(`(SELECT numero FROM inv_bodegas_movimiento_despachos_farmacias WHERE solicitud_prod_a_bod_ppal_id =  ${subsql1})`);
        }

        let query = knex('inv_bodegas_movimiento').
                    returning("usuario_id").
                    where("numero", subsql).
                    update("usuario_id", usuarioId);
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, false, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el auditor del pedido final', null, null, transaccion);
    }

    /**
        * Descripcion: Finaliza (mediante el campo )
        * @return {response {error: bool, payload: any[]}}
    */
     async terminarEstadoPedido(numeroPedido: string, estados: any, terminado: string, transaccion = null) {
        let sql = `update solicitud_productos_a_bodega_principal_estado set sw_terminado = :2
                where solicitud_prod_a_bod_ppal_id  = :1 and estado::integer in(${estados.join(",")}) and (sw_terminado is null or sw_terminado = '0')`;
        let query = knex.raw(sql, {1: numeroPedido, 2: terminado});
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query ,true ,transaccion);
        return this.Glb.checkQueryAll(result, 'Error al finalizar los estados del pedido', null, null, transaccion);
    }


    /**
        * Descripcion: Finaliza (mediante el campo )
        * @return {response {error: bool, payload: any[]}}
    */
     async insertarDetallePedidoFarmacia(numeroPedido: string, farmaciaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, empresaId: string, centroUtilidadId: string, bodegaId: string, usuarioId: string, transaccion = null) {
        console.log("INSERTAR DETALLE PEDIDO FARMACIA **********************************");
        var sql = "INSERT INTO solicitud_productos_a_bodega_principal_detalle(solicitud_prod_a_bod_ppal_id, farmacia_id, centro_utilidad, bodega, codigo_producto, cantidad_solic, tipo_producto, usuario_id, fecha_registro, sw_pendiente, cantidad_pendiente) \
                    SELECT :1, farmacia_id, centro_utilidad, bodega, codigo_producto, cantidad_solic, tipo_producto, usuario_id, CURRENT_TIMESTAMP, 0, cantidad_solic from solicitud_pro_a_bod_prpal_tmp \
                    WHERE farmacia_id = :2 and centro_utilidad = :3 and bodega = :4 and usuario_id = :5 and empresa_origen_producto = :6 and centro_utilidad_origen_producto = :7 and bodega_origen_producto = :8 ";

        var query = knex.raw(sql, {1: numeroPedido, 2: farmaciaDestino, 3: centroUtilidadDestino, 4: bodegaDestino, 5: usuarioId, 6: empresaId, 7: centroUtilidadId, 8: bodegaId});
        if (transaccion) query.transacting(transaccion);
        console.log('insertarDetallePedidoFarmacia *****************************************', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query ,true ,transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar detalle pedido farmacia', null, null, transaccion);
    }


    /**
        * Descripcion: Consultar detalle pedidp
        * @return {response {error: bool, payload: any[]}}
    */
     async consultarDetallePedidoFarmacia(numeroPedido: string, filtro = null, transaccion = null) {

        let awxPedido = ` ${Array.isArray(numeroPedido) ? `in (` + numeroPedido.join(`,`) + `)` : `= ` + numeroPedido} `;
        let aux = '';
        if(filtro?.empresaId) aux += ` and g.empresa_destino = '${filtro.empresaId}'`;
        if (filtro?.codigoBarras)
            aux += ` and c.codigo_barras = '${filtro.terminoBusqueda}'`;
        else if (filtro?.descripcionProducto)
            aux += ` and  fc_descripcion_producto(a.codigo_producto) ilike '%${filtro.terminoBusqueda}%'`;
        else if (filtro?.codigoProducto)
            aux += ` and  a.codigo_producto = '${filtro.terminoBusqueda}'`;

        let sql = ` select
            a.solicitud_prod_a_bod_ppal_id as numero_pedido,
            a.codigo_producto,
            fc_descripcion_producto(a.codigo_producto) as descripcion_producto,
            molecula(a.codigo_producto) as descripcion_molecula,
            COALESCE((trunc((a.cantidad_solic::numeric / c.unidad_medida::numeric),1)::double precision::text), 'Sin unidad de medida') as cantidad_cajas_necesarias,
            a.cantidad_solic::integer as cantidad_solicitada,
            a.cantidad_solic::integer as cantidad_solic,
            (a.cantidad_solic - a.cantidad_pendiente)::integer as cantidad_despachada_real,
            a.cantidad_pendiente::integer as cantidad_pendiente_real,
            COALESCE(b.cantidad_temporalmente_separada,0)::integer as cantidad_temporalmente_separada,
            ABS( (a.cantidad_solic - a.cantidad_pendiente) +  COALESCE(b.cantidad_temporalmente_separada,0) )::integer as cantidad_despachada,
            (a.cantidad_solic - ABS( (a.cantidad_solic - a.cantidad_pendiente) +  COALESCE(b.cantidad_temporalmente_separada,0) ))::integer as cantidad_pendiente,
            (
                CASE WHEN c.porc_iva > 0
                THEN replace(to_char( ( (f.costo / ((c.porc_iva / 100) + 1)) ) , '9999999999999999999999999999999999999999999999999999999999999999999999999999.99'),' ','')::numeric
                ELSE f.costo
                END
            )as valor_unitario_2,
            f.costo as valor_unitario,
            c.porc_iva as porcentaje_iva,
            (f.costo+(f.costo*(c.porc_iva/100)))as valor_unitario_con_iva,
            (a.cantidad_solic*(f.costo*(c.porc_iva/100))) as valor_iva,
            COALESCE(b.justificacion, '') as justificacion,
            COALESCE(b.justificacion_auditor, '') as justificacion_auditor,
            --COALESCE(b.lote, '') as lote,
            --b.fecha_vencimiento,
            --b.item_id,
            b.tipo_estado_auditoria,
            b.cantidad_ingresada,
            COALESCE(b.auditado, '0') as auditado,
            a.tipo_producto as tipo_producto_id,
            c.codigo_barras,
            --h.existencia_actual,
            0 as existencia_actual,
            i.existencia as existencia_bodega,
            c.estado as bloqueado,
            (
                select case when j.estado = '1' then 'Aprobado' when j.estado = '2' then 'Denegado' end as descripcion_autorizacion from autorizaciones_productos_pedidos  as j
                where  tipo_pedido = '1' and j.codigo_producto = a.codigo_producto and j.pedido_id = a.solicitud_prod_a_bod_ppal_id
                order by fecha_verificacion desc limit 1
            ) as descripcion_autorizacion,
            b.observacion_justificacion_separador,
            b.observacion_justificacion_auditor,
            string_agg(COALESCE(j.torre, ''), ', ') AS torre,
            e.descripcion  as despripcion_clase
            from solicitud_productos_a_bodega_principal_detalle a
            inner join solicitud_productos_a_bodega_principal g on a.solicitud_prod_a_bod_ppal_id = g.solicitud_prod_a_bod_ppal_id
            left join inventarios f on a.codigo_producto = f.codigo_producto and g.empresa_destino = f.empresa_id
            left join inventarios_productos c on f.codigo_producto = c.codigo_producto
            left join inv_clases_inventarios e on c.grupo_id = e.grupo_id and c.clase_id = e.clase_id
            left join (
                SELECT a.numero_pedido, a.codigo_producto, a.justificacion, a.justificacion_auditor, sum(a.cantidad_temporalmente_separada) as cantidad_temporalmente_separada,
                a.tipo_estado_auditoria, sum(a.cantidad_temporalmente_separada) as cantidad_ingresada, a.auditado, a.empresa_id, a.centro_utilidad, a.bodega,
                a.observacion_justificacion_separador, a.observacion_justificacion_auditor
                FROM (
                        select
                        a.solicitud_prod_a_bod_ppal_id as numero_pedido,
                        b.codigo_producto,
                        c.observacion as justificacion,
                        c.justificacion_auditor,
                        SUM(b.cantidad::integer) as cantidad_temporalmente_separada,
                        '2' as tipo_estado_auditoria,
                        min(b.auditado) as auditado,
                        b.empresa_id,
                        b.centro_utilidad,
                        b.bodega,
                        c.observacion_justificacion_separador,
                        c.observacion_justificacion_auditor
                    from
                        inv_bodegas_movimiento_tmp_despachos_farmacias a
                        inner join inv_bodegas_movimiento_tmp_d b on a.usuario_id = b.usuario_id
                        and a.doc_tmp_id = b.doc_tmp_id
                        left join inv_bodegas_movimiento_tmp_justificaciones_pendientes c on b.doc_tmp_id = c.doc_tmp_id
                        and b.usuario_id = c.usuario_id
                        and b.codigo_producto = c.codigo_producto
                        where a.solicitud_prod_a_bod_ppal_id ${awxPedido}
                    group by 1,2,3,4,6,8,9,10,11,12
                    UNION
                    select
                        a.solicitud_prod_a_bod_ppal_id as numero_pedido,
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
                        inv_bodegas_movimiento_tmp_despachos_farmacias a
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
                        where a.solicitud_prod_a_bod_ppal_id ${awxPedido}
                ) a group by 1,2,3,4, 6, 8,9, 10, 11,12,13
            ) as b on a.solicitud_prod_a_bod_ppal_id = b.numero_pedido and a.codigo_producto = b.codigo_producto
            --left join existencias_bodegas_lote_fv h on h.empresa_id = b.empresa_id and h.centro_utilidad = b.centro_utilidad and h.codigo_producto = b.codigo_producto and h.lote = b.lote and h.fecha_vencimiento = b.fecha_vencimiento :: date and  h.bodega = b.bodega
            left join existencias_bodegas i on i.empresa_id = g.empresa_destino  and i.centro_utilidad = g.centro_destino and i.codigo_producto = a.codigo_producto and i.bodega = g.bodega_destino
            LEFT JOIN param_torreproducto j ON j.codigo_producto = a.codigo_producto AND j.empresa_id = g.empresa_destino
            where a.solicitud_prod_a_bod_ppal_id ${awxPedido} ${aux}
            group by 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 32
            order by e.descripcion ; `;
        let query = knex.raw(sql);
        if (transaccion) query.transacting(transaccion);
        console.log('consultarDetallePedidoFarmacia *****************************************', numeroPedido, this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, false, transaccion);
        return this.Glb.checkQueryAll(result, null, null, null, transaccion);
    }


    /**
        * Descripcion: Actualiza la observacion de la cabecera del temporal
        * @return {response {error: bool, payload: any[]}}
    */
     async actualizarEstadoActualPedido(numeroPedido: string, estadoPedido: string, transaccion = null) {
        //var numeroConsecutivo =  (program.prod) ? 45000 : 45000;//20 se comenta porque interpreta que no es prod;
        let query = knex("solicitud_productos_a_bodega_principal").
            where("solicitud_prod_a_bod_ppal_id", numeroPedido).
            update({estado: estadoPedido});
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, false, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el estado actual del pedido', null, null, transaccion);
    }


    /**
        * Descripcion: Inserta log al eliminar pedido farmancia
        * @return {response {error: bool, payload: any[]}}
    */
     async __logEliminarPedido(numeroPedido: string, usuarioId: string, transaccion = null) {
        var sql = ` INSERT INTO log_eliminacion_pedidos_farmacia(pedido_id,farmacia,usuario_solicitud,codigo_producto,cant_solicita,cant_pendiente,usuario_id,fecha_registro,usuario_ejecuta)
                    SELECT a.solicitud_prod_a_bod_ppal_id as pedido_id, b.razon_social as farmacia, c.usuario as usuario_solicitud, a.codigo_producto,'0' as cant_solicita, '0' as cant_pendiente, a.usuario_id, CURRENT_TIMESTAMP as fecha_registro, c.nombre as usuario_ejecuta
                    FROM solicitud_productos_a_bodega_principal_detalle a
                    LEFT JOIN empresas b on b.empresa_id = a.farmacia_id
                    LEFT JOIN system_usuarios c on c.usuario_id = :2
                    WHERE a.solicitud_prod_a_bod_ppal_id = :1 limit 1 `;

        var query = knex.raw(sql, {1: numeroPedido, 2: usuarioId});
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, false, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el log de anulación pedido', null, null, transaccion);
    }

    /**
        * Descripcion: Cambia  la cantidad solicitada o pendiente un producto o todos dentro de un pedido
        * @return {response {error: bool, payload: any[]}}
    */
     async anularCantidadPendientePedido(numeroPedido: string, codigoProducto: string, cantidadSolicitada: number, cantidadPendiente: number, transaccion = null) {
        let query = knex('solicitud_productos_a_bodega_principal_detalle').
            where(function () {
                this.where('solicitud_prod_a_bod_ppal_id', '=', numeroPedido);
                if (codigoProducto)
                    this.andWhere('codigo_producto', '=', codigoProducto);
            }).update({
                cantidad_solic: cantidadSolicitada,
                cantidad_pendiente : cantidadPendiente

            });
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, false, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el log de anulación pedido', null, null, transaccion);
    }


     /**
        * +Descripcion: Verifica  si un pedido farmacia tiene despachos
        * @param {numeroPedido} any{} : numero de pedido a verificar
    */
      async consultarDespachosPedido(numeroPedido:string|number){
        let query = knex.select('dc.solicitud_prod_a_bod_ppal_id', 'ibm.prefijo', 'ibm.numero')
        .from('inv_bodegas_movimiento_despachos_farmacias as dc')
        .innerJoin("inv_bodegas_movimiento as ibm", function () {
            this.on("ibm.prefijo", "dc.prefijo").
                on("ibm.numero", "dc.numero").
                on("ibm.empresa_id", "dc.empresa_id")
        }).where('dc.solicitud_prod_a_bod_ppal_id', numeroPedido)
        .andWhere('ibm.sw_estado', '1');
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }


    /**
        * Descripcion: Inserta el detalle de la cotizacion mediante el detalle del temporal farmaacia
        * @return {response {error: bool, payload: any[]}}
    */
     async insertarDetalleCotizacionMultiple(numeroCotiacion: string, farmaciaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, empresaId: string, centroUtilidadId: string, bodegaId: string, usuarioId: string, porcentaje: number,transaccion = null) {
        console.log("INSERTAR DETALLE PEDIDO FARMACIA **********************************");
        let porc = 1 + porcentaje;
        var sql = `         INSERT INTO ventas_ordenes_pedidos_d_tmp (pedido_cliente_id_tmp,
                                codigo_producto,
                                porc_iva,
                                numero_unidades,
                                valor_unitario,
                                usuario_id,
                                fecha_registro,
                                empresa_origen_producto,
                                centro_utilidad_origen_producto,
                                bodega_origen_producto)
                            SELECT :1 AS pedido_cliente_id_tmp,
                            spt.codigo_producto,
                            ip.porc_iva,
                            spt.cantidad_solic AS numero_unidades,
                            CASE
                                WHEN ip.sw_regulado = '1'
                                    AND i.costo_ultima_compra * ${porc} > i.precio_regulado
                                    AND i.precio_regulado > 1 THEN i.precio_regulado
                                ELSE i.costo_ultima_compra * ${porc}
                            END AS valor_unitario,
                            spt.usuario_id,
                            now() AS fecha_registro,
                            spt.empresa_origen_producto,
                            spt.centro_utilidad_origen_producto,
                            spt.bodega_origen_producto
                    FROM solicitud_pro_a_bod_prpal_tmp spt
                    JOIN inventarios_productos ip ON ip.codigo_producto = spt.codigo_producto
                    JOIN inventarios i ON i.codigo_producto = spt.codigo_producto
                    AND i.empresa_id = spt.empresa_origen_producto
                    WHERE spt.farmacia_id = :2
                    AND spt.centro_utilidad = :3
                    AND spt.bodega = :4
                    AND spt.usuario_id = :5
                    AND spt.empresa_origen_producto = :6
                    AND spt.centro_utilidad_origen_producto = :7
                    AND bodega_origen_producto = :8; `;

        var query = knex.raw(sql, {1: numeroCotiacion, 2: farmaciaDestino, 3: centroUtilidadDestino, 4: bodegaDestino, 5: usuarioId, 6: empresaId, 7: centroUtilidadId, 8: bodegaId});
        if (transaccion) query.transacting(transaccion);
        console.log('insertarDetalleCotizacionMultiple *****************************************', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query ,true ,transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar de detalle de la cotización', null, null, transaccion);
    }


    /**
        * Descripcion: Permite seleccionar Pedido Por un numero de pedido
        * @return {response {error: bool, payload: any[]}}
    */
     async consultarPedido(pedidos: any, empresaId: string = null, transaccion = null) {

        var columnas = [
            "a.solicitud_prod_a_bod_ppal_id as numero_pedido",
            "a.farmacia_id",
            "d.empresa_id",
            "a.centro_utilidad",
            "a.bodega as bodega_id",
            "d.razon_social as nombre_farmacia",
            "b.descripcion as nombre_bodega",
            "c.descripcion as nombre_centro_u",
            "a.usuario_id",
            "e.nombre as nombre_usuario",
            "a.estado as estado_actual_pedido",
            knex.raw("case when a.estado = '0' then 'No Asignado'\
                 when a.estado = '1' then 'Asignado'\
                 when a.estado = '2' then 'Auditado'\
                 when a.estado = '3' then 'En Zona Despacho'\
                 when a.estado = '4' then 'Despachado'\
                 when a.estado = '5' then 'Despachado con Pendientes'\
                 when a.estado = '6' then 'Separacion Finalizada'\
                 when a.estado = '7' then 'En auditoria'\
                 when a.estado = '8' then 'Auditado con pdtes'\
                 when a.estado = '9' then 'En zona con pdtes'\
                 when a.estado = '10' then 'Por Autorizar'\
                 when a.estado = '11' then 'Anulado' end as descripcion_estado_actual_pedido"),
            "f.estado as estado_separacion",
            knex.raw("to_char(a.fecha_registro, 'dd-mm-yyyy HH24:MI:SS.MS') as fecha_registro"),
            "a.fecha_registro as fecha_registro_pedido",
            "a.empresa_destino",
            "a.centro_destino",
            "a.bodega_destino",
            "a.observacion",
            "a.urgencia_id"
        ];

        var query = knex.column(columnas).
                from("solicitud_productos_a_bodega_principal as a").
                innerJoin("bodegas as b", function () {
                    this.on("a.farmacia_id", "b.empresa_id").
                            on("a.centro_utilidad", "b.centro_utilidad").
                            on("a.bodega", "b.bodega");
                }).
                innerJoin("centros_utilidad as c", function () {
                    this.on("b.empresa_id", "c.empresa_id").
                            on("b.centro_utilidad", "c.centro_utilidad");

                }).
                innerJoin("empresas as d", "c.empresa_id", "d.empresa_id").
                innerJoin("system_usuarios as e", "a.usuario_id", "e.usuario_id").
                leftJoin("inv_bodegas_movimiento_tmp_despachos_farmacias as f", "a.solicitud_prod_a_bod_ppal_id", "f.solicitud_prod_a_bod_ppal_id").
                where(knex.raw(`a.solicitud_prod_a_bod_ppal_id in (${pedidos.join(',')})`)).
                orderByRaw("1 desc");
        if(empresaId)
            query.where('empresa_destino', empresaId)
        if (transaccion) query.transacting(transaccion);
        console.log('consultarPedido', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query ,true ,transaccion);
        return this.Glb.checkQueryAll(result, 'No se encontro el pedido farmaia', pedidos.length == 1 ? true : null, null, transaccion);
    }



    // /**
    //     * Descripcion: Permite seleccionar Pedido Por un numero de pedido
    //     * @return {response {error: bool, payload: any[]}}
    // */
    //  async consultarDetallePedido(numeroPedido: string, transaccion = null) {

    //     let sql = ` SELECT a.solicitud_prod_a_bod_ppal_id AS numero_pedido,
    //                     a.codigo_producto,
    //                     fc_descripcion_producto(a.codigo_producto) AS descripcion_producto,
    //                     molecula(a.codigo_producto) AS descripcion_molecula,
    //                     COALESCE((trunc((a.cantidad_solic::numeric / c.unidad_medida::numeric),1)::double precision::text), 'Sin unidad de medida') AS cantidad_cajas_necesarias,
    //                     a.cantidad_solic::integer AS cantidad_solicitada,
    //                     a.cantidad_solic::integer,
    //                     (a.cantidad_solic - a.cantidad_pendiente)::integer AS cantidad_despachada_real,
    //                     a.cantidad_pendiente::integer AS cantidad_pendiente_real,
    //                     COALESCE(b.cantidad_temporalmente_separada, 0)::integer AS cantidad_temporalmente_separada,
    //                     ABS((a.cantidad_solic - a.cantidad_pendiente) + COALESCE(b.cantidad_temporalmente_separada, 0))::integer AS cantidad_despachada,
    //                     (a.cantidad_solic - ABS((a.cantidad_solic - a.cantidad_pendiente) + COALESCE(b.cantidad_temporalmente_separada, 0)))::integer AS cantidad_pendiente,
    //                     (CASE
    //                         WHEN c.porc_iva > 0 THEN replace(to_char(((f.costo / ((c.porc_iva / 100) + 1))) , '9999999999999999999999999999999999999999999999999999999999999999999999999999.99'), ' ', '')::numeric
    //                         ELSE f.costo
    //                     END)AS valor_unitario_2,
    //                     f.costo AS valor_unitario,
    //                     c.porc_iva AS porcentaje_iva,
    //                     (f.costo+(f.costo*(c.porc_iva/100)))AS valor_unitario_con_iva,
    //                     (a.cantidad_solic*(f.costo*(c.porc_iva/100))) AS valor_iva,
    //                     COALESCE(b.justificacion, '') AS justificacion,
    //                     COALESCE(b.justificacion_auditor, '') AS justificacion_auditor,
    //                     COALESCE(b.lote, '') AS lote,
    //                     b.fecha_vencimiento,
    //                     b.item_id,
    //                     b.tipo_estado_auditoria,
    //                     b.cantidad_ingresada,

    //                     COALESCE(b.auditado, '0') AS auditado,
    //                     a.tipo_producto AS tipo_producto_id,
    //                     c.codigo_barras,
    //                     h.existencia_actual,
    //                     i.existencia AS existencia_bodega,
    //                     c.estado AS bloqueado,

    //             (SELECT CASE
    //                         WHEN j.estado = '1' THEN 'Aprobado'
    //                         WHEN j.estado = '2' THEN 'Denegado'
    //                     END AS descripcion_autorizacion
    //                 FROM autorizaciones_productos_pedidos AS j
    //                 WHERE tipo_pedido = '1'
    //                 AND j.codigo_producto = a.codigo_producto
    //                 AND j.pedido_id = a.solicitud_prod_a_bod_ppal_id
    //                 ORDER BY fecha_verificacion DESC
    //                 LIMIT 1) AS descripcion_autorizacion,
    //                     b.observacion_justificacion_separador,
    //                     b.observacion_justificacion_auditor,
    //                     COALESCE(j.torre, '1') AS torre
    //             FROM solicitud_productos_a_bodega_principal_detalle a
    //             INNER JOIN solicitud_productos_a_bodega_principal g ON a.solicitud_prod_a_bod_ppal_id = g.solicitud_prod_a_bod_ppal_id
    //             LEFT JOIN inventarios f ON a.codigo_producto = f.codigo_producto
    //             AND g.empresa_destino = f.empresa_id
    //             LEFT JOIN inventarios_productos c ON f.codigo_producto = c.codigo_producto
    //             LEFT JOIN inv_clases_inventarios e ON c.grupo_id = e.grupo_id
    //             AND c.clase_id = e.clase_id
    //             LEFT JOIN
    //             (SELECT a.numero_pedido,
    //                     a.codigo_producto,
    //                     a.justificacion,
    //                     a.justificacion_auditor,
    //                     sum(a.cantidad_temporalmente_separada) AS cantidad_temporalmente_separada,
    //                     a.lote,
    //                     a.fecha_vencimiento,
    //                     a.item_id,
    //                     a.tipo_estado_auditoria,
    //                     a.cantidad_ingresada,
    //                     a.auditado,
    //                     a.empresa_id,
    //                     a.centro_utilidad,
    //                     a.bodega,
    //                     a.observacion_justificacion_separador,
    //                     a.observacion_justificacion_auditor
    //                 FROM
    //                 (SELECT a.solicitud_prod_a_bod_ppal_id AS numero_pedido,
    //                         b.codigo_producto,
    //                         c.observacion AS justificacion,
    //                         c.justificacion_auditor,
    //                         SUM(b.cantidad) AS cantidad_temporalmente_separada,
    //                         b.lote,
    //                         to_char(b.fecha_vencimiento, 'dd-mm-yyyy') AS fecha_vencimiento,
    //                         b.item_id,
    //                         '2' AS tipo_estado_auditoria,
    //                         b.cantidad :: integer AS cantidad_ingresada,
    //                         b.auditado,
    //                         b.empresa_id,
    //                         b.centro_utilidad,
    //                         b.bodega,
    //                         c.observacion_justificacion_separador,
    //                         c.observacion_justificacion_auditor
    //                 FROM inv_bodegas_movimiento_tmp_despachos_farmacias a
    //                 INNER JOIN inv_bodegas_movimiento_tmp_d b ON a.usuario_id = b.usuario_id
    //                 AND a.doc_tmp_id = b.doc_tmp_id
    //                 LEFT JOIN inv_bodegas_movimiento_tmp_justificaciones_pendientes c ON b.doc_tmp_id = c.doc_tmp_id
    //                 AND b.usuario_id = c.usuario_id
    //                 AND b.codigo_producto = c.codigo_producto
    //                 GROUP BY 1,2,3,4,6,7,8,9,10,11,12,13,14,15,16
    //                 UNION SELECT a.solicitud_prod_a_bod_ppal_id AS numero_pedido,
    //                                 b.codigo_producto,
    //                                 b.observacion AS justificacion,
    //                                 b.justificacion_auditor,
    //                                 0 AS cantidad_temporalmente_separada,
    //                                 '' AS lote,
    //                                 NULL AS fecha_vencimiento,
    //                                 0 AS item_id,
    //                                 '3' AS tipo_estado_auditoria,
    //                                 0 AS cantidad_ingresada,
    //                                 '0' AS auditado,
    //                                 '' AS empresa_id,
    //                                 '' AS centro_utilidad,
    //                                 '' AS bodega,
    //                                 b.observacion_justificacion_separador,
    //                                 b.observacion_justificacion_auditor
    //                 FROM inv_bodegas_movimiento_tmp_despachos_farmacias a
    //                 LEFT JOIN inv_bodegas_movimiento_tmp_justificaciones_pendientes b ON a.doc_tmp_id = b.doc_tmp_id
    //                 AND a.usuario_id = b.usuario_id
    //                 AND b.codigo_producto not in
    //                     (SELECT aa.codigo_producto
    //                         FROM inv_bodegas_movimiento_tmp_d aa
    //                         WHERE aa.doc_tmp_id = b.doc_tmp_id
    //                             AND aa.usuario_id = b.usuario_id )) a
    //                             GROUP BY 1,2,3,4,6,7,8,9,10,11,12,13,14,15,16
    //                     ) AS b ON a.solicitud_prod_a_bod_ppal_id = b.numero_pedido
    //             AND a.codigo_producto = b.codigo_producto
    //             LEFT JOIN existencias_bodegas_lote_fv h ON h.empresa_id = b.empresa_id
    //             AND h.centro_utilidad = b.centro_utilidad
    //             AND h.codigo_producto = b.codigo_producto
    //             AND h.lote = b.lote
    //             AND h.fecha_vencimiento = b.fecha_vencimiento :: date
    //             AND h.bodega = b.bodega
    //             LEFT JOIN existencias_bodegas i ON i.empresa_id = b.empresa_id
    //             AND i.centro_utilidad = b.centro_utilidad
    //             AND i.codigo_producto = b.codigo_producto
    //             AND i.bodega = b.bodega
    //             LEFT JOIN param_torreproducto j ON j.codigo_producto = a.codigo_producto
    //             AND j.empresa_id = g.empresa_destino
    //             WHERE a.solicitud_prod_a_bod_ppal_id= ?
    //             ORDER BY e.descripcion ; `;

    //     let query = knex.raw(sql, [numeroPedido]);
    //     if (transaccion) query.transacting(transaccion);
    //     //console.log('consultarPedido', this.Glb.sql(query));
    //     let result = await this.Glb.builderSelectResponse(query ,true ,transaccion);
    //     return this.Glb.checkQueryAll(result, 'No se encontro el pedido', null, null, transaccion);
    // }


    /**
        * Descripcion: elimina los productos de la tabla autorizaciones_productos_pedidos
        * @return {response {error: bool, payload: any[]}}
    */
    async eliminarProductoDetallePedido(numeroPedido: string, codigoProducto: string, transaccion = null) {

        let sql = ` DELETE FROM solicitud_productos_a_bodega_principal_detalle WHERE solicitud_prod_a_bod_ppal_id = :1 and codigo_producto = :2 `;

        let query = knex.raw(sql, {1: numeroPedido, 2: codigoProducto});
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query ,true ,transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar  producto', null, null, transaccion);
    }


    /**
        * Descripcion: actualiza la cantidad solicitada y pendiente
        * @return {response {error: bool, payload: any[]}}
    */
     async updateCantidadesDetallePedido(numeroPedido: string, codigoProducto: string, cantidadSolicitada: number, cantidadPendiente: number, transaccion: any) {

        let sql = `UPDATE solicitud_productos_a_bodega_principal_detalle
                        SET cantidad_solic = :3, cantidad_pendiente = :4
                        WHERE solicitud_prod_a_bod_ppal_id = :1 and codigo_producto = :2
                        returning (
                            select cantidad_solic  from solicitud_productos_a_bodega_principal_detalle where
                            solicitud_prod_a_bod_ppal_id = :1 and codigo_producto = :2
                        ) as cantidad_solicitada_anterior`;
        let query = knex.raw(sql, {1: numeroPedido, 2: codigoProducto, 3: cantidadSolicitada, 4: cantidadPendiente});
        console.log('Yeisonn updateCantidadesDetallePedido', this.Glb.sql(query));
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query ,true ,transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el pedido', null, null, transaccion);
    }


    /**
        * Descripcion: inserta los productos validos subidos de archivo plano
        * @return {response {error: bool, payload: any[]}}
    */
     async existeRegistroDetalleTemporal(empresaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, str: string, usuarioId: number) {
        let sql = ` SELECT codigo_producto, empresa_origen_producto, centro_utilidad_origen_producto, bodega_origen_producto FROM solicitud_pro_a_bod_prpal_tmp WHERE
                    farmacia_id = :1 and centro_utilidad = :2 and bodega = :3 and usuario_id = :4 and (codigo_producto, empresa_origen_producto, centro_utilidad_origen_producto, bodega_origen_producto) in (${str})`;
        let query = knex.raw(sql, {1: empresaDestino, 2: centroUtilidadDestino, 3: bodegaDestino, 4: usuarioId});
        console.log('Yeisonn existeRegistroDetalleTemporal', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query ,true);
        return this.Glb.checkQueryAll(result);
    }

    /**
        * Descripcion: inserta los productos validos subidos de archivo plano
        * @return {response {error: bool, payload: any[]}}
    */
     async __productosGuardarTemporalPlano(empresaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, usuarioId: number, productos: any, transaccion: any = null) {

        var cantidadPendiente = 0;
        // cantidadPendiente = (cantidadPendiente > 0) ? cantidadPendiente : 0;
        console.log('productos ::::::::::::::::::::::::::::::::::', productos);

        let productosInsert = [];
        productos.forEach(item => {
            productosInsert.push({
                soli_a_bod_prpal_tmp_id: empresaDestino + centroUtilidadDestino + item.codigo_producto + item.empresa_id + item.centro_utilidad + item.bodega + usuarioId,
                farmacia_id: empresaDestino,
                centro_utilidad: centroUtilidadDestino,
                bodega: bodegaDestino,
                codigo_producto: item.codigo_producto,
                cantidad_solic: item.cantidad_en_bodega,
                tipo_producto: item.tipo_producto_id,
                cantidad_pendiente: cantidadPendiente,
                usuario_id: usuarioId,
                empresa_origen_producto: item.empresa_id,
                centro_utilidad_origen_producto: item.centro_utilidad,
                bodega_origen_producto: item.bodega,
                nombre_bodega: item.nombre_bodega
            });
        });
        console.log('productosInsert ::::::::::::::::::::::::::::::::::', productosInsert);

        var query = knex("solicitud_pro_a_bod_prpal_tmp").insert(productosInsert);
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query ,true ,transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el detalle del plano', null, null, transaccion);
    }


    async validacionReguladoProductoPedido(pedidos){
        let sql = ` select sbpd.codigo_producto, ip.sw_regulado, sbp.empresa_destino as empresa_id,i.precio_regulado::numeric,  i.costo::numeric as valor_unitario
                    from solicitud_productos_a_bodega_principal sbp
                    inner join solicitud_productos_a_bodega_principal_detalle sbpd on sbpd.solicitud_prod_a_bod_ppal_id = sbp.solicitud_prod_a_bod_ppal_id
                    inner join inventarios_productos ip on sbpd.codigo_producto = ip.codigo_producto
                    inner join inventarios i on sbpd.codigo_producto = i.codigo_producto and sbp.empresa_destino = i.empresa_id
                    where sbp.solicitud_prod_a_bod_ppal_id in (${pedidos.join(',')}) `;
        let query = knex.raw(sql);
        let result = await this.Glb.builderSelectResponse(query ,true);
        return this.Glb.checkQueryAll(result, 'No se encontro ningun pedido al validar el regulado');
    }


    async consultarTemporalPedido(numeroPedido, transaccion = null){
        var query = knex.column("ibmt.doc_tmp_id").
        from("inv_bodegas_movimiento_tmp as ibmt").
        innerJoin("inv_bodegas_movimiento_tmp_despachos_farmacias as ibmtdf", function () {
            this.on("ibmt.doc_tmp_id", "ibmtdf.doc_tmp_id")}).
        where("ibmtdf.solicitud_prod_a_bod_ppal_id ", numeroPedido);

        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query ,true, transaccion);
        return this.Glb.checkQueryAll(result, null, null, null, transaccion);
    }


    async obtenerResponsablesDelPedido(numeroPedido, transaccion = null){
        let columnas = [
            "a.solicitud_prod_a_bod_ppal_id as numero_pedido",
            "a.estado",
            knex.raw("case when a.estado='0' then 'Registrado'\
                 when a.estado='1' then 'Asignado'\
                 when a.estado='2' then 'Auditado'\
                 when a.estado='3' then 'En Zona Despacho'\
                 when a.estado='4' then 'Despachado'\
                 when a.estado='5' then 'Despachado con Pendientes'\
                 when a.estado='6' then 'Separacion Finalizada'\
                 when a.estado='7' then 'En Auditoria'\
                 when a.estado='8' then 'Auditado con pdtes'\
                 when a.estado='9' then 'En zona con pdtes'\
                 when a.estado='11' then 'Anulado' end as descripcion_estado"),
            "b.operario_id",
            "b.nombre as nombre_responsable",
            "b.usuario_id as usuario_id_responsable",
            "a.usuario_id",
            "c.nombre as nombre_usuario",
            "a.fecha as fecha_asignacion",
            "a.fecha_registro",
            knex.raw("COALESCE(a.sw_terminado,'0') as sw_terminado")
        ];

       let query = knex.column(columnas).
                from("solicitud_productos_a_bodega_principal_estado as a").
                innerJoin("system_usuarios as c", "a.usuario_id", "c.usuario_id").
                leftJoin("operarios_bodega as b", "a.responsable_id", "b.operario_id").
                where(knex.raw(Array.isArray(numeroPedido) ? `a.solicitud_prod_a_bod_ppal_id in (${numeroPedido.join(',')})` :`a.solicitud_prod_a_bod_ppal_id = ${numeroPedido}`)).
                orderBy("a.fecha_registro", "desc");

        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query , true, transaccion);
        return this.Glb.query({result, transaccion});
    }


    async eliminarResponsablesPedidos(numeroPedido, estado = null, transaccion = null){
        let query = knex("solicitud_productos_a_bodega_principal_estado").
        where("solicitud_prod_a_bod_ppal_id", numeroPedido).
        whereRaw("(sw_terminado is null or sw_terminado = '0')").del();
        if(estado || estado == '0')
            query.where("estado", estado);
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query , true, transaccion);
        return this.Glb.checkQueryAll(result, 'No fue posible eliminar el responsable del pedido.', null, null, transaccion);
    }

    async calcularCantidadReservadaTemporalesFarmaciasPorFecha(empresaId, bodegaId, codigoProducto, fechaRegistroPedido){
        let sql = " select codigo_producto, SUM(cantidad_solic)::integer as total_reservado from solicitud_pro_a_bod_prpal_tmp where codigo_producto = :1\
                and fecha_registro < :2 and bodega_origen_producto = :3 and bodega = :4 \
                group by codigo_producto ";
        let query = knex.raw(sql, {1: codigoProducto, 2: fechaRegistroPedido, 3: empresaId, 4: bodegaId});
        let result = await this.Glb.builderSelectResponse(query , true);
        return this.Glb.checkQueryAll(result, null, 'total_reservado');
    }

    async listaPedidosOperarioBodega(empresaId ,centroUtilidadId , bodegaId, usuarioId, terminoBusquda, tipo, pagina = 1, limite = null){
        limite = limite || Cnts.db.limit;
        var columnas = [
            "h.doc_tmp_id as documento_temporal_id",
            "h.usuario_id",
            "a.solicitud_prod_a_bod_ppal_id as numero_pedido",
            "a.farmacia_id",
            "d.empresa_id",
            "a.centro_utilidad",
            "a.bodega as bodega_id",
            "a.empresa_destino",
            "a.centro_destino",
            "a.bodega_destino",
            "d.razon_social as nombre_farmacia",
            "b.descripcion as nombre_bodega",
            "a.usuario_id",
            "e.nombre as nombre_usuario",
            "a.estado as estado_actual_pedido",
            knex.raw("case when a.estado = '0' then 'No Asignado'\
                 when a.estado = '1' then 'Asignado'\
                 when a.estado = '2' then 'Auditado'\
                 when a.estado = '3' then 'En Zona Despacho'\
                 when a.estado = '4' then 'Despachado'\
                 when a.estado = '5' then 'Despachado con Pendientes'\
                 when a.estado = '6' then 'Separacion Finalizada'\
                 when a.estado = '7' then 'En Auditoria'\
                 when a.estado = '8' then 'Auditado con pdtes'\
                 when a.estado = '9' then 'En zona con pdtes' end as descripcion_estado_actual_pedido"),
            "h.estado as estado_separacion",
            knex.raw("case when h.estado = '0' then 'Separacion en Proceso'\
                 when h.estado = '1' then 'Separacion Finalizada'\
                 when h.estado = '2' then 'En Auditoria' end as descripcion_estado_separacion"),
            knex.raw("a.fecha_registro::date as fecha_registro"),
            knex.raw("(select count(*) from solicitud_productos_a_bodega_principal_detalle x where x.solicitud_prod_a_bod_ppal_id = a.solicitud_prod_a_bod_ppal_id) as num_productos"),
            "f.responsable_id",
            "g.nombre as responsable_pedido",
            "f.fecha as fecha_asignacion_pedido",
            "i.fecha_registro as fecha_separacion_pedido",
            "j.descripcion as zona",
            "a.observacion",
            knex.raw("(select\
               CASE\
                   WHEN id_orden_pedido_origen IS NULL THEN (select\
                       'CT' || cast(id_orden_cotizacion_origen as text)\
                   from\
                       ventas_ordenes_pedido_multiple_clientes\
                   where\
                       id_orden_pedido_origen = a.solicitud_prod_a_bod_ppal_id and sw_tipo_pedido = '0' limit 1)\
                   ELSE cast(id_orden_pedido_origen as text)\
               END   || ' - ' ||                         CASE\
                   WHEN id_orden_pedido_destino IS NULL THEN 'PP'\
                   ELSE cast(id_orden_pedido_destino as text)\
               END  || ' - ' ||                         CASE\
                   WHEN id_orden_pedido_final IS NULL OR id_orden_pedido_final = 0 THEN 'PP'\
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
               id_orden_pedido_origen = a.solicitud_prod_a_bod_ppal_id and vopmc.sw_tipo_pedido = '0' limit 1\
           ) as es_pedido_origen"),
            knex.raw("(\
               SELECT\
                   CASE\
                       WHEN id_orden_pedido_origen IS NULL and id_orden_cotizacion_origen IS NOT NULL  THEN (select 'CT' || cast(id_orden_cotizacion_origen as text)\
                       from\
                           ventas_ordenes_pedido_multiple_clientes\
                       where\
                           id_orden_pedido_destino = a.solicitud_prod_a_bod_ppal_id and sw_tipo_pedido = '0' limit 1)\
                   WHEN id_orden_pedido_origen IS NULL and id_orden_cotizacion_origen IS NULL  THEN \
                           'PF'\
                       ELSE cast(id_orden_pedido_origen as text)\
                   END   || ' - ' || CASE\
                       WHEN id_orden_pedido_destino IS NULL THEN 'PP'\
                       ELSE cast(id_orden_pedido_destino as text)\
                   END  || ' - ' || CASE\
                       WHEN id_orden_pedido_final IS NULL OR id_orden_pedido_final = 0 THEN 'PP'\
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
                   id_orden_pedido_destino = a.solicitud_prod_a_bod_ppal_id and vopmc.sw_tipo_pedido = '0' limit 1\
               ) as es_pedido_destino"),
            knex.raw("(\
                   select\
                       CASE\
                           WHEN id_orden_pedido_origen IS NULL THEN (select\
                               'CT' || cast(id_orden_cotizacion_origen as text)\
                           from\
                               ventas_ordenes_pedido_multiple_clientes\
                           where\
                               id_orden_pedido_final = a.solicitud_prod_a_bod_ppal_id and sw_tipo_pedido = '0' limit 1)\
                           ELSE cast(id_orden_pedido_origen as text)\
                       END   || ' - ' || CASE\
                           WHEN id_orden_pedido_destino IS NULL THEN 'PP'\
                           ELSE cast(id_orden_pedido_destino as text)\
                       END  || ' - ' || CASE\
                           WHEN id_orden_pedido_final IS NULL OR id_orden_pedido_final = 0 THEN 'PP'\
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
                       id_orden_pedido_final = a.solicitud_prod_a_bod_ppal_id and vopmc.sw_tipo_pedido = '0' limit 1\
                   ) as es_pedido_final")
        ];

        let query = knex("solicitud_productos_a_bodega_principal as a").
            distinct(columnas).select().
            innerJoin("bodegas as b", function () {
                this.on("a.farmacia_id", "b.empresa_id").
                        on("a.centro_utilidad", "b.centro_utilidad").
                        on("a.bodega", "b.bodega");
            }).
            innerJoin("centros_utilidad as c", function () {
                this.on("b.empresa_id", "c.empresa_id").
                        on("b.centro_utilidad", "c.centro_utilidad");
            }).
            innerJoin("empresas as d", "c.empresa_id", "d.empresa_id").
            innerJoin("system_usuarios as e", "a.usuario_id", "e.usuario_id").
            innerJoin("solicitud_productos_a_bodega_principal_estado as f", function () {
                this.on("a.solicitud_prod_a_bod_ppal_id", "f.solicitud_prod_a_bod_ppal_id").
                        on("a.estado", "f.estado").
                        on(knex.raw("(f.sw_terminado is null or f.sw_terminado = ?)", ['0']));
            }).
            innerJoin("operarios_bodega as g", "f.responsable_id", "g.operario_id").
            leftJoin("inv_bodegas_movimiento_tmp_despachos_farmacias as h", "a.solicitud_prod_a_bod_ppal_id", "h.solicitud_prod_a_bod_ppal_id").
            leftJoin("inv_bodegas_movimiento_tmp as i", function () {
                this.on("h.doc_tmp_id", "i.doc_tmp_id").
                        on("h.usuario_id", "i.usuario_id");
            }).
            leftJoin("zonas_bodegas as j", "b.zona_id", "j.id").
            where(function () {

                this.where(knex.raw("a.fecha_registro >= ?", [(new Date().getFullYear() - 1) + "-01-12 00:00:00"]));

                /*=========================================================================*/
                // Se implementa este filtro, para poder filtrar los pedidos del clientes
                // asignados al operario de bodega y saber si el pedido tiene temporales o
                // fue finalizado correctamente.
                /*=========================================================================*/

                let estadoPedido = '1';
                if(tipo == 'finalizados'){
                    estadoPedido = '7';
                    this.whereRaw(" g.usuario_id = (select usuario_id from operarios_bodega where operario_id = f.responsable_id ) and  i.usuario_id = ?", [usuarioId]);
                } else if (tipo == 'temporales')
                    this.whereRaw("  h.doc_tmp_id IS NOT NULL AND h.estado = '0' and g.usuario_id = ? ", [usuarioId]);
                else
                    this.whereRaw("  h.doc_tmp_id IS NULL and  g.usuario_id  = ? ", [usuarioId]);

                if(empresaId && centroUtilidadId && bodegaId) {
                    this.where("a.empresa_destino", empresaId).
                        andWhere("a.centro_destino", centroUtilidadId).
                        andWhere("a.bodega_destino", bodegaId);
                }

                this.where("a.estado", estadoPedido);

            }).
            andWhere(function () {
                if(terminoBusquda){
                    if (!isNaN(terminoBusquda) && isFinite(terminoBusquda))
                        this.where(knex.raw("a.solicitud_prod_a_bod_ppal_id :: varchar"), "=", terminoBusquda);
                    else {
                        this.where("d.razon_social", Cnts.db.LIKE, "%" + terminoBusquda + "%").
                            orWhere("b.descripcion", Cnts.db.LIKE, "%" + terminoBusquda + "%").
                            orWhere("e.nombre", Cnts.db.LIKE, "%" + terminoBusquda + "%");
                    }
                }
            });
        query.limit(limite).offset((pagina-1)*limite).orderBy("f.fecha", "asc");
        let result = await this.Glb.builderSelectResponse(query , true);
        return this.Glb.checkQueryAll(result);
    }

    async consultarEstadoActualPedidoFarmacia(obj){
        let query = knex("solicitud_productos_a_bodega_principal").
                where("solicitud_prod_a_bod_ppal_id", obj.numero_pedido).
                select(['estado'])

        let result = await this.Glb.builderSelectResponse(query ,true);
        // console.log("consultarEstadoActualPedidoFarmacia Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.checkQueryAll(result);
    }

    async consultaSolicitudProductosABodegaPrincipal(numeroPedido, validar:boolean = true){
        let query = knex("solicitud_productos_a_bodega_principal as a").
                select('*').
                where(function () {
                    this.where("solicitud_prod_a_bod_ppal_id",numeroPedido);
                });
        let result = await this.Glb.builderSelectResponse(query , true);
        return this.Glb.checkQueryAll(result, validar ? 'Error al consultar solicitud de productos a bodega principal' : null, true);
    }


    async insertarVentasOrdenesPedidoMultipleFarmacias(obj, transaccion = null){
        let query = knex('ventas_ordenes_pedido_multiple_clientes')
            .insert({
                id_orden_pedido_origen: obj.pedidoOrigen,
                id_orden_pedido_destino: obj.pedidoDestino,
                id_orden_cotizacion_origen: obj.cotizacionOrigen,
                id_orden_cotizacion_destino: obj.cotizacionDestino,
                farmacia_id: obj.farmaciaId,
                centro_utilidad: obj.centroUtilidad,
                bodega: obj.bodega,
                sw_origen_destino: 1,
                sw_tipo_pedido: '0'
            });
        console.log('insertarVentasOrdenesPedidoMultipleFarmacias', this.Glb.sql(query));
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query , true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar pedido multiple farmacias', null, null, transaccion);
    }


    async actualizarVentasOrdenesPedidoMultipleFarmacias(obj, transaccion = null){
        let fields:any = {id_orden_pedido_origen: obj.pedidoOrigen, farmacia_id: obj.farmaciaId, centro_utilidad: obj.centroUtilidad, bodega: obj.bodega};
        if(obj.pedidoFinal)
             fields = {id_orden_pedido_final: obj.pedidoFinal};
        var query = knex('ventas_ordenes_pedido_multiple_clientes').where({
            id_orden_pedido_destino: obj.pedidoDestino,
            sw_tipo_pedido: '0'
        }).update(fields);
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query , true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar pedido multiple farmacias', null, null, transaccion);
    }

    async insertarEncabezadoFarmaciaRelacionadoNumeroPedido(farmaciaId, centroUtilidadDestino, bodegaDestino, empresaId, centroUtilidadId, bodegaId, usuarioId, numeroPedidoCliente, observacion, urgenciaId, transaccion = null){
        let query = knex.raw(` INSERT INTO solicitud_productos_a_bodega_principal( farmacia_id, centro_utilidad, bodega, observacion, usuario_id, fecha_registro, empresa_destino, sw_despacho, estado, tipo_pedido, centro_destino, bodega_destino, pedido_cliente, urgencia_id ) VALUES (
            '${farmaciaId}', '${centroUtilidadDestino}' , '${bodegaDestino}', '${observacion}', ${usuarioId}, now(), '${empresaId}', 0, 0, 1, '${centroUtilidadId}', '${bodegaId}', ${numeroPedidoCliente}, ${urgenciaId}
        ) returning solicitud_prod_a_bod_ppal_id as solicitud_prod_a_bod_ppal_id, farmacia_id, centro_utilidad, bodega `);
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insetar el pedido farmacia automatico', true, null, transaccion)
    }


    async validacionValorProductoPedidoDespacho(docTmpId, usuarioId, numeroPedido){
        var sql = ` select mtd.codigo_producto, mtd.empresa_id as empresa_origen_producto, mtd.empresa_id,
                    i.costo  as valor_unitario,
                    i.costo_ultima_compra
                    from inv_bodegas_movimiento_tmp_d mtd
                    inner join inventarios i on i.empresa_id = mtd.empresa_id and mtd.codigo_producto = i.codigo_producto
                    where mtd.usuario_id = :2 and mtd.doc_tmp_id = :3 ; `;
        var query = knex.raw(sql, {1: numeroPedido, 2: usuarioId, 3: docTmpId})
        console.log('validacionValorProductoPedidoDespacho :::::::::::::::::::::: ', this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'La lista de productos de la validacion del valor u esta vacia ');
    }

    async insertarProductosPedidoClienteFarmacia(numeroPedido,farmaciaId, centroUtilidadDestino, bodegaDestino, usuarioId, empresaDespacho, prefijoDespacho, numeroDespacho, transaccion = null){
        let query = knex.raw(` INSERT INTO solicitud_productos_a_bodega_principal_detalle( solicitud_prod_a_bod_ppal_id,farmacia_id,centro_utilidad,bodega,usuario_id,codigo_producto,cantidad_solic,cantidad_pendiente,tipo_producto,fecha_vencimiento,lote,fecha_registro,sw_pendiente)
                SELECT
                ${numeroPedido} as solicitud_prod_a_bod_ppal_id,
                '${farmaciaId}' as farmacia_id,
                '${centroUtilidadDestino}' as centro_utilidad,
                '${bodegaDestino}' as bodega,
                ${usuarioId} as usuario_id,
                q.codigo_producto,
                q.cantidad_solic,
                q.cantidad_solic as cantidad_pendiente,
                q.tipo_producto_id,
                q.fecha_vencimiento,
                q.lote,
                now() as fecha_registro,
                0 as sw_pendiente
                from (select
                ibmd.codigo_producto,
                ip.tipo_producto_id,
                sum(ibmd.cantidad) as cantidad_solic,
                first(ibmd.fecha_vencimiento) as fecha_vencimiento,
                first(ibmd.lote) as lote
                from inv_bodegas_movimiento_d ibmd
                inner join inventarios_productos ip on ip.codigo_producto = ibmd.codigo_producto
                where ibmd.prefijo = '${prefijoDespacho}' and ibmd.numero = ${numeroDespacho} and empresa_id = '${empresaDespacho}'
                group by 1, 2) q
        `);
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el detalle del pedido farmacia automatico', null, null, transaccion)
    }


    async actualizarCantidadPendienteEnSolicitud(numeroPedido, prefijoDocumento, numeroDocumento, transaccion = null){
        var sql = ` UPDATE solicitud_productos_a_bodega_principal_detalle
                    SET cantidad_pendiente = cantidad_pendiente_total
                    FROM (
                    select b.codigo_producto as codigo, b.cantidad_solic, sum(coalesce(c.cantidad_despachada,0)) as cantidad_despachada,
                    b.cantidad_solic - sum(coalesce(c.cantidad_despachada,0)) as cantidad_pendiente_total from
                    solicitud_productos_a_bodega_principal a
                    inner join solicitud_productos_a_bodega_principal_detalle b ON a.solicitud_prod_a_bod_ppal_id = b.solicitud_prod_a_bod_ppal_id
                    left join(
                    select b.codigo_producto, sum(b.cantidad) AS cantidad_despachada, b.prefijo, b.numero
                    from inv_bodegas_movimiento_despachos_farmacias a
                    inner join inv_bodegas_movimiento_d b on a.empresa_id =b.empresa_id and a.prefijo = b.prefijo and a.numero = b.numero
                    where a.solicitud_prod_a_bod_ppal_id = :1 and b.prefijo = :2 and b.numero = :3 group by 1,3,4
                    ) as c on b.codigo_producto = c.codigo_producto
                    where a.solicitud_prod_a_bod_ppal_id = :1 group by 1,2
                    ) c WHERE solicitud_prod_a_bod_ppal_id = :1 and codigo_producto = codigo `;
        var query = knex.raw(sql, {1: numeroPedido, 2: prefijoDocumento, 3: numeroDocumento})
        console.log('actualizarDespachosPedidosCliente :::::::::::::::::::::: ', this.Glb.sql(query));
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar cantidad pendiente estado solicitud', null, null, transaccion);
    }





    async actualizarEstadoActualPedidoFarmacia(obj: any, transaccion = null){
        let query = knex("solicitud_productos_a_bodega_principal").
            where("solicitud_prod_a_bod_ppal_id", obj.numero_pedido).
            update({estado: obj.sw_estado,sw_despacho: obj.sw_despacho});

        if (transaccion)
            query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query ,true);
        // console.log("actualizarEstadoActualPedidoFarmacia Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.checkQueryAll(result);
    }

    async actualizarEncabezadoPedido(obj: any){
        var sql = ` update solicitud_productos_a_bodega_principal
                set observacion = :2
                where solicitud_prod_a_bod_ppal_id = :1`;
        let query = knex.raw(sql, {1: obj.numeroPedido, 2: obj.observacion})
        let result = await this.Glb.builderSelectResponse(query ,true);
        // console.log("actualizarEstadoActualPedidoFarmacia Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.checkQueryAll(result, 'Error al actualizar la cabecera del pedido', null, 'Error al actualizar la cabecera del pedido.');
    }

    async asignarResponsablesPedidos(numero_pedido, estado_pedido, responsable, usuario, transaccion = null){
        let query = knex.column("*").
            from("solicitud_productos_a_bodega_principal_estado as a").
            where("a.solicitud_prod_a_bod_ppal_id", numero_pedido).
            andWhere("a.estado", estado_pedido).
            whereRaw("(a.sw_terminado is null or a.sw_terminado = '0')")

        let responsable_estado_pedido = await this.Glb.builderSelectResponse(query, true, transaccion);
        console.log("asignarResponsablesPedidos result --------------------- ",responsable_estado_pedido);
        
        if (responsable_estado_pedido.payload.length > 0) {
            await this.actualizar_responsables_pedidos(numero_pedido, estado_pedido, responsable, usuario, transaccion)
            await this.actualizar_estado_actual_pedido(numero_pedido, estado_pedido, transaccion)

            if (transaccion)
                query.transacting(transaccion);
            return 
        }else{
            console.log(`Antes de "that.insertar_responsables_pedidos" (farmacia) con: numero_pedido: ${numero_pedido}, estado_pedido: ${estado_pedido}, responsable: ${responsable}, usuario: ${usuario}`);
            await this.insertar_responsables_pedidos(numero_pedido, estado_pedido, responsable, usuario, transaccion)
            console.log('Sql en insertar_responsa ', estado_pedido);
            await this.actualizar_estado_actual_pedido(numero_pedido, estado_pedido, transaccion)

            if (transaccion)
                query.transacting(transaccion);
            return {responsable_estado_pedido}
        }

    }

    async actualizar_responsables_pedidos(numero_pedido, estado_pedido, responsable, usuario, transaccion = null){
        if(estado_pedido == '1' && responsable !== null){
            var resp = responsable
        }else{
            var resp = (estado_pedido == '1' || estado_pedido == '2' || estado_pedido == '6' || estado_pedido == '7') ? knex.raw(`(SELECT operario_id FROM operarios_bodega WHERE usuario_id = ${usuario} LIMIT 1)`) : null; 
        }
        var query = knex("solicitud_productos_a_bodega_principal_estado").
            where("solicitud_prod_a_bod_ppal_id", numero_pedido).
            andWhere("estado", estado_pedido).
            whereRaw("(sw_terminado is null or sw_terminado = '0')").
            returning('solicitud_prod_a_bod_ppal_est_id').
            update({responsable_id: resp, fecha: 'NOW()', usuario_id: usuario});

        if (transaccion)
            query.transacting(transaccion);

        // console.log("actualizar_responsables_pedidos Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result);
    }

    async actualizar_estado_actual_pedido(numero_pedido, estado_pedido, transaccion = null){
        let query = knex("solicitud_productos_a_bodega_principal").
            where("solicitud_prod_a_bod_ppal_id", numero_pedido).
            update({estado: estado_pedido});

        if (transaccion)
            query.transacting(transaccion);
        console.log("actualizar_estado_actual_pedido Query ---------------------------------- ", this.Glb.sql(query))
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result);
    }

    async insertar_responsables_pedidos(numero_pedido, estado_pedido, responsable, usuario, transaccion = null){
        var _resultado;
        console.log("insertar_responsables_pedidos --------------- ", estado_pedido);
        if (estado_pedido == '9' || estado_pedido == '3'){
            return numero_pedido;
        }else {
            console.log("CONDICION ", (estado_pedido == '9' || estado_pedido == '3') && responsable == null)
            console.log("***************** insertar_responsables_pedidos ************************* ");
            var resp = (responsable === '0') ? `(SELECT operario_id FROM operarios_bodega WHERE usuario_id = '${usuario}' LIMIT 1)` : `${responsable}`;
            var sql = ` INSERT INTO
                            solicitud_productos_a_bodega_principal_estado (estado, fecha, responsable_id, solicitud_prod_a_bod_ppal_id, usuario_id) 
                        VALUES
                            ('${estado_pedido}', 'now()', ${resp}, '${numero_pedido}', '${usuario}') 
                        RETURNING 
                            solicitud_prod_a_bod_ppal_est_id`
    
            var query = knex.raw(sql)

            let result0 = await this.Glb.builderSelectResponse(query, true);
            let result = this.Glb.checkQueryAll(result0);

            console.log("result ---------------- ", result);
            

            _resultado = result
            if(estado_pedido === '4' || estado_pedido == '5' || estado_pedido == '3' || estado_pedido == '9'){
                console.log("=============", estado_pedido, typeof estado_pedido);
                return;
            } 

            const confirm = await this.consultar_pedido_multiple_farmacia(numero_pedido);
            console.log("confirm -------------------------- ", confirm);
            
            
            if (confirm && confirm.length > 0) {
                console.log("Soy pedido final FARMACIA");
                return await this.actualizar_responsable_pedido_final_farmacia(numero_pedido, usuario, transaccion);
            } else {
                console.log("true FARMACIA");
                return await this.actualizar_responsable_auditor_bodegas_farmacia(numero_pedido, usuario, '0', transaccion);
            }
            
        }
    }

    async consultar_pedido_multiple_farmacia(numero_pedido){
        var query = knex.column("*").
            from("ventas_ordenes_pedido_multiple_clientes as a").
            where("a.id_orden_pedido_final", numero_pedido)
            .andWhere('a.sw_tipo_pedido', 0);

        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result);
    }

    async actualizar_responsable_pedido_final_farmacia(numero_pedido, usuario, transaccion){
        var _resultado;
        var subsql = knex.raw(`(SELECT operario_id FROM operarios_bodega WHERE usuario_id = ${usuario} LIMIT 1)`);
        
        var query = knex('solicitud_productos_a_bodega_principal_estado').
            returning("solicitud_prod_a_bod_ppal_id").
            where("solicitud_prod_a_bod_ppal_id", numero_pedido).
            update("responsable_id", subsql);

        if (transaccion) 
            query.transacting(transaccion)

        // console.log("actualizar_responsable_pedido_final_farmacia Query ---------------------------------- ", this.Glb.sql(query))
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        return this.Glb.checkQueryAll(result)
    }

    async actualizar_responsable_auditor_bodegas_farmacia(numero_pedido, usuario, estado, transaccion){
        var numeroConsecutivo = 45000;//20 se comenta porque interpreta que no es prod;
        console.log("el consecutivo es: ",numeroConsecutivo);   
    
        if (estado === '0'){
            var subsql = knex.raw(`(SELECT numero FROM inv_bodegas_movimiento_despachos_farmacias WHERE solicitud_prod_a_bod_ppal_id = '${numero_pedido}' order by 1 desc limit 1)`);
        } else {
            var subsql1 = knex.raw(`(SELECT id_orden_pedido_destino FROM ventas_ordenes_pedido_multiple_clientes WHERE id_orden_pedido_final = '${numero_pedido}'
            
                        AND
                        CASE
                            WHEN fecha_registro IS NULL OR extract(epoch from fecha_registro) < 1605640247.86679
                                THEN ventas_ordenes_pedido_multiple_clientes_id
                            ELSE extract(epoch from fecha_registro)
                            END
                        >
                        CASE
                            WHEN fecha_registro IS NULL OR extract(epoch from fecha_registro) < 1605640247.86679
                                THEN ${numeroConsecutivo}  
                            ELSE extract(epoch from (current_date - interval '2 month'))
                            END)`);        
            
            
            var subsql = knex.raw(`(SELECT numero FROM inv_bodegas_movimiento_despachos_farmacias WHERE solicitud_prod_a_bod_ppal_id =  ${subsql1})`);
        }
    
        var query = knex('inv_bodegas_movimiento').
            returning("usuario_id").
            where("numero", subsql).
            update("usuario_id", usuario);

        if (transaccion) 
            query.transacting(transaccion)

        // console.log("actualizar_responsable_pedido_final_farmacia Query ---------------------------------- ", this.Glb.sql(query))
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        return this.Glb.checkQueryAll(result)
    }

    async terminar_estado_pedido(numero_pedido, estados, terminado, transaccion = null){
        estados = estados.join(",");

        var sql = "update solicitud_productos_a_bodega_principal_estado set sw_terminado = :2 \
                   where solicitud_prod_a_bod_ppal_id  = :1 and estado::integer in(" + estados + ") and (sw_terminado is null or sw_terminado = '0')";
    
        var query = knex.raw(sql, {1: numero_pedido, 2: terminado});
        // console.log('terminar_estado_pedido -------------------------- ', this.Glb.sql(query));
        if (transaccion) 
            query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, null, null, null, transaccion);
    }

}

export default Query;
