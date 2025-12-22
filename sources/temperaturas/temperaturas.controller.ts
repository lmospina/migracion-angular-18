import { Request, Response } from 'express';
import TemperaturasHelper from '../temperaturas/temperaturas.helpers';
import Global from '../../global_helpers/global.helpers';
import fs from 'fs';
import path from 'path';

export default class TemperaturasController {
    helper: TemperaturasHelper;
    Glb: Global;

    constructor() {
        this.helper = new TemperaturasHelper();
        this.Glb = new Global();
    }

    private getErrorMessage(err: unknown): string {
        if (err instanceof Error) return err.message;
        if (typeof err === 'string') return err;
        return 'Ocurrió un error inesperado';
    }

    listarNeveras = async (req: Request, res: Response) => {   
        let data = req.query;
        this.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa'},{op: 'centroUtilidadId', txt: 'centro de utilidad'},{op: 'bodegaId', txt: 'bodega'},]);
        const payload = await this.helper.query.listarNeveras(data);
        console.log('📦 Datos a enviar:', payload);
        res.send(this.Glb.r({ payload }));
    };

    registrarTemperatura = async (req: Request, res: Response) => {
        let data = req.body
        console.log('📝 BODY recibido en backend: -------', data);
        await this.Glb.validacionCampos(data, [{op: 'id_nevera', txt: 'id nevera'},{op: 'temperatura', txt: 'temperatura', strict: false},{op: 'humedad', txt: 'humedad', strict: false},]);
        console.log('📝 -------', data);
        await this.helper.registrarTemperatura(data);
        res.send(this.Glb.r({}));
    };

    listarNeverasDashboard = async (req: Request, res: Response) => {
        let data: any = req.query;
        this.Glb.validacionCampos(data, [{ op: 'empresaId', txt: 'empresa' }]);
        const payload = await this.helper.listarNeverasDashboard(data);
        res.send(this.Glb.r({ payload }));
    };

    // consultarHistorial = async (req: Request, res: Response) => {
    //     try {
    //         const { id_nevera } = req.params;
    //         const historial = await this.helper.consultarHistorial(
    //             Number(id_nevera)
    //         );
    //         res.json(historial);
    //     } catch (err: unknown) {
    //         res.status(500).json({
    //             error: true,
    //             message: this.getErrorMessage(err),
    //         });
    //     }
    // };

    // consultarAlertasPendientes = async (req: Request, res: Response) => {
    //     try {
    //         const alertas = await this.helper.consultarAlertasPendientes();
    //         res.json(alertas);
    //     } catch (err: unknown) {
    //         res.status(500).json({
    //             error: true,
    //             message: this.getErrorMessage(err),
    //         });
    //     }
    // };

    // configurarNevera = async (req: Request, res: Response) => {
    //     try {
    //         const {
    //             id_nevera,
    //             temp_minima,
    //             temp_maxima,
    //             humedad_minima,
    //             humedad_maxima,
    //         } = req.body;
    //         const result = await this.helper.configurarNevera({
    //             id_nevera,
    //             temp_minima,
    //             temp_maxima,
    //             humedad_minima,
    //             humedad_maxima,
    //         });
    //         res.json(result);
    //     } catch (err: unknown) {
    //         res.status(500).json({
    //             error: true,
    //             message: this.getErrorMessage(err),
    //         });
    //     }
    // };

    // marcarAlertaEnviada = async (req: Request, res: Response) => {
    //     try {
    //         const { id_registro } = req.body;
    //         const result = await this.helper.marcarAlertaEnviada(
    //             Number(id_registro)
    //         );
    //         res.json(result);
    //     } catch (err: unknown) {
    //         res.status(500).json({
    //             error: true,
    //             message: this.getErrorMessage(err),
    //         });
    //     }
    // };

    generarPdfTemperaturas = async (req: Request, res: Response) => {
        let data = req.query;
        console.log('🎯 PDF CON LOGOS - Query recibido:', req.query);
        this.Glb.validacionCampos(data, [{op: 'fechaInicial', txt: 'fecha inicial'}, {op: 'fechaFinal', txt: 'fecha final'}]);
        let payload = await this.helper.generarPdfTemperaturas(req.query);
        res.send(this.Glb.r({payload}));
        
    };
}
