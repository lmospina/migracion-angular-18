import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Stns from '../../lib/Settings';
import Cnts from '../../lib/Constants';

class PlanillasDespachoQuery {

    Error: Error;
    Settings: any;
    Cnts: any;
    Glb: Global;
    knex: any = knex;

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
        return await this.Glb.builderSelectResponse(query);
    }



    /**
        * Descripcion: Consultar los documentos de despachos de un cliente pertenecientes a una planilla
        * @param {planillaId} any{} : prefijo del despacho
        * @param {terminoBusqueda} any{} :
        * @returns {response {error: bool, payload: any[]}}
    */
    async consultarDocumentosPlanillaDespacho(planillaId:string|number, terminoBusqueda:string|number){
        var sql = planillaId ? ' and a.planilla_id = :1 ' : '';
        if (terminoBusqueda) {
            //sql += ' and ( a.descripcion_destino ' + G.constants.db().LIKE + ' :2 or a.numero ' + G.constants.db().LIKE + ' :2)'
            sql += ' and ( a.numero = :2)';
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
            a.lio_id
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
            a.lio_id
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
            a.observacion,
            '' as descripcion_sede,
            '' as direccion_sede,
            '' as factura,
            a.usuario_id,
            a.lio_id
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
        where true ${sql} order by 3;`

        var query = knex.raw(sql, {1: planillaId, 2: terminoBusqueda});
        return await this.Glb.builderSelectResponse(query);
    }

    async consultarDocumentosPlanillaDespachoDetalle(obj:any){
        //queda pendiente para finalizar
    }
}
export default PlanillasDespachoQuery;

