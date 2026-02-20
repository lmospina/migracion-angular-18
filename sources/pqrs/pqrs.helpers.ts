import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import { glob } from '../../global_helpers/glob';
import PqrsQuery from './pqrs.query';
import cnst from '../../lib/Constants';
import path from 'path';
import { pathToFileURL } from 'url';
import fs from 'fs';
import multer from 'multer';
import {
    IActualizacionCaso,
    IFiltrosBusqueda,
    IResponsePaginado,
    IResponseSimple,
} from './pqrs.interface';

class PqrsHelper {
    pqrsQuery: PqrsQuery;
    Glb: Global;
    Error: Error;

    constructor() {
        this.pqrsQuery = new PqrsQuery();
        this.Glb = new Global();
        this.Error = new Error();
    }

    async obtenerDatosIniciales(empresa_id: number){
        try {
            const [
                farmacias,
                categorias,
                estados,
                fuerzas,
                empresas,
                consecutivo,
            ] = await Promise.all([
                this.pqrsQuery.listarBodegas(empresa_id),
                this.pqrsQuery.listarCategorias(),
                this.pqrsQuery.listarEstados(),
                this.pqrsQuery.listarFuerzas(),
                this.pqrsQuery.listarEmpresas(empresa_id),
                this.pqrsQuery.obtenerConsecutivoCaso(empresa_id),
            ]);

            return {
                success: true,
                data: {
                    farmacias,
                    categorias,
                    estados,
                    fuerzas,
                    empresas,
                    consecutivo,
                },
                message: 'Datos cargados correctamente',
            };
        } catch (error) {
            return {
                success: false,
                message: `Error al cargar datos iniciales: ${error}`,
            };
        }
    }

    /**
     * Crear caso Logistica completo con validaciones
     */
    async crearCaso(request: any) {
        console.log("request..3...", request);

            const datosCaso = {
                responsable: request.responsable,
                prioridad: request.prioridad,
                usuarioId: request.usuarioId,
                numDocuDespacho: request.numDocuDespacho,
                prefijoDoc: request.prefijoDoc,
                tercero_id: request.tercero_id,
                tipo_cliente: request.tipo_cliente,
                fecha_recepcion: request.fecha_recepcion,
                empresa_id: request.empresaId,
                centro_utilidad: request.centroUtilidadId,
                bodega: request.bodegaId,
                observacion: request.observacion,
                productos: JSON.parse(request.productos || '[]'),
                archivoFile: request.archivo || null, // El archivo viene en request.archivo
                tieneArchivo: request.tieneArchivo === 'true',
            };

            const resultado = await this.pqrsQuery.crearCaso(datosCaso);

            return resultado;
    }

    /**
     * Crear caso servicio al cliente
     */
    async crearCasoSc(request: any) {
        const casoCliente = {
            areas_empresa_id: request.areas_empresa_id,
            categoria_id: request.categoria_id,
            prioridad: request.prioridad,
            usuario_id: request.usuario_id,
            paciente_id: request.paciente_id,
            tipo_id_paciente: request.tipo_id_paciente,
            empresa_id: request.empresa_id,
            centro_utilidad: request.centro_utilidad,
            bodega: request.bodega,
            observacion: request.observacion || '',
            archivoFile: request.archivo || null,
            tieneArchivo: request.tieneArchivo === 'true',
        };

        const resultado = await this.pqrsQuery.crearCasoSc(casoCliente);

        return resultado;
    }

    /**
     * Listar casos con filtros y paginación
     */
    async listarCasos(filtros: any) {
        const result = await this.pqrsQuery.listarCasos(filtros);
        return result;
    }

    async validarDocumentos(obj) {
        const result = await this.pqrsQuery.validarDocumentos(obj);
        return result;
    }

    /**
     * Listar paciente
     */
    async listarPaciente(filtros) {
        const result = await this.pqrsQuery.listarPaciente(filtros);
        return result;
    }

    /**
     * Listar farmacias
     */
    async listarFarmacia(filtros) {
        const result = await this.pqrsQuery.listarFarmacia(filtros);
        return result;
    }

    /**
     * Listar cliente
     */
    async listarCliente(filtros) {
        const result = await this.pqrsQuery.listarCliente(filtros);
        return result;
    }

    /**
     * Listar documentos prefijo
     */
    async listarDocumentos() {
        const result = await this.pqrsQuery.listarDocumentos();
        return result;
    }

    /**
     * Listar productos
     */
    async listarProducto(obj) {
        const result = await this.pqrsQuery.listarProducto(obj);
        return result;
    }

    /**
     * Listar productos por documento
     */
    async ListarProductosDoc(obj) {
        const result = await this.pqrsQuery.ListarProductosDoc(obj);
        return result;
    }

    /**
     * Listar Logistica o Servicio al cliente
     */
    async listarAreaEmpresa(obj) {
        const result = await this.pqrsQuery.listarAreaEmpresa(obj);
        return result;
    }

    /**
     * Listar prioridades
     */
    async listarPrioridad(obj) {
        const result = await this.pqrsQuery.listarPrioridad(obj);
        return result;
    }

