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

    /**
     * Crear caso Logistica completo con validaciones
     */
    async crearCaso(datos: any) {
        let rutaArchivoFinal = null;
        let nombreArchivo = null;

        if (datos.productos && typeof datos.productos === 'string') {
            datos.productos = JSON.parse(datos.productos);
        }

        if (datos.tieneArchivo && datos.archivoFile) {
            const timestamp = Date.now();
            const extension = path.extname(datos.archivoFile.originalname);
            nombreArchivo = `caso_${timestamp}${extension}`;

            const rutaDestino = cnst.rutaUploadDocumentosPqrs;

            if (!fs.existsSync(rutaDestino)) {
                fs.mkdirSync(rutaDestino, { recursive: true });
            }

            rutaArchivoFinal = path.join(rutaDestino, nombreArchivo);
            fs.renameSync(datos.archivoFile.path, rutaArchivoFinal);
            console.log(".............datos.archivoFile..............", datos.archivoFile);
            //fs.writeFileSync(rutaArchivoFinal, datos.archivoFile.buffer);
            console.log('Archivo guardado exitosamente');
        }
        datos.nombreArchivo = nombreArchivo;
        let codigo;
        let trx = await this.Glb.crearTrx();
        if (datos.tipo === 'Logistica') {
           codigo =  await this.pqrsQuery.crearCasoLogistica(datos, trx)
           if (datos.productos && datos.productos.length > 0) {
                const productosInserts = datos.productos.map((producto) => ({
                    codigo,
                    codigo_producto:     producto.codigoProductom,
                    cantidad_despachada: producto.cantidadDespachada,
                    cantidad_recibida:   producto.cantidadRecibida,
                    categoria_id:        producto.idNovedad,
                }))
                await this.pqrsQuery.insertarProductosCasoLogistica(productosInserts)
            }
        } else {
            if (!datos.paciente_id || !datos.tipo_id_paciente) {
                throw { error: true, msg: 'No se puede crear caso, paciente no ha sido ingresado' };
            }
            // Verificar que el paciente existe en la base de datos
            const patientData = await this.pqrsQuery.listarPaciente({ paciente_id: datos.paciente_id, tipo_id_paciente: datos.tipo_id_paciente });
            if (!patientData || (Array.isArray(patientData) && patientData.length === 0)) {
                throw { error: true, msg: 'El paciente no existe en la base de datos' };
            }
            codigo = await this.pqrsQuery.crearCasoCliente(datos, trx);
        }

        if (datos.observacion) {
            const observacionInsert = {
                id_caso: codigo,
                observacion:    datos.observacion,
                fecha_registro: new Date(),
                usuario_id:     datos.usuarioId ?? datos.usuario_id,
            }
            this.pqrsQuery.insertarDetalleCasos(observacionInsert)
        }
        trx.commit();
        return { datos, nombreArchivo, rutaArchivoFinal, trx, codigo};
    }

    /**
     * Validar que el documento exista y liste el tipo cliente
     */
    async validarDocumentos(obj) {
        let [resultCliente, resultFciaConPermisos, resultFciaSinPermisos] = await Promise.all([
            this.pqrsQuery.validarDocumentoClientes(obj),
            this.pqrsQuery.validarDocumentoFarmacia(obj),
            this.pqrsQuery.validarDocumentoFarmaciaSinPermisos(obj)
        ]);

        if (resultCliente) {
            return{
                    tipo: 'Cliente',
                    esCliente: true,
                    esFarmacia: false,
                    data: resultCliente,
            };
        }
        else if (resultFciaConPermisos) {
            return {
                   tipo: 'Farmacia',
                   esCliente: false,
                   esFarmacia: true,
                   data: resultFciaConPermisos,
            };
        }
        else if (resultFciaSinPermisos) {
            // El documento existe como farmacia pero el usuario no tiene permisos
            return {
                   tipo: 'FarmaciaSinPermisos',
                   esCliente: false,
                   esFarmacia: false,
                   data: resultFciaSinPermisos,
            };
        }
        else {
            throw {msg: 'El documento no se encontró'}
        }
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
            rutaCss: datos.rutaCss,
            datos: datos.datos,
        };
        const obj = {
            name: info.name,
            html: info.htmlUrl,
            data: { info },
            helpers: info.helpers,
            makeHtml: info.makeHtml,
        };
        const response = await this.Glb.generatePdfNew(obj, {landscape: true});
        return response;
    }
}

export default PqrsHelper;
