import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Stns from '../../lib/Settings';
import Cnts from '../../lib/Constants';
import constants from '../../lib/Constants';
import { format } from 'date-fns';

class PlanillasDespachoQuery {

    Error: Error;
    Settings: any;
    Cnts: any;
    Glb: Global;
    knex: any = knex;

    FARMACIAS = '0';
    CLIENTES = '1'

    constructor() {
        this.Error = new Error();
        this.Cnts = Cnts;
        this.Glb = new Global();
    }

    /**
        * Descripcion: Metodo encargado de traer el id de la planilla por documento
        * @param {prefijo} any{} : prefijo del despacho
        * @param {numero} any{} : numero del despacho
        * @param {empresaId} any{} : empresa del despacho
        * @returns {response {error: bool, payload: any[]}}
    */
    async ConsultarIdPlanilla(obj:any){
        let query = knex.select('inv_planillas_despacho_id')
            .from('inv_planillas_detalle_farmacias')
            .where('prefijo', obj.prefijo)
            .andWhere('numero', obj.numero)
            .andWhere('empresa_id', obj.empresaId);

        query.union(function () {
            this.select('inv_planillas_despacho_id')
                    .from('inv_planillas_detalle_clientes')
                    .where('prefijo', obj.prefijo)
                    .andWhere('numero', obj.numero)
                    .andWhere('empresa_id', obj.empresaId);
        });
        return await this.Glb.builderSelectResponse(query);
    }


    /**
        * Descripcion: consulta la informacion de la planilla para mostrarla en el PDF
        * @param {planillaId} any{} : id de la plinilla a consultar
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarPlanillaDespacho(planillaId:string|number){
        let columnas = [
            'a.id',
            'a.id as numero_guia',
            'a.numero_guia_externo',
            'a.numero_placa_externo',
            'a.tipo_planilla',
            'b.transportadora_id',
            'b.descripcion as nombre_transportadora',
            'b.placa_vehiculo',
            'b.estado as estado_transportadora',
            'a.nombre_conductor',
            'a.observacion',
            'g.total_cajas',
            'g.total_neveras',
            'g.total_bolsas',
            'a.usuario_id',
            'f.nombre as nombre_usuario',
            'a.estado',
            'a.estado as estado_planilla',
            knex.raw(`case when a.estado = '0' then 'Anulada'
                         when a.estado = '1' then 'Activa'
                         when a.estado = '2' then 'Despachada' end as descripcion_estado`),
            knex.raw("to_char(a.fecha_registro,'dd-mm-yyyy') as fecha_registro"),
            knex.raw("to_char(a.fecha_despacho,'dd-mm-yyyy') as fecha_despacho")
        ];
        let query = knex.select(columnas)
            .from('inv_planillas_despacho as a')
            .innerJoin('inv_transportadoras as b', 'b.transportadora_id', 'a.inv_transportador_id')
            .innerJoin('system_usuarios as f', 'f.usuario_id', 'a.usuario_id')
            .leftJoin(knex.raw(`
            (
                select
                    a.planilla_id,
                    sum(a.cantidad_cajas) as total_cajas,
                    sum(a.cantidad_neveras) as total_neveras,
                    sum(a.cantidad_bolsas) as total_bolsas
                from
                (
                        select
                            a.inv_planillas_despacho_id as planilla_id,
                            a.cantidad_cajas,
                            a.cantidad_neveras,
                            a.cantidad_bolsas,
                            a.observacion,
                            a.fecha_registro,
                            1
                        from
                            inv_planillas_detalle_farmacias a
                    union
                        select
                            a.inv_planillas_despacho_id as planilla_id,
                            a.cantidad_cajas,
                            a.cantidad_neveras,
                            a.cantidad_bolsas,
                            a.observacion,
                            a.fecha_registro,
                            2
                        from
                            inv_planillas_detalle_clientes a
                    union all
                        select
                            a.inv_planillas_despacho_id as planilla_id,
                            a.cantidad_cajas,
                            a.cantidad_neveras,
                            a.cantidad_bolsas,
                            a.observacion,
                            a.fecha_registro,
                            3
                        from
                            inv_planillas_detalle_empresas a
                   ) as a
                group by
                    1
            ) as g`), function () {
                this.on('g.planilla_id', 'a.id');
            })
            .where('a.id', planillaId);
        // console.log("consultarPlanillaDespacho Query ---------------------------------- ", this.Glb.sql(query))
        return await this.Glb.builderSelectResponse(query);
    }



    /**
        * Descripcion: Consultar los documentos de despachos de un cliente pertenecientes a una planilla
        * @param {planillaId} any{} : prefijo del despacho
        * @param {terminoBusqueda} any{} :
        * @returns {response {error: bool, payload: any[]}}
    */
    async consultarDocumentosPlanillaDespacho(planillaId:string|number, terminoBusqueda:string|number, obj){

        let sqlPage= ''
        
        var sql = planillaId ? ' and a.planilla_id = :1 ' : '';
        if (terminoBusqueda) {
            //sql += ' and ( a.descripcion_destino ' + constants.db.LIKE + ' :2 or a.numero ' + constants.db.LIKE + ' :2)'
            sql += ' and ( a.numero = :2)';
        }
        
        if (obj.page && obj.pageSize) {
            const pagina = obj.page || 1 // Puedes ajustar la variable según tu implementación
            const elementosPorPagina = obj.pageSize  // Puedes ajustar la variable según tu implementación
            const offset = (pagina - 1) * elementosPorPagina

            sqlPage = `limit ${elementosPorPagina}
                offset ${offset}`
        }

        var sql = `
        select
        *,
        false as chequeado
        from
        (
            select
            '0' as tipo,
            'FARMACIAS' as descripcion_tipo,
            a.id,
            (
                SELECT
                muni.municipio
                from
                inv_planillas_despacho as ipd
                INNER JOIN tipo_mpios as muni ON (
                    ipd.ciudad_id = muni.tipo_mpio_id
                    and ipd.departamento_id = muni.tipo_dpto_id
                )
                where
                ipd.id = a.inv_planillas_despacho_id
            ) as ciudad,
            a.inv_planillas_despacho_id as planilla_id,
            a.empresa_id,
            d.descripcion as descripcion_destino,
            d.ubicacion as direccion_destino,
            a.prefijo,
            a.numero,
            b.solicitud_prod_a_bod_ppal_id as numero_pedido,
            a.cantidad_cajas,
            a.cantidad_neveras,
            a.cantidad_bolsas,
            a.temperatura_neveras,
            to_char(a.fecha_registro, 'yyyy-mm-dd hh:mm:ss') as fecha_registro,
            a.observacion,
            '' as descripcion_sede,
            '' as direccion_sede,
            (
                select
                a.prefijo || '-' || a.factura_fiscal
                from
                (
                    SELECT
                    a.prefijo,
                    a.factura_fiscal
                    FROM
                    inv_facturas_despacho as a
                    where
                    pedido_cliente_id = b.solicitud_prod_a_bod_ppal_id
                    UNION
                    SELECT
                    a.prefijo,
                    a.factura_fiscal
                    FROM
                    inv_facturas_agrupadas_despacho_d as a
                    where
                    pedido_cliente_id = b.solicitud_prod_a_bod_ppal_id
                ) as a
            ) as factura,
            a.usuario_id,
            a.lio_id,
            '' as descripcion_destinoc,
            '' as direccion_destinoc
            from
            inv_planillas_detalle_farmacias a
            inner join inv_bodegas_movimiento_despachos_farmacias b on a.empresa_id = b.empresa_id
            and a.prefijo = b.prefijo
            and a.numero = b.numero
            inner join solicitud_productos_a_bodega_principal c on b.solicitud_prod_a_bod_ppal_id = c.solicitud_prod_a_bod_ppal_id
            inner join bodegas d on c.farmacia_id = d.empresa_id
            and c.centro_utilidad = d.centro_utilidad
            and c.bodega = d.bodega
            inner join centros_utilidad e on d.empresa_id = e.empresa_id
            and d.centro_utilidad = e.centro_utilidad
            inner join (
                SELECT
                distinct on(
                    g.cantidad_cajas, g.cantidad_neveras,
                    g.cantidad_bolsas, g.numero, g.prefijo
                ) g.cantidad_cajas,
                g.cantidad_neveras,
                g.cantidad_bolsas,
                g.numero,
                g.prefijo
                FROM
                aprobacion_despacho_planillas f
                INNER JOIN aprobacion_despacho_planillas_d g ON g.id_aprobacion_planillas = f.id_aprobacion_planillas
            ) as f ON (
                f.numero = a.numero
                and f.prefijo = a.prefijo
            )
            UNION
            select
            '1' as tipo,
            'CLIENTES' as descripcion_tipo,
            a.id,
            (
                SELECT
                muni.municipio
                from
                inv_planillas_despacho as ipd
                INNER JOIN tipo_mpios as muni ON (
                    ipd.ciudad_id = muni.tipo_mpio_id
                    and ipd.departamento_id = muni.tipo_dpto_id
                )
                where
                ipd.id = a.inv_planillas_despacho_id
            ) as ciudad,
            a.inv_planillas_despacho_id as planilla_id,
            a.empresa_id,
            d.nombre_tercero as descripcion_destino,
            d.direccion as direccion_destino,
            a.prefijo,
            a.numero,
            b.pedido_cliente_id as numero_pedido,
            a.cantidad_cajas,
            a.cantidad_neveras,
            a.cantidad_bolsas,
            a.temperatura_neveras,
            to_char(a.fecha_registro, 'yyyy-mm-dd hh:mm:ss') as fecha_registro,
            a.observacion,
            f.nombre_tercero as descripcion_sede,
            f.direccion as direccion_sede,
            (
                select
                a.prefijo || '-' || a.factura_fiscal
                from
                (
                    SELECT
                    a.prefijo,
                    a.factura_fiscal
                    FROM
                    inv_facturas_despacho as a
                    where
                    pedido_cliente_id = b.pedido_cliente_id
                    and a.fecha_registro > (current_date - interval '2 month')
                    UNION
                    SELECT
                    a.prefijo,
                    a.factura_fiscal
                    FROM
                    inv_facturas_agrupadas_despacho_d as a
                    where
                    pedido_cliente_id = b.pedido_cliente_id
                    limit
                    1
                ) as a
            ) as factura,
            a.usuario_id,
            a.lio_id,
            '' as descripcion_destinoc,
            '' as direccion_destinoc
            from
            inv_planillas_detalle_clientes a
            inner join inv_bodegas_movimiento_despachos_clientes b on a.empresa_id = b.empresa_id
            and a.prefijo = b.prefijo
            and a.numero = b.numero
            inner join ventas_ordenes_pedidos c on b.pedido_cliente_id = c.pedido_cliente_id
            inner join terceros d on c.tipo_id_tercero = d.tipo_id_tercero
            and c.tercero_id = d.tercero_id
            left join terceros f on c.tipo_id_sede = f.tipo_id_tercero
            and c.sede_id = f.tercero_id
            UNION
            select
            '2' as tipo,
            'EMPRESAS' as descripcion_tipo,
            a.id,
            (
                SELECT
                muni.municipio
                from
                inv_planillas_despacho as ipd
                INNER JOIN tipo_mpios as muni ON (
                    ipd.ciudad_id = muni.tipo_mpio_id
                    and ipd.departamento_id = muni.tipo_dpto_id
                )
                where
                ipd.id = a.inv_planillas_despacho_id
            ) as ciudad,
            a.inv_planillas_despacho_id as planilla_id,
            a.empresa_id,
            case when d.descripcion is not null then d.descripcion else e.nombre_tercero END as descripcion_destino,
            case when d.ubicacion is not null then d.ubicacion else e.direccion END as direccion_destino,
            a.prefijo,
            a.numero,
            0 as numero_pedido,
            a.cantidad_cajas,
            a.cantidad_neveras,
            a.cantidad_bolsas,
            a.temperatura_neveras,
            to_char(a.fecha_registro, 'yyyy-mm-dd hh:mm:ss') as fecha_registro,
            a.observacion,
            '' as descripcion_sede,
            '' as direccion_sede,
            '' as factura,
            a.usuario_id,
            a.lio_id,
            case when a.tercero_id is not null then e.nombre_tercero else null end as descripcion_destinoc,
            case when a.tercero_id is not null then e.direccion else null end as direccion_destinoc
            from
            inv_planillas_detalle_empresas a
            inner join (
                SELECT
                distinct on(
                    g.cantidad_cajas, g.cantidad_neveras,
                    g.cantidad_bolsas, g.numero, g.prefijo
                ) f.cantidad_cajas,
                f.cantidad_neveras,
                f.cantidad_bolsas,
                g.numero,
                g.prefijo
                FROM
                aprobacion_despacho_planillas f
                INNER JOIN aprobacion_despacho_planillas_d g ON g.id_aprobacion_planillas = f.id_aprobacion_planillas
            ) as b ON (
                b.prefijo = a.prefijo
                AND b.numero = a.numero
            )
            left join bodegas d on a.empresa_destino = d.empresa_id
            and a.centro_utilidad = d.centro_utilidad
            and a.bodega = d.bodega
            left join terceros e on a.tipo_id_tercero = e.tipo_id_tercero
            and a.tercero_id = e.tercero_id
        ) as a
        where true ${sql} 
        order by 3
        ${sqlPage};`

        var query = knex.raw(sql, {1: planillaId, 2: terminoBusqueda});
        console.log("consultarDocumentosPlanillaDespacho Query ---------------------------------- ", this.Glb.sql(query))
        let result = await this.Glb.builderSelectResponse(query ,true)
        return this.Glb.checkQueryAll(result)
    }

