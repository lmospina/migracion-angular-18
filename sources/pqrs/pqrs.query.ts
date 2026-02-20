import cnst from '../../lib/Constants';
import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import { IActualizacionCaso, IFiltrosBusqueda } from './pqrs.interface';
import * as fs from 'fs';
import * as path from 'path';

class PqrsQuery {
    Error: Error;
    Glb: Global;
    knex: any = knex;

    constructor() {
        this.Error = new Error();
        this.Glb = new Global();
    }

    // ==================== CONSULTAS GENERALES ====================

    /**
     * Obtener número consecutivo para nuevo caso
     */
    async obtenerConsecutivoCaso(empresa_id: number): Promise<string> {
        try {
            const result = await this.knex('pqrs_casos')
                .where({ empresa_id })
                .orderBy('caso_id', 'desc')
                .first();

            const ultimoNumero = result
                ? parseInt(result.numero_caso.split('-')[1])
                : 0;
            const nuevoNumero = ultimoNumero + 1;

            return `CASO-${nuevoNumero.toString().padStart(6, '0')}`;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Listar bodegas/farmacias por empresa
     */
    async listarBodegas(empresa_id: number): Promise<any[]> {
        try {
            return await this.knex('inv_bodegas')
                .select('bodega_id', 'nombre')
                .where({ empresa_id, activo: true })
                .orderBy('nombre', 'asc');
        } catch (error) {
            throw error;
        }
    }

    /**
     * Listar categorías de casos
     */
    async listarCategorias(): Promise<any[]> {
        try {
            return await this.knex('pqrs_categorias')
                .select('categoria_id', 'nombre', 'descripcion')
                .where({ activo: true })
                .orderBy('nombre', 'asc');
        } catch (error) {
            throw error;
        }
    }

    /**
     * Listar estados de casos
     */
    async listarEstados(): Promise<any[]> {
        try {
            return await this.knex('pqrs_estados')
                .select('estado_id', 'nombre', 'descripcion')
                .where({ activo: true })
                .orderBy('orden', 'asc');
        } catch (error) {
            throw error;
        }
    }

    /**
     * Listar fuerzas de venta
     */
    async listarFuerzas(): Promise<any[]> {
        try {
            return await this.knex('fuerzas_venta')
                .select('fuerza_id', 'nombre')
                .where({ activo: true })
                .orderBy('nombre', 'asc');
        } catch (error) {
            throw error;
        }
    }

    /**
     * Listar empresas
     */
    async listarEmpresas(empresa_id?: number): Promise<any[]> {
        try {
            const query = this.knex('empresas')
                .select('empresa_id', 'razon_social', 'nit')
                .where({ activo: true });

            if (empresa_id) {
                query.where({ empresa_id });
            }

            return await query.orderBy('razon_social', 'asc');
        } catch (error) {
            throw error;
        }
    }

    /**
     * Listar listarAreaEmpresa
     */
    async listarAreaEmpresa(obj) {
        console.log('listar area empresa......', obj);

        try {
            const query = this.knex('areas_empresa')
                .select('id', 'empresa_id', 'codigo', 'descripcion')
                .where('empresa_id', obj.empresa_id);

            let result = await this.Glb.builderSelectResponse(query);
            //  console.log("Query de listarDocumentos -------------", query.toString());
            return this.Glb.checkQueryAll(result, 'No hay datos que mostrar');
        } catch (error) {
            throw error;
        }
    }

    /**
     * Listar farmacias
     */
    async listarFarmacia(obj) {
        console.log('listarFarmacia.....', obj);

        try {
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
                        'ud.bodega',
                        '=',
                        'bod.bodega',
                    );
                })
                .where('ud.usuario_id', obj.usuarioId)
                .andWhere('ud.sw_activo', 1)
                .orderBy('bod.descripcion', 'ASC');

            let result = await this.Glb.builderSelectResponse(query);
            console.log(
                'Query de listarDocumentos -------------',
                query.toString(),
            );
            return this.Glb.checkQueryAll(result, 'No hay datos que mostrar');
        } catch (error) {
            throw error;
        }
    }

    /**
     * Listar prioridad
     */
    async listarPrioridad(obj) {
        try {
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
            console.log(
                '.................Query de listarPrioridad -------------',
                query.toString(),
            );
            return this.Glb.checkQueryAll(result, 'No hay datos que mostrar');
        } catch (error) {
            throw error;
        }
    }
    /**
     * Listar categoria casos servicio al cliente
     */
    async ListarCategoriaSc(obj) {
        try {
            const query = this.knex('categoria_casos_pqrs')
                .select('id', 'codigo', 'descripcion', 'area_empresa_id')
                .where('area_empresa_id', obj.area_empresa_id);

            let result = await this.Glb.builderSelectResponse(query);
            console.log(
                '.................Query de ListarCategoriaSc -------------',
                query.toString(),
            );
            return this.Glb.checkQueryAll(result, 'No hay datos que mostrar');
        } catch (error) {
            throw error;
        }
    }

    /**
     * Listar paciente
     */
    async listarPaciente(obj) {
        try {
            // Subconsulta de pacientes
            const queryPacientes = this.knex('pacientes')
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

            // Subconsulta de terceros CON MÁS CAMPOS
            const queryTerceros = this.knex('terceros')
                .select(
                    'nombre_tercero as nombre_paciente',
                    this.knex.raw("'' as apellidos_paciente"),
                    'tercero_id as paciente_id',
                    'tipo_id_tercero as tipo_id_paciente',
                    this.knex.raw('null as sexo_id'),
                    this.knex.raw('null as fecha_nacimiento'),
                    this.knex.raw('null as residencia_direccion'),
                    this.knex.raw('null as residencia_telefono'),
                    this.knex.raw('null as celular_telefono'),
                    this.knex.raw('null as email'),
                    this.knex.raw("'TERCERO' as tipo_registro"),
                    // Campos específicos de terceros
                    'direccion',
                    'telefono',
                    'celular',
                )
                .where('tercero_id', obj.paciente_id)
                .andWhere('tipo_id_tercero', obj.tipo_id_paciente);

            // Union de ambas consultas
            const unionQuery = this.knex.raw(
                `(${queryPacientes.toString()}) UNION ALL (${queryTerceros.toString()})`,
            );

            const query = this.knex
                .select('*')
                .from(this.knex.raw(`(${unionQuery}) as resultado`))
                .limit(1);

            let result = await this.Glb.builderSelectResponse(query);

            console.log('Resultado búsqueda:', result);

            return this.Glb.checkQueryAll(result, 'No hay datos que mostrar');
        } catch (error) {
            console.error('Error en listarPaciente:', error);
            throw error;
        }
    }
    async validarDocumentos(obj) {
        try {
            let queryCliente = this.knex(
                'inv_bodegas_movimiento_despachos_clientes as a',
            )
                .select(
                    'a.prefijo',
                    'a.numero',
                    'a.tipo_id_tercero as tipoIden',
                    'a.tercero_id as numDocCli',
                    'b.nombre_tercero as nombreCliente',
                )
                .innerJoin('terceros as b', function () {
                    this.on(
                        'a.tipo_id_tercero',
                        '=',
                        'b.tipo_id_tercero',
                    ).andOn('a.tercero_id', '=', 'b.tercero_id');
                })
                .where('a.prefijo', obj.tipoBusqueda)
                .andWhere('a.numero', obj.terminoBusqueda);

            let queryFcia = this.knex(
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

            // EJECUTAR las queries (esto faltaba)
            let [resultCliente, resultFcia] = await Promise.all([
                this.Glb.builderSelectResponse(queryCliente),
                this.Glb.builderSelectResponse(queryFcia),
            ]);

            // Verificar si hay resultados en Cliente
            if (
                !resultCliente.error &&
                resultCliente.payload &&
                resultCliente.payload.length > 0
            ) {
                return {
                    error: false,
                    payload: [
                        {
                            tipo: 'Cliente',
                            esCliente: true,
                            esFarmacia: false,
                            cliente: resultCliente.payload[0],
                            farmacia: null,
                        },
                    ],
                    message: 'Documento encontrado como Cliente',
                };
            }
            // Verificar si hay resultados en Farmacia
            else if (
                !resultFcia.error &&
                resultFcia.payload &&
                resultFcia.payload.length > 0
            ) {
                return {
                    error: false,
                    payload: [
                        {
                            tipo: 'Farmacia',
                            esCliente: false,
                            esFarmacia: true,
                            cliente: null,
                            farmacia: resultFcia.payload[0],
                        },
                    ],
                    message: 'Documento encontrado como Farmacia',
                };
            }
            // No se encontró en ninguna tabla
            else {
                return {
                    error: true,
                    payload: [],
                    message:
                        'No hay documentos con el número y prefijo ingresado',
                };
            }
        } catch (error) {
            console.error('Error en validarDocumentos:', error);
            return {
                error: true,
                payload: [],
                message: 'Error al validar el documento',
            };
        }
    }

    // ==================== CREAR CASO ====================
    /* CREAR CASO CUANDO EL RESPONSABLE ES LOGISTICA*/
    async crearCaso(datos) {
        let rutaArchivoFinal = null;
        let nombreArchivo = null;

        if (datos.tieneArchivo === true) {
            const timestamp = Date.now();
            const extension = path.extname(datos.archivoFile.originalname);
            nombreArchivo = `caso_${timestamp}${extension}`;

            // RUTA DESDE CONSTANTES
            const rutaDestino = cnst.rutaUploadDocumentosPqrs;

            // Crear directorio si no existe
            if (!fs.existsSync(rutaDestino)) {
                fs.mkdirSync(rutaDestino, { recursive: true });
                console.log('Directorio creado:', rutaDestino);
            }

            // Ruta completa del archivo
            rutaArchivoFinal = path.join(rutaDestino, nombreArchivo);

            fs.writeFileSync(rutaArchivoFinal, datos.archivoFile.buffer);

            console.log('Archivo guardado exitosamente');
        }

        // Insertar caso en la base de datos
        const trx = await this.Glb.crearTrx();
        datos.nombreArchivo = nombreArchivo;
        const codigo = await this.crearCasox(datos, trx)


        // Insertar productos
        if (datos.productos && datos.productos.length > 0) {
            const productosInserts = datos.productos.map((producto) => ({
                codigo: codigo,
                codigo_producto: producto.codigoProductom,
                cantidad_despachada: producto.cantidadDespachada,
                cantidad_recibida: producto.cantidadRecibida,
                categoria_id: producto.idNovedad,
            }));

            await knex('esm_registro_pqrs_logistica_productos').insert(
                productosInserts,
            );
        }

        // Insertar observación
        if (datos.observacion) {
            await trx('esm_registro_pqrs_d').insert({
                id_caso: codigo,
                observacion: datos.observacion,
                fecha_registro: new Date(),
                usuario_id: datos.usuarioId,
            });
        }

        await trx.commit();

        return {
            success: true,
            codigo,
            rutaArchivo: rutaArchivoFinal,
        };
    }


    async crearCasox(datos, transaccion = null){
        console.log('Queryyy *** inserts', datos);
        const query = knex('esm_registro_pqrs_logistica')
            .insert({
            codigo: knex.raw("'LO' || lastval()"),
            areas_empresa_id: datos.responsable,
            estado_codigo: 'A001',
            prioridad: datos.prioridad,
            usuario_id: datos.usuarioId,
            numero_documento: datos.numDocuDespacho,
            tipo_documento: datos.prefijoDoc,
            tercero_id: datos.tercero_id,
            tipo_id_tercero: datos.tipo_cliente,
            fecha_recepcion: datos.fecha_recepcion,
            fecha_registro: 'now()',
            empresa_id: datos.empresa_id,
            centro_utilidad: datos.centro_utilidad,
            bodega: datos.bodega,
            archivo: datos.nombreArchivo,
        }).returning('codigo');
        console.log('insertarHeaderfacturaIndividual :::::::::::', query.toString());
        let result = await this.Glb.builderSelectResponseTrx(query, transaccion);
        return this.Glb.checkQueryAll(result, 'No se puedo insertar el caso', 'codigo');
    }
    /**
     * Crear caso Servicio al cliente
     */
    async crearCasoSc(datos) {
        const trx = await this.knex.transaction();
        // Procesar archivo si existe
        let rutaArchivoFinal = null;
        if (datos.archivoFile && datos.tieneArchivo) {
            const timestamp = Date.now();
            const extension = path.extname(datos.archivoFile.originalname);
            const nombreArchivo = `caso_${timestamp}${extension}`;

            // RUTA DESDE CONSTANTES
            const rutaDestino = cnst.rutaUploadDocumentosPqrs;

            // Crear directorio si no existe
            if (!fs.existsSync(rutaDestino)) {
                fs.mkdirSync(rutaDestino, { recursive: true });
                console.log('Directorio creado:', rutaDestino);
            }

            // Ruta completa del archivo
            rutaArchivoFinal = path.join(rutaDestino, nombreArchivo);
            // Guardar archivo
            fs.writeFileSync(rutaArchivoFinal, datos.archivoFile.buffer);
        }

        let inserts = {
            codigo: trx.raw("'SC' || lastval()"),
            estado_codigo: 'A001',
            fecha_registro: 'now()',
            usuario_id: datos.usuario_id,
            areas_empresa_id: datos.areas_empresa_id,
            categoria_id: datos.categoria_id,
            prioridad: datos.prioridad,
            paciente_id: datos.paciente_id,
            tipo_id_paciente: datos.tipo_id_paciente,
            empresa_id: datos.empresa_id,
            centro_utilidad: datos.centro_utilidad,
            bodega: datos.bodega,
            archivo: rutaArchivoFinal,
        };
        const [caso] = await trx('esm_registro_pqrs_servicio_al_cliente')
            .insert(inserts)
            .returning('codigo');

        const codigo = caso.codigo;
        // 3. Insertar observación
        if (datos.observacion) {
            await trx('esm_registro_pqrs_d').insert({
                id_caso: codigo,
                observacion: datos.observacion,
                fecha_registro: new Date(),
                usuario_id: datos.usuario_id,
            });
            console.log('Observación insertada');
        }
        await trx.commit();
        return {
            success: true,
            codigo,
            caso,
            rutaArchivo: rutaArchivoFinal,
        };
    }

    /**
     * Insertar detalles de caso cliente
     */
    async insertarCasoCliente(casoCliente): Promise<boolean> {
        try {
            await this.knex('pqrs_casos_cliente').insert({
                caso_id: casoCliente.caso_id,
                numero_identificacion: casoCliente.numero_identificacion,
                nombres: casoCliente.nombres,
                apellidos: casoCliente.apellidos,
                telefono_celular: casoCliente.telefono_celular,
                email: casoCliente.email,
                observacion: casoCliente.observacion,
                archivo: casoCliente.archivo,
            });
            return true;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Insertar productos del caso
     */
    async insertarProductosCaso(productos): Promise<boolean> {
        try {
            if (productos && productos.length > 0) {
                await this.knex('pqrs_productos_caso').insert(productos);
            }
            return true;
        } catch (error) {
            throw error;
        }
    }

    // ==================== LISTAR CASOS ====================
    async listarCasos(filtros: any): Promise<any> {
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
                // Subquery: solo el último producto por caso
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
            )
            .innerJoin('areas_empresa as ae', 'erpsc.areas_empresa_id', 'ae.id')
            .innerJoin(
                'esm_prioridades_caso as epc',
                'erpsc.prioridad',
                'epc.id',
            )
            .innerJoin(
                'estados_casos_pqrs as ecp',
                'erpsc.estado_codigo',
                'ecp.codigo',
            )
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

        if (filtros.fecha_inicial && filtros.fecha_final) {
            queryLogisticaCompleta = queryLogisticaCompleta
                .whereRaw('erpl.fecha_registro::date >= ?', [
                    filtros.fecha_inicial,
                ])
                .whereRaw('erpl.fecha_registro::date <= ?', [
                    filtros.fecha_final,
                ]);

            queryServicioCompleta = queryServicioCompleta
                .whereRaw('erpsc.fecha_registro::date >= ?', [
                    filtros.fecha_inicial,
                ])
                .whereRaw('erpsc.fecha_registro::date <= ?', [
                    filtros.fecha_final,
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

        const [{ total }, payload] = await Promise.all([
            // Conteo: envuelve el union en un COUNT
            this.knex
                .count('* as total')
                .from(this.knex.raw(`(${unionSql}) as t`))
                .first(),

            // Datos paginados
            this.knex
                .select('*')
                .from(this.knex.raw(`(${unionSql}) as total_casos`))
                .orderBy('fecha_caso', 'desc')
                .limit(filtros.limit)
                .offset(filtros.offset),
        ]);

        return {
            error: false,
            payload,
            total: parseInt(total as string),
        };
    }
    /**
     * Obtener el cliente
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
        return this.Glb.checkQueryAll(
            result,
            'No hay clientes con esta identificación',
        );
    }

    /**
     * Descargar archivo
     */
    async descargarArchivo() {
        console.log('Llega aqui a listar documentos....');
        let columnas = ['a.prefijo'];
        let query = knex
            .column(columnas)
            .from('documentos as a')
            .where('a.tipo_doc_general_id', 'E008')
            .whereIn('a.empresa_id', ['03', 'EC', 'BQ'])
            .orderBy('a.prefijo', 'ASC');

        let result = await this.Glb.builderSelectResponse(query);
        //  console.log("Query de listarDocumentos -------------", query.toString());
        return this.Glb.checkQueryAll(
            result,
            'No descargarArchivo que descargar',
        );
    }

    /**
     * Obtener los documentos E008 de la empresa EC y 03
     */
    async listarDocumentos() {
        console.log('Llega aqui a listar documentos....');
        let columnas = ['a.prefijo'];
        let query = knex
            .column(columnas)
            .from('documentos as a')
            .where('a.tipo_doc_general_id', 'E008')
            .whereIn('a.empresa_id', ['03', 'EC', 'BQ'])
            .orderBy('a.prefijo', 'ASC');

        let result = await this.Glb.builderSelectResponse(query);
        //  console.log("Query de listarDocumentos -------------", query.toString());
        return this.Glb.checkQueryAll(result, 'No documentos que mostrar');
    }

    /**
     * Obtener los documentos E008 de la empresa EC y 03
     */
    async listarProducto(obj) {
        let columnas = [
            'b.codigo_producto',
            knex.raw(
                "a.codigo_producto || ' - ' || fc_descripcion_producto(b.codigo_producto) AS descripcion",
            ),
            'a.unidad_id',
            'c.descripcion as descripcion_unidad',
            ' a.contenido_unidad_venta',
            ' h.descripcion as laboratorio',
        ];

        let query = knex
            .select(columnas)
            .from('inventarios as b')
            .innerJoin(
                'inventarios_productos as a',
                'a.codigo_producto',
                'b.codigo_producto',
            )
            .innerJoin('unidades as c', 'a.unidad_id', 'c.unidad_id')
            .innerJoin(
                'inv_laboratorios as h',
                'a.clase_id',
                'h.laboratorio_id',
            );

        // Búsqueda combinada
        if (obj.terminoBusqueda) {
            query.andWhere(function () {
                this.where(
                    'a.codigo_producto',
                    'ILIKE',
                    `%${obj.terminoBusqueda}%`,
                ).orWhereRaw(
                    'fc_descripcion_producto(a.codigo_producto) ILIKE ?',
                    [`%${obj.terminoBusqueda}%`],
                );
            });
        }

        query.limit(10);

        let result = await this.Glb.builderSelectResponse(query);
        console.log('Query de listarProductos -------------', query.toString());

        return this.Glb.checkQueryAll(result, 'No hay productos que mostrar');
    }

    /**
     * Listar productos por documento
     */
    async ListarProductosDoc(obj) {
        try {
            // 1. Obtener datos principales del caso
            let query = this.knex
                .select([
                    'a.*',
                    knex.raw(
                        "a.codigo_producto || ' - ' || fc_descripcion_producto(b.codigo_producto) AS producto_descripcion",
                    ),
                ])
                .from('inv_bodegas_movimiento_d as a')
                .leftJoin(
                    'inventarios_productos as b',
                    'a.codigo_producto',
                    'b.codigo_producto',
                )
                .where('a.prefijo', obj.prefijo)
                .andWhere('a.numero', obj.numero);

            let result = await this.Glb.builderSelectResponse(query);
            //  console.log("Query de listarDocumentos -------------", query.toString());
            return this.Glb.checkQueryAll(result, 'No productos que mostrar');
        } catch (error) {
            console.error('Error en obtener productos:', error);
            return {
                error: true,
                message: 'Error al obtener productos del documento',
                payload: null,
            };
        }
    }

    /**
     * Obtener los documentos E008 de la empresa EC y 03
     */
    async listarNovedades() {
        let columnas = ['descripcion', 'id as idNovedad'];
        let query = knex
            .column(columnas)
            .from('categoria_casos_pqrs_novedad')
            .orderBy('descripcion', 'ASC');

        let result = await this.Glb.builderSelectResponse(query);
        //  console.log("Query de listarDocumentos -------------", query.toString());
        return this.Glb.checkQueryAll(result, 'No hay novedades que mostrar');
    }

    async obtenerDetalleCaso(codigo) {
        // 1. Obtener datos principales del caso
        let casoQuery = this.knex
            .select([
                'a.*',
                'c.descripcion as farmacia',
                'cat.descripcion as categoria',
                'ae.descripcion as responsable',
                'e.nombre as creador',
                'f.descripcion as estado',
                'p.nombre as prioridad_nombre',
                'p.dias_vigencia',
                // Datos del paciente
                'b.tipo_id_paciente',
                'b.paciente_id',
                this.knex.raw(
                    "(b.primer_nombre || ' ' || b.segundo_nombre || ' ' || b.primer_apellido || ' ' || b.segundo_apellido) as nombre_paciente",
                ),
            ])
            .from('esm_registro_pqrs_servicio_al_cliente as a')
            .innerJoin('pacientes as b', function () {
                this.on('a.paciente_id', '=', 'b.paciente_id').andOn(
                    'b.tipo_id_paciente',
                    '=',
                    'a.tipo_id_paciente',
                );
            })
            .innerJoin('bodegas as c', function () {
                this.on('a.empresa_id', '=', 'c.empresa_id').andOn(
                    'a.bodega',
                    '=',
                    'c.bodega',
                );
            })
            .innerJoin(
                'categoria_casos_pqrs as cat',
                'a.categoria_id',
                'cat.id',
            )
            .innerJoin('areas_empresa as ae', 'a.areas_empresa_id', 'ae.id')
            .innerJoin('system_usuarios as e', 'a.usuario_id', 'e.usuario_id')
            .innerJoin('estados_casos_pqrs as f', 'a.estado_codigo', 'f.codigo')
            .leftJoin('esm_prioridades_caso as p', 'a.prioridad', 'p.id')
            .where('a.codigo', codigo.caso_id)
            .first();

        let datosCaso = await casoQuery;

        // Si no se encuentra en servicio al cliente, buscar en logística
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
                        'a.bodega',
                        '=',
                        'c.bodega',
                    );
                })
                .innerJoin('areas_empresa as ae', 'a.areas_empresa_id', 'ae.id')
                .innerJoin(
                    'system_usuarios as e',
                    'a.usuario_id',
                    'e.usuario_id',
                )
                .innerJoin(
                    'estados_casos_pqrs as f',
                    'a.estado_codigo',
                    'f.codigo',
                )
                .innerJoin('esm_prioridades_caso as p', 'a.prioridad', 'p.id')
                .leftJoin('terceros as ter', function () {
                    this.on('a.tercero_id', 'ter.tercero_id').andOn(
                        'a.tipo_id_tercero',
                        'ter.tipo_id_tercero',
                    );
                })
                .where('a.codigo', codigo.caso_id)
                .first();
        }

        /*if (!datosCaso) {
                return {
                    error: true,
                    message: 'Caso no encontrado',
                    payload: null,
                };
            }*/

        // 2. Obtener TODAS las actualizaciones del caso
        const actualizaciones = await this.knex
            .select([
                'd.registro_pqrs_d_id',
                'd.id_caso',
                'd.observacion',
                'd.fecha_registro as fecha_actualizacion',
                'd.usuario_id',
                'u.usuario as usuario_actualizacion'
            ])
            .from('esm_registro_pqrs_d as d')
            .leftJoin('system_usuarios as u', 'd.usuario_id', 'u.usuario_id')
            .where('d.id_caso', codigo.caso_id)
            .orderBy('d.fecha_registro', 'ASC');

        console.log(
            `Caso ${codigo.caso_id}: ${actualizaciones.length} actualizaciones encontradas`,
        );

        // 3. Obtener productos si es caso de logística
        const productos = await this.knex
            .select([
                'a.*',
                knex.raw(
                    'fc_descripcion_producto(b.codigo_producto) AS producto_descripcion',
                ),
                'c.descripcion as categoria_nombre',
                'd.descripcion as laboratorio',
                'e.descripcion as presentacion'
            ])
            .from('esm_registro_pqrs_logistica_productos as a')
            .innerJoin('inventarios_productos as b', 'a.codigo_producto', 'b.codigo_producto')
            .leftJoin('categoria_casos_pqrs_novedad as c', 'a.categoria_id', 'c.id').
            leftJoin('inv_clases_inventarios as d', function(){
                this.on('b.grupo_id', '=', 'd.grupo_id').andOn(
                        'b.clase_id',
                        '=',
                        'd.clase_id',
                    );
            })
            .innerJoin('inv_presentacioncomercial as e', 'b.presentacioncomercial_id', 'e.presentacioncomercial_id')
            .where('codigo', codigo.caso_id);

        // 4. Estructurar la respuesta
        const detalle = {
        };

        return {
            error: false,
            payload: {
                ...datosCaso,
                actualizaciones: actualizaciones,
                productos: productos,
                detalle: detalle,
            },
        };
    }
    async generarPDF() {}

    /**
     * Insertar actualización/seguimiento del caso
     */
    async actualizarCaso(actualizacion: IActualizacionCaso) {
        const trx = await this.knex.transaction();
        await this.knex('esm_registro_pqrs_d').insert({
            id_caso: actualizacion.id_caso,
            observacion: actualizacion.observacion,
            fecha_registro: this.knex.fn.now(),
            usuario_id: actualizacion.usuario_id,
        });
        const estadoCaso = actualizacion.cerrar_caso;
        // Si se marca para cerrar el caso
        if (actualizacion.cerrar_caso === true) {
            const updateResult = await trx(
                'esm_registro_pqrs_servicio_al_cliente',
            )
                .where('codigo', actualizacion.id_caso)
                .update({
                    estado_codigo: 'C002',
                    calificacion: actualizacion.calificacionCaso || null,
                });

            // Si no se actualizó en servicio al cliente, actualizar en logística
            if (updateResult === 0) {
                await trx('esm_registro_pqrs_logistica')
                    .where('codigo', actualizacion.id_caso)
                    .update({
                        estado_codigo: 'C002',
                        calificacion: actualizacion.calificacionCaso || null,
                        // fecha_cierre: this.knex.fn.now(),
                    });
            }

            console.log('Caso cerrado:', actualizacion.id_caso);
        }

        await trx.commit();

        return {
            error: false,
            success: true,
            message: actualizacion.cerrar_caso
                ? 'Caso cerrado correctamente'
                : 'Caso actualizado correctamente',
        };
    }

    // ==================== ELIMINAR/DESACTIVAR ====================

    /**
     * Desactivar caso (eliminación lógica)
     */
    async desactivarCaso(caso_id: number, usuario: string): Promise<boolean> {
        try {
            await this.knex('pqrs_casos').where({ caso_id }).update({
                activo: false,
                fecha_actualizacion: this.knex.fn.now(),
                usuario_actualizacion: usuario,
            });

            return true;
        } catch (error) {
            throw error;
        }
    }
}

export default PqrsQuery;
