
import knex from '../../../config/db_connection';
import Error from '../../../global_helpers/error/error.helpers';
import Global from '../../../global_helpers/global.helpers';


class I013Query {

    Error: Error;
    Glb: Global;
    knex: any = knex;


    constructor() {
        this.Error = new Error();
        this.Glb = new Global();
    }

    async buscarFormula(obj){
        const query =  knex('esm_formula_externa as efe')
            .select(
                'efe.formula_papel',
                'efe.formula_id',
                'efe.tipo_id_paciente',
                'efe.paciente_id',
                knex.raw("pac.primer_nombre || ' ' || pac.segundo_nombre || ' ' || pac.primer_apellido || ' ' || pac.segundo_apellido as paciente"),
                knex.raw(`
                CASE 
                    WHEN (extract(month from efe.fecha_formula) < extract(month from now())) THEN '0'
                    ELSE '1'
                END as estado_fecha
                `),
                knex.raw("to_char(efe.fecha_formula, 'DD-MM-YYYY') as fecha"),
                knex.raw("CURRENT_DATE - CAST(efe.fecha_registro AS DATE) AS dias_diferencia"),
                'efe.sw_sincronizacion_dispensacion'
            )
            .join('esm_formulacion_despachos_medicamentos as efdm', 'efe.formula_id', 'efdm.formula_id')
            .join('bodegas_doc_numeraciones as bdn', 'efdm.bodegas_doc_id', 'bdn.bodegas_doc_id')
            .join('pacientes as pac', function() {
                this.on('efe.paciente_id', '=', 'pac.paciente_id')
                .andOn('efe.tipo_id_paciente', '=', 'pac.tipo_id_paciente');
            })
            .where('bdn.empresa_id', obj.empresaId)
            .modify((q) => {    
                if (obj.formulaId) {
                    q.andWhere('efe.formula_id', obj.formulaId);
                } else {
                    q.andWhere('efe.tipo_id_paciente', obj.tipoIdPaciente)
                    .andWhere('efe.paciente_id', obj.pacienteId)
                    .andWhere('efe.formula_papel', obj.formulaPapel)
                }
            })
            .whereIn('efe.sw_estado', ['0', '1'])
            .groupBy(
                'efe.formula_papel',
                'efe.formula_id',
                'efe.tipo_id_paciente',
                'efe.paciente_id',
                'paciente',
                'estado_fecha',
                'fecha',
                'dias_diferencia',
                'efe.sw_sincronizacion_dispensacion'
            ).orderBy("efe.fecha_registro", "desc");
        console.log('obj :::::::::::', obj);
            
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'No Ha Sido Dispensada o No Existe!!',  true);
    }

    //Productos_Formula
    async productosFormula(obj) {
        const efdmUnion = knex('esm_formulacion_despachos_medicamentos')
                .select(
                    'formula_id',
                    'bodegas_doc_id',
                    'numeracion',
                    knex.raw(`'ENTR' as tipo`)
                )
            .unionAll(function() {
                this.select(
                    'formula_id',
                    'bodegas_doc_id',
                    'numeracion',
                    knex.raw(`'PEND' as tipo`)
                ).from('esm_formulacion_despachos_medicamentos_pendientes');
            });

        const query = knex('esm_formula_externa as efe')
            .select(
                knex.raw('fc_descripcion_producto_alterno(bdd.codigo_producto) as descripcion'),
                'efdm.formula_id',
                'efdm.tipo',
                knex.raw("CURRENT_DATE - CAST(bd.fecha_registro AS DATE) AS dias_diferencia_desp"),
                'bd.fecha_registro as fecha_despacho',
                'bdd.consecutivo',
                'bdd.bodegas_doc_id',
                'bdd.numeracion',
                'bdd.codigo_producto',
                'efe.numero_entrega',
                'bdd.total_costo',
                knex.raw('(bdd.cantidad - bdd.cantidad_devuelta)::numeric::int as cantidad'),
                'bdd.lote',
                knex.raw(`TO_CHAR(bdd.fecha_vencimiento, 'YYYY-MM-DD') as fecha_vencimiento`)
            )
            .join(efdmUnion.as('efdm'), 'efe.formula_id', 'efdm.formula_id')  
            .join('bodegas_documentos as bd', function() {
                this.on('efdm.bodegas_doc_id', '=', 'bd.bodegas_doc_id')
                    .andOn('efdm.numeracion', '=', 'bd.numeracion');
            })
            .join('bodegas_documentos_d as bdd', function() {
                this.on('bd.bodegas_doc_id', '=', 'bdd.bodegas_doc_id')
                    .andOn('bd.numeracion', '=', 'bdd.numeracion');
            })
            .join('bodegas_doc_numeraciones as bdn', 'bd.bodegas_doc_id', 'bdn.bodegas_doc_id')
            .join('inventarios_productos as invp', 'bdd.codigo_producto', 'invp.codigo_producto')
            .whereIn('efe.sw_estado', ['0', '1'])
            .where(knex.raw('(bdd.cantidad - bdd.cantidad_devuelta) > 0'))
            .where('bdn.empresa_id', obj.empresaId)
            .modify((q) => {    
                if (obj.formulaId) {
                    q.andWhere('efe.formula_id', obj.formulaId);
                } else {
                    q.where('efe.tipo_id_paciente', obj.tipoIdPaciente)
                    .where('efe.paciente_id', obj.pacienteId)
                    .where('efe.formula_papel', obj.formulaPapel);
                }
                if (obj.codigoBarras) {
                    q.andWhere('invp.codigo_barras', obj.codigoBarras);
                }
                if (obj.descripcion) {
                    q.andWhere('invp.descripcion', 'ILIKE', `%${obj.descripcion}%`);
                }
            })
            .orderBy([
                { column: 'descripcion', order: 'asc' },
                { column: 'descripcion', order: 'asc' },
                { column: 'lote', order: 'asc' }
            ]);

        console.log('productosFormula :::::::::::', query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'No se ha encontrado ningún producto');
    }

    async registrarTmpDevolucionesFormulaMedica(obj, transaccion = null) {
        var query = knex("inv_bodegas_movimientos_tmp_devoluciones_formula_medica").insert({
            usuario_id: obj.usuarioId,
            doc_tmp_id: obj.docTempId,
            formula_id: obj.formulaId,
            formula_papel: obj.formulaPapel
        });
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.query({result, cero:'No se ha registrado el temporal de la devoclución', transaccion});

    }

    async actualizarCantDevueltaDespFormulaMedica(obj, transaccion = null) {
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
        return this.Glb.query({result, cero:'Error al actualizar la cantidad devuelta de la formula medica.', transaccion});
    }


    async anularFormulaExterna(obj, transaccion = null) {
        let query = knex('esm_formula_externa')
            .where({
                formula_id: obj.formulaId,
                tipo_id_paciente: obj.tipoIdPaciente,
                paciente_id: obj.pacienteId,
            }).update({
                sw_estado: '2',
                fecha_modificacion: 'now()'
          });
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.query({result, cero:'Error al actualizar la cantidad devuelta de la formula medica.', transaccion});
    }


    

    
}

export default I013Query;