    async consultarDocumentosPlanillaDespachoDetalle(planilla_id, termino_busqueda, obj){
        var sql1 = "";
        var sql3 = "";
        if (planilla_id !== undefined && planilla_id !== "") {
            sql1 = " and a.planilla_id = :1 ";
        }
        if (termino_busqueda !== undefined && termino_busqueda !== "") {
            sql1 += " and ( a.descripcion_destino " + constants.db.LIKE + " :2 )";
        }

        if (obj.tercero_id !== undefined && obj.tercero_id !== "" && obj.tercero_id !== null && (planilla_id === "" || planilla_id === undefined)) {
            sql1 += " and ( a.tercero_id = :3  and a.tipo_id_tercero = :4 ) ";
            sql3 += " and ( a.tercero_id = :3  and a.tipo_id_tercero = :4 ) ";
        }
        if (obj.modificar === 1) {
            sql1 += " AND b.planilla_id is not null";
            if (planilla_id !== "" && planilla_id !== undefined) {
                if (obj.registro_salida_bodega_id !== undefined && obj.registro_salida_bodega_id !== "") {
                    sql3 += " AND q.registro_salida_bodega_id = " + obj.registro_salida_bodega_id;
                    sql1 += " AND b.registro_salida_bodega_id = " + obj.registro_salida_bodega_id;
                } else {
                    sql3 += " AND q.planilla_id = :1";
                }
            }
            sql3 += " AND q.planilla_id is not null";
        } else if (obj.modificar === 0) {
            // sql1 += " AND b.planilla_id is null";  
            if (planilla_id !== "" && planilla_id !== undefined) {
                sql3 += " AND q.planilla_id = :1";
            }
    //        sql3 += " AND (q.planilla_id is null or q.planilla_id='0')";

            sql3 += " AND q.planilla_id is null";
        }

        var sql = "(  select \
            a.*,\
            case\
                when b.planilla_id is not null then true\
                else false\
            end  as chequeado\
        from\
            ( select\
            '0' as tipo,\
            'FARMACIAS' as descripcion_tipo,\
            a.id,\
            (    SELECT\
                muni.municipio\
            from \
                inv_planillas_despacho as ipd\
            INNER JOIN\
                tipo_mpios as muni\
                    ON (\
                        ipd.ciudad_id = muni.tipo_mpio_id\
                        and ipd.departamento_id = muni.tipo_dpto_id\
                    )\
            where\
                ipd.id = a.inv_planillas_despacho_id ) as ciudad,\
            a.inv_planillas_despacho_id as planilla_id,\
            a.empresa_id,\
            d.descripcion as descripcion_destino,\
            d.tipo_id_tercero,\
            d.tercero_id,\
            d.ubicacion as direccion_destino,\
            a.prefijo,\
            a.numero,\
            b.solicitud_prod_a_bod_ppal_id as numero_pedido,\
            a.cantidad_cajas,\
            a.cantidad_neveras,\
            a.cantidad_bolsas,\
            a.temperatura_neveras,\
            a.observacion,\
            '' as descripcion_sede,\
            '' as direccion_sede,\
            ( select\
                a.prefijo||'-'||a.factura_fiscal\
            from\
                ( SELECT\
                    a.prefijo,\
                    a.factura_fiscal\
                FROM\
                    inv_facturas_despacho as a\
                where\
                    pedido_cliente_id = b.solicitud_prod_a_bod_ppal_id\
                UNION\
                SELECT\
                    a.prefijo,\
                    a.factura_fiscal\
                FROM\
                    inv_facturas_agrupadas_despacho_d as a\
                where\
                    pedido_cliente_id = b.solicitud_prod_a_bod_ppal_id\
            ) as a                    ) as factura,\
        a.usuario_id\
    from\
        inv_planillas_detalle_farmacias a\
    inner join\
        inv_bodegas_movimiento_despachos_farmacias b\
            on a.empresa_id = b.empresa_id\
            and a.prefijo = b.prefijo\
            and a.numero = b.numero\
    inner join\
        solicitud_productos_a_bodega_principal c\
            on b.solicitud_prod_a_bod_ppal_id = c.solicitud_prod_a_bod_ppal_id\
    inner join\
        bodegas d\
            on c.farmacia_id = d.empresa_id\
            and c.centro_utilidad = d.centro_utilidad\
            and c.bodega = d.bodega\
    inner join\
        centros_utilidad e\
            on d.empresa_id = e.empresa_id\
            and d.centro_utilidad = e.centro_utilidad\
    inner join\
        (\
            SELECT\
                distinct\
                    on(g.cantidad_cajas,\
                    g.cantidad_neveras,\
                    g.cantidad_bolsas,\
                    g.numero,\
                    g.prefijo) g.cantidad_cajas,\
                    g.cantidad_neveras,\
                    g.cantidad_bolsas,\
                    g.numero,\
                    g.prefijo\
            FROM\
                aprobacion_despacho_planillas f\
            INNER JOIN\
                aprobacion_despacho_planillas_d g\
                    ON g.id_aprobacion_planillas = f.id_aprobacion_planillas\
            ) as f\
                ON (\
                    f.numero = a.numero\
                    and f.prefijo = a.prefijo\
                )\
        UNION\
        select\
            '1' as tipo,\
            'CLIENTES' as descripcion_tipo,\
            a.id,\
            (                    SELECT\
                muni.municipio\
            from\
                inv_planillas_despacho as ipd\
            INNER JOIN\
                tipo_mpios as muni\
                    ON (\
                        ipd.ciudad_id = muni.tipo_mpio_id\
                        and ipd.departamento_id = muni.tipo_dpto_id\
                    )\
            where\
                ipd.id = a.inv_planillas_despacho_id                    ) as ciudad,\
            a.inv_planillas_despacho_id as planilla_id,\
            a.empresa_id,\
            d.nombre_tercero as descripcion_destino,\
            d.direccion as direccion_destino,\
            d.tipo_id_tercero,\
            d.tercero_id,\
            a.prefijo,\
            a.numero,\
            b.pedido_cliente_id as numero_pedido,\
            a.cantidad_cajas,\
            a.cantidad_neveras,\
            a.cantidad_bolsas,\
            a.temperatura_neveras,\
            a.observacion,\
            f.nombre_tercero as descripcion_sede,\
            f.direccion as direccion_sede,\
            ( select\
                a.prefijo||'-'||a.factura_fiscal\
            from\
                (                     SELECT\
                    a.prefijo,\
                    a.factura_fiscal\
                FROM\
                    inv_facturas_despacho as a\
                where\
                    pedido_cliente_id = b.pedido_cliente_id\
                UNION\
                SELECT\
                    a.prefijo,\
                    a.factura_fiscal\
                FROM\
                    inv_facturas_agrupadas_despacho_d as a\
                where\
                    pedido_cliente_id = b.pedido_cliente_id                    limit 1\
            ) as a                    ) as factura,\
        a.usuario_id\
    from\
        inv_planillas_detalle_clientes a\
    inner join\
        inv_bodegas_movimiento_despachos_clientes b\
            on a.empresa_id = b.empresa_id\
            and a.prefijo = b.prefijo\
            and a.numero = b.numero\
    inner join\
        ventas_ordenes_pedidos c\
            on b.pedido_cliente_id = c.pedido_cliente_id\
    inner join\
        terceros d\
            on c.tipo_id_tercero = d.tipo_id_tercero\
            and c.tercero_id = d.tercero_id\
    left join\
        terceros f\
            on c.tipo_id_sede = f.tipo_id_tercero\
            and c.sede_id = f.tercero_id\
    UNION\
    select\
        '2' as tipo,\
        'EMPRESAS' as descripcion_tipo,\
        a.id,\
        (                    SELECT\
            muni.municipio\
        from\
            inv_planillas_despacho as ipd\
        INNER JOIN\
            tipo_mpios as muni\
                ON (\
                    ipd.ciudad_id = muni.tipo_mpio_id\
                    and ipd.departamento_id = muni.tipo_dpto_id\
                )\
        where\
            ipd.id = a.inv_planillas_despacho_id                    ) as ciudad,\
        a.inv_planillas_despacho_id as planilla_id,\
        a.empresa_id,\
        d.descripcion as descripcion_destino,\
        d.ubicacion as direccion_destino,\
        d.tipo_id_tercero,\
        d.tercero_id,\
        a.prefijo,\
        a.numero,\
        0 as numero_pedido,\
        a.cantidad_cajas,\
        a.cantidad_neveras,\
        a.cantidad_bolsas,\
        a.temperatura_neveras,\
        a.observacion,\
        '' as descripcion_sede,\
        '' as direccion_sede,\
        '' as factura,\
        a.usuario_id\
    from\
        inv_planillas_detalle_empresas a\
    inner join\
        (\
            SELECT\
                distinct\
                    on(g.cantidad_cajas,\
                    g.cantidad_neveras,\
                    g.cantidad_bolsas,\
                    g.numero,\
                    g.prefijo) f.cantidad_cajas,\
                    f.cantidad_neveras,\
                    f.cantidad_bolsas,\
                    g.numero,\
                    g.prefijo\
            FROM\
                aprobacion_despacho_planillas f\
            INNER JOIN\
                aprobacion_despacho_planillas_d g\
                    ON g.id_aprobacion_planillas = f.id_aprobacion_planillas\
            ) as b\
                ON (\
                    b.prefijo = a.prefijo\
                    AND b.numero = a.numero\
                )\
        inner join\
            bodegas d\
                on a.empresa_destino = d.empresa_id\
                and a.centro_utilidad = d.centro_utilidad\
                and a.bodega = d.bodega\
                            ) as a\
            left join\
                inv_registro_salida_bodega_detalle as b\
                    on (\
                        b.prefijo_id=a.prefijo\
                        and a.numero=b.numero\
                        and a.tipo=b.tipo\
                        and a.id=b.id\
                        and a.planilla_id=b.planilla_id\
                        and a.empresa_id=b.empresa_id\
                    )\
            where\
                true\
                " + sql1 + ")";
        var sql2 = "(select\
            '1' as tipo,\
            'CLIENTES' as descripcion_tipo,\
            a.numero as id,\
            d.municipio as ciudad,\
            0 as planilla_id,\
            a.empresa_id,\
            c.nombre_tercero, \
            c.direccion,\
        a.tipo_id_tercero,\
        a.tercero_id,\
            a.prefijo,\
            a.numero,\
            a.pedido_cliente_id as numero_pedido,\
        h.cantidad_cajas,\
        h.cantidad_neveras,\
        h.cantidad_bolsas,\
        cast('0.0' as double precision )  as temperatura_neveras,\
        a.observacion,\
        '' as descripcion_sede,\
        '' as direccion_sede,\
        '' as factura,\
        a.usuario_id,\
            case\
                when q.planilla_id is not null then true\
                else false\
            end  as chequeado\
                \
            from\
                inv_bodegas_movimiento_despachos_clientes as a\
            inner join\
                ventas_ordenes_pedidos as b\
                    on b.pedido_cliente_id = a.pedido_cliente_id\
            inner join terceros as c on a.tipo_id_tercero = c.tipo_id_tercero and a.tercero_id=c.tercero_id\
            inner join tipo_mpios as d on d.tipo_pais_id = c.tipo_pais_id and d.tipo_dpto_id = c.tipo_dpto_id and c.tipo_mpio_id = d.tipo_mpio_id\
            inner join\
            (\
                    SELECT\
                        f.prefijo,\
                        f.numero,\
                        f.cantidad_cajas,\
                        f.cantidad_neveras,\
                        f.cantidad_bolsas\
                    FROM\
                        aprobacion_despacho_planillas_d f\
                    UNION\
                    SELECT\
                        g.prefijo,\
                        g.numero,\
                        g.cantidad_cajas,\
                        g.cantidad_neveras,\
                        g.cantidad_bolsas\
                    FROM\
                        aprobacion_despacho_planillas g\
            ) as h on h.prefijo = a.prefijo and h.numero = a.numero\
            left join\
                inv_registro_salida_bodega_detalle as q\
                    on (\
                        q.prefijo_id=a.prefijo\
                        and a.numero=q.numero\
                        and q.tipo='1'\
                        and q.id=a.numero \
                        and a.empresa_id=q.empresa_id\
                    )\
            where\
                (\
                b.estado_pedido in (\
                        '2', '3', '8', '9','4','5'\
                    ) " + sql3 + "\
                    and a.prefijo || '-' || a.numero NOT IN(\
                        select\
                            b.prefijo || '-' || b.numero\
                        from\
                            inv_planillas_detalle_clientes b\
                    )\
                    and (\
                        a.prefijo || ' ' || a.numero :: varchar ilike'%%'\
                        or a.numero :: varchar ilike'%%'\
                        or a.pedido_cliente_id :: varchar ilike'%%'\
                    )\
                )\
            order by\
                a.fecha_registro desc)";

        var sql3 = sql + " union " + sql2;

        const query_0 = knex.raw(sql3, {1: planilla_id, 2: '%' + termino_busqueda + '%', 3: obj.tercero_id, 4: obj.tipo_id_tercero})
        console.log("consultarDocumentosPlanillaDespachoDetalle Query ---------------------------------- ", query_0.toString());
        return await this.Glb.rawSelectResponse(query_0);
    }

