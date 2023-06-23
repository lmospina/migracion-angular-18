import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Stns from '../../lib/Settings';
import Cnts from '../../lib/Constants';

class Query {

    Error: Error;
    Settings: any;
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

        let estado = "";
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
                }).
                andWhere(function () {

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

                    if (estado) {
                        this.where("a.estado", estado);
                    }


                    if (fechaInicial) {
                        this.where(knex.raw("a.fecha_registro between '" + fechaInicial + "' and '" + fechaFinal + "'"));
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
        return await this.Glb.builderSelectResponse(queryPrincipal);

    }

    async listarProductosFarmacia(empresaId, centroUtilidadId, bodegaId, empresaDestino, centroUtilidadDestino, bodegaDestino, tipoPedido, terminoBusqueda, tipoProductoId, tipoBusqueda, pagina, filtro, bodegasPedidos) {

    }

}

export default Query;
