import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';


class Query {

    Error: Error;
    Glb: Global;

    constructor() {
        this.Error = new Error();
        this.Glb = new Global();
    }


    async listarTipoDocumento(data: any){

        let sql = `select
        "tipo_id_tercero" as "id",
        "descripcion"
    from
        "tipo_id_terceros"
    order by
        "tipo_id_tercero" asc`;
        const query = knex.raw(sql, {});
        console.log("Query de listarTipoDocumento", query.toString());
        let result =  await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al listar los tipos de documentos', null, null);
    }

     async listarFormulas(obj: any){
         console.log("obj en listarFormulas >>> ", obj);
         
     
        var columnas_0 = [
            knex.raw(`(SELECT plan_atencion FROM eps_afiliados where afiliado_tipo_id=a.tipo_id_paciente AND afiliado_id=a.paciente_id ORDER BY fecha_ultima_actualizacion DESC, eps_afiliacion_id DESC LIMIT 1) as plan_atencion`),
            knex.raw(`(SELECT tipo_afiliado_atencion FROM eps_afiliados where afiliado_tipo_id=a.tipo_id_paciente AND afiliado_id=a.paciente_id ORDER BY fecha_ultima_actualizacion DESC, eps_afiliacion_id DESC LIMIT 1) as tipo_afiliado_atencion`),
            knex.raw(`(SELECT rango_afiliado_atencion FROM eps_afiliados where afiliado_tipo_id=a.tipo_id_paciente AND afiliado_id=a.paciente_id ORDER BY fecha_ultima_actualizacion DESC, eps_afiliacion_id DESC LIMIT 1) as rango_afiliado_atencion`),
            knex.raw(`(SELECT estado_afiliado_id FROM eps_afiliados where afiliado_tipo_id=a.tipo_id_paciente AND afiliado_id=a.paciente_id ORDER BY fecha_ultima_actualizacion DESC, eps_afiliacion_id DESC LIMIT 1) as estado_afiliado_id`),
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
            knex.raw("coalesce(a.formula_id, 0) AS numero_formula"),
            knex.raw("edad(b.fecha_nacimiento) as edad"),
            "b.sexo_id",
            knex.raw("b.primer_apellido ||' '|| b.segundo_apellido AS apellidos"),
            knex.raw("b.primer_nombre   ||' '|| b.segundo_nombre AS nombres"),
            "b.residencia_telefono",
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
                WHERE evolucion_id = a.evolucion_id and usuario_id =  ${obj.usuarioId} ) = 1 THEN (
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

"a.sw_pendiente as sw_estado"
        ];

        var query_0 = knex.column(columnas_0)
            .from("dispensacion_estados as a")
            .innerJoin("pacientes as b", function () {
                this.on("a.tipo_id_paciente", "b.tipo_id_paciente")
                .on("a.paciente_id", "b.paciente_id");
            })
            .leftJoin("inv_tipos_bloqueos AS f", function () {
                this.on("b.tipo_bloqueo_id", "f.tipo_bloqueo_id")
                .on(knex.raw("f.estado='1'"));
            })
            .leftJoin("medico_formula AS e", function () {
                this.on("a.medico_id", "e.tercero_id")
                    .on("a.evolucion_id", "e.evolucion_id");
            });

         if ((obj.tipoBusqueda === '0' || obj.tipoBusqueda === '1' || obj.tipoBusqueda === '2' || obj.tipoBusqueda === '3') && obj.filtroBusqueda !== "") {
             query_0.andWhere(knex.raw("a.formula_id = " + obj.filtroBusqueda))
             .andWhere(knex.raw("a.tipo_formula = '" + obj.tipoBusqueda + "'"));
         } 
         else if ((obj.tipoBusqueda !== '0' && obj.tipoBusqueda !== '1' && obj.tipoBusqueda !== '2' && obj.tipoBusqueda !== '3' && obj.tipoBusqueda !== 'EV') && obj.filtroBusqueda !== "") {
             
            //  query_0.andWhere(knex.raw("a.fecha_registro between '"  + obj.fechaInicial+ " 00:00:00' and '" + obj.fechaFinal + " 23:59:59'"))
            query_0.andWhere(knex.raw("a.tipo_id_paciente = '"+ obj.tipoBusqueda +"'") )
                 .andWhere(knex.raw("a.paciente_id::varchar = '" + obj.filtroBusqueda + "'"));
         }
         else if (obj.tipoBusqueda === 'EV' && obj.filtroBusqueda !== "") {
            query_0.andWhere(knex.raw("a.evolucion_id = " + obj.filtroBusqueda));
         }

         query_0.as("a");

         const columnas_1 = [
            knex.raw(`(CASE WHEN (a.estado_afiliado_id != 'RE') THEN '1' ELSE '0' END) as sw_entrega_med`),
            knex.raw(`COALESCE(i.plan_id, 0) as plan_id`),
            "i.plan_descripcion",
            knex.raw(`(CASE c.prefijo_empresa WHEN 'SAS' then 'CSSP' ELSE 'COS' END ) as prefijo_empresas`),
            "*"
        ];

         var query_1 = knex.column(columnas_1)
                .from(query_0).as("a")
                .innerJoin("planes_rangos AS h", function () {
                    this.on("a.plan_atencion", "h.plan_id")
                        .on("a.tipo_afiliado_atencion", "h.tipo_afiliado_id")
                        .on("a.rango_afiliado_atencion", "h.rango");
                })
                .innerJoin("planes AS i", "h.plan_id", "i.plan_id")  
                .innerJoin("hc_evoluciones AS c", "c.evolucion_id", "a.evolucion_id");



                // if ((obj.tipoBusqueda === '0' || obj.tipoBusqueda === '1' || obj.tipoBusqueda === '2' || obj.tipoBusqueda === '3') && obj.filtroBusqueda !== "") {
                //     query_1.andWhere(knex.raw("a.formula_id = " + obj.filtroBusqueda))
                //     .andWhere(knex.raw("a.tipo_formula = '" + obj.tipoBusqueda + "'"));
                // } else if (obj.tipoBusqueda === 'EV') {
                //     query_1.andWhere(knex.raw("a.evolucion_id = " + obj.filtroBusqueda));
                // }
                // else if ((obj.tipoBusqueda !== '0' && obj.tipoBusqueda !== '1' && obj.tipoBusqueda !== '2' && obj.tipoBusqueda !== '3' && obj.tipoBusqueda !== 'EV') && obj.filtroBusqueda !== "") {
                    
                //    //  query_0.andWhere(knex.raw("a.fecha_registro between '"  + obj.fechaInicial+ " 00:00:00' and '" + obj.fechaFinal + " 23:59:59'"))
                //    query_1.andWhere(knex.raw("a.tipo_id_paciente = '"+ obj.tipoBusqueda +"'") )
                //         .andWhere(knex.raw("a.paciente_id::varchar = '" + obj.filtroBusqueda + "'"));
                // }


        console.log('listarFormulas >>> ', this.Glb.sql(query_1));

        let result =  await this.Glb.builderSelectResponse(query_1);

        
        return this.Glb.checkQueryAll(result, 'Error al listar los tipos de documentos', null, null);

    }

    
    
