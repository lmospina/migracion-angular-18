import { Request, Response } from 'express';
import TrazabilidadPendientesHelper from "./trazabilidadPendientes.helpers";
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';


export default class trazabilidadPendientesController {

    Helper: TrazabilidadPendientesHelper;
    Error: any;
    Glb: Global;

    constructor() {
        this.Helper = new TrazabilidadPendientesHelper();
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
        console.log(data)
        let response = await this.Helper.listarPendientes(data);

        res.send(this.Glb.r({error: false, payload:response}));
    }



}