    async documentosDespachosPorCliente(obj:any){
        const pagina = obj.page || 1 // Puedes ajustar la variable según tu implementación
        const elementosPorPagina = obj.pageSize  // Puedes ajustar la variable según tu implementación
        const offset = (pagina - 1) * elementosPorPagina
        
        let fechas = new Date();
        let formato = 'yyyy-MM-dd'; // Cambia el formato según tus necesidades
        fechas.setMonth(fechas.getMonth()-1)
        const formatoFechas = format(fechas, formato);

        
        var columnas = [
            knex.raw(" '1' as tipo"),
            knex.raw("'CLIENTES' as descripcion_tipo"),
            "a.empresa_id",
            "a.prefijo",
            "a.numero",
            "b.estado_pedido as estado",
            knex.raw("a.pedido_cliente_id as numero_pedido"),
            "a.fecha_registro",
            knex.raw("false as check"),
            knex.raw("CONCAT(a.prefijo, ' - ', a.numero, ' - (No Pedido ', a.pedido_cliente_id, ')') as descripcion"),
            knex.raw("case when (\
                        SELECT j.numero\
                        FROM (\
                            SELECT f.prefijo, f.numero, f.id_aprobacion_planillas FROM aprobacion_despacho_planillas_d f \
                            WHERE f.prefijo = a.prefijo AND f.numero = a.numero\
                            UNION\
                            SELECT g.prefijo, g.numero, g.id_aprobacion_planillas FROM aprobacion_despacho_planillas g\
                            WHERE g.prefijo = a.prefijo AND g.numero = a.numero\
                        ) as j limit 1\
                    ) is null then '0'\
                    ELSE '1' end as estado_documento"),
            knex.raw("0 as cajas"),
            knex.raw("0 as nevera"),
            knex.raw("0 as bolsa")
        ];
    
    
        if (obj.estadoListarValidacionDespachos != '1') {
            columnas.push("h.cantidad_cajas");
            columnas.push("h.cantidad_neveras");
            columnas.push("h.cantidad_bolsas");
        }
    
        var query = knex.select(columnas)
                .from("inv_bodegas_movimiento_despachos_clientes as a")
                .innerJoin("ventas_ordenes_pedidos as b", "b.pedido_cliente_id", "a.pedido_cliente_id");
        if (obj.estadoListarValidacionDespachos == '1') {
            // prod innerjoin
            // prueba leftjoin
            query.leftJoin(knex.raw("( SELECT f.prefijo, f.numero FROM aprobacion_despacho_planillas_d f\
                                               UNION SELECT g.prefijo, g.numero FROM aprobacion_despacho_planillas g) as h"), function () {
    
                this.on("h.prefijo", "a.prefijo")
                        .on("h.numero", "a.numero");
            });
        } else {
            // prod innerjoin
            // prueba leftjoin
            query.leftJoin(knex.raw("( SELECT f.prefijo, f.numero, f.cantidad_cajas, f.cantidad_neveras, f.cantidad_bolsas FROM aprobacion_despacho_planillas_d f\
                                               UNION SELECT g.prefijo, g.numero, g.cantidad_cajas, g.cantidad_neveras, g.cantidad_bolsas FROM aprobacion_despacho_planillas g) as h"), function () {
    
                this.on("h.prefijo", "a.prefijo")
                        .on("h.numero", "a.numero");
            });
        }
    
        query.where(function () {
            this.andWhere(knex.raw("a.fecha_registro >= '" + formatoFechas + "'"));
            this.andWhere('a.empresa_id', obj.empresa_id);
            this.andWhere('a.tipo_id_tercero', obj.tipo_id);
            this.andWhere('a.tercero_id', obj.tercero_id);
            this.whereIn('b.estado_pedido', [2, 3, 5, 8, 9]);
            this.andWhere(knex.raw("a.prefijo || '-' || a.numero NOT IN( select b.prefijo || '-' || b.numero from inv_planillas_detalle_clientes b )"));
            this.andWhere(knex.raw("( a.prefijo || ' ' || a.numero :: varchar " + Cnts.db.LIKE + "'%" + obj.termino_busqueda + "%' or \
                        a.numero :: varchar " + Cnts.db.LIKE + "'%" + obj.termino_busqueda + "%' or \
                        a.pedido_cliente_id :: varchar " + Cnts.db.LIKE + "'%" + obj.termino_busqueda + "%')"));
        });
        query.orderBy('a.fecha_registro', 'desc')

        // console.log("documentosDespachosPorCliente Query ---------------------------------- ", query.toString())
        let result = await this.Glb.builderSelectResponse(query ,true)
        return this.Glb.checkQueryAll(result)
    }


