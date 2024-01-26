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
        console.log('.toString()', query.toString());

        query.limit(Stns.limit).offset(((pagina || 1) - 1) * Stns.limit);
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }


    async listarPedidosClientes(obj){
        // const formato = 'YYYY-MM-DD';
        // const fechaInicial = G.moment(obj.fechaInicial).format(formato) + ' 00:00:00';
        // const fechaFinal = G.moment(obj.fechaFinal).format(formato) + ' 23:59:59';

        // const columnQuery = [
        //     "b.prefijo",
        //     "b.numero",
        //     "a.tipo_id_tercero",
        //     "a.tercero_id",
        //     "c.nombre_tercero",
        //     "c.direccion",
        //     "a.pedido_cliente_id",
        //     "a.fecha_registro",
        //     "a.tipo_id_vendedor",
        //     "a.vendedor_id",
        //     "a.empresa_id",
        //     "d.nombre",
        //     "a.observacion",
        //     "c.telefono",
        //     "a.seleccionado"
        // ];

        // const subQuery1 = knex
        //     .select([
        //         knex.raw("DISTINCT ON (x.pedido_cliente_id) x.*")/*,  "x.numero", "x.prefijo"*/
        //     ])
        //     .from("inv_bodegas_movimiento_despachos_clientes as x")
        //     .innerJoin("inv_bodegas_movimiento AS c", function () {
        //         this.on("x.empresa_id", "c.empresa_id")
        //             .on("x.prefijo", "c.prefijo")
        //             .on("x.numero", "c.numero")
        //     }).leftJoin("inv_bodegas_movimiento_devolucion_cliente AS d", function () {
        //         this.on("x.prefijo", "d.prefijo_doc_cliente")
        //             .on("x.numero", "d.numero_doc_cliente")
        //             .on(knex.raw("d.tipo_id_tercero = '" + obj.tipoIdTercero + "'"))
        //             .on(knex.raw("d.tercero_id = '" + obj.terceroId + "'"))
        //     }).leftJoin("inv_bodegas_movimiento_tmp_devolucion_cliente AS e", function () {
        //         this.on("x.prefijo", "e.prefijo")
        //             .on("x.numero", "e.numero")
        //             .on(knex.raw("e.tipo_id_tercero = '" + obj.tipoIdTercero + "'"))
        //             .on(knex.raw("e.tercero_id = '" + obj.terceroId + "'"))
        //     })
        //     .where("x.factura_gener", '0')
        //     .andWhere("x.empresa_id", obj.empresaId)
        //     .andWhere('c.sw_estado', '1')
        //     .andWhere(knex.raw("d.numero is NULL"))
        //     .andWhere(knex.raw("e.numero is NULL"));

        // if (obj.pedidoClienteId !== "") {
        //     subQuery1.andWhere('x.pedido_cliente_id', obj.pedidoClienteId);
        // }

        // if (obj.pedidoMultipleFarmacia === '1') {
        //     subQuery1.andWhere(knex.raw(`x.fecha_registro >= '${fechaInicial}' `));
        //     subQuery1.andWhere(knex.raw(`x.fecha_registro <= '${fechaFinal}' `));
        // }

        // if (obj.terceroId && obj.tipoIdTercero) {
        //     subQuery1.andWhere('x.tipo_id_tercero', obj.tipoIdTercero)
        //     subQuery1.andWhere('x.tercero_id', obj.terceroId)
        // }

        // subQuery1.as('b');

        // const query = knex
        //     .select(columnQuery)
        //     .from("ventas_ordenes_pedidos as a")
        //     .innerJoin(subQuery1, "a.pedido_cliente_id", "b.pedido_cliente_id")
        //     .innerJoin("terceros as c", function () {
        //         this.on("a.tipo_id_tercero", "c.tipo_id_tercero")
        //             .on("a.tercero_id", "c.tercero_id");
        //     })
        //     .innerJoin("vnts_vendedores as d", function () {
        //         this.on("a.tipo_id_vendedor", "d.tipo_id_vendedor")
        //             .on("a.vendedor_id", "d.vendedor_id");
        //     })
        //     .where('estado_factura_fiscal', 'not in', 2)
        //     .andWhere('a.bodega_destino', obj.bodega)
        //     .andWhere('a.pedido_multiple_farmacia', obj.pedidoMultipleFarmacia)
        //     .andWhere('estado_proceso', obj.estadoProcesoPedido);

        //     if (obj.tipoIdTercero !== "") {
        //         query.andWhere('a.tipo_id_tercero', obj.tipoIdTercero)
        //             .andWhere('a.tercero_id', obj.terceroId);
        //     }

        //     query.orderBy("a.fecha_registro", 'desc');
        //     //query.limit(2);

        // if (obj.pagina) query.limit(Stns.limit).offset((obj.pagina - 1) * Stns.limit);
        // let result = await this.Glb.builderSelectResponse(query);
        // return this.Glb.checkQueryAll(result);
    }



}
