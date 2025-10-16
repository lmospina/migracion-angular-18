import {Request, Response} from 'express';
// import validacionDespachosHelper from './validacionDespachos.helpers';
// import validacionDespachosQuery from './validacionDespachos.query';
import notasProveedoresHelper from './notasProveedores.helpers'
import notasProveedoresQuery from './notasProveedores.query'
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import { glob } from '../../global_helpers/glob';

export default class notasProveedoresController {

    nProvHlpr: notasProveedoresHelper
    nProvQry: notasProveedoresQuery
    Error: Error;
    Glb: Global;

    constructor () {
        this.Error = new Error();
        this.Glb = new Global();
        this.nProvHlpr = new notasProveedoresHelper();
        this.nProvQry = new notasProveedoresQuery();
    }

    async listarNotasProveedor(req: Request, res: Response){
        let data: any = req.query;
        let response = await this.nProvQry.listarNotasProveedor(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async crearNotaTemporal(req: Request, res: Response){
        let data: any = req.body;
        let response = await this.nProvHlpr.crearNotaTemporal(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async agregarDetalleTemporal(req: Request, res: Response){
        let data: any = req.body;
        let campos = [
            {op: 'data', txt: 'Formulario de items'},
        ]
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.nProvHlpr.agregarDetalleTemporal(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }
    
    async eliminarProductoTemporal(req: Request, res: Response){
        // let trx = await this.nProvQry.knex.transaction();
        // glob.trx = trx;
        let data: any = req.body;
        let response = await this.nProvQry.eliminarProductoTemporal(data);
        // trx.rollback();
        // trx.commit();
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async crearNota(req: Request, res: Response){
        let data: any = req.body;
        let campos = [
            {op: 'data', txt: 'Formulario de items'},
        ]
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.nProvHlpr.crearNota(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }
    
    async verNotasFactura(req: Request, res: Response){
        let data: any = req.body;
        let response = await this.nProvHlpr.verNotasFactura(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async parametrosRetencion(req: Request, res: Response){
        let data: any = req.body;
        let response = await this.nProvHlpr.parametrosRetencion(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async imprimirNota(req: Request, res: Response){
        let data: any = req.body;
        data.serverUrl = this.Glb.getReqReferer(req);
        let response = await this.nProvHlpr.generarPdf(data);
        res.send(this.Glb.r(response));
    }

}