    async documentosDespachosPorFarmacia(obj:any){

        const pagina = obj.page || 1 // Puedes ajustar la variable según tu implementación
        const elementosPorPagina = obj.pageSize  // Puedes ajustar la variable según tu implementación
        const offset = (pagina - 1) * elementosPorPagina

        let fechas = new Date();
        let formato = 'yyyy-MM-dd'; // Cambia el formato según tus necesidades
        fechas.setMonth(fechas.getMonth()-1)
        const formatoFechas = format(fechas, formato);

        var columnas = [
            knex.raw("'0' as tipo"),
            knex.raw("'FARMACIAS' as descripcion_tipo"),
            "b.farmacia_id",
            "b.centro_utilidad",
            "b.bodega",
            "b.estado as estado",
            "a.empresa_id",
            knex.raw("e.razon_social as nombre_empresa"),
            "d.centro_utilidad as centro_utilidad_id",
            "d.descripcion as nombre_centro_utilidad",
            "c.bodega as bodega_id",
            "c.descripcion as nombre_bodega",
            "a.prefijo",
            "a.numero",
            "a.solicitud_prod_a_bod_ppal_id as numero_pedido",
            "a.fecha_registro",
            // knex.raw("'0' as estado_documento"),
            knex.raw("case when (\
                SELECT j.numero\
                FROM (\
                    SELECT f.prefijo, f.numero, f.id_aprobacion_planillas FROM aprobacion_despacho_planillas_d f \
                    WHERE f.prefijo = a.prefijo AND f.numero = a.numero\
                    UNION\
                    SELECT g.prefijo, g.numero, g.id_aprobacion_planillas FROM aprobacion_despacho_planillas g\
                    WHERE g.prefijo = a.prefijo AND g.numero = a.numero\
                ) as j limit 1\
            ) is null then '0'\
            ELSE '1' end as estado_documento"),
            knex.raw("false as check"),
            knex.raw("CONCAT(a.prefijo, ' - ', a.numero, ' - (No Pedido ', a.solicitud_prod_a_bod_ppal_id, ')') as descripcion"),
            knex.raw("0 as cajas"),
            knex.raw("0 as nevera"),
            knex.raw("0 as bolsa")
        ];
    
        if (obj.estadoListarValidacionDespachos != 1) {
            columnas.push("h.cantidad_cajas");
            columnas.push("h.cantidad_neveras");
            columnas.push("h.cantidad_bolsas");
            columnas.push("h.id_aprobacion_planillas");
        } else {
            columnas.push(knex.raw("(SELECT id_aprobacion_planillas FROM aprobacion_despacho_planillas_d as bb WHERE bb.prefijo = a.prefijo AND bb.numero = a.numero and (bb.cantidad_cajas > 0 or bb.cantidad_neveras > 0 or bb.cantidad_bolsas > 0) limit 1 ) as id_aprobacion_planillas"));
        }
    
    
        var query = knex.select(columnas)
                .from("inv_bodegas_movimiento_despachos_farmacias as a")
                .innerJoin("solicitud_productos_a_bodega_principal as b", "b.solicitud_prod_a_bod_ppal_id", "a.solicitud_prod_a_bod_ppal_id")
                .innerJoin('bodegas as c', function () {
    
                    this.on("c.empresa_id", "b.farmacia_id")
                            .on("c.centro_utilidad", "b.centro_utilidad")
                            .on("c.bodega", "b.bodega");
                })
                .innerJoin('centros_utilidad as d', function () {
    
                    this.on("d.empresa_id", "c.empresa_id")
                            .on("d.centro_utilidad", "c.centro_utilidad");
                })
                .innerJoin("empresas as e", "e.empresa_id", "d.empresa_id");
        if (obj.estadoListarValidacionDespachos == 1) {
            query.leftJoin(knex.raw("( SELECT f.prefijo, f.numero FROM aprobacion_despacho_planillas_d f\
                                               UNION SELECT g.prefijo, g.numero FROM aprobacion_despacho_planillas g) as h"), function () {
    
                this.on("h.prefijo", "a.prefijo")
                        .on("h.numero", "a.numero");
            });
        } else {
            query.leftJoin(knex.raw("( SELECT f.prefijo, f.numero, f.cantidad_cajas, f.cantidad_neveras, f.cantidad_bolsas, f.id_aprobacion_planillas FROM aprobacion_despacho_planillas_d f\
                                               UNION SELECT g.prefijo, g.numero, g.cantidad_cajas, g.cantidad_neveras, g.cantidad_bolsas, g.id_aprobacion_planillas FROM aprobacion_despacho_planillas g) as h"), function () {
    
                this.on("h.prefijo", "a.prefijo")
                        .on("h.numero", "a.numero");
            });
        }
    
        query.where(function () {
            this.andWhere(knex.raw("a.fecha_registro >= '" + formatoFechas + "'"));
            this.andWhere('a.empresa_id', obj.empresa_id);
            this.andWhere('b.farmacia_id', obj.farmacia_id);
            this.andWhere('b.centro_utilidad', obj.centro_utilidad_id);
            this.andWhere(knex.raw("a.prefijo || '-' || a.numero NOT IN( select b.prefijo || '-' || b.numero from inv_planillas_detalle_farmacias b )"));
            if (obj.estadoListarValidacionDespachos == 1) {
                // this.andWhere(knex.raw("a.prefijo || '-' || a.numero NOT IN( select b.prefijo || '-' || b.numero from aprobacion_despacho_planillas_d b )"));
                this.whereIn('b.estado', [2, 3, 8, 9]);
            }
            this.andWhere(knex.raw("( a.prefijo || ' ' || a.numero :: varchar " + Cnts.db.LIKE + "'%" + obj.termino_busqueda + "%' or \
                        a.numero :: varchar " + Cnts.db.LIKE + "'%" + obj.termino_busqueda + "%' or \
                        a.solicitud_prod_a_bod_ppal_id :: varchar " + Cnts.db.LIKE + "'%" + obj.termino_busqueda + "%')"));
        });

        query.orderBy('a.fecha_registro', 'desc')
        // .limit(elementosPorPagina).
        // offset(offset)

        console.log("documentosDespachosPorFarmacia Query ---------------------------------- ", this.Glb.sql(query))
        let result = await this.Glb.builderSelectResponse(query ,true)
        return this.Glb.checkQueryAll(result)
    }

