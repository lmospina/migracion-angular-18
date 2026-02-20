import { Request, Response, NextFunction } from 'express';
import PqrsHelper from './pqrs.helpers';
import PqrsQuery from './pqrs.query';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import * as fs from 'fs';
import * as path from 'path';
import { IActualizacionCaso, IFiltrosBusqueda } from './pqrs.interface';

export default class PqrsController {
    pqrsHlp: PqrsHelper;
    Err: Error;
    Glb: Global;
    PqrsQuery: any;

    constructor() {
        this.pqrsHlp = new PqrsHelper();
        this.Err = new Error();
        this.Glb = new Global();
        this.PqrsQuery = new PqrsQuery();
    }

    /**
     * Obtener datos iniciales para crear caso
     * GET /api/pqrs/datos-iniciales/:empresa_id
     */
    async obtenerDatosIniciales(
        req: Request,
        res: Response,
        next: NextFunction,
    ) {
        try {
            const empresa_id = parseInt(req.params.empresa_id);

            if (!empresa_id) {
                return res.status(400).json({
                    success: false,
                    message: 'ID de empresa es requerido',
                });
            }

            const resultado =
                await this.pqrsHlp.obtenerDatosIniciales(empresa_id);

            return res.status(resultado.success ? 200 : 400).json(resultado);
        } catch (error) {
            console.error('Error en obtenerDatosIniciales:', error);
            return res.status(500).json({
                success: false,
                message: 'Error interno del servidor',
            });
        }
    }

    /**
     * Crear nuevo caso
     * POST /api/pqrs/crear
     */
    async crearCaso(req: Request, res: Response, next: NextFunction) {
        const request = req.body;
        console.log(`req.body`, req.body);
        const archivo = (req as any).file;
        console.log(`archivo`, archivo);
        /*
        this.Glb.validacionCampos(request, [
            {op: 'tipo_cao', txt: 'Plantilla Id'},
            {op: 'numero', txt: 'Numero'},
            {op: 'numero_pedido', txt: 'Numero Pedido'},
            // {op: 'tipo', txt: 'tipo'},
        ])
        */

        // Agregar archivo si existe
        if (archivo) {
            request.archivo = archivo;
            console.log('Archivo recibido:', archivo.originalname);
        }

        const payload = await this.pqrsHlp.crearCaso(request);
        res.send(this.Glb.r({payload}));
    }

    /**
     * Crear caso de Servicio al cliente
     */
    async crearCasoSc(req: Request, res: Response, next: NextFunction) {
        console.log(`req.body`, req.body);
        try {
           const request = req.body;
            const archivo = (req as any).file; // SINGULAR - porque usas upload.single()

            if (!request || Object.keys(request).length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'No se recibieron datos',
                });
            }

            // Agregar archivo si existe
            if (archivo) {
                request.archivo = archivo; // Cambiar el nombre a 'archivo' para que coincida con el helper
                console.log('Archivo recibido:', archivo.originalname);
            }