    /**
     * Listar categoria casos servicio al cliente
     */
    async ListarCategoriaSc(obj) {
        const result = await this.pqrsQuery.ListarCategoriaSc(obj);
        return result;
    }

    /**
     * Listar opciones de las novedades
     */
    async listarNovedades() {
        const result = await this.pqrsQuery.listarNovedades();
        return result;
    }

    /**
     * Obtener detalle completo de un caso
     */
    async obtenerDetalleCaso(obj) {
        const result = await this.pqrsQuery.obtenerDetalleCaso(obj);
        return result;
    }

    /**
     * descargar Archivo pdf
     */
    async descargarArchivo(caso_id) {
        const result = await this.pqrsQuery.descargarArchivo();
        return result;
    }

    async generarPDF(obj: any) {
        const logoDuana = pathToFileURL(path.resolve('./src/assets/img/logoDuanaInformes.png')).href;
        const logoCosmitet = pathToFileURL(path.resolve('./src/assets/img/logoCosmitetInformes.png')).href;
        const rutaCss = pathToFileURL(path.resolve('./sources/pqrs/reports/reporte_simple.css')).href;
        const datosPdf = {
            usuarioImprime: obj.nombreUsuario || 'Usuario Sistema',
            serverUrl: process.env.SERVER_URL || 'http://localhost:4006',
            empresa: obj.nombreEmpresa || 'DUANA & CIA LTDA',
            centroUtilidad: obj.nombreCentroU || 'Centro Principal',
            bodega: obj.nombreBodega,
            fechaGeneracion: new Date().toLocaleString('es-ES', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
            }),
            logoDuana,
            logoCosmitet,
            rutaCss,
            ...obj
        };
        console.log("Helper para mostrar pdf.....", datosPdf);
        let pdf = await this.__generarPdf(datosPdf);
        return pdf.payload;
    }

    async __generarPdf(datos: any) {
        console.log('📦 DATOS COMPLETOS RECIBIDOS:', JSON.stringify(datos, null, 2));
        // ARMADO DEL OBJETO FINAL
        const info = {
            name: this.Glb.ramdom(10) + '_' + this.Glb.dateFrmt1(new Date()),
            htmlUrl: './sources/pqrs/reports/reporte_simple.html',
            helpers: {
                formatMoney: this.Glb.formatMoney,
                formatDate: (fecha: any) => {
                    if (!fecha) return 'N/A';
                    try {
                        const date = new Date(fecha);
                        return (
                            date.toLocaleDateString('es-ES') +
                            ' ' +
                            date.toLocaleTimeString('es-ES', {
                                hour: '2-digit',
                                minute: '2-digit',
                            })
                        );
                    } catch (err) {
                        return 'N/A';
                    }
                },
            },
            fechaActual: this.Glb.dateFrmt2(new Date()),
            makeHtml: true,
            nombreUsuario: datos.usuarioImprime,
            serverUrl: datos.serverUrl,
            margin: '100px',
            footer: {
                contents: {
                    default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>PRB</p>`,
                },
            },
            format: 'Letter',
            logos: datos.logoDuana,
            datos: datos.datos,
        };
        console.log('/// DATOS COMPLETOS RECIBIDOS///:', JSON.stringify(info, null, 2));
        const obj = {
            name: info.name,
            html: info.htmlUrl,
            data: { info },
            helpers: info.helpers,
            makeHtml: info.makeHtml,
        };

        const response = await this.Glb.generatePdfNew(obj);

        return response;
    }
    // ==================== VALIDACIONES ====================

    /**
     * Validar datos obligatorios del caso
     */
    private validarDatosCaso(request: any): {
        valido: boolean;
        mensaje: string;
    } {
        if (!request.empresa_id) {
            return {
                valido: false,
                mensaje: 'El ID de empresa es obligatorio',
            };
        }

        if (!request.responsable) {
            return { valido: false, mensaje: 'El responsable es obligatorio' };
        }

        if (!request.tipo_cliente) {
            return {
                valido: false,
                mensaje: 'El tipo de cliente es obligatorio',
            };
        }

        /*   if (!request.farmacia) {
            return { valido: false, mensaje: 'La farmacia es obligatoria' };
        }*/

        if (!request.prioridad) {
            return { valido: false, mensaje: 'La prioridad es obligatoria' };
        }

        // Validaciones específicas por responsable
        if (request.responsable === 'Logística') {
            if (!request.productos || request.productos.length === 0) {
                return {
                    valido: false,
                    mensaje: 'Debes agregar al menos un producto',
                };
            }
        }

        if (request.responsable === 'Atención Cliente') {
            if (!request.numero_identificacion) {
                return {
                    valido: false,
                    mensaje: 'El número de identificación es obligatorio',
                };
            }
            if (!request.nombres) {
                return {
                    valido: false,
                    mensaje: 'Los nombres son obligatorios',
                };
            }
        }

        return { valido: true, mensaje: '' };
    }
}

export default PqrsHelper;
