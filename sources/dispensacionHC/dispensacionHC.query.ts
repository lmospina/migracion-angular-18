import Cnts from '../../lib/Constants';
import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';


class Query {

    Error: Error;
    Glb: Global;
    knex: any = knex;
    Cnts = Cnts;


    constructor() {
        this.Error = new Error();
        this.Glb = new Global();
    }

    async listarFarmaciasApoyo(obj) {
        var where = (obj.filtro != null && obj.filtro != undefined && obj.filtro != '') ? ` and descripcion ilike '%${obj.filtro}%'` : ` and true`;

        var sql = ` select
                        *
                    from
                        farmacias_apoyo fa
                    where
                        estado = '1'${where}`;

        const query = knex.raw(sql, { 1: obj.usuarioId });
        console.log("Query de listarFarmaciasApoyo >>> ", query.toString());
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
    CASE 
        WHEN tipo_id_tercero = 'CC' THEN 0 
        ELSE 1 
    END, 
    tipo_id_tercero  ASC;`;
        const query = knex.raw(sql, {});
        console.log("Query de listarTipoDocumento", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al listar los tipos de documentos', null, null);
    }

    async esUsuarioFarmaciaApoyo(obj: any) {
        let sql = ` select
                    *
                from
                    usuarios_farmacias_apoyo ufa
                where
                    usuario_id = :1
                    and estado = '1'`;

        const query = knex.raw(sql, { 1: obj.usuarioId });
        console.log("Query de esUsuarioFarmaciaApoyo", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async esFormulaFarmaciaApoyo(obj: any) {

        let sql = `select
        pfa.pendientes_farmacias_apoyo_id,
        pfa.evolucion_id,
        pfa.farmacia_apoyo,
        pfa.empresa_id,
        pfa.centro_utilidad,
        pfa.bodega,
        ufa.usuario_id,
        fa.descripcion
    from
        pendientes_farmacias_apoyo as pfa
        inner join farmacias_apoyo fa on fa.id = pfa.farmacia_apoyo
        left join usuarios_farmacias_apoyo as ufa on pfa.farmacia_apoyo = ufa.farmacia_apoyo_id
        and ufa.usuario_id = :1
        and ufa.estado = '1'
    where
        pfa.evolucion_id = :2
        and pfa.estado = '1'
        and pfa.tipo_formula = '0';`;

        const query = knex.raw(sql, { 1: obj.usuarioId, 2: obj.evolucion_id });
        console.log("Query de esFormulaFarmaciaApoyo", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);

    }


    async listarMedicamentosFormulados(obj: any) {
        var colSubQuery = ["hc.codigo_medicamento",
            // knex.raw("ceiling(ceiling(hc.fecha_finalizacion - hc.fecha_registro::date)/30)  as numero_entregas"),
            knex.raw("hc.numero_total_entregas as numero_entregas"),
            knex.raw("(hc.fecha_finalizacion - hc.fecha_registro)  as diferencia_final_inicio"),
            "hc.fecha_registro",
            "hc.fecha_finalizacion",
            "hc.dosis",
            "hc.unidad_dosificacion",
            "hc.frecuencia",
            "hc.tiempo_total",
            "hc.perioricidad_entrega",
            "hc.descripcion",
            "hc.tiempo_perioricidad_entrega",
            "hc.unidad_perioricidad_entrega",
            knex.raw("round(hc.cantidad) as cantidad"),
            knex.raw("round(a.cantidad) as  cantidad_entrega"),
            "hc.fecha_modificacion",
            "pric.descripcion as principio_activo",
            "pric.cod_principio_activo",
            knex.raw("fc_descripcion_producto_alterno(hc.codigo_medicamento) as descripcion_prod"),
            "hc.sw_autorizado",
            "hc.tipo_id_paciente",
            "hc.paciente_id",
            knex.raw("TO_CHAR(hc.fecha_formulacion,'YYYY-MM-DD') AS fecha_formulacion"),
            "refrendar",
            "hc.numero_formula",
            "invp.cod_forma_farmacologica",
            knex.raw("CASE WHEN (  \
            SELECT sum(tmp.cantidad_despachada) FROM hc_dispensacion_medicamentos_tmp tmp  \
            WHERE tmp.evolucion_id = hc.evolucion_id AND tmp.codigo_formulado = hc.codigo_medicamento   \
            GROUP BY tmp.codigo_formulado   \
            ) = a.cantidad THEN '1' ELSE '0' END  AS sw_seleccionar_tmp")
        ];

        var subQuery = knex.select(colSubQuery)
            .from("hc_formulacion_antecedentes AS hc")
            .leftJoin("medicamentos AS med",
                function () {
                    this.on("hc.codigo_medicamento", "med.codigo_medicamento");

                }).leftJoin("inv_med_cod_principios_activos AS pric",
                    function () {
                        this.on("med.cod_principio_activo", "pric.cod_principio_activo");

                    }).leftJoin("inventarios_productos AS invp",
                        function () {
                            this.on("hc.codigo_medicamento", "invp.codigo_producto");
                        }).join("hc_medicamentos_recetados_amb AS a", function () {
                            this.on("hc.codigo_medicamento ", "=", "a.codigo_producto")
                                .on("hc.evolucion_id", "=", "a.evolucion_id");
                        }).where("hc.evolucion_id", obj.evolucion_id)
            // .orderBy(knex.raw("ceiling(ceiling(hc.fecha_finalizacion - hc.fecha_registro::date)/30)"))
            .orderBy(knex.raw("hc.numero_total_entregas"))
            .as("A");

        var subQueryB = knex.select("numero_entrega_actual").from("dispensacion_estados").where("evolucion_id", obj.evolucion_id);

        // var sql = knex.from(subQuery).where("A.numero_entregas", ">=", subQueryB);
        var sql = knex.from(subQuery);

        /**
         * valida si es una entraga (no pendiente)
         * si es el caso, filtrara los medicamentos de entrega anteriores
         */
        console.log("('esPendiente' in obj) && obj.esPendiente == 0 >>> ", (('esPendiente' in obj) && obj.esPendiente == 0));

        if (('esPendiente' in obj) && obj.esPendiente == 0) {
            sql.where("A.numero_entregas", ">", subQueryB);
        }


        // const query = knex.raw(sql, {1: obj.usuarioId});
        console.log("Query de listarMedicamentosFormulados", sql.toString());
        let result = await this.Glb.builderSelectResponse(sql);
        return this.Glb.checkQueryAll(result, 'Error al listar los medicamentos formulados', null, null);

    }

    async consultarProductoTemporal(obj: any, estado: number) {
        var parametros = {};
        var descripcionProducto = "";
        var columnas = [];

        if (estado === 0) {
            parametros = {
                evolucion_id: obj.evolucion_id,
                codigo_producto: obj.codigoProducto,
                fecha_vencimiento: obj.fechaVencimiento,
                lote: obj.lote
            };
            var columnas = ["hc_dispen_tmp_id",
                "evolucion_id",
                "empresa_id",
                "centro_utilidad",
                "bodega",
                "codigo_producto",
                "cantidad_despachada",
                knex.raw("to_char(fecha_vencimiento,'YYYY-MM-DD') AS fecha_vencimiento"),
                "lote",
                "codigo_formulado",
                "usuario_id",
                "sw_entregado_off"
            ];

        } else {
            parametros = { evolucion_id: obj.evolucion_id };
            descripcionProducto = knex.raw("fc_descripcion_producto_alterno(codigo_producto) as descripcion_prod");
            var columnas = ["hc_dispen_tmp_id",
                "evolucion_id",
                "empresa_id",
                "centro_utilidad",
                "bodega",
                "codigo_producto",
                "cantidad_despachada",
                knex.raw("to_char(fecha_vencimiento,'YYYY-MM-DD') AS fecha_vencimiento"),

                "lote",
                "codigo_formulado",
                "usuario_id",
                "sw_entregado_off", descripcionProducto
            ];
        }

        var query = knex.select(columnas).where(parametros).from("hc_dispensacion_medicamentos_tmp");

        console.log("Query de consultarProductoTemporal", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async listarFormulas(obj: any, transaccion = null) {
        const selectPrincipal = [
            knex.raw(`(CASE WHEN (a.estado_afiliado_id != 'RE') THEN '1' ELSE '0' END) as sw_entrega_med`),
            knex.raw(`COALESCE(i.plan_id, 0) as plan_id`),
            "i.plan_descripcion",
            "c.numero_recetario",
            // "c.prefijo_empresa",
            knex.raw(`(CASE c.prefijo_empresa WHEN 'SAS' then 'CSSP' ELSE 'COS' END ) as prefijo_empresas`),
            "a.*",
            "c.sw_sincronizacion_dispensacion"
        ];

        var campos_plan_no_afiliados = (obj.plan_no_afiliado) ? ["b.plan_atencion",
            "b.tipo_afiliado_atencion",
            "b.estado_afiliado_id",] :
            [knex.raw(`(SELECT plan_atencion FROM eps_afiliados where afiliado_tipo_id=a.tipo_id_paciente AND afiliado_id=a.paciente_id ORDER BY fecha_ultima_actualizacion DESC, eps_afiliacion_id DESC LIMIT 1) as plan_atencion`),
            knex.raw(`(SELECT tipo_afiliado_atencion FROM eps_afiliados where afiliado_tipo_id=a.tipo_id_paciente AND afiliado_id=a.paciente_id ORDER BY fecha_ultima_actualizacion DESC, eps_afiliacion_id DESC LIMIT 1) as tipo_afiliado_atencion`),
            knex.raw(`(SELECT rango_afiliado_atencion FROM eps_afiliados where afiliado_tipo_id=a.tipo_id_paciente AND afiliado_id=a.paciente_id ORDER BY fecha_ultima_actualizacion DESC, eps_afiliacion_id DESC LIMIT 1) as rango_afiliado_atencion`),
            knex.raw(`(SELECT estado_afiliado_id FROM eps_afiliados where afiliado_tipo_id=a.tipo_id_paciente AND afiliado_id=a.paciente_id ORDER BY fecha_ultima_actualizacion DESC, eps_afiliacion_id DESC LIMIT 1) as estado_afiliado_id`),]



        const selectSubQuery = [
            ...campos_plan_no_afiliados,
            knex.raw("'0' AS tipo_formula"),
            "a.tipo_formula as transcripcion_medica",
            knex.raw("CASE WHEN (a.tipo_formula='0' or a.tipo_formula ='2') THEN 'FORMULACION' ELSE 'TRANSCRIPCION' END AS descripcion_tipo_formula"),
            knex.raw("TO_CHAR(a.fecha_registro,'YYYY-MM-DD') AS fecha_registro"),
            "a.tipo_id_paciente",
            "a.paciente_id",
            knex.raw("TO_CHAR(a.fecha_registro,'YYYY-MM-DD') AS registro"),
            knex.raw("CURRENT_DATE as hoy"),
            "a.sw_refrendar as refrendar",
            "a.evolucion_id",
            "a.evolucion_id as evo_id",
            knex.raw("coalesce(a.formula_id, 0) AS numero_formula"),
            knex.raw("edad(b.fecha_nacimiento) as edad"),
            "b.sexo_id",
            knex.raw("b.primer_apellido ||' '|| b.segundo_apellido AS apellidos"),
            knex.raw("b.primer_nombre   ||' '|| b.segundo_nombre AS nombres"),
            "b.residencia_telefono",
            "b.tipo_pais_id",
            "b.tipo_dpto_id",
            "a.formula_id",
            "b.tipo_mpio_id",
            "b.residencia_direccion",
            knex.raw("TO_CHAR(a.fecha_finalizacion,'YYYY-MM-DD') as fecha_finalizacion"),
            knex.raw("TO_CHAR(a.fecha_registro,'YYYY-MM-DD') as fecha_formulacion"),
            "e.nombre_medico as nombre",
            "a.numero_entrega_actual",
            "a.numero_total_entregas",
            knex.raw("TO_CHAR(a.fecha_entrega,'YYYY-MM-DD') as fecha_entrega"),
            "f.tipo_bloqueo_id",
            "f.descripcion AS bloqueo",
            "a.sw_finalizado",
            "a.numero_total_entregas",
            "a.numero_entrega_actual",
            knex.raw(`
            CASE WHEN (SELECT count(distinct(usuario_id)) as usuario_id FROM hc_dispensacion_medicamentos_tmp WHERE evolucion_id = a.evolucion_id) = 1
                THEN (
                    CASE WHEN(SELECT count(distinct(usuario_id)) as usuario_id FROM hc_dispensacion_medicamentos_tmp WHERE evolucion_id = a.evolucion_id and usuario_id = ${obj.usuarioId}) = 1
                        THEN '0'
                        ELSE '1' END
                )
            WHEN (SELECT count(distinct(usuario_id)) as usuario_id FROM hc_dispensacion_medicamentos_tmp WHERE evolucion_id = a.evolucion_id) = 0
                THEN '0'
            END AS formula_en_proceso`),
            knex.raw(`
                CASE WHEN (SELECT count(distinct(usuario_id)) as usuario_id FROM hc_dispensacion_medicamentos_tmp WHERE evolucion_id = a.evolucion_id) = 1
                    THEN (
                        CASE WHEN (SELECT count(distinct(usuario_id)) as usuario_id FROM hc_dispensacion_medicamentos_tmp WHERE evolucion_id = a.evolucion_id and usuario_id = ${obj.usuarioId}) = 1
                            THEN (
                                CASE WHEN (a.sw_finalizado = '0' OR a.sw_finalizado is NULL)
                                    THEN (
                                        CASE WHEN (a.sw_pendiente = '0' OR a.sw_pendiente is NULL OR a.sw_pendiente = '1')
                                            THEN (
                                                CASE WHEN (TO_CHAR(a.fecha_minima_entrega,'YYYY-MM-DD') <= TO_CHAR(now(),'YYYY-MM-DD') and TO_CHAR(now(),'YYYY-MM-DD') <= TO_CHAR(a.fecha_maxima_entrega,'YYYY-MM-DD'))
                                                    THEN '0'
                                                WHEN (TO_CHAR(now(),'YYYY-MM-DD') > TO_CHAR(a.fecha_maxima_entrega,'YYYY-MM-DD'))
                                                    THEN '1'
                                                    ELSE '2' END
                                            )
                                        WHEN (a.sw_pendiente = '2')
                                            THEN '4' END
                                    )

                                WHEN (a.sw_finalizado = '1')
                                    THEN (
                                        CASE WHEN (a.sw_pendiente = '0' OR a.sw_pendiente is NULL) THEN '3'
                                        WHEN (a.sw_pendiente = '1') THEN '3'
                                        WHEN (a.sw_pendiente = '2') THEN '4' END
                                    ) END
                            )
                            ELSE '5' END
                    )
                WHEN (SELECT count(distinct(usuario_id)) as usuario_id FROM hc_dispensacion_medicamentos_tmp WHERE evolucion_id = a.evolucion_id) = 0

                    THEN (
                        CASE WHEN (a.sw_finalizado = '0' OR a.sw_finalizado is NULL)
                            THEN (
                                CASE WHEN (a.sw_pendiente = '0' OR a.sw_pendiente is NULL OR a.sw_pendiente = '1')
                                    THEN(
                                        CASE WHEN (TO_CHAR(a.fecha_minima_entrega,'YYYY-MM-DD') <= TO_CHAR(now(),'YYYY-MM-DD') and TO_CHAR(now(),'YYYY-MM-DD') <= TO_CHAR(a.fecha_maxima_entrega,'YYYY-MM-DD'))
                                            THEN '0'

                                        WHEN (TO_CHAR(now(),'YYYY-MM-DD') > TO_CHAR(a.fecha_maxima_entrega,'YYYY-MM-DD'))
                                            THEN '1'
                                        ELSE '2' END
                                    )
                                WHEN a.sw_pendiente = '2' THEN '4' END
                            )
                        WHEN (a.sw_finalizado = '1')
                            THEN (
                                CASE WHEN (a.sw_pendiente = '0' OR a.sw_pendiente is NULL)
                                    THEN '3'
                                WHEN (a.sw_pendiente = '1')
                                    THEN '3'
                                WHEN (a.sw_pendiente = '2')
                                    THEN '4' END
                            ) END
                    )
                END AS estado_entrega`),

            knex.raw(`CASE WHEN (
                                        SELECT count(distinct(usuario_id)) as usuario_id
                                        FROM hc_dispensacion_medicamentos_tmp
                                        WHERE evolucion_id = a.evolucion_id) = 1 THEN (
                            CASE WHEN (
                                        SELECT count(distinct(usuario_id)) as usuario_id
                                        FROM hc_dispensacion_medicamentos_tmp
                                        WHERE evolucion_id = a.evolucion_id and usuario_id = '${obj.usuarioId}') = 1 THEN (
                    CASE WHEN a.sw_finalizado = '0' OR a.sw_finalizado is NULL
                        THEN (
                            CASE
                                WHEN a.sw_pendiente = '0' OR a.sw_pendiente is NULL  OR a.sw_pendiente = '1' THEN(
                                    CASE WHEN TO_CHAR(a.fecha_minima_entrega,'YYYY-MM-DD') <= TO_CHAR(now(),'YYYY-MM-DD')
                                    and TO_CHAR(now(),'YYYY-MM-DD') <= TO_CHAR(a.fecha_maxima_entrega,'YYYY-MM-DD') THEN 'Activa'
                                    WHEN TO_CHAR(now(),'YYYY-MM-DD') > TO_CHAR(a.fecha_maxima_entrega,'YYYY-MM-DD') THEN 'Refrendar'
                                    ELSE 'Falta ' || EXTRACT(DAY FROM  a.fecha_minima_entrega - timestamp 'now()')+1 || ' Dias' END
                                    )
                                WHEN a.sw_pendiente = '2' THEN 'Todo pendiente' END
                            )
                    WHEN a.sw_finalizado = '1'
                        THEN (
                            CASE
                                WHEN a.sw_pendiente = '0' OR a.sw_pendiente is NULL THEN 'Tto finalizo'
                                WHEN a.sw_pendiente = '1' THEN 'Tratamiento finalizado'
                                WHEN a.sw_pendiente = '2' THEN 'Todo pendiente' END
                            )
                    END ) ELSE (SELECT nombre FROM system_usuarios WHERE usuario_id = (
                                            SELECT distinct(usuario_id) as usuario_id
                                            FROM hc_dispensacion_medicamentos_tmp
                                            WHERE evolucion_id = a.evolucion_id )) END )
                    WHEN (
                            SELECT count(distinct(usuario_id)) as usuario_id
                            FROM hc_dispensacion_medicamentos_tmp
                            WHERE evolucion_id = a.evolucion_id) = 0 THEN (
                        CASE WHEN a.sw_finalizado = '0' OR a.sw_finalizado is NULL
                        THEN (
                            CASE
                                WHEN a.sw_pendiente = '0' OR a.sw_pendiente is NULL  OR a.sw_pendiente = '1' THEN(
                                    CASE WHEN TO_CHAR(a.fecha_minima_entrega,'YYYY-MM-DD') <= TO_CHAR(now(),'YYYY-MM-DD')
                                    and TO_CHAR(now(),'YYYY-MM-DD') <= TO_CHAR(a.fecha_maxima_entrega,'YYYY-MM-DD') THEN 'Activa'
                                    WHEN TO_CHAR(now(),'YYYY-MM-DD') > TO_CHAR(a.fecha_maxima_entrega,'YYYY-MM-DD') THEN 'Refrendar'
                                    ELSE 'Falta ' || EXTRACT(DAY FROM  a.fecha_minima_entrega - timestamp 'now()')+1 || ' Dias' END
                                    )
                                WHEN a.sw_pendiente = '2' THEN 'Todo pendiente' END
                            )
                    WHEN a.sw_finalizado = '1'
                        THEN (
                            CASE
                                WHEN a.sw_pendiente = '0' OR a.sw_pendiente is NULL THEN 'Tto finalizo'
                                WHEN a.sw_pendiente = '1' THEN 'Tto finalizo'
                                WHEN a.sw_pendiente = '2' THEN 'Todo pendiente' END
                            )
                    END ) END  AS descripcion_estado_entrega`),

            "a.sw_pendiente as sw_estado",
            knex.raw(`(select count(hppd.*) from dispensacion_estados de inner join hc_pendientes_por_dispensar hppd on hppd.evolucion_id = de.evolucion_id where de.evolucion_id =  a.evolucion_id) as cantidad_pendientes`),
            knex.raw(`(select distinct hppd.fecha_pendiente from dispensacion_estados de inner join hc_pendientes_por_dispensar hppd on hppd.evolucion_id = de.evolucion_id where de.evolucion_id =  a.evolucion_id order by fecha_pendiente desc limit 1) as fecha_pendiente`),

        ];

        selectSubQuery.push(knex.raw('case when j.id is not null THEN true ELSE false end as tieneDomicilio'));
        selectSubQuery.push('j.direccion_domicilio');
        selectSubQuery.push('j.telefono_domicilio');
        selectSubQuery.push('b.celular_telefono');
        selectSubQuery.push('j.observacion as observacion_domicilio');

        selectSubQuery.push('byvc.id as id_barrio');
        selectSubQuery.push('byvc.barrio as descripcion_barrio');
        selectSubQuery.push('byvc.comuna');
        selectSubQuery.push('byvc.nivel_de_riesgo');

        const subQuery = knex.distinct(selectSubQuery)
            .from("dispensacion_estados AS a")
            .innerJoin("pacientes AS b", function () {
                this.on("a.tipo_id_paciente", "b.tipo_id_paciente")
                    .on("a.paciente_id", "b.paciente_id");
            }).leftJoin("inv_tipos_bloqueos AS f", function () {
                this.on("b.tipo_bloqueo_id", "f.tipo_bloqueo_id")
                    .on(knex.raw("f.estado='1'"));
            }).leftJoin("medico_formula AS e", function () {
                this.on("a.medico_id", "e.tercero_id")
                    .on("a.evolucion_id", "e.evolucion_id");
            });

        if (obj.domicilio) {

            subQuery.innerJoin("domicilios_formula AS j", function () {
                this.on("a.formula_id", "j.formula_id").on(knex.raw("(j.estado != '1' and j.estado != '2' and j.estado != '4')"));
            });
        } else {
            subQuery.leftJoin("domicilios_formula AS j", function () {
                this.on("a.formula_id", "j.formula_id").on(knex.raw("(j.estado != '1' and j.estado != '2' and j.estado != '4')"));
            });
        }

        if (obj.citas) {

            subQuery.innerJoin("citas_formula AS j", function () {
                this.on("a.formula_id", "j.formula_id");
            });
        }

        subQuery.leftJoin('barrios_y_veredas_cali as byvc', function () {
            this.on('byvc.id', 'j.id_barrio_domicilio');
        })

        if ((obj.tipoBusqueda === '0' || obj.tipoBusqueda === '1' || obj.tipoBusqueda === '2' || obj.tipoBusqueda === '3') && obj.filtroBusqueda !== "") {
            subQuery.andWhere(knex.raw("a.formula_id = " + obj.filtroBusqueda))
                .andWhere(knex.raw("a.tipo_formula = '" + obj.tipoBusqueda + "'"));
        }

        subQuery.as("a");

        const query = knex.select(selectPrincipal)
            .from(subQuery)
            .innerJoin("planes_rangos AS h", function () {
                this.on("a.plan_atencion", "h.plan_id")
                    .on("a.tipo_afiliado_atencion", "h.tipo_afiliado_id")
                if (!obj.plan_no_afiliado) {
                    this.on("a.rango_afiliado_atencion", "h.rango");
                }
            })
            .innerJoin("planes AS i", "h.plan_id", "i.plan_id")
            .innerJoin("hc_evoluciones AS c", "c.evolucion_id", "a.evolucion_id");

        query.where(knex.raw("c.estado_formula = '1'"))

        if (obj.fechaInicial !== "" && obj.fechaFinal !== "" && obj.filtroBusqueda === "" || obj.filtroBusqueda === "") {
            query.andWhere(knex.raw("a.fecha_registro between '" + obj.fechaInicial + "' and '" + obj.fechaFinal + "'"));
        }

        else if ((obj.tipoBusqueda === '0' || obj.tipoBusqueda === '1' || obj.tipoBusqueda === '2' || obj.tipoBusqueda === '3') && obj.filtroBusqueda !== "") {
            query.andWhere(knex.raw("a.numero_formula = " + obj.filtroBusqueda))
                .andWhere(knex.raw("a.transcripcion_medica = '" + obj.tipoBusqueda + "'"));
        }

        else if (obj.tipoBusqueda === 'EV' && obj.filtroBusqueda !== "") {
            query.andWhere("a.evolucion_id", obj.filtroBusqueda);

        }

        if (obj.tipoBusqueda !== 'EV' && !(obj.tipoBusqueda === '0' || obj.tipoBusqueda === '1' || obj.tipoBusqueda === '2' || obj.tipoBusqueda === '3')) {
            query.andWhere(knex.raw("a.fecha_registro between '" + obj.fechaInicial + "' and '" + obj.fechaFinal + "'"))
                .andWhere("a.tipo_id_paciente ", obj.tipoBusqueda)
                .andWhere(knex.raw("a.paciente_id::varchar = '" + obj.filtroBusqueda + "'"));
        }

        var bodega_farmacia_Duana = obj.esUsuarioFarmaciaApoyo ? "pfa.bodega" : "true";

        /**
         * consulta que obtiene TODOS los pendientes - solamente debe funcionar para usuarios de FD Y FA
         */
        var yQuery = knex.select([knex.raw(`x.*`), knex.raw(`${bodega_farmacia_Duana} as bodega_farmacia_Duana`), knex.raw(`pfa.farmacia_apoyo`), knex.raw(`count (hppd.cantidad) as cantidad_pendientes`)])
            .from(knex.raw(`(${query.toString()}) as x`))
            .groupBy(knex.raw(`1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57/*, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136,137,138,139,140*/`))

        /**
         * consulta que obtiene TODAS las formulas asignados a una FA
         * Si el usuario es de farmacia de apoyo, solamente deberia traer las farmulas asignadas a esa FA
         * en caso de que no sea, debe traer las formulas y si estas estan asignadas a una farmacia de apoyo
         */
        if (obj.esUsuarioFarmaciaApoyo) {
            yQuery.innerJoin("pendientes_farmacias_apoyo AS pfa", function () {
                this.on("pfa.evolucion_id", "x.evo_id")
                    .on(knex.raw(`(pfa."estado" = '1')`))
                    .on("pfa.farmacia_apoyo", obj.farmacia_apoyo)
                    .on(knex.raw(`(pfa."tipo_formula" = '0')`))
            }).leftJoin("hc_pendientes_por_dispensar AS hppd", function () {
                this.on("hppd.evolucion_id", "x.evo_id")
                    .on(knex.raw(`(hppd."sw_estado" = '0' or hppd."sw_estado" = '3')`));
            })
        } else {
            yQuery.innerJoin("hc_pendientes_por_dispensar AS hppd", function () {
                this.on("hppd.evolucion_id", "x.evo_id")
            })

                .leftJoin("pendientes_farmacias_apoyo AS pfa", function () {
                    this.on("pfa.evolucion_id", "x.evo_id")
                        .on(knex.raw(`(pfa."estado" = '1')`))
                        .on(knex.raw(`(pfa."tipo_formula" = '0')`))
                })
                .where(knex.raw(`hppd.cantidad > 0`))

        }

        var xQuery = obj.esListarSoloPendiente ? yQuery : query;
        if (obj.esListarSoloPendiente == true) {
            xQuery.orderBy("x.fecha_entrega", "desc");
        } else {
            xQuery.orderBy("a.fecha_entrega", "desc");
        }

        if (obj.plan_no_afiliado) {
            xQuery.groupBy(knex.raw(`1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57`))
        }

        if (transaccion) query.transacting(transaccion);
        console.log("Query de listarFormulas", query.toString());

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al listar los temporales', null, null, transaccion);

    }



    async eliminarTemporalFormula(obj, transaccion = null) {
        var query = knex('hc_dispensacion_medicamentos_tmp').returning("codigo_formulado")
            .where(function () {
                this.where('evolucion_id', obj.evolucion_id)
                    .andWhere('codigo_producto', obj.codigo_producto)
                if (obj.hc_dispen_tmp_id > 0) {
                    this.where("hc_dispen_tmp_id", obj.hc_dispen_tmp_id);
                }
            }).del();

        if (transaccion) query.transacting(transaccion);
        console.log("Query de eliminarTemporalFormula", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al elminar los temporales', null, null, transaccion);
    }

    async autorizarDispensacionMedicamento(obj, transaccion = null) {
        console.log("veamos mi obj en autorizarDispensacionMedicamento >>> ", obj);

        var sql = `update
                        "hc_formulacion_antecedentes"
                    set
                        "fecha_registro_autorizacion" = 'now()',
                        "observacion_autorizacion" = :3,
                        "sw_autorizado" = :4,
                        "usuario_autoriza_id" = :5
                    where
                        "evolucion_id" = :1
                        and "codigo_medicamento" = :2 returning "evolucion_id"`;

        const query = knex.raw(sql, { 1: obj.evolucion_id, 2: obj.producto, 3: obj.observacion, 4: obj.autorizado, 5: obj.usuario });
        console.log("Query de autorizarDispensacionMedicamento", query.toString());
        if (transaccion)
            query.transacting(transaccion);

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al elminar los temporales', null, null, transaccion);
    }

    async cantidadProductoTemporal(obj, transaccion = null) {
        console.log("veamos mi obj en cantidadProductoTemporal >>> ", obj);

        var where = `true`;
        var parametro = null;

        if (obj.principioActivo !== null) {
            where = `med.cod_principio_activo = :3 `
            parametro = obj.principioActivo
        } else {
            where = `invp.codigo_producto = :3 `
            parametro = obj.codigo_producto
        }

        var sql = `select
                        COALESCE(sum(tmp.cantidad_despachada), 0) as total,
                        "tmp"."codigo_formulado"
                    from
                        "hc_dispensacion_medicamentos_tmp" as "tmp"
                        left join "medicamentos" as "med" on "tmp"."codigo_formulado" = "med"."codigo_medicamento"
                        left join "inventarios_productos" as "invp" on "tmp"."codigo_formulado" = "invp"."codigo_producto"
                    where
                        "tmp"."codigo_formulado" = :2
                        and "tmp"."evolucion_id" = :1
                        and ${where}
                    group by
                        "codigo_formulado";`;

        const query = knex.raw(sql, { 1: obj.evolucion_id, 2: obj.codigo_producto, 3: parametro });
        console.log("Query de cantidadProductoTemporal", query.toString());

        let result = await this.Glb.builderSelectResponse(query);
        // let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async existenciasBodegas(obj, transaccion = null) {
        console.log("veamos mi obj en existenciasBodegas >>> ", obj);

        var where = `true`;
        var parametro = null;

        if (obj.principioActivo !== null && obj.principioActivo !== '') {
            where = `med.cod_principio_activo `
            parametro = obj.principioActivo
        } else {
            where = `fv.codigo_producto`
            parametro = obj.codigo_producto
        }


        var columna = ["invp.contenido_unidad_venta as concentracion",
            "invsinv.descripcion as molecula",
            "invmcf.descripcion as forma_farmacologica",
            "invci.descripcion as laboratorio",
            "invp.descripcion as producto", //knex.raw("fc_descripcion_producto(fv.codigo_producto) as producto"),
            "med.cod_principio_activo",
            "fv.empresa_id",
            "fv.centro_utilidad",
            "fv.codigo_producto",
            "fv.bodega",
            "fv.estado",
            knex.raw("false as loteSeleccionado"),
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
            knex.raw("extract(days from (fv.fecha_vencimiento - timestamp 'now()')) as cantidad_dias"),
        ];

        if (obj.esUsuarioFarmaciaApoyo == true) {
            columna.splice(12)
        }

        var sql = knex.column(columna)
            .select()
            .from('existencias_bodegas_lote_fv as fv')
            .join('existencias_bodegas as ext', function () {
                this.on("fv.empresa_id", "=", "ext.empresa_id")
                    .on("fv.centro_utilidad", "=", "ext.centro_utilidad")
                    .on("fv.bodega", "=", "ext.bodega")
                    .on("fv.codigo_producto", "=", "ext.codigo_producto")
            })
            .join('inventarios as inv', function () {
                this.on("ext.empresa_id", "=", "inv.empresa_id")
                    .on("ext.codigo_producto", "=", "inv.codigo_producto")
            })
            .join('inventarios_productos as invp', function () {
                this.on("invp.codigo_producto", "=", "inv.codigo_producto")
            })
            .leftJoin('medicamentos as med', function () {
                this.on("fv.codigo_producto", "med.codigo_medicamento")
            })
            .innerJoin('inv_subclases_inventarios as invsinv', function () {
                this.on("invsinv.grupo_id", "invp.grupo_id")
                    .on("invsinv.clase_id", "invp.clase_id")
                    .on("invsinv.subclase_id", "invp.subclase_id")
            })
            .innerJoin('inv_med_cod_forma_farmacologica as invmcf', function () {
                this.on("invmcf.cod_forma_farmacologica", "invp.cod_forma_farmacologica")
            })
            .innerJoin('inv_clases_inventarios as invci', function () {
                this.on("invci.grupo_id", "invp.grupo_id")
                    .on("invci.clase_id", "invp.clase_id")
            })
            .where("fv.empresa_id", obj.empresaId)
            .andWhere("fv.centro_utilidad", obj.centroUtilidadId)
            .andWhere("fv.bodega", obj.bodegaId)
            .andWhere(where, parametro)

        if (obj.esUsuarioFarmaciaApoyo) {
            sql.groupBy(knex.raw(`1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12`))

        } else {
            sql.andWhere("fv.existencia_actual", ">", 0)
                .orderBy("fv.fecha_vencimiento", "ASC");
        }

        console.log("\n\n\n\nQuery de existenciasBodegas >>>>", sql.toString());

        let result = await this.Glb.builderSelectResponse(sql);
        // let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async consultarUltimoRegistroDispensacion(obj) {

        console.log("hc_formulacion_despachos_medicamentos_pendientes DispensacionHcModel.prototype.consultarUltimoRegistroDispensacion ************************");

        var limite = (obj.movimientoFormulaPaciente === 1) ? "1" : "1000";

        var colSubQuery = ["a.resultado",
            knex.raw("to_char(a.fecha_registro,'YYYY-MM-DD')as fecha_registro"),
            knex.raw("round(a.unidades) as unidades"),
            "a.nombre",
            knex.raw("(SELECT bode.descripcion FROM bodegas as bode WHERE bode.empresa_id = a.empresa_id AND bode.centro_utilidad=a.centro_utilidad AND bode.bodega = A.bodega) AS razon_social"),
            "a.bodega",
            "a.centro_utilidad",
            "a.formulacion", "a.modulo",
            knex.raw("CASE WHEN A.modulo = '0' THEN (SELECT distinct(numero_formula) FROM hc_formulacion_antecedentes WHERE evolucion_id = A.formula AND numero_formula IS NOT NULL ) :: varchar  \
                        ELSE (SELECT distinct(formula_papel) FROM esm_formula_externa WHERE formula_id = a.formula ) END  AS no_formula  "),
            "a.codigo_producto",
            knex.raw("fc_descripcion_producto(a.codigo_producto) as descripcion"),
            "a.usuario_id",
            "a.usuario"
        ];

        var colSubQueryA = ["d.fecha_registro",
            knex.raw("'1' as resultado"),
            knex.raw("SUM(dd.cantidad) as unidades"),
            "sys.nombre",
            "empre.razon_social",
            "nume.bodega",
            "nume.centro_utilidad",
            "nume.empresa_id",
            knex.raw("'F.historia clinica' as formulacion"),
            knex.raw("'0' as modulo"),
            "dc.evolucion_id as formula",
            "dd.codigo_producto",
            "sys.usuario_id",
            "sys.usuario"
        ];


        var colSubQueryB = ["d.fecha_registro",
            knex.raw("'0' as resultado"),
            knex.raw("SUM(dd.cantidad) as unidades"),
            "sys.nombre",
            "empre.razon_social",
            "nume.bodega",
            "nume.centro_utilidad",
            "nume.empresa_id",
            knex.raw("'F.historia clinica' as formulacion"),
            knex.raw("'0' as modulo"),
            "dc.evolucion_id as formula",
            "dd.codigo_producto",
            "sys.usuario_id",
            "sys.usuario"
        ];

        var colSubQueryC = ["a.fecha_registro",
            knex.raw("'1' as resultado"),
            knex.raw("SUM(b.cantidad) as unidades"),
            "g.nombre",
            knex.raw("f.descripcion||'-'||i.razon_social as razon_social"),
            "e.bodega",
            "e.centro_utilidad",
            "e.empresa_id",
            knex.raw("'F.externa' as formulacion"),
            knex.raw("'1' as modulo"),
            "c.formula_id as formula",
            "b.codigo_producto",
            "g.usuario_id",
            "g.usuario"
        ];

        var colSubQueryD = ["a.fecha_registro",
            knex.raw("'0' as resultado"),
            knex.raw("SUM(b.cantidad) as unidades"),
            "g.nombre",
            knex.raw("f.descripcion||'-'||i.razon_social as razon_social"),
            "e.bodega",
            "e.centro_utilidad",
            "e.empresa_id",
            knex.raw("'F.externa' as formulacion"),
            knex.raw("'1' as modulo"),
            "c.formula_id as formula",
            "b.codigo_producto",
            "g.usuario_id",
            "g.usuario"
        ];

        var queryDispensacionEstados = knex.column(
            [knex.raw("distinct(evolucion_id) as evolucion_id"),
                "tipo_id_paciente",
                "paciente_id"
            ])
            .select()
            .from("hc_formulacion_antecedentes")
            .where("tipo_id_paciente", obj.tipoPacienteId)
            .andWhere("paciente_id", obj.pacienteId).as("hc");

        var subQuery = knex.select(colSubQueryB)
            .from("hc_formulacion_despachos_medicamentos_pendientes as dc")
            .join(queryDispensacionEstados,
                function () {
                    this.on("dc.evolucion_id", "=", "hc.evolucion_id")
                })
            .innerJoin("bodegas_documentos AS d", function () {
                this.on("dc.bodegas_doc_id", "d.bodegas_doc_id")
                    .on("dc.numeracion", "d.numeracion")
            })
            .innerJoin("bodegas_documentos_d AS dd", function () {
                this.on("d.bodegas_doc_id", "dd.bodegas_doc_id")
                    .on("d.numeracion", "dd.numeracion")
            })
            .innerJoin("inventarios_productos AS inve", function () {
                this.on("dd.codigo_producto", "inve.codigo_producto")
            })
            .leftJoin("medicamentos AS mm", function () {
                this.on("inve.codigo_producto", "mm.codigo_medicamento")
            })
            .innerJoin("system_usuarios AS sys", function () {
                this.on("d.usuario_id", "sys.usuario_id")
            })
            .innerJoin("bodegas_doc_numeraciones AS nume", function () {
                this.on("d.bodegas_doc_id", "nume.bodegas_doc_id")
            })
            .innerJoin("empresas AS empre", function () {
                this.on("nume.empresa_id", "empre.empresa_id")
            })
            .leftJoin("medicamentos_entrega_anulados AS mea", function () {
                this.on("d.bodegas_doc_id", "mea.bodegas_doc_id")
                    .on("d.numeracion", "mea.numeracion")
                    .on("mea.codigo_producto", "dd.codigo_producto")
                    .on("mea.lote", "dd.lote")
            })
            .where(function () {
                this.where("hc.tipo_id_paciente", obj.tipoPacienteId)
                    .andWhere("hc.paciente_id", obj.pacienteId)
                    .andWhere(knex.raw("mea.numeracion is null"));

                if (obj.movimientoFormulaPaciente === 1) {

                    if (obj.principioActivo) {
                        this.andWhere(knex.raw("mm.cod_principio_activo='" + obj.principioActivo + "' "))
                    } else {
                        this.andWhere(knex.raw("inve.codigo_producto='" + obj.codigo_producto + "' "));
                    }

                }
            })
            .groupBy("d.fecha_registro",
                "resultado",
                "sys.nombre", "razon_social",
                "nume.bodega", "nume.centro_utilidad", "nume.empresa_id", "formulacion", "modulo",
                "dc.evolucion_id", "dd.codigo_producto", "sys.usuario_id", "sys.usuario").as("A");

        var query = knex.column('*')
            .from(subQuery)
            .union(function () {
                this.select(colSubQueryA)
                    .from("hc_formulacion_despachos_medicamentos as dc")
                    .join(queryDispensacionEstados,
                        function () {
                            this.on("dc.evolucion_id", "=", "hc.evolucion_id");
                        })
                    .innerJoin("bodegas_documentos AS d", function () {
                        this.on("dc.bodegas_doc_id", "d.bodegas_doc_id")
                            .on("dc.numeracion", "d.numeracion");
                    })
                    .innerJoin("bodegas_documentos_d AS dd", function () {
                        this.on("d.bodegas_doc_id", "dd.bodegas_doc_id")
                            .on("d.numeracion", "dd.numeracion");
                    })
                    .innerJoin("inventarios_productos AS inve", function () {
                        this.on("dd.codigo_producto", "inve.codigo_producto");
                    })
                    .leftJoin("medicamentos AS mm", function () {
                        this.on("inve.codigo_producto", "mm.codigo_medicamento");
                    })
                    .innerJoin("system_usuarios AS sys", function () {
                        this.on("d.usuario_id", "sys.usuario_id");
                    })
                    .innerJoin("bodegas_doc_numeraciones AS nume", function () {
                        this.on("d.bodegas_doc_id", "nume.bodegas_doc_id");
                    })
                    .innerJoin("empresas AS empre", function () {
                        this.on("nume.empresa_id", "empre.empresa_id");
                    })
                    .leftJoin("medicamentos_entrega_anulados AS mea", function () {
                        this.on("d.bodegas_doc_id", "mea.bodegas_doc_id")
                            .on("d.numeracion", "mea.numeracion")
                            .on("mea.codigo_producto", "dd.codigo_producto")
                            .on("mea.lote", "dd.lote")
                    })
                    .where(function () {
                        this.where("hc.tipo_id_paciente", obj.tipoPacienteId)
                            .andWhere("hc.paciente_id", obj.pacienteId)
                            .andWhere("dc.sw_estado", '1')
                            .andWhere(knex.raw("mea.numeracion is null"));

                        if (obj.movimientoFormulaPaciente === 1) {

                            if (obj.principioActivo) {

                                this.andWhere(knex.raw("mm.cod_principio_activo='" + obj.principioActivo + "' "));

                            } else {

                                this.andWhere(knex.raw("inve.codigo_producto='" + obj.codigo_producto + "' "));

                            }

                        }
                    }).groupBy("d.fecha_registro",
                        "resultado",
                        "sys.nombre", "razon_social",
                        "nume.bodega", "nume.centro_utilidad", "nume.empresa_id", "formulacion", "modulo",
                        "dc.evolucion_id", "dd.codigo_producto", "sys.usuario_id", "sys.usuario");

            })
            //union 3
            .union(function () {
                this.select(colSubQueryC)
                    .from("esm_formula_externa AS d")
                    .join("esm_formulacion_despachos_medicamentos AS c", function () {
                        this.on("c.formula_id", "=", "d.formula_id");
                    })
                    .join("bodegas_documentos AS a", function () {
                        this.on("c.bodegas_doc_id", "=", "a.bodegas_doc_id")
                            .on("c.numeracion", "=", "a.numeracion");
                    })
                    .join("bodegas_documentos_d AS b", function () {
                        this.on("a.bodegas_doc_id", "=", "b.bodegas_doc_id")
                            .on("a.numeracion", "=", "b.numeracion");
                    })
                    .join("inventarios_productos AS h", function () {
                        this.on("b.codigo_producto", "=", "h.codigo_producto");
                    })
                    .join("bodegas_doc_numeraciones AS e", function () {
                        this.on("a.bodegas_doc_id", "=", "e.bodegas_doc_id");
                    })
                    .join("system_usuarios AS g", function () {
                        this.on("a.usuario_id", "=", "g.usuario_id");

                    })
                    .join("centros_utilidad AS f", function () {
                        this.on("d.empresa_id", "=", "f.empresa_id")
                            .on("d.centro_utilidad", "=", "f.centro_utilidad");
                    })
                    .join("empresas AS i", function () {
                        this.on("f.empresa_id", "=", "i.empresa_id");
                    })
                    .leftJoin("medicamentos_entrega_anulados AS mea", function () {
                        this.on("a.bodegas_doc_id", "mea.bodegas_doc_id")
                            .on("a.numeracion", "mea.numeracion")
                            .on("mea.codigo_producto", "b.codigo_producto")
                            .on("mea.lote", "b.lote")
                    })


                    .where(function () {
                        this.where(knex.raw("TRUE and d.tipo_id_paciente = '" + obj.tipoPacienteId + "'"))
                            .andWhere("d.paciente_id", obj.pacienteId)
                            .andWhere("c.sw_estado", 'not in', ['0', '2'])
                            .andWhere("d.sw_estado", 'in', ['0', '1'])
                            .andWhere(knex.raw("a.fecha_registro >= '" + obj.fechaDia + "'::date"))
                            .andWhere(knex.raw("a.fecha_registro <= ('" + obj.today + "'::date +'1 day' ::interval)::date "))
                            .andWhere(knex.raw("mea.numeracion is null"));
                        if (obj.movimientoFormulaPaciente === 1) {
                            if (obj.principioActivo) {
                                this.andWhere(knex.raw("h.subclase_id='" + obj.principioActivo + "' "));
                            } else {
                                this.andWhere(knex.raw("b.codigo_producto ='" + obj.codigo_producto + "' "));
                            }
                        }
                    }).groupBy("a.fecha_registro", "resultado", "g.nombre", "f.descripcion", "i.razon_social",
                        "e.bodega", "e.centro_utilidad", "e.empresa_id", "c.formula_id", "b.codigo_producto", "g.usuario_id", "g.usuario");
            })
            //union 4
            .union(function () {
                this.select(colSubQueryD)

                    .from("bodegas_documentos AS a")
                    .join("bodegas_documentos_d AS b", function () {
                        this.on("a.bodegas_doc_id", "=", "b.bodegas_doc_id")
                            .on("a.numeracion", "=", "b.numeracion");
                    })
                    .join("esm_formulacion_despachos_medicamentos_pendientes AS c", function () {
                        this.on("c.bodegas_doc_id", "=", "a.bodegas_doc_id")
                            .on("c.numeracion", "=", "a.numeracion");
                    })
                    .join("esm_formula_externa AS d", function () {
                        this.on("c.formula_id", "=", "d.formula_id");
                    })

                    .join("bodegas_doc_numeraciones AS e", function () {
                        this.on("a.bodegas_doc_id", "=", "e.bodegas_doc_id");
                    })
                    .join("centros_utilidad AS f", function () {
                        this.on("e.empresa_id", "=", "f.empresa_id")
                            .on("e.centro_utilidad", "=", "f.centro_utilidad");
                    })
                    .join("empresas AS i", function () {
                        this.on("f.empresa_id", "=", "i.empresa_id");
                    })
                    .join("system_usuarios AS g", function () {
                        this.on("a.usuario_id", "=", "g.usuario_id");

                    })
                    .join("inventarios_productos AS h", function () {
                        this.on("b.codigo_producto", "=", "h.codigo_producto");
                    })
                    .leftJoin("medicamentos_entrega_anulados AS mea", function () {
                        this.on("a.bodegas_doc_id", "mea.bodegas_doc_id")
                            .on("a.numeracion", "mea.numeracion")
                            .on("mea.codigo_producto", "b.codigo_producto")
                            .on("mea.lote", "b.lote")
                    })
                    .where(function () {
                        this.where(knex.raw("TRUE and d.tipo_id_paciente = '" + obj.tipoPacienteId + "'"))
                            .andWhere("d.paciente_id", obj.pacienteId)
                            .andWhere("d.sw_estado", 'in', ['0', '1'])
                            .andWhere(knex.raw("a.fecha_registro >= '" + obj.fechaDia + "'::date"))
                            .andWhere(knex.raw("a.fecha_registro <= ('" + obj.today + "'::date +'1 day' ::interval)::date "))
                            .andWhere(knex.raw("mea.numeracion is null"));
                        if (obj.movimientoFormulaPaciente === 1) {
                            if (obj.principioActivo) {
                                this.andWhere(knex.raw("h.subclase_id='" + obj.principioActivo + "' "));

                            } else {
                                this.andWhere(knex.raw("b.codigo_producto ='" + obj.codigo_producto + "' "));

                            }

                        }

                    })
                    .groupBy("a.fecha_registro", "resultado", "g.nombre", "f.descripcion", "i.razon_social",
                        "e.bodega", "e.centro_utilidad", "e.empresa_id", "c.formula_id", "b.codigo_producto", "g.usuario_id", "g.usuario");
            }).as("a");

        var queryS = knex.column(colSubQuery)
            .from(query)
            .where(knex.raw("a.fecha_registro >= '" + obj.fechaDia + "'::date"))
            .andWhere(knex.raw("a.fecha_registro <= ('" + obj.today + "'::date +'1 day' ::interval)::date "))
            .orderBy("a.fecha_registro", "desc").limit(limite);

        // console.log("Query de consultarUltimoRegistroDispensacion", queryS.toString());

        let result = await this.Glb.builderSelectResponse(queryS);

        return this.Glb.checkQueryAll(result);
    };

    async listarMedicamentosPendientesPorDispensar(obj) {

        var colSubQuery = ["b.codigo_medicamento",
            "b.cantidad_entrega",
            "b.descripcion_prod",
            "b.cod_principio_activo",
            "b.sw_autorizado",
            "b.perioricidad_entrega",
            "b.tiempo_total",
            "b.cod_forma_farmacologica",
            "b.evolucion_id",
            "b.tipo_id_paciente",
            "b.paciente_id",
            knex.raw("CASE WHEN(  \
                  SELECT sum(tmp.cantidad_despachada) FROM hc_dispensacion_medicamentos_tmp tmp  \
                  WHERE tmp.evolucion_id = b.evolucion_id AND tmp.codigo_formulado = b.codigo_medicamento   \
                  GROUP BY tmp.codigo_formulado   \
                  ) = b.cantidad_entrega THEN '1' ELSE '0' END  AS sw_seleccionar_tmp"),
            "b.fecha_pendiente"];

        var colSubQueryB = ["a.codigo_medicamento",
            knex.raw("SUM(numero_unidades) as cantidad_entrega"),
            knex.raw("fc_descripcion_producto_alterno_pendientes(a.codigo_medicamento) as descripcion_prod"),
            "med.cod_principio_activo",
            "hc.sw_autorizado",
            "hc.perioricidad_entrega",
            "hc.tiempo_total",
            "invp.cod_forma_farmacologica",
            "hc.evolucion_id",
            "a.fecha_pendiente",
            "hc.tipo_id_paciente",
            "hc.paciente_id"
        ];

        var colSubQueryC = ["dc.codigo_medicamento",
            "dc.fecha_pendiente",
            knex.raw("SUM(dc.cantidad) as numero_unidades")];

        var subQueryC = knex.select(colSubQueryC)
            .from("hc_pendientes_por_dispensar as dc")
            .where("dc.evolucion_id", obj.evolucion_id)
            .andWhere(function () {
                this.where("dc.sw_estado", '0')
                if (!obj.pendieteReal || obj.pendieteReal != 1) {

                    this.orWhere("dc.sw_estado", '2')
                        .orWhere("dc.sw_estado", '4')

                }
                this.orWhere("dc.sw_estado", '3')
            })
            .groupBy("dc.codigo_medicamento", "dc.fecha_pendiente").as("a");

        var subQueryB = knex.select(colSubQueryB).from(subQueryC)
            .leftJoin("hc_formulacion_antecedentes AS hc", function () {
                this.on("hc.codigo_medicamento", "a.codigo_medicamento");
            })
            .leftJoin("medicamentos AS med", function () {
                this.on("a.codigo_medicamento", "med.codigo_medicamento");
            })
            .leftJoin("inv_med_cod_principios_activos AS pric", function () {
                this.on("med.cod_principio_activo", "pric.cod_principio_activo");
            })
            .leftJoin("inventarios_productos AS invp", function () {
                this.on("hc.codigo_medicamento", "invp.codigo_producto");
            })
            .where("hc.evolucion_id", obj.evolucion_id)
            .groupBy("med.cod_principio_activo",
                "a.codigo_medicamento",
                "hc.sw_autorizado",
                "hc.perioricidad_entrega",
                "hc.tiempo_total",
                "invp.cod_forma_farmacologica",
                "hc.evolucion_id",
                "a.fecha_pendiente",
                "hc.tipo_id_paciente",
                "hc.paciente_id").as("b");

        if ('ultimoRegistro' in obj && obj.ultimoRegistro == true) {
            subQueryB.andWhere(knex.raw(`a.fecha_pendiente = (select max(fecha_pendiente) from hc_pendientes_por_dispensar where evolucion_id = ${obj.evolucion_id})`))
        }

        var query = knex.select(colSubQuery).from(subQueryB);

        console.log("Query de listarMedicamentosPendientesPorDispensar", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);

    }

    async guardarTemporalFormula(obj, transaccion = null) {
        var sql = `insert into
        hc_dispensacion_medicamentos_tmp(
            hc_dispen_tmp_id,
            evolucion_id,
            empresa_id,
            centro_utilidad,
            bodega,
            codigo_producto,
            cantidad_despachada,
            fecha_vencimiento,
            lote,
            codigo_formulado,
            usuario_id,
            sw_entregado_off
        )
    VALUES
        (
            DEFAULT,
            :2,
            :3,
            :4,
            :5,
            :6,
            :7,
            :8,
            :9,
            :10,
            :11,
            :12
        )`;

        const query = knex.raw(sql, { 2: obj.evolucion_id, 3: obj.empresa, 4: obj.centroUtilidad, 5: obj.bodega, 6: obj.codigoProducto, 7: obj.cantidad, 8: obj.fechaVencimiento, 9: obj.lote, 10: obj.formulado, 11: obj.usuario, 12: obj.rango });
        if (transaccion) query.transacting(transaccion);
        console.log("Query de guardarTemporalFormula", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al guardar los temporales', null, null, transaccion);


    }

    async listarTipoFormula(obj) {
        var columna = ["a.tipo_formula_id as id", "a.descripcion_tipo_formula as descripcion"];

        var query = knex.column(columna)
            .select()
            .from('esm_tipos_formulas as a').orderBy("a.descripcion_tipo_formula", "ASC");

        console.log("\n\nQuery de descartarProductoPendiente ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query);

        return this.Glb.checkQueryAll(result, 'Error al obtener la lista de tipos de formula', null, null);
    }

    async consultarNumeroFormula(obj, transaccion = null) {

        var columna = [knex.raw("formula_id"),
        knex.raw(" CASE WHEN b.tipo_formula is null THEN '0' ELSE '1' END as tipo_formula")];

        var query = knex.select(columna)
            .from("dispensacion_estados AS a")
            .innerJoin("hc_evoluciones AS b",
                function () {
                    this.on("a.evolucion_id", "b.evolucion_id");
                })
            .where("a.evolucion_id", obj.evolucion_id)

        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al obtener el numero de la formula', null, null);
    }

    async actualizarEstadoFormula(obj, transaccion = null) {

        var query = knex('hc_formulacion_antecedentes')
            .where({ evolucion_id: obj.evolucion_id })
            .update({ sw_estado: '0' });

        // console.log("Query de listarMedicamentosPendientes", query.toString());
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el numero de la formula', null, null, transaccion);
    }

    async listarMedicamentosPendientes(obj, transaccion = null) {

        var colQuery = [
            "a.codigo_producto",
            knex.raw('(b.cantidades - a.cantidades) as total'),
            knex.raw(`'${obj.sw_domicilio}' as sw_domicilio`)
        ];

        var colFormulados = [
            "codigo_medicamento as codigo_producto",
            "cantidad_entrega as cantidades",
            knex.raw(`'${obj.sw_domicilio}' as sw_domicilio`)];


        var colCantidadEntregas = ["codigo_medicamento as codigo_producto",
            knex.raw("SUM(cantidad_entrega) as cantidades")];

        var colCantidadDespachada = ["codigo_formulado as codigo_producto",
            knex.raw("SUM(cantidad_despachada) as cantidades")];

        var queryNumeroEntregaActual = knex.column("numero_entrega_actual")
            .select()
            .from('dispensacion_estados')
            .where({ evolucion_id: obj.evolucion_id });

        var queryCantidadDespachada = knex.column(colCantidadDespachada)
            .select()
            .from('hc_dispensacion_medicamentos_tmp')
            .where({ evolucion_id: obj.evolucion_id })
            .groupBy('codigo_formulado').as("a");

        var queryCantidadEntregas = knex.column(colCantidadEntregas)
            .select()
            .from('hc_formulacion_antecedentes')
            .where({ evolucion_id: obj.evolucion_id })
            .andWhere('numero_total_entregas', '>', queryNumeroEntregaActual)
            .groupBy('codigo_medicamento').as("b");

        var queryTmp = knex.select("codigo_formulado")
            .from('hc_dispensacion_medicamentos_tmp')
            .where('evolucion_id', obj.evolucion_id);

        var query = knex.select(colQuery)
            .from(queryCantidadDespachada)
            .innerJoin(queryCantidadEntregas,
                function () {
                    this.on("a.codigo_producto", "b.codigo_producto");

                }).union(function () {
                    this.select(colFormulados)
                        .from('hc_formulacion_antecedentes')
                        .where('evolucion_id', obj.evolucion_id)
                        .andWhere('sw_mostrar', '1')
                        .andWhere('numero_total_entregas', '>', queryNumeroEntregaActual)
                        .andWhereNot('codigo_medicamento', 'not in', queryTmp);
                });


        console.log("Query de listarMedicamentosPendientes", query.toString());
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, null, null, null, transaccion);

    }

    async insertarPendientesPorDispensar(producto, evolucion_id, todoPendiente, usuario, transaccion = null) {
        producto.sw_domicilio = (typeof producto.sw_domicilio === 'boolean') ? producto.sw_domicilio : false;

        var sql = `insert into hc_pendientes_por_dispensar(
            evolucion_id,
            codigo_medicamento,
            cantidad,
            usuario_id,
            todo_pendiente,
            fecha_registro,
            fecha_pendiente,
            sw_domicilio )
            values(
                :1,
                :2,
                :3,
                :4,
                :5,
                'now()',
                'now()',
                :6
            )`;

        const query = knex.raw(sql, { 1: evolucion_id, 2: producto.codigo_producto, 3: Math.round(producto.total), 4: usuario, 5: todoPendiente, 6: producto.sw_domicilio });
        console.log("Query de insertarPendientesPorDispensar ->   ", query.toString());

        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al listar los tipos de documentos', null, null, transaccion);

    }

    async actualizarnumeroRecetario(obj, transaccion = null) {

        console.log("parametro __actualizarnumeroRecetario @@@ ", obj);
        var query = knex("hc_evoluciones").
            where({ evolucion_id: obj.evolucion_id }).
            returning('evolucion_id').
            update({ numero_recetario: obj.numero_recetario });

        console.log("Query de __actualizarnumeroRecetario", query.toString());
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el numero de recetario', null, null, transaccion);

    }

    /**
     * !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
     * !!!!!!!!!!!!!!!!!! se llamaa desde el helper ya que se debene ejecutar dos metodos !!!!!!!!!!!!!!!!!!
     * !!!!!!!!!!!!!!!!!!!!!!!!!!!!       __actualizarDispensacionEstados       !!!!!!!!!!!!!!!!!!!!!!!!!!!!
     * !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
     */
    async actualizarDispensacionEstados(obj, transaccion = null) {
        console.log("veamos que hay en el obj de actualizarDispensacionEstados >>> ", obj);


        var parametros = {};
        var sql = "";
        var update = "";

        if (obj.farmacia !== undefined && (obj.conPendientes === 1 || obj.conPendientes === 2)) {
            update = ",empresa_id ='" + obj.farmacia.empresa + "'," +
                "centro_utilidad ='" + obj.farmacia.centro_utilidad + "'," +
                "bodega ='" + obj.farmacia.bodega + "' ";
        }

        obj.conPendientes = (typeof (obj.conPendientes) == 'boolean') ? Number(obj.conPendientes) : (obj.conPendientes);
        /**
         *
         * +Descripcion Se valida si es una nueva entrega de la formula
         *              actualizarCampoPendiente: 0
         *              ó si es una dispensacion de pendientes
         *              actualizarCampoPendiente: 1
         **/
        if (obj.actualizarCampoPendiente === 0) {

            /**
             * +Descripcion Se valida que al ser la ultima dispensacion de la formula
             *              solo se podra actualizar la fecha de la entrega
             *              La fecha minima y la fecha maxima solo se actualizaran
             *              siempre y cuando la formula tenga mas entregas pendientes
             */
            if (obj.actualizarFechaUltimaEntrega === 1) {
                parametros = {
                    sw_pendiente: obj.conPendientes,
                    evolucion_id: obj.evolucion,
                    fecha_ultima_entrega: obj.fecha_ultima_entrega
                };

                sql = "UPDATE dispensacion_estados \
                    set fecha_entrega = now(),\
                    numero_entrega_actual = numero_entrega_actual+1, \
                    sw_pendiente = :sw_pendiente,\
                    fecha_ultima_entrega = :fecha_ultima_entrega \
                    " + update + "\
                    WHERE evolucion_id = :evolucion_id ";

            } else {
                parametros = {
                    fecha_entrega: obj.fechaEntrega,
                    fecha_minima_entrega: obj.fechaMinima,
                    fecha_maxima_entrega: obj.fechaMaxima,
                    sw_pendiente: obj.conPendientes,
                    evolucion_id: obj.evolucion,
                    fecha_ultima_entrega: obj.fecha_ultima_entrega
                };

                sql = "UPDATE  dispensacion_estados \
                set numero_entrega_actual= numero_entrega_actual+1,\
                fecha_entrega = :fecha_entrega,\
                fecha_minima_entrega = :fecha_minima_entrega,\
                fecha_maxima_entrega = :fecha_maxima_entrega, \
                sw_pendiente = :sw_pendiente, \
                fecha_ultima_entrega = :fecha_ultima_entrega\
                " + update + "\
                WHERE   evolucion_id = :evolucion_id ";
            }
        };

        if (obj.actualizarCampoPendiente === 1) {

            var fechaUltimaEntrega = "";
            if (!obj.fecha_ultima_entrega) {
                parametros = { sw_pendiente: obj.conPendientes, evolucion_id: obj.evolucion };
                fechaUltimaEntrega = "";
            } else {
                parametros = { sw_pendiente: obj.conPendientes, evolucion_id: obj.evolucion, fecha_ultima_entrega: obj.fecha_ultima_entrega };
                fechaUltimaEntrega = ",fecha_ultima_entrega = :fecha_ultima_entrega";

            }

            sql = "UPDATE dispensacion_estados \
                    set sw_pendiente = :sw_pendiente \
                    " + fechaUltimaEntrega + "\
                    " + update + "\
                    WHERE evolucion_id = :evolucion_id ";
        }

        var query = knex.raw(sql, parametros);
        console.log("Query de actualizarDispensacionEstados", query.toString());
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar la dispensacion', null, null, transaccion);
    }


    async numeroEntregaBodegasDocumentos(obj, transaccion = null) {
        console.log("obj en numeroEntregaBodegasDocumentos >>>>>>>>>>>  ", obj);

        var queryNumeroEntregaActual = knex.column("numero_entrega_actual")
            .select()
            .from('dispensacion_estados')
            .where({ evolucion_id: obj.evolucion });

        var query = knex('bodegas_documentos')
            .where({ bodegas_doc_id: obj.bodegasDocId, numeracion: obj.numeracion })
            .update({ numero_entrega_actual: queryNumeroEntregaActual });

        console.log("Query de numeroEntregaBodegasDocumentos", query.toString());
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el numero de de entrega de la bodega documento', null, null, transaccion);
    }


    async actualizarCantDevueltaDespFormulaMedica(obj, transaccion = null) {
        console.log('actualizarCantDevueltaDespFormulaMedica :::::::::::::::::::::::', {bodegas_doc_id: obj.bodegas_doc_id,
                numeracion: obj.numeracion,
                consecutivo: obj.consecutivo,
                cantidad: obj.cantidad});
        
        let query = knex('bodegas_documentos_d')
            .where({
                bodegas_doc_id: obj.bodegas_doc_id,
                numeracion: obj.numeracion,
                consecutivo: obj.consecutivo
            })
            .update({
                cantidad_devuelta: knex.raw('cantidad_devuelta + ?', [obj.cantidad]),
                total_costo: knex.raw(
                '(total_costo / NULLIF(cantidad - cantidad_devuelta, 0)) * (cantidad - ?)', 
                [obj.cantidad]
                )
          });
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.query({result, cero: 'Error al actualizar la cantidad devuelta de la formula medica.', transaccion});
    }

    async consultarUltimaEntregaFormula(obj, transaccion = null) {

        console.log("obj en consultarUltimaEntregaFormula >>>>>>>>>>>>>>> ", obj);

        var colFormulados = [];
        if (obj.numeroEntregaActual === 0) {
            colFormulados = [knex.raw("(numero_total_entregas - numero_entrega_actual) as numeroentrega"), "sw_pendiente"];
        } else {
            colFormulados = ["numero_entrega_actual as numeroentrega", "sw_pendiente", "numero_total_entregas"];
        }

        var query = knex.column(colFormulados)
            .select()
            .from('dispensacion_estados')
            .where({ evolucion_id: obj.evolucion_id });

        if (transaccion) query.transacting(transaccion);

        console.log("Query de consultarUltimaEntregaFormula", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, null, null, null, transaccion);

    }


    async actualizarTipoFormula(obj, transaccion = null) {

        var query = knex('hc_evoluciones')
            .where('evolucion_id', obj.evolucion_id)
            .update({ tipo_formula: obj.tipoFormula });

        console.log("Query de actualizarTipoFormula", query.toString());
        // let result = await this.Glb.builderSelectResponse(query);
        // return this.Glb.checkQueryAll(result);

        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);

        return this.Glb.checkQueryAll(result, 'Error al actualizar el tipo de la formula', null, null, transaccion);
    }

    async validarDomicilios(obj, transaccion = null) {
        let query = knex('domicilios_formula').where('formula_id', obj.formulaId).where(knex.raw("(estado = '0' or estado = '3')"));

        console.log("Query de validarDomicilios", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, null, null, null, transaccion);
    }

    async handleDomicilios2(obj, transaccion = null) {

        let query;
        console.log('obj ************************', obj);
        if (obj.tieneDomicilios == false && obj.sw_domicilio) {
            var sql = `INSERT INTO
           domicilios_formula(
               paciente_id,
               formula_id,
               direccion_domicilio,
               telefono_domicilio,
               tipo_dpto_id,
               tipo_mpio_id,
               farmacia_id,
               fecha_registro,
               estado,
               observacion,
               bodega,
               evolucion_id
                   )
       VALUES
       (
           :1,
           :2,
           :3,
           :4,
           :5,
           :6,
           :7,
           'now()',
           '0',
           :8,
           :9,
           :10
           );`;

            query = knex.raw(sql, { 1: obj.pacienteId, 2: obj.formulaId, 3: obj.direccion, 4: obj.telefono, 5: obj.tipoDptoId, 6: obj.tipoMpioId, 7: obj.centroUtilidadId, 8: obj.observacionDomicilio, 9: obj.bodegaId, 10: obj.evolucion_id });

        } else if (obj.tieneDomicilios && obj.domicilio === true) {
            query = knex('domicilios_formula')
                .update({
                    fecha_actualizacion: 'now()',
                    estado: obj.sw_domicilio ? (obj.conPendientesEstado == 0 ? '2' : '3') : '1',
                    observacion: obj.observacionDomicilio,
                    direccion_domicilio: obj.direccion,
                    telefono_domicilio: obj.telefono,
                }).where('formula_id', obj.formulaId).where(knex.raw("(estado = '0' or estado = '3')"));
        } else if ((obj.tieneDomicilios && !obj.sw_domicilio) || (obj.tieneDomicilios && obj.conPendientesEstado == 0)) {
            query = knex('domicilios_formula')
                .update({
                    fecha_actualizacion: 'now()',
                    estado: '1',
                    usuario_cancelar: obj.usuario,
                    observacion: knex.raw("concat(observacion, " + (obj.conPendientesEstado == 0 ? "'- Pedido totalmente dispensado')" : "'- Domicilio cancelado')")),
                }).where('formula_id', obj.formulaId).where(knex.raw(`formula_id = '${obj.formulaId}' and estado in ('0', '3')`));
        } else if (obj.sw_domicilio) {
            query = knex('domicilios_formula')
                .update({
                    fecha_actualizacion: 'now()',
                    direccion_domicilio: obj.direccion,
                    telefono_domicilio: obj.telefono,
                    observacion: obj.observacionDomicilio,
                }).where(knex.raw(`formula_id = '${obj.formulaId}' and estado in ('0', '3')`));
        } else {
            // callback(false, { error: false, payload: [] });
            console.log("sera que nos lo saltamos?");

            return false;
        }

        console.log("Query de handleDomicilios", query.toString());
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);

        return this.Glb.checkQueryAll(result, 'Error creando/actualizando el domicilio', null, null, transaccion);
    }

    async handleDomicilios(obj, transaccion = null) {

        let query;
        if (obj.tieneDomicilios == false && obj.sw_domicilio) {
            query = knex('domicilios_formula')
                .insert({
                    paciente_id: obj.pacienteId,
                    formula_id: obj.formulaId,
                    direccion_domicilio: obj.direccion,
                    telefono_domicilio: obj.celular,
                    tipo_dpto_id: obj.tipoDptoId,
                    tipo_mpio_id: obj.tipoMpioId,
                    farmacia_id: obj.centroUtilidadId,
                    barrio_domicilio: null,
                    id_barrio_domicilio: obj.barrio.id,
                    fecha_registro: 'now()',
                    estado: '0',
                    observacion: obj.observacionDomicilio,
                    bodega: obj.bodegaId,
                    evolucion_id: obj.evolucion_id
                });
        } else if (obj.tieneDomicilios && obj.sw_domicilio === true) {

            query = knex('domicilios_formula')
                .update({
                    fecha_actualizacion: 'now()',
                    estado: obj.sw_domicilio ? (obj.conPendientesEstado == 0 ? '2' : '3') : '1',
                    observacion: obj.observacionDomicilio,
                    direccion_domicilio: obj.direccion,
                    telefono_domicilio: obj.celular,
                    id_barrio_domicilio: obj.barrio.id,
                }).where('evolucion_id', obj.evolucion_id).where(knex.raw("(estado in ('0', '3'))"));
        } else if (((obj.tieneDomicilios && !obj.sw_domicilio) || (obj.tieneDomicilios && obj.conPendientesEstado == 0)) && obj.entregaConPendiente == true) {
            query = knex('domicilios_formula')
                .update({
                    fecha_actualizacion: 'now()',
                    estado: '1',
                    usuario_cancelar: obj.usuarioId,
                    observacion: knex.raw("concat(observacion, " + (obj.conPendientesEstado == 0 ? "'- Pedido totalmente dispensado')" : "'- Domicilio cancelado')")),
                }).where('evolucion_id', obj.evolucion_id).andWhere(knex.raw(`estado in ('0', '3')`));
        } else if (obj.sw_domicilio) {

            query = knex('domicilios_formula')
                .update({
                    fecha_actualizacion: 'now()',
                    direccion_domicilio: obj.direccion,
                    telefono_domicilio: obj.celular,
                    observacion: obj.observacionDomicilio,
                    id_barrio_domicilio: obj.barrio.id,
                    // }).where(knex.raw(`evolucion_id = '${obj.evolucionId}' and estado in ('0', '3')`));
                }).where('evolucion_id', obj.evolucion_id).andWhere(knex.raw(`estado in ('0', '3')`));
        } else {
            // callback(false, { error: false, payload: [] });
            // return false;
            query = knex('domicilios_formula').where('evolucion_id', obj.evolucion_id).andWhere(knex.raw(`estado in ('0', '3')`));
        }
        if (obj.entregaConPendiente == true) {
            query.returning("id");
        }
        console.log("Query de handleDomicilios", query.toString());

        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error creando/actualizando el domicilio 2', null, null, transaccion);

    }

    async consultarProductosTodoPendiente(obj) {
        var campo = "";

        if (obj.estado === 0) {
            campo = "sw_estado";
        } else {
            campo = "todo_pendiente";
        }

        /**
         * +Descripcion El estado 0 (Cero) se envia desde el controlador descartarProductoPendiente
         *              El estado 1 (Uno)  Se envia desde el controlador consultarProductosTodoPendiente
         */

        var query = knex.column("evolucion_id")
            .select()
            .from('hc_pendientes_por_dispensar')
            .whereNull('bodegas_doc_id')
            .andWhere('numeracion', 'is', null)
            .andWhere("evolucion_id", obj.evolucion_id)
            .andWhere(campo, obj.estado);

        console.log("Query de consultarProductosTodoPendiente ", query.toString());

        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async estadoParametrizacionReformular(obj, transaccion = null) {
        var sql = "a.valor FROM system_modulos_variables as a ";
        var query = knex.select(knex.raw(sql));
        query.where('a.variable', obj.variable);
        if (obj.tipoVariable === 1) {
            query.andWhere('a.modulo', obj.modulo)
        }

        if (transaccion) query.transacting(transaccion);
        console.log("Query de estadoParametrizacionReformular", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al listar el estado de parametrizacionde la formula', null, null, transaccion);
    }
    async bloquearTabla() {
        var sql = "BEGIN WORK;\
        LOCK TABLE bodegas_doc_numeraciones IN ROW EXCLUSIVE MODE ;\
        COMMIT WORK;\
        ";

        const query = knex.raw(sql, {});
        console.log("Query de bloquearTabla", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);

    }

    async asignacionNumeroDocumentoDespacho(obj, transaccion = null) {
        var query = knex('bodegas_doc_numeraciones')
            .where('bodegas_doc_id', obj.bodegasDocId)
            .returning("numeracion")
            .increment('numeracion', 1);

        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);

        return this.Glb.checkQueryAll(result, 'Error al actualizar el numero de documento', null, null, transaccion);

        // const query = knex.raw(sql, {});
        // console.log("Query de bloquearTabla", query.toString());
        // let result =  await this.Glb.builderSelectResponse(query);
        // return this.Glb.checkQueryAll(result);

    }

    async insertarBodegasDocumentos(obj, transaccion = null) {
        console.log("obj en insertarBodegasDocumentos >>>> ", obj);


        var sql = `INSERT INTO
            public.bodegas_documentos (
                bodegas_doc_id,
                numeracion,
                fecha,
                total_costo,
                transaccion,
                observacion,
                usuario_id,
                todo_pendiente,
                fecha_registro
            )
        VALUES
            (
                :1,
                :2,
                'now()',
                '0',
                null,
                :3,
                :4,
                :5,
                'now()'
            ) returning "fecha_registro"
                `


        const query = knex.raw(sql, {
            1: obj.bodegasDocId,
            2: obj.numeracion,
            3: obj.observacion,
            4: obj.usuario,
            5: obj.todoPendiente
        });
        if (transaccion) query.transacting(transaccion);

        console.log("Query de insertarBodegasDocumentos ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el documento de bodega', null, null, transaccion);
    }

    /**
     * !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
     * !!!!!!!!!!!!!!!!!! se llamaa desde el helper ya que se debene ejecutar dos metodos !!!!!!!!!!!!!!!!!!
     * !!!!!!!!!!!!!!!!!!!!!!!!!!       __VerificarEstadoDomicilioPaciente        !!!!!!!!!!!!!!!!!!!!!!!!!!
     * !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
    */

    async VerificarEstadoDomicilioPaciente(evolucion) {
        var subquery = knex.select('formula_id')
            .from('dispensacion_estados')
            .where('evolucion_id', evolucion);

        var query = knex.select('*')
            .from('domicilios_formula')
            .where('formula_id', subquery)
            .andWhere('estado', '0');

        console.log("Query de VerificarEstadoDomicilioPaciente ", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async ActualizarEstadoDomicilioPaciente(evolucion, transaccion = null) {
        var subquery = knex.select('formula_id')
            .from('dispensacion_estados')
            .where('evolucion_id', evolucion);

        var query = knex('domicilios_formula')
            .where('formula_id', subquery)
            .update('estado', '2');

        console.log("Query de ActualizarEstadoDomicilioPaciente ->   ", query.toString());
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el estado del domicilio del paciente', null, null, transaccion);
    }

    /**
     * !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
     * !!!!!!!!!!!!!!!!!! se llamaa desde el helper ya que se debene ejecutar dos metodos !!!!!!!!!!!!!!!!!!
     * !!!!!!!!!!!!!!!!!!!!!!!!!!!!!       __VerificarEstadoCitaPaciente       !!!!!!!!!!!!!!!!!!!!!!!!!!!!!
     * !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
    */
    async VerificarEstadoCitaPaciente(evolucion) {
        var subquery = knex.select('formula_id')
            .from('dispensacion_estados')
            .where('evolucion_id', evolucion);

        var query = knex.select('*')
            .from('citas_formula')
            .where('formula_id', subquery)
            .andWhere('estado', '0');

        console.log("\n\nQuery de VerificarEstadoCitaPaciente ", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async ActualizarEstadoCitaPaciente(evolucion, transaccion = null) {
        var subquery = knex.select('formula_id')
            .from('dispensacion_estados')
            .where('evolucion_id', evolucion);

        var query = knex('citas_formula')
            .where('formula_id', subquery)
            .update('estado', '2');

        console.log("\nQuery de ActualizarEstadoCitaPaciente ->   ", query.toString());
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el estado de la cita del paciente', null, null, transaccion);
    }

    async insertarDespachoMedicamentos(obj, transaccion = null) {
        console.log("obj en insertarBodegasDocumentos >>>> ", obj);

        var sql = `INSERT INTO
            hc_formulacion_despachos_medicamentos (
            hc_formulacion_despacho_id,
            evolucion_id,
            bodegas_doc_id,
            numeracion,
            sw_domicilio
        )
    VALUES
        (:1, :2, :3, :4, :5);`

        const query = knex.raw(sql, {
            1: knex.raw('DEFAULT'),
            2: obj.evolucion,
            3: obj.bodegasDocId,
            4: obj.numeracion,
            5: obj.sw_domicilio
        });

        if (transaccion) query.transacting(transaccion);

        console.log("\n\nQuery de insertarDespachoMedicamentos ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el medicamento despachado', null, null, transaccion);
    }

    async actualizarExistenciasBodegasLotesFv(obj, transaccion = null) {
        console.log("obj en actualizarExistenciasBodegasLotesFv >>> ", obj);

        var query = knex('existencias_bodegas_lote_fv')
            .where({
                empresa_id: obj.empresa_id,
                centro_utilidad: obj.centro_utilidad,
                bodega: obj.bodega,
                codigo_producto: obj.codigo_producto,
                fecha_vencimiento: obj.fecha_vencimiento, //G.moment(obj.fecha_vencimiento).add(1, 'day').format(formato),
                lote: obj.lote
            }).decrement('existencia_actual', obj.cantidad_despachada);

        if (transaccion) query.transacting(transaccion);

        console.log("\n\nQuery de actualizarExistenciasBodegasLotesFv ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar las existencias de los lotes de las Bodegas', null, null, transaccion);

    }

    async actualizarExistenciasBodegas(obj, transaccion = null) {

        var query = knex('existencias_bodegas')
            .where({
                empresa_id: obj.empresa_id,
                centro_utilidad: obj.centro_utilidad,
                bodega: obj.bodega,
                codigo_producto: obj.codigo_producto
            }).decrement('existencia', obj.cantidad_despachada);

        if (transaccion) query.transacting(transaccion);

        console.log("\n\nQuery de actualizarExistenciasBodegas ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar las existencias en las Bodegas', null, null, transaccion);
    }

    async listarExistenciasBodegas(obj, transaccion = null) {
        var sql = `select
                        *
                    from
                        existencias_bodegas
                    WHERE
                        codigo_producto = :1
                        AND empresa_id = :2
                        AND centro_utilidad = :3
                        AND bodega = :4 ;`;

        const query = knex.raw(sql, {
            1: obj.codigo_producto,
            2: obj.empresa_id,
            3: obj.centro_utilidad,
            4: obj.bodega,
        });

        if (transaccion) query.transacting(transaccion);

        console.log("\n\nQuery de listarExistenciasBodegas ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al listar las existencias de bodegas', null, null, transaccion);

    }


    async insertarBodegasDocumentosDetalle(obj, bodegasDocId, numeracion, plan, transaccion = null) {
        var sql = `INSERT INTO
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
                            codigo_formulado,
                            precio_regulado
                        )
                    VALUES
                    (
                            :1,
                            :2,
                            :3,
                            :4,
                            :5,
                            :6,
                            :7,
                            :8,
                            :9,
                            :10,
                            :11,
                            :12
                        );`;

        const query = knex.raw(sql, {
            1: knex.raw('DEFAULT'),
            2: obj.codigo_producto,
            3: obj.cantidad_despachada,
            4: knex.raw("(COALESCE(fc_precio_producto_plan('0','" + obj.codigo_producto + "', '" + obj.empresa_id + "','0','0'),0))"),
            5: knex.raw("(COALESCE(fc_precio_producto_plan( " + plan + ", '" + obj.codigo_producto + "', '" + obj.empresa_id + "','0','0'),0)* " + obj.cantidad_despachada + ")"),
            6: bodegasDocId,
            7: numeracion,
            8: obj.fecha_vencimiento,
            9: obj.lote,
            10: '1',
            11: obj.codigo_formulado,
            12: knex.raw("(SELECT precio_regulado FROM inventarios WHERE codigo_producto = '" + obj.codigo_producto + "' AND empresa_id = '" + obj.empresa_id + "')")
        });

        if (transaccion) query.transacting(transaccion);

        console.log("\n\nQuery de insertarBodegasDocumentosDetalle ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el detalle del documento de bodega', null, null, transaccion);

    }

    async eliminarTemporalesDispensados(obj, transaccion = null) {
        var query = knex('hc_dispensacion_medicamentos_tmp')
            .where('evolucion_id', obj.evolucion_id)
            .del();

        if (transaccion) query.transacting(transaccion);

        console.log("\n\nQuery de eliminarTemporalesDispensados ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar los temporales de dispensacion', null, null, transaccion);

    }

    async consultarNumeroTotalEntregas(obj, transaccion = null) {

        var columna = [knex.raw("CASE WHEN numero_entrega_actual = numero_total_entregas THEN '1' ELSE '0' END  AS estado_entrega")];

        var query = knex.column(columna)
            .select()
            .from('dispensacion_estados')
            .where({ evolucion_id: obj.evolucion });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de consultarNumeroTotalEntregas ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al consultar el total de entregas', null, null, transaccion);
    }

    async actualizarEstadoFinalizoFormula(obj, transaccion = null) {

        var query = knex('dispensacion_estados')
            .where({ evolucion_id: obj.evolucion })
            .update({ sw_finalizado: 1, fecha_ultima_entrega: 'now()' });

        if (transaccion) query.transacting(transaccion);

        console.log("\n\nQuery de actualizarEstadoFinalizoFormula ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el estado de la formula', null, null, transaccion);
    }

    async actualizarMedicamentoConfrontado(obj, transaccion = null) {
        var query = knex('hc_formulacion_antecedentes')
            .where({ evolucion_id: obj.evolucion })
            .update({ sw_autorizado: 0 });

        if (transaccion) query.transacting(transaccion);

        console.log("\n\nQuery de actualizarMedicamentoConfrontado ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el medicamento comfrontado', null, null, transaccion);
    }

    async listarMedicamentosPendientesSinDispensar(obj, transaccion = null) {
        var colQuery = ["a.codigo_producto",
            knex.raw('(b.cantidades - a.cantidades) as total')];

        var colCantidadDespachada = ["codigo_formulado as codigo_producto",
            knex.raw("SUM(cantidad_despachada) as cantidades")];

        var colCantidadEntregas = ["codigo_medicamento as codigo_producto",
            knex.raw("SUM(cantidad) as cantidades")];

        var colFormulados = ["codigo_medicamento as codigo_producto",
            "cantidad as cantidades"];

        var queryCantidadDespachada = knex.column(colCantidadDespachada)
            .select()
            .from('hc_dispensacion_medicamentos_tmp')
            .where({ evolucion_id: obj.evolucion_id })
            .groupBy('codigo_formulado').as("a");

        var queryCantidadEntregas = knex.column(colCantidadEntregas)
            .select()
            .from('hc_pendientes_por_dispensar')
            .where({ evolucion_id: obj.evolucion_id })
            .andWhere('sw_estado', '0')
            .groupBy('codigo_medicamento').as("b");


        var queryTmp = knex.select("codigo_formulado")
            .from('hc_dispensacion_medicamentos_tmp')
            .where('evolucion_id', obj.evolucion_id)


        var query = knex.select(colQuery)
            .from(queryCantidadDespachada)
            .innerJoin(queryCantidadEntregas,
                function () {
                    this.on("a.codigo_producto", "b.codigo_producto")

                }).union(function () {
                    this.select(colFormulados)
                        .from('hc_pendientes_por_dispensar')
                        .where('evolucion_id', obj.evolucion_id)
                        .andWhere(function () {
                            this.where('sw_estado', '0')
                                .orWhere('sw_estado', '3')
                        })
                        .andWhereNot('codigo_medicamento', 'not in', queryTmp);
                });

        console.log("\n\nQuery de listarMedicamentosPendientesSinDispensar ", query.toString());
        // let result = await this.Glb.builderSelectResponse(query);
        // return this.Glb.checkQueryAll(result);
        if (transaccion) query.transacting(transaccion);

        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, null, null, null, transaccion);
    }

    async obtenerIDTercero(evolucion) {
        var sql = `select
                        fa.*
                    from
                        farmacias_apoyo fa
                        inner join pendientes_farmacias_apoyo pfa on pfa.farmacia_apoyo = fa.id
                        and pfa.estado = '1'
                        and pfa.tipo_formula = '0'
                    where
                        fa.estado = '1'
                        and evolucion_id = :1;`;

        var query = knex.raw(sql, { 1: evolucion });

        console.log("Query de obtenerIDTercero", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);

    }

    async obtenerDocumentoFarmaciaApoyo() {
        var sql = ` SELECT
                        numeracion
                    FROM
                        public.documentos
                    WHERE
                    prefijo = 'IFA';`;
        // prefijo = 'ICD';`;

