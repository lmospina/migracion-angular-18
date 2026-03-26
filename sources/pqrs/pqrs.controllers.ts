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
     * Crear nuevo caso
     * POST /api/pqrs/crear
     */
    async crearCaso(req: Request, res: Response, next: NextFunction) {
        const request = req.body;
        const archivo = (req as any).files && (req as any).files.length > 0 ? (req as any).files[0] : null;

        if (archivo) {
            request.archivoFile = archivo;
            console.log('Archivo recibido:', archivo.originalname);
        }

        const payload = await this.pqrsHlp.crearCaso(request);
        res.send(this.Glb.r({ payload }));
    }

    async generarPDF(req:Request, res:Response){
        let data = req.body;
        let payload = await this.pqrsHlp.generarPDF(data);
        res.send(this.Glb.r({payload}));
    }

    async uploadFile(req: any, res: any) {
        const data: any = req.body;
        const campos = [];
        const validacion = this.Glb.validarCampos(data, campos);
        const f = req.files || {};

        if (validacion) throw { msg: validacion };

        data.multiple = true;
        data.items = [];

        if (f.otro?.length) data.items.push({ campo: 'otro', file: f.otro[0] });

        const payload = await this.PqrsQuery.uploadFile(data);
        res.send(this.Glb.r({ payload }));
    }

    /**
     * Descargar archivo
     */
    async descargarArchivo(req: Request, res: Response) {
        const { archivo_path } = req.body;
        const filePath = path.join(__dirname, '../src/assets/img/Pqrs', archivo_path);

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                error: true,
                message: 'Archivo no encontrado',
            });
        }
        res.download(filePath);
    }

    /**
     * Listar casos con filtros
     */
    async listarCasos(req: Request, res: Response) {
        let date = req.query;
        const payload = await this.pqrsHlp.pqrsQuery.listarCasos(date);
        res.send(this.Glb.r({payload}));
    }

    /**
     * Listar terceros clientes
     */
    async listarCliente(req: Request, res: Response) {
        let data:any = req.query;
        const payload = await this.pqrsHlp.pqrsQuery.listarCliente(data);
        res.send(this.Glb.r({ payload }));
    }

    /**
     * Listar farmacias dependiendo de los permisos asignados
     */
    async listarFarmacia(req: Request, res: Response) {
        let data:any = req.query;
        const payload = await this.pqrsHlp.pqrsQuery.listarFarmacia(data);
        res.send(this.Glb.r({ payload }));
    }

    /**
     * Listar paciente
     */
    async listarPaciente(req: Request, res: Response) {
        let data:any = req.query;
        const payload = await this.pqrsHlp.pqrsQuery.listarPaciente(data);
        res.send(this.Glb.r({ payload }));
    }p

    /**
     * Listar documentos en el select prefijos
     */
    async listarDocumentos(req: Request, res: Response) {
        const response = await this.pqrsHlp.pqrsQuery.listarDocumentos();
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    /**
     * Listar productos manual para agregar al caso, lista todos los productos en general
     */
    async listarProducto(req: Request, res: Response) {
        let data:any = req.query;
        const response = await this.pqrsHlp.pqrsQuery.listarProducto(data.terminoBusqueda);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    /**
     * Listar productos del documento ingresado
     */
    async ListarProductosDoc(req: Request, res: Response) {
        let data:any = req.query;
        const response = await this.pqrsHlp.pqrsQuery.ListarProductosDoc(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    /**
     * Listar opciones de las novedades
     */
    async listarNovedades(req: Request, res: Response) {
        const response = await this.pqrsHlp.pqrsQuery.listarNovedades();
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    /**
     * Valida que el documento exista y con el resultado llena el campo tipo cliente
     */
    async validarDocumentos(req: Request, res: Response) {
        let data:any = req.query;
        const response = await this.pqrsHlp.validarDocumentos(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    /**
     * Listar logistica o servicio al cliente
     */
    async listarAreaEmpresa(req: Request, res: Response) {
        let data:any = req.query;
        const response = await this.pqrsHlp.pqrsQuery.listarAreaEmpresa(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    /**
     * Lista las prioridades
     */
    async listarPrioridad(req: Request, res: Response) {
        let data:any = req.query;
        const response = await this.pqrsHlp.pqrsQuery.listarPrioridad(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    /**
     * Listar categoria casos servicio al cliente
     */
    async ListarCategoriaSc(req: Request, res: Response) {
        let data:any = req.query;
        const response = await this.pqrsHlp.pqrsQuery.ListarCategoriaSc(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    /**
     * Obtener detalle de un caso
     */
    async obtenerDetalleCaso(req: Request, res: Response, next: NextFunction) {
        let data:any = req.query;
        const payload = await this.pqrsHlp.pqrsQuery.obtenerDetalleCaso(data);
        res.send(this.Glb.r({ payload }));
    }

    /**
     * Actualizar caso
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