    async listarPlanillasDespachos(obj){
        const pagina = obj.page || 1 // Puedes ajustar la variable según tu implementación
        const elementosPorPagina = obj.pageSize  // Puedes ajustar la variable según tu implementación
        const offset = (pagina - 1) * elementosPorPagina

        var columnas = [
            "a.id",
            "a.id as numero_guia",
            "a.numero_guia_externo",
            "a.tipo_planilla",
            "b.transportadora_id",
            "b.descripcion as nombre_transportadora",
            "b.placa_vehiculo",
            "a.numero_placa_externo",
            "b.estado as estado_transportadora",
            "a.nombre_conductor",
            "a.observacion",
            "g.total_cajas",
            "g.total_neveras",
            "g.total_bolsas",
            "a.usuario_id",
            "f.nombre as nombre_usuario",
            "a.estado",
            knex.raw("case when a.estado = '0' then 'Anulada' \
                         when a.estado = '1' then 'Activa' \
                         when a.estado = '2' then 'Despachada' end as descripcion_estado"),
            knex.raw("to_char(a.fecha_registro,'dd-mm-yyyy') as fecha_registro"),
            knex.raw("to_char(a.fecha_despacho,'dd-mm-yyyy') as fecha_despacho")
        ];
        var query = knex.select(columnas)
                .from("inv_planillas_despacho as a")
                .innerJoin("inv_transportadoras as b", "b.transportadora_id", "a.inv_transportador_id")
                .innerJoin("system_usuarios as f", "f.usuario_id", "a.usuario_id")
                .leftJoin(knex.raw("(select a.planilla_id, sum(a.cantidad_cajas) as total_cajas, sum(a.cantidad_neveras) as total_neveras, sum(a.cantidad_bolsas) as total_bolsas\
                              from (select a.inv_planillas_despacho_id as planilla_id, a.cantidad_cajas, a.cantidad_neveras, a.cantidad_bolsas, a.observacion, a.fecha_registro, 1\
                          from inv_planillas_detalle_farmacias a\
                          union\
                          select a.inv_planillas_despacho_id as planilla_id, a.cantidad_cajas, a.cantidad_neveras, a.cantidad_bolsas, a.observacion, a.fecha_registro, 2\
                          from inv_planillas_detalle_clientes a\
                          union all\
                          select a.inv_planillas_despacho_id as planilla_id, a.cantidad_cajas, a.cantidad_neveras, a.cantidad_bolsas, a.observacion, a.fecha_registro, 3\
                          from inv_planillas_detalle_empresas a \
                        ) as a group by 1\
                      ) as g "), function () {
    
                    this.on("g.planilla_id", "a.id");
                }).where(knex.raw("a.fecha_registro between '" + obj.fechaInicial + " 00:00:00' and '" + obj.fechaFinal + " 23:59:59'"))
                .andWhere(knex.raw("( a.id::varchar " + Cnts.db.LIKE + "'%" + obj.terminoBusqueda + "%' or\
                        b.descripcion " + Cnts.db.LIKE + "'%" + obj.terminoBusqueda + "%' or\
                        b.placa_vehiculo " + Cnts.db.LIKE + "'%" + obj.terminoBusqueda + "%' or\
                        /*e.pais " + Cnts.db.LIKE + "'%" + obj.terminoBusqueda + "%' or\
                        d.departamento " + Cnts.db.LIKE + "'%" + obj.terminoBusqueda + "%' or\
                        c.municipio " + Cnts.db.LIKE + "'%" + obj.terminoBusqueda + "%' or\
                        */a.nombre_conductor " + Cnts.db.LIKE + "'%" + obj.terminoBusqueda + "%' or\
                        a.observacion " + Cnts.db.LIKE + "'%" + obj.terminoBusqueda + "%' )"))
                // .orderBy('a.id', 'desc')
                .limit(elementosPorPagina).
                offset(offset).orderBy('a.id', 'desc');
    
        // console.log("listarPlanillasDespachos Query ---------------------------------- ", query.toString())
        let result = await this.Glb.builderSelectResponse(query ,true)
        return this.Glb.checkQueryAll(result)
    }

    async listarPlanillasDespachosDoc(obj){
        const pagina = obj.page || 1 // Puedes ajustar la variable según tu implementación
        const elementosPorPagina = obj.pageSize  // Puedes ajustar la variable según tu implementación
        const offset = (pagina - 1) * elementosPorPagina

        var columnas = [
            "a.id",
            "a.id as numero_guia",
            "a.numero_guia_externo",
            "a.tipo_planilla",
            "b.transportadora_id",
            "b.descripcion as nombre_transportadora",
            "b.placa_vehiculo",
            "b.estado as estado_transportadora",
            "a.nombre_conductor",
            "a.observacion",
            "g.total_cajas",
            "g.total_neveras",
            "g.total_bolsas",
            "a.usuario_id",
            "f.nombre as nombre_usuario",
            "a.estado",
            knex.raw("case when a.estado = '0' then 'Anulada' \
                         when a.estado = '1' then 'Activa' \
                         when a.estado = '2' then 'Despachada' end as descripcion_estado"),
            knex.raw("to_char(a.fecha_registro,'dd-mm-yyyy') as fecha_registro"),
            knex.raw("to_char(a.fecha_despacho,'dd-mm-yyyy') as fecha_despacho")
        ];
        var query = knex.select(columnas)
                .from("inv_planillas_despacho as a")
                .innerJoin("inv_transportadoras as b", "b.transportadora_id", "a.inv_transportador_id")
                .innerJoin("system_usuarios as f", "f.usuario_id", "a.usuario_id")
                .leftJoin(knex.raw("(select a.planilla_id, a.numero, sum(a.cantidad_cajas) as total_cajas, sum(a.cantidad_neveras) as total_neveras, sum(a.cantidad_bolsas) as total_bolsas\
                              from (select a.inv_planillas_despacho_id as planilla_id, a.numero, a.cantidad_cajas, a.cantidad_neveras, a.cantidad_bolsas, a.observacion, a.fecha_registro, 1\
                          from inv_planillas_detalle_farmacias a\
                          union\
                          select a.inv_planillas_despacho_id as planilla_id, a.numero, a.cantidad_cajas, a.cantidad_neveras, a.cantidad_bolsas, a.observacion, a.fecha_registro, 2\
                          from inv_planillas_detalle_clientes a\
                          union all\
                          select a.inv_planillas_despacho_id as planilla_id, a.numero, a.cantidad_cajas, a.cantidad_neveras, a.cantidad_bolsas, a.observacion, a.fecha_registro, 3\
                          from inv_planillas_detalle_empresas a \
                        ) as a group by 1,2\
                      ) as g "), function () {
    
                    this.on("g.planilla_id", "a.id");
                }).where(knex.raw("a.fecha_registro between '" + obj.fechaInicial + " 00:00:00' and '" + obj.fechaFinal + " 23:59:59'"))
                .andWhere(knex.raw("g.numero::text " + Cnts.db.LIKE + "'%" + obj.terminoBusqueda + "%'"))
                // .orderBy('a.id', 'desc')
                .limit(elementosPorPagina).
                offset(offset).orderBy('a.id', 'desc');
    
        // console.log("listarPlanillasDespachos Query ---------------------------------- ", query.toString())
        let result = await this.Glb.builderSelectResponse(query ,true)
        return this.Glb.checkQueryAll(result)
    }

    async consultarCantidadCajaNevera(obj){
        var params = {1: obj.empresaId, 2: obj.prefijo, 3: obj.numero};
        var sql = "";
        if (obj.esPlanillas) {
            sql = " SELECT bb.cantidad_cajas as total_cajas, bb.cantidad_neveras as total_neveras, bb.cantidad_bolsas as total_bolsas\
                    FROM aprobacion_despacho_planillas aa \
                    INNER JOIN aprobacion_despacho_planillas_d AS bb ON (aa.id_aprobacion_planillas = bb.id_aprobacion_planillas) \
                    WHERE bb.prefijo = :2 AND bb.numero = :3; ";
        } else {
    
            sql = " SELECT\
                        (\
                                SELECT coalesce(max(b.numero_caja),'0') as total_cajas\
                                FROM inv_bodegas_movimiento_d b  where b.empresa_id = :1\
                                AND  b.prefijo = :2 AND b.numero = :3  and b.tipo_caja = '0'\
                        ) as total_cajas,\
                        (\
                                SELECT coalesce(max(b.numero_caja),'0') as total_neveras\
                                FROM inv_bodegas_movimiento_d b  where b.empresa_id = :1\
                                AND  b.prefijo = :2 AND b.numero = :3  and b.tipo_caja = '1'\
                        ) as total_neveras,\
                        0 as total_bolsas; ";
        }

        var query = knex.raw(sql, params);
        // console.log("Query de consultarCantidadCajaNevera ---------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async ingresar_planilla_despacho(obj:any, transaccion = null){
        var query = knex('inv_planillas_despacho').
            returning('id').
            insert({tipo_planilla: obj.tipo_planilla,
                inv_transportador_id: obj.transportador_id, nombre_conductor: obj.nombre_conductor, observacion: obj.observacion,
                numero_guia_externo: obj.numero_guia_externo, usuario_id: obj.usuario_id, numero_placa_externo: obj.numero_placa_externo
            });
        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        // console.log("ingresar_planilla_despacho Query ---------------------------------- ", this.Glb.sql(query))
        return this.Glb.checkQueryAll(result)
    }

