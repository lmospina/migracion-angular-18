import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Stns from '../../lib/Settings';

class Query {

    Error: Error;
    Glb: Global;
    knex: any = knex;

    constructor() {
        this.Error = new Error();
        this.Glb = new Global();
    }

    async esFormulaFarmaciaApoyo(obj: any) {

        let sql = `select
                    pfa.pendientes_farmacias_apoyo_id,
                    pfa.evolucion_id,
                    pfa.farmacia_apoyo,
                    pfa.empresa_id,
                    pfa.centro_utilidad,
                    pfa.bodega,
                    ufa2.usuario_id
                from
                    pendientes_farmacias_apoyo as pfa
                    left join (
                        select
                            *
                        from
                            usuarios_farmacias_apoyo ufa
                        where
                            ufa.usuario_id = :1
                            and ufa.estado = '1'
                    ) as ufa2 on pfa.farmacia_apoyo = ufa2.farmacia_apoyo_id
                where
                    pfa.evolucion_id = :2
                    and pfa.estado = '1'
                    and pfa.tipo_formula = '1';`;

        const query = knex.raw(sql, { 1: obj.usuarioId, 2: obj.numero_formula });
        console.log("Query de esFormulaFarmaciaApoyo", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);

    }


    async listarTipoDocumento(data: any) {

        let sql = `select
            "tipo_id_tercero" as "id",
            "descripcion"
        from
            "tipo_id_terceros"
        order by
            "tipo_id_tercero" asc`;
        const query = knex.raw(sql, {});
        console.log("Query de listarTipoDocumento", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al listar los tipos de documentos', null, null);
    }

    async esUsuarioFarmaciaApoyo(obj, transaccion = null) {

        var sql = ` select
                        *
                    from
                        usuarios_farmacias_apoyo ufa
                    where
                        usuario_id = :1
                        and estado = '1';`

        const query = knex.raw(sql, { 1: obj.usuarioId });
        if (transaccion) query.transacting(transaccion);
        console.log("Query de esUsuarioFarmaciaApoyo", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    /**
     *
     * @param obj
     * @returns
     */

    async listarFarmaciasApoyo(obj) {
        var where = (obj.filtro != null && obj.filtro != undefined && obj.filtro != '') ? ` and descripcion ilike '%${obj.filtro}%'` : ` and true`;

        var sql = ` select
                        *
                    from
                        farmacias_apoyo fa
                    where
                        estado = '1'${where} limit 10`;

        const query = knex.raw(sql, { 1: obj.usuarioId });
        console.log("Query de listarFarmaciasApoyo >>> ", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }


    async buscarFormulas(obj) {
        var sqlPendientesFA = " select formula_id from esm_pendientes_por_dispensar epd where epd.sw_estado = '0' group by 1 "
        var subqueryInterno = knex.select(["dc.formula_id"]).from("esm_pendientes_por_dispensar AS dc").whereRaw('dc.formula_id = a.formula_id').andWhere("dc.sw_estado", '0').as("a");
        var subquery = knex.select(["a.formula_id"]).from(subqueryInterno);
        var queryFechaPendiente = knex.select([knex.raw('MAX(eppd.fecha_registro)')]).from("esm_pendientes_por_dispensar as eppd").whereRaw("eppd.formula_id = a.formula_id").andWhere(" eppd.sw_estado", '0');

        var columnas = ["a.formula_id", "a.formula_papel", "a.numero_entrega", knex.raw("to_char(a.fecha_registro, 'YYYY-MM-DD') AS fecha_registro"), knex.raw("to_char(a.fecha_formula, 'YYYY-MM-DD') AS fecha_formula"), "a.sw_estado", "a.plan_id", "d.plan_descripcion", "a.tipo_formula", "e.descripcion_tipo_formula", "b.tipo_id_paciente", "b.paciente_id", knex.raw("b.primer_nombre ||' '||b.segundo_nombre||' '||b.primer_apellido||' '||b.segundo_apellido as nombre_paciente"), knex.raw("exists(" + subquery + ") AS tiene_pendientes"), knex.raw(`f.farmacia_apoyo`), knex.raw(`f.bodega as bodega_farmacia_duana`), knex.raw("(" + queryFechaPendiente + ") AS fecha_pendiente"), " a.sw_sincronizacion_dispensacion", "b.empresa", "b.bodega", "a.rango",
            "mipres",
            knex.raw(`            CASE
                    WHEN "a"."valor_cuota_moderadora" IS NOT NULL
                    THEN "a"."valor_cuota_moderadora"
                    ELSE "cmr"."valor_cuota_moderadora"
                    END AS valor_cuota_moderadora`),
            knex.raw("COALESCE(df.direccion_domicilio, b.residencia_direccion) as direccion"), knex.raw("COALESCE(df.telefono_domicilio, b.celular_telefono) as telefono"), knex.raw("b.residencia_telefono as telefono2"), knex.raw("df.observacion as observacion_domicilio"), knex.raw("df.franja_horaria_entrega as franjaHoraria"), knex.raw("df.dias_entrega as dia"), knex.raw("df.barrio_domicilio as barrio"), knex.raw("case when df.id is not null then true else false end as sw_domicilio"), "b.tipo_dpto_id", "b.tipo_mpio_id", "a.sw_sincronizacion_dispensacion", "b.empresa", "b.bodega", "a.rango",
            knex.raw(
                `(select
                    COUNT(*)
                from
                    esm_dispensacion_medicamentos_tmp edmt
                where
                    edmt.formula_id = a.formula_id
                ) as total_medicamentos_tmp`),
            knex.raw(`
                exists (
                select 1
                from inv_bodegas_movimiento_devoluciones_formula_medica dfm
                where dfm.formula_id = a.formula_id
                    and dfm.formula_papel = a.formula_papel
                ) as es_devolucion`)
        ];
        var query = knex.select(columnas)
            .from("esm_formula_externa AS a")
            .innerJoin("pacientes AS b", function () {
                this.on("a.tipo_id_paciente", "b.tipo_id_paciente").andOn("a.paciente_id", "b.paciente_id");
            })
            .innerJoin("system_usuarios AS c", function () {
                this.on("a.usuario_id", "c.usuario_id");
            })
            .innerJoin("planes AS d", function () {
                this.on("a.plan_id", "d.plan_id");
            })
            .leftJoin('esm_tipos_formulas as e', function () {
                this.on('a.tipo_formula', 'e.tipo_formula_id');
            })
            .leftJoin('domicilios_formula as df', function () {
                this.on('a.formula_id', 'df.formula_id').on(knex.raw("(df.estado = '0' or df.estado = '3')"));
            })
            .leftJoin('cuota_moderadora_rango as cmr', function () {
                this.on('a.rango', 'cmr.rango_id');
            })

            .where(function () {
                this.whereNull("a.esm_tercero_id").whereIn('a.sw_estado', ['0', '2'])
                .andWhere(knex.raw("a.fecha_registro >= ? AND a.fecha_registro < (?::date + interval '1 day')", [obj.fecha_inicial, obj.fecha_final]));
                if (obj.nombre_paciente != '') {
                    this.whereRaw('b.primer_nombre || \' \' || b.segundo_nombre || \' \' || b.primer_apellido || \' \' || b.segundo_apellido ILIKE ?', '%' + obj.nombre_paciente + '%');
                }
                if (obj.formula_papel != '') {
                    this.andWhere("a.formula_papel", obj.formula_papel)
                }
                if (obj.tipo_id_paciente != '') {
                    this.andWhere("b.tipo_id_paciente", obj.tipo_id_paciente);
                }
                if (obj.paciente_id != '') {
                    this.andWhere("b.paciente_id", obj.paciente_id);
                }
            });

        if (obj.usuarioFarmaciaApoyo == true) {
            query.innerJoin("pendientes_farmacias_apoyo AS f", function () {
                this.on('a.formula_id', 'f.evolucion_id')
                    .on(knex.raw(`(f."estado" = '1')`))
                    .on(knex.raw(`(f."farmacia_apoyo" = '${obj.farmacia_apoyo}')`))
                    .on(knex.raw(`(f."tipo_formula" = '1')`));
            })
                .innerJoin(knex.raw("(" + sqlPendientesFA + ") as g"), function () {
                    this.on("formula_id", "a.formula_id")

                })
        } else {
            query.leftJoin('pendientes_farmacias_apoyo as f', function () {
                this.on('a.formula_id', 'f.evolucion_id')
                    .on(knex.raw(`(f."estado" = '1')`))
                    .on(knex.raw(`(f."tipo_formula" = '1')`));
            })
        }

        // const query = knex.raw(sql, {});
        console.log("Query de buscarFormulas", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.query({ result });

    }

    async listarMedicamentosPendientesPorDispensar(obj) {
        var columnas = [
            "fe_medicamento_id",
            "esm_pendiente_dispensacion_id",
            "codigo_medicamento AS codigo_producto",
            knex.raw("SUM(numero_unidades) AS cantidad"),
            "sw_autorizado",
            knex.raw("case when cod_principio_activo is null then subclase_id else cod_principio_activo end as principio_activo"),
            //        "cod_principio_activo AS principio_activo",
            knex.raw("fc_descripcion_producto_alterno(codigo_medicamento) AS molecula"),
            knex.raw("(select COALESCE(sum(cantidad_despachada), 0) from esm_dispensacion_medicamentos_tmp where formula_id = " + obj.numero_formula + " and codigo_producto = a.codigo_medicamento) as cantidad_despachada"),
            knex.raw("SUM(numero_unidades) - (select COALESCE(sum(cantidad_despachada), 0) from esm_dispensacion_medicamentos_tmp where formula_id = " + obj.numero_formula + " and codigo_formulado = a.codigo_medicamento) as cantidad_pendiente"),
            "todo_pendiente",
            knex.raw(`COALESCE("valor_cuota_moderadora", 0) as valor_cuota_moderadora`),
        ];

        var subQuery = knex.select([
            "fem.fe_medicamento_id",
            "dc.codigo_medicamento",
            "fem.sw_autorizado",
            "med.cod_principio_activo",
            "ip.subclase_id",
            "dc.esm_pendiente_dispensacion_id",
            knex.raw("SUM(dc.cantidad) AS numero_unidades"),
            "dc.todo_pendiente",
            "cmr.valor_cuota_moderadora"
        ])
            .from("esm_pendientes_por_dispensar AS dc")
            .innerJoin("esm_formula_externa_medicamentos AS fem", function () {
                this.on("dc.codigo_medicamento", "fem.codigo_producto").andOn("fem.formula_id", "dc.formula_id");
            })
            .innerJoin("inventarios_productos AS ip", function () {
                this.on("dc.codigo_medicamento", "ip.codigo_producto")
            })
            .leftJoin("medicamentos as med", function () {
                this.on("med.codigo_medicamento", "fem.codigo_producto")
            }).leftJoin("esm_formula_externa as efe", function () {
                this.on("dc.formula_id", "efe.formula_id")
            })
            .leftJoin('cuota_moderadora_rango as cmr', function () {
                this.on('efe.rango', 'cmr.rango_id');
            }).where("dc.formula_id", obj.numero_formula).andWhere("dc.sw_estado", "=", "0").groupBy("fem.fe_medicamento_id", "dc.codigo_medicamento", "fem.sw_autorizado", "med.cod_principio_activo", "ip.subclase_id", "dc.esm_pendiente_dispensacion_id", "cmr.valor_cuota_moderadora").as("a");

        var query = knex.select(columnas)
            .from(subQuery)
            .groupBy("fe_medicamento_id", "codigo_medicamento", "sw_autorizado", "cod_principio_activo", "subclase_id", "esm_pendiente_dispensacion_id", "todo_pendiente", "valor_cuota_moderadora");

        console.log("Query de listarMedicamentosPendientesPorDispensar", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.query({ result });
    }

    async consultarMedicamentoFormula(obj, transaccion = null) {
        var query = knex.select('codigo_producto')
            .from('esm_formula_externa_medicamentos')
            .where('codigo_producto', obj.codigo_medicamento)
            .andWhere('formula_id', obj.numero_formula)

        if (transaccion) query.transacting(transaccion);

        console.log("\n\nQuery de consultaExisteFormula ->   ", query.toString());

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async obtenerDispensacionMedicamentosTmp(obj, transaccion = null) {

        var columnas = [
            "a.formula_id",
            "esm_dispen_tmp_id",
            "formula_id_tmp",
            "empresa_id",
            "centro_utilidad",
            "bodega",
            "b.codigo_producto",
            "cantidad_despachada",
            "codigo_formulado",
            "a.esm_dispen_tmp_id",
            "a.formula_id_tmp",
            "a.empresa_id",
            "a.centro_utilidad",
            "a.bodega",
            "a.codigo_producto",
            "a.cantidad_despachada",
            knex.raw("to_char(fecha_vencimiento, 'yyyy-mm-dd') AS fecha_vencimiento"),
            "a.lote",
            knex.raw("fc_descripcion_producto_alterno(a.codigo_producto) as descripcion_prod"),
            "sw_entregado_off",
            knex.raw("COALESCE(b.tratamiento,c.tratamiento)as tratamiento")
        ];

        var query = knex.select(columnas)
            .from('esm_dispensacion_medicamentos_tmp as a')
            .leftJoin('esm_formula_externa_medicamentos_tmp as b', function () {
                this.on("a.formula_id_tmp", "b.tmp_formula_id")
                    .on("a.codigo_producto", "b.codigo_producto")
            })
            .leftJoin('esm_formula_externa_medicamentos as c', function () {
                this.on(knex.raw(`(("a"."formula_id_tmp" = "c"."formula_id"
                and "a"."codigo_producto" = "c"."codigo_producto")
                or ("a"."formula_id" = "c"."formula_id"
                and "a"."codigo_producto" = "c"."codigo_producto"))`))
            })
            .where(function () {
                if (obj.tmp_formula_id) {
                    this.where('a.formula_id_tmp', obj.tmp_formula_id);
                } else {
                    this.where('a.formula_id', obj.numero_formula);
                }
            });

        if (transaccion) query.transacting(transaccion);
        console.log("Query de obtenerDispensacionMedicamentosTmp", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async obtenerPendientesEnt(formula_id, imprimir_actual, transaccion = null) {
        var date = new Date();
        var fecha_hoy = date.getFullYear() + '-' + ("0" + (date.getMonth() + 1)).slice(-2) + '-' + ("0" + date.getDate()).slice(-2);

        var subQuery = `( case when (select count(numeracion) from esm_formulacion_despachos_medicamentos_pendientes where formula_id = ${formula_id})> 1 then false else true end) as mostrar_couta`
        //knex.raw("round(dd.cantidad) as numero_unidades"),
        var columnas = [
            "ip.producto_id AS codigo_producto",
            knex.raw("round(dd.cantidad) AS numero_unidades"),
            knex.raw("to_char(dd.fecha_vencimiento, 'YYYY-mm-dd') as fecha_vencimiento"),
            "dd.lote",
            knex.raw("fc_descripcion_producto_alterno(dd.codigo_producto) AS descripcion_prod"),
            "dd.sw_pactado",
            "dd.total_costo",
            "d.todo_pendiente",
            "d.numeracion",
            "d.bodegas_doc_id",
            knex.raw(subQuery)

        ];

        var query = knex.select(columnas)
            .from("esm_formulacion_despachos_medicamentos_pendientes AS tmp")
            .innerJoin("bodegas_documentos AS d", function () {
                this.on("tmp.bodegas_doc_id", "d.bodegas_doc_id").andOn("tmp.numeracion", "d.numeracion");
            })
            .innerJoin("bodegas_documentos_d AS dd", function () {
                this.on("d.bodegas_doc_id", "dd.bodegas_doc_id").andOn("d.numeracion", "dd.numeracion");
            })
            .innerJoin("inventarios_productos AS ip", function () {
                this.on("ip.codigo_producto", "dd.codigo_producto");
            })
            .where(function () {
                if (imprimir_actual) {
                    this.where(knex.raw("tmp.formula_id = " + formula_id)).andWhere(knex.raw("to_char(d.fecha_registro, 'YYYY-mm-dd') = '" + fecha_hoy + "'"));
                } else {
                    this.where(knex.raw("tmp.formula_id = " + formula_id));
                }
            });

        if (transaccion) query.transacting(transaccion);
        console.log("Query de obtenerPendientesEnt", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });

    }

    async eliminarDispensacionesMedicamentoTmp(obj, transaccion = null) {
        var query = knex.raw('DELETE FROM esm_dispensacion_medicamentos_tmp WHERE esm_dispen_tmp_id IN (SELECT esm_dispen_tmp_id\
                                FROM esm_dispensacion_medicamentos_tmp edmt \
                                    INNER JOIN (SELECT tmp_formula_id, codigo_producto  \
                                                FROM esm_formula_externa_medicamentos_tmp \
                                                WHERE fe_medicamento_id = '+ obj.fe_medicamento_id + ') sefemt on (edmt.formula_id_tmp = sefemt.tmp_formula_id and edmt.codigo_producto = sefemt.codigo_producto))');
        if (transaccion) query.transacting(transaccion);
        // console.log("\n\nQuery de eliminarDispensacionesMedicamentoTmp ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async eliminarDispensacionMedicamentoTmp(obj, transaccion = null) {
        var query = knex('esm_dispensacion_medicamentos_tmp')
            .where('esm_dispen_tmp_id', obj.esm_dispen_tmp_id)
            .del();

        if (transaccion) query.transacting(transaccion);
        console.log("Query de eliminarDispensacionMedicamentoTmp", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el temporal de los medicamentos pendientes por dispensar', null, null, transaccion);
    }

    async eliminarDispensacionMedicamentoTmpPorFormula(obj, transaccion = null) {
        var query = knex('esm_dispensacion_medicamentos_tmp')
            .where('formula_id', obj.formula_id)
            .del();

        if (transaccion) query.transacting(transaccion);
        console.log("Query de eliminarDispensacionMedicamentoTmp", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el temporal de los medicamentos pendientes por dispensar', null, null, transaccion);
    }

    async eliminarMedicamentoTmp(obj, transaccion = null) {
        var query = knex('esm_formula_externa_medicamentos_tmp')
            .where('fe_medicamento_id', obj.fe_medicamento_id)
            .del();

        if (transaccion) query.transacting(transaccion);
        console.log("Query de eliminarMedicamentoTmp", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el temporal de los medicamentos', null, null, transaccion);
    }

    async obtenerLotesDeProducto(obj) {

        var columna = ["invp.contenido_unidad_venta as concentracion",
            "invsinv.descripcion as molecula",
            "invmcf.descripcion as forma_farmacologica",
            "invci.descripcion as laboratorio",
            "invp.descripcion as producto",
            "med.cod_principio_activo",
            "fv.empresa_id",
            "fv.centro_utilidad",
            "fv.codigo_producto",
            "fv.bodega",
            "fv.estado",
            "fv.existencia_actual",
            "fv.existencia_inicial",
            knex.raw("to_char(fv.fecha_registro,'YYYY-MM-DD') AS fecha_registro"),
            knex.raw("to_char(fv.fecha_vencimiento,'YYYY-MM-DD') AS fecha_vencimiento"),
            "fv.lote",
            "fv.ubicacion_id",
            knex.raw("CASE WHEN extract(days from (fv.fecha_vencimiento - timestamp 'now()')) <= 30 \
        and extract(days from (fv.fecha_vencimiento - timestamp 'now()')) > 1 THEN 0 \
         WHEN extract(days from (fv.fecha_vencimiento - timestamp 'now()')) <= 1 THEN 1\
         WHEN extract(days from (fv.fecha_vencimiento - timestamp 'now()')) > 30 THEN 2 END as estado_producto"),
            knex.raw("extract(days from (fv.fecha_vencimiento - timestamp 'now()')) as cantidad_dias")
        ];

        var columnaFA = ["invp.contenido_unidad_venta as concentracion",
            "invsinv.descripcion as molecula",
            "invmcf.descripcion as forma_farmacologica",
            "invci.descripcion as laboratorio",
            "invp.descripcion as producto",
            "med.cod_principio_activo",
            "ext.empresa_id",
            "ext.centro_utilidad",
            "ext.codigo_producto",
            "ext.bodega",
            "ext.estado",
            knex.raw("'' as existencia_actual"),
            knex.raw("'' as existencia_inicial"),
            knex.raw("to_char(ext.fecha_registro,'YYYY-MM-DD') AS fecha_registro"),
            knex.raw("'' AS fecha_vencimiento"),
            knex.raw("'' AS lote"),
            "ext.ubicacion_id",
            knex.raw("2 as estado_producto"),
            knex.raw("30 as cantidad_dias")
        ];

        var columnasExistenciasBodegasLote = ["empresa_id", "centro_utilidad", "codigo_producto", "lote", "ubicacion_id", "bodega", "estado", "existencia_actual", "existencia_inicial", "fecha_registro", "fecha_vencimiento"];

        if (obj.esUsuarioFarmaciaApoyo) {
            columnaFA.splice(9)
        }

        var FAquery = knex.select(columnaFA)
            .from(function () {
                this.select("*")
                    .from("existencias_bodegas")
                    .where("empresa_id", obj.empresa_id)
                    .andWhere("centro_utilidad", obj.centro_utilidad)
                    .andWhere("bodega", obj.bodega)
                    .andWhere("codigo_producto", obj.codigo_producto)
                    .as("ext")

            });

        var Xquery = knex.select(columna)
            .from(function () {
                this.select(columnasExistenciasBodegasLote)
                    .from("existencias_bodegas_lote_fv")
                    .where("empresa_id", obj.empresa_id)
                    .andWhere("centro_utilidad", obj.centro_utilidad)
                    .andWhere("bodega", obj.bodega)
                    // .andWhere("existencia_actual", ">",  0)
                    .andWhere("codigo_producto", obj.codigo_producto)
                    .orderBy("fecha_vencimiento", "ASC").as("fv");

                if (!obj.esUsuarioFarmaciaApoyo) {
                    this.andWhere("existencia_actual", ">", 0)
                }
            })
            .join('existencias_bodegas as ext', function () {
                this.on("fv.empresa_id", "=", "ext.empresa_id")
                    .on("fv.centro_utilidad", "=", "ext.centro_utilidad")
                    .on("fv.bodega", "=", "ext.bodega")
                    .on("fv.codigo_producto", "=", "ext.codigo_producto")
            })

        var query = (obj.esUsuarioFarmaciaApoyo == true) ? FAquery : Xquery;


        query.join('inventarios as inv', function () {
            this.on("ext.empresa_id", "=", "inv.empresa_id")
                .on("ext.codigo_producto", "=", "inv.codigo_producto")
        })
            .join('inventarios_productos as invp', function () {
                this.on("invp.codigo_producto", "=", "inv.codigo_producto")
            })
            .leftJoin('medicamentos as med', function () {
                if (obj.esUsuarioFarmaciaApoyo == true) {
                    this.on("ext.codigo_producto", "med.codigo_medicamento")
                }
                else {
                    this.on("fv.codigo_producto", "med.codigo_medicamento")
                }
            })
            .innerJoin('inv_subclases_inventarios as invsinv', function () {
                this.on("invsinv.grupo_id", "invp.grupo_id")
                    .on("invsinv.clase_id", "invp.clase_id")
                    .on("invsinv.subclase_id", "invp.subclase_id")
            })
            .leftJoin('inv_med_cod_forma_farmacologica as invmcf', function () {
                this.on("invmcf.cod_forma_farmacologica", "invp.cod_forma_farmacologica")
            })
            .innerJoin('inv_clases_inventarios as invci', function () {
                this.on("invci.grupo_id", "invp.grupo_id")
                    .on("invci.clase_id", "invp.clase_id")
            });

        // const query = knex.raw(sql, { 1: obj.usuarioId });
        console.log("Query de obtenerLotesDeProducto", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);

    }

    async verificarLoteEstaInsertado(obj, transaccion = null) {
        var query = knex.select(['esm_dispen_tmp_id'])
            .from('esm_dispensacion_medicamentos_tmp')
            // .where('formula_id_tmp', obj.numero_formula)
            .where(knex.raw(`(formula_id_tmp = '${obj.numero_formula}' or formula_id = '${obj.numero_formula}')`))
            .andWhere('codigo_producto', obj.codigo_producto).andWhere('fecha_vencimiento', obj.fecha_vencimiento).andWhere('lote', obj.lote);

        if (transaccion) query.transacting(transaccion);
        console.log("Query de verificarLoteEstaInsertado", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async cantidadProductoTemporal(obj, transaccion = null) {
        var columnas = [
            knex.raw("COALESCE(sum(cantidad_despachada),0) as total")
        ];

        var query = knex.select(columnas).from("esm_dispensacion_medicamentos_tmp")
            .where(function () {
                if (obj.formula_id_tmp == '' || obj.formula_id_tmp == 'undefined' || obj.formula_id_tmp == null) {
                    this.where("codigo_formulado", obj.codigo_producto).andWhere("formula_id", obj.formula_id);
                } else {
                    this.where("codigo_formulado", obj.codigo_producto).andWhere("formula_id_tmp", obj.formula_id_tmp);
                }
            });

        if (transaccion) query.transacting(transaccion);
        console.log("Query de cantidadProductoTemporal", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });

    }

    async insertarDispensacionMedicamentoTmp(obj, transaccion = null) {
        var query = knex('esm_dispensacion_medicamentos_tmp')
            .insert({
                empresa_id: obj.empresaId,
                centro_utilidad: obj.centroUtilidadId,
                bodega: obj.bodegaId,
                codigo_producto: obj.codigo_producto,
                cantidad_despachada: obj.cantidad_despachada,
                fecha_vencimiento: obj.fecha_vencimiento,
                lote: obj.lote,
                codigo_formulado: obj.codigo_formulado,
                usuario_id: obj.usuarioId,
                sw_entregado_off: obj.sw_entregado_off,
                formula_id_tmp: obj.formula_id_tmp === '' ? null : obj.formula_id_tmp,
                formula_id: obj.formula_id === '' ? null : obj.formula_id
            }).returning('esm_dispen_tmp_id');

        if (transaccion) query.transacting(transaccion);
        console.log("Query de cantidadProductoTemporal", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.query({result, transaccion});
        return this.Glb.checkQueryAll(result, 'Error al insertar el temporal de la dispensacion', null, null, transaccion);
    }

    async updateAutorizacionPorMedicamento(obj, transaccion = null) {

        var query = knex('esm_formula_externa_medicamentos_tmp')
            .where('fe_medicamento_id', obj.fe_medicamento_id)
            .update({
                sw_autorizado: 1,
                usuario_autoriza_id: obj.usuario_autoriza_id,
                observacion_autorizacion: obj.observacion_autorizacion,
                fecha_registro_autorizacion: 'NOW()',
            });
        if (transaccion) query.transacting(transaccion);
        console.log("Query de updateAutorizacionPorMedicamento", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.query({result, transaccion});
        return this.Glb.query({ result, transaccion });
    }

    async inactivarPendiente(obj, transaccion = null) {
        var query = knex('esm_pendientes_por_dispensar')
            .where('esm_pendiente_dispensacion_id', obj.esm_pendiente_dispensacion_id)
            .update({
                sw_estado: '2'
            });

        if (transaccion) query.transacting(transaccion);
        console.log("Query de inactivarPendiente", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.query({result, transaccion});
        return this.Glb.checkQueryAll(result, 'Error al inactivar el pendiente.', null, null, transaccion);
    }

    async buscarProductosPorPrincipioActivo(obj, transaccion = null) {

        var columnas = [
            "exis.codigo_producto",
            knex.raw("CASE WHEN (exis.existencia - COALESCE(x.total,0)) > 0 THEN (exis.existencia - COALESCE(x.total,0)) ELSE '0' END as existencia"),
            "invp.sw_requiereautorizacion_despachospedidos",
            knex.raw("fc_descripcion_producto_molecula(exis.codigo_producto) as molecula"),
            knex.raw("fc_descripcion_producto_alterno(exis.codigo_producto) as descripcion"),
            //"invp.descripcion",
            "med.cod_principio_activo",
            knex.raw("CASE WHEN x.codigo_medicamento IS NOT NULL THEN 'style=\"width:100%;background:#00FF40;\" ' ELSE ''END as color"),
            knex.raw("COALESCE(inv.cantidad_max_formulacion,0)as cantidad_max_formulacion")
        ];

        var subQueryColumnas = [
            knex.raw("SUM(a.cantidad) as total"),
            "a.codigo_medicamento"
        ];

        var subquery = knex.select(subQueryColumnas)
            .from("esm_pendientes_por_dispensar AS a")
            .join("inventarios_productos as b", function () {
                this.on("a.codigo_medicamento", "b.codigo_producto");
            })
            .join("esm_formula_externa as c", function () {
                this.on("a.formula_id", "c.formula_id")
            })
            .whereNotNull("b.tratamiento_id")
            .whereIn("c.sw_estado", ['0', '1'])
            .andWhere("a.sw_estado", "0")
            .andWhere("c.empresa_id", obj.empresaId)
            .andWhere("c.centro_utilidad", obj.centroUtilidadId)
            .andWhere("c.bodega", obj.bodegaId)
            .groupBy("a.codigo_medicamento").as("x");

        var columnasExistenciasBodegas = ["codigo_producto", "existencia", "empresa_id", "centro_utilidad", "bodega", "estado"];

        var query = knex.select(columnas)
            .from(function () {
                this.select(columnasExistenciasBodegas)
                    .from("existencias_bodegas")
                    .where(function () {
                        this.where("empresa_id", obj.empresaId).andWhere("centro_utilidad", obj.centroUtilidadId).andWhere("bodega", obj.bodegaId).andWhere("estado", "1");
                    }).as("exis");
            })
            .join("inventarios_productos as invp", function () {
                this.on("exis.codigo_producto", "invp.codigo_producto");
            })
            .leftJoin("inventarios as inv", function () {
                this.on("exis.codigo_producto", "inv.codigo_producto");
                this.andOn("exis.empresa_id", "inv.empresa_id")
            })
            .leftJoin("medicamentos as med", function () {
                this.on("invp.codigo_producto", "med.codigo_medicamento");
            })
            .leftJoin("inv_med_cod_principios_activos as ppa", function () {
                this.on("med.cod_principio_activo", "ppa.cod_principio_activo")
            })
            .leftJoin(subquery, function () {
                this.on("exis.codigo_producto", "x.codigo_medicamento")
            })
            .where(function () {
                this.where(1, 1).andWhere(function () {
                    this.orWhere('med.cod_principio_activo', obj.principio_activo)
                    this.orWhere('invp.subclase_id', obj.principio_activo)
                })
            }).orderBy('existencia', 'desc');


        if (transaccion) query.transacting(transaccion);
        console.log("Query de cantidadProductoTemporal", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });

    }

    async cambiarCodigoPendientePorDispensar(obj, transaccion = null) {
        var query = knex('esm_pendientes_por_dispensar')
            .where('esm_pendiente_dispensacion_id', obj.esm_pendiente_dispensacion_id)
            .update({
                codigo_medicamento: obj.codigo_medicamento,
            });

        if (transaccion) query.transacting(transaccion);
        console.log("Query de cambiarCodigoPendientePorDispensar", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.query({result, transaccion});
        return this.Glb.checkQueryAll(result, 'Error al actualizar el pendiente por dispensar.', null, null, transaccion);
    }

    async cambiarCodigoFormulaExternaMedicamentos(obj, transaccion = null) {
        var query = knex('esm_formula_externa_medicamentos')
            .where('formula_id', obj.numero_formula)
            .andWhere('codigo_producto', obj.codigo_cambiar)
            .update({
                codigo_producto: obj.codigo_medicamento,
            });

        if (transaccion) query.transacting(transaccion);
        console.log("Query de cambiarCodigoFormulaExternaMedicamentos", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.query({result, transaccion});
        return this.Glb.checkQueryAll(result, 'Error al actualizar el medicamento formulado.', null, null, transaccion);
    }

    async insertarFormulaExterna(obj, transaccion = null) {
        var columnasConsulta = [
            knex.raw("'" + obj.empresa_id + "' AS empresa_id"),
            knex.raw("'" + obj.centro_utilidad + "' AS centro_utilidad"),
            knex.raw("'" + obj.bodega + "' AS bodega"),
            "a.tmp_formula_papel",
            "a.numero_entrega",
            "a.tipo_formula",
            "a.tipo_id_tercero",
            "a.tercero_id",
            "a.tipo_id_paciente",
            "a.paciente_id",
            "a.plan_id",
            "a.rango",
            "a.tipo_afiliado_id",
            knex.raw("'" + obj.usuarioId + "' AS usuario_id"),
            knex.raw("0 AS sw_estado"),
            "a.sw_autorizado",
            "a.usuario_autoriza_id",
            "a.observacion_autorizacion",
            "a.fecha_registro_autorizacion",
            "a.tipo_pais_id",
            "a.tipo_dpto_id",
            "a.tipo_mpio_id",
            "a.fecha_formula",
            "sw_domicilio",
            knex.raw("'" + obj.numero_recetario + "' AS numero_recetario"),
            "a.numero_autorizacion",
            "a.mipres",
            "a.valor_cuota_moderadora",
            "a.numero_formula_hc"
        ];

        var columnasInsert = [
            "empresa_id",
            "centro_utilidad",
            "bodega",
            "formula_papel",
            "numero_entrega",
            "tipo_formula",
            "tipo_id_tercero",
            "tercero_id",
            "tipo_id_paciente",
            "paciente_id",
            "plan_id",
            "rango",
            "tipo_afiliado_id",
            "usuario_id",
            "sw_estado",
            "sw_autorizado",
            "usuario_autoriza_id",
            "observacion_autorizacion",
            "fecha_registro_autorizacion",
            "tipo_pais_id",
            "tipo_dpto_id",
            "tipo_mpio_id",
            "fecha_formula",
            "sw_domicilio",
            "numero_recetario",
            "numero_autorizacion",
            "mipres",
            "valor_cuota_moderadora",
            "numero_formula_hc"
        ];

        var sqlSelect = knex.select(columnasConsulta)
            .from('esm_formula_externa_tmp as a')
            .where('a.tmp_formula_id', obj.tmp_formula_id);

        var query = knex().
            insert(sqlSelect).into(knex.raw("esm_formula_externa (" + columnasInsert + ")")).returning('formula_id');

        if (transaccion) query.transacting(transaccion);
        console.log("Query de insertarFormulaExterna", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.query({result, transaccion});
        return this.Glb.checkQueryAll(result, 'Error al guardar la cabecera de la formula externa.', null, null, transaccion);
    }

    async insertaFormulaExternaDiagnosticos(obj, transaccion = null) {
        var columnasConsulta = [
            knex.raw(obj.formula_id + " AS formula_id"),
            "a.diagnostico_id"
        ];

        var columnasInsert = [
            "formula_id",
            "diagnostico_id"
        ];

        var sqlSelect = knex.select(columnasConsulta)
            .from('esm_formula_externa_diagnosticos_tmp as a')
            .where('a.tmp_formula_id', obj.tmp_formula_id);

        var query = knex().
            insert(sqlSelect).into(knex.raw("esm_formula_externa_diagnosticos (" + columnasInsert + ")"));

        if (transaccion) query.transacting(transaccion);
        console.log("Query de insertarFormulaExternaDiagnostico", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.query({result, transaccion});
        return this.Glb.checkQueryAll(result, 'Error al guardar el diagnostico de la formula externa.', null, null, transaccion);

    }


    async insertaFormulaExternaMedicamentos(obj, transaccion = null) {
        var columnasConsulta = [
            knex.raw("'" + obj.formula_id + "' AS formula_id"),
            "a.codigo_producto",
            "a.cantidad",
            "a.tiempo_tratamiento",
            "a.unidad_tiempo_tratamiento",
            "a.sw_marcado",
            "a.sw_ocultar",
            "a.sw_autorizado",
            "a.usuario_autoriza_id",
            "a.observacion_autorizacion",
            "a.fecha_registro_autorizacion",
            "a.tratamiento"
        ];

        var columnasInsert = [
            "formula_id",
            "codigo_producto",
            "cantidad",
            "tiempo_tratamiento",
            "unidad_tiempo_tratamiento",
            "sw_marcado",
            "sw_ocultar",
            "sw_autorizado",
            "usuario_autoriza_id",
            "observacion_autorizacion",
            "fecha_registro_autorizacion",
            "tratamiento"
        ];

        var sqlSelect = knex.select(columnasConsulta)
            .from('esm_formula_externa_medicamentos_tmp as a')
            .where('a.tmp_formula_id', obj.tmp_formula_id);

        var query = knex().
            insert(sqlSelect).into(knex.raw("esm_formula_externa_medicamentos (" + columnasInsert + ")"));

        if (transaccion) query.transacting(transaccion);
        console.log("Query de insertaFormulaExternaMedicamentos", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.query({result, transaccion});
        return this.Glb.checkQueryAll(result, 'Error al guardar los medicamentos de la formula externa.', null, null, transaccion);
    }

    async insertarFormulacionDespachosMedicamentos(obj, transaccion = null) {
        console.log("obj que llega", obj)
        var query = knex('esm_formulacion_despachos_medicamentos')
            .insert({
                formula_id: obj.formula_id,
                bodegas_doc_id: obj.bodegasDocId,
                numeracion: obj.numeracion,
                persona_reclama: obj.persona_reclama,
                persona_reclama_tipo_id: obj.persona_reclama_tipo_id,
                persona_reclama_id: obj.persona_reclama_id,
            }).returning('esm_formulacion_despacho_id');

        if (transaccion) query.transacting(transaccion);
        console.log("Query de insertarFormulacionDespachosMedicamentos", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.query({result, transaccion});
        return this.Glb.checkQueryAll(result, 'Error al guardar los despachos medicamentos formula externa.', null, null, transaccion);
    }

    async validarDomicilioProductoBloqueado(obj, transaccion = null) {
        var sql = `select
                *
            from
                esm_formula_externa_medicamentos_tmp efemt
            inner join productos_bloqueados_domicilios pbd
                on efemt.codigo_producto = pbd.codigo_producto
            where efemt.tmp_formula_id = :1;`


        var query = knex.raw(sql, { 1: obj.tmp_formula_id });
        if (transaccion) query.transacting(transaccion);
        // console.log("Query de validarDomicilioProductoBloqueado", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });

    }

    async validaTodoPendiente(formula_id, transaccion = null) {
        var columnas = ["eppd.*"];
        var query = knex.select(columnas)
            .from("esm_pendientes_por_dispensar as eppd")
            .where("eppd.formula_id", formula_id)

        if (transaccion) query.transacting(transaccion);
        // console.log("Query de validaTodoPendiente", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });

    }

    async estadoParametrizacionReformular(obj, transaccion = null) {

        let query = knex.select('a.valor')
            .from('system_modulos_variables as a')
            .whereRaw(`a.variable ILIKE ?`, [`%${obj.variable}%`]);

        if (obj.tipoVariable === 1) {
            query.andWhereRaw(`a.modulo ILIKE ?`, [`%${obj.modulo}%`]);
        }

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de estadoParametrizacionReformular ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });

    }

    async asignacionNumeroDocumentoDespacho(obj, transaccion = null) {
        var query = knex('bodegas_doc_numeraciones')
            .where('bodegas_doc_id', obj.bodegasDocId)
            .returning("numeracion")
            .increment('numeracion', 1);

        if (transaccion) query.transacting(transaccion);
        // console.log("\n\nQuery de asignacionNumeroDocumentoDespacho ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });

    }

    async obtenerIDTercero(obj, transaccion = null) {
        var sql = `select
                    fa.*
                from
                    farmacias_apoyo fa
                    inner join pendientes_farmacias_apoyo pfa on pfa.farmacia_apoyo = fa.id
                    and pfa.estado = '1'
                    and pfa.tipo_formula = '1'
                where
                    fa.estado = '1'
                    and evolucion_id = :1;`;

        var query = knex.raw(sql, { 1: obj.formula_id });

        if (transaccion) query.transacting(transaccion);
        console.log("Query de obtenerIDTercero", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });

    }


    async obtenerDocumentoFarmaciaApoyo(obj = null, transaccion = null) {
        var sql = `update
            documentos
        set
            numeracion = numeracion + 1
        where
            prefijo = 'IFA' returning (numeracion -1) as numeracion;`;
        var query = knex.raw(sql);

        if (transaccion) query.transacting(transaccion);
        console.log("Query de obtenerDocumentoFarmaciaApoyo", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.query({ result, transaccion });
        return this.Glb.checkQueryAll(result, 'error al obtener el numero del documento IFA.', null, null, transaccion);
    }


    async insertarMovimientoBodega(obj, transaccion = null) {
        var query = knex('inv_bodegas_movimiento')
            .insert({
                documento_id: obj.documento_id,
                empresa_id: obj.empresa.empresa_id,
                centro_utilidad: obj.empresa.centro_utilidad,
                bodega: obj.empresa.bodega,
                prefijo: 'IFA',
                numero: obj.numeroDocumento,
                observacion: `ingreso para la farmacia de apoyo: ${obj.descripcion_farmacia_apoyo}`,
                sw_estado: '1',
                usuario_id: obj.usuario,
                fecha_registro: 'now()',
                // total_costo:'123',
            });

        if (transaccion) query.transacting(transaccion);
        console.log("Query de insertarMovimientoBodega", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        //  return this.Glb.query({ result, transaccion });
        return this.Glb.checkQueryAll(result, 'error al insertar el moviento de bodega.', null, null, transaccion);
    }

    /**
     *
     * @param numeroDocumento numero del documento
     * @param producto detalle del producto
     * @param fin variable que indica que ya no hay mas productos a insertar
     * @param sql consolidado de la consulta SQL
     * @param transaccion
     * @returns
     */
    async insertarMovimientoBodegaDetalle(numeroDocumento, producto, fin, sql, transaccion = null) {

        if (fin == false) {

            sql += `insert into inv_bodegas_movimiento_d (prefijo,
                numero,
                empresa_id,
                centro_utilidad,
                bodega,
                codigo_producto,
                cantidad,
                fecha_vencimiento,
                lote,
                valor_unitario)
            values(
                'IFA',
                ${numeroDocumento},
                '${producto.empresa_id}',
                '${producto.centro_utilidad}',
                '${producto.bodega}',
                '${producto.codigo_producto}',
                ${producto.cantidad_despachada},
                '${producto.fecha_vencimiento}',
                '${producto.lote}',
                (select costo from inventarios where codigo_producto= '${producto.codigo_producto}' and empresa_id =  '${producto.empresa_id}')
            );\n`
            // select('costo').from('inventarios').where('codigo_producto', obj.codigo_producto).andWhere('empresa_id', obj.empresa_id)
            return sql;
        } else {
            const query = knex.raw(sql);

            if (transaccion) query.transacting(transaccion);
            console.log("\n\nQuery de insertarMovimientoBodegaDetalle ->   ", query.toString());
            let result = await this.Glb.builderSelectResponse(query, true, transaccion);
            return this.Glb.checkQueryAll(result, 'Error al insertar el detalle del movimiento de farmacia de apoyo', null, null, transaccion);
        }

    }

    async insertarCompraDirectaBodegasMovimiento(obj, transaccion = null) {
        var query = knex('inv_bodegas_movimiento_compras_directas')
            .insert({
                empresa_id: obj.empresa.empresa_id,
                prefijo: 'IFA',
                numero: obj.numeroDocumento,
                tipo_id_tercero: obj.tipo_id_tercero,
                tercero_id: obj.tercero_id,
                documento_compra: '0',
                fecha_doc_compra: 'now()'
            });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de insertarCompraDirectaBodegasMovimiento ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el compra directa para la farmcia de apoyo', null, null, transaccion);
    }

    async insertarBodegasDocumentos(obj, transaccion = null) {

        var query = knex('bodegas_documentos')
            .returning("fecha_registro")
            .insert({
                bodegas_doc_id: obj.bodegasDocId,
                numeracion: obj.numeracion,
                fecha: 'now()',
                total_costo: '0',
                transaccion: null,
                observacion: obj.observacion,
                usuario_id: obj.usuarioId,
                todo_pendiente: obj.todo_pendiente,
                fecha_registro: 'now()',
                valor_cuota_moderadora: obj.valor_cuota_moderadora == '' ? null : obj.valor_cuota_moderadora
            });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de insertarBodegasDocumentos ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el documento de bodega', null, null, transaccion);
    }

    /**
     *
     * @param producto detalle del producto
     * @param sql consolidado de la consulta SQL
     * @param fin vatiable que indica si ya no hay mas productos para guardar
     * @param transaccion
     * @returns
     */
    async actualizarExistenciasBodegasLotesFv(producto, sql, fin, transaccion = null) {


        if (fin == false) {
            console.log("sql actualizarExistenciasBodegasLotesFv >>>>>>>>>>>> 1 ", sql);

            sql += `update
                        existencias_bodegas_lote_fv
                    set
                        existencia_actual = existencia_actual - ${producto.cantidad_despachada}
                    where
                        empresa_id = '${producto.empresa_id}' and
                        centro_utilidad = '${producto.centro_utilidad}' and
                        bodega = '${producto.bodega}' and
                        codigo_producto = '${producto.codigo_producto}' and
                        fecha_vencimiento = '${producto.fecha_vencimiento}' and
                        lote = '${producto.lote}' returning codigo_producto;\n`

            return sql;

        } else {
            const query = knex.raw(sql);

            if (transaccion) query.transacting(transaccion);
            console.log("\n\nQuery de actualizarExistenciasBodegasLotesFv ->   ", query.toString());
            let result = await this.Glb.builderSelectResponse(query, true, transaccion);
            return this.Glb.checkQueryAll(result, 'Error al actualizarlas existencias de bodega loteFV', null, null, transaccion);
        }
    }

    async actualizarExistenciasBodegas(producto, sql, fin, transaccion = null) {
        if (fin == false) {
            sql += `update
            existencias_bodegas
        set
            existencia = existencia - ${producto.cantidad_despachada}
        where
            empresa_id = '${producto.empresa_id}'
            and centro_utilidad ='${producto.centro_utilidad}'
            and bodega = '${producto.bodega}'
            and codigo_producto = '${producto.codigo_producto}' returning codigo_producto;\n`
            return sql;
        } else {
            const query = knex.raw(sql);
            if (transaccion) query.transacting(transaccion);
            console.log("\n\nQuery de actualizarExistenciasBodegas ->   ", query.toString());
            let result = await this.Glb.builderSelectResponse(query, true, transaccion);
            return this.Glb.checkQueryAll(result, 'Error al actualizarlas existencias', null, null, transaccion);
        }
    }

    async insertarBodegasDocumentosDetalle(producto, sql, fin, transaccion = null) {
        if (fin == false) {
            sql += `insert into
            bodegas_documentos_d (
                consecutivo,
                codigo_producto,
                cantidad,
                total_costo,
                total_venta,
                bodegas_doc_id,
                numeracion,
                fecha_vencimiento,
                lote,
                sw_pactado,
                precio_regulado
            )
        values
        (
                DEFAULT,
                '${producto.codigo_producto}',
                ${producto.cantidad_despachada},
                (COALESCE(fc_precio_producto_plan('0','${producto.codigo_producto}', '${producto.empresa_id}','0','0'),0)),
                (COALESCE(fc_precio_producto_plan( '${producto.plan}', '${producto.codigo_producto}', '${producto.empresa_id}','0','0'),0)* ${producto.cantidad_despachada}),
                '${producto.bodegasDocId}',
                ${producto.numeracion},
                '${producto.fecha_vencimiento}',
                '${producto.lote}',
                '1',
                ( SELECT precio_regulado FROM inventarios WHERE codigo_producto = '${producto.codigo_producto} ' AND empresa_id = '${producto.empresa_id}')
            );\n`;
            return sql;
        } else {
            const query = knex.raw(sql);
            if (transaccion) query.transacting(transaccion);
            console.log("\n\nQuery de insertarBodegasDocumentosDetalle ->   ", query.toString());
            let result = await this.Glb.builderSelectResponse(query, true, transaccion);
            return this.Glb.checkQueryAll(result, 'Error al actualizarlas existencias', null, null, transaccion);
        }
    }

    async asignarDocumentoBodegaYNumeracionAPendientes(obj, transaccion = null) {

        var query = knex('esm_pendientes_por_dispensar')
            .where('formula_id', obj.formula_id)
            .update({
                bodegas_doc_id: obj.bodegasDocId,
                numeracion: obj.numeracion
            });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de asignarDocumentoBodegaYNumeracionAPendientes ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el decumento y la numeracion del pendiente.', null, null, transaccion);
    }

    async insertaFormulacionDespachoMedicamentosPendientes(obj, transaccion = null) {
        var query = knex('esm_formulacion_despachos_medicamentos_pendientes').insert({
            bodegas_doc_id: obj.bodegasDocId,
            numeracion: obj.numeracion,
            formula_id: obj.formula_id
        });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de insertaFormulacionDespachoMedicamentosPendientes ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar los pendientes de los despchos de los medicamentos.', null, null, transaccion);

    }

    //REVISAR SI SE PUEDE CAMBIAR POR LA NUEVA: listarMedicamentosPendientesSinDispensar
    async listarMedicamentosPendientesSinDispensarPendientes(obj, transaccion = null) {
        var subquery = knex.select(['codigo_formulado']).from('esm_dispensacion_medicamentos_tmp').where('formula_id', obj.formula_id);
        var columnas = ["a.codigo_producto", knex.raw("(b.cantidades - a.cantidades) as total")];
        var query = knex.select(columnas)
            .from(function () {
                this.select([knex.raw("codigo_formulado as codigo_producto"), knex.raw("SUM(cantidad_despachada) as cantidades")]).from('esm_dispensacion_medicamentos_tmp').where("formula_id", obj.formula_id).groupBy("codigo_formulado").as("a");
            }).innerJoin(knex.select(["codigo_medicamento AS codigo_producto", knex.raw("SUM(cantidad) as cantidades")])
                .from("esm_pendientes_por_dispensar")
                .where('formula_id', obj.formula_id)
                .andWhere('sw_estado', '0').groupBy('codigo_medicamento').as('b'), function () {
                    this.on('a.codigo_producto', 'b.codigo_producto');
                })
            .union(function () {
                this.select([knex.raw("codigo_medicamento AS codigo_producto"), knex.raw("cantidad as cantidades")]).from("esm_pendientes_por_dispensar").where('formula_id', obj.formula_id).andWhere('sw_estado', '0').andWhere('codigo_medicamento', 'NOT IN', subquery);
            });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de listarMedicamentosPendientesSinDispensarPendientes ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al listar los meciamentos pendientes sin dispensar.', null, null, transaccion);

    }

    async listarMedicamentosPendientesSinDispensar(obj, transaccion = null) {
        var subquery = knex.select(['codigo_formulado']).from('esm_dispensacion_medicamentos_tmp').where('formula_id_tmp', obj.tmp_formula_id);
        var columnas = ["a.codigo_producto", knex.raw("(b.cantidades - a.cantidades) as total")];
        var query = knex.select(columnas)
            .from(function () {
                this.select([knex.raw("codigo_formulado as codigo_producto"), knex.raw("SUM(cantidad_despachada) as cantidades")]).from('esm_dispensacion_medicamentos_tmp').where("formula_id_tmp", obj.tmp_formula_id).groupBy("codigo_formulado").as("a");
            }).innerJoin(knex.select(["codigo_producto", knex.raw("SUM(cantidad) as cantidades")])
                .from("esm_formula_externa_medicamentos")
                .where('formula_id', obj.formula_id)
                .andWhere('sw_marcado', '0').groupBy('codigo_producto').as('b'), function () {
                    this.on('a.codigo_producto', 'b.codigo_producto').andOn(knex.raw("(b.cantidades - a.cantidades)"), '>', 0)
                })
            .union(function () {
                this.select(["codigo_producto", knex.raw("cantidad as cantidades")]).from("esm_formula_externa_medicamentos").where('formula_id', obj.formula_id).andWhere('sw_marcado', '0').andWhere('codigo_producto', 'NOT IN', subquery);
            });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de listarMedicamentosPendientesSinDispensar ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.checkQueryAll(result, 'Error al listar los medicamentos pendientes sin dispensar.', null, null, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    /**
     *
     * @param producto detalle de producto
     * @param sql consolidado de la consulta SQL
     * @param fin variable que indica que ya no hay mas pendientes
     * @param transaccion
     * @returns
     */
    async actualizarEstadoPendienteAEntregado(producto, sql, fin, transaccion = null) {

        if (fin == false) {
            sql += `update
            esm_pendientes_por_dispensar
        set
            sw_estado = 1
        where
            formula_id = '${producto.formula_id}'
            and codigo_medicamento = '${producto.codigo_producto}';\n `;
            return sql;
        } else {
            const query = knex.raw(sql);
            if (transaccion) query.transacting(transaccion);
            console.log("\n\nQuery de actualizarEstadoPendienteAEntregado ->   ", query.toString());
            let result = await this.Glb.builderSelectResponse(query, true, transaccion);
            return this.Glb.checkQueryAll(result, 'Error al actualizar el estado del pendiente a entregar.', null, null, transaccion);
        }
    }

    /**
     *
     * @param producto detalle de producto
     * @param sql consolidado de la consulta SQL
     * @param fin variable que indica que ya no hay mas pendientes
     * @param transaccion
     * @returns
     */
    async insertarPendientesPorDispensar(producto, sql, fin, todo_pendiente, transaccion = null) {
        if (fin == false) {
            sql += `insert into
            esm_pendientes_por_dispensar (
                esm_pendiente_dispensacion_id,
                formula_id,
                codigo_medicamento,
                cantidad,
                usuario_id,
                fecha_registro,
                sw_domicilio,
                todo_pendiente
            )
        values
            (
                DEFAULT,
                '${producto.formula_id}',
                '${producto.codigo_producto}',
                ${parseInt(producto.cantidad)},
                '${producto.usuario_id}',
                'NOW()',
                '${producto.sw_domicilio}',
                '${todo_pendiente}'
            );\n`;
            return sql;
        } else {
            const query = knex.raw(sql);
            if (transaccion) query.transacting(transaccion);
            console.log("\n\nQuery de insertarPendientesPorDispensar ->   ", query.toString());
            let result = await this.Glb.builderSelectResponse(query, true, transaccion);
            return this.Glb.checkQueryAll(result, 'Error al insertar el pendiente por dispensar.', null, null, transaccion);

        }
    }

    async eliminarDispensacionMedicamentosTmp(obj, transaccion = null) {
        var query = knex('esm_dispensacion_medicamentos_tmp')
            .where(function () {
                if (obj.tmp_formula_id) {
                    this.where('formula_id_tmp', obj.tmp_formula_id);
                } else {
                    this.where('formula_id', obj.formula_id);
                }
            })
            .del();

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de eliminarDispensacionMedicamentosTmp ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.checkQueryAll(result, 'Error al eliminar el temporal del medicamento.', null, null, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async eliminarFormulaExternaMedicamentosTmp(obj, transaccion = null) {

        var query = knex('esm_formula_externa_medicamentos_tmp')
            .where('tmp_formula_id', obj.tmp_formula_id)
            .del();

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de eliminarFormulaExternaMedicamentosTmp ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.checkQueryAll(result, 'Error al eliminar el temporal del medicamento.', null, null, transaccion);
        return this.Glb.query({ result, transaccion });

    }

    async eliminarFormulaExternaDiagnosticosTmp(obj, transaccion = null) {
        var query = knex('esm_formula_externa_diagnosticos_tmp')
            .where('tmp_formula_id', obj.tmp_formula_id)
            .del();

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de eliminarFormulaExternaDiagnosticosTmp ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.checkQueryAll(result, 'Error al eliminar el temporal del medicamento.', null, null, transaccion);
        return this.Glb.query({ result, transaccion });

    }

    async eliminarFormulaExterna(obj, transaccion = null) {
        var query = knex('esm_formula_externa_tmp')
            .where('tmp_formula_id', obj.tmp_formula_id)
            .del();

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de eliminarFormulaExterna ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el temporal del medicamento.', null, null, transaccion);

    }

    async insertarDatosResidenciaDispensacionFarmacia(obj, transaccion = null) {
        var subQuery = `(select
                        ubicacion
                    from
                        bodegas b
                    where
                        empresa_id = '${obj.empresaId}'
                        and centro_utilidad = '${obj.centroUtilidadId}'
                        and bodega = '${obj.bodegaId}')`

        var latlongSubQuery = `(select
                        lat_long
                    from
                        bodegas b
                    where
                        empresa_id = '${obj.empresaId}'
                        and centro_utilidad = '${obj.centroUtilidadId}'
                        and bodega = '${obj.bodegaId}')`

        var query = knex('esm_formula_externa')
            .where({ formula_id: obj.formula_id })
            .update({
                telefono: obj.telefono,
                direccion: knex.raw(subQuery),
                lat_long: knex.raw(latlongSubQuery)
                // dias_entrega: obj.dia_entrega,
                // franja_horaria_entrega: obj.franjaHoraria,
            });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de insertarDatosResidenciaDispensacionFarmacia ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar datos de residencia.', null, null, transaccion);

    }

    async validarDomicilios(obj, transaccion = null) {
        let subQueryA = knex('domicilios_formula').select([knex.raw('count(*)')]).where('formula_id', obj.formula_id).where(knex.raw("(estado = '0' or estado = '3')")).as("domicilios");
        let subQueryB = knex('esm_pendientes_por_dispensar').select([knex.raw('count(*)')]).where('formula_id', obj.formula_id).where('sw_estado', '0').as("pendientes");
        let query = knex('esm_formula_externa')
            .select(['formula_id', subQueryA, subQueryB])
            .where('formula_id', obj.formula_id);

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de validarDomicilios ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async handleDomicilios(obj, transaccion = null) {
        console.log(
            "\nobj.tieneDomicilios >>> ", obj);


        let query;
        if (obj.tieneDomicilios == false && obj.sw_domicilio && obj.generoPendientes) {
            query = knex('domicilios_formula')
                .insert({
                    paciente_id: obj.pacienteId,
                    formula_id: obj.formula_id,
                    direccion_domicilio: obj.direccion,
                    telefono_domicilio: obj.telefono,
                    tipo_dpto_id: obj.tipoDptoId,
                    tipo_mpio_id: obj.tipoMpioId,
                    farmacia_id: obj.centroUtilidadId,
                    fecha_registro: 'now()',
                    estado: '0',
                    observacion: obj.observacionDomicilio,
                    bodega: obj.bodegaId
                });
        } else if (obj.tieneDomicilios && obj.domicilio === true) {
            query = knex('domicilios_formula')
                .update({
                    fecha_actualizacion: 'now()',
                    direccion_domicilio: obj.direccion,
                    telefono_domicilio: obj.telefono,
                    observacion: obj.observacionDomicilio,
                    estado: obj.generoPendientes == false ? '2' : '3'
                }).where('formula_id', obj.formula_id).where(knex.raw("(estado = '0' or estado = '3')"));
        } else if ((obj.tieneDomicilios && !obj.sw_domicilio) || (obj.tieneDomicilios && obj.generoPendientes == false)) {
            query = knex('domicilios_formula')
                .update({
                    fecha_actualizacion: 'now()',
                    estado: '1',
                    usuario_cancelar: obj.usuarioId,
                    observacion: knex.raw("concat(observacion, " + (obj.generoPendientes == false ? "'- Pedido totalmente dispensado')" : "'- Domicilio cancelado')")),
                }).where('formula_id', obj.formula_id).where(knex.raw("(estado = '0' or estado = '3')"));
        } else if (obj.sw_domicilio) {
            query = knex('domicilios_formula')
                .update({
                    fecha_actualizacion: 'now()',
                    direccion_domicilio: obj.direccion,
                    telefono_domicilio: obj.telefono,
                    observacion: obj.observacionDomicilio,
                }).where('formula_id', obj.formula_id).where(knex.raw("(estado = '0' or estado = '3')"));
        } else {
            return false;
        }
        query.returning("id")
        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de handleDomicilios ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar y actualizar el domicilio.', null, null, transaccion);
    }

    async validarTramiteDispensacion(obj, transaccion = null) {
        var query = knex('tramites_dispensacion_pendientes')
            .where('detalles_domicilio', obj.id)

        if (transaccion) query.transacting(transaccion);
        //console.log("\n\nQuery de validarTramiteDispensacion ->   ", query.toString());
        return await this.Glb.builderSelectResponse(query, true, transaccion);
    }

    async SQLTramitesDispensacion(sql, producto, fin, transaccion = null) {
        if (fin == false) {

            sql += `INSERT INTO
            public.tramites_dispensacion_pendientes
            (
                codigo_medicamento,
                formula_id,
                detalles_domicilio
            )
            VALUES
            (
                '${producto.codigo_producto}',
                ${producto.formula_id},
                ${producto.id}
            );\n`

            // return sql;
            return sql;
        } else {

            var query = knex.raw(sql);
            if (transaccion) query.transacting(transaccion);
            console.log("\n\nQuery de SQLTramitesDispensacion ->   ", query.toString());
            let result = await this.Glb.builderSelectResponse(query, true, transaccion);
            return this.Glb.checkQueryAll(result, 'Error en guardar Tramite de dispensación.', null, null, transaccion);

        }
    }

    async actualizarDireccionPaciente(obj, transaccion = null) {
        obj.telefono2 = ('telefono2' in obj) ? obj.telefono2 : null
        var query = knex('pacientes')
            .where('tipo_id_paciente', obj.tipoIdPaciente)
            .andWhere('paciente_id', obj.pacienteId);

        if (obj.sw_domicilio || obj.tieneDomicilios) {
            query.update({ residencia_direccion: obj.direccion, celular_telefono: obj.telefono, residencia_telefono: obj.telefono2 });
        } else {
            query.update({ celular_telefono: obj.telefono, residencia_telefono: obj.telefono2 });
        }

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de actualizarDireccionPaciente ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar direccion del paciente.', null, null, transaccion);

    }

    async actualizarDireccionPacienteEnPlanes(obj, transaccion = null) {
        console.log("\n\n OBJ DE ACTUALIZAR  -------------------------------------------------------------->", obj)
        obj.telefono2 = ('telefono2' in obj) ? obj.telefono2 : null
        var query = knex("interfaces_planes." + obj.tabla_plan)
            .where('afiliado_tipo_id', obj.tipoIdPaciente)
            .andWhere('afiliado_id', obj.pacienteId);

        if (obj.sw_domicilio || obj.tieneDomicilios) {
            query.update({ direccion_residencia: obj.direccion, telefono_movil: obj.telefono, telefono_residencia: obj.telefono2 });
        } else {
            query.update({ telefono_movil: obj.telefono, telefono_residencia: obj.telefono2 });
        }

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de actualizarDireccionPaciente ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar direccion del paciente.', null, null, transaccion);

    }

    async actualizarSwSincronizacionDispensacion(obj, transaccion = null) {
        var sql = `UPDATE
            public.esm_formula_externa
        SET
            sw_sincronizacion_dispensacion = '${obj.sw_sincronizacion_dispensacion}'
        WHERE
            formula_id = ${obj.formula_id};`;

        var query = knex.raw(sql);

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de actualizarSwSincronizacionDispensacion ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar sw sincronización.', null, null, transaccion);

    }

    async guardarNuevaCantidadPendiente(obj, transaccion = null) {
        var query = knex('esm_pendientes_por_dispensar')
            .where('esm_pendiente_dispensacion_id', obj.esm_pendiente_dispensacion_id)
            .update({
                cantidad: obj.cantidad
            });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de guardarNuevaCantidadPendiente ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar la cantidad del medicameto.', null, null, transaccion);
    }

    async obtenerFormulaExternaTmp(paciente_id, tipo_id_paciente, fecha_inicial, fecha_final, transaccion = null) {
        var columnas = [
            //campos esm_formula_externa_tmp
            "fe.tmp_formula_id",
            "fe.tmp_empresa_id",
            "fe.tmp_formula_papel",
            "fe.numero_entrega",
            "fe.fecha_formula",
            "fe.fecha_registro_autorizacion",
            "fe.tipo_formula",
            "fe.tipo_id_tercero",
            "fe.tercero_id",
            "fe.tipo_id_paciente",
            "fe.paciente_id",
            "fe.plan_id",
            "fe.rango",
            "fe.tipo_afiliado_id",
            "fe.tipo_pais_id",
            "fe.tipo_dpto_id",
            "fe.tipo_mpio_id",
            "fe.numero_recetario",
            "fe.contingencia",
            "fe.numero_autorizacion",
            "fe.mipres",
            "fe.valor_cuota_moderadora",
            "fe.numero_formula_hc",
            "fe.sw_domicilio",
            //campos tipo_mpios
            "tm.municipio",
            //campos prefesionales
            "p.nombre as nombre_profesional",
            //campos tipos_profesionales
            "tp.descripcion as tipo_profesional",
            //campos esm_tipos_formulas
            "etf.descripcion_tipo_formula",
            //Campos de pacientes
            knex.raw("pct.primer_nombre ||' '||pct.segundo_nombre||' '||pct.primer_apellido||' '||pct.segundo_apellido as nombre_paciente"),
            //Campos planes
            "pl.plan_descripcion",
            //Campos system_usuarios
            knex.raw("su.nombre as usuario"),
        ];

        var query = knex.select(columnas)
            .from('esm_formula_externa_tmp as fe')
            .leftJoin('tipo_mpios as tm', function () {
                this.on('fe.tipo_pais_id', 'tm.tipo_pais_id');
                this.on('fe.tipo_dpto_id', 'tm.tipo_dpto_id');
                this.on('fe.tipo_mpio_id', 'tm.tipo_mpio_id');
            })
            .innerJoin('profesionales as p', function () {
                this.on('fe.tipo_id_tercero', 'p.tipo_id_tercero');
                this.on('fe.tercero_id', 'p.tercero_id');
            })
            .leftJoin('tipos_profesionales as tp', function () {
                this.on('p.tipo_profesional', 'tp.tipo_profesional');
            })
            .leftJoin('esm_tipos_formulas as etf', function () {
                this.on('fe.tipo_formula', 'etf.tipo_formula_id')
            })
            .leftJoin('pacientes as pct', function () {
                this.on('fe.tipo_id_paciente', 'pct.tipo_id_paciente');
                this.on('fe.paciente_id', 'pct.paciente_id');
            })
            .leftJoin('planes as pl', function () {
                this.on('fe.plan_id', 'pl.plan_id')
            })
            .leftJoin('system_usuarios as su', function () {
                this.on('fe.usuario_id', 'su.usuario_id')
            })
        // .where('tipo_id_paciente', tipo_id_paciente)
        // .andWhere('paciente_id', paciente_id);

        if (tipo_id_paciente) {
            query.andWhere("fe.tipo_id_paciente", tipo_id_paciente);
        }
        if (paciente_id) {
            query.andWhere("fe.paciente_id", paciente_id);
        }

        if (fecha_inicial && fecha_final) {
            query.andWhereRaw(
                "fe.fecha_registro >= ?::date AND fe.fecha_registro < (?::date + INTERVAL '1 day')",
                [fecha_inicial, fecha_final]
            );
        }

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de obtenerFormulaTmp ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.checkQueryAll(result, 'Error al obtener el temporal de la formula.', null, null, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async obtenerCabeceraFormula(formula_id, transaccion = null) {
        var columnas = [
            "FR.formula_papel",
            "FR.numero_entrega",
            "FR.formula_id",
            knex.raw("to_char(\"FR\".\"fecha_formula\", 'yyyy-mm-dd') AS fecha_formula"),
            "FR.hora_formula",
            "FR.tipo_id_tercero",
            "FR.tercero_id",
            "FR.tipo_id_tercero",
            "FR.tercero_id",
            "FR.tipo_id_paciente",
            "FR.paciente_id",
            "FR.plan_id",
            "FR.rango",
            "FR.tipo_afiliado_id",
            "FR.semanas_cotizadas",
            "FR.usuario_id",
            "FR.numero_recetario",
            "query_user.nombre",
            knex.raw("to_char(\"FR\".\"fecha_registro\", 'yyyy-mm-dd') AS fecha_registro"),
            "PROF.nombre AS profesional",
            "TIPOPROF.descripcion as descripcion_profesional",
            knex.raw(" \"PAC\".\"primer_nombre\" || ' ' ||  \"PAC\".\"segundo_nombre\" || ' ' || \"PAC\".\"primer_apellido\" || ' ' || \"PAC\".\"segundo_apellido\" AS nombre_paciente"),
            knex.raw(" \"PAC\".\"primer_nombre\" || ' ' ||  \"PAC\".\"primer_apellido\" AS paciente_nombre"),
            "PAC.sexo_id",
            knex.raw("CASE WHEN \"PAC\".\"sexo_id\" = 'F' THEN 'FEMENINO' ELSE 'MASCULINO' END AS sexo_id"),
            knex.raw("edad(\"PAC\".\"fecha_nacimiento\") as edad"),
            "PLAN.plan_descripcion",
            "tipos.descripcion_tipo_formula",
            "EPS.eps_tipo_afiliado_id",
            knex.raw(`COALESCE("AFI".descripcion_eps_tipo_afiliado, 'No Afiliado') as vinculacion`),
            "df.direccion_domicilio",
            "df.telefono_domicilio",
            knex.raw("df.observacion as observacion_domicilio"),
            // knex.raw(`COALESCE("TIPOP".descripcion, 'N/A') as tipo_plan`),
            "PLAN.plan_descripcion as tipo_plan",
            // "CMR.valor_cuota_moderadora "
            knex.raw(`
            CASE
            WHEN "FR"."valor_cuota_moderadora" IS NOT NULL
            THEN "FR"."valor_cuota_moderadora"
            WHEN "CMR"."valor_cuota_moderadora" IS NOT NULL and "FR"."valor_cuota_moderadora" IS NULL
            THEN "CMR"."valor_cuota_moderadora"
            ELSE 0
            END AS valor_cuota_moderadora
        `),
            "FR.numero_autorizacion",
            knex.raw(`coalesce("df"."direccion_domicilio", "FR"."direccion") as direccion`),
            "b.descripcion as descripcion_bodega",
            "PAC.celular_telefono",
            "PAC.residencia_direccion as direccion_paciente",
            knex.raw(`
            CASE
            WHEN "df"."id" IS NOT NULL
            THEN true
            ELSE false
            END AS tiene_domicilio
        `),
            knex.raw(`
                (select
                    1
                from
                    inv_bodegas_movimiento_devoluciones_formula_medica dfm
                where
                    dfm.formula_id = "FR"."formula_id"
                    and dfm.formula_papel = "FR"."formula_papel"
                ) as es_devolucion`)
        ];

        var query = knex.select(columnas)
            .from('esm_formula_externa AS FR')
            .leftJoin('eps_afiliados AS EPS', function () {
                this.on("EPS.afiliado_id", "FR.paciente_id").andOn("EPS.afiliado_tipo_id", "FR.tipo_id_paciente").andOn("EPS.plan_atencion", "FR.plan_id");
            })
            .leftJoin("eps_tipos_afiliados AS AFI", function () {
                this.on("EPS.eps_tipo_afiliado_id", "AFI.eps_tipo_afiliado_id");
            })
            .leftJoin("planes_rangos AS PLAR", function () {
                this.on("EPS.plan_atencion", "PLAR.plan_id").andOn("EPS.tipo_afiliado_atencion", "PLAR.tipo_afiliado_id").andOn("EPS.rango_afiliado_atencion", "PLAR.rango");
            })
            .leftJoin("planes AS PLA", function () {
                this.on("PLAR.plan_id", "PLA.plan_id");
            })
            .leftJoin("domicilios_formula AS df", function () {
                this.on("FR.formula_id", "df.formula_id")/*.on(knex.raw("(df.estado = '0' or df.estado = '3')"))*/;
            })
            .leftJoin("tipos_planes AS TIPOP", function () {
                this.on("PLA.sw_tipo_plan", "TIPOP.sw_tipo_plan");
            })
            .leftJoin('profesionales AS PROF', function () {
                this.on("FR.tipo_id_tercero", "PROF.tipo_id_tercero").andOn("FR.tercero_id", "PROF.tercero_id");
            })
            .leftJoin("tipos_profesionales AS TIPOPROF", function () {
                this.on("PROF.tipo_profesional", "TIPOPROF.tipo_profesional");
            })
            .leftJoin("pacientes AS PAC", function () {
                this.on("FR.tipo_id_paciente", "PAC.tipo_id_paciente").andOn("FR.paciente_id", "PAC.paciente_id");
            })
            .leftJoin("planes_rangos AS PLANR", function () {
                this.on("FR.plan_id", "PLANR.plan_id").andOn("FR.rango", "PLANR.rango").andOn("FR.tipo_afiliado_id", "PLANR.tipo_afiliado_id");
            })
            .leftJoin("planes AS PLAN", function () {
                this.on("FR.plan_id", "PLAN.plan_id");
            })
            .leftJoin("esm_tipos_formulas AS tipos", function () {
                this.on("FR.tipo_formula", "tipos.tipo_formula_id");
            })
            .leftJoin("system_usuarios AS su", function () {
                this.on("su.usuario_id", "FR.usuario_id")
            })
            .leftJoin("cuota_moderadora_rango AS CMR", function () {
                this.on("FR.rango", "CMR.rango_id")
            })
            .leftJoin("bodegas AS b", function () {
                this.on("FR.empresa_id", "b.empresa_id")
                    .on("FR.centro_utilidad", "b.centro_utilidad")
                    .on("FR.bodega", "b.bodega")
            })

            .leftJoin(knex.raw(`( select * from (select
                            eppd.formula_id,
                            su.nombre,
                            bd.fecha_registro
                        from
                            esm_formulacion_despachos_medicamentos_pendientes eppd
                        inner join
                            bodegas_documentos bd
                                on     eppd.bodegas_doc_id = bd.bodegas_doc_id
                                and eppd.numeracion = bd.numeracion
                        inner join
                            system_usuarios su
                                on su.usuario_id = bd.usuario_id
                        where
                            eppd.formula_id = '${formula_id}'
                            union all
                            select
                            eppd.formula_id,
                            su.nombre,
                            bd.fecha_registro
                        from
                            esm_formulacion_despachos_medicamentos eppd
                        inner join
                            bodegas_documentos bd
                                on     eppd.bodegas_doc_id = bd.bodegas_doc_id
                                and eppd.numeracion = bd.numeracion
                        inner join
                            system_usuarios su
                                on su.usuario_id = bd.usuario_id
                        where
                            eppd.formula_id = '${formula_id}' ) as x
                            order by
                                fecha_registro desc limit 1) as query_user  `), function () {
                this.on("FR.formula_id", "query_user.formula_id")

            })
            .where("FR.formula_id", formula_id);

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de obtenerCabeceraFormula ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar direccion del paciente.', null, null, transaccion);

    }

    async listarMedicamentosEsmXLote(formula_id, imprimir_actual, transaccion = null) {
        const date = new Date();
        const fecha_hoy = date.getFullYear() + '-' + ("0" + (date.getMonth() + 1)).slice(-2) + '-' + ("0" + date.getDate()).slice(-2);

        var columnas = [
            "ip.producto_id AS codigo_producto",
            knex.raw("round(dd.cantidad) - round(dd.cantidad_devuelta) as numero_unidades"),
            knex.raw("TO_CHAR(dd.fecha_vencimiento,'YYYY-MM-DD') AS fecha_vencimiento"),
            "dd.lote",
            knex.raw("fc_descripcion_producto_alterno(dd.codigo_producto) AS descripcion_prod"),
            knex.raw("fc_descripcion_producto_molecula(dd.codigo_producto) AS molecula"),
            "d.usuario_id",
            "sys.nombre",
            "sys.descripcion",
            knex.raw("fc_codigo_mindefensa(dd.codigo_producto) AS codigo_producto_mini"),
            "dd.sw_pactado",
            "dd.total_costo",
            knex.raw("ip.codigo_producto as codigo_formulado"),
            "d.bodegas_doc_id",
            "d.numeracion",
            "dc.formula_id"
        ];

        var query = knex.select(columnas)
            .from(function () {
                this.select(["*"]).from("esm_formulacion_despachos_medicamentos").where("formula_id", formula_id).as("dc");
            })
            .innerJoin("bodegas_documentos AS d", function () {
                this.on("dc.bodegas_doc_id", "d.bodegas_doc_id").andOn("dc.numeracion", "d.numeracion");
            })
            .innerJoin("bodegas_documentos_d AS dd", function () {
                this.on("d.bodegas_doc_id", "dd.bodegas_doc_id").andOn("d.numeracion", "dd.numeracion");
            })
            .innerJoin("inventarios_productos AS ip", function () {
                this.on("ip.codigo_producto", "dd.codigo_producto");
            })
            .innerJoin("system_usuarios AS sys", function () {
                this.on("d.usuario_id", "sys.usuario_id");
            })
            // lo que estaba aqui se movió al not exists
            .where(function () {
                if (imprimir_actual) {
                    this.where(knex.raw("dc.formula_id = " + formula_id)).andWhere(knex.raw("to_char(d.fecha_registro, 'dd-mm-YYYY') = '" + fecha_hoy + "'"));
                } else {
                    this.where(knex.raw("dc.formula_id = " + formula_id));
                }
            }).where(function () {
                this.whereNotExists(function () {
                    this.select(knex.raw(1))
                        .from('esm_formula_externa as efe')
                        .innerJoin('inv_bodegas_movimiento_devoluciones_formula_medica as dvl', function () {
                            this.on('efe.formula_papel', '=', 'dvl.formula_papel')
                                .andOn('efe.formula_id', '=', 'dvl.formula_id');
                        })
                        .innerJoin('inv_bodegas_movimiento_d as ibmd', function () {
                            this.on('dvl.prefijo', '=', 'ibmd.prefijo')
                                .andOn('dvl.numero', '=', 'ibmd.numero');
                        })
                        .whereRaw('efe.formula_id = dc.formula_id')
                        .whereRaw('ibmd.codigo_producto = dd.codigo_producto')
                        .whereRaw('ibmd.lote = dd.lote');
                    // .andOn("dd.codigo_producto", "!=", "ibmd.codigo_producto")
                    // .andOn("dd.lote", "!=", "ibmd.lote");
                }).orWhere(knex.raw('(Round(dd.cantidad) - Round(dd.cantidad_devuelta)) > 0'));
            });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de listarMedicamentosEsmXLote ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
        // return this.Glb.checkQueryAll(result, 'Error al listar medicamentos por lote.', null, null, transaccion);
    }

    async obtenerDiagnosticosDeFormula(formula_id, transaccion = null) {
        var columnas = ["DXT.diagnostico_id", "DX.diagnostico_nombre"];
        var query = knex.select(columnas)
            .from("esm_formula_externa_diagnosticos AS DXT")
            .innerJoin("diagnosticos AS DX", function () {
                this.on("DXT.diagnostico_id", "DX.diagnostico_id");
            })
            .where("DXT.formula_id", formula_id);

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de obtenerDiagnosticosDeFormula ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar direccion del paciente.', null, null, transaccion);
    }

    async listarMedicamentosPendientesPorDispensarNoOcultos(formula_id, transaccion = null) {
        var columnas = ["producto_id AS codigo_medicamento", knex.raw("SUM(numero_unidades) AS total"), knex.raw("fc_descripcion_producto_alterno_pendientes(codigo_medicamento) AS descripcion_prod")];
        var query = knex.select(columnas)
            .from(function () {
                this.select(["ip.producto_id", "dc.codigo_medicamento", knex.raw("SUM(dc.cantidad) AS numero_unidades")])
                    .from("esm_pendientes_por_dispensar AS dc")
                    .innerJoin("esm_formula_externa_medicamentos AS fem", function () {
                        this.on("dc.codigo_medicamento", "fem.codigo_producto").andOn("fem.formula_id", "dc.formula_id");
                    })
                    .innerJoin("inventarios_productos as ip", function () {
                        this.on("ip.codigo_producto", "dc.codigo_medicamento");
                    })
                    .where("dc.formula_id", formula_id).andWhere("dc.sw_estado", "=", "0").groupBy("ip.producto_id", "dc.codigo_medicamento").as("a");
            })
            .groupBy("producto_id", "codigo_medicamento");

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de listarMedicamentosPendientesPorDispensarNoOcultos ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al listar los medicamentos pendientes por dispensar no ocultos', null, null);

    }

    async insertarLlamadaPacientes(obj, transaccion = null) {
        var query = knex('llamadas_pacientes').insert({
            llamada_id: knex.raw('DEFAULT'),
            formula_id: obj.formula_id,
            contacto_nombre: obj.nombre_contacto,
            contacto_parentezco: obj.parentesco,
            observacion: obj.observacion,
            usuario_id: obj.usuarioId,
            tel_contacto: obj.telefono_contacto,
            fecha: knex.raw('NOW()')
        }).returning('llamada_id');

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de insertarLlamadaPacientes ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertqar la llamada al paciente.', null, null, transaccion);
    }

    async listarLlamadasPacientes(obj, transaccion = null) {
        var columnas = ["ll.llamada_id", "ll.formula_id", "ll.contacto_nombre", "ll.contacto_parentezco", "ll.tel_contacto", "ll.observacion", knex.raw("to_char(ll.fecha, 'YYYY-MM-DD HH12:MI:SS A.M.') as fecha"), "ll.usuario_id", "u.usuario"];
        var query = knex.select(columnas)
            .from("llamadas_pacientes as ll")
            .leftJoin("system_usuarios as u", function () {
                this.on("ll.usuario_id", "u.usuario_id")
            })
            .where("ll.formula_id", obj.formula_id).orderBy("ll.fecha", "desc");

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de listarLlamadasPacientes ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async inactivarPendientesFarmaciaApoyo(obj, transaccion = null) {
        var sql = `UPDATE pendientes_farmacias_apoyo
                SET estado = '0',
                usuario_id = :2,
                fecha_actualizacion = now()
                WHERE evolucion_id = :1
                and estado = '1'
                and tipo_formula = '1'`;

        var query = knex.raw(sql, { 1: obj.formula_id, 2: obj.usuarioId });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de inactivarPendientesFarmaciaApoyo ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async asignarPendientesFarmaciaApoyo(obj, transaccion = null) {

        var query = knex('pendientes_farmacias_apoyo')
            .insert({
                evolucion_id: obj.formula_id,
                farmacia_apoyo: obj.farmaciaApoyo,
                empresa_id: obj.empresaId,
                centro_utilidad: obj.centroUtilidadId,
                bodega: obj.bodegaId,
                usuario_id: obj.usuarioId,
                tipo_formula: '1',
            }).returning(knex.raw('(select a.descripcion from farmacias_apoyo as a where a.id =  farmacia_apoyo)'));

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de asignarPendientesFarmaciaApoyo ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al asignar la farmacia de apoyo.', null, null, transaccion);
    }


    async existeFormulaTmp(obj, transaccion = null) {
        var query = knex.select(["fe.usuario_id", "fe.tmp_formula_papel", "su.nombre"])
            .from("esm_formula_externa_tmp as fe")
            .innerJoin("system_usuarios as su", function () {
                this.on("fe.usuario_id", "su.usuario_id")
            }).where("fe.tipo_id_paciente", obj.tipo_busqueda).andWhere("fe.paciente_id", obj.identificacion);

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de existeFormulaTmp ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async obtenerAfiliado(obj, transaccion = null) {

        var columnas = [
            "p.paciente_id",
            "p.tipo_id_paciente",
            knex.raw("p.primer_nombre || ' ' || p.segundo_nombre  as nombres"),
            knex.raw("p.primer_apellido || ' ' || p.segundo_apellido as apellidos"),
            "ea.estado_afiliado_id",
            "ea.plan_atencion",
            "ea.rango_afiliado_atencion",
            "pa.plan_descripcion",
            "pr.tipo_afiliado_id",
            "pr.rango",
            "p.residencia_direccion",
            "p.tipo_dpto_id",
            "p.tipo_mpio_id",
            "p.residencia_telefono",
            knex.raw("p.celular_telefono as telefono"),
            knex.raw("p.residencia_telefono as telefono2")
        ];
        var query = knex.select(columnas)
            .from('eps_afiliados as ea')
            .innerJoin('pacientes as p', function () {
                this.on("p.tipo_id_paciente", "ea.afiliado_tipo_id")
                    .on("p.paciente_id", "ea.afiliado_id")
            })
            .innerJoin('planes_rangos as pr', function () {
                this.on('ea.plan_atencion', 'pr.plan_id')
                    .on('ea.tipo_afiliado_atencion', 'pr.tipo_afiliado_id')
                    .on('ea.rango_afiliado_atencion', 'pr.rango')
            })
            .innerJoin('planes as pa', function () {
                this.on("pr.plan_id", "pa.plan_id")
            })
            .innerJoin('tipos_planes as tp', function () {
                this.on('tp.sw_tipo_plan', 'pa.sw_tipo_plan')
            })
            .where('p.tipo_id_paciente', obj.tipo_busqueda).andWhere("p.paciente_id", "=", obj.identificacion).orderBy("ea.fecha_ultima_actualizacion", "desc").limit(1);

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de obtenerAfiliado ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
        // return this.Glb.checkQueryAll(result, 'No se encontro al paciente.', null, null, transaccion);
    }

    async obtenerRangos(transaccion = null) {
        var query = knex.select(["rango_id", "valor_cuota_moderadora"])
            .from("cuota_moderadora_rango as e")

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de obtenerRangos ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al obtener los  rangos.', null, null, transaccion);
    }

    async listarTiposPlanes(transaccion = null) {
        let sql = ` select
            "plan_id",
            "nombre_tbl",
            "descripcion",
            "estado"
        from
            "estructura_planes" as "e"
        where
            "e"."estado" = '1'`;
        const query = knex.raw(sql, {});
        console.log("Query de listarTipoPlanes", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al listar los tipos de planes', null, null);
    }

    async obtenerEstructurasPlanes(obj, transaccion = null) {
        var query = knex.select(["plan_id", "nombre_tbl", "descripcion as descripcion_plan", "estado as estado_plan"])
            .from("estructura_planes as e")
            .where("e.estado", 1);

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de obtenerEstructurasPlanes ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al obtener los  planes.', null, null, transaccion);
    }

    async consultaExisteFormula(obj, transaccion = null) {

        var query = knex.select('formula_id')
            .from('esm_formula_externa')
            .where('tipo_id_paciente', obj.tipo_id_paciente)
            .andWhere('paciente_id', obj.paciente_id)
            .andWhere('formula_papel', obj.formula_papel)
            .andWhere("numero_entrega", obj.numero_entrega);

        if (transaccion) query.transacting(transaccion);

        console.log("\n\nQuery de consultaExisteFormula ->   ", query.toString());

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async consultaExisteDevolucion(obj, transaccion = null) {

        var query = knex.select('formula_id')
            .from('inv_bodegas_movimiento_devoluciones_formula_medica')
            .where('formula_id', obj.formula_id)
            .andWhere('formula_papel', obj.formula_papel);

        if (transaccion) query.transacting(transaccion);

        console.log("\n\nQuery de consultaExisteDevolucion ->   ", query.toString());

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);

        let existe = result.payload.length > 0;

        return existe;
    }

    async consultaExisteFormulaTmp(obj, transaccion = null) {
        var query = knex.select(["fe.usuario_id", "fe.tmp_formula_papel", "su.nombre"])
            .from("esm_formula_externa_tmp as fe")
            .innerJoin("system_usuarios as su", function () {
                this.on("fe.usuario_id", "su.usuario_id")
            }).where("fe.tipo_id_paciente", obj.tipo_id_paciente)
            .andWhere("fe.paciente_id", obj.paciente_id)
            .andWhere('fe.tmp_formula_papel', obj.formula_papel)
            .andWhere("fe.numero_entrega", obj.numero_entrega);

        if (transaccion) query.transacting(transaccion);

        console.log("\n\nQuery de consultaExisteFormulaTMP ->   ", query.toString());

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);

        console.log("\n\nResultado de consultaExisteFormulaTMP ->   ", result)

        let existe = result.payload.length > 0;

        return existe;
    }

    async obtenerAfiliadosExternos(obj, transaccion = null) {

        let sql = `select
                        afiliado_id as paciente_id,
                        afiliado_tipo_id as tipo_id_paciente,
                        primer_nombre || ' ' || segundo_nombre as nombres,
                        primer_apellido || ' ' || segundo_apellido as apellidos,
                        'AC' as estado_afiliado_id,
                        '${obj.plan_id}' as plan_atencion,
                        rango as rango_afiliado_atencion,
                        '${obj.descripcion}' as plan_descripcion,
                        tipo_afiliado_id,
                        rango,
                        telefono_residencia as telefono2,
                        telefono_movil as telefono,
                        direccion_residencia as residencia_direccion
                    from interfaces_planes.${obj.nombre_tbl}
                    where afiliado_id = '${obj.identificacion}' and afiliado_tipo_id = '${obj.tipo_busqueda}'`;

        const query = knex.raw(sql);
        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de obtenerAfiliadosExternos ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });

    }

    async insertarFormulaTmp(obj, transaccion = null) {
        var query = knex('esm_formula_externa_tmp')
            .insert({
                tmp_empresa_id: obj.empresa_id,
                tmp_formula_papel: obj.formula_papel,
                numero_entrega: obj.numero_entrega,
                fecha_formula: obj.fecha_formula,
                fecha_registro_autorizacion: obj.fecha_registro_autorizacion || null,
                tipo_formula: obj.tipo_formula,
                tipo_id_tercero: obj.tipo_id_tercero,
                tercero_id: obj.tercero_id,
                tipo_id_paciente: obj.tipo_id_paciente,
                paciente_id: obj.paciente_id,
                plan_id: obj.plan_id,
                rango: obj.rango,
                tipo_afiliado_id: obj.tipo_afiliado_id,
                usuario_id: obj.usuario_id,
                tipo_pais_id: obj.tipo_pais_id || null,
                tipo_mpio_id: obj.tipo_mpio_id || null,
                tipo_dpto_id: obj.tipo_dpto_id || null,
                sw_domicilio: obj.sw_domicilio,
                contingencia: obj.contingencia,
                numero_recetario: obj.numero_recetario,
                numero_autorizacion: obj.numero_autorizacion,
                mipres: obj.mipres,
                valor_cuota_moderadora:
                    obj.valor_cuota_moderadora !== '' &&
                        obj.valor_cuota_moderadora != null
                        ? obj.valor_cuota_moderadora
                        : null,
                numero_formula_hc: obj.numero_formula_hc
            }).returning('tmp_formula_id');

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de insertarFormulaTmp ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async actualizarFormulaTmp(obj, transaccion = null) {
        var query = knex('esm_formula_externa_tmp')
            .update({
                tmp_empresa_id: obj.empresa_id,
                tmp_formula_papel: obj.formula_papel,
                numero_entrega: obj.numero_entrega,
                fecha_formula: obj.fecha_formula,
                fecha_registro_autorizacion: obj.fecha_registro_autorizacion,
                tipo_formula: obj.tipo_formula,
                tipo_id_tercero: obj.tipo_id_tercero,
                tercero_id: obj.tercero_id,
                tipo_id_paciente: obj.tipo_id_paciente,
                paciente_id: obj.paciente_id,
                plan_id: obj.plan_id,
                rango: obj.rango,
                tipo_afiliado_id: obj.tipo_afiliado_id,
                usuario_id: obj.usuario_id,
                tipo_pais_id: obj.tipo_pais_id || null,
                tipo_dpto_id: obj.tipo_dpto_id || null,
                tipo_mpio_id: obj.tipo_mpio_id || null,
                sw_domicilio: obj.sw_domicilio,
                contingencia: obj.contingencia,
                numero_recetario: obj.numero_recetario || null,
                numero_autorizacion: obj.numero_autorizacion,
                mipres: obj.mipres,
                valor_cuota_moderadora:
                    obj.valor_cuota_moderadora !== '' &&
                        obj.valor_cuota_moderadora != null
                        ? obj.valor_cuota_moderadora
                        : null,
                numero_formula_hc: obj.numero_formula_hc
            }).where('tmp_formula_id', obj.tmp_formula_id).returning('tmp_formula_id')
            .returning('tmp_formula_id');

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de actualizarFormulaTmp ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async obtenerUsuarioContigencia(obj, transaccion = null) {
        var query = knex.select(['contingencia'])
            .from('userpermisos_formulacion_externa')
            .where('usuario_id', obj.usuarioId)
            .andWhere("empresa_id", obj.empresaId)
            .andWhere("centro_utilidad", obj.centroUtilidadId);

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de obtenerUsuarioContigencia ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });

    }

    async obtenerProfesionales(obj, transaccion = null) {
        var columnas = ["PR.tipo_id_tercero", "PR.tercero_id as id", knex.raw("\"PR\".\"nombre\" || ' - ' || \"TIP\".\"descripcion\" as descripcion")];
        var query = knex.select(columnas)
            .from('profesionales as PR')
            .innerJoin('tipos_profesionales as TIP', function () {
                this.on('PR.tipo_profesional', 'TIP.tipo_profesional')
            })
            .whereRaw(`${knex.ref('PR.nombre')} ILIKE ?`, [`%${obj.termino_busqueda}%`])
            .limit(20)
            .orderBy('PR.nombre', 'ASC').limit(20);

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de obtenerProfesionales ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async obtenerMunicipios(obj, transaccion = null) {
        var columnas = [
            "a.tipo_pais_id",
            "a.tipo_dpto_id",
            "a.tipo_mpio_id as id",
            "a.municipio as descripcion",
            "b.departamento"
        ];

        var query = knex.select(columnas)
            .from('tipo_mpios as a')
            .innerJoin('tipo_dptos as b', function () {
                this.on("a.tipo_pais_id", "b.tipo_pais_id")
                    .on("a.tipo_dpto_id", "b.tipo_dpto_id");
            })
            .whereRaw(`${knex.ref('a.municipio')} ILIKE ?`, [`%${obj.termino_busqueda}%`])
            .limit(20);

        if (transaccion) query.transacting(transaccion);

        console.log("\n\nQuery de obtenerMunicipios ->", query.toString());

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }


    async obtenerFarmaciasSystemModulo(transaccion = null) {
        var query = knex.raw(`SELECT valor FROM system_modulos_variables WHERE modulo='Dispensacion' AND modulo_tipo='app' AND variable='empresa_Formulacion_externa';`)
        if (transaccion) query.transacting(transaccion);

        console.log("\n\nQuery de obtenerFarmancias_SystemModulo ->", query.toString());

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async obtenerFormulasHc(obj, transaccion = null) {
        let query = knex
            .distinct('hfa.numero_formula as descripcion', 'hfa.numero_formula as id')
            .from('hc_formulacion_antecedentes as hfa')
            .innerJoin('hc_evoluciones as he', 'he.evolucion_id', 'hfa.evolucion_id')
            .where('hfa.tipo_id_paciente', obj.tipo_id_paciente)
            .where('hfa.paciente_id', obj.paciente_id)
            .where('he.estado_formula', '1')
            // Se usa ILIKE para buscar coincidencias parciales en número de fórmula
            .whereRaw('CAST(hfa.numero_formula AS TEXT) ILIKE ?', [`%${obj.termino_busqueda}%`])

        if (transaccion) query.transacting(transaccion);

        console.log("Query de obtenerFormulaHC ->", query.toString());

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async obtenerFormulaHC(numero_formula, tipo_id_paciente, paciente_id, transaccion = null) {
        let query = knex
            .select('*')
            .from('hc_formulacion_antecedentes as hfa')
            .innerJoin('hc_evoluciones as he', 'he.evolucion_id', 'hfa.evolucion_id')
            .where('hfa.numero_formula', numero_formula)
            .where('hfa.tipo_id_paciente', tipo_id_paciente)
            .where('hfa.paciente_id', paciente_id)
            .where('he.estado_formula', '1');  // Solo registros con estado activo

        if (transaccion) query.transacting(transaccion);

        console.log("Query en obtenerFormulaHC ->", query.toString());

        let result = await query;
        return result;
    }

    async actualizarRango(tabla, tipoIdentificacion, identificacion, rango, transaccion = null) {

        console.log("RANGO ------>", rango)
        console.log("TABLA ------>", tabla)
        console.log("TIPO DE IDENTIFICACION ------>", tipoIdentificacion)
        console.log("IDENTIFICACION ------>", identificacion)

        var query = knex("interfaces_planes." + tabla)
            .where('afiliado_tipo_id', tipoIdentificacion)
            .andWhere('afiliado_id', identificacion)
            .update({
                rango: rango
            });

        if (transaccion) query.transacting(transaccion);

        console.log("Query en actualizarRango ->", query.toString());

        let result = await query;
        return result;
    }

    async insertarDiagnosticoTmp(obj, transaccion = null) {
        var query = knex('esm_formula_externa_diagnosticos_tmp')
            .insert({
                tmp_formula_id: obj.tmp_formula_id,
                usuario_id: obj.usuario_id,
                tipo_id_paciente: obj.tipo_id_paciente,
                paciente_id: obj.paciente_id,
                diagnostico_id: obj.diagnostico_id
            });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de insertarDiagnosticoTmp ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async eliminarDiagnosticoTmp(obj, transaccion = null) {
        var query = knex('esm_formula_externa_diagnosticos_tmp')
            .where('tmp_formula_id', obj.tmp_formula_id)
            .where('diagnostico_id', obj.diagnostico_id)
            .del();

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de eliminarDiagnosticoTmp ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async obtenerDiagnosticosFormula(obj, transaccion = null) {
        console.log(obj)
        let query = knex
            .select(['diagnostico_id', 'diagnostico_nombre'])
            .from('diagnosticos')
        if (obj.tipo_busqueda == 0) {
            query.where('diagnostico_id', 'ILIKE', `%${obj.termino_busqueda}%`);
        } else if (obj.tipo_busqueda == 1) {
            query.where('diagnostico_nombre', 'ILIKE', `%${obj.termino_busqueda}%`);
        }
        query.whereNotIn('diagnostico_id', knex
            .select('diagnostico_id')
            .from('esm_formula_externa_diagnosticos_tmp')
            .where('tipo_id_paciente', obj.tipo_id_paciente)
            .andWhere('paciente_id', obj.id_paciente)
        );

        // Orden y límite
        query.orderBy('diagnostico_nombre', 'ASC').limit(20);

        if (transaccion) query.transacting(transaccion);

        console.log("Query de obtenerDiagnosticosDeFormula ->", query.toString());

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async obtenerDiagnosticosFormulaTmp(obj, transaccion = null) {
        var columnas = ["fedt.diagnostico_id as id", knex.raw("fedt.diagnostico_id || ' - ' || d.diagnostico_nombre as nombre")];
        var query = knex.select(columnas)
            .from('esm_formula_externa_diagnosticos_tmp as fedt')
            .innerJoin('diagnosticos as d',
                function () {
                    this.on('fedt.diagnostico_id', 'd.diagnostico_id')
                })
            .where('fedt.tmp_formula_id', obj.tmp_formula_id);

        if (transaccion) query.transacting(transaccion);

        console.log("Query de obtenerDiagnosticosFormulaTmp ->", query.toString());

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async buscarProductos(obj, transaccion = null) {
        var columnas = [
            "exis.codigo_producto",
            knex.raw("CASE WHEN (exis.existencia - COALESCE(x.total,0)) > 0 THEN (exis.existencia - COALESCE(x.total,0)) ELSE '0' END as existencia"),
            "invp.sw_requiereautorizacion_despachospedidos",
            knex.raw("fc_descripcion_producto_molecula(exis.codigo_producto) as molecula"),
            knex.raw("fc_descripcion_producto(exis.codigo_producto) as descripcion"),
            //"invp.descripcion",
            "med.cod_principio_activo",
            knex.raw("CASE WHEN x.codigo_medicamento IS NOT NULL THEN 'style=\"width:100%;background:#00FF40;\" ' ELSE ''END as color"),
            knex.raw("COALESCE(inv.cantidad_max_formulacion,0)as cantidad_max_formulacion"),
            knex.raw("'' AS tratamiento")
        ];

        var subQueryColumnas = [
            knex.raw("SUM(a.cantidad) as total"),
            "a.codigo_medicamento"
        ];

        var subquery = knex.select(subQueryColumnas)
            .from("esm_pendientes_por_dispensar AS a")
            .join("inventarios_productos as b", function () {
                this.on("a.codigo_medicamento", "b.codigo_producto");
            })
            .join("esm_formula_externa as c", function () {
                this.on("a.formula_id", "c.formula_id")
            })
            .whereNotNull("b.tratamiento_id")
            .whereIn("c.sw_estado", ['0', '1'])
            .andWhere("a.sw_estado", "0")
            .andWhere("c.empresa_id", obj.empresa_id)
            .andWhere("c.centro_utilidad", obj.centro_utilidad)
            .andWhere("c.bodega", obj.bodega_id)
            .groupBy("a.codigo_medicamento").as("x");

        var columnasExistenciasBodegas = ["codigo_producto", "existencia", "empresa_id", "centro_utilidad", "bodega", "estado"];

        var query = knex.select(columnas)
            .from(function () {
                this.select(columnasExistenciasBodegas)
                    .from("existencias_bodegas")
                    .where(function () {
                        this.where("empresa_id", obj.empresa_id).andWhere("centro_utilidad", obj.centro_utilidad).andWhere("bodega", obj.bodega_id).andWhere("estado", "1");
                    }).as("exis");
            })
            .join("inventarios_productos as invp", function () {
                this.on("exis.codigo_producto", "invp.codigo_producto")
            })
            .leftJoin("inventarios as inv", function () {
                this.on("exis.codigo_producto", "inv.codigo_producto");
                this.andOn("exis.empresa_id", "inv.empresa_id")
            })
            .leftJoin("medicamentos as med", function () {
                this.on("invp.codigo_producto", "med.codigo_medicamento");
            })
            .leftJoin("inv_med_cod_principios_activos as ppa", function () {
                this.on("med.cod_principio_activo", "ppa.cod_principio_activo")
            })
            .leftJoin(subquery, function () {
                this.on("exis.codigo_producto", "x.codigo_medicamento")
            })
            .where(function () {
                this.where(1, 1)
                if (obj.principio_activo != '' && obj.principio_activo != 'undefined') {
                    this.andWhere('ppa.descripcion', 'ilike', '%' + obj.principio_activo + '%');
                }

                if (obj.descripcion != '' && obj.descripcion != 'undefined') {
                    this.andWhere('invp.descripcion', 'ilike', '%' + obj.descripcion + '%');
                }
                // if (obj.codigo_barras != '' && obj.codigo_barras != 'undefined') {
                //     this.andWhere('invp.codigo_barras', 'ilike', '%' + obj.codigo_barras + '%');
                // } PENDIENTE SI SE HACE O NO BUSQUEDA POR CODIGO DE BARRAS
            }).orderBy('existencia', 'desc');

        if (transaccion) query.transacting(transaccion);

        console.log("Query de buscarProductos ->", query.toString());

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async insertarMedicamentoTmp(obj, transaccion = null) {
        var query = knex('esm_formula_externa_medicamentos_tmp')
            .insert({
                tmp_formula_id: obj.tmp_formula_id,
                codigo_producto: obj.codigo_producto,
                cantidad: obj.cantidad,
                tiempo_tratamiento: obj.tiempo_tratamiento,
                unidad_tiempo_tratamiento: obj.unidad_tiempo_tratamiento,
                tipo_id_paciente: obj.tipo_id_paciente,
                paciente_id: obj.paciente_id,
                usuario_id: obj.usuario_id,
                tratamiento: obj.tratamiento
            }).returning('fe_medicamento_id');

        if (transaccion) query.transacting(transaccion);

        console.log("Query de insertarMedicamentoTmp ->", query.toString());

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async marcarMedicamento(obj, transaccion = null) {
        var query = knex('esm_formula_externa_medicamentos_tmp')
            .where('fe_medicamento_id', obj.fe_medicamento_id)
            .update({
                sw_marcado: obj.sw_marcado
            });

        if (transaccion) query.transacting(transaccion);

        console.log("Query de insertarMedicamentoTmp ->", query.toString());

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async medicamentoEstaInsertado(obj, transaccion = null) {
        var query = knex.select(['codigo_producto'])
            .from("esm_formula_externa_medicamentos_tmp")
            .where("tmp_formula_id", obj.tmp_formula_id).andWhere("codigo_producto", obj.codigo_producto);

        if (transaccion) query.transacting(transaccion);

        console.log("Query de medicamentoEstaInsertado ->", query.toString());

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async obtenerMedicamentosTmp(obj, transaccion = null) {

        var columnas = [
            'tmp.fe_medicamento_id',
            'tmp.codigo_producto',
            knex.raw("fc_descripcion_producto_alterno(tmp.codigo_producto) as molecula"),
            knex.raw('round(tmp.cantidad) as cantidad'),
            'tmp.tiempo_tratamiento',
            'tmp.unidad_tiempo_tratamiento',
            'tmp.sw_marcado',
            'tmp.sw_ocultar',
            'tmp.sw_autorizado',
            knex.raw('invp.subclase_id AS principio_activo'),
            knex.raw("round((select COALESCE(sum(cantidad_despachada), 0) from esm_dispensacion_medicamentos_tmp where formula_id_tmp = " + obj.tmp_formula_id + " and codigo_producto = tmp.codigo_producto)) as cantidad_despachada"),
            knex.raw("round(tmp.cantidad - (select COALESCE(sum(cantidad_despachada), 0) from esm_dispensacion_medicamentos_tmp where formula_id_tmp = " + obj.tmp_formula_id + " and codigo_producto = tmp.codigo_producto)) as cantidad_pendiente")
        ];
        //knex.raw("round(dd.cantidad) as numero_unidades"),
        var query = knex.select(columnas)
            .from('esm_formula_externa_medicamentos_tmp as tmp')
            .innerJoin('inventarios_productos as invp', function () {
                this.on('tmp.codigo_producto', 'invp.codigo_producto')
            })
            .where('tmp.tmp_formula_id', obj.tmp_formula_id);

        if (transaccion) query.transacting(transaccion);

        console.log("Query de obtenerMedicamentosTmp ->", query.toString());

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async consultarBarrios(obj, transaccion = null) {
        var filtrar = (obj.termino_busqueda != null && obj.termino_busqueda.length >= 3 ? true : false);

        var query = knex('barrios_y_veredas_cali')
            .select(
                '*',
                knex.raw(`
            COALESCE(barrio, '') || ' - ' ||
            COALESCE(comuna, ' ') || ' - ' ||
            COALESCE(ciudad, ' ') || ' - Riesgo: ' ||
            COALESCE(nivel_de_riesgo, ' ') AS descripcion
            `)
            );

        if (filtrar) {
            query.whereRaw(`barrio ILIKE ?`, [`%${obj.termino_busqueda}%`])
                .orWhere('comuna', obj.termino_busqueda);
        }

        query.orderBy('barrio', 'asc').limit(25);


        if (transaccion) query.transacting(transaccion);

        console.log("Query de consultaBarrios ->", query.toString());

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });

    }

    async listarMedicamentosBloqueados(obj, transaccion = null) {
        console.log("---------->", obj)
        const tmpId = obj.tmp_formula_id === '' ? null : obj.tmp_formula_id;
        const formId = obj.formula_id === '' ? null : obj.formula_id;
        var query = knex.select("pbd.*")
            .from('esm_dispensacion_medicamentos_tmp as edmt')
            .innerJoin("productos_bloqueados_domicilios AS pbd",
                function () {
                    this.on("edmt.codigo_producto", "pbd.codigo_producto");
                })
            .where(function () {
                if (tmpId) {
                    this.where('edmt.formula_id_tmp', tmpId);
                } else {
                    this.where('edmt.formula_id', formId);
                }
            })
            .union(function () {
                this.select("pbd.*")
                    .from('esm_formula_externa_medicamentos_tmp as efemt')
                    .innerJoin("productos_bloqueados_domicilios AS pbd",
                        function () {
                            this.on("efemt.codigo_producto", "pbd.codigo_producto");
                        }).where('efemt.tmp_formula_id', tmpId);
            })

        if (transaccion) query.transacting(transaccion);

        console.log("Query de listarMedicamentosBloqueados ->", query.toString());

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async formulaExternaDispensado(formula_id, obj, transaccion = null) {

        var sub_query = (formula_id != null) ? `efe.formula_id = '${formula_id}'
                                                and d.fecha_registro = (select
                                                    MAX(subQ.fecha_registro)
                                                from
                                                    (
                                                        select
                                                            (d.fecha_registro)
                                                        from
                                                            esm_formula_externa efe
                                                            inner join esm_formulacion_despachos_medicamentos_pendientes as tmp on tmp.formula_id = efe.formula_id
                                                            inner join bodegas_documentos as d on tmp.bodegas_doc_id = d.bodegas_doc_id
                                                            and tmp.numeracion = d.numeracion
                                                        where
                                                            efe.formula_id = '${formula_id}'
                                                        union
                                                        select
                                                            (d.fecha_registro)
                                                        from
                                                            esm_formula_externa efe
                                                            inner join esm_formulacion_despachos_medicamentos as tmp on tmp.formula_id = efe.formula_id
                                                            inner join bodegas_documentos as d on tmp.bodegas_doc_id = d.bodegas_doc_id
                                                            and tmp.numeracion = d.numeracion
                                                        where
                                                            efe.formula_id = '${formula_id}'
                                                    ) as subQ)`
            : `cast(d.fecha_registro as date) between (current_date - interval '1 day')
                                                and (current_date - interval '1 sec')
                                                and efe.sw_sincronizacion_dispensacion = '0'`;

        if ('moduloSincronizar' in obj && obj.moduloSincronizar == true) {

            sub_query = `cast(d.fecha_registro as date) between ('${obj.fecha_inicial}')
        and ('${obj.fecha_final}')`;

            sub_query += (obj.formula_papel != '') ? ` and efe.formula_papel = '${obj.formula_papel}'` : ``;
            sub_query += (obj.paciente_id != '') ? ` and efe.tipo_id_paciente = '${obj.tipo_id_paciente}' and efe.paciente_id = '${obj.paciente_id}'` : ``;
        }

        var sql = `select * from (
    select
        (case when efe.numero_formula_hc is not null then efe.numero_formula_hc else efe.formula_papel end ) as formula_id,
        efe.tipo_id_paciente,
        efe.paciente_id AS cedula,
        PAC.primer_nombre || ' ' || PAC.segundo_nombre || ' ' || PAC.primer_apellido || ' ' || PAC.segundo_apellido AS nombre_paciente,
        (SELECT
            COUNT(*) AS total_entregas
        FROM (
            SELECT formula_id FROM esm_formulacion_despachos_medicamentos where formula_id = efe.formula_id
            UNION ALL
            SELECT formula_id FROM esm_formulacion_despachos_medicamentos_pendientes where formula_id = efe.formula_id
        )as entregas) AS num_entrega,
        efe.bodega,
        BD.descripcion as nombre_farmancia,
        ip.producto_id AS id_producto,
        efem.codigo_producto as cod_producto_despachado,
        d.fecha_registro as fecha_Dispensado,
        efem.cantidad as cantidad_total,
        dd.cantidad as cantidad_despachada,
        sum(eppd.cantidad) as cantidad_pendiente,
        (efem.cantidad - sum(eppd.cantidad)) as cantidad_total_despachada,
        INV.costo as valor_unitario,
        (INV.costo * efem.cantidad) as costo,
        ip.codigo_cum,
        efe.sw_domicilio,
        efe.ct_sincronizado,
        IP.codigo_invima,
        IP.porc_iva,
        case when eppd.cantidad > 0 then true else false end as PENDIENTE,
        dd.lote,
        TO_CHAR(dd.fecha_vencimiento,
            'YYYY-MM-DD') AS fecha_vencimiento,
        case when (select count(*) from esm_pendientes_por_dispensar where formula_id = efe.formula_id and sw_estado ='0' limit 1) > 0 then false else true end as finalizada,
        cmr.valor_cuota_moderadora,
        efe.numero_autorizacion || null as mipres,
        d.bodegas_doc_id,
        d.numeracion,
        efe.formula_id as formula_id_duana,
        efp.pdf_autorizacion,
        efe.plan_id
    from
        esm_formula_externa efe
        inner join bodegas AS BD on BD.bodega = efe.bodega
        and BD.empresa_id = efe.empresa_id
        inner join esm_formulacion_despachos_medicamentos as tmp on tmp.formula_id = efe.formula_id
        inner join bodegas_documentos as d on tmp.bodegas_doc_id = d.bodegas_doc_id
        and tmp.numeracion = d.numeracion
        inner join bodegas_documentos_d as dd on d.bodegas_doc_id = dd.bodegas_doc_id
        and d.numeracion = dd.numeracion
        inner join inventarios_productos as ip on ip.codigo_producto = dd.codigo_producto
        inner join esm_formula_externa_medicamentos efem on efem.formula_id = efe.formula_id
        and efem.codigo_producto = dd.codigo_producto
        left join esm_pendientes_por_dispensar eppd  on eppd.formula_id = efe.formula_id
            and eppd.sw_estado ='0'
            and eppd.codigo_medicamento = dd.codigo_producto
        left join inventarios AS INV on efem.codigo_producto = INV.codigo_producto
        and efe.empresa_id = INV.empresa_id
        left join pacientes as PAC on efe.tipo_id_paciente = PAC.tipo_id_paciente
        and efe.paciente_id = PAC.paciente_id
        left join esm_firma_paciente efp on efp.bodegas_doc_id = d.bodegas_doc_id
        and efp.numeracion = d.numeracion
        left join cuota_moderadora_rango as cmr on efe.rango = cmr.rango_id
    where
        (${sub_query})
        and efe.plan_id not in (883,879,878,32)
        group by 1,2,3,4,5,6,7,8,9,10,11,12,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31
    union all
        select
        (case when efe.numero_formula_hc is not null then efe.numero_formula_hc else efe.formula_papel end ) as formula_id,
        efe.tipo_id_paciente,
        efe.paciente_id AS cedula,
        PAC.primer_nombre || ' ' || PAC.segundo_nombre || ' ' || PAC.primer_apellido || ' ' || PAC.segundo_apellido AS nombre_paciente,
        (SELECT
            COUNT(*) AS total_entregas
        FROM (
            SELECT formula_id FROM esm_formulacion_despachos_medicamentos where formula_id = efe.formula_id
            UNION ALL
            SELECT formula_id FROM esm_formulacion_despachos_medicamentos_pendientes where formula_id = efe.formula_id
        )as entregas) AS num_entrega,
        efe.bodega,
        BD.descripcion as nombre_farmancia,
        ip.producto_id AS id_producto,
        efem.codigo_producto as cod_producto_despachado,
        d.fecha_registro as fecha_Dispensado,
        efem.cantidad as cantidad_total,
        dd.cantidad as cantidad_despachada,
        sum(eppd.cantidad) as cantidad_pendiente,
        (efem.cantidad - sum(eppd.cantidad)) as cantidad_total_despachada,
        INV.costo as valor_unitario,
        (INV.costo * efem.cantidad) as costo,
        ip.codigo_cum,
        efe.sw_domicilio,
        efe.ct_sincronizado,
        IP.codigo_invima,
        IP.porc_iva,
        case when eppd.cantidad > 0 then true else false end as PENDIENTE,
        dd.lote,
        TO_CHAR(dd.fecha_vencimiento,
            'YYYY-MM-DD') AS fecha_vencimiento,
        case when (select count(*) from esm_pendientes_por_dispensar where formula_id = efe.formula_id and sw_estado ='0' limit 1) > 0 then false else true end as finalizada,
        cmr.valor_cuota_moderadora,
        efe.numero_autorizacion || null as mipres,
        d.bodegas_doc_id,
        d.numeracion,
        efe.formula_id as formula_id_duana,
        efp.pdf_autorizacion,
        efe.plan_id
    from
        esm_formula_externa efe
        inner join bodegas AS BD on BD.bodega = efe.bodega
        and BD.empresa_id = efe.empresa_id
        inner join esm_formulacion_despachos_medicamentos_pendientes as tmp on tmp.formula_id = efe.formula_id
        inner join bodegas_documentos as d on tmp.bodegas_doc_id = d.bodegas_doc_id
        and tmp.numeracion = d.numeracion
        inner join bodegas_documentos_d as dd on d.bodegas_doc_id = dd.bodegas_doc_id
        and d.numeracion = dd.numeracion
        inner join inventarios_productos as ip on ip.codigo_producto = dd.codigo_producto
        inner join esm_formula_externa_medicamentos efem on efem.formula_id = efe.formula_id
        and efem.codigo_producto = dd.codigo_producto
        left join esm_pendientes_por_dispensar eppd  on eppd.formula_id = efe.formula_id
            and eppd.sw_estado ='0'
            and eppd.codigo_medicamento = dd.codigo_producto
        left join inventarios AS INV on efem.codigo_producto = INV.codigo_producto
        and efe.empresa_id = INV.empresa_id
        left join pacientes as PAC on efe.tipo_id_paciente = PAC.tipo_id_paciente
        and efe.paciente_id = PAC.paciente_id
        left join cuota_moderadora_rango as cmr on efe.rango = cmr.rango_id
        left join esm_firma_paciente efp on efp.bodegas_doc_id = d.bodegas_doc_id
        and efp.numeracion = d.numeracion
    where
         (${sub_query})
        and efe.plan_id not in (883,879,878)
        group by 1,2,3,4,5,6,7,8,9,10,11,12,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32
        union all
        select
                (case when efe.numero_formula_hc is not null then efe.numero_formula_hc else efe.formula_papel end ) as formula_id,
                efe.tipo_id_paciente,
                efe.paciente_id AS cedula,
                PAC.primer_nombre || ' ' || PAC.segundo_nombre || ' ' || PAC.primer_apellido || ' ' || PAC.segundo_apellido AS nombre_paciente,
                (
                    SELECT
                        COUNT(*) AS total_entregas
                    FROM
                        (
                            SELECT
                                formula_id
                            FROM
                                esm_formulacion_despachos_medicamentos
                            where
                                formula_id = efe.formula_id
                            UNION
                            ALL
                            SELECT
                                formula_id
                            FROM
                                esm_formulacion_despachos_medicamentos_pendientes
                            where
                                formula_id = efe.formula_id
                        ) as entregas
                ) AS num_entrega,
                efe.bodega,
                BD.descripcion as nombre_farmancia,
                ip.producto_id AS id_producto,
                efem.codigo_producto as cod_producto_despachado,
                d.fecha_registro as fecha_Dispensado,
                efem.cantidad as cantidad_total,
                0 as cantidad_despachada,
                sum(eppd.cantidad) as cantidad_pendiente,
                (efem.cantidad - sum(eppd.cantidad)) as cantidad_total_despachada,
                INV.costo as valor_unitario,
                (INV.costo * efem.cantidad) as costo,
                ip.codigo_cum,
                efe.sw_domicilio,
                efe.ct_sincronizado,
                IP.codigo_invima,
                IP.porc_iva,
                case
                    when eppd.cantidad > 0 then true
                    else false
                end as PENDIENTE,
                dd.lote,
                TO_CHAR(dd.fecha_vencimiento, 'YYYY-MM-DD') AS fecha_vencimiento,
                case
                    when (
                        select
                            count(*)
                        from
                            esm_pendientes_por_dispensar
                        where
                            formula_id = efe.formula_id
                            and sw_estado = '0'
                        limit
                            1
                    ) > 0 then false
                    else true
                end as finalizada,
                cmr.valor_cuota_moderadora,
                efe.numero_autorizacion || null as mipres,
                d.bodegas_doc_id,
                d.numeracion,
                efe.formula_id as formula_id_duana,
                efp.pdf_autorizacion,
                efe.plan_id
        from
                esm_formula_externa efe
                inner join bodegas AS BD on BD.bodega = efe.bodega
                and BD.empresa_id = efe.empresa_id
                inner join esm_formulacion_despachos_medicamentos as tmp on tmp.formula_id = efe.formula_id
                inner join esm_formulacion_despachos_medicamentos_pendientes as tmp2 on tmp2.formula_id = efe.formula_id
                inner join bodegas_documentos as d on (tmp.bodegas_doc_id = d.bodegas_doc_id and tmp.numeracion = d.numeracion)
                or (tmp2.bodegas_doc_id = d.bodegas_doc_id and tmp2.numeracion = d.numeracion)
                inner join esm_pendientes_por_dispensar eppd on eppd.formula_id = efe.formula_id
                and eppd.sw_estado = '0'
                inner join inventarios_productos as ip on ip.codigo_producto = eppd.codigo_medicamento
                inner join esm_formula_externa_medicamentos efem on efem.formula_id = efe.formula_id
                and efem.codigo_producto = eppd.codigo_medicamento
                left join bodegas_documentos_d as dd on
                d.bodegas_doc_id = dd.bodegas_doc_id
                and d.numeracion = dd.numeracion
                and eppd.codigo_medicamento = dd.codigo_producto
                left join inventarios AS INV on efem.codigo_producto = INV.codigo_producto
                and efe.empresa_id = INV.empresa_id
                left join pacientes as PAC on efe.tipo_id_paciente = PAC.tipo_id_paciente
                and efe.paciente_id = PAC.paciente_id
                left join cuota_moderadora_rango as cmr on efe.rango = cmr.rango_id
                left join esm_firma_paciente efp on efp.bodegas_doc_id = d.bodegas_doc_id
                and efp.numeracion = d.numeracion
            where
            (${sub_query})
            and efe.plan_id not in (883,879,878)
         group by 1,2,3,4,5,6,7,8,9,10,11,12,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32) as query order by query.formula_id DESC;`;

        const query = knex.raw(sql);
        if (transaccion) query.transacting(transaccion);
        // console.log("\n\nQuery de FormulaExternaDispensado ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async obtenerUltimosPendientesEnt(formula_id, imprimir_actual, obj, transaccion = null) {
        var date = new Date();
        var fecha_hoy = date.getFullYear() + '-' + ("0" + (date.getMonth() + 1)).slice(-2) + '-' + ("0" + date.getDate()).slice(-2);
        //knex.raw("round(dd.cantidad) as numero_unidades"),
        var columnas = [
            "ip.producto_id AS codigo_producto",
            knex.raw("to_char(\"d\".\"fecha_registro\", 'yyyy-mm-dd') AS fecha_registro"),
            knex.raw("round(dd.cantidad) AS numero_unidades"),
            knex.raw("to_char(dd.fecha_vencimiento, 'YYYY-mm-dd') as fecha_vencimiento"),
            "dd.lote",
            knex.raw("fc_descripcion_producto_alterno(dd.codigo_producto) AS descripcion_prod"),
            "dd.sw_pactado",
            "dd.total_costo",
            "d.numeracion",
            "d.bodegas_doc_id"
        ];

        var query = knex.select(columnas)
            .from(function () {
                this.select()
                    .from("esm_formulacion_despachos_medicamentos_pendientes")
                    .where('formula_id', formula_id).orderBy("numeracion", "desc").limit(1).as('tmp');
            });

        if ('sincronizarFormula' in obj && obj.sincronizarFormula == true) {
            query = knex.select(columnas)
                .from(function () {
                    this.select(["formula_id",
                        "bodegas_doc_id",
                        "numeracion"])
                        .from("esm_formulacion_despachos_medicamentos_pendientes")
                        .where('formula_id', formula_id)
                        .andWhere('bodegas_doc_id', obj.bodegas_doc_id)
                        .andWhere('numeracion', obj.numeracion)
                        .union(function () {
                            this.select(["formula_id",
                                "bodegas_doc_id",
                                "numeracion"])
                                .from("esm_formulacion_despachos_medicamentos")
                                .where('formula_id', formula_id)
                                .andWhere('bodegas_doc_id', obj.bodegas_doc_id)
                                .andWhere('numeracion', obj.numeracion)
                        })
                        .as('tmp');
                });
        }


        query.innerJoin("bodegas_documentos AS d", function () {
            this.on("tmp.bodegas_doc_id", "d.bodegas_doc_id").andOn("tmp.numeracion", "d.numeracion");
        })
            .innerJoin("bodegas_documentos_d AS dd", function () {
                this.on("d.bodegas_doc_id", "dd.bodegas_doc_id").andOn("d.numeracion", "dd.numeracion");
            })
            .innerJoin("inventarios_productos AS ip", function () {
                this.on("ip.codigo_producto", "dd.codigo_producto");
            })
            .where(function () {
                if ('sincronizarFormula' in obj && obj.sincronizarFormula == true) {
                    this.where("d.bodegas_doc_id", obj.bodegas_doc_id)
                        .andWhere("d.numeracion", obj.numeracion);
                } else if (imprimir_actual) {
                    this.where(knex.raw("tmp.formula_id = " + formula_id)).andWhere(knex.raw("to_char(d.fecha_registro, 'YYYY-mm-dd') = '" + fecha_hoy + "'"));
                } else {
                    this.where(knex.raw("tmp.formula_id = " + formula_id));
                }
            });

        if (transaccion) query.transacting(transaccion);

        console.log("Query de obtenerUltimosPendientesEnt ->", query.toString());

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async firmaPaciente(obj, transaccion = null) {
        var columnas = [
            "efp.dataurl"
        ];

        var query = knex.select(columnas)
            .from('esm_firma_paciente as efp')
            .where('efp.formula_id	', obj.formula_id)
            .andWhere('efp.bodegas_doc_id', obj.bodegasDocId)
            .andWhere('efp.numeracion	', obj.numeracion)
            .orderBy('efp.fecha_registro', 'desc');


        // var query = knex.select(columnas)
        //     .from('esm_firma_paciente as efp')
        //     .where('efp.formula_id', obj.formula_id)
        //     .orderByRaw('(efp.bodegas_doc_id = ? AND efp.numeracion = ?) DESC', [obj.bodegasDocId, obj.numeracion])
        //     .orderBy('efp.fecha_registro', 'desc')
        //     .orderBy('efp.id', 'desc')
        //     .limit(1);

        console.log("query en firmaPaciente >>>>>>>>>>>>>>> ", query.toString());


        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async actualizar_logs_sincronizacion_formula_externa(json_envio, json_respuesta, transaccion = null) {
        var query = knex('logs_sincronizacion_formula_externa')
            .insert({
                json_envio: json_envio,
                json_respuesta: json_respuesta
            });

        if (transaccion) query.transacting(transaccion);

        //console.log("Query de actualizar_logs_sincronizacion_formula_externa ->", query.toString());

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async actualizarEstadoPendienteSms(formula_id, estado) {
        var query = knex('esm_formula_externa')
            .where({ formula_id: formula_id })
            .update({ id_estado_sms: estado })

        console.log("actualizarEstadoPendienteSms -------------------------  ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el estado actualizarEstadoPendienteSms');
    }

    async obtenerPlanes(transaccion = null) {
        const columnas = [
            'ep.plan_id',
            'ep.nombre_tbl',
            'ep.descripcion'
        ];

        const query = knex
            .select(columnas)
            .from('estructura_planes as ep')
            .orderBy('ep.descripcion');

        const result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async obtenerPaciente(obj, transaccion = null) {
        console.log('OBJ QUE LLEGA', obj)
        const columnas = [
            'ipf.afiliado_tipo_id',
            'ipf.afiliado_id',
            'ipf.primer_apellido',
            'ipf.segundo_apellido',
            'ipf.primer_nombre',
            'ipf.segundo_nombre',
            knex.raw("TO_CHAR(ipf.fecha_nacimiento,'DD/MM/YYYY') AS fecha_nacimiento"),
            'ipf.sexo_id',
            'ipf.tipo_pais_id',
            'ipf.tipo_dpto_id',
            'ipf.tipo_mpio_id',
            'ipf.zona_residencia',
            'ipf.direccion_residencia',
            'ipf.telefono_residencia',
            'ipf.telefono_movil',
            'ipf.tipo_estrato_id',
            'ipf.tipo_estado_civil_id',
            'ipf.tipo_afiliado_id',
            'ipf.rango',
            'p.bodega'
        ];

        const tabla = `interfaces_planes.${obj.tipo_plan}`;

        const query = knex
            .select(columnas)
            .from({ ipf: tabla })
            .leftJoin({ p: 'pacientes' }, function () {
                this.on('p.tipo_id_paciente', '=', 'ipf.afiliado_tipo_id')
                    .andOn('p.paciente_id', '=', 'ipf.afiliado_id');
            })
            .where('ipf.afiliado_tipo_id', obj.tipo_id_paciente)
            .andWhere('ipf.afiliado_id', obj.documento)
            .groupBy([
                'ipf.afiliado_tipo_id',
                'ipf.afiliado_id',
                'ipf.primer_apellido',
                'ipf.segundo_apellido',
                'ipf.primer_nombre',
                'ipf.segundo_nombre',
                'ipf.fecha_nacimiento',
                'ipf.sexo_id',
                'ipf.tipo_pais_id',
                'ipf.tipo_dpto_id',
                'ipf.tipo_mpio_id',
                'ipf.zona_residencia',
                'ipf.direccion_residencia',
                'ipf.telefono_residencia',
                'ipf.telefono_movil',
                'ipf.tipo_estrato_id',
                'ipf.tipo_estado_civil_id',
                'ipf.tipo_afiliado_id',
                'ipf.rango',
                'p.bodega'
            ]);
        if (transaccion) query.transacting(transaccion);
        console.log("Query de obtenerPaciente", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });

    }

    async obtenerPacienteEnLocal(obj, transaccion = null) {
        const query = knex('pacientes')
            .where('tipo_id_paciente', obj.tipo_id_paciente)
            .andWhere('paciente_id', obj.documento);
        if (transaccion) query.transacting(transaccion);
        console.log("Query de obtenerPacienteEnLocal", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async obtenerGeneros(transaccion = null) {
        const columnas = [
            'ts.sexo_id',
            'ts.descripcion'
        ];

        const query = knex
            .select(columnas)
            .from('tipo_sexo as ts')
            .whereNot('ts.sexo_id', '0');

        if (transaccion) query.transacting(transaccion);

        const result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async obtenerZonasResidencia(transaccion = null) {
        const columnas = [
            'zr.zona_residencia',
            'zr.descripcion'
        ];

        const query = knex
            .select(columnas)
            .from('zonas_residencia as zr')

        if (transaccion) query.transacting(transaccion);

        const result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async obtenerEstratos(transaccion = null) {
        const columnas = [
            'e.tipo_estrato_id',
            'e.descripcion'
        ];

        const query = knex
            .select(columnas)
            .from('tipos_estratos as e')
            .orderBy('e.descripcion');

        if (transaccion) query.transacting(transaccion);

        const result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async obtenerEstadosCiviles(transaccion = null) {
        const columnas = [
            'ec.tipo_estado_civil_id',
            'ec.descripcion'
        ];

        const query = knex
            .select(columnas)
            .from('tipo_estado_civil as ec')
            .orderBy('ec.descripcion');

        if (transaccion) query.transacting(transaccion);

        const result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async obtenerTiposAfiliado(transaccion = null) {
        const columnas = [
            'ta.tipo_afiliado_id',
            'ta.tipo_afiliado_nombre'
        ];

        const query = knex
            .select(columnas)
            .from('tipos_afiliado as ta')
            .orderBy('ta.tipo_afiliado_nombre');

        if (transaccion) query.transacting(transaccion);

        const result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async obtenerBodegas(obj, transaccion = null) {
        const columnas = [
            'b.centro_utilidad',
            'b.descripcion'
        ];

        const query = knex
            .select(columnas)
            .from('bodegas as b')
            .where('b.empresa_id', obj.empresaId)
            .andWhere('b.estado', '1')
            .orderBy('b.descripcion');

        if (transaccion) query.transacting(transaccion);

        const result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async obtenerDepartamentos(transaccion = null) {
        const columnas = [
            'a.*'
        ];

        const query = knex
            .select(columnas)
            .from('tipo_dptos as a')
            .where('a.tipo_pais_id', 'CO')
            .orderBy('a.departamento');

        if (transaccion) query.transacting(transaccion);

        const result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async listarMunicipiosPorDepartamento(obj, transaccion = null) {
        const columnas = [
            'a.*'
        ];

        const query = knex
            .select(columnas)
            .from('tipo_mpios as a')
            .where('a.tipo_pais_id', 'CO')
            .andWhere('a.tipo_dpto_id', obj.departamento);

        if (transaccion) query.transacting(transaccion);

        const result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async obtenerSubplanes(obj, transaccion = null) {
        const columnas = [
            'ifs.subplan'
        ];

        const query = knex
            .select(columnas)
            .from('interfaces_planes.subplanes_convenios as ifs')
            .join('public.estructura_planes as ep', 'ifs.convenio', 'ep.nombre_tbl')
            .where('ifs.convenio', obj.tipo_plan?.trim())
            .orderBy('ifs.subplan');

        if (transaccion) query.transacting(transaccion);

        const result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async actualizarPacienteEnPlan(obj, transaccion = null) {

        const tabla = `interfaces_planes.${obj.planAtencion}`;

        const query = knex(tabla)
            .update({
                primer_apellido: obj.primerApellido,
                segundo_apellido: obj.segundoApellido,
                primer_nombre: obj.primerNombre,
                segundo_nombre: obj.segundoNombre,
                fecha_nacimiento: obj.fechaNacimiento,
                sexo_id: obj.sexo,
                tipo_pais_id: 'CO',
                tipo_dpto_id: obj.departamentoId,
                tipo_mpio_id: obj.municipioId,
                zona_residencia: obj.zonaResidencia,
                direccion_residencia: obj.direccionResidencia,
                telefono_residencia: obj.telefonoResidencia,
                telefono_movil: obj.celular,
                tipo_estrato_id: obj.estrato,
                tipo_estado_civil_id: obj.estadoCivil?.trim() ? obj.estadoCivil : null,
                rango: obj.rangoId,
                tipo_afiliado_id: obj.tipoAfiliado
            })
            .where('afiliado_tipo_id', obj.tipoId)
            .andWhere('afiliado_id', obj.numeroDocumento);

        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el paciente en la tabla de planes.');
    }

    async actualizarPacienteLocal(obj, transaccion = null) {
        console.log("OBJ PARA TABLA DE APCIENTES", obj)
        const query = knex('pacientes')
            .update({
                primer_apellido: obj.primerApellido,
                segundo_apellido: obj.segundoApellido,
                primer_nombre: obj.primerNombre,
                segundo_nombre: obj.segundoNombre,
                fecha_nacimiento: obj.fechaNacimiento,
                fecha_nacimiento_es_calculada: 0,
                residencia_direccion: obj.direccionResidencia,
                residencia_telefono: obj.telefonoResidencia,
                zona_residencia: obj.zonaResidencia,
                sexo_id: obj.sexo,
                tipo_estado_civil_id: obj.estadoCivil?.trim() ? obj.estadoCivil : null,
                tipo_pais_id: 'CO',
                tipo_dpto_id: obj.departamentoId,
                tipo_mpio_id: obj.municipioId,
                tipo_comuna_id: null,
                tipo_estrato_id: obj.estrato,
                celular_telefono: obj.celular,
                empresa: 'FD',
                centro_utilidad: obj.bodega,
                bodega: obj.bodega
            })
            .where('tipo_id_paciente', obj.tipoId)
            .andWhere('paciente_id', obj.numeroDocumento);

        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el paciente.');
    }

    async insertarPacienteEnPlan(obj, transaccion = null) {
        console.log('INSERTADOS EN PACIENTE');
        const tabla = `interfaces_planes.${obj.planAtencion}`;

        const payload: any = {
            afiliado_tipo_id: obj.tipoId,
            afiliado_id: obj.numeroDocumento,
            primer_apellido: obj.primerApellido.toUpperCase(),
            segundo_apellido: (obj.segundoApellido || '').toUpperCase(),
            primer_nombre: obj.primerNombre.toUpperCase(),
            segundo_nombre: (obj.segundoNombre || '').toUpperCase(),
            fecha_nacimiento: obj.fechaNacimiento,
            sexo_id: obj.sexo,
            tipo_pais_id: 'CO',
            tipo_dpto_id: obj.departamentoId,
            tipo_mpio_id: obj.municipioId,
            zona_residencia: obj.zonaResidencia,
            direccion_residencia: obj.direccionResidencia,
            telefono_residencia: obj.telefonoResidencia,
            telefono_movil: obj.celular,
            tipo_estrato_id: obj.estrato,
            tipo_estado_civil_id: obj.estadoCivil || null,
            rango: obj.rangoId,
            tipo_afiliado_id: obj.tipoAfiliado
        };

        // Campo especial solo para este plan
        if (obj.planAtencion === 'hosp_ablanque') {
            payload.planes_convenio = obj.subplan;
        }

        const query = knex(tabla).insert(payload);

        if (transaccion) query.transacting(transaccion);
        console.log("Query de insertarPaciente", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el paciente en plan.');
    }

    async insertarPacienteLocal(obj, transaccion = null) {
        console.log(obj)
        const payload = {
            paciente_id: obj.numeroDocumento,
            tipo_id_paciente: obj.tipoId,
            primer_apellido: obj.primerApellido.toUpperCase(),
            segundo_apellido: (obj.segundoApellido || '').toUpperCase(),
            primer_nombre: obj.primerNombre.toUpperCase(),
            segundo_nombre: (obj.segundoNombre || '').toUpperCase(),
            fecha_nacimiento: obj.fechaNacimiento,
            fecha_nacimiento_es_calculada: 0,
            residencia_direccion: obj.direccionResidencia,
            residencia_telefono: obj.telefonoResidencia,
            zona_residencia: obj.zonaResidencia,
            ocupacion_id: obj.ocupacionId || null,
            fecha_registro: knex.raw('CURRENT_DATE'),
            sexo_id: obj.sexo,
            tipo_estado_civil_id: obj.estadoCivil || null,
            foto: 'N/A',
            tipo_pais_id: 'CO',
            tipo_dpto_id: obj.departamentoId,
            tipo_mpio_id: obj.municipioId,
            paciente_fallecido: 0,
            usuario_id: obj.usuarioId,
            nombre_madre: null,
            observaciones: null,
            tipo_comuna_id: null,
            tipo_barrio_id: null,
            tipo_estrato_id: obj.estrato,
            lugar_expedicion_documento: null,
            sw_ficha: 0,
            celular_telefono: obj.celular,
            email: obj.email || null,
            tipo_bloqueo_id: 1,
            empresa: 'FD',
            centro_utilidad: obj.bodega,
            bodega: obj.bodega
        };

        const query = knex('pacientes').insert(payload);

        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el paciente.');
    }

    async obtenerTiposProfesionales(transaccion = null) {
        const query = knex
            .select(['tp.tipo_profesional', 'tp.descripcion'])
            .from('tipos_profesionales as tp')
            .orderBy('tp.tipo_profesional');

        if (transaccion) query.transacting(transaccion);

        const result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async insertarProfesional(obj, transaccion = null) {

        const payload = {
            tipo_id_tercero: obj.tipoId,
            tercero_id: obj.numeroDocumento,
            nombre: obj.nombreCompleto,
            tipo_profesional: obj.tipoProfesional,
            estado: obj.estado,
            sexo_id: obj.sexo,
            fecha_registro: knex.raw('CURRENT_DATE'),
            usuario_id: obj.usuarioId
        }

        const query = knex('profesionales').insert(payload);
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el profesional.');
    }

    async insertarTercero(obj, transaccion = null) {
        const payload = {
            tipo_id_tercero: obj.tipoId,
            tercero_id: obj.numeroDocumento,
            nombre_tercero: obj.nombreCompleto,
            tipo_pais_id: 'CO',
            tipo_dpto_id: obj.departamentoId,
            tipo_mpio_id: obj.municipioId,
            email: obj.correo,
            celular: obj.celular,
            sw_persona_juridica: '0',
            usuario_id: obj.usuarioId,
            direccion: 'N/A'
        }

        const query = knex('terceros').insert(payload);
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el terceros.');

    }

    async existeProfesionalPorDocumento(obj, transaccion = null) {

        const columnas = [
            'p.tercero_id'
        ];

        const query = knex
            .select(columnas)
            .from('profesionales as p')
            .where('p.tipo_id_tercero', obj.tipoId)
            .andWhere('p.tercero_id', obj.numeroDocumento)
            .limit(1);

        if (transaccion) query.transacting(transaccion);

        const result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async existeTerceroPorDocumento(obj, transaccion = null) {

        const columnas = [
            't.tercero_id'
        ];

        const query = knex
            .select(columnas)
            .from('terceros as t')
            .where('t.tipo_id_tercero', obj.tipoId)
            .andWhere('t.tercero_id', obj.numeroDocumento)
            .limit(1);

        if (transaccion) query.transacting(transaccion);

        const result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async insertarProfesionalEmpresa(obj, transaccion = null) {

        const payload = {
            tipo_id_tercero: obj.tipoId,
            tercero_id: obj.numeroDocumento,
            empresa_id: obj.empresaId
        };

        const query = knex('profesionales_empresas').insert(payload);

        if (transaccion) query.transacting(transaccion);

        const result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al asociar el profesional a la empresa.');
    }

    async existeProfesionalEmpresa(obj, transaccion = null) {

        const columnas = [
            'pe.tercero_id'
        ];

        const query = knex
            .select(columnas)
            .from('profesionales_empresas as pe')
            .where('pe.tipo_id_tercero', obj.tipoId)
            .andWhere('pe.tercero_id', obj.numeroDocumento)
            .andWhere('pe.empresa_id', obj.empresaId);

        if (transaccion) query.transacting(transaccion);

        const result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async existeProfesionalEspecialidad(obj, transaccion = null) {

        const columnas = [
            'e.tercero_id'
        ];

        const query = knex
            .select(columnas)
            .from('profesionales_especialidades as e')
            .where('e.tipo_id_tercero', obj.tipoId)
            .andWhere('e.tercero_id', obj.numeroDocumento)
            .andWhere('e.especialidad', obj.especialidad);

        if (transaccion) query.transacting(transaccion);

        const result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async obtenerEspecialidadesProfesional(transaccion = null) {

        const columnas = [
            'e.descripcion',
            'e.especialidad'
        ];

        const query = knex
            .select(columnas)
            .from('especialidades as e')

        if (transaccion) query.transacting(transaccion);

        const result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async insertarEspecialidadProfesional(obj, transaccion = null) {
        const payload = {
            tipo_id_tercero: obj.tipoId,
            tercero_id: obj.numeroDocumento,
            especialidad: obj.especialidad
        };

        const query = knex('profesionales_especialidades').insert(payload);

        if (transaccion) query.transacting(transaccion);

        const result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al asociar el profesional a la empresa.');
    }

    async obtenerPdfAutorizacion(obj, transaccion = null) {
        console.log(obj)
        const columnas = [
            'fp.pdf_autorizacion'
        ];

        const query = knex
            .select(columnas)
            .from('esm_firma_paciente as fp')
            .where('fp.formula_id', obj.formula_id)
            .andWhere('fp.tipo_id_paciente', obj.tipo_id_paciente)
            .andWhere('fp.paciente_id', obj.paciente_id);

        if (transaccion) query.transacting(transaccion);

        const result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }

    async subirDocumentosRepositorio(obj, transaccion = null) {
        const payload = {
            documentos_repositorio_id: knex.raw('DEFAULT'),
            tipo_archivo: 17,
            nombre_archivo: obj.nombreArchivo,
            size_archivo_bytes: obj.sizeArchivoBytes,
            formato_archivo: obj.formatoArchivo,
            empresa_doc: obj.empresaId,
            centro_utilidad_doc: obj.centroUtilidadId,
            bodega_doc: obj.bodegaId,
            tipo_paciente_id: obj.tipoPacienteId,
            paciente_id: obj.pacienteId,
            num_formula: obj.numeroFormula,
            fecha_entrega: knex.raw('CURRENT_DATE'),
            observacion: obj.observacion,
            usuario_id: obj.usuarioId,
            tipo_informe: obj.tipoInforme,
            fecha_registro: knex.raw('CURRENT_DATE'),
        };

        const query = knex('esm_documentos_repositorio').insert(payload);

        if (transaccion) query.transacting(transaccion);

        const result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(
            result,
            'Error al insertar el documento en el repositorio.'
        );
    }



}
export default Query;
