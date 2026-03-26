import cnst from '../../lib/Constants';
import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Cnts from '../../lib/Constants';
import { IActualizacionCaso, IFiltrosBusqueda } from './pqrs.interface';
import * as fs from 'fs';
import * as path from 'path';
import { th } from 'date-fns/locale';

class PqrsQuery {
    Error: Error;
    Glb: Global;
    knex: any = knex;

    constructor() {
        this.Error = new Error();
        this.Glb = new Global();
    }

    /**
     * Listar logistica o servicio al cliente
     */
    async listarAreaEmpresa(obj) {
        const query = this.knex('areas_empresa')
            .select('id', 'empresa_id', 'codigo', 'descripcion')
            .where('empresa_id', obj.empresa_id);

        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'No hay datos que mostrar');
    }

    /**
     * Listar farmacias dependiendo de los permisos asignados
     */
    async listarFarmacia(obj) {
        const query = this.knex('bodegas as bod')
            .select(
                'bod.descripcion',
                'ud.empresa_id',
                'ud.centro_utilidad',
                'ud.bodega',
                'ud.usuario_id',
                'ud.sw_activo',
                'ud.sw_privilegios',
            )
            .innerJoin('userpermisos_dispensacion as ud', function () {
                this.on('bod.empresa_id', '=', 'ud.empresa_id').andOn(
                    'ud.bodega', '=', 'bod.bodega');
            })
            .where('ud.usuario_id', obj.usuarioId)
            .andWhere('ud.sw_activo', '1')
            .orderBy('bod.descripcion', 'ASC');

        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'No hay datos que mostrar');
    }

    /**
     * Listar prioridades
     */
    async listarPrioridad(obj) {
        const query = this.knex('esm_prioridades_caso as a')
            .select(
                'a.areas_empresa_id',
                'a.nombre',
                'a.id as idPrioridad',
                'b.descripcion',
                'b.id',
            )
            .innerJoin('areas_empresa as b', 'b.id', 'a.areas_empresa_id')
            .where('a.areas_empresa_id', obj.descripcionId);

        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'No hay datos que mostrar');
    }

    /**
     * Listar categoria casos servicio al cliente
     */
    async ListarCategoriaSc(obj) {
        const query = this.knex('categoria_casos_pqrs')
            .select('id', 'codigo', 'descripcion', 'area_empresa_id')
            .where('area_empresa_id', obj.area_empresa_id);

        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'No hay datos que mostrar');
    }

    /**
     * Listar paciente
     */
    async listarPaciente(obj) {
        const query = this.knex('pacientes')
            .select(
                this.knex.raw(
                    "primer_nombre || ' ' || segundo_nombre as nombre_paciente",
                ),
                this.knex.raw(
                    "primer_apellido || ' ' || segundo_apellido as apellidos_paciente",
                ),
                'paciente_id',
                'tipo_id_paciente',
                'sexo_id',
                'fecha_nacimiento',
                'residencia_direccion',
                'residencia_telefono',
                'celular_telefono',
                'email',
                this.knex.raw("'PACIENTE' as tipo_registro"),
                // Campos nulos para terceros (mantener estructura)
                this.knex.raw('null as direccion'),
                this.knex.raw('null as telefono'),
                this.knex.raw('null as celular'),
            )
            .where('paciente_id', obj.paciente_id)
            .andWhere('tipo_id_paciente', obj.tipo_id_paciente);

        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, null, true);
    }

    /*
    * Validar que el documento exista y liste el tipo cliente, este si es cliente
    */
    async validarDocumentoClientes(obj) {
         let query = this.knex(
            'inv_bodegas_movimiento_despachos_clientes as a',
        )
            .select(
                'a.prefijo',
                'a.numero',
                'a.tipo_id_tercero as tipoIden',
                'a.tercero_id as numDocCli',
                'b.nombre_tercero as nombreCliente',
                'c.empresa_id',
                'c.centro_utilidad',
                'c.bodega'
            )
            .innerJoin('terceros as b', function () {
                this.on(
                    'a.tipo_id_tercero',
                    '=',
                    'b.tipo_id_tercero',
                ).andOn('a.tercero_id', '=', 'b.tercero_id');
            })
            .innerJoin('inv_bodegas_movimiento as c', function(){
                this.on(
                    'a.prefijo', '=', 'c.prefijo',
                ).andOn('a.numero', '=', 'c.numero');
            })
            .where('a.prefijo', obj.tipoBusqueda)
            .andWhere('a.numero', obj.terminoBusqueda);

        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, null, true);
    }

    /*
    *Validar que el documento exista y liste el tipo cliente, si es farmacia (sin validar permisos)
    */
    async validarDocumentoFarmaciaSinPermisos(obj) {
        let query = this.knex(
            'inv_bodegas_movimiento_despachos_farmacias as a',
        )
            .select(
                'a.prefijo',
                'a.numero',
                'c.descripcion as nombreFarmacia',
                'b.farmacia_id',
                'b.bodega',
                'b.centro_utilidad',
            )
            .innerJoin(
                'solicitud_productos_a_bodega_principal as b',
                'a.solicitud_prod_a_bod_ppal_id',
                'b.solicitud_prod_a_bod_ppal_id',
            )
            .innerJoin('bodegas as c', function () {
                this.on('b.farmacia_id', '=', 'c.empresa_id').andOn(
                    'b.bodega',
                    '=',
                    'c.bodega',
                );
            })
            .where('a.prefijo', obj.tipoBusqueda)
            .andWhere('a.numero', obj.terminoBusqueda);

        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, null, true);
    }

    /*
    *Validar que el documento exista y liste el tipo cliente, si es farmacia
    */
    async validarDocumentoFarmacia(obj) {
        let query = this.knex(
            'inv_bodegas_movimiento_despachos_farmacias as a',
        )
            .select(
                'a.prefijo',
                'a.numero',
                'c.descripcion as nombreFarmacia',
                'b.farmacia_id',
                'b.bodega',
                'b.centro_utilidad',
            )
            .innerJoin(
                'solicitud_productos_a_bodega_principal as b',
                'a.solicitud_prod_a_bod_ppal_id',
                'b.solicitud_prod_a_bod_ppal_id',
            )
            .innerJoin('bodegas as c', function () {
                this.on('b.farmacia_id', '=', 'c.empresa_id').andOn(
                    'b.bodega',
                    '=',
                    'c.bodega',
                );
            })
            .innerJoin('userpermisos_dispensacion as ud', function () {
                this.on('b.farmacia_id', '=', 'ud.empresa_id')
                .andOn('b.bodega', '=', 'ud.bodega')
                .andOn('b.centro_utilidad', '=', 'ud.centro_utilidad');
            })
            .where('a.prefijo', obj.tipoBusqueda)
            .andWhere('a.numero', obj.terminoBusqueda)
            .andWhere('ud.usuario_id', obj.usuarioId)
            .andWhere('ud.sw_activo', '1');

        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, null, true);
    }

    /*
    * CREAR CASOS LOGISTICA
    */
    async crearCasoLogistica(datos, transaccion = null) {
        let query = this.knex('esm_registro_pqrs_logistica')
                .insert({
                    codigo:           this.knex.raw("'LO' || lastval()"),
                    areas_empresa_id: datos.responsable,
                    estado_codigo:    'A001',
                    prioridad:        datos.prioridad,
                    usuario_id:       datos.usuarioId,
                    numero_documento: datos.numDocuDespacho,
                    tipo_documento:   datos.prefijoDoc,
                    tercero_id:       datos.tercero_id,
                    tipo_id_tercero:  datos.tipo_cliente,
                    fecha_recepcion:  datos.fecha_recepcion,
                    fecha_registro:   'now()',
                    empresa_id:       datos.empresa_id,
                    centro_utilidad:  datos.centro_utilidad,
                    bodega:           datos.bodega,
                    archivo:          datos.nombreArchivo,
                    dusoft_nuevo:     true,
                })
                .returning('codigo');
            let resultado = await this.Glb.builderSelectResponseTrx(query, transaccion);
            return await this.Glb.checkQueryAll(resultado, 'No se pudo insertar el caso', 'codigo');
    }

    /*
    * CREAR CASOS SERVICIO AL CLIENTE
    */
    async crearCasoCliente(datos, transaccion = null){
        let query = this.knex('esm_registro_pqrs_servicio_al_cliente')
            .insert({
                codigo: this.knex.raw("'SC' || lastval()"),
                estado_codigo: 'A001',
                fecha_registro: 'now()',
                usuario_id: datos.usuarioId,
                areas_empresa_id: datos.areas_empresa_id,
                categoria_id:  datos.categoria_id,
                prioridad: datos.prioridad,
                paciente_id: datos.paciente_id,
                tipo_id_paciente: datos.tipo_id_paciente,
                empresa_id: datos.empresa_id,
                centro_utilidad: datos.centro_utilidad,
                bodega: datos.bodega,
                archivo: datos.nombreArchivo,
                dusoft_nuevo: true,
            }).returning('codigo');
            console.log("=== QUERY CREAR CASO SERVICIO AL CLIENTE ===", query.toString());
        let resultado = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return await this.Glb.checkQueryAll(resultado, 'No se pudo insertar el caso', 'codigo');
    }

    async insertarDetalleCasos(observacionInsert, transaccion = null){
        let query = knex('esm_registro_pqrs_d').insert(observacionInsert);
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'No documentos que mostrar');
    }

    async insertarProductosCasoLogistica(productosInserts, transaccion = null){
        let query = knex('esm_registro_pqrs_logistica_productos').insert(productosInserts);
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'No documentos que mostrar');
    }

    /*
    * LISTAR TODOS LOS CASOS CON FILTROS

    async listarCasos(filtros: any){
        let queryLogisticaCompleta = this.knex(
            'esm_registro_pqrs_logistica as erpl',
        )
            .select(
                'erpl.codigo',
                'erpl.archivo',
                'ae.descripcion as asignado',
                'epc.dias_vigencia',
                this.knex.raw('epc.nombre as "prioridad_caso"'),
                this.knex.raw('ecp.descripcion as "estado_caso"'),
                this.knex.raw('erpl.fecha_registro as "fecha_caso"'),
                this.knex.raw('cpqn.descripcion as "categoria"'),
                this.knex.raw(
                    'COALESCE(ter.nombre_tercero, bod.descripcion) as bodega',
                ),
                this.knex.raw("'Logística' as tipo_caso"),
                this.knex.raw(
                    `FLOOR(CURRENT_DATE - erpl.fecha_registro::date) as dias_diferencia`,
                ),
                'su.usuario as creador',
                'erpl.empresa_id',
                'erpl.dusoft_nuevo'
            )
            .innerJoin('areas_empresa as ae', 'erpl.areas_empresa_id', 'ae.id')
            .innerJoin(
                'esm_prioridades_caso as epc',
                'erpl.prioridad',
                'epc.id',
            )
            .innerJoin(
                'estados_casos_pqrs as ecp',
                'erpl.estado_codigo',
                'ecp.codigo',
            )
            .leftJoin('terceros as ter', function () {
                this.on(
                    'erpl.tipo_id_tercero',
                    '=',
                    'ter.tipo_id_tercero',
                ).andOn('erpl.tercero_id', '=', 'ter.tercero_id');
            })
            .leftJoin('bodegas as bod', function () {
                this.on('erpl.empresa_id', 'bod.empresa_id').andOn(
                    'erpl.bodega',
                    'bod.bodega',
                );
            })
            .innerJoin(
                'system_usuarios as su',
                'erpl.usuario_id',
                'su.usuario_id',
            )
            .leftJoin(
                this.knex('esm_registro_pqrs_logistica_productos')
                    .distinctOn('codigo')
                    .select('codigo', 'categoria_id', 'codigo_producto')
                    .orderBy('codigo')
                    .orderBy('esm_registro_pqrs_logistica_productos_id', 'desc')
                    .as('erplp'),
                'erpl.codigo',
                'erplp.codigo',
            )
            .leftJoin(
                'categoria_casos_pqrs_novedad as cpqn',
                'erplp.categoria_id',
                'cpqn.id',
            );

        let queryServicioCompleta = this.knex(
            'esm_registro_pqrs_servicio_al_cliente as erpsc',
        )
            .select(
                'erpsc.codigo',
                'erpsc.archivo',
                'ae.descripcion as asignado',
                'epc.dias_vigencia',
                this.knex.raw('epc.nombre as "prioridad_caso"'),
                this.knex.raw('ecp.descripcion as "estado_caso"'),
                this.knex.raw('erpsc.fecha_registro as "fecha_caso"'),
                this.knex.raw('ccp.descripcion as "categoria"'),
                this.knex.raw(
                    `COALESCE(bod.descripcion, pac.primer_nombre || ' ' || pac.segundo_nombre || ' ' || pac.primer_apellido || ' ' || pac.segundo_apellido) as bodega`,
                ),
                this.knex.raw("'Servicio al Cliente' as tipo_caso"),
                this.knex.raw(
                    `FLOOR(CURRENT_DATE - erpsc.fecha_registro::date) as dias_diferencia`,
                ),
                'su.usuario as creador',
                'erpsc.empresa_id',
                'erpsc.dusoft_nuevo'
            )
            .innerJoin('areas_empresa as ae', 'erpsc.areas_empresa_id', 'ae.id')
            .innerJoin('esm_prioridades_caso as epc', 'erpsc.prioridad', 'epc.id')
            .innerJoin('estados_casos_pqrs as ecp', 'erpsc.estado_codigo', 'ecp.codigo')
            .leftJoin('bodegas as bod', function () {
                this.on('erpsc.empresa_id', '=', 'bod.empresa_id').andOn(
                    'erpsc.bodega',
                    '=',
                    'bod.bodega',
                );
            })
            .innerJoin('pacientes as pac', function () {
                this.on('erpsc.tipo_id_paciente', 'pac.tipo_id_paciente').andOn(
                    'erpsc.paciente_id',
                    'pac.paciente_id',
                );
            })
            .innerJoin(
                'categoria_casos_pqrs as ccp',
                'erpsc.categoria_id',
                'ccp.id',
            )
            .innerJoin(
                'system_usuarios as su',
                'erpsc.usuario_id',
                'su.usuario_id',
            );

        if (filtros.estadoCodigo && filtros.estadoCodigo !== null) {
            queryLogisticaCompleta.where('erpl.estado_codigo', filtros.estadoCodigo);
            queryServicioCompleta.where('erpsc.estado_codigo', filtros.estadoCodigo);
        }

        if (filtros.fechaInicial && filtros.fechaFinal) {
            queryLogisticaCompleta = queryLogisticaCompleta
                .whereRaw('erpl.fecha_registro::date >= ?', [
                    filtros.fechaInicial,
                ])
                .whereRaw('erpl.fecha_registro::date <= ?', [
                    filtros.fechaFinal,
                ]);

            queryServicioCompleta = queryServicioCompleta
                .whereRaw('erpsc.fecha_registro::date >= ?', [
                    filtros.fechaInicial,
                ])
                .whereRaw('erpsc.fecha_registro::date <= ?', [
                    filtros.fechaFinal,
                ]);
        }

        if (filtros.valor_busqueda) {
            const valorBusqueda = `%${filtros.valor_busqueda}%`;

            if (filtros.tipo_busqueda === 'CODIGO') {
                queryLogisticaCompleta = queryLogisticaCompleta.where(
                    'erpl.codigo',
                    'ILIKE',
                    valorBusqueda,
                );
                queryServicioCompleta = queryServicioCompleta.where(
                    'erpsc.codigo',
                    'ILIKE',
                    valorBusqueda,
                );
            } else if (filtros.tipo_busqueda === 'DESCRIPCION_PRODUCTO') {
                const subqueryCodigos = this.knex(
                    'esm_registro_pqrs_logistica_productos as erplp',
                )
                    .select('erplp.codigo')
                    .innerJoin(
                        'inventarios_productos as ip',
                        'erplp.codigo_producto',
                        'ip.codigo_producto',
                    )
                    .whereRaw(
                        'fc_descripcion_producto(ip.codigo_producto) ILIKE ?',
                        [valorBusqueda],
                    );

                queryLogisticaCompleta = queryLogisticaCompleta.whereIn(
                    'erpl.codigo',
                    subqueryCodigos,
                );
                queryServicioCompleta = queryServicioCompleta.whereRaw('1 = 0');
            }
        }
        const unionSql = `(${queryLogisticaCompleta.toString()}) UNION ALL (${queryServicioCompleta.toString()})`;
        let query = this.knex.select('*')
                .from(this.knex.raw(`(${unionSql}) as total_casos`))
                .orderBy('fecha_caso', 'desc')
                .limit(Cnts.db.limit).offset((filtros.pagina - 1) * Cnts.db.limit)

       let result = await this.Glb.builderSelectResponseTrx(query);
       return this.Glb.checkQueryAll(result, 'No registros que listar');
    }*/

    async listarCasos(filtros: any){
         Object.keys(filtros).forEach(key => {
            if (filtros[key] === '' || filtros[key] === 'null' || filtros[key] === 'undefined') {
                filtros[key] = null;
            }
        });
        filtros.usuarioId = filtros.usuarioId ? parseInt(filtros.usuarioId) : null;
        filtros.pagina = filtros.pagina ? parseInt(filtros.pagina) : 1;
        let queryLogisticaCompleta = this.knex(
            'esm_registro_pqrs_logistica as erpl',
        )
            .select(
                'erpl.codigo',
                'erpl.archivo',
                'ae.descripcion as asignado',
                'epc.dias_vigencia',
                this.knex.raw('epc.nombre as "prioridad_caso"'),
                this.knex.raw('ecp.descripcion as "estado_caso"'),
                this.knex.raw('erpl.fecha_registro as "fecha_caso"'),
                this.knex.raw('cpqn.descripcion as "categoria"'),
                this.knex.raw(
                    'COALESCE(ter.nombre_tercero, bod.descripcion) as bodega',
                ),
                this.knex.raw("'Logística' as tipo_caso"),
                this.knex.raw(
                    `FLOOR(CURRENT_DATE - erpl.fecha_registro::date) as dias_diferencia`,
                ),
                'su.usuario as creador',
                'erpl.empresa_id',
                'erpl.dusoft_nuevo'
            )
            .innerJoin('areas_empresa as ae', 'erpl.areas_empresa_id', 'ae.id')
            .innerJoin('esm_prioridades_caso as epc', 'erpl.prioridad', 'epc.id')
            .innerJoin('estados_casos_pqrs as ecp', 'erpl.estado_codigo', 'ecp.codigo')
            .leftJoin('terceros as ter', function () {
                this.on('erpl.tipo_id_tercero', '=', 'ter.tipo_id_tercero',)
                .andOn('erpl.tercero_id', '=', 'ter.tercero_id');
            })
            .leftJoin('bodegas as bod', function () {
                this.on('erpl.empresa_id', 'bod.empresa_id')
                .andOn('erpl.bodega', 'bod.bodega');
            })
            .innerJoin('system_usuarios as su', 'erpl.usuario_id', 'su.usuario_id')
            .innerJoin('userpermisos_pqrs as up', function() {
                this.onVal('up.usuario_id', '=', filtros.usuarioId)
                .andOn('erpl.empresa_id', '=', 'up.empresa_id')
            })
            .leftJoin(
                this.knex('esm_registro_pqrs_logistica_productos')
                    .distinctOn('codigo')
                    .select('codigo', 'categoria_id', 'codigo_producto')
                    .orderBy('codigo')
                    .orderBy('esm_registro_pqrs_logistica_productos_id', 'desc')
                    .as('erplp'),
                'erpl.codigo',
                'erplp.codigo',
            )
            .leftJoin('categoria_casos_pqrs_novedad as cpqn', 'erplp.categoria_id', 'cpqn.id')
            .where(function() {
                this.where('up.sw_mostrar_todos', '1')
                .orWhere(function() {
                    this.where('up.sw_mostrar_todos', '0')
                    .andWhere('erpl.usuario_id', filtros.usuarioId)
                })
            });

        let queryServicioCompleta = this.knex(
            'esm_registro_pqrs_servicio_al_cliente as erpsc',
        )
            .select(
                'erpsc.codigo',
                'erpsc.archivo',
                'ae.descripcion as asignado',
                'epc.dias_vigencia',
                this.knex.raw('epc.nombre as "prioridad_caso"'),
                this.knex.raw('ecp.descripcion as "estado_caso"'),
                this.knex.raw('erpsc.fecha_registro as "fecha_caso"'),
                this.knex.raw('ccp.descripcion as "categoria"'),
                this.knex.raw(                    `COALESCE(bod.descripcion, pac.primer_nombre || ' ' || pac.segundo_nombre || ' ' || pac.primer_apellido || ' ' || pac.segundo_apellido) as bodega`,
                ),
                this.knex.raw("'Servicio al Cliente' as tipo_caso"),
                this.knex.raw(`FLOOR(CURRENT_DATE - erpsc.fecha_registro::date) as dias_diferencia`),
                'su.usuario as creador',
                'erpsc.empresa_id',
                'erpsc.dusoft_nuevo'
            )
            .innerJoin('areas_empresa as ae', 'erpsc.areas_empresa_id', 'ae.id')
            .innerJoin('esm_prioridades_caso as epc', 'erpsc.prioridad', 'epc.id')
            .innerJoin('estados_casos_pqrs as ecp', 'erpsc.estado_codigo', 'ecp.codigo')
            .leftJoin('bodegas as bod', function () {
                this.on('erpsc.empresa_id', '=', 'bod.empresa_id').andOn(
                    'erpsc.bodega',
                    '=',
                    'bod.bodega',
                );
            })
            .innerJoin('pacientes as pac', function () {
                this.on('erpsc.tipo_id_paciente', 'pac.tipo_id_paciente').andOn(
                    'erpsc.paciente_id',
                    'pac.paciente_id',
                );
            })
            .innerJoin('categoria_casos_pqrs as ccp', 'erpsc.categoria_id', 'ccp.id')
            .innerJoin('system_usuarios as su', 'erpsc.usuario_id', 'su.usuario_id')
            .innerJoin('userpermisos_pqrs as up', function() {
                this.onVal('up.usuario_id', '=', filtros.usuarioId)
                .andOn('erpsc.empresa_id', '=', 'up.empresa_id')
            })
            .where(function() {
                this.where('up.sw_mostrar_todos', '1')
                .orWhere(function() {
                    this.where('up.sw_mostrar_todos', '0')
                    .andWhere('erpsc.usuario_id', filtros.usuarioId)
                })
            })

        if (filtros.estadoCodigo && filtros.estadoCodigo !== null) {
            queryLogisticaCompleta.where('erpl.estado_codigo', filtros.estadoCodigo);
            queryServicioCompleta.where('erpsc.estado_codigo', filtros.estadoCodigo);
        }

        if (filtros.fechaInicial && filtros.fechaFinal) {
            queryLogisticaCompleta = queryLogisticaCompleta
                .whereRaw('erpl.fecha_registro::date >= ?', [
                    filtros.fechaInicial,
                ])
                .whereRaw('erpl.fecha_registro::date <= ?', [
                    filtros.fechaFinal,
                ]);

            queryServicioCompleta = queryServicioCompleta
                .whereRaw('erpsc.fecha_registro::date >= ?', [
                    filtros.fechaInicial,
                ])
                .whereRaw('erpsc.fecha_registro::date <= ?', [
                    filtros.fechaFinal,
                ]);
        }

        if (filtros.valor_busqueda) {
            const valorBusqueda = `%${filtros.valor_busqueda}%`;

            if (filtros.tipo_busqueda === 'CODIGO') {
                queryLogisticaCompleta = queryLogisticaCompleta.where(
                    'erpl.codigo',
                    'ILIKE',
                    valorBusqueda,
                );
                queryServicioCompleta = queryServicioCompleta.where(
                    'erpsc.codigo',
                    'ILIKE',
                    valorBusqueda,
                );
            } else if (filtros.tipo_busqueda === 'DESCRIPCION_PRODUCTO') {
                const subqueryCodigos = this.knex(
                    'esm_registro_pqrs_logistica_productos as erplp',
                )
                    .select('erplp.codigo')
                    .innerJoin('inventarios_productos as ip', 'erplp.codigo_producto', 'ip.codigo_producto')
                    .whereRaw('fc_descripcion_producto(ip.codigo_producto) ILIKE ?', [valorBusqueda]);

                queryLogisticaCompleta = queryLogisticaCompleta.whereIn(
                    'erpl.codigo',
                    subqueryCodigos,
                );
                queryServicioCompleta = queryServicioCompleta.whereRaw('1 = 0');
            }
        }
        console.log('=== QUERY LOGISTICA ===');
        console.log(queryLogisticaCompleta.toString());
        console.log('=== QUERY SERVICIO ===');
        console.log(queryServicioCompleta.toString());
        console.log('=== FILTROS ===', filtros);
        const unionSql = `(${queryLogisticaCompleta.toString()}) UNION ALL (${queryServicioCompleta.toString()})`;
        let query = this.knex.select('*')
                .from(this.knex.raw(`(${unionSql}) as total_casos`))
                .orderBy('fecha_caso', 'desc')
                .limit(Cnts.db.limit).offset((filtros.pagina - 1) * Cnts.db.limit)

       let result = await this.Glb.builderSelectResponseTrx(query);
       return this.Glb.checkQueryAll(result, 'No registros que listar');
    }

    /*
    * Listar terceros clientes
    */
    async listarCliente(obj: any) {
        let columnas = [
            'a.tipo_id_tercero as tipo_id_cliente',
            'a.tercero_id as identificacion_cliente',
            'b.nombre_tercero as nombre_cliente',
        ];
        let query = knex
            .column(columnas)
            .from('terceros_clientes as a')
            .innerJoin('terceros as b', 'b.tercero_id', 'a.tercero_id')
            .where('a.tipo_id_tercero', obj.tipoBusqueda)
            .andWhere('a.tercero_id', obj.terminoBusqueda);

        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, null, true);
    }

     /**
     * Al subir el archivo pdf
     */
    async descargarArchivo() {
        let columnas = ['a.prefijo'];
        let query = knex
            .column(columnas)
            .from('documentos as a')
            .where('a.tipo_doc_general_id', 'E008')
            .whereIn('a.empresa_id', ['03', 'EC', 'BQ'])
            .orderBy('a.prefijo', 'ASC');

        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'No descargarArchivo que descargar');
    }

    /**
     * Listar documentos en el select prefijos
     */
    async listarDocumentos() {
        let columnas = ['a.prefijo'];
        let query = knex
            .column(columnas)
            .from('documentos as a')
            .where('a.tipo_doc_general_id', 'E008')
            .whereIn('a.empresa_id', ['03', 'EC', 'BQ'])
            .orderBy('a.prefijo', 'ASC');

        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'No documentos que mostrar');
    }

    async listarProducto(terminoBusqueda: string, pagina: number = 1) {
        const limite = 8;
        const offset = (pagina - 1) * limite;

        const query = knex
            .distinct('b.codigo_producto')
            .select([
                'b.codigo_producto',
                knex.raw("a.codigo_producto || ' - ' || fc_descripcion_producto(b.codigo_producto) AS descripcion"),
                'a.unidad_id',
                'c.descripcion as descripcion_unidad'
            ])
            .from('inventarios as b')
            .innerJoin('inventarios_productos as a', 'b.codigo_producto', 'a.codigo_producto')
            .innerJoin('unidades as c', 'a.unidad_id', 'c.unidad_id')
            .limit(limite)
            .offset(offset);

        if (terminoBusqueda) {
            const termino = `${terminoBusqueda}%`;
            query.where(function () {
                this.where('a.codigo_producto', 'ILIKE', termino)
                    .orWhereRaw(`fc_descripcion_producto(a.codigo_producto) ILIKE ?`, [`%${terminoBusqueda}%`]);
            });
        }

        let result = await this.Glb.builderSelectResponse(query);
        // Asegurar que payload siempre sea un array
        result.payload = Array.isArray(result.payload) ? result.payload : [];
        return result;
    }

    /**
     * Listar productos del documento ingresado
     */
    async ListarProductosDoc(obj) {
        let query = this.knex
            .select([
                'a.*',
                knex.raw(
                    "a.codigo_producto || ' - ' || fc_descripcion_producto(b.codigo_producto) AS producto_descripcion",
                ),
            ])
            .from('inv_bodegas_movimiento_d as a')
            .leftJoin('inventarios_productos as b', 'a.codigo_producto', 'b.codigo_producto')
            .where('a.prefijo', obj.prefijo)
            .andWhere('a.numero', obj.numero);

        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'No productos que mostrar');
    }

    /**
     * Listar opciones de las novedades
     */
    async listarNovedades() {
        let columnas = ['descripcion', 'id as idNovedad'];
        let query = knex
            .column(columnas)
            .from('categoria_casos_pqrs_novedad')
            .orderBy('descripcion', 'ASC');

        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'No hay novedades que mostrar');
    }

    /**
     * Obtener detalle de un caso
     */
    async obtenerDetalleCaso(codigo) {
        let casoQuery = this.knex
        .select([
                'a.*',
                'c.descripcion as farmacia',
                'cat.descripcion as categoria',
                'ae.descripcion as responsable',
                'e.usuario as creador',
                'f.descripcion as estado',
                'p.nombre as prioridad_nombre',
                'p.dias_vigencia',
                'b.tipo_id_paciente',
                'b.paciente_id',
                this.knex.raw(
                    "(b.primer_nombre || ' ' || b.segundo_nombre || ' ' || b.primer_apellido || ' ' || b.segundo_apellido) as nombre_paciente",
                ),
            ])
        .from('esm_registro_pqrs_servicio_al_cliente as a')
        .leftJoin('pacientes as b', function () {
            this.on('a.paciente_id', '=', 'b.paciente_id').andOn(
                'b.tipo_id_paciente', '=', 'a.tipo_id_paciente');
        })
        .leftJoin('bodegas as c', function () {
            this.on('a.empresa_id', '=', 'c.empresa_id').andOn(
                'a.bodega', '=', 'c.bodega',);
        })
        .leftJoin('categoria_casos_pqrs as cat', 'a.categoria_id', 'cat.id')
        .leftJoin('areas_empresa as ae', 'a.areas_empresa_id', 'ae.id')
        .leftJoin('system_usuarios as e', 'a.usuario_id', 'e.usuario_id')
        .leftJoin('estados_casos_pqrs as f', 'a.estado_codigo', 'f.codigo')
        .leftJoin('esm_prioridades_caso as p', 'a.prioridad', 'p.id')
        .where('a.codigo', codigo.caso_id)
        .first();

        let datosCaso = await casoQuery;

        if (!datosCaso) {
            datosCaso = await this.knex
            .select([
                'a.*',
                'c.descripcion as farmacia',
                'ae.descripcion as responsable',
                'e.nombre as creador',
                'f.descripcion as estado',
                'p.nombre as prioridad_nombre',
                'p.dias_vigencia',
                'ter.nombre_tercero',
            ])
            .from('esm_registro_pqrs_logistica as a')
            .leftJoin('bodegas as c', function () {
                this.on('a.empresa_id', '=', 'c.empresa_id').andOn(
                    'a.bodega', '=', 'c.bodega');
            })
            .innerJoin('areas_empresa as ae', 'a.areas_empresa_id', 'ae.id')
            .innerJoin('system_usuarios as e', 'a.usuario_id', 'e.usuario_id')
            .innerJoin('estados_casos_pqrs as f', 'a.estado_codigo', 'f.codigo')
            .innerJoin('esm_prioridades_caso as p', 'a.prioridad', 'p.id')
            .leftJoin('terceros as ter', function () {
                this.on('a.tercero_id', '=', 'ter.tercero_id').andOn(
                    'a.tipo_id_tercero', '=', 'ter.tipo_id_tercero',
                );
            })
            .where('a.codigo', codigo.caso_id)
            .first();
        }

        const actualizaciones = await this.knex
            .select([
                'd.registro_pqrs_d_id',
                'd.id_caso',
                'd.observacion',
                'd.fecha_registro as fecha_actualizacion',
                'd.usuario_id',
                'u.usuario as usuario_actualizacion',
            ])
            .from('esm_registro_pqrs_d as d')
            .leftJoin('system_usuarios as u', 'd.usuario_id', 'u.usuario_id')
            .where('d.id_caso', codigo.caso_id)
            .orderBy('d.fecha_registro', 'ASC');

        const productos = await this.knex
            .select([
                'a.*',
                knex.raw(
                    'fc_descripcion_producto(b.codigo_producto) AS producto_descripcion',
                ),
                'c.descripcion as categoria_nombre',
                'd.descripcion as laboratorio',
                'e.descripcion as presentacion',
            ])
            .from('esm_registro_pqrs_logistica_productos as a')
            .innerJoin(
                'inventarios_productos as b',
                'a.codigo_producto',
                'b.codigo_producto',
            )
            .leftJoin(
                'categoria_casos_pqrs_novedad as c',
                'a.categoria_id',
                'c.id',
            )
            .leftJoin('inv_clases_inventarios as d', function () {
                this.on('b.grupo_id', '=', 'd.grupo_id').andOn(
                    'b.clase_id',
                    '=',
                    'd.clase_id',
                );
            })
            .innerJoin(
                'inv_presentacioncomercial as e',
                'b.presentacioncomercial_id',
                'e.presentacioncomercial_id',
            )
            .where('codigo', codigo.caso_id);

            const observacionCierre = await this.knex('esm_registro_pqrs_d')
            .select('observacion')
            .where('id_caso', codigo.caso_id)
            .orderBy('fecha_registro', 'desc')
            .first();

        return {error: false, payload: {...datosCaso, actualizaciones: actualizaciones, productos: productos, observacion_cierre: observacionCierre?.observacion || null,}};
    }

     /**
     * Actualizar caso
     */
    async actualizarCaso(actualizacion: IActualizacionCaso) {
        await this.knex('esm_registro_pqrs_d').insert({
            id_caso: actualizacion.id_caso,
            observacion: actualizacion.observacion,
            fecha_registro: this.knex.fn.now(),
            usuario_id: actualizacion.usuario_id,
        });
        const trx = await this.knex.transaction();
         if (actualizacion.cerrar_caso === true) {
            const updateResult = await trx(
                'esm_registro_pqrs_servicio_al_cliente',
            )
                .where('codigo', actualizacion.id_caso)
                .update({
                    estado_codigo: 'C002',
                    calificacion: actualizacion.calificacionCaso || null,
                });

            if (updateResult === 0) {
                await trx('esm_registro_pqrs_logistica')
                    .where('codigo', actualizacion.id_caso)
                    .update({
                        estado_codigo: 'C002',
                        calificacion: actualizacion.calificacionCaso || null,
                        // fecha_cierre: this.knex.fn.now(),
                    });
            }
        }
        const estadoCaso = actualizacion.cerrar_caso;
        await trx.commit();
        return {error: false, success: true, message: actualizacion.cerrar_caso? 'Caso cerrado correctamente' : 'Caso actualizado correctamente'};
    }
}

export default PqrsQuery;
