import { Request, Response } from 'express';
import TrazabilidadPendientesHelper from "./trazabilidadPendientes.helpers";
import PlanillasDespachoHelper from '../planillasDespacho/planillasDespacho.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';


export default class trazabilidadPendientesController {

    Helper: TrazabilidadPendientesHelper;
    pdHlpr: PlanillasDespachoHelper;
    Error: any;
    Glb: Global;

    constructor() {
        this.Helper = new TrazabilidadPendientesHelper();
        this.pdHlpr = new PlanillasDespachoHelper();
        this.Error = new Error();
        this.Glb = new Global();
    }

    async listarPendientes(req: Request, res: Response) {
        let data: any = req.query
        let campos = [
            // {op: 'totalDescuento', txt: 'Total Descuento'},
        ]
        // let validacion = this.Global.validarCampos(data, campos);
        // if(validacion) throw {msg: validacion};
        let response = await this.Helper.listarPendientes(data);
        console.log("Aqui estoy enviando la respuesta", res.send)
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async contarPendientes(req: Request, res: Response) {
        let data: any = req.query

        let response = await this.Helper.contarPendientes(data);
        console.log("Aqui estoy enviando la respuesta", res.send)
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async obtenerTopMedicamentos(req: Request, res: Response) {
        let data: any = req.query

        let response = await this.Helper.obtenerTopMedicamentos(data);
        console.log("Aqui estoy enviando la respuesta", res.send)
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async obtenerTopBarriosDomicilio(req: Request, res: Response) {
        let data: any = req.query

        let response = await this.Helper.obtenerTopBarriosDomicilio(data);
        console.log("Aqui estoy enviando la respuesta", res.send)
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async obtenerTopFarmaciasDomicilio(req: Request, res: Response) {
        let data: any = req.query

        let response = await this.Helper.obtenerTopFarmaciasDomicilio(data);
        console.log("Aqui estoy enviando la respuesta", res.send)
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async obtenerNovedadesEntrega(req: Request, res: Response) {
        let data: any = req.query

        let response = await this.Helper.obtenerNovedadesEntrega(data);
        console.log("Aqui estoy enviando la respuesta", res.send)
        res.send(this.Glb.r({error: false, payload:response}));
    }


    async listarTrasladosId(req: Request, res: Response) {
        let response = await this.Helper.listarTrasladosId();
        console.log("Aqui estoy enviando la respuesta", res.send)
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async listarPedidosDuana(req: Request, res: Response) {
        let response = await this.Helper.listarPedidosDuana();
        console.log("Aqui estoy enviando la respuesta", res.send)
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async listarPedidosFarmacia(req: Request, res: Response) {
        let response = await this.Helper.listarPedidosFarmacia();
        console.log("Aqui estoy enviando la respuesta", res.send)
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async listarOrdenes(req: Request, res: Response) {
        let response = await this.Helper.listarOrdenes();
        console.log("Aqui estoy enviando la respuesta", res.send)
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async guardarTramitePendiente(req: Request, res: Response) {

        let data: any = req.body


        let campos = [
            {op: 'formula_id', txt: 'Formula Id'},
            {op: 'codigo_medicamento', txt: 'Codigo Medicamento'}
        ]
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.Helper.guardarTramitePendiente(data);
        console.log("Aqui estoy enviando la respuesta", res.send)
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async actualizarTramitePendiente(req: Request, res: Response) {

        let data: any = req.body

        data.id = req.params.id

        let response = await this.Helper.actualizarTramitePendiente(data);

        res.send(this.Glb.r({error: false, payload:response}));
    }

    async cargarArchivoAgotado(req: Request, res: Response) {

        let data: any = req.body

        data.id = req.params.id

        let response = await this.Helper.cargarArchivoAgotado(data);

        res.send(this.Glb.r({error: false, payload:response}));
    }

    async cambiarEstadoPendiente(req: Request, res: Response) {
        let data: any = req.body

        data.id = req.params.id

        let response = await this.Helper.cambiarEstadoPendiente(data);

        res.send(this.Glb.r({error: false, payload:response}));
    }

    async generarPDfUltimaEntrega(req: Request, res: Response){
        let data: any = req.body
        data.serverUrl = this.Glb.getReqReferer(req)
        let response = await this.Helper.generarPDfUltimaEntrega(data);

        res.send(this.Glb.r({error: false, payload:response}))
    }

    async envioSms(req: Request, res: Response){
        let data: any = req.body
        data.serverUrl = this.Glb.getReqReferer(req)
        let response = await this.pdHlpr.__trazabilidadPacientes(data, null, null, true);

        res.send(this.Glb.r({error: false, payload:response}))
    }
}