    async ingresar_documentos_planilla(tabla:any, obj:any, transaccion = null){
        var query = knex(knex.raw("" + tabla));

        if (obj.tipo == '2') {

            if (obj.tercero_id != undefined) {
                query.insert({inv_planillas_despacho_id: obj.planilla_id, empresa_id: obj.empresa_id, prefijo: obj.prefijo,
                    numero: obj.numero, cantidad_cajas: obj.cantidad_cajas, cantidad_neveras: obj.cantidad_neveras,
                    temperatura_neveras: obj.temperatura_neveras, observacion: obj.observacion, usuario_id: obj.usuario_id,
                    empresa_destino: obj.empresa_cliente, centro_utilidad: obj.centro_cliente, bodega: obj.bodega_cliente,
                    cantidad_bolsas: obj.cantidad_bolsas, tipo_id_tercero: obj.tipo_id_tercero, tercero_id: obj.tercero_id
                });
            }else{
                query.insert({inv_planillas_despacho_id: obj.planilla_id, empresa_id: obj.empresa_id, prefijo: obj.prefijo,
                    numero: obj.numero, cantidad_cajas: obj.cantidad_cajas, cantidad_neveras: obj.cantidad_neveras,
                    temperatura_neveras: obj.temperatura_neveras, observacion: obj.observacion, usuario_id: obj.usuario_id,
                    empresa_destino: obj.empresa_cliente, centro_utilidad: obj.centro_cliente, bodega: obj.bodega_cliente,
                    cantidad_bolsas: obj.cantidad_bolsas
                });
            }
        } else {
            query.insert({inv_planillas_despacho_id: obj.planilla_id, empresa_id: obj.empresa_id, prefijo: obj.prefijo,
                numero: obj.numero, cantidad_cajas: obj.cantidad_cajas, cantidad_neveras: obj.cantidad_neveras,
                temperatura_neveras: obj.temperatura_neveras, observacion: obj.observacion, usuario_id: obj.usuario_id,
                cantidad_bolsas: obj.cantidad_bolsas
            });
        }
        
        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        // console.log("ingresar_documentos_planilla Query ---------------------------------- ", this.Glb.sql(query))
        return this.Glb.checkQueryAll(result)
    }

    async modificarLioDocumento(obj:any, transaccion = null){

        let tabla = ''
        if (obj.documentos[0].tipo == '0') {
            tabla = "inv_planillas_detalle_farmacias";
        } else if (obj.documentos[0].tipo == '1') {
            tabla = "inv_planillas_detalle_clientes";
        } else if (obj.documentos[0].tipo == '2') {
            tabla = "inv_planillas_detalle_empresas";
        }
        
        var query = knex(knex.raw(tabla))
            .where(knex.raw(`(id, prefijo, numero) in (${obj.documentos.map(doc => `('${doc.id? doc.id : doc.id_aprobacion_planillas}','${doc.prefijo}', '${doc.numero}')`).join(',')})`))
            .update({
                cantidad_cajas: obj.totalCaja,
                cantidad_neveras: obj.cantidadNeveras,
                cantidad_bolsas: obj.cantidadBolsas,
                temperatura_neveras: obj.temperatura,
                observacion: obj.observacion,
                numero_lios: obj.cantidadLios,
            })

        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        // console.log("modificarLioDocumento Query ---------------------------------- ", this.Glb.sql(query))
        return this.Glb.checkQueryAll(result)
    }

    async insertarLioDocumento(obj:any, transaccion = null){

        let documento
        let lengthDatos = obj.documentos.length
        let count = 0
        let sql = ''
        let tabla = ''
        let resultT
        
        while (count < lengthDatos) {
            documento = obj.documentos[count]
            var cantidadCaja = count === 0 ? obj.totalCaja : 0;
            var cantidadNeveras = count === 0 ? obj.cantidadNeveras : 0;
            var cantidadBolsas = count === 0 ? obj.cantidadBolsas : 0;
            count++

            if (documento.tipo == '0') {
                tabla = "inv_planillas_detalle_farmacias";
            } else if (documento.tipo == '1') {
                tabla = "inv_planillas_detalle_clientes";
            }

            if (obj.documentos[0].tipo != '2') {
                sql = "INSERT INTO " + tabla + " (\
                    inv_planillas_despacho_id, \
                    empresa_id, \
                    prefijo,\
                    numero, \
                    cantidad_cajas,\
                    cantidad_neveras,\
                    cantidad_bolsas,\
                    temperatura_neveras,\
                    observacion, \
                    usuario_id,\
                    fecha_registro,\
                    numero_lios,\
                    lio_id)\
                    (select " + obj.numeroGuia + " as inv_planillas_despacho_id,\
                    empresa_id,\
                    prefijo,\
                    numero,\
                    " + cantidadCaja + " as totalCajas,\
                    " + cantidadNeveras + " as cantidad_neveras,\
                    " + cantidadBolsas + " as cantidad_bolsas,\
                    " + obj.temperatura + " as temperatura_neveras,\
                    " +"'"+ obj.observacion +"'"+ " as observacion,\
                    " + parseInt(obj.usuarioId) + " as usuario_id,\
                    now() as fecha_registro,\
                    " + obj.cantidadLios + " as numero_lios, \
                    (SELECT nextval('inv_planilla_despacho_lio_seq'::regclass)) as lio_id \
                    FROM inv_bodegas_movimiento_d\
                    WHERE empresa_id = :1\
                    AND prefijo= :2\
                    AND numero = :3\
                    GROUP BY 1,2,3,4,6,7,8,9,10,1)";
            } else {
                sql = "INSERT INTO inv_planillas_detalle_empresas(\
                    inv_planillas_despacho_id, \
                    empresa_id, \
                    prefijo,\
                    numero, \
                    cantidad_cajas,\
                    cantidad_neveras,\
                    cantidad_bolsas,\
                    temperatura_neveras,\
                    observacion, \
                    usuario_id,\
                    fecha_registro,\
                    empresa_destino, \
                    centro_utilidad,\
                    bodega,\
                    numero_lios,\
                    lio_id\
                    )\
                    (select " + obj.numeroGuia + " as inv_planillas_despacho_id,\
                    aa.empresa_id,\
                    bb.prefijo,\
                    bb.numero,\
                    " + cantidadCaja + " as totalCajas,\
                    " + cantidadNeveras + " as cantidad_neveras,\
                    " + cantidadBolsas + " as cantidad_bolsas,\
                    "+ obj.temperatura +" as temperatura_neveras,\
                    "+"'"+ obj.observacion +"'"+" as observacion,\
                    " + parseInt(obj.usuarioId) + " as usuario_id,\
                    now() as fecha_registro,\
                    :4 as empresa_destino,\
                    :5 as centro_utilidad,\
                    :6 as bodega,\
                    " + obj.cantidadLios + " as numero_lios, \
                    (SELECT nextval('inv_planilla_despacho_lio_seq'::regclass)) as lio_id \
                    FROM aprobacion_despacho_planillas as aa \
                    INNER JOIN aprobacion_despacho_planillas_d as bb ON aa.id_aprobacion_planillas = bb.id_aprobacion_planillas\
                    WHERE  aa.empresa_id = :1\
                    AND bb.prefijo= :2\
                    AND bb.numero = :3\
                    GROUP BY 1,2,3,4,5,6,7,8,9,10,1)";
            }

            var query = knex.raw(sql, {1: documento.empresa_id, 2: documento.prefijo, 3: documento.numero, 4: obj.empresaId, 5: obj.centroUtilidadId, 6: obj.bodegaId});

            if (transaccion)
                query.transacting(transaccion)
            let result = await this.Glb.builderSelectResponse(query, true, transaccion)
            
            resultT = await this.Glb.checkQueryAll(result, 'Error al insertar lios', null, null, transaccion)
            // if(count == lengthDatos){
            //     return result
            // }
        }

        return resultT
    }

    async eliminarDocumentoPlanilla(obj:any, transaccion = null){

        let parametros
        const objetosCheckTrue = obj.documentos.filter(objeto => objeto.check === true);
        let lengthDatos = objetosCheckTrue.length
        let count = 0
        let sql = ''
        let tabla = ["inv_planillas_detalle_farmacias", "inv_planillas_detalle_clientes", "inv_planillas_detalle_empresas"]
        let selecTabla = ''

        while (count < lengthDatos) {
            parametros = objetosCheckTrue[count]
            var tipo = parametros.tipo; // 0= farmacias 1 = clientes 2 = Otras empresas
            selecTabla = tabla[tipo];
            
            count++

            var query =  knex(knex.raw(selecTabla)).
                where('inv_planillas_despacho_id', obj.planilla_id).
                andWhere('empresa_id', obj.empresaId).
                andWhere('prefijo', parametros.prefijo).
                andWhere('numero', parametros.numero).
                del();

            if (transaccion) 
                query.transacting(transaccion)

            console.log("modificarLioDocumento Query ---------------------------------- ", this.Glb.sql(query))
            let result = await this.Glb.builderSelectResponse(query, true, transaccion)
            await this.Glb.checkQueryAll(result, 'El documento no se puede eliminar con la empresa seleccionada (cambiar de empresa para poder eliminar el documento)', null, null, transaccion)
        }

        return
    }

    async modificarEstadoVantasOrdenesPedidos(parametros:any, transaccion = null){
        var query = knex("ventas_ordenes_pedidos")
            // .where('pedido_cliente_id', parametros.numero_pedido).
            .where(knex.raw(`(pedido_cliente_id) in (${parametros.documentos.map(doc => `('${doc.numero_pedido}')`).join(',')})`))
            .update({
                estado_pedido: '3'
            });

        if (transaccion) 
            query.transacting(transaccion)

        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        console.log("modificarEstadoVantasOrdenesPedidos Query ---------------------------------- ", this.Glb.sql(query))
        return this.Glb.checkQueryAll(result)
    }