            const payload = await this.pqrsHlp.crearCasoSc(request);
            res.send(this.Glb.r({payload}));
        } catch (error) {
            console.error('Error en crearCaso:', error);
            return res.status(500).json({
                success: false,
                message: 'Error interno del servidor',
            });
        }
    }

    async generarPDF(req:Request, res:Response){
        let data = req.body;
        console.log("Controller *** generarPDF*** data", data);
        // serverUrl: this.Glb.getReqReferer(req)

        let payload = await this.pqrsHlp.generarPDF(data);
        res.send(this.Glb.r({payload}));
    }

    async uploadFile(req: any, res: any) {
        const data: any = req.body;

        const campos = [];

        const validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        const f = req.files || {};
        console.log(data);

        data.multiple = true;
        data.items = [];

        if (f.otro?.length) data.items.push({ campo: 'otro', file: f.otro[0] });

        const response = await this.PqrsQuery.uploadFile(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    /**
     * ]descarafgar archivo
     */
    async descargarArchivo(req: Request, res: Response) {
        try {
            const { archivo_path } = req.body;

            // Construir ruta completa del archivo
            const filePath = path.join(
                __dirname,
                '../src/assets/img/Pqrs',
                archivo_path,
            );

            // Verificar que el archivo existe
            if (!fs.existsSync(filePath)) {
                return res.status(404).json({
                    error: true,
                    message: 'Archivo no encontrado',
                });
            }
            // Enviar archivo
            res.download(filePath);
        } catch (error: any) {
            console.error('Error en descargarArchivo:', error);
            return res.status(500).json({
                error: true,
                payload: [],
                total: 0,
                message: 'Error interno del servidor: ' + error.message,
            });
        }
    }

    /**
     * Listar casos con filtros
     * POST /api/pqrs/listar
     */
    async listarCasos(req: Request, res: Response) {
        let date = req.query;
        // Llamada al helper
        let payload = await this.pqrsHlp.listarCasos(date);
        res.send(this.Glb.r(payload));
    }

    /**
     * Listar casos con filtros
     * POST /api/pqrs/listar
     */
    async listarCliente(req: Request, res: Response) {
            const filtros = {
                tipoBusqueda: req.query.tipoBusqueda,
                terminoBusqueda: req.query.terminoBusqueda,
            };

            let response = await this.pqrsHlp.listarCliente(filtros);
            //console.log("resultt listar Controller**********", response);
            res.send(this.Glb.r({ error: false, payload: response }));
    }

    /**
     * Listar casos con filtros
     * POST /api/pqrs/listar
     */
    async listarFarmacia(req: Request, res: Response) {
        try {
            const filtros = {
                usuarioId: req.query.usuarioId,
            };

            let response = await this.pqrsHlp.listarFarmacia(filtros);
            //console.log("resultt listar Controller**********", response);
            res.send(this.Glb.r({ error: false, payload: response }));
        } catch (error) {
            console.error('Error en listarFarmacia:', error);
            return res.status(500).json({
                success: false,
                data: [],
                total: 0,
                offset: 0,
                limit: 10,
                message: 'Error interno del servidor',
            });
        }
    }

    /**
     * Listar paciente
     */
    async listarPaciente(req: Request, res: Response) {
        try {
            const filtros = {
                tipo_id_paciente: req.query.tipo_id_paciente,
                paciente_id: req.query.paciente_id,
            };
            let response = await this.pqrsHlp.listarPaciente(filtros);
            //console.log("resultt listar Controller**********", response);
            res.send(this.Glb.r({ error: false, payload: response }));
        } catch (error) {
            console.error('Error en listarPaciente:', error);
            return res.status(500).json({
                success: false,
                data: [],
                total: 0,
                offset: 0,
                limit: 10,
                message: 'Error interno del servidor',
            });
        }
    }

    /**
     * Listar documentos en el select
     * POST /api/pqrs/listar
     */
    async listarDocumentos(req: Request, res: Response) {
        let response = await this.pqrsHlp.listarDocumentos();
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    /**
     * Listar documentos en el select
     * POST /api/pqrs/listar
     */
    async listarProducto(req: Request, res: Response) {
        console.log('Controller*********************obj', req.body);
        try {
            const filtros = {
                terminoBusqueda: req.query.terminoBusqueda,
            };

            let response = await this.pqrsHlp.listarProducto(filtros);
            //   console.log("resultt listar productos Controller**********", response);
            res.send(this.Glb.r({ error: false, payload: response }));
        } catch (error) {
            console.error('Error en listarCliente:', error);
            return res.status(500).json({
                success: false,
                data: [],
                total: 0,
                offset: 0,
                limit: 10,
                message: 'Error interno del servidor',
            });
        }
    }

    async ListarProductosDoc(req: Request, res: Response) {
        try {
            const filtros = {
                prefijo: req.query.prefijo,
                numero: req.query.numero,
            };

            let response = await this.pqrsHlp.ListarProductosDoc(filtros);
            //   console.log("resultt listar productos Controller**********", response);
            res.send(this.Glb.r({ error: false, payload: response }));
        } catch (error) {
            console.error('Error en listarCliente:', error);
            return res.status(500).json({
                success: false,
                data: [],
                total: 0,
                offset: 0,
                limit: 10,
                message: 'Error interno del servidor',
            });
        }
    }

    /**
     * Listar opciones de las novedades
     * POST /api/pqrs/listar
     */
    async listarNovedades(req: Request, res: Response) {
        //  console.log("Controller*********************obj", req.body);
        try {
            const filtros = {
                // terminoBusqueda: req.query.terminoBusqueda
            };

            let response = await this.pqrsHlp.listarNovedades();
            //   console.log("resultt listar productos Controller**********", response);
            res.send(this.Glb.r({ error: false, payload: response }));
        } catch (error) {
            console.error('Error en listarNovedades:', error);
            return res.status(500).json({
                success: false,
                data: [],
                total: 0,
                offset: 0,
                limit: 10,
                message: 'Error interno del servidor',
            });
        }
    }
    async validarDocumentos(req: Request, res: Response) {
        try {
            const obj = {
                tipoBusqueda: req.query.tipoBusqueda,
                terminoBusqueda: req.query.terminoBusqueda,
            };
            let response = await this.pqrsHlp.validarDocumentos(obj);
            //   console.log("resultt listar productos Controller**********", response);
            res.send(this.Glb.r({ error: false, payload: response }));
        } catch (error) {
            console.error('Error en validarDocumentos:', error);
            return res.status(500).json({
                success: false,
                data: [],
                total: 0,
                offset: 0,
                limit: 10,
                message: 'Error interno del servidor',
            });
        }
    }
    /**
     * Listar logistica o servicio al cliente
     * POST /api/pqrs/listar
     */
    async listarAreaEmpresa(req: Request, res: Response) {
        //  console.log("Controller*********************obj", req.body);
        try {
            const obj = {
                empresa_id: req.query.empresaId,
            };

            let response = await this.pqrsHlp.listarAreaEmpresa(obj);
            //   console.log("resultt listar productos Controller**********", response);
            res.send(this.Glb.r({ error: false, payload: response }));
        } catch (error) {
            console.error('Error en listarAreaEmpresa:', error);
            return res.status(500).json({
                success: false,
                data: [],
                total: 0,
                offset: 0,
                limit: 10,
                message: 'Error interno del servidor',
            });
        }
    }

    /**
     * Listar logistica o servicio al cliente
     * POST /api/pqrs/listar
     */
    async listarPrioridad(req: Request, res: Response) {
        //  console.log("Controller*********************obj", req.body);
        try {
            const obj = {
                empresaId: req.query.empresaId,
                descripcionId: req.query.descripcionId,
                descripcion: req.query.descripcion,
                idPrioridad: req.query.idPrioridad,
            };

            let response = await this.pqrsHlp.listarPrioridad(obj);
            //   console.log("resultt listar productos Controller**********", response);
            res.send(this.Glb.r({ error: false, payload: response }));
        } catch (error) {
            console.error('Error en listarPrioridad:', error);
            return res.status(500).json({
                success: false,
                data: [],
                total: 0,
                offset: 0,
                limit: 10,
                message: 'Error interno del servidor',
            });
        }
    }

    /**
     * Listar categoria casos servicio al cliente
     */
    async ListarCategoriaSc(req: Request, res: Response) {
        //  console.log("Controller*********************obj", req.body);
        try {
            const obj = {
                area_empresa_id: req.query.area_empresa_id,
            };

            let response = await this.pqrsHlp.ListarCategoriaSc(obj);
            //   console.log("resultt listar productos Controller**********", response);
            res.send(this.Glb.r({ error: false, payload: response }));
        } catch (error) {
            console.error('Error en ListarCategoriaSc:', error);
            return res.status(500).json({
                success: false,
                data: [],
                total: 0,
                offset: 0,
                limit: 10,
                message: 'Error interno del servidor',
            });
        }
    }

    /**
     * Obtener detalle de un caso
     * GET /api/pqrs/detalle/:caso_id
     */
    async obtenerDetalleCaso(req: Request, res: Response, next: NextFunction) {
        try {
            const obj = {
                caso_id: req.query.caso_id
            };
            let response = await this.pqrsHlp.obtenerDetalleCaso(obj);
            //   console.log("resultt listar productos Controller**********", response);
            res.send(this.Glb.r({ error: false, payload: response }));
        } catch (error) {
            console.error('Error en obtenerDetalleCaso:', error);
            return res.status(500).json({
                success: false,
                data: [],
                total: 0,
                offset: 0,
                limit: 10,
                message: 'Error interno del servidor',
            });
        }
    }

    /**
     * Actualizar caso
     * PUT /api/pqrs/actualizar
     */
    async actualizarCaso(req: Request, res: Response, next: NextFunction) {
            const obj:IActualizacionCaso = {
                id_caso: req.body.id_caso,
                observacion: req.body.observacion,
                usuario_id: req.body.usuarioId,
                cerrar_caso: req.body.cerrar_caso,
                calificacionCaso: req.body.calificacionCaso,
            };
            const response = await this.pqrsHlp.pqrsQuery.actualizarCaso(obj);
            res.send(this.Glb.r({ error: false, payload: response }));
    }
}
