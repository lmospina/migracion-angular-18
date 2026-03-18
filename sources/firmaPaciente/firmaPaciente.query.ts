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


    async buscarFormula(obj) {


        var subQuery = (obj.tipoBusqueda === '0' || obj.tipoBusqueda === '1' || obj.tipoBusqueda === '2' || obj.tipoBusqueda === '3') ? 
        `hfa.numero_formula = '${obj.filtroBusqueda}'
                        and de.tipo_formula = '${obj.tipoBusqueda}' `

        : ((obj.tipoBusqueda === 'EV') ? `he.evolucion_id = '${obj.filtroBusqueda}'`: ` true ` )

        console.log("obj buscarFormula >>>>>>>>>> ",obj);
        




        var sql = ((obj.tipoBusqueda != 'FE')) ? `
        select
            he.evolucion_id,
            hfa.numero_formula, 
            de.tipo_formula,
            p.primer_apellido || ' ' || p.segundo_apellido as apellidos,
            p.primer_nombre || ' ' || p.segundo_nombre as nombres,
            p.tipo_id_paciente,
            p.paciente_id,
            p.email,
            p.celular_telefono,
            hfa.fecha_registro,
            hfa.fecha_formulacion,
            he.prefijo_empresa,
            fp.evolucion_id as existeFirma,
            fp.dataurl,
            ea.plan_atencion,
            CASE 
                WHEN ea.plan_atencion IN (38, 39, 43, 44, 8, 7)
                THEN TRUE
                ELSE FALSE
            END AS necesita_autorizacion,
            true as tipo_formula_HC
        from
            hc_evoluciones he
        inner join 
            hc_formulacion_antecedentes hfa on
            he.evolucion_id = hfa.evolucion_id
        inner join dispensacion_estados de 
            on de.evolucion_id = he.evolucion_id
        inner join pacientes p 
            on p.tipo_id_paciente = de.tipo_id_paciente
            and p.paciente_id = de.paciente_id
        left join firma_paciente fp
            on fp.evolucion_id = he.evolucion_id
        left join eps_afiliados ea
            on ea.afiliado_tipo_id = p.tipo_id_paciente and ea.afiliado_id = p.paciente_id
        where
            he.prefijo_empresa = '${obj.prefijo_empresa}'
            and ${subQuery}
            group by 1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16;`
            :
            `
            select
                efe.formula_papel as formula_papel,
                efe.formula_id as numero_formula,
                efe.tipo_formula,
                primer_apellido || ' ' || p.segundo_apellido as apellidos,
                primer_nombre || ' ' || p.segundo_nombre as nombres,
                p.tipo_id_paciente,
                p.paciente_id,
                p.email,
                p.celular_telefono,
                efe.fecha_formula as fecha_registro,
                efe.fecha_formula as fecha_formulacion,
                fp.dataurl,
                ea.plan_atencion,
                CASE 
                    WHEN ea.plan_atencion IN (38, 39, 43, 44, 8, 7)
                    THEN TRUE
                    ELSE FALSE
                END AS necesita_autorizacion,
                false as tipo_formula_HC 
            from
                esm_formula_externa efe
                inner join pacientes p on p.tipo_id_paciente = efe.tipo_id_paciente
                and p.paciente_id = efe.paciente_id
                left join esm_firma_paciente fp on fp.formula_id = efe.formula_id
                left join eps_afiliados ea
                    on ea.afiliado_tipo_id = p.tipo_id_paciente and ea.afiliado_id = p.paciente_id
            where
                efe.formula_papel = '${obj.filtroBusqueda}'
                and p.tipo_id_paciente ='${obj.tipo_id_paciente}'
                and p.paciente_id ='${obj.paciente_id}'`;

        const query = knex.raw(sql, { 1: obj.usuarioId });
        console.log("Query de buscarFormula >>> ", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);

    }

    async listarMedicamentosEsmXLote (obj)
    {
        var date = new Date();
        var fecha_hoy = ("0" + date.getDate()).slice(-2) + '-' + ("0" + (date.getMonth() + 1)).slice(-2) + '-' + date.getFullYear();
        var columnas = [
            "ip.producto_id AS codigo_producto",
            knex.raw("round(dd.cantidad) as numero_unidades"),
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
            "d.numeracion"
        ];

        var query = knex.select(columnas)
            .from(function () {
                this.select(["*"]).from("esm_formulacion_despachos_medicamentos").where("formula_id", obj.formula_id).as("dc");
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
            .leftJoin("esm_formula_externa AS efe", function () {
                this.on("dc.formula_id", "efe.formula_id");
            })
            .leftJoin("inv_bodegas_movimiento_devoluciones_formula_medica AS dvl", function () {
                this.on("efe.formula_papel", "dvl.formula_papel")
                    .andOn("efe.formula_id", "dvl.formula_id")
            })
            .leftJoin("inv_bodegas_movimiento_d AS ibmd", function () {
                this.on("dvl.prefijo", "ibmd.prefijo")
                    .andOn("dvl.numero", "ibmd.numero")
                    .on("dd.codigo_producto", "ibmd.codigo_producto")
                    .on("dd.lote", "ibmd.lote")
                // .andOn("dd.codigo_producto", "!=", "ibmd.codigo_producto")
                // .andOn("dd.lote", "!=", "ibmd.lote");
            })
            .where(function () {
                if (obj.imprimir_actual) {
                    this.where(knex.raw("dc.formula_id = " + obj.formula_id)).andWhere(knex.raw("to_char(d.fecha_registro, 'dd-mm-YYYY') = '" + fecha_hoy + "'"));
                } else {
                    this.where(knex.raw("dc.formula_id = " + obj.formula_id));
                }
            })
            .andWhere(knex.raw("ibmd.prefijo IS NULL"));

        console.log("Query de listarMedicamentosEsmXLote >>> ", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async obtenerPendientesEnt (obj)
    {
        var columnas = [
            "ip.producto_id AS codigo_producto",
            knex.raw("round(dd.cantidad) AS numero_unidades"),
            knex.raw("to_char(dd.fecha_vencimiento, 'YYYY-mm-dd') as fecha_vencimiento"),
            "dd.lote",
            knex.raw("fc_descripcion_producto_alterno(dd.codigo_producto) AS descripcion_prod"),
            "dd.sw_pactado",
            "dd.total_costo",
            knex.raw("ip.codigo_producto as codigo_formulado"),
            "d.bodegas_doc_id",
            "d.numeracion",
            knex.raw("'Pendientes' AS entrega")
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
                this.where(knex.raw("tmp.formula_id = " + obj.formula_id))
                    .andWhere(
                        knex.raw(`d.fecha_registro = (select
                            max(bd.fecha_registro)
                        from
                            esm_formulacion_despachos_medicamentos_pendientes efdmp
                            inner join bodegas_documentos bd on efdmp.bodegas_doc_id = bd.bodegas_doc_id
                            and efdmp.numeracion = bd.numeracion
                        where
                            efdmp.formula_id = ${obj.formula_id})`)
                    )
            });

        console.log("Query de obtenerPendientesEnt >>> ", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    /**
     * 
     * @param obj array que contiene los campos necesarios:
     * bodegas_doc_id: Id bodegas del movimiento en bodegas_documentos
     * numeracion: Numero del movimiento en bodegas_documentos
     * @param transaccion 
     * @returns 
     */

    async validarFirma (obj, transaccion = null)
    {  
        console.log("obj >>>>>>> ", obj);

        const isFE = !(obj.tipo_formula_hc == true);
        const searchField = isFE ? "formula_id" : "evolucion_id";
        const searchValue = isFE ? obj.formula_id : obj.evolucion_id;
        const tablePrefix = isFE ? "esm_" : "";

        let query = knex.select()
        .from(`${tablePrefix}firma_paciente`)
        .where('bodegas_doc_id', obj.bodegas_doc_id)
        .where('numeracion', obj.numeracion)
        .where(searchField,searchValue);

        // if ((obj.tipo_formula_hc == true)) {
        //     query.from('firma_paciente')
        //     .where('evolucion_id', obj.evolucion_id)
        // }else {
        //     query.from('esm_firma_paciente')
        //     .where('formula_id', obj.formula_id);
        // }

        if (transaccion) query.transacting(transaccion);
        console.log("Query de validarFirma >>> ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result);

    }

    async verNovedadesEntrega(obj, transaccion = null) {
        console.log("obj >>>> ", obj);

        var query = knex.select([
            knex.raw(`DISTINCT ON ("novedad_entrega", "evidencia_novedad") evidencia_novedad`),
            knex.raw(` to_char("fecha_registro", 'YYYY-MM-DD HH24:MI') AS fecha_registro`),
            "novedad_entrega"
        ])

            .from('novedades_entrega')
            .where('formula_id', obj.formula_id)
            .andWhere(knex.raw(`(codigo_medicamento) in (${obj.productos.map(producto => `'${producto.codigo_formulado}'`).join(',')})`))
            .orderBy("novedad_entrega", "evidencia_novedad");

            if (transaccion) query.transacting(transaccion);
            console.log("Query de traerMunicipioFarmacia", this.Glb.sql(query));
            let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
            // return this.Glb.checkQueryAll(result, 'Error al traer las novedades.', null, null, transaccion);
            return this.Glb.checkQueryAll(result);
    }

    async traerMunicipioFarmacia (obj, transaccion = null)
    {
        console.log("obj en traerMunicipioFarmacia >>>> ", obj);

        var query = knex.select([
            knex.raw(`b.descripcion AS bodega_descripcion`),
            knex.raw(`mpios.municipio AS municipio_descripcion`)
        ])
        .from('bodegas as b')
        .innerJoin('centros_utilidad as cu', function () {
            this.on("b.empresa_id", "cu.empresa_id")
                .on("b.centro_utilidad", "cu.centro_utilidad")
        })
        .innerJoin('tipo_mpios as mpios', function () {
            this.on("cu.tipo_pais_id", "mpios.tipo_pais_id")
                .on("cu.tipo_dpto_id", "mpios.tipo_dpto_id")
                .on("cu.tipo_mpio_id", "mpios.tipo_mpio_id")
        })
        .where("b.empresa_id", obj.empresaId)
        .andWhere("b.centro_utilidad", obj.centroUtilidadId)
        .andWhere("b.bodega", obj.bodegaId)


        if (transaccion) query.transacting(transaccion);
        console.log("Query de traerMunicipioFarmacia", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al traer los municipios', null, null, transaccion);
    }

    async ingresarNovedadEntrega (obj, transaccion = null)
    {
        console.log("obj ingresarNovedadEntrega >>>> ", obj);
        
        var productos = obj.codigo_medicamento

        var novedad = (obj.pariente != '')?`${obj.novedad_entrega} - ${obj.pariente }`:obj.novedad_entrega

        var query = knex('novedades_entrega')
        .insert(
            productos.map(producto=>({
                novedad_entrega: novedad,
                formula_id: obj.formula_id,
                evidencia_novedad: obj.evidencia_novedad,
                codigo_medicamento: producto.codigo_formulado,
            }))
        ).returning('formula_id');

        console.log("Query de ingresarNovedadEntrega", this.Glb.sql(query));
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al ingresar las novedades.', null, null, transaccion);
    }

    async guardarFirma(obj, transaccion = null)
    {
        console.log("obj guardarFirma >>>> ", obj);

        let query= null;
        var campos = {
            bodegas_doc_id: obj.bodegasDocId,
            numeracion: obj.numeracion,
            // evolucion_id: obj.evolucion_id,
            tipo_id_paciente: obj.tipo_id_paciente,
            paciente_id: obj.paciente_id,
            dataurl: obj.firma,
            sede: obj.sede,
            ciudad: obj.ciudad,
            nombre_paciente: obj.nombre_paciente,
            numero_telefono: obj.numero_telefono,
            correo_electronico: obj.correo_electronico,
            nombre_representante: obj.nombre_representante,
            identificacion_representante: obj.identificacion_representante,
            pdf_autorizacion: obj.pdf_autorizacion,
            parentesco_representante: obj.parentesco_representante
        }

        if (obj.tipo_formula_hc == true) {

            query = knex('firma_paciente').
                insert([{ ...campos, evolucion_id: obj.evolucion_id }])
                .returning('evolucion_id');
        } else {
            query = knex('esm_firma_paciente').
                insert([{ ...campos, formula_id: obj.numero_formula }])
                .returning('formula_id');
        }

        console.log("Query de guardarFirma ", this.Glb.sql(query));
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result, 'Error al ingresar las novedades.', null, null, transaccion);
    }

    async listar_entregas(obj, transaccion = null) {

        var subCampos = [
            "bodegas_doc_id",
            "numeracion",
            "evolucion_id",
            knex.raw(`ROW_NUMBER() OVER () AS num_entrega`),
        ];

        var columnas = [
            "hfd.evolucion_id",
            "bd.bodegas_doc_id",
            "bd.numeracion",
            knex.raw(`CONCAT(hfd.tipo_dispensacion,': #',hfd.num_entrega, ' - fecha entrega: ', bd.fecha_registro::date, ' - firma: ', CASE WHEN fp.dataurl IS NOT NULL THEN 'SÍ' ELSE 'NO' END) AS descripcion`),
            knex.raw(`(fp.dataurl IS NOT NULL) AS estaFirmado`),
        ];

        var subquery = knex.select([...subCampos, knex.raw(`'Pendiente' as tipo_dispensacion`)]).from("hc_formulacion_despachos_medicamentos_pendientes").where("evolucion_id", obj.evolucion_id)
            .union(function () {
                this.select([...subCampos, knex.raw(`'Entrega' as tipo_dispensacion`)]).from("hc_formulacion_despachos_medicamentos").where("evolucion_id", obj.evolucion_id)
            }).as("hfd")

        var query = knex.column(columnas).from(subquery)
            .innerJoin("bodegas_documentos AS bd", function () {
                this.on("bd.bodegas_doc_id", "hfd.bodegas_doc_id").andOn("bd.numeracion", "hfd.numeracion");
            })
            .leftJoin("firma_paciente AS fp", function () {
                this.on("fp.bodegas_doc_id", "hfd.bodegas_doc_id").andOn("fp.numeracion", "hfd.numeracion");
            })

            // if (obj.entrega_especifica) {
            //     query.where("bd.bodegas_doc_id", obj.bodegas_doc_id)
            //     query.where("bd.numeracion", obj.numeracion)
            // }

        console.log("Query de listar_entregas ", this.Glb.sql(query));
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.checkQueryAll(result, 'Error al listar las entregas.', null, null, transaccion);
        return this.Glb.checkQueryAll(result);
    }

    
    async listar_entregas_formulacion_externa(obj, transaccion = null) {


        // Crear la cadena de texto separada por comas
        const formulas_id: string = obj.formula_id.join(', ');

        var subCampos = [
            "bodegas_doc_id",
            "numeracion",
            "formula_id",
            knex.raw(`ROW_NUMBER() OVER () AS num_entrega`),
        ];

        var columnas = [
            "efdmt.formula_id",
            "bd.bodegas_doc_id",
            "bd.numeracion",
            knex.raw(`CONCAT(efdmt.tipo_dispensacion,': #',efdmt.num_entrega, ' - fecha entrega: ', bd.fecha_registro::date, ' - firma: ', CASE WHEN efp.dataurl IS NOT NULL THEN 'SÍ' ELSE 'NO' END) AS descripcion`),
            knex.raw(`(efp.dataurl IS NOT NULL) AS estaFirmado`),
            "bd.fecha_registro"
        ];

        var subquery = knex.select([...subCampos, knex.raw(`'pendiente' as tipo_dispensacion`)]).from("esm_formulacion_despachos_medicamentos_pendientes as d").where(knex.raw(`formula_id in (${formulas_id})`))
            .whereExists(function() {
                this.select(1)
                .from('bodegas_documentos_d as bdd')
                .whereRaw('bdd.bodegas_doc_id = d.bodegas_doc_id')
                .andWhereRaw('bdd.numeracion = d.numeracion');
            })
            .union(function () {
                this.select([...subCampos, knex.raw(`'entrega' as tipo_dispensacion`)]).from("esm_formulacion_despachos_medicamentos as d").where(knex.raw(`formula_id in (${formulas_id})`))
                .whereExists(function() {
                    this.select(1)
                    .from('bodegas_documentos_d as bdd')
                    .whereRaw('bdd.bodegas_doc_id = d.bodegas_doc_id')
                    .andWhereRaw('bdd.numeracion = d.numeracion');
                })
            }).as("efdmt")

        var query = knex.column(columnas).from(subquery)
            .innerJoin("bodegas_documentos AS bd", function () {
                this.on("bd.bodegas_doc_id", "efdmt.bodegas_doc_id").andOn("bd.numeracion", "efdmt.numeracion");
            })
            .leftJoin("esm_firma_paciente AS efp", function () {
                this.on("efp.bodegas_doc_id", "efdmt.bodegas_doc_id").andOn("efp.numeracion", "efdmt.numeracion");
            }).orderBy("bd.fecha_registro", "desc");

        console.log("Query de listar_entregas_formulacion_externa ", this.Glb.sql(query));
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.checkQueryAll(result, 'Error al listar las entregas.', null, null, transaccion);
        return this.Glb.checkQueryAll(result);
    }

    // async obtenerDetalleEntrega_old(obj, transaccion = null)
    // {

    //     var subCampos = [
    //         "bodegas_doc_id",
    //         "numeracion",
    //     ];

    //     var columnas = [
    //         "bd.bodegas_doc_id",
    //         "bd.numeracion",
    //         "bdd.codigo_producto",
    //         knex.raw(`fc_descripcion_producto_alterno (bdd.codigo_producto) as descripcion_prod`),
    //         "bdd.fecha_vencimiento",
    //         "bdd.lote",
    //         "bdd.sw_pactado",
    //         "bdd.total_costo",
    //         knex.raw(`round(bdd.cantidad) as numero_unidades`),
    //         "query1.tipo_dispensacion",
    //     ];

    //     var subquery = null

    //     if (obj.tipoBusqueda != 'FE') {
    //         subquery = knex.select([...subCampos, knex.raw(`'Pendientes' as tipo_dispensacion`)]).from("hc_formulacion_despachos_medicamentos_pendientes").where("evolucion_id", obj.evolucion_id)
    //         .union(function () {
    //             this.select([...subCampos, knex.raw(`'entrega' as tipo_dispensacion`)]).from("hc_formulacion_despachos_medicamentos").where("evolucion_id", obj.evolucion_id)
    //         }).as("query1");
    //     } else {
    //         subquery =  knex.select([...subCampos, knex.raw(`'pendiente' as tipo_dispensacion`)]).from("esm_formulacion_despachos_medicamentos_pendientes").where("formula_id", obj.formula_id)
    //         .union(function () {
    //             this.select([...subCampos, knex.raw(`'entrega' as tipo_dispensacion`)]).from("esm_formulacion_despachos_medicamentos").where("formula_id", obj.formula_id)
    //         }).as("query1")
    //     }

    //         var query = knex.column(columnas).from(subquery)
    //         .innerJoin("bodegas_documentos AS bd", function () {
    //             this.on("bd.bodegas_doc_id", "query1.bodegas_doc_id").andOn("bd.numeracion", "query1.numeracion");
    //         })
    //         .innerJoin("bodegas_documentos_d AS bdd", function () {
    //             this.on("bd.bodegas_doc_id", "bdd.bodegas_doc_id").andOn("bd.numeracion", "bdd.numeracion");
    //         })
    //         .innerJoin("inventarios_productos AS ip", function () {
    //             this.on("ip.codigo_producto", "bdd.codigo_producto")
    //         })
    //         .leftJoin("medicamentos_entrega_anulados AS mea", function () {
    //             this.on("bd.bodegas_doc_id", "mea.bodegas_doc_id")
    //                 .andOn("bd.numeracion", "mea.numeracion")
    //                 .on("mea.codigo_producto", "bdd.codigo_producto")
    //                 .on("mea.lote", "bdd.lote")
    //         }). where("bd.bodegas_doc_id", obj.bodegas_doc_id)
    //             .andWhere("bd.numeracion", obj.numeracion)

    //     console.log("Query de obtenerDetalleEntrega ", this.Glb.sql(query));
    //     if (transaccion) query.transacting(transaccion);
    //     let result = await this.Glb.builderSelectResponse(query, true, transaccion);
    //     // return this.Glb.checkQueryAll(result, 'Error al listar las entregas.', null, null, transaccion);
    //     return this.Glb.checkQueryAll(result);
    // }

    async obtenerDetalleEntrega(obj, transaccion = null)
    {// 1. Definición de configuración (fácil de extender)
        const isFE = obj.tipoBusqueda === 'FE';
        const searchField = isFE ? "formula_id" : "evolucion_id";
        const searchValue = isFE ? obj.formula_id : obj.evolucion_id;
        const tablePrefix = isFE ? "esm" : "hc";

        const subCampos = ["bodegas_doc_id", "numeracion"];

        // 2. Construcción dinámica del Subquery (evitamos repetir .union)
        const subquery = knex
            .select([...subCampos, knex.raw("'Pendientes' as tipo_dispensacion")])
            .from(`${tablePrefix}_formulacion_despachos_medicamentos_pendientes`)
            .where(searchField, searchValue)
            .unionAll(function () {
                this.select([...subCampos, knex.raw("'entrega' as tipo_dispensacion")])
                    .from(`${tablePrefix}_formulacion_despachos_medicamentos`)
                    .where(searchField, searchValue);
            })
            .as("query1");

        // 3. Columnas principales (limpias)
        const columnas = [
            "bd.bodegas_doc_id",
            "bd.numeracion",
            "bdd.codigo_producto",
            knex.raw("fc_descripcion_producto_alterno(bdd.codigo_producto) as descripcion_prod"),
            "bdd.fecha_vencimiento",
            "bdd.lote",
            "bdd.sw_pactado",
            "bdd.total_costo",
            knex.raw("round(bdd.cantidad) as numero_unidades"),
            "query1.tipo_dispensacion",
        ];

        // 4. Query Principal
        const query = knex
            .column(columnas)
            .from(subquery)
            .innerJoin("bodegas_documentos AS bd", (j) => {
                j.on("bd.bodegas_doc_id", "query1.bodegas_doc_id")
                    .andOn("bd.numeracion", "query1.numeracion");
            })
            .innerJoin("bodegas_documentos_d AS bdd", (j) => {
                j.on("bd.bodegas_doc_id", "bdd.bodegas_doc_id")
                    .andOn("bd.numeracion", "bdd.numeracion");
            })
            .innerJoin("inventarios_productos AS ip", "ip.codigo_producto", "bdd.codigo_producto")
            .leftJoin("medicamentos_entrega_anulados AS mea", (j) => {
                j.on("bd.bodegas_doc_id", "mea.bodegas_doc_id")
                    .andOn("bd.numeracion", "mea.numeracion")
                    .andOn("mea.codigo_producto", "bdd.codigo_producto")
                    .andOn("mea.lote", "bdd.lote");
            })
            .where("bd.bodegas_doc_id", obj.bodegas_doc_id)
            .andWhere("bd.numeracion", obj.numeracion);

        // 5. Ejecución
        if (transaccion) query.transacting(transaccion);

        console.log("Query de obtenerDetalleEntrega ", this.Glb.sql(query));

        const result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.checkQueryAll(result);
    }

}

export default Query;