    async consultaDocumentoPlatillasDespacho(planilla_id, termino_busqueda){
        var sqlF = "";
    if (planilla_id !== undefined && planilla_id !== "") {
        sqlF = " and a.planilla_id = :1 ";
    }
    if (termino_busqueda !== undefined && termino_busqueda !== "") {
//        sql += " and ( a.descripcion_destino " + Cnts.db.LIKE + " :2 or a.numero " + Cnts.db.LIKE + " :2)"
        sqlF += " and ( a.numero = :2)";
    }

    var sql = " select *,false as chequeado from (\
                    select \
                    '0' as tipo,\
                    'FARMACIAS' as descripcion_tipo,\
                    a.id,\
                    (\
                    SELECT muni.municipio\
                    from inv_planillas_despacho as ipd\
                    INNER JOIN tipo_mpios as muni ON (ipd.ciudad_id = muni.tipo_mpio_id and ipd.departamento_id = muni.tipo_dpto_id)\
                    where ipd.id = a.inv_planillas_despacho_id\
                    ) as ciudad,\
                    a.inv_planillas_despacho_id as planilla_id,\
                    a.empresa_id,\
                    d.descripcion as descripcion_destino,\
                    d.ubicacion as direccion_destino,\
                    a.prefijo,\
                    a.numero,\
                    b.solicitud_prod_a_bod_ppal_id as numero_pedido,\
                    a.cantidad_cajas,\
                    a.cantidad_neveras,\
                    a.cantidad_bolsas,\
                    a.temperatura_neveras,\
                    a.observacion,\
                    '' as descripcion_sede,\
                    '' as direccion_sede,\
                    ( select a.prefijo||'-'||a.factura_fiscal\
                    from( \
                    SELECT a.prefijo,a.factura_fiscal\
                    FROM  inv_facturas_despacho as a\
                    where pedido_cliente_id = b.solicitud_prod_a_bod_ppal_id\
                    UNION\
                    SELECT a.prefijo,a.factura_fiscal\
                    FROM  inv_facturas_agrupadas_despacho_d as a\
                    where pedido_cliente_id = b.solicitud_prod_a_bod_ppal_id\
                    ) as a\
                    ) as factura,\
                    a.usuario_id,\
                    a.lio_id,\
                    '' as descripcion_destinoc,\
                    '' as direccion_destinoc \
                    from inv_planillas_detalle_farmacias a\
                    inner join inv_bodegas_movimiento_despachos_farmacias b on a.empresa_id = b.empresa_id and a.prefijo = b.prefijo and a.numero = b.numero\
                    inner join solicitud_productos_a_bodega_principal c on b.solicitud_prod_a_bod_ppal_id = c.solicitud_prod_a_bod_ppal_id\
                    inner join bodegas d on c.farmacia_id = d.empresa_id and c.centro_utilidad = d.centro_utilidad and c.bodega = d.bodega\
                    inner join centros_utilidad e on d.empresa_id = e.empresa_id and d.centro_utilidad = e.centro_utilidad\
                    inner join (\n\
                        SELECT  distinct on(g.cantidad_cajas,g.cantidad_neveras,g.cantidad_bolsas, g.numero, g.prefijo) g.cantidad_cajas, g.cantidad_neveras, g.cantidad_bolsas, g.numero, g.prefijo \
                        FROM aprobacion_despacho_planillas f \n\
                        INNER JOIN aprobacion_despacho_planillas_d g ON g.id_aprobacion_planillas = f.id_aprobacion_planillas\
                    ) as f ON (f.numero = a.numero and f.prefijo = a.prefijo)\
                    UNION \
                    select \
                    '1' as tipo,\
                    'CLIENTES' as descripcion_tipo,\
                    a.id,\
                    (\
                    SELECT muni.municipio\
                    from inv_planillas_despacho as ipd\
                    INNER JOIN tipo_mpios as muni ON (ipd.ciudad_id = muni.tipo_mpio_id and ipd.departamento_id = muni.tipo_dpto_id)\
                    where ipd.id = a.inv_planillas_despacho_id\
                    ) as ciudad,\
                    a.inv_planillas_despacho_id as planilla_id,\
                    a.empresa_id,\
                    d.nombre_tercero as descripcion_destino,\
                    d.direccion as direccion_destino,\
                    a.prefijo,\
                    a.numero,\
                    b.pedido_cliente_id as numero_pedido,\
                    a.cantidad_cajas,\
                    a.cantidad_neveras,\
                    a.cantidad_bolsas,\
                    a.temperatura_neveras,\
                    a.observacion,\
                    f.nombre_tercero as descripcion_sede,\
                    f.direccion as direccion_sede,\
                    ( select a.prefijo||'-'||a.factura_fiscal\
                    from( \
                    SELECT a.prefijo,a.factura_fiscal\
                    FROM  inv_facturas_despacho as a\
                    where pedido_cliente_id = b.pedido_cliente_id\
                    and a.fecha_registro > (current_date - interval '2 month')\
                    UNION\
                    SELECT a.prefijo,a.factura_fiscal\
                    FROM  inv_facturas_agrupadas_despacho_d as a\
                    where pedido_cliente_id = b.pedido_cliente_id\
                    limit 1\
                    ) as a\
                    ) as factura,\
                    a.usuario_id,\
                    a.lio_id,\
                    '' as descripcion_destinoc,\
                    '' as direccion_destinoc \
                    from inv_planillas_detalle_clientes a\
                    inner join inv_bodegas_movimiento_despachos_clientes b on a.empresa_id = b.empresa_id and a.prefijo = b.prefijo and a.numero = b.numero\
                    inner join ventas_ordenes_pedidos c on b.pedido_cliente_id = c.pedido_cliente_id\
                    inner join terceros d on c.tipo_id_tercero = d.tipo_id_tercero and c.tercero_id = d.tercero_id\
                    left join terceros f on c.tipo_id_sede = f.tipo_id_tercero and c.sede_id = f.tercero_id\
                    UNION\
                    select \
                    '2' as tipo,\
                    'EMPRESAS' as descripcion_tipo,\
                    a.id,\
                    (\
                    SELECT muni.municipio\
                    from inv_planillas_despacho as ipd\
                    INNER JOIN tipo_mpios as muni ON (ipd.ciudad_id = muni.tipo_mpio_id and ipd.departamento_id = muni.tipo_dpto_id)\
                    where ipd.id = a.inv_planillas_despacho_id\
                    ) as ciudad,\
                    a.inv_planillas_despacho_id as planilla_id,\
                    a.empresa_id,\
                    case when d.descripcion is not null then d.descripcion else e.nombre_tercero END as descripcion_destino,\
                    case when d.ubicacion is not null then d.ubicacion else e.direccion END as direccion_destino,\
                    a.prefijo,\
                    a.numero,\
                    0 as numero_pedido,\
                    a.cantidad_cajas,\
                    a.cantidad_neveras,\
                    a.cantidad_bolsas,\
                    a.temperatura_neveras,\
                    a.observacion,\
                    '' as descripcion_sede,\
                    '' as direccion_sede,\
                    '' as factura,\
                    a.usuario_id,\
                    a.lio_id,\
                    case when a.tercero_id is not null then e.nombre_tercero else null end as descripcion_destinoc,\
                    case when a.tercero_id is not null then e.direccion else null end as direccion_destinoc\
                    from inv_planillas_detalle_empresas a\
                    inner join (\
                        SELECT distinct on(g.cantidad_cajas,g.cantidad_neveras,g.cantidad_bolsas, g.numero, g.prefijo) f.cantidad_cajas, f.cantidad_neveras, f.cantidad_bolsas, g.numero, g.prefijo\
                        FROM aprobacion_despacho_planillas f \
                        INNER JOIN aprobacion_despacho_planillas_d g ON g.id_aprobacion_planillas = f.id_aprobacion_planillas\
                    ) as b ON (b.prefijo = a.prefijo AND b.numero = a.numero)\
                    left join bodegas d on a.empresa_destino = d.empresa_id and a.centro_utilidad = d.centro_utilidad and a.bodega = d.bodega\
                    left join terceros e on a.tipo_id_tercero = e.tipo_id_tercero and a.tercero_id = e.tercero_id\
                ) as a where true " + sqlF + " order by 3;"
        
        let query = knex.raw(sql, {1: planilla_id, 2: termino_busqueda})
        // console.log("consultaDocumentoPlatillasDespacho Query ---------------------------------- ", this.Glb.sql(query))
        let result = await this.Glb.builderSelectResponse(query, true)
        return this.Glb.checkQueryAll(result)
    }

    async modificarDocumentoPlanilla(obj: any, transaccion = null){

        let temperatura = '0'

        if (obj.cantidad_neveras > 0) {
            obj.temperatura_neveras = '3.2'
        }

        var query = knex(knex.raw(obj.tabla))
            .where('id', obj.id)
            .andWhere('prefijo', obj.prefijo)
            .andWhere('numero', obj.numero)
            .update({
                cantidad_cajas: obj.cantidad_cajas,
                cantidad_neveras: obj.cantidad_neveras,
                cantidad_bolsas: obj.cantidad_bolsas,
                temperatura_neveras: temperatura
        });

        if (transaccion) 
            query.transacting(transaccion)

        // console.log("insertarProductoUbicacion Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        return await this.Glb.checkQueryAll(result, 'Error al actualizar el documento', null, null, transaccion)
    }

    async modificar_estado_planilla_despacho(planilla_id, estado, transaccion = null){
        var sql = " update inv_planillas_despacho set estado = :2, fecha_despacho = NOW() where id = :1; ";
        var parametros = {1: planilla_id, 2: estado};

        let query = knex.raw(sql, parametros)

        if (transaccion) 
            query.transacting(transaccion)

        // console.log("modificar_estado_planilla_despacho Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        return await this.Glb.checkQueryAll(result, 'Error al actualizar estado planilla a despacho', null, null, transaccion)
    }

    async modificarPlanilla(obj, transaccion = null){
        var query = knex("inv_planillas_despacho").
        where('id', obj.numeroPlanilla).
        update(
            {
                "inv_transportador_id": obj.transportador_id,
                "nombre_conductor": obj.nombre_conductor,
                "observacion": obj.observacion,
                "numero_guia_externo": obj.numero_guia_externo,
                "numero_placa_externo": obj.numero_placa_externo,
                "tipo_planilla": obj.tipo_planilla
            });

        if (transaccion) 
            query.transacting(transaccion)

        // console.log("modificarPlanilla Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        return await this.Glb.checkQueryAll(result, 'Error al actualizar el documento', null, null, transaccion)
    }


    /**
     * Consulta las formulas de los pedidos pasados como parametro
     * @param {any} numerosPedidos - numeros de pedidos a consultar
     * @returns {Promise<any[]>} - lista de formulas encontradas
     */
    async listarFormulasPorPedido(numerosPedidos: number[]) {
        // Obtener la fecha actual menos 60 días en formato 'YYYY-MM-DD'
        const fechaLimite = new Date();
        fechaLimite.setDate(fechaLimite.getDate() - 60);
        const fechaFormateada = fechaLimite.toISOString().split("T")[0]; // Formato 'YYYY-MM-DD'
    
        var columnas = [
            "tdp.formula_id",
            knex.raw("coalesce(tdp.pedido_duana, tdp.pedido_farmacia) as numero_pedido"),
            knex.raw("coalesce(efe.id_estado_sms, de.id_estado_sms) as id_estado_sms"),
            "p.celular_telefono",
            "p.primer_nombre",
            "p.primer_apellido",
            "p.paciente_id",
            "efe.formula_id AS formula_id_esm",
            "de.evolucion_id AS evolucion_id_de"
        ];
    
        var query = knex.select(columnas)
            .from("tramites_dispensacion_pendientes as tdp")
            .leftJoin("esm_formula_externa as efe", function () {
                this.on("tdp.formula_id", "efe.formula_id")
                    .andOn("efe.fecha_registro", ">=", knex.raw("?", [fechaFormateada])); // Filtro de fecha
            })
            .leftJoin("dispensacion_estados as de", function () {
                this.on("tdp.formula_id", "de.formula_id")
                    .andOn("de.fecha_registro", ">=", knex.raw("?", [fechaFormateada])); // Filtro de fecha
            })
            .leftJoin("pacientes as p", function () {
                this.on("efe.paciente_id", "p.paciente_id")
                    .andOn("efe.tipo_id_paciente", "p.tipo_id_paciente")
                    .orOn("de.paciente_id", "p.paciente_id")
                    .andOn("de.tipo_id_paciente", "p.tipo_id_paciente");
            })
            .whereIn("tdp.pedido_farmacia", numerosPedidos)
            .orWhereIn("tdp.pedido_duana", numerosPedidos);
    
        // console.log("listarFormulasConPaciente Query ---------------------------------- ", this.Glb.sql(query));
    
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result);
    }
    
    async obtenerParametrosSms(){
        var query = knex("parametros_sms").where('id', 1);

        // console.log("obtenerParametrosSms Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result);
    }

    async insertarLogSMS(obj: any) {
        var query = knex('logs_sms')
            .returning('id')
            .insert({
                formula_id: obj.formula_id,
                celular: obj.celular,
                respuesta_servicio: obj.respuesta_servicio,
                mensaje_enviado: obj.mensaje
            });    
        // console.log("insertarLogSMS Query ---------------------------------- ", this.Glb.sql(query));
    
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result);
    }

    async actualizarEstadoSmsHc(evolucionId, estado){
        var query = knex('dispensacion_estados')
        .where({ evolucion_id: evolucionId })
        .update({ id_estado_sms: estado })

        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result);
    }

    async actualizarEstadoSmsExterna(formula_id, estado){
        var query = knex('esm_formula_externa')
        .where({ formula_id: formula_id })
        .update({ id_estado_sms: estado })

        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result);
    }
    
    async insertarRutas(obj, transaccion = null){
        let query = knex('rutas_despacho').insert(
            obj.datos.map(ruta => {
              return {
                cedula: ruta.cedula,
                conteo_paradas: ruta.conteo_paradas,
                nombre_ubicacion: ruta.nombre_ubicacion,
                id_ubicacion: ruta.id_ubicacion,
                distancia_recorrida: ruta.distancia_recorrida,
                tiempo_manejo: ruta.tiempo_manejo,
                hora_llegada: ruta.hora_llegada,
                hora_salida: ruta.hora_salida,
                tiempo_trabajo: ruta.tiempo_trabajo,
                ganancia_recaudada: ruta.ganancia_recaudada,
                monto_recojo: ruta.monto_recojo,
                monto_entrega: ruta.monto_entrega,
                recojo_acumulado: ruta.recojo_acumulado,
                entrega_subtractiva: ruta.entrega_subtractiva,
                carga: ruta.carga,
                observaciones: ruta.observaciones,
                usuario_id: obj.usuarioId
              };
            })
          );
          
        
        if (transaccion) 
            query.transacting(transaccion)

        // console.log("insertarRutas Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        return await this.Glb.checkQueryAll(result, 'Error al insertar rutas', null, null, transaccion)
    }

    async listarRutas(obj: any){
        const pagina = obj.page || 1 // Puedes ajustar la variable según tu implementación
        const elementosPorPagina = obj.pageSize  // Puedes ajustar la variable según tu implementación
        const offset = (pagina - 1) * elementosPorPagina

        let query = knex
            .select([
                "b.numero_placa_externo",
                "b.nombre_conductor",
                knex.raw("to_char(b.fecha_despacho, 'dd-mm-yyyy') as fecha_despacho"),
                "a.cedula",
                "a.nombre_ubicacion",
                "a.hora_llegada",
                "a.hora_salida",
                "a.fecha_registro",
                knex.raw("to_char(a.firma_paciente, 'dd-mm-yyyy HH24:MI:SS') as firma_paciente"),
                "a.observaciones",
                "a.estado"
            ])
            .from("rutas_despacho as a")
            .leftJoin("inv_planillas_despacho as b", "a.id_planilla_despacho", "b.id")
            .whereBetween(knex.raw("DATE(a.fecha_registro)"), [obj.fechaInicial, obj.fechaFinal])
            .andWhere("a.estado", true)
            .limit(elementosPorPagina)
            .offset(offset)
            .orderBy("a.id", "desc");

        // console.log("listarRutas Query ---------------------------------- ", query.toString())
        let result = await this.Glb.builderSelectResponse(query, true)
        return this.Glb.checkQueryAll(result, 'No se encontro informacion para la fecha suministrada')
    }

    async desactivarEstadoRutas(transaccion = null){
        const fechaActual = new Date();
        const fechaFormateada = fechaActual.toISOString().split('T')[0]; // 'YYYY-MM-DD'

        let query = knex('rutas_despacho')
            .update({ estado: false })
            .whereRaw('DATE(fecha_registro) = ?', [fechaFormateada]);
        
        if (transaccion) 
            query.transacting(transaccion)

        // console.log("desactivarEstadoRutas Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        return await this.Glb.checkQueryAll(result, 'Error al actualizar el estado de las rutas', null, null, transaccion)
    }

    /**
     * Adiciona una planilla de despacho a las rutas del dia actual, segun las cedulas pasadas por parametro.
     * @param {Object} obj - un objeto que contiene la planilla id y un arreglo de cedulas.
     * @param {number} obj.planilla_id - el id de la planilla de despacho.
     * @param {Object[]} obj.cedulas - un arreglo de objetos que contiene la cedula del paciente.
     * @returns {Object} un objeto que contiene una respuesta estandar.     
     */
    async adicionarPlanillaRutas(obj){
        const fechaActual = new Date();
        const fechaFormateada = fechaActual.toISOString().split('T')[0]; // 'YYYY-MM-DD'

        const cedulas = obj.cedulas.map((item: any) => item.paciente_id);

        let query = knex('rutas_despacho')
            .update({ id_planilla_despacho: obj.planilla_id })
            .whereRaw('DATE(fecha_registro) = ?', [fechaFormateada])
            .whereIn('cedula', cedulas)
            .andWhere("estado", true)
        
        // console.log("adicionarPlanillaRutas Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true)
        return await this.Glb.checkQueryAll(result)
    }

    async obtenerRutasPorCedulas(obj) {
        const fechaActual = new Date();
        const fechaFormateada = fechaActual.toISOString().split('T')[0]; // 'YYYY-MM-DD'
        let cedulas
        
        if (Array.isArray(obj.cedulas)) {
            cedulas = obj.cedulas.map((item: any) => item.paciente_id);
        } else {
            cedulas = [obj.cedulas.paciente_id]
        }
    
        let query = knex('rutas_despacho')
            .select('*') // Trae todos los campos
            .whereRaw('DATE(fecha_registro) = ?', [fechaFormateada])
            .whereIn('cedula', cedulas);
    
        // console.log("obtenerRutasPorCedulas Query ---------------------------------- ", this.Glb.sql(query));
    
        let result = await this.Glb.builderSelectResponse(query, true);
        return await this.Glb.checkQueryAll(result);
    }




    async registrarEliminadosPlanilla(obj, transaccion = null){
        let docsInsert = obj.documentos.map(doc => {
            return {
                inv_planillas_despacho_id: doc.planilla_id,
                empresa_id: doc.empresa_id,
                prefijo: doc.prefijo,
                numero: doc.numero,
                tipo: doc.tipo,
                numero_pedido: doc.numero_pedido,
                usuario_id: doc.usuario_id,
                fecha_registro_planilla: doc.fecha_registro,
                fecha_eliminacion_planilla: 'now()'
            };
        });
        let query = knex("inv_planillas_documentos_en_tramite_eliminados_log").insert(docsInsert);
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query , true, transaccion);
        result = await this.Glb.query({result, cero: 'Error al insertar los logs de documentos eliminados.', transaccion});
        console.log('result :::::::::::::::', result, docsInsert.length);
        if(result != docsInsert.length) throw {msg: 'Se ha presentado un error al insertar todos los logs.'}
        return result;
    }

}
export default PlanillasDespachoQuery;