        var query = knex.raw(sql);

        console.log("Query de obtenerDocumentoFarmaciaApoyo", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);

    }

    async actualizarDocumentoFarmaciaApoyo(obj, transaccion = null) {
        // var query = knex('documentos')
        // .update({ 'numeracion': (obj.numeroDocumento + 1) })
        // .where('prefijo', 'ICD');


        var query = knex('documentos')
            .where('prefijo', 'IFA')
            .andWhere('empresa_id', obj.empresa_id)
            .returning("numeracion")
            .increment('numeracion', 1);


        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de actualizarDocumentoFarmaciaApoyo ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el documento de farmacia de apoyo', null, null, transaccion);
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
                observacion: `ingreso para la farmacia de apoyo: ${obj.farmacia_apoyo_descripcion}`,
                sw_estado: '1',
                usuario_id: obj.usuario,
                fecha_registro: 'now()',
                // total_costo:'123',
            });



        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de insertarMovimientoBodega ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el movimiento de farmacia de apoyo', null, null, transaccion);
    }

    async insertarMovimientoBodegaDetalle(numeroDocumento, producto, fin, sql, transaccion) {

        if (fin == false) {
            sql += `INSERT INTO
        public.inv_bodegas_movimiento_d (
            prefijo,
            numero,
            empresa_id,
            centro_utilidad,
            bodega,
            codigo_producto,
            cantidad,
            fecha_vencimiento,
            lote,
            valor_unitario
        )
    VALUES
    (
            '${'IFA'}',
            ${numeroDocumento},
            '${producto.empresa_id}',
            '${producto.centro_utilidad}',
            '${producto.bodega}',
            '${producto.codigo_producto}',
            ${producto.cantidad_despachada},
            '${producto.fecha_vencimiento}',
            '${producto.lote}',
            (${knex.select('costo').from('inventarios').where('codigo_producto', producto.codigo_producto).andWhere('empresa_id', producto.empresa_id)})
        );\n`;


            return sql;
        } else {

            const query = knex.raw(sql);

            if (transaccion) query.transacting(transaccion);
            console.log("\n\nQuery de insertarMovimientoBodega ->   ", query.toString());
            let result = await this.Glb.builderSelectResponse(query, true, transaccion);
            return this.Glb.checkQueryAll(result, 'Error al insertar el detalle del movimiento de farmacia de apoyo', null, null, transaccion);
        }

    }

    async listarMovimientosBodegasDetalle(obj, transaccion = null) {
        var sql = `
        select
            *
        from
            inv_bodegas_movimiento_d
        where
            prefijo = :1
            and numero = :2
        `
        const query = knex.raw(sql, { 1: obj.prefijo, 2: obj.numeroDocumento });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de listarMovimientosBodegasDetalle ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al listar el detalle del movimiento', null, null, transaccion);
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
        return this.Glb.checkQueryAll(result, 'Error al insertar el insertar la compra directa', null, null, transaccion);

    }

    async actualizarProductoPorBodega(obj, transaccion = null) {
        var query = knex('hc_pendientes_por_dispensar')
            .where({ evolucion_id: obj.evolucion })
            .andWhere({ codigo_medicamento: obj.codigo_formulado })
            .update({ bodegas_doc_id: obj.bodegasDocId, numeracion: obj.numeracion });


        if (transaccion) query.transacting(transaccion);

        console.log("\n\nQuery de actualizarProductoPorBodega ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el producto en la bodega', null, null, transaccion);
    }

    async insertarDespachoMedicamentosPendientes(obj, transaccion = null) {
        var query = knex('hc_formulacion_despachos_medicamentos_pendientes')
            .insert({
                bodegas_doc_id: obj.bodegasDocId,
                numeracion: obj.numeracion,
                evolucion_id: obj.evolucion,
                todo_pendiente: obj.todoPendiente
            });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de insertarDespachoMedicamentosPendientes ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el insertar la compra directa', null, null, transaccion);
    }

    async consultarPendientesMedicamento(obj) {
        var sql = knex('hc_pendientes_por_dispensar')
            .where({
                evolucion_id: obj.evolucion_id,
                codigo_medicamento: obj.codigo_producto
            })
            .select('evolucion_id');

        console.log("Query de consultarPendientesMedicamento", sql.toString());
        let result = await this.Glb.builderSelectResponse(sql);
        return this.Glb.checkQueryAll(result);
    }

    async consultarProductosPendientes(evolucion_id, codigo_medicamento) {
        //ACA ES
        var query = knex.raw(`select * from hc_pendientes_por_dispensar
                                where evolucion_id = ${evolucion_id}
                                and codigo_medicamento = '${codigo_medicamento}'
                                order by fecha_pendiente`);

        console.log("Query de consultarProductosPendientes", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async consultarPendientesFormula(evolucion_id) {


        var query = knex('hc_pendientes_por_dispensar').where({
            evolucion_id: ('evolucion_id' in evolucion_id) ? evolucion_id.evolucion_id : evolucion_id,
            sw_estado: '0'

        }).select('evolucion_id');

        console.log("Query de consultarPendientesFormula", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async actualizarPendientePorEntrega(parametros, producto, obj, transaccion) {

        if (producto.sw_estado_pendiente === 1) {
            parametros.dataUPDATE.fecha_registro = 'now()';
        }

        var query = knex('hc_pendientes_por_dispensar')
            .where({ evolucion_id: obj.evolucion })
            .andWhere({ codigo_medicamento: producto.codigo_producto })
            .andWhere({ hc_pendiente_dispensacion_id: parametros.dataWHERE.hc_pendiente_dispensacion_id })
            .update(parametros.dataUPDATE);

        if (transaccion) query.transacting(transaccion);

        console.log("\n\nQuery de actualizarPendientePorEntrega ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el producto en la bodega', null, null, transaccion);

    }

    async listarFormulasPendientes(obj) {
        const colQuery = [
            knex.raw("DISTINCT hp.CODIGO_MEDICAMENTO"),
            "hf.numero_formula",
            "hp.evolucion_id",
            knex.raw("(p.primer_apellido||' '||p.segundo_apellido) AS NOMBRES"),
            knex.raw("(p.primer_nombre||' '||p.segundo_nombre) AS  APELLIDOS"),
            "p.tipo_id_paciente",
            "p.paciente_id",
            knex.raw("edad(p.fecha_nacimiento) AS EDAD"),
            knex.raw("(CASE WHEN p.sexo_id='F' THEN 'FEMENINO' WHEN p.sexo_id='M' THEN 'MASCULINO' END)AS  SEXO"),
            "p.residencia_direccion",
            "p.residencia_telefono",
            "hp.codigo_medicamento",
            knex.raw("FC_DESCRIPCION_PRODUCTO_ALTERNO(hp.codigo_medicamento) AS DESCRIPCION"),
            "hp.cantidad",
            "hp.hc_pendiente_dispensacion_id",
            "hp.fecha_pendiente"
        ];

        const query = knex.select(colQuery)
            .from("hc_formulacion_antecedentes AS hf")
            .innerJoin("hc_pendientes_por_dispensar AS hp", function () {
                this.on((knex.raw(`(hp.sw_estado = '0' or hp.sw_estado='3')`)))
                    .on('hp.evolucion_id', 'hf.evolucion_id')
            })
            .innerJoin("pacientes AS p", function () {
                this.on("p.tipo_id_paciente", "hf.tipo_id_paciente")
                    .on("p.paciente_id", "hf.paciente_id")
            });

        if (obj.fechaInicial !== "" && obj.fechaFinal !== "" && obj.filtroBusqueda === "" || obj.filtroBusqueda === "") {
            query.andWhere(knex.raw("hp.fecha_registro between '" + obj.fechaInicial + "' and '" + obj.fechaFinal + "'"));
        }

        if (['0', '1', '2', '3'].includes(obj.tipoBusqueda) && obj.filtroBusqueda !== "") {
            query.andWhere(knex.raw(`hf.numero_formula = ${obj.filtroBusqueda}`))
                .andWhere(knex.raw(`hf.transcripcion_medica = '${obj.tipoBusqueda}'`));
        }

        if (obj.tipoBusqueda === 'EV' && obj.filtroBusqueda !== "") {
            query.andWhere("hf.evolucion_id", obj.filtroBusqueda);
        }

        if (!(['EV', '0', '1', '2', '3'].includes(obj.tipoBusqueda))) {    // obj.tipoBusqueda.tipo !== 'FO'
            query.andWhere("hf.tipo_id_paciente ", obj.tipoBusqueda)
                .andWhere(knex.raw("hf.paciente_id::varchar = '" + obj.filtroBusqueda + "'"));
        }

        console.log("Query de listarFormulasPendientes", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async descartarProductoPendiente(obj, transaccion) {

        var query = knex('hc_pendientes_por_dispensar')
            .where({ hc_pendiente_dispensacion_id: obj.identificadorProductoPendiente })
            .update({
                sw_estado: obj.tipoJustificacion,
                usurio_reg_pendiente: obj.usuario,
                fecha_noreclama: 'now()',
                justificacion_pendiente: obj.tipoJustificacion
            });

        if (transaccion) query.transacting(transaccion);

        console.log("\n\nQuery de descartarProductoPendiente ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al descartar el pendiente', null, null, transaccion);

    }

    async listarFormulasDomicilios(obj) {

        var colSubQuery = [
            knex.raw(" DISTINCT '0' AS tipo_formula"),
            "a.tipo_formula as transcripcion_medica",
            "j.direccion_domicilio",
            knex.raw("j.estado as estadoDomicilio"),
            "j.telefono_domicilio",
            "j.farmacia_id",
            "j.tipo_mpio_id",
            "j.tipo_dpto_id",
            "j.observacion",
            knex.raw("CASE WHEN (a.tipo_formula='0' or a.tipo_formula ='2') THEN 'FORMULACION' ELSE 'TRANSCRIPCION' END AS descripcion_tipo_formula"),
            knex.raw("TO_CHAR(a.fecha_registro,'YYYY-MM-DD') AS fecha_registro"),
            "a.tipo_id_paciente",
            "a.paciente_id",
            knex.raw("TO_CHAR(a.fecha_registro,'YYYY-MM-DD') AS registro"),
            knex.raw("CURRENT_DATE as hoy"),
            "a.sw_refrendar as refrendar",
            "a.evolucion_id",
            knex.raw("coalesce(a.formula_id, 0) AS numero_formula"),
            knex.raw("edad(b.fecha_nacimiento) as edad"),
            "b.sexo_id",
            knex.raw("b.primer_apellido ||' '||b.segundo_apellido AS apellidos"),
            knex.raw("b.primer_nombre||' '||b.segundo_nombre AS nombres"),
            "b.residencia_telefono",
            "b.residencia_direccion",
            knex.raw("'1' as sw_entrega_med"),
            knex.raw("TO_CHAR(a.fecha_finalizacion,'YYYY-MM-DD') as fecha_finalizacion"),
            knex.raw("TO_CHAR(a.fecha_registro,'YYYY-MM-DD') as fecha_formulacion"),
            "e.nombre_medico as nombre",
            "a.numero_entrega_actual",
            "a.numero_total_entregas",
            knex.raw("TO_CHAR(a.fecha_entrega,'YYYY-MM-DD') as fecha_entrega"),
            "f.tipo_bloqueo_id",
            "f.descripcion AS bloqueo",
            knex.raw("COALESCE(i.plan_id,0) as plan_id"),
            "i.plan_descripcion",
            "a.sw_finalizado",
            "a.numero_total_entregas",
            "a.numero_entrega_actual",
            knex.raw("CASE WHEN (\
                        SELECT count(distinct(usuario_id)) as usuario_id \
                        FROM hc_dispensacion_medicamentos_tmp \
                        WHERE evolucion_id = a.evolucion_id) = 1 THEN (\n\
                    CASE WHEN (\
                        SELECT count(distinct(usuario_id)) as usuario_id \
                        FROM hc_dispensacion_medicamentos_tmp \n\
                        WHERE evolucion_id = a.evolucion_id and usuario_id = " + obj.usuarioId + ") = 1 THEN '0' \n\
                        ELSE '1' END ) \n\
                        WHEN (\
                                SELECT count(distinct(usuario_id)) as usuario_id \
                                FROM hc_dispensacion_medicamentos_tmp \
                                WHERE evolucion_id = a.evolucion_id) = 0 THEN '0' END AS formula_en_proceso"),
            knex.raw("CASE WHEN (\
                                SELECT count(distinct(usuario_id)) as usuario_id \
                                FROM hc_dispensacion_medicamentos_tmp \
                                WHERE evolucion_id = a.evolucion_id) = 1 THEN (\
                    CASE WHEN (\
                                SELECT count(distinct(usuario_id)) as usuario_id \
                                FROM hc_dispensacion_medicamentos_tmp \n\
                    WHERE evolucion_id = a.evolucion_id and usuario_id = " + obj.usuarioId + ") = 1 THEN (\
                    CASE WHEN a.sw_finalizado = '0' OR a.sw_finalizado is NULL\
                    THEN (\
                        CASE \
                            WHEN a.sw_pendiente = '0' OR a.sw_pendiente is NULL OR a.sw_pendiente = '1' THEN(\
                                CASE WHEN TO_CHAR(a.fecha_minima_entrega,'YYYY-MM-DD') <= TO_CHAR(now(),'YYYY-MM-DD')\
                                and TO_CHAR(now(),'YYYY-MM-DD') <= TO_CHAR(a.fecha_maxima_entrega,'YYYY-MM-DD') THEN '0'\
                                    WHEN TO_CHAR(now(),'YYYY-MM-DD') > TO_CHAR(a.fecha_maxima_entrega,'YYYY-MM-DD') THEN '1'\
                                    ELSE '2' END\
                                )\
                            WHEN a.sw_pendiente = '2' THEN '4' END\
                        )\
                    WHEN a.sw_finalizado = '1'\
                    THEN (\
                        CASE \
                            WHEN a.sw_pendiente = '0' OR a.sw_pendiente is NULL THEN '3' \
                            WHEN a.sw_pendiente = '1' THEN '3' \
                            WHEN a.sw_pendiente = '2' THEN '4' END\
                        ) \
                    END ) ELSE '5' END ) \n\
                    WHEN (\
                        SELECT count(distinct(usuario_id)) as usuario_id \
                        FROM hc_dispensacion_medicamentos_tmp \n\
                        WHERE evolucion_id = a.evolucion_id) = 0 THEN (\
                    CASE WHEN a.sw_finalizado = '0' OR a.sw_finalizado is NULL\
                    THEN (\
                        CASE \
                            WHEN a.sw_pendiente = '0' OR a.sw_pendiente is NULL OR a.sw_pendiente = '1' THEN(\
                                CASE WHEN TO_CHAR(a.fecha_minima_entrega,'YYYY-MM-DD') <= TO_CHAR(now(),'YYYY-MM-DD')\
                                and TO_CHAR(now(),'YYYY-MM-DD') <= TO_CHAR(a.fecha_maxima_entrega,'YYYY-MM-DD') THEN '0'\
                                    WHEN TO_CHAR(now(),'YYYY-MM-DD') > TO_CHAR(a.fecha_maxima_entrega,'YYYY-MM-DD') THEN '1'\
                                    ELSE '2' END\
                                )\
                            WHEN a.sw_pendiente = '2' THEN '4' END\
                        )\
                    WHEN a.sw_finalizado = '1'\
                    THEN (\
                        CASE \
                            WHEN a.sw_pendiente = '0' OR a.sw_pendiente is NULL THEN '3' \
                            WHEN a.sw_pendiente = '1' THEN '3' \
                            WHEN a.sw_pendiente = '2' THEN '4' END\
                        ) \
                    END ) END  AS estado_entrega"),

            knex.raw("CASE WHEN (\
                                SELECT count(distinct(usuario_id)) as usuario_id \
                                FROM hc_dispensacion_medicamentos_tmp \
                                WHERE evolucion_id = a.evolucion_id) = 1 THEN ( \n\
                    CASE WHEN (\
                                SELECT count(distinct(usuario_id)) as usuario_id \
                                FROM hc_dispensacion_medicamentos_tmp \n\
                                WHERE evolucion_id = a.evolucion_id and usuario_id = " + obj.usuarioId + ") = 1 THEN (\
                    CASE WHEN a.sw_finalizado = '0' OR a.sw_finalizado is NULL\
                        THEN (\
                            CASE \
                                WHEN a.sw_pendiente = '0' OR a.sw_pendiente is NULL  OR a.sw_pendiente = '1' THEN(\
                                    CASE WHEN TO_CHAR(a.fecha_minima_entrega,'YYYY-MM-DD') <= TO_CHAR(now(),'YYYY-MM-DD')\
                                    and TO_CHAR(now(),'YYYY-MM-DD') <= TO_CHAR(a.fecha_maxima_entrega,'YYYY-MM-DD') THEN 'Activa'\
                                    WHEN TO_CHAR(now(),'YYYY-MM-DD') > TO_CHAR(a.fecha_maxima_entrega,'YYYY-MM-DD') THEN 'Refrendar'\
                                    ELSE 'Falta ' || EXTRACT(DAY FROM  a.fecha_minima_entrega - timestamp 'now()')+1 || ' Dias' END\
                                    )\
                                WHEN a.sw_pendiente = '2' THEN 'Todo pendiente' END\
                            ) \
                    WHEN a.sw_finalizado = '1'\
                        THEN (\
                            CASE \
                                WHEN a.sw_pendiente = '0' OR a.sw_pendiente is NULL THEN 'Tto finalizo' \
                                WHEN a.sw_pendiente = '1' THEN 'Tratamiento finalizado' \
                                WHEN a.sw_pendiente = '2' THEN 'Todo pendiente' END\
                            ) \
                    END ) ELSE (SELECT nombre FROM system_usuarios WHERE usuario_id = (\
                                            SELECT distinct(usuario_id) as usuario_id \
                                            FROM hc_dispensacion_medicamentos_tmp \n\
                                            WHERE evolucion_id = a.evolucion_id )) END )\n\
                    WHEN (\
                            SELECT count(distinct(usuario_id)) as usuario_id \
                            FROM hc_dispensacion_medicamentos_tmp \n\
                            WHERE evolucion_id = a.evolucion_id) = 0 THEN (\n\
                        CASE WHEN a.sw_finalizado = '0' OR a.sw_finalizado is NULL\
                        THEN (\
                            CASE \
                                WHEN a.sw_pendiente = '0' OR a.sw_pendiente is NULL  OR a.sw_pendiente = '1' THEN(\
                                    CASE WHEN TO_CHAR(a.fecha_minima_entrega,'YYYY-MM-DD') <= TO_CHAR(now(),'YYYY-MM-DD')\
                                    and TO_CHAR(now(),'YYYY-MM-DD') <= TO_CHAR(a.fecha_maxima_entrega,'YYYY-MM-DD') THEN 'Activa'\
                                    WHEN TO_CHAR(now(),'YYYY-MM-DD') > TO_CHAR(a.fecha_maxima_entrega,'YYYY-MM-DD') THEN 'Refrendar'\
                                    ELSE 'Falta ' || EXTRACT(DAY FROM  a.fecha_minima_entrega - timestamp 'now()')+1 || ' Dias' END\
                                    )\
                                WHEN a.sw_pendiente = '2' THEN 'Todo pendiente' END\
                            ) \
                    WHEN a.sw_finalizado = '1'\
                        THEN (\
                            CASE \
                                WHEN a.sw_pendiente = '0' OR a.sw_pendiente is NULL THEN 'Tto finalizo' \
                                WHEN a.sw_pendiente = '1' THEN 'Tto finalizo' \
                                WHEN a.sw_pendiente = '2' THEN 'Todo pendiente' END\
                            ) \
                    END ) END  AS descripcion_estado_entrega"),
            "k.descripcion as farmacianame",
            "a.sw_pendiente as sw_estado"
        ];

        var subQuery = knex.select(colSubQuery)
            .from("dispensacion_estados AS a")
            .innerJoin("pacientes AS b",
                function () {
                    this.on("a.tipo_id_paciente", "b.tipo_id_paciente")
                        .on("a.paciente_id", "b.paciente_id");
                }).leftJoin("inv_tipos_bloqueos AS f",
                    function () {
                        this.on("b.tipo_bloqueo_id", "f.tipo_bloqueo_id")
                            .on(knex.raw("f.estado='1'"));
                    }).leftJoin("medico_formula AS e",
                        function () {
                            this.on("a.medico_id", "e.tercero_id")
                                .on("a.evolucion_id", "e.evolucion_id");
                        }).innerJoin("eps_afiliados AS g",
                            function () {
                                this.on("g.afiliado_tipo_id", "b.tipo_id_paciente")
                                    .on("g.afiliado_id", "b.paciente_id");
                            }).join("planes_rangos AS h",
                                function () {
                                    this.on("g.plan_atencion", "h.plan_id")
                                        .on("g.tipo_afiliado_atencion", "h.tipo_afiliado_id")
                                        .on("g.rango_afiliado_atencion", "h.rango");
                                }).innerJoin("planes AS i",
                                    function () {
                                        this.on("h.plan_id", "i.plan_id");
                                    }).innerJoin("domicilios_formula AS j",
                                        function () {
                                            this.on("j.formula_id", "a.formula_id");
                                        }).innerJoin("centros_utilidad AS k",
                                            function () {
                                                this.on("k.centro_utilidad", "j.farmacia_id")
                                                    .on(knex.raw("k.empresa_id = 'FD'"))
                                            }).where(function () {
                                                this.andWhere(knex.raw("j.bodega = '" + obj.bodegaId + "'"))
                                                    .andWhere(knex.raw("j.farmacia_id = '" + obj.centroUtilidadId + "'"))
                                            }).where(function () {
                                                if (obj.filtroBusqueda !== '') {
                                                    this.andWhere(knex.raw("a.paciente_id = '" + obj.filtroBusqueda + "'"));
                                                    this.andWhere(knex.raw("a.tipo_id_paciente = '" + obj.tipoBusqueda + "'"));
                                                } else {
                                                    this.andWhere(knex.raw("a.fecha_entrega between '" + obj.fechaInicial + "' and '" + obj.fechaFinal + "'"));
                                                }

                                            });
        subQuery.orderBy('j.estado');

        console.log("Query de listarFormulasDomicilios", subQuery.toString());
        let result = await this.Glb.builderSelectResponse(subQuery);
        return this.Glb.checkQueryAll(result);


    }

    async cancelarDomicilioJustify(obj, transaccion = null) {

        var tabla = (obj.domicilio == true) ? 'domicilios_formula' : 'citas_formula';
        var query = knex(tabla)
            .where('paciente_id', obj.pacienteId)
            // .andWhere('formula_id', obj.formula_id)
            .andWhere('evolucion_id', obj.evolucion_id)
            .andWhere('estado', '0')
            .update({ 'observacion': obj.observacion, 'estado': '1', 'usuario_cancelar': (obj.usuario_id) });

        if (transaccion) query.transacting(transaccion);

        console.log("\n\nQuery de cancelarDomicilioJustify ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al cancelar el domicilio', null, null, transaccion);
    }

    async inactivarPendientesFarmaciaApoyo(obj, transaccion = null) {

        var sql = `UPDATE pendientes_farmacias_apoyo
               SET estado = '0',
               usuario_id = :2,
               fecha_actualizacion = now()
               WHERE evolucion_id = :1
               and estado = '1'
               and tipo_formula = '0'`;

        var query = knex.raw(sql, { 1: obj.filtroBusqueda, 2: obj.usuarioId });

        console.log("Query de inactivarPendientesFarmaciaApoyo", query.toString());
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        console.log("result en inactivarPendientesFarmaciaApoyo >> ", result);

        return this.Glb.query({ result, transaccion });

    }


    async asignarPendientesFarmaciaApoyo(obj, transaccion = null) {
        var evolucion = obj.filtroBusqueda;
        var empresa_id = obj.empresa_id;
        var centro_utilidad = obj.centro_utilidad;
        var bodega = obj.bodega;
        var usuario_id = obj.usuarioId;
        var farmaciaApoyo = obj.farmaciaApoyo;

        var sql = `insert into
            pendientes_farmacias_apoyo (
            evolucion_id,
            farmacia_apoyo,
            empresa_id,
            centro_utilidad,
            bodega,
            usuario_id
            )
        values
            (
                ${evolucion},
                ${farmaciaApoyo},
                '${empresa_id}',
                '${centro_utilidad}',
                '${bodega}',
                ${usuario_id}
            ) RETURNING (select a.descripcion from farmacias_apoyo as a where a.id =  farmacia_apoyo)`;

        const query = knex.raw(sql);

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de asignarPendientesFarmaciaApoyo ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al asignar la farmacia.', null, null, transaccion);
    }

    async obtenerBodegasFD(obj) {

        var columnas = [
            knex.raw('centro_utilidad'),
            knex.raw('bodega'),
            knex.raw('descripcion')
        ];

        var query = knex.select(columnas)
            .from('bodegas')
            .where('empresa_id', 'FD')
            .andWhere('estado', '1');

        console.log("\n\nQuery de obtenerBodegasFD ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al obtener las bodegas de farmacias', null, null);
    }

    async actualizarDespachoMedicamentoEvento(obj, transaccion = null) {
        var query = knex("hc_despacho_medicamentos_eventos")
            .where({
                tipo_id_paciente: obj.tipoPacienteId,
                paciente_id: obj.pacienteId,
                evolucion_id: obj.evolucion_id,
                sw_estado: '1'
            })
            .update({ sw_estado: '0' });

        if (transaccion) query.transacting(transaccion);

        console.log("\n\nQuery de actualizarDespachoMedicamentoEvento ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error alactualizar el evento del despacho del medicamento', null, null, transaccion);

    }

    async insertarDespachoMedicamentoEvento(parametro, transaccion = null) {
        var query = knex('hc_despacho_medicamentos_eventos')
            .returning("hc_despacho_evento")
            .insert({
                hc_despacho_evento: knex.raw("nextval('hc_despacho_medicamentos_eventos_hc_despacho_evento_seq')"),
                tipo_id_paciente: parametro.tipoPacienteId,
                paciente_id: parametro.pacienteId,
                evolucion_id: parametro.evolucion_id,
                observacion: parametro.observacion,
                fecha_evento: parametro.fecha,
                fecha_registro: 'now()',
                usuario_id: parametro.usuario
            });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de insertarDespachoMedicamentoEvento ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el evento del despacho del medicamento', null, null, transaccion);
    }


    async consultarMedicamentosPendientesEvento(parametro, transaccion = null) {

        var columnas = [knex.raw("SUM(numero_unidades) as total"),
            "codigo_medicamento",
            "fecha_registro",
        knex.raw("fc_descripcion_producto_alterno(codigo_medicamento) as descripcion_prod")
        ];
        var colSubQuery = ["codigo_medicamento",
            "fecha_registro",
            knex.raw("SUM(cantidad) as numero_unidades")
        ];

        var subQuery = knex.select(colSubQuery)
            .from('hc_pendientes_por_dispensar')
            .where('evolucion_id', parametro.evolucion_id)
            .andWhere('sw_estado', '0')
            .groupBy('codigo_medicamento', 'fecha_registro').as("A");


        var query = knex.select(columnas).from(subQuery).groupBy('codigo_medicamento', 'fecha_registro');

        if (transaccion) query.transacting(transaccion);

        console.log("Query de consultarPendientesMedicamento", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al consultar el evento del despacho del medicamento', null, null, transaccion);
    }

    async insertarDespachoMedicamentoEventoDetalle(sql, parametro, hcDespachoEventoId, fin, transaccion = null) {

        if (fin == false) {
            sql += `INSERT INTO
            hc_despacho_medicamentos_eventos_d(
                hc_despacho_evento_d,
                hc_despacho_evento,
                codigo_medicamento,
                cantidad
            )
            VALUES
                (${knex.raw("DEFAULT")},
                ${hcDespachoEventoId},
                ${parametro.codigo_medicamento},
                ${parametro.tota});\n`

            return sql
        } else {
            const query = knex.raw(sql);
            if (transaccion) query.transacting(transaccion);
            console.log("\n\nQuery de insertarDespachoMedicamentoEventoDetalle ->   ", query.toString());
            let result = await this.Glb.builderSelectResponse(query, true, transaccion);
            return this.Glb.checkQueryAll(result, 'Error al insertar el detalle del evento del despacho del medicamento', null, null, transaccion);
        }
    }

    async actualizarFechaMinimaMaxima(obj, transaccion = null) {

        var parametros;
        if (obj.numero_entrega === 0) {
            parametros = {
                fecha_entrega: obj.fechaEntrega,
                fecha_minima_entrega: obj.fechaMinima,
                fecha_maxima_entrega: obj.fechaMaxima
            };
        } else {
            parametros = {
                fecha_entrega: obj.fechaEntrega,
                fecha_minima_entrega: obj.fechaMinima,
                fecha_maxima_entrega: obj.fechaMaxima,
                numero_entrega_actual: obj.numero_entrega
            };
        }

        var query = knex('dispensacion_estados')
            .where('evolucion_id', obj.evolucion_id)
            .update(parametros);

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de actualizarFechaMinimaMaxima -> ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizarla fecha minima', null, null, transaccion);

    }

    async obtenerCabeceraFormula(obj) {
        // console.log("DispensacionHcModel.prototype.obtenerCabeceraFormula ***************************************");

        var colQuery = ["ca.evolucion_id",
            "ca.numero_formula",
            "ca.tipo_id_paciente",
            "ca.paciente_id",
            "ca.fecha_registro",
            "ca.fecha_finalizacion",
            "ca.fecha_formulacion",
            "ca.apellidos",
            "ca.nombres",
            "ca.nombre_paciente",
            "ca.edad",
            "ca.sexo",
            "ca.residencia_direccion",
            "ca.residencia_telefono",
            "ca.plan_id",
            "ca.plan_descripcion",
            "ca.tipo_bloqueo_id",
            "ca.bloqueo",
            "ca.tipo_formula",
            "ca.numero_recetario",
            "ca.descripcion_tipo_formula",
            "ca.direccion_domicilio",
            "ca.telefono_domicilio",
            "ca.observacion_domicilio",
            "ca.direccion",
            knex.raw("CASE WHEN ca.nombre is null  \
        THEN (SELECT sys.nombre   \
            FROM system_usuarios sys   \
            WHERE sys.usuario_id =(SELECT distinct(usuario_id) FROM hc_pendientes_por_dispensar WHERE evolucion_id = " + obj.evolucion_id + " limit 1))  \
        ELSE ca.nombre END  AS nombre"),
            "ca.descripcion_bodega",
            "ca.celular_telefono"
        ];

        var colSubQueryNombreE = ["a.evolucion_id",
            "b.bodegas_doc_id as bodegas_doc_id",
            "b.numeracion as numeracion"
        ];

        var subQueryNombreE = knex.select(colSubQueryNombreE)
            .from("dispensacion_estados AS a")
            .innerJoin("hc_formulacion_despachos_medicamentos AS b",
                function () {
                    this.on("a.evolucion_id", "b.evolucion_id");
                })
            .union(function () {
                this.select(colSubQueryNombreE)
                    .from("dispensacion_estados AS a")
                    .leftJoin("hc_formulacion_despachos_medicamentos_pendientes AS b",
                        function () {
                            this.on("a.evolucion_id", "b.evolucion_id");
                        });

            }).as("union_entrega");

        var subQueryNombreD = knex.select(["union_entrega.evolucion_id",
            "union_entrega.bodegas_doc_id as bodegas_doc_id",
            "union_entrega.numeracion as numeracion"
        ]).from(subQueryNombreE).where("union_entrega.evolucion_id", obj.evolucion_id).as("entrega");

        var subQueryNombreC = knex.select([knex.raw("distinct(bod.usuario_id) as usuario_id"), "bod.fecha_registro"])
            .from("bodegas_documentos AS bod")
            .innerJoin(subQueryNombreD, function () {
                this.on("entrega.bodegas_doc_id", "bod.bodegas_doc_id")
                    .on("entrega.numeracion", "bod.numeracion");
            }).unionAll(function () {
                this.select([knex.raw("distinct(p.usuario_id)as usuario_id"), "p.fecha_pendiente"])
                    .from("hc_pendientes_por_dispensar AS p")
                    .where("p.evolucion_id", obj.evolucion_id)
                    .andWhere("p.bodegas_doc_id", "is", null)
                    .andWhere("p.numeracion", "is", null);

            }).as("todo");

        var fachaMax = knex.raw();

        var subQueryNombreB = knex.select("todo.usuario_id")
            .from(subQueryNombreC)
            //            .where(knex.raw("todo.fecha_registro ilike '%'||(SELECT fecha_ultima_entrega FROM dispensacion_estados WHERE evolucion_id = " + obj.evolucion_id + " )||'%' limit 1"));
            .where(knex.raw("to_char(todo.fecha_registro,'YYYY-DD-MM') =  to_char((select max(ttt.fecha_ultima_entrega) from (SELECT fecha_ultima_entrega FROM dispensacion_estados WHERE evolucion_id = " + obj.evolucion_id + "   union\
        all\
        select\
            p.fecha_pendiente as fecha_ultima_entrega\
        from\
            hc_pendientes_por_dispensar as p\
        where\
            p.evolucion_id = " + obj.evolucion_id + "\
            and p.bodegas_doc_id is null\
            and p.numeracion is null) as ttt),'YYYY-DD-MM') limit 1"));


        var subQueryNombre = knex.select("nombre")
            .from("system_usuarios")
            .where("usuario_id", subQueryNombreB).as("nombre");


        var colSubQuery = [knex.raw("distinct ON(a.evolucion_id) a.evolucion_id"),
            "a.numero_formula",
            "a.tipo_id_paciente",
            "a.paciente_id",
        knex.raw("to_char(a.fecha_registro,'YYYY-MM-DD') as fecha_registro"),
        knex.raw("to_char(a.fecha_finalizacion,'YYYY-MM-DD') as fecha_finalizacion"),
        knex.raw("to_char(a.fecha_formulacion,'YYYY-MM-DD') as fecha_formulacion"),
        knex.raw("b.primer_apellido ||' '|| b.segundo_apellido AS apellidos"),
        knex.raw("b.primer_nombre||' '||b.segundo_nombre AS nombres"),
        knex.raw("b.primer_nombre||' '||b.primer_apellido AS nombre_paciente"),
        knex.raw("edad(b.fecha_nacimiento) as edad"),
            "b.sexo_id as sexo",
            "b.residencia_direccion",
            "b.residencia_telefono",
            "b.celular_telefono",
            "e.plan_id",
            "e.plan_descripcion",
            "g.tipo_bloqueo_id",
            "g.descripcion AS bloqueo",
            "h.tipo_formula",
            "h.numero_recetario",
            "i.descripcion_tipo_formula",
            "df.direccion_domicilio",
            "df.telefono_domicilio",
            "df.observacion as observacion_domicilio",
        // knex.raw(`coalesce(df.direccion_domicilio, de.direccion) as direccion`),
        // knex.raw(`case when df.direccion_domicilio is not null then df.direccion_domicilio else (select
        //         ubicacion
        //     from
        //         bodegas b
        //     where
        //         empresa_id = de.empresa_id
        //         and centro_utilidad = de.centro_utilidad
        //         and bodega = de.bodega) end as direccion`),
        knex.raw(`case when df.direccion_domicilio is not null then df.direccion_domicilio else bdgs.ubicacion end as direccion`),
        // subQueryNombre
        knex.raw("query_nombre.nombre as nombre"),
            "bdgs.descripcion as descripcion_bodega"

        ];

        let queryDomicilios = knex.column(["de.evolucion_id", "df.direccion_domicilio", "df.telefono_domicilio", knex.raw("upper(df.observacion) as observacion_domicilio")]).select()
            .from("dispensacion_estados as de")
            .leftJoin("domicilios_formula AS df", function () {
                this.on("de.formula_id", "df.formula_id").on(knex.raw("(df.estado = '0' or df.estado = '3')"));
            })
            .where("de.evolucion_id", obj.evolucion_id).as("df").limit('1');

        var subQuery = knex.select(colSubQuery)
            .from("hc_formulacion_antecedentes AS a")
            .innerJoin("hc_evoluciones AS h", function () {
                this.on("a.evolucion_id", "h.evolucion_id");
            })
            .innerJoin("pacientes AS b", function () {
                this.on("a.tipo_id_paciente", "b.tipo_id_paciente")
                    .on("a.paciente_id", "b.paciente_id");
            })
            .innerJoin("dispensacion_estados as de", function () {
                this.on("de.evolucion_id", "h.evolucion_id")
            })
            .leftJoin("eps_afiliados AS c", function () {
                this.on("b.tipo_id_paciente", "c.afiliado_tipo_id")
                    .on("b.paciente_id", "c.afiliado_id");
            })
            .leftJoin("domicilios_formula AS df", function () {
                // this.on("df.evolucion_id", obj.evolucion_id)
                this.on(knex.raw(`df.evolucion_id = ${obj.evolucion_id}`))
                // .on(knex.raw("(df.estado = '0' or df.estado = '3')"));
            })
            .innerJoin("planes_rangos AS d", function () {
                this.on("c.plan_atencion", "d.plan_id")
                    .on("c.tipo_afiliado_atencion", "d.tipo_afiliado_id")
                    .on("c.rango_afiliado_atencion", "d.rango");
            })
            .innerJoin("planes AS e", function () {
                this.on("d.plan_id", "e.plan_id");
            })
            .innerJoin("inv_tipos_bloqueos AS g", function () {
                this.on("b.tipo_bloqueo_id", "g.tipo_bloqueo_id");
            })
            .leftJoin("esm_tipos_formulas AS i", function () {
                this.on("h.tipo_formula", "i.tipo_formula_id");

            })
            .leftJoin("bodegas AS bdgs", function () {
                this.on("bdgs.empresa_id", "de.empresa_id")
                    .on("bdgs.centro_utilidad", "de.centro_utilidad")
                    .on("bdgs.bodega", "de.bodega")
            })
            .leftJoin(knex.raw(`(select
        *
    from
        (
            select
                hfdm.evolucion_id,
                su.nombre,
                bd.fecha_registro
            from
                hc_formulacion_despachos_medicamentos hfdm
                inner join bodegas_documentos bd on bd.numeracion = hfdm.numeracion
                and bd.bodegas_doc_id = hfdm.bodegas_doc_id
                inner join system_usuarios su on su.usuario_id = bd.usuario_id
            where
                hfdm.evolucion_id = '${obj.evolucion_id}'
            union
            select
                hfdmp.evolucion_id,
                su.nombre,
                bd.fecha_registro
            from
                hc_formulacion_despachos_medicamentos_pendientes hfdmp
                inner join bodegas_documentos bd on bd.numeracion = hfdmp.numeracion
                and bd.bodegas_doc_id = hfdmp.bodegas_doc_id
                inner join system_usuarios su on su.usuario_id = bd.usuario_id
            where
                hfdmp.evolucion_id = '${obj.evolucion_id}'
        ) as x
    order by
        fecha_registro desc
    limit
        1
    ) as query_nombre`), function () {
                this.on("a.evolucion_id", "query_nombre.evolucion_id")
            })
            .where(function () {
                this.where("a.evolucion_id", obj.evolucion_id)
                    .andWhere("a.sw_formulado", '1')
                    .andWhere("g.estado", '1');
                if (obj.pacienteId) {
                    this.andWhere("a.tipo_id_paciente", obj.tipoPacienteId)
                        .andWhere("a.paciente_id", obj.pacienteId);
                }
            }).as("ca");

        var query = knex.select(colQuery).from(subQuery);

        console.log("Query de obtenerCabeceraFormula >>> ", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Consulta Cabecera F sin resultados');
    }

    async profesionalFormula(obj) {
        var columnas = ["hc.medico_id",
            "pro.nombre",
            "pro.tipo_id_tercero",
            "pro.tercero_id",
            "tipos.descripcion"
        ];

        var query = knex.select(columnas)
            .from('hc_formulacion_antecedentes as hc')
            .leftJoin('profesionales_usuarios AS usu', function () {
                //                this.on("hc.medico_id", "usu.usuario_id");
                this.on(knex.raw("CAST(hc.medico_id AS numeric) = usu.usuario_id"));
            }).leftJoin('profesionales AS pro', function () {
                this.on("usu.tipo_tercero_id", "pro.tipo_id_tercero")
                    .on("usu.tercero_id", "pro.tercero_id");
            }).leftJoin('tipos_profesionales AS tipos', function () {
                this.on("pro.tipo_profesional", "tipos.tipo_profesional");
            })
            .where('hc.evolucion_id', obj.evolucion_id);

        console.log("Query de profesionalFormula >>> ", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'No se pudo encontrar el profesional');

    }

    async listarMedicamentosPendientesDispensados(obj){

        var columnas = [
            "d.bodegas_doc_id",
            "d.numeracion",
            "dd.codigo_producto",
            knex.raw("round(dd.cantidad) as numero_unidades"),
            knex.raw("TO_CHAR(dd.fecha_vencimiento,'YYYY-MM-DD') AS fecha_vencimiento"),
            "dd.lote",
            knex.raw("fc_descripcion_producto_alterno(dd.codigo_producto) as descripcion_prod"),
            "dd.sw_pactado",
            knex.raw("fc_descripcion_producto_molecula(dd.codigo_producto) as molecula"),
            "dd.total_costo",
            knex.raw("to_char(d.fecha_registro,'YYYY-mm-dd') as fecha_entrega"),
            knex.raw("'1' as pendiente_dispensado"),
            knex.raw("TO_CHAR((select fecha_registro as fecha_entrega \
                                FROM hc_pendientes_por_dispensar  AS e \
                               WHERE e.evolucion_id  = " + obj.evolucion_id + " and sw_estado='1' limit 1),'YYYY-MM-DD') as fecha_pendiente")];



        var query = knex.select(columnas)
            .from('hc_formulacion_despachos_medicamentos_pendientes as tmp')
            .innerJoin('bodegas_documentos as d',
                function () {
                    this.on("tmp.bodegas_doc_id", "d.bodegas_doc_id")
                        .on("tmp.numeracion", "d.numeracion");
                }).innerJoin('bodegas_documentos_d AS dd', function () {
                    this.on("d.bodegas_doc_id", "dd.bodegas_doc_id")
                        .on("d.numeracion", "dd.numeracion");
                }).leftJoin("medicamentos_entrega_anulados AS mea", function () {
                    this.on("d.bodegas_doc_id", "mea.bodegas_doc_id")
                        .on("d.numeracion", "mea.numeracion")
                        .on("mea.codigo_producto", "dd.codigo_producto")
                        .on("mea.lote", "dd.lote")
                })
            .where('tmp.evolucion_id', obj.evolucion_id).andWhere("d.todo_pendiente", "!=", 1)
            .andWhere(knex.raw("mea.numeracion is null"))
            .orderBy("descripcion_prod", "asc");;

        console.log("Query de listarMedicamentosPendientesDispensados >>> ", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);

    }
    async listarUltimaDispensacionFormula_Farmacia_Apoyo(obj) {
        var colSubQueryD = ["dd.codigo_producto",
            "dd.cantidad as cantidad_entrega",
            "dd.fecha_vencimiento",
            "dd.lote",
            knex.raw("fc_descripcion_producto_alterno(dd.codigo_producto) as descripcion_prod"),
            "dd.sw_pactado",
            knex.raw("fc_descripcion_producto_molecula(dd.codigo_producto) as molecula"),
            "dd.total_costo",
            knex.raw("'1' as pendiente_dispensado"),
            knex.raw("(select fecha_registro as fecha_entrega from hc_pendientes_por_dispensar  AS e where e.evolucion_id  = " + obj.evolucion_id + " and sw_estado='1' limit 1) as fecha_pendiente"),
            "d.usuario_id",
            "sys.nombre",
            "sys.descripcion",
            knex.raw("'dispensacion_hc' as sistema"),
            "d.fecha_registro as fecha_entrega",
            knex.raw("to_char(now()- d.fecha_registro,'dd') as dias_de_entregado"),
            knex.raw("(SELECT min(hcf.fecha_registro) FROM dispensacion_estados hcf WHERE hcf.evolucion_id = " + obj.evolucion_id + " )as fecha"),
            "d.fecha_registro",
            "inv.grupo_id",
            "d.numero_entrega_actual"
        ];

        var colSubQueryC = [
            "a.codigo_producto",
            "a.cantidad_entrega as numero_unidades",
            knex.raw("TO_CHAR(a.fecha_vencimiento,'YYYY-MM-DD')AS fecha_vencimiento"),
            "a.lote",
            "a.descripcion_prod",
            knex.raw("fc_descripcion_producto_alterno(a.codigo_producto) as molecula"),
            "a.usuario_id",
            "a.nombre",
            "a.descripcion",
            "a.sw_pactado",
            "a.total_costo",
            "a.fecha",
            "a.numero_entrega_actual as entrega",
            knex.raw("'hc_dispensaciontodo' as sistema"),
            "a.dias_de_entregado",
            "a.fecha_entrega as fecha_entrega",
            "a.grupo_id",
            knex.raw("'1' as tipo_entrega")
        ];


        var subQueryD = knex.select(colSubQueryD)
            .from("hc_formulacion_despachos_medicamentos_pendientes as tmp")
            .innerJoin("bodegas_documentos AS d", function () {
                this.on("tmp.bodegas_doc_id", "d.bodegas_doc_id")
                    .on("tmp.numeracion", "d.numeracion");
            })
            .innerJoin("bodegas_documentos_d AS dd", function () {
                this.on("d.bodegas_doc_id", "dd.bodegas_doc_id")
                    .on("d.numeracion", "dd.numeracion");
            })
            .innerJoin("system_usuarios AS sys", function () {
                this.on("d.usuario_id", "sys.usuario_id");
            })
            .innerJoin("inventarios_productos AS inv", function () {
                this.on("dd.codigo_producto", "inv.codigo_producto");
            })
            .where(function () {
                this.where("tmp.evolucion_id", obj.evolucion_id)
                    .andWhere(knex.raw("d.todo_pendiente != '1'"));

            }).as("a");

        var subQuery = knex.select(colSubQueryC)
            .from(subQueryD)
            .where("a.fecha_entrega", knex.select(knex.raw("distinct(max(d2.fecha_registro))"))
                .from("hc_formulacion_despachos_medicamentos_pendientes AS tmp2")
                .innerJoin("bodegas_documentos AS d2", function () {
                    this.on("tmp2.bodegas_doc_id", "d2.bodegas_doc_id")
                        .on("tmp2.numeracion", "d2.numeracion");
                })
                .where("tmp2.evolucion_id", obj.evolucion_id)
                .andWhere(knex.raw("d2.todo_pendiente != '1'"))
            ).as("entrega");

        var colQuery = ["entrega.codigo_producto",
            knex.raw("round(entrega.numero_unidades)as numero_unidades"),
            "entrega.fecha_vencimiento",
            "entrega.lote",
            "entrega.descripcion_prod",
            "entrega.molecula",
            "entrega.usuario_id",
            "entrega.nombre",
            "entrega.descripcion",
            "entrega.sw_pactado",
            "entrega.total_costo",
            "entrega.fecha",
            knex.raw("case when entrega.entrega = 0 then 'Pendientes'  \
            else ' No.'||entrega.entrega  \
            end as entrega"),
            "entrega.sistema",
            "entrega.dias_de_entregado",
            knex.raw("to_char(entrega.fecha_entrega, 'YYYY-MM-DD')as fecha_entrega"),
            "entrega.grupo_id",
            "entrega.tipo_entrega"
        ];

        var query = knex.column(colQuery)
            .from(subQuery)
            .where(knex.raw("to_char(entrega.fecha_entrega,'YYYY-MM-DD') =  to_char((SELECT fecha_ultima_entrega FROM dispensacion_estados WHERE evolucion_id = " + obj.evolucion_id + "),'YYYY-MM-DD')"));

        console.log("Query de listarUltimaDispensacionFormula_Farmacia_Apoyo >>> ", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);

    }

    async listarUltimaDispensacionFormula(obj) {
        obj.omitirAnulados = ('omitirAnulados' in obj) ? obj.omitirAnulados : true;

        var colQueryTodo = [
            "todo.consecutivo",
            "todo.codigo_producto",
            "todo.numero_unidades",
            "todo.fecha_vencimiento AS fecha_vencimiento",
            "todo.lote",
            "todo.descripcion_prod",
            knex.raw("fc_descripcion_producto_alterno(todo.codigo_producto) as molecula"),
            "todo.usuario_id",
            "todo.nombre",
            "todo.descripcion",
            "todo.sw_pactado",
            "todo.total_costo",
            "todo.fecha",
            "todo.entrega",
            knex.raw("'hc_dispensaciontodo' as sistema"),
            "todo.dias_de_entregado",
            "todo.fecha_entrega as fecha_entrega",
            "todo.grupo_id",
            "todo.tipo_entrega",
            "todo.bodegas_doc_id",
            "todo.numeracion",
            "todo.fecha_documento",
            "todo.codigo_formulado"
        ];

        var colSubQuery = [
            "k.consecutivo",
            "k.codigo_producto",
            "k.numero_unidades",
            knex.raw("TO_CHAR(k.fecha_vencimiento,'YYYY-MM-DD')AS fecha_vencimiento"),
            "k.lote",
            "k.descripcion_prod",
            knex.raw("fc_descripcion_producto_alterno(k.codigo_producto) as molecula"),
            "k.usuario_id",
            "k.nombre",
            "k.descripcion",
            "k.sw_pactado",
            "k.total_costo",
            "k.fecha",
            "k.grupo_id",
            "k.numero_entrega_actual as entrega",
            "k.sistema",
            "k.dias_de_entregado",
            "k.fecha_entrega as fecha_entrega",
            "k.tipo_entrega",
            "k.bodegas_doc_id",
            "k.numeracion",
            "k.fecha_documento",
            "k.codigo_formulado"
        ];

        var colSubQueryA = [
            "dd.consecutivo",
            "dd.codigo_producto",
            "dd.cantidad as numero_unidades",
            "dd.fecha_vencimiento",
            "dd.lote",
            "dd.sw_pactado",
            "dd.total_costo",
            knex.raw("fc_descripcion_producto_alterno(dd.codigo_producto) as descripcion_prod"),
            "sys.usuario_id",
            "sys.nombre",
            "sys.descripcion",
            knex.raw("'dispensacion_hc' as sistema"),
            knex.raw("d.fecha_registro as fecha_entrega"),
            knex.raw("to_char(now()- d.fecha_registro,'dd') as dias_de_entregado"),
            knex.raw("(SELECT min(hcf.fecha_formulacion) FROM hc_formulacion_antecedentes hcf  WHERE hcf.evolucion_id = " + obj.evolucion_id + ")as fecha"),
            "d.fecha_registro",
            "inv.grupo_id",
            "d.numero_entrega_actual",
            knex.raw("'1' as tipo_entrega"),
            "hc.bodegas_doc_id",
            "hc.numeracion",
            "d.fecha_registro as fecha_documento",
            "dd.codigo_formulado"
        ];
        var colSubQueryB = [
            "dd.consecutivo",
            "dd.codigo_producto",
            "dd.cantidad as numero_unidades",
            "dd.fecha_vencimiento",
            "dd.lote",
            "dd.sw_pactado",
            "dd.total_costo",
            knex.raw("fc_descripcion_producto_alterno(dd.codigo_producto) as descripcion_prod"),
            "sys.usuario_id",
            "sys.nombre",
            "sys.descripcion",
            knex.raw("'dispensacion_hc' as sistema"),
            knex.raw("d.fecha_registro as fecha_entrega"),
            knex.raw("to_char(now()- d.fecha_registro,'dd') as dias_de_entregado"),
            knex.raw("(SELECT min(hcf.fecha_formulacion) FROM hc_formulacion_antecedentes hcf  WHERE hcf.evolucion_id = " + obj.evolucion_id + ")as fecha"),
            "d.fecha_registro",
            "inv.grupo_id",
            "d.numero_entrega_actual",
            knex.raw("'0' as tipo_entrega"),

            "hc.bodegas_doc_id",
            "hc.numeracion",
            "d.fecha_registro as fecha_documento",
            "dd.codigo_formulado"
        ];
        

        var colSubQueryC = [
            "a.consecutivo",
            "a.codigo_producto",
            "a.cantidad_entrega as numero_unidades",
            knex.raw("TO_CHAR(a.fecha_vencimiento,'YYYY-MM-DD')AS fecha_vencimiento"),
            "a.lote",
            "a.descripcion_prod",
            knex.raw("fc_descripcion_producto_alterno(a.codigo_producto) as molecula"),
            "a.usuario_id",
            "a.nombre",
            "a.descripcion",
            "a.sw_pactado",
            "a.total_costo",
            "a.fecha",
            "a.numero_entrega_actual as entrega",
            knex.raw("'hc_dispensaciontodo' as sistema"),
            "a.dias_de_entregado",
            "a.fecha_entrega as fecha_entrega",
            "a.grupo_id",
            knex.raw("'1' as tipo_entrega"),
            "a.bodegas_doc_id",
            "a.numeracion",
            "a.fecha_documento",
            "a.codigo_formulado"
        ];

        //--------------------------------------------------
        // SUBQUERYS
        //--------------------------------------------------        
        //Obtiene todas las entregas de medicamentos pendiente
        let subQueryD = knex.select([
            "dd.consecutivo",
            "dd.codigo_producto",
            "dd.cantidad as cantidad_entrega",
            "dd.fecha_vencimiento",
            "dd.lote",
            knex.raw("fc_descripcion_producto_alterno(dd.codigo_producto) as descripcion_prod"),
            "dd.sw_pactado",
            knex.raw("fc_descripcion_producto_molecula(dd.codigo_producto) as molecula"),
            "dd.total_costo",
            knex.raw("'1' as pendiente_dispensado"),
            knex.raw("(select fecha_registro as fecha_entrega from hc_pendientes_por_dispensar  AS e where e.evolucion_id  = " + obj.evolucion_id + " and sw_estado='1' limit 1) as fecha_pendiente"),
            "d.usuario_id",
            "sys.nombre",
            "sys.descripcion",
            knex.raw("'dispensacion_hc' as sistema"),
            "d.fecha_registro as fecha_entrega",
            knex.raw("to_char(now()- d.fecha_registro,'dd') as dias_de_entregado"),
            knex.raw("(SELECT min(hcf.fecha_registro) FROM dispensacion_estados hcf WHERE hcf.evolucion_id = " + obj.evolucion_id + " )as fecha"),
            "d.fecha_registro",
            "inv.grupo_id",
            "d.numero_entrega_actual",
            "tmp.bodegas_doc_id",
            "tmp.numeracion",
            "d.fecha_registro as fecha_documento",
            "dd.codigo_formulado"
        ])
        .from("hc_formulacion_despachos_medicamentos_pendientes as tmp")
        .innerJoin("bodegas_documentos AS d", function () {
            this.on("tmp.bodegas_doc_id", "d.bodegas_doc_id")
                .on("tmp.numeracion", "d.numeracion");
        })
        .innerJoin("bodegas_documentos_d AS dd", function () {
            this.on("d.bodegas_doc_id", "dd.bodegas_doc_id")
                .on("d.numeracion", "dd.numeracion");
        })
        .innerJoin("system_usuarios AS sys", function () {
            this.on("d.usuario_id", "sys.usuario_id");
        })
        .innerJoin("inventarios_productos AS inv", function () {
            this.on("dd.codigo_producto", "inv.codigo_producto");
        })
        .leftJoin("medicamentos_entrega_anulados AS c", function () {
            this.on("c.bodegas_doc_id", "tmp.bodegas_doc_id")
                .on("c.numeracion", "tmp.numeracion")
                .on("dd.codigo_producto", "c.codigo_producto")
                .on("dd.lote", "c.lote")
        }) .where(function () {
            this.where("tmp.evolucion_id", obj.evolucion_id)
                .andWhere(knex.raw("d.todo_pendiente != '1'"))
            if (obj.omitirAnulados == true) {
                this.andWhere(knex.raw("c.numeracion is null "));
            }
        }).as("a");

        //--------------------------------------------------
        // UNIONNNN SUBQUERY
        //--------------------------------------------------        
        // Hace un union para obtener todas la entregas las normales como las pendeientes
        var subQueryAUnionB = knex.select(colSubQueryA)
            .from("hc_formulacion_despachos_medicamentos_pendientes as hc")
            .innerJoin("bodegas_documentos AS d", function () {
                this.on("hc.bodegas_doc_id", "d.bodegas_doc_id")
                    .on("hc.numeracion", "d.numeracion");
            })
            .innerJoin("bodegas_documentos_d AS dd", function () {
                this.on("d.bodegas_doc_id", "dd.bodegas_doc_id")
                    .on("d.numeracion", "dd.numeracion");
            })
            .innerJoin("system_usuarios AS sys", function () {
                this.on("d.usuario_id", "sys.usuario_id");
            })
            .innerJoin("inventarios_productos AS inv", function () {
                this.on("dd.codigo_producto", "inv.codigo_producto");
            }).modify(function(qb) {
                if (obj.omitirAnulados) {
                    qb.leftJoin("medicamentos_entrega_anulados AS c", function () {
                        this.on("c.bodegas_doc_id", "hc.bodegas_doc_id")
                            .on("c.numeracion", "hc.numeracion")
                            .on("dd.codigo_producto", "c.codigo_producto")
                            .on("dd.lote", "c.lote");
                    });
                }
            }).where(function () {
                this.where("hc.evolucion_id", obj.evolucion_id)
                    .andWhere("d.todo_pendiente", '1');
                    if (obj.omitirAnulados == true) {
                        this.andWhere(knex.raw("c.numeracion is null "));
                    }
            })


            .union(function () {
                this.select(colSubQueryB)
                    .from("hc_formulacion_despachos_medicamentos as hc")
                    .innerJoin("bodegas_documentos AS d", function () {
                        this.on("hc.bodegas_doc_id", "d.bodegas_doc_id")
                            .on("hc.numeracion", "d.numeracion");
                    })
                    .innerJoin("bodegas_documentos_d AS dd", function () {
                        this.on("d.bodegas_doc_id", "dd.bodegas_doc_id")
                            .on("d.numeracion", "dd.numeracion");
                    })
                    .innerJoin("system_usuarios AS sys", function () {
                        this.on("d.usuario_id", "sys.usuario_id");
                    })
                    .innerJoin("inventarios_productos AS inv", function () {
                        this.on("dd.codigo_producto", "inv.codigo_producto");
                    })
                if (obj.omitirAnulados == true) {
                    this.leftJoin("medicamentos_entrega_anulados AS c", function () {
                        this.on("c.bodegas_doc_id", "hc.bodegas_doc_id")
                            .on("c.numeracion", "hc.numeracion")
                            .on("dd.codigo_producto", "c.codigo_producto")
                            .on("dd.lote", "c.lote")
                    })
                }
                this.where(function () {
                    this.where("hc.evolucion_id", obj.evolucion_id)
                    if (obj.omitirAnulados == true) {
                        this.andWhere(knex.raw("c.numeracion is null "));
                    }
                });
            }).as("k");

        //--------------------------------------------------
        // UNIONNNN
        //--------------------------------------------------        
        var subQueryB = knex.column(colSubQuery).from(subQueryAUnionB).as("todo");
        var subQuery = knex.column(colQueryTodo)
        .from(subQueryB)
        .modify(function (qb) {
            if(!(obj.bodegasDocId && obj.numeracion))
                qb.where(knex.raw("todo.entrega = (SELECT max(numero_entrega_actual) from dispensacion_estados where evolucion_id = " + obj.evolucion_id + " )"))
        }).union(function () {
            this.select(colSubQueryC)
                .from(subQueryD)
                .where("a.fecha_entrega", knex.select(knex.raw("distinct(max(d2.fecha_registro))"))
                    .from("hc_formulacion_despachos_medicamentos_pendientes AS tmp2")
                    .innerJoin("bodegas_documentos AS d2", function () {
                        this.on("tmp2.bodegas_doc_id", "d2.bodegas_doc_id")
                            .on("tmp2.numeracion", "d2.numeracion");
                    })
                    .where("tmp2.evolucion_id", obj.evolucion_id)
                    .andWhere(knex.raw("d2.todo_pendiente != '1'"))
                );
        }).as("entrega");

        //--------------------------------------------------
        // FINALLL
        //--------------------------------------------------
        var colQuery = [
            "entrega.consecutivo",
            "entrega.codigo_producto",
            knex.raw("round(entrega.numero_unidades)as numero_unidades"),
            "entrega.fecha_vencimiento",
            "entrega.lote",
            "entrega.descripcion_prod",
            "entrega.molecula",
            "entrega.usuario_id",
            "entrega.nombre",
            "entrega.descripcion",
            "entrega.sw_pactado",
            "entrega.total_costo",
            "entrega.fecha",
            knex.raw("case when entrega.entrega = 0 then 'Pendientes'  \
                else ' No.'||entrega.entrega  \
                end as entrega"),
            "entrega.sistema",
            "entrega.dias_de_entregado",
            knex.raw("to_char(entrega.fecha_entrega, 'YYYY-MM-DD')as fecha_entrega"),
            "entrega.grupo_id",
            "entrega.tipo_entrega",
            "entrega.bodegas_doc_id",
            "entrega.numeracion",
            "entrega.fecha_documento",
            "entrega.codigo_formulado"
        ];
        var query = knex.column(colQuery)
            .from(subQuery);
            //.where(knex.raw("entrega.fecha_entrega ilike '%'||(SELECT fecha_ultima_entrega FROM dispensacion_estados WHERE evolucion_id = " + obj.evolucion_id + ")||'%'"));


        if(obj.bodegasDocId && obj.numeracion){
            query.where('entrega.bodegas_doc_id', obj.bodegasDocId)
                .where('entrega.numeracion', obj.numeracion);
        } else {
            query.where(knex.raw(`
                (entrega.bodegas_doc_id , entrega.numeracion) IN
                (
                    SELECT   bodegas_doc_id,
                            numeracion
                    FROM     (
                                SELECT     a.bodegas_doc_id ,
                                            a.numeracion,
                                            b.fecha_registro
                                FROM       hc_formulacion_despachos_medicamentos a
                                INNER JOIN bodegas_documentos b
                                ON         a.bodegas_doc_id = b.bodegas_doc_id
                                AND        a.numeracion = b.numeracion
                                WHERE      evolucion_id = ${obj.evolucion_id}
                                UNION ALL
                                SELECT     a.bodegas_doc_id ,
                                            a.numeracion ,
                                            b.fecha_registro
                                FROM       hc_formulacion_despachos_medicamentos_pendientes a
                                INNER JOIN bodegas_documentos b
                                ON         a.bodegas_doc_id = b.bodegas_doc_id
                                AND        a.numeracion = b.numeracion
                                WHERE      evolucion_id = ${obj.evolucion_id} ) x
                    ORDER BY fecha_registro DESC limit 1
                )`));
        }
            


        if (obj.ultimoDespacho) {
            query.orderBy("fecha_documento", "desc");
        }
        else {
            query.orderBy("descripcion_prod", "asc");
        }

        console.log("Query de listarUltimaDispensacionFormula >>> ", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, obj.bodegasDocId && obj.numeracion ? 'No se pudo obtener la dispensación espcifica de la formula' : null);
    }

    async firmaPaciente(obj){

        console.log("obj>>>> ", obj);

        var query = knex.select("dataurl")
            .modify(function(qb) {
                if (obj.autorizacion)
                    qb.select("pdf_autorizacion"); 
            })
            .from('firma_paciente')
            .where('evolucion_id', Number(obj.evolucion_id))
            .andWhere('bodegas_doc_id', Number(obj.bodegasDocId))
            .andWhere('numeracion', Number(obj.numeracion));

        console.log("Query de firmaPaciente >>> ", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async listarTotalDispensacionesFormula(obj) {
        var colQuery = [knex.raw("TO_CHAR(k.fecha_registro,'YYYY-MM-DD') AS fecha_registro"),
            "k.fecha",
        knex.raw("cast(k.numero_entrega_actual as text) as Entrega"),
            "k.codigo_producto",
        knex.raw("round(k.numero_unidades) as numero_unidades"),
        knex.raw("TO_CHAR(k.fecha_vencimiento,'YYYY-MM-DD') AS fecha_vencimiento"),
            "k.lote",
            "k.descripcion_prod",
            "k.usuario_id",
            "k.sistema",
            "k.dias_de_entregado",
            "k.fecha_entrega as fecha_entrega",
            "k.numeracion",
            "k.bodegas_doc_id"];

        var colSubQueryB = ["dd.codigo_producto",
            "dd.cantidad as numero_unidades",
            "dd.fecha_vencimiento",
            "dd.lote",
            "d.bodegas_doc_id",
            "d.numeracion",
            knex.raw("fc_descripcion_producto_alterno(dd.codigo_producto) as descripcion_prod"),
            "d.usuario_id",
            knex.raw("'dispensacion_hc' as sistema"),
            knex.raw("to_char(d.fecha_registro,'YYYY-mm-dd') as fecha_entrega"),
            knex.raw("to_char(now()- d.fecha_registro,'dd') as dias_de_entregado"),
            knex.raw("(\
  SELECT min(fecha_formulacion) \
  FROM hc_formulacion_antecedentes \
  WHERE evolucion_id =" + obj.evolucion_id + " \
  )as fecha"),
            "d.fecha_registro",
            "d.numero_entrega_actual"];

        var subQueryB = knex.select(colSubQueryB).from("hc_formulacion_despachos_medicamentos_pendientes AS hc")
            .innerJoin("bodegas_documentos AS d", function () {
                this.on("hc.bodegas_doc_id", "d.bodegas_doc_id");
                this.on("hc.numeracion", "d.numeracion");
            }).innerJoin("bodegas_documentos_d AS dd", function () {
                this.on("dd.bodegas_doc_id", "d.bodegas_doc_id");
                this.on("dd.numeracion", "d.numeracion");
            }).leftJoin("medicamentos_entrega_anulados AS mea", function () {
                this.on("d.bodegas_doc_id", "mea.bodegas_doc_id")
                    .on("d.numeracion", "mea.numeracion")
                    .on("mea.codigo_producto", "dd.codigo_producto")
                    .on("mea.lote", "dd.lote")
            }).where("hc.evolucion_id", obj.evolucion_id)
            .andWhere("d.todo_pendiente", '1')
            .andWhere(knex.raw("mea.numeracion is null"))
            .union(function () {
                this.select(colSubQueryB).from("hc_formulacion_despachos_medicamentos AS hc")
                    .innerJoin("bodegas_documentos AS d", function () {
                        this.on("hc.bodegas_doc_id", "d.bodegas_doc_id");
                        this.on("hc.numeracion", "d.numeracion");
                    }).innerJoin("bodegas_documentos_d AS dd", function () {
                        this.on("dd.bodegas_doc_id", "d.bodegas_doc_id");
                        this.on("dd.numeracion", "d.numeracion");
                    }).leftJoin("medicamentos_entrega_anulados AS mea", function () {
                        this.on("d.bodegas_doc_id", "mea.bodegas_doc_id")
                            .on("d.numeracion", "mea.numeracion")
                            .on("mea.codigo_producto", "dd.codigo_producto")
                            .on("mea.lote", "dd.lote")
                    }).where("hc.evolucion_id", obj.evolucion_id)
                    .andWhere(knex.raw("mea.numeracion is null"));

            })
            .as("k").orderBy("descripcion_prod", "asc");
        // .as("k").orderBy("fecha_entrega", "asc");

        var query = knex.select(colQuery).from(subQueryB);

        console.log("Query de listarTotalDispensacionesFormula >>> ", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async buscarBarrios(obj) {
        var filtrar = ((obj.filtroBarrio != null && obj.filtroBarrio != '') ? true : false);
        // const filtrar = obj.filtroBarrio ?? false; //El operador ?? devuelve el primer valor si no es null o undefined, y el segundo valor si lo es

        var query = knex('barrios_y_veredas_cali')
            // .select(knex.raw(`barrio||' - '||comuna||' - '||nivel_de_riesgo  as descripcion`),
            .select(knex.raw(`CONCAT_WS(' - ', barrio, comuna, nivel_de_riesgo) AS descripcion`),
                "*",);

        if ('domicilio_previo' in obj && (obj.domicilio_previo == 'true' || obj.domicilio_previo == true)) {
            query.where(`id`, obj.filtroBarrio)
        } else if (filtrar) {
            query.where(knex.raw(`barrio ilike '%${obj.filtroBarrio}%'`))
                .orWhere("comuna", obj.filtroBarrio);
        }
        query.orderBy("barrio", "asc");
        query.limit(25);

        // console.log("Query de buscarBarrios >>> ", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async listarMedicamentosBloqueados(obj) {
        var query = knex.select("pbd.*")
            .from('hc_dispensacion_medicamentos_tmp as hdmt')
            .innerJoin("productos_bloqueados_domicilios AS pbd",
                function () {
                    this.on("hdmt.codigo_producto", "pbd.codigo_producto");
                })
            .where("hdmt.evolucion_id", obj.evolucion_id)
            .union(function () {
                this.select("pbd.*")
                    .from('hc_formulacion_antecedentes as hfa')
                    .innerJoin("productos_bloqueados_domicilios AS pbd",
                        function () {
                            this.on("hfa.codigo_medicamento", "pbd.codigo_producto");
                        })
                    .where("hfa.evolucion_id", obj.evolucion_id)
            })


        // console.log("Query de listarMedicamentosBloqueados >>> ", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async actualizar_sw_sincronizacion_dispensacion(obj, transaccion) {
        var sql = `UPDATE
                   public.hc_evoluciones
               SET
                   sw_sincronizacion_dispensacion = '${obj.sw_sincronizacion_dispensacion}'
               WHERE
                   evolucion_id = ${obj.evolucion_id};`;

        var query = knex.raw(sql);

        if (transaccion) query.transacting(transaccion);
        // console.log("\n\nQuery de insertarDespachoMedicamentoEvento ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el evento del despacho del medicamento', null, null, transaccion);

    }

    async insertarDatosResidenciaDispensacionFarmacia(obj, transaccion) {


        var query = knex('dispensacion_estados')
            .where({ evolucion_id: obj.evolucion_id })
            .update({
                telefono: obj.telefono,
                direccion: knex.raw("b.ubicacion"),
                lat_long: knex.raw("b.lat_long"),
            })
            .updateFrom("bodegas as b")
            .where('b.empresa_id', obj.empresaId)
            .where('b.centro_utilidad', obj.centroUtilidadId)
            .where('b.bodega', obj.bodegaId);


        if (transaccion) query.transacting(transaccion);
        // console.log("\n\nQuery de insertarDatosResidenciaDispensacionFarmacia ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar los datos de la residencia', null, null, transaccion);
    }

    async validarTramiteDispensacion(obj, transaccion) {

        var query = knex('tramites_dispensacion_pendientes')
            .where('detalles_domicilio', obj.id)

        if (transaccion) query.transacting(transaccion);
        // console.log("\n\nQuery de actualizar_direccion_paciente ->   ", query.toString());
        return await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.checkQueryAll(result, 'Error al validar si el domicilio ya tiene tramite', null, null, transaccion);

    }




    async actualizar_direccion_paciente(obj, transaccion) {

        // console.log("obj actualizar_direccion_paciente >>>>>>>>>>>  ", obj);

        obj.telefono2 = ('telefono2' in obj) ? obj.telefono2 : null;


        var query = knex('pacientes')
            .where('tipo_id_paciente', obj.tipoIdPaciente)
            .andWhere('paciente_id', obj.pacienteId);

        if (obj.sw_domicilio || obj.tieneDomicilios) {
            query.update({ residencia_direccion: obj.direccion, celular_telefono: obj.celular, residencia_telefono: obj.telefono });
        } else {
            query.update({ celular_telefono: obj.celular, residencia_telefono: obj.telefono });
        }

        if (transaccion) query.transacting(transaccion);
        // console.log("\n\nQuery de actualizar_direccion_paciente ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar la direccion del paciente', null, null, transaccion);
    }

    async insertarTramitesDispensacion(obj, productos, transaccion) {
        const query = knex('tramites_dispensacion_pendientes')
            .insert(
                productos.filter(producto => parseInt(producto.total) > 0)
                    .map(producto => ({
                        codigo_medicamento: producto.codigo_producto,
                        formula_id: obj.formulaId,
                        detalles_domicilio: obj.id,
                    })));

        // console.log("\n\nQuery de insertarTramitesDispensacion ->   ", query.toString());
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el tramite', null, null, transaccion);
    }

    async obtener_fecha_dispensacion(obj, transaccion = null) {

        var query = knex.select(["a.bodegas_doc_id", "a.numeracion", "a.fecha_registro",
            knex.raw("(a.fecha_registro + interval '30 day') as date_end"),
            knex.raw("(current_date) as today")
        ])
            .from("bodegas_documentos as a")
            .innerJoin("bodegas_documentos_d as b", function () {
                this.on("a.bodegas_doc_id ", "b.bodegas_doc_id ")
                    .on("a.numeracion ", "b.numeracion ")
            })
            .where("a.bodegas_doc_id", obj.bodegas_doc_id)
            .where("a.numeracion", obj.numeracion)
            .where("b.codigo_producto", obj.codigo_producto);

        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el tramite', null, null, transaccion);
    }

    async obtener_permiso_anular_dispensacion(obj, transaccion = null) {

        var query = knex.select("sw_anular_dispensacio")
            .from("system_usuarios")
            .where("usuario_id", obj.usuario_id)

        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el tramite', null, null, transaccion);
    }

    async anularEntrega(obj, transaccion = null) {

        console.log("veamos el obj en anularEntrega ", obj);


        var query = knex('medicamentos_entrega_anulados')
            .insert({
                bodegas_doc_id: obj.bodegas_doc_id,
                numeracion: obj.numeracion,
                codigo_producto: obj.codigo_producto,
                observacion: obj.observacion,
                evolucion_id: obj.evolucion_id,
                usuario_id: obj.usuario_id,
                cantidad: obj.cantidad,
                lote: obj.lote,
                fecha_vencimiento: obj.fecha_vencimiento,
            }).returning('id');

        // console.log("Query de anularEntrega >>> ", query.toString());
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar el medicamento anulado', 'id', null, transaccion);
    }


    async ingresar_pref_ingreso_anularEntrega(obj, transaccion = null) {

        var query = knex('medicamentos_entrega_anulados')
            // .where({ evolucion_id: obj.evolucion_id })
            // .where({ bodegas_doc_id: obj.bodegas_doc_id_dispensacion })
            // .where({ numeracion: obj.numeracion_dispensacion })
            // .where({ codigo_producto: obj.codigo_producto })
            // .where({ lote: obj.lote })
            .where({ id: obj.idAnulacion })
            .update({ prefijo_ingreso: obj.prefijo, numeracion_ingreso: obj.numero, consecutivo_prodcucto: obj.consecutivo });

        console.log("Query de ingresar_pref_ingreso_anularEntrega >>> ", query.toString());
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el prefijo ingreso del medicamento anulado', null, null, transaccion);
    }

    async obtener_numeracion_documentos(transaccion = null) {

        var sql = `update
                    documentos
                set
                    numeracion = numeracion + 1
                where
                    prefijo  = '${Cnts.DOCUMENTO_ID_ANULAR_DISPENSACION_MEDICAMENTO.prefijo}'
                    and empresa_id = 'FD'
                RETURNING
                    documento_id,
                    prefijo,
                    numeracion-1 as numeracion;`;

        const query = knex.raw(sql);
        // console.log("Query de obtener_numeracion_documentos >>> ", query.toString());
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al obtener la numeracion del documento.', null, null, transaccion);
    }

    async obtener_paciente(obj, transaccion = null) {

        var query = knex.select(knex.raw(`(p.tipo_id_paciente || ' '||
        p.paciente_id || ' - '||
        p.primer_nombre || ' '||
        p.segundo_nombre || ' '||
        p.primer_apellido || ' '||
        p.segundo_apellido ) as paciente`))
            .from("hc_formulacion_antecedentes as hfa")
            .innerJoin("pacientes as p", function () {
                this.on("p.tipo_id_paciente", "hfa.tipo_id_paciente")
                    .on("p.paciente_id", "hfa.paciente_id")
            })
            .where("hfa.evolucion_id", obj.evolucion_id)
            .limit(1);

        // console.log("Query de obtener_paciente >>> ", query.toString());
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al obtener paciente de la formula.', null, null, transaccion);
    }

    async obtener_tercero_bodega(obj, transaccion = null) {

        var query = knex.select(["tipo_id_tercero", "tercero_id"])
            .from("bodegas")
            .where("empresa_id", obj.empresa_id)
            .where("centro_utilidad", obj.centro_utilidad)
            .where("bodega", obj.bodega);

        // console.log("Query de obtener_tercero_bodega >>> ", query.toString());
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'No se encontro el proveedor.', null, null, transaccion);
    }

    async obtener_iva_y_costo_producto(obj, transaccion = null) {

        var query = knex.select(["ip.porc_iva", "i.costo"])
            .from("inventarios_productos as ip")
            .innerJoin("inventarios as i", function () {
                this.on("i.codigo_producto", "ip.codigo_producto")
                    .on(knex.raw(`i.empresa_id='${obj.empresa_id}'`));
            })
            .where("ip.codigo_producto", obj.codigo_producto);

        // console.log("Query de obtener_iva_y_costo_producto >>> ", query.toString());
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'No se el costo y el iva del producto.', null, null, transaccion);
    }

    async ingresar_movimiento_bodega(obj, transaccion = null) {

        var query = knex('inv_bodegas_movimiento')
            .insert({
                documento_id: obj.documento_id,
                empresa_id: obj.empresa_id,
                centro_utilidad: obj.centro_utilidad,
                bodega: obj.bodega,
                prefijo: obj.prefijo,
                numero: obj.numero,
                observacion: obj.observacion.substring(0, 253),
                sw_estado: '1',
                usuario_id: obj.usuario_id,
                fecha_registro: 'NOW()',
                abreviatura: 'NULL'
            });

        // console.log("Query de obtener_iva_y_costo_producto >>> ", query.toString());
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'No se pudo realizar del ingreso del producto.', null, null, transaccion);
    }

    async ingresar_detalle_movimiento_bodega(obj, transaccion = null) {

        var query = knex('inv_bodegas_movimiento_d')
            .insert({
                empresa_id: obj.empresa_id,
                prefijo: obj.prefijo,
                numero: obj.numero,
                centro_utilidad: obj.centro_utilidad,
                bodega: obj.bodega,
                codigo_producto: obj.codigo_producto,
                cantidad: obj.cantidad,
                porcentaje_gravamen: obj.porcentaje_gravamen,
                total_costo: obj.total_costo,
                fecha_vencimiento: obj.fecha_vencimiento,
                lote: obj.lote,
                observacion_cambio: obj.observacion_cambio,
                total_costo_pedido: obj.total_costo_pedido,
                valor_unitario: obj.valor_unitario,
                cantidad_sistema: obj.cantidad_sistema,
                numero_caja: obj.numero_caja,
                tipo_caja: obj.tipo_caja,
            });

        console.log("Query de ingresar_detalle_movimiento_bodega >>> ", query.toString());
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'No se pudo realizar del ingreso del detalle del producto.', null, null, transaccion);
    }

    async ingresar_bodegas_movimiento_prestamos(obj, transaccion = null) {
        var query = knex('inv_bodegas_movimiento_prestamos')
            .insert({
                empresa_id: obj.empresa_id,
                prefijo: obj.prefijo,
                numero: obj.numero,
                tipo_prestamo_id: '08',
                tipo_id_tercero: obj.tipo_id_tercero,
                tercero_id: obj.tercero_id,
                tipo_movimiento: 'I',
            });

        console.log("Query de ingresar_bodegas_movimiento_prestamos >>> ", query.toString());
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'No se pudo realizar el moviemiento del producto.', null, null, transaccion);
    }

    async actualizarEstadoPendienteSms(obj) {

        var query = (obj.tipo_formula_hc == true) ? knex('dispensacion_estados')
            .where({ evolucion_id: obj.evolucionId }) :

            knex('esm_formula_externa')
                .where({ formula_id: obj.formula_id })

        query.update({ id_estado_sms: obj.estado });



        // console.log("actualizarEstadoPendienteSms -------------------------  ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el estado actualizarEstadoPendienteSms');
    }

    async actualizarSwDomiclio(obj, transaccion = null) {
        var query = knex('hc_pendientes_por_dispensar')
            .where({ evolucion_id: obj.evolucion_id })
            .update({ sw_domicilio: 'true' });

        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el domicilio');
    }

    async validar_paciente_no_afiliado(obj, transaccion = null) {
        var query = knex.select(['p.*'])
            .from("pacientes AS p")
            .innerJoin("dispensacion_estados AS de",
                function () {
                    this.on("de.tipo_id_paciente", "p.tipo_id_paciente");
                    this.on("de.paciente_id", "p.paciente_id");
                })


        if ((obj.tipoBusqueda === '0' || obj.tipoBusqueda === '1' || obj.tipoBusqueda === '2' || obj.tipoBusqueda === '3') && obj.filtroBusqueda !== "") {
            query.andWhere(knex.raw("de.formula_id = " + obj.filtroBusqueda))
                .andWhere(knex.raw("de.tipo_formula = '" + obj.tipoBusqueda + "'"));
        }

        else if (obj.tipoBusqueda === 'EV' && obj.filtroBusqueda !== "") {
            query.andWhere("de.evolucion_id", obj.filtroBusqueda);

        }

        else if (obj.tipoBusqueda !== 'EV' && !(obj.tipoBusqueda === '0' || obj.tipoBusqueda === '1' || obj.tipoBusqueda === '2' || obj.tipoBusqueda === '3')) {
            query.andWhere(knex.raw("de.fecha_registro between '" + obj.fechaInicial + "' and '" + obj.fechaFinal + "'"))
                .andWhere("de.tipo_id_paciente ", obj.tipoBusqueda)
                .andWhere(knex.raw("de.paciente_id::varchar = '" + obj.filtroBusqueda + "'"));
        }

        console.log("validar_paciente_no_afiliado -------------------------  ", query.toString());
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result, 'Error al obtener el paciente de la formula');
    }


    async formulasDispensadas(obj, transaccion = null) {

        var sub_query = ('evolucion_id' in obj) ? `d.evolucion_id = '${obj.evolucion_id}'` :
            `cast(b.fecha_registro as date) between (current_date - interval '1 day')
            and (current_date - interval '1 sec')
            and  he.sw_sincronizacion_dispensacion = '0'`;

        var sub_query_2 = ('evolucion_id' in obj) ? `a.evolucion_id = '${obj.evolucion_id}'` :
            `cast(a.fecha_registro as date) between (current_date - interval '1 day')
            and (current_date - interval '1 sec')
            and  he.sw_sincronizacion_dispensacion = '0'`;

        var sub_query_3 = ('evolucion_id' in obj) ? `
            where (despachados.bodegas_doc_id, despachados.numeracion) in (select bodegas_doc_id, numeracion from (
                select a.bodegas_doc_id , a.numeracion, b.fecha_registro
                from hc_formulacion_despachos_medicamentos a
                inner join bodegas_documentos b on a.bodegas_doc_id = b.bodegas_doc_id  and a.numeracion = b.numeracion
                where evolucion_id = '${obj.evolucion_id}'
                union all
                select a.bodegas_doc_id , a.numeracion , b.fecha_registro
                from hc_formulacion_despachos_medicamentos_pendientes a
                inner join bodegas_documentos b on a.bodegas_doc_id = b.bodegas_doc_id  and a.numeracion = b.numeracion
                where evolucion_id = '${obj.evolucion_id}'
            ) x order by fecha_registro desc limit 1)`: `and he.sw_sincronizacion_dispensacion = '0'`;


        if ('moduloSincronizar' in obj) {

            sub_query = sub_query_2 = 'true '
            if ((obj.tipoBusqueda === '0' || obj.tipoBusqueda === '1' || obj.tipoBusqueda === '2' || obj.tipoBusqueda === '3') && obj.filtroBusqueda !== "") {

                sub_query = sub_query_2 = `dit.formula_id = '${obj.filtroBusqueda}'
                     and dit.tipo_formula = '${obj.tipoBusqueda}' `;

            } else if (obj.tipoBusqueda === 'EV' && obj.filtroBusqueda !== "") {
                sub_query = sub_query_2 = `he.evolucion_id = '${obj.filtroBusqueda}'`
            }
            else if (!(['EV', '0', '1', '2', '3'].includes(obj.tipoBusqueda)) && obj.filtroBusqueda !== "") {

                sub_query = sub_query_2 = `dit.paciente_id = '${obj.filtroBusqueda}'
                        and dit.tipo_id_paciente = '${obj.tipoBusqueda}' `;
            }

            sub_query_3 = ``;

            sub_query_2 += `and (cast(a.fecha_registro as date) between ('${obj.fechaInicial}')
                                and ('${obj.fechaFinal}'))`;


            sub_query += `and (cast(b.fecha_registro as date) between ('${obj.fechaInicial}')
                             and ('${obj.fechaFinal}'))`;

        }


        var sql = `select * from ((select * from ((select
            distinct d.evolucion_id as formula_id,
            FALSE as sw_domicilio,
            (
                COALESCE (
                    (
                        SELECT
                            b_1.descripcion
                        FROM
                            bodegas_doc_numeraciones as a_1
                            INNER JOIN bodegas as b_1 ON a_1.centro_utilidad = b_1.centro_utilidad
                            AND a_1.empresa_id = b_1.empresa_id
                            AND a_1.bodega = b_1.bodega
                        WHERE
                            a_1.bodegas_doc_id = COALESCE (b.bodegas_doc_id, 666666)
                    ),
                    'FARMACIA NO ENCONTRADA'
                )
            ) as nombre_farmacia,
            w.codigo_cum as codigo_cum,
            (
                SELECT
                    x.numero_formula
                FROM
                    hc_formulacion_antecedentes as x
                WHERE
                    x.evolucion_id = d.evolucion_id
                limit
                    1
            ) as numero_formula,
            to_char( c.fecha_vencimiento, 'DD-MM-YYYY') as fecha_vencimiento,
            c.lote,
            w.porc_iva as iva,
            w.codigo_invima as codigo_invima,
            dit.tipo_formula as tipo_formula,
            b.numero_entrega_actual as numero_entrega_actual,
            sw_finalizado,
            dit.paciente_id,
            dit.tipo_id_paciente,
            to_char(b.fecha_registro, 'DD-MM-YYYY') as fecha,
            dit.fecha_registro as fecha_formula,
            c.cantidad,
            b_1.cantidad_entrega as cantidad_total,
            c.total_costo as costo,
            (
                case
                    when w.sw_generico = '1' then (c.total_costo * 1.35)
                    else (c.total_costo * 1.25)
                end
            ) as precio,
            c.codigo_producto,
            c.codigo_formulado as codigo_medicamento,
            b_1.sw_estado,
            '' as justificacion_pendiente,
            '' as descripcion_justificacion_pendiente,
            c.bodegas_doc_id,
            c.numeracion,
            fp.pdf_autorizacion,
            ea.plan_atencion as plan_id,
            1 as esPendiente
        from
            bodegas_doc_numeraciones a
            inner JOIN bodegas_documentos b on a.bodegas_doc_id = b.bodegas_doc_id
            INNER JOIN system_usuarios su on (b.usuario_id = su.usuario_id)
            inner JOIN bodegas_documentos_d c on b.bodegas_doc_id = c.bodegas_doc_id
            and b.numeracion = c.numeracion
            inner JOIN hc_formulacion_despachos_medicamentos_pendientes d on b.bodegas_doc_id = d.bodegas_doc_id
            and b.numeracion = d.numeracion
            inner JOIN inventarios_productos w on w.codigo_producto = c.codigo_producto
            inner join hc_evoluciones he on d.evolucion_id = he.evolucion_id
            inner join hc_formulacion_antecedentes as b_1 on (
                he.evolucion_id = b_1.evolucion_id
                and c.codigo_formulado = b_1.codigo_medicamento
            )
            inner join esm_tipos_formulas i on i.tipo_formula_id = he.tipo_formula
            inner join dispensacion_estados as dit on (d.evolucion_id = dit.evolucion_id)
            and (dit.tipo_formula = b_1.transcripcion_medica)
            inner join eps_afiliados ea on ea.afiliado_tipo_id = dit.tipo_id_paciente and ea.afiliado_id = dit.paciente_id
            left join medicamentos_entrega_anulados mea on mea.bodegas_doc_id = b.bodegas_doc_id
            and mea.numeracion = b.numeracion
            and mea.codigo_producto = w.codigo_producto
            and mea.lote = c.lote
            left join  firma_paciente fp on fp.bodegas_doc_id = c.bodegas_doc_id and fp.numeracion = c.numeracion
        where
            a.empresa_id = 'FD'
            and he.prefijo_empresa = 'COS'
            and c.total_costo > 0
            and  ${sub_query}
            and mea.numeracion is null
            and ea.plan_atencion not in (883,879,878)
    )
    union
    (
        select
            distinct d.evolucion_id as formula_id,
            d.sw_domicilio,
            (
                COALESCE (
                    (
                        SELECT
                            b_1.descripcion
                        FROM
                            bodegas_doc_numeraciones as a_1
                            INNER JOIN bodegas as b_1 ON a_1.centro_utilidad = b_1.centro_utilidad
                            AND a_1.empresa_id = b_1.empresa_id
                            AND a_1.bodega = b_1.bodega
                        WHERE
                            a_1.bodegas_doc_id = COALESCE (b.bodegas_doc_id, 666666)
                    ),
                    'FARMACIA NO ENCONTRADA'
                )
            ) as nombre_farmacia,
            w.codigo_cum as codigo_cum,
            (
                SELECT
                    x.numero_formula
                FROM
                    hc_formulacion_antecedentes as x
                WHERE
                    x.evolucion_id = d.evolucion_id
                limit
                    1
            ) as numero_formula,
            to_char( c.fecha_vencimiento, 'DD-MM-YYYY') as fecha_vencimiento,
            c.lote,
            w.porc_iva as iva,
            w.codigo_invima as codigo_invima,
            dit.tipo_formula as tipo_formula,
            b.numero_entrega_actual as numero_entrega_actual,
            sw_finalizado,
            dit.paciente_id,
            dit.tipo_id_paciente,
            to_char(b.fecha_registro, 'DD-MM-YYYY') as fecha,
            dit.fecha_registro as fecha_formula,
            c.cantidad,
            b_1.cantidad_entrega as cantidad_total,
            c.total_costo as costo,
            (
                case
                    when w.sw_generico = '1' then (c.total_costo * 1.35)
                    else (c.total_costo * 1.25)
                end
            ) as precio,
            c.codigo_producto,
            c.codigo_formulado as codigo_medicamento,
            d.sw_estado,
            '' as justificacion_pendiente,
            '' as descripcion_justificacion_pendiente,
            c.bodegas_doc_id,
            c.numeracion,
            fp.pdf_autorizacion,
            ea.plan_atencion as plan_id,
            0 as esPendiente
        from
            bodegas_doc_numeraciones as a
            inner JOIN bodegas_documentos b on a.bodegas_doc_id = b.bodegas_doc_id
            inner JOIN bodegas_documentos_d c on b.bodegas_doc_id = c.bodegas_doc_id
            and b.numeracion = c.numeracion
            inner JOIN hc_formulacion_despachos_medicamentos d on b.bodegas_doc_id = d.bodegas_doc_id
            and b.numeracion = d.numeracion
            inner join hc_formulacion_antecedentes as b_1 on (
                d.evolucion_id = b_1.evolucion_id
                and c.codigo_formulado = b_1.codigo_medicamento
            )
            inner join hc_evoluciones he on d.evolucion_id = he.evolucion_id
            inner JOIN inventarios_productos w on w.codigo_producto = c.codigo_producto
            inner join esm_tipos_formulas i on i.tipo_formula_id = he.tipo_formula
            inner JOIN inv_grupos_inventarios e ON w.grupo_id = e.grupo_id
            inner join dispensacion_estados as dit on (d.evolucion_id = dit.evolucion_id)
            and (dit.tipo_formula = b_1.transcripcion_medica)
            inner join eps_afiliados ea on ea.afiliado_tipo_id = dit.tipo_id_paciente and ea.afiliado_id = dit.paciente_id
            left join medicamentos_entrega_anulados mea on mea.bodegas_doc_id = b.bodegas_doc_id
            and mea.numeracion = b.numeracion
            and mea.codigo_producto = w.codigo_producto
            and mea.lote = c.lote
            left join  firma_paciente fp on fp.bodegas_doc_id = c.bodegas_doc_id and fp.numeracion = c.numeracion
        where
            a.empresa_id = 'FD'
            and he.prefijo_empresa = 'COS'
            and c.total_costo > 0
            and  ${sub_query}
            and mea.numeracion is null
            and ea.plan_atencion not in (883,879,878)
             ${sub_query_3}
    )) as despachados)
    union
    (
        select
            distinct a.evolucion_id as formula_id,
            a.sw_domicilio,
            (
                COALESCE (
                    (
                        SELECT
                            b_1.descripcion
                        FROM
                            bodegas_doc_numeraciones as a_1
                            INNER JOIN bodegas as b_1 ON a_1.centro_utilidad = b_1.centro_utilidad
                            AND a_1.empresa_id = b_1.empresa_id
                            AND a_1.bodega = b_1.bodega
                        WHERE
                            a_1.bodegas_doc_id = COALESCE (
                                a.bodegas_doc_id,
                                ab.bodegas_doc_id,
                                abc.bodegas_doc_id,
                                666666
                            )
                    ),
                    'FARMACIA NO ENCONTRADA'
                )
            ) as nombre_farmacia,
            w.codigo_cum as codigo_cum,
            (
                SELECT
                    x.numero_formula
                FROM
                    hc_formulacion_antecedentes as x
                WHERE
                    x.evolucion_id = a.evolucion_id
                limit
                    1
            ) as numero_formula,
            '2030-01-01' as fecha_vencimiento,
            '000000' as lote,
            w.porc_iva as iva,
            w.codigo_invima as codigo_invima,
            dit.tipo_formula as tipo_formula,
            dit.numero_entrega_actual,
            dit.sw_finalizado,
            dit.paciente_id,
            dit.tipo_id_paciente,
            to_char(a.fecha_pendiente, 'DD-MM-YYYY') as fecha,
            b.fecha_registro as fecha_formula,
            a.cantidad,
            b.cantidad_entrega as cantidad_total,
            0 as costo,
            0 as precio,
            '' as codigo_producto,
            a.codigo_medicamento,
            a.sw_estado,
            a.justificacion_pendiente as justificacion_pendiente,
            (case
                a.sw_estado
                when '2' then 'No reclama '
				when '4' then 'Error al formular '
				when '3' then 'Confrontado formula '
				when '5' then 'Reembolso '
				when '6' then 'Revaloracion Medica '
                else '' end
            )as descripcion_justificacion_pendiente,
            coalesce(abc.bodegas_doc_id, ab.bodegas_doc_id) as bodegas_doc_id,
            0 as numeracion,
            fp.pdf_autorizacion,
            ea.plan_atencion as plan_id,
            case when ab.evolucion_id is not null then 0 else 1 end as esPendiente
        from
            hc_pendientes_por_dispensar as a
            inner join hc_evoluciones he on a.evolucion_id = he.evolucion_id
            left join hc_formulacion_despachos_medicamentos as ab on a.evolucion_id = ab.evolucion_id
            left join hc_formulacion_despachos_medicamentos_pendientes as abc ON a.evolucion_id = abc.evolucion_id
            inner join hc_formulacion_antecedentes as b on (
                a.evolucion_id = b.evolucion_id
                and a.codigo_medicamento = b.codigo_medicamento
            )
            inner join dispensacion_estados as dit on (a.evolucion_id = dit.evolucion_id)
            and (dit.tipo_formula = b.transcripcion_medica)
            inner join eps_afiliados ea on ea.afiliado_tipo_id = dit.tipo_id_paciente and ea.afiliado_id = dit.paciente_id
            inner JOIN inventarios_productos w on w.codigo_producto = a.codigo_medicamento
            left join firma_paciente fp on fp.bodegas_doc_id = a.bodegas_doc_id and fp.numeracion = a.numeracion
        where
            he.prefijo_empresa ='COS'
            and  ${sub_query_2}
        and ea.plan_atencion not in (883,879,878)
    )) as ttt group by 1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30;`

        const query = knex.raw(sql);
        console.log("query formulasDispensadas -------------------------  ", query.toString());
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result, 'No hay formulas para sincronizar');
    }


    async actualizar_logs_sincronizacion_dispensacion(obj, transaccion = null) {
        var query = knex('logs_sincronizacion_formula_hc')
            .insert({
                fecha_registro: 'now()',
                json_envio: obj.json_envio,
                json_respuesta: obj.json_respuesta
            });

        console.log("query formulasDispensadas -------------------------  ", query.toString());
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result, 'No se pudo insertar los logs de sincronizacion.');

    }
    async actualizar_sw_sincronizacion_dispensacion2(formulas, sw_sincronizacion_dispensacion, transaccion = null) {

        var query = knex("hc_evoluciones")
            .where(knex.raw(`(evolucion_id) in (${formulas.map(formula => `('${formula.cabecera.evolucion_id}')`).join(',')})`))
            .update({
                sw_sincronizacion_dispensacion: sw_sincronizacion_dispensacion,
            });

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de actualizar_sw_sincronizacion_dispensacion2 ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el campo de dispensacion.', null, null, transaccion);

    }

    async actualizar_sw_sincronizacion_dispensacion3(formulas, sw_sincronizacion_dispensacion, transaccion = null) {
        // console.log("formulas >>>>>>>>>>>> ", formulas);
        var query = knex("bodegas_documentos")
            .where(knex.raw(`(bodegas_doc_id, numeracion) in (${formulas.map(formula => `('${formula.cabecera.bodegas_doc_id}','${formula.cabecera.numeracion}')`).join(',')})`))
            .update({
                sw_sincronizacion_dispensacion: sw_sincronizacion_dispensacion,
            });

        if (transaccion) query.transacting(transaccion);
        // console.log("\n\nQuery de actualizar_sw_sincronizacion_dispensacion3 ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el campo de dispensacion.', null, null, transaccion);

    }

    async eliminarTmpFormula(obj, transaccion = null) {
        // console.log("formulas >>>>>>>>>>>> ", formulas);
        let query = knex('hc_dispensacion_medicamentos_tmp').delete().where('evolucion_id', obj.evolucion_id);


        if (transaccion) query.transacting(transaccion);
        // console.log("\n\nQuery de actualizar_sw_sincronizacion_dispensacion3 ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al eliminar la separacion temporal ', null, null, transaccion);

    }
}

export default Query;