    // async listarFormulas(data: any){

    //     let sql = `select
    //     (
    //         CASE
    //             WHEN (a.estado_afiliado_id != 'RE') THEN '1'
    //             ELSE '0'
    //         END
    //     ) as sw_entrega_med,
    //     COALESCE(i.plan_id, 0) as plan_id,
    //     "i"."plan_descripcion",
    //     (
    //         CASE
    //             c.prefijo_empresa
    //             WHEN 'SAS' then 'CSSP'
    //             ELSE 'COS'
    //         END
    //     ) as prefijo_empresas,
    //     *
    // from
    //     (
    //         select
    //             distinct (
    //                 SELECT
    //                     plan_atencion
    //                 FROM
    //                     eps_afiliados
    //                 where
    //                     afiliado_tipo_id = a.tipo_id_paciente
    //                     AND afiliado_id = a.paciente_id
    //                 ORDER BY
    //                     fecha_ultima_actualizacion DESC,
    //                     eps_afiliacion_id DESC
    //                 LIMIT
    //                     1
    //             ) as plan_atencion,
    //             (
    //                 SELECT
    //                     tipo_afiliado_atencion
    //                 FROM
    //                     eps_afiliados
    //                 where
    //                     afiliado_tipo_id = a.tipo_id_paciente
    //                     AND afiliado_id = a.paciente_id
    //                 ORDER BY
    //                     fecha_ultima_actualizacion DESC,
    //                     eps_afiliacion_id DESC
    //                 LIMIT
    //                     1
    //             ) as tipo_afiliado_atencion,
    //             (
    //                 SELECT
    //                     rango_afiliado_atencion
    //                 FROM
    //                     eps_afiliados
    //                 where
    //                     afiliado_tipo_id = a.tipo_id_paciente
    //                     AND afiliado_id = a.paciente_id
    //                 ORDER BY
    //                     fecha_ultima_actualizacion DESC,
    //                     eps_afiliacion_id DESC
    //                 LIMIT
    //                     1
    //             ) as rango_afiliado_atencion,
    //             (
    //                 SELECT
    //                     estado_afiliado_id
    //                 FROM
    //                     eps_afiliados
    //                 where
    //                     afiliado_tipo_id = a.tipo_id_paciente
    //                     AND afiliado_id = a.paciente_id
    //                 ORDER BY
    //                     fecha_ultima_actualizacion DESC,
    //                     eps_afiliacion_id DESC
    //                 LIMIT
    //                     1
    //             ) as estado_afiliado_id,
    //             '0' AS tipo_formula,
    //             "a"."tipo_formula" as "transcripcion_medica",
    //             CASE
    //                 WHEN (
    //                     a.tipo_formula = '0'
    //                     or a.tipo_formula = '2'
    //                 ) THEN 'FORMULACION'
    //                 ELSE 'TRANSCRIPCION'
    //             END AS descripcion_tipo_formula,
    //             TO_CHAR(a.fecha_registro, 'YYYY-MM-DD') AS fecha_registro,
    //             "a"."tipo_id_paciente",
    //             "a"."paciente_id",
    //             TO_CHAR(a.fecha_registro, 'YYYY-MM-DD') AS registro,
    //             CURRENT_DATE as hoy,
    //             "a"."sw_refrendar" as "refrendar",
    //             "a"."evolucion_id",
    //             coalesce(a.formula_id, 0) AS numero_formula,
    //             edad(b.fecha_nacimiento) as edad,
    //             "b"."sexo_id",
    //             b.primer_apellido || ' ' || b.segundo_apellido AS apellidos,
    //             b.primer_nombre || ' ' || b.segundo_nombre AS nombres,
    //             "b"."residencia_telefono",
    //             "b"."residencia_direccion",
    //             TO_CHAR(a.fecha_finalizacion, 'YYYY-MM-DD') as fecha_finalizacion,
    //             TO_CHAR(a.fecha_registro, 'YYYY-MM-DD') as fecha_formulacion,
    //             "e"."nombre_medico" as "nombre",
    //             "a"."numero_entrega_actual",
    //             "a"."numero_total_entregas",
    //             TO_CHAR(a.fecha_entrega, 'YYYY-MM-DD') as fecha_entrega,
    //             "f"."tipo_bloqueo_id",
    //             "f"."descripcion" as "bloqueo",
    //             "a"."sw_finalizado",
    //             "a"."numero_total_entregas",
    //             "a"."numero_entrega_actual",
    //             CASE
    //                 WHEN (
    //                     SELECT
    //                         count(distinct(usuario_id)) as usuario_id
    //                     FROM
    //                         hc_dispensacion_medicamentos_tmp
    //                     WHERE
    //                         evolucion_id = a.evolucion_id
    //                 ) = 1 THEN (
    //                     CASE
    //                         WHEN(
    //                             SELECT
    //                                 count(distinct(usuario_id)) as usuario_id
    //                             FROM
    //                                 hc_dispensacion_medicamentos_tmp
    //                             WHERE
    //                                 evolucion_id = a.evolucion_id
    //                                 and usuario_id = 1350
    //                         ) = 1 THEN '0'
    //                         ELSE '1'
    //                     END
    //                 )
    //                 WHEN (
    //                     SELECT
    //                         count(distinct(usuario_id)) as usuario_id
    //                     FROM
    //                         hc_dispensacion_medicamentos_tmp
    //                     WHERE
    //                         evolucion_id = a.evolucion_id
    //                 ) = 0 THEN '0'
    //             END AS formula_en_proceso,
    //             CASE
    //                 WHEN (
    //                     SELECT
    //                         count(distinct(usuario_id)) as usuario_id
    //                     FROM
    //                         hc_dispensacion_medicamentos_tmp
    //                     WHERE
    //                         evolucion_id = a.evolucion_id
    //                 ) = 1 THEN (
    //                     CASE
    //                         WHEN (
    //                             SELECT
    //                                 count(distinct(usuario_id)) as usuario_id
    //                             FROM
    //                                 hc_dispensacion_medicamentos_tmp
    //                             WHERE
    //                                 evolucion_id = a.evolucion_id
    //                                 and usuario_id = 1350
    //                         ) = 1 THEN (
    //                             CASE
    //                                 WHEN (
    //                                     a.sw_finalizado = '0'
    //                                     OR a.sw_finalizado is NULL
    //                                 ) THEN (
    //                                     CASE
    //                                         WHEN (
    //                                             a.sw_pendiente = '0'
    //                                             OR a.sw_pendiente is NULL
    //                                             OR a.sw_pendiente = '1'
    //                                         ) THEN (
    //                                             CASE
    //                                                 WHEN (
    //                                                     TO_CHAR(
    //                                                         a.fecha_minima_entrega,
    //                                                         'YYYY-MM-DD'
    //                                                     ) <= TO_CHAR(
    //                                                         now(),
    //                                                         'YYYY-MM-DD'
    //                                                     )
    //                                                     and TO_CHAR(
    //                                                         now(),
    //                                                         'YYYY-MM-DD'
    //                                                     ) <= TO_CHAR(
    //                                                         a.fecha_maxima_entrega,
    //                                                         'YYYY-MM-DD'
    //                                                     )
    //                                                 ) THEN '0'
    //                                                 WHEN (
    //                                                     TO_CHAR(
    //                                                         now(),
    //                                                         'YYYY-MM-DD'
    //                                                     ) > TO_CHAR(
    //                                                         a.fecha_maxima_entrega,
    //                                                         'YYYY-MM-DD'
    //                                                     )
    //                                                 ) THEN '1'
    //                                                 ELSE '2'
    //                                             END
    //                                         )
    //                                         WHEN (a.sw_pendiente = '2') THEN '4'
    //                                     END
    //                                 )
    //                                 WHEN (a.sw_finalizado = '1') THEN (
    //                                     CASE
    //                                         WHEN (
    //                                             a.sw_pendiente = '0'
    //                                             OR a.sw_pendiente is NULL
    //                                         ) THEN '3'
    //                                         WHEN (a.sw_pendiente = '1') THEN '3'
    //                                         WHEN (a.sw_pendiente = '2') THEN '4'
    //                                     END
    //                                 )
    //                             END
    //                         )
    //                         ELSE '5'
    //                     END
    //                 )
    //                 WHEN (
    //                     SELECT
    //                         count(distinct(usuario_id)) as usuario_id
    //                     FROM
    //                         hc_dispensacion_medicamentos_tmp
    //                     WHERE
    //                         evolucion_id = a.evolucion_id
    //                 ) = 0 THEN (
    //                     CASE
    //                         WHEN (
    //                             a.sw_finalizado = '0'
    //                             OR a.sw_finalizado is NULL
    //                         ) THEN (
    //                             CASE
    //                                 WHEN (
    //                                     a.sw_pendiente = '0'
    //                                     OR a.sw_pendiente is NULL
    //                                     OR a.sw_pendiente = '1'
    //                                 ) THEN(
    //                                     CASE
    //                                         WHEN (
    //                                             TO_CHAR(
    //                                                 a.fecha_minima_entrega,
    //                                                 'YYYY-MM-DD'
    //                                             ) <= TO_CHAR(now(), 'YYYY-MM-DD')
    //                                             and TO_CHAR(now(), 'YYYY-MM-DD') <= TO_CHAR(
    //                                                 a.fecha_maxima_entrega,
    //                                                 'YYYY-MM-DD'
    //                                             )
    //                                         ) THEN '0'
    //                                         WHEN (
    //                                             TO_CHAR(now(), 'YYYY-MM-DD') > TO_CHAR(
    //                                                 a.fecha_maxima_entrega,
    //                                                 'YYYY-MM-DD'
    //                                             )
    //                                         ) THEN '1'
    //                                         ELSE '2'
    //                                     END
    //                                 )
    //                                 WHEN a.sw_pendiente = '2' THEN '4'
    //                             END
    //                         )
    //                         WHEN (a.sw_finalizado = '1') THEN (
    //                             CASE
    //                                 WHEN (
    //                                     a.sw_pendiente = '0'
    //                                     OR a.sw_pendiente is NULL
    //                                 ) THEN '3'
    //                                 WHEN (a.sw_pendiente = '1') THEN '3'
    //                                 WHEN (a.sw_pendiente = '2') THEN '4'
    //                             END
    //                         )
    //                     END
    //                 )
    //             END AS estado_entrega,
    //             CASE
    //                 WHEN (
    //                     SELECT
    //                         count(distinct(usuario_id)) as usuario_id
    //                     FROM
    //                         hc_dispensacion_medicamentos_tmp
    //                     WHERE
    //                         evolucion_id = a.evolucion_id
    //                 ) = 1 THEN (
    //                     CASE
    //                         WHEN (
    //                             SELECT
    //                                 count(distinct(usuario_id)) as usuario_id
    //                             FROM
    //                                 hc_dispensacion_medicamentos_tmp
    //                             WHERE
    //                                 evolucion_id = a.evolucion_id
    //                                 and usuario_id = 1350
    //                         ) = 1 THEN (
    //                             CASE
    //                                 WHEN a.sw_finalizado = '0'
    //                                 OR a.sw_finalizado is NULL THEN (
    //                                     CASE
    //                                         WHEN a.sw_pendiente = '0'
    //                                         OR a.sw_pendiente is NULL
    //                                         OR a.sw_pendiente = '1' THEN(
    //                                             CASE
    //                                                 WHEN TO_CHAR(
    //                                                     a.fecha_minima_entrega,
    //                                                     'YYYY-MM-DD'
    //                                                 ) <= TO_CHAR(
    //                                                     now(),
    //                                                     'YYYY-MM-DD'
    //                                                 )
    //                                                 and TO_CHAR(
    //                                                     now(),
    //                                                     'YYYY-MM-DD'
    //                                                 ) <= TO_CHAR(
    //                                                     a.fecha_maxima_entrega,
    //                                                     'YYYY-MM-DD'
    //                                                 ) THEN 'Activa'
    //                                                 WHEN TO_CHAR(
    //                                                     now(),
    //                                                     'YYYY-MM-DD'
    //                                                 ) > TO_CHAR(
    //                                                     a.fecha_maxima_entrega,
    //                                                     'YYYY-MM-DD'
    //                                                 ) THEN 'Refrendar'
    //                                                 ELSE 'Falta ' || EXTRACT(
    //                                                     DAY
    //                                                     FROM
    //                                                         a.fecha_minima_entrega - timestamp 'now()'
    //                                                 ) + 1 || ' Dias'
    //                                             END
    //                                         )
    //                                         WHEN a.sw_pendiente = '2' THEN 'Todo pendiente'
    //                                     END
    //                                 )
    //                                 WHEN a.sw_finalizado = '1' THEN (
    //                                     CASE
    //                                         WHEN a.sw_pendiente = '0'
    //                                         OR a.sw_pendiente is NULL THEN 'Tto finalizo'
    //                                         WHEN a.sw_pendiente = '1' THEN 'Tratamiento finalizado'
    //                                         WHEN a.sw_pendiente = '2' THEN 'Todo pendiente'
    //                                     END
    //                                 )
    //                             END
    //                         )
    //                         ELSE (
    //                             SELECT
    //                                 nombre
    //                             FROM
    //                                 system_usuarios
    //                             WHERE
    //                                 usuario_id = (
    //                                     SELECT
    //                                         distinct(usuario_id) as usuario_id
    //                                     FROM
    //                                         hc_dispensacion_medicamentos_tmp
    //                                     WHERE
    //                                         evolucion_id = a.evolucion_id
    //                                 )
    //                         )
    //                     END
    //                 )
    //                 WHEN (
    //                     SELECT
    //                         count(distinct(usuario_id)) as usuario_id
    //                     FROM
    //                         hc_dispensacion_medicamentos_tmp
    //                     WHERE
    //                         evolucion_id = a.evolucion_id
    //                 ) = 0 THEN (
    //                     CASE
    //                         WHEN a.sw_finalizado = '0'
    //                         OR a.sw_finalizado is NULL THEN (
    //                             CASE
    //                                 WHEN a.sw_pendiente = '0'
    //                                 OR a.sw_pendiente is NULL
    //                                 OR a.sw_pendiente = '1' THEN(
    //                                     CASE
    //                                         WHEN TO_CHAR(
    //                                             a.fecha_minima_entrega,
    //                                             'YYYY-MM-DD'
    //                                         ) <= TO_CHAR(now(), 'YYYY-MM-DD')
    //                                         and TO_CHAR(now(), 'YYYY-MM-DD') <= TO_CHAR(
    //                                             a.fecha_maxima_entrega,
    //                                             'YYYY-MM-DD'
    //                                         ) THEN 'Activa'
    //                                         WHEN TO_CHAR(now(), 'YYYY-MM-DD') > TO_CHAR(
    //                                             a.fecha_maxima_entrega,
    //                                             'YYYY-MM-DD'
    //                                         ) THEN 'Refrendar'
    //                                         ELSE 'Falta ' || EXTRACT(
    //                                             DAY
    //                                             FROM
    //                                                 a.fecha_minima_entrega - timestamp 'now()'
    //                                         ) + 1 || ' Dias'
    //                                     END
    //                                 )
    //                                 WHEN a.sw_pendiente = '2' THEN 'Todo pendiente'
    //                             END
    //                         )
    //                         WHEN a.sw_finalizado = '1' THEN (
    //                             CASE
    //                                 WHEN a.sw_pendiente = '0'
    //                                 OR a.sw_pendiente is NULL THEN 'Tto finalizo'
    //                                 WHEN a.sw_pendiente = '1' THEN 'Tto finalizo'
    //                                 WHEN a.sw_pendiente = '2' THEN 'Todo pendiente'
    //                             END
    //                         )
    //                     END
    //                 )
    //             END AS descripcion_estado_entrega,
    //             "a"."sw_pendiente" as "sw_estado"
    //         from
    //             "dispensacion_estados" as "a"
    //             inner join "pacientes" as "b" on "a"."tipo_id_paciente" = "b"."tipo_id_paciente"
    //             and "a"."paciente_id" = "b"."paciente_id"
    //             left join "inv_tipos_bloqueos" as "f" on "b"."tipo_bloqueo_id" = "f"."tipo_bloqueo_id"
    //             and f.estado = '1'
    //             left join "medico_formula" as "e" on "a"."medico_id" = "e"."tercero_id"
    //             and "a"."evolucion_id" = "e"."evolucion_id"
    //         where
    //             a.formula_id = 37326048
    //             and a.tipo_formula = '0'
    //     ) as "a"
    //     inner join "planes_rangos" as "h" on "a"."plan_atencion" = "h"."plan_id"
    //     and "a"."tipo_afiliado_atencion" = "h"."tipo_afiliado_id"
    //     and "a"."rango_afiliado_atencion" = "h"."rango"
    //     inner join "planes" as "i" on "h"."plan_id" = "i"."plan_id"
    //     inner join "hc_evoluciones" as "c" on "c"."evolucion_id" = "a"."evolucion_id"
    // where
    //     a.numero_formula = 37326048
    //     and a.transcripcion_medica = '0'
    // limit
    //     '25'`;
    //     const query = knex.raw(sql, {});
    //     let result =  await this.Glb.builderSelectResponse(query);
    //     return this.Glb.checkQueryAll(result, 'Error al listar las formulas', null, null);
    // }
    
}

export default Query;