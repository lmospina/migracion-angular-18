import {Request, Response, NextFunction} from 'express';
import Global from '../../../global_helpers/global.helpers';
import I013Helper from './I013.helpers';


export default class I013Controller {

    Glb: Global;
    I013Hlp: I013Helper;
    
    constructor() {
        this.Glb = new Global();
        this.I013Hlp = new I013Helper();
    }

    async obtenerTiposIdPaciente(req:Request, res:Response){
        let response = await this.I013Hlp.gblQry().tiposIdPaciente();
        res.send(this.Glb.r({error: false, payload:response}));
    }


    async buscarFormula(req:Request, res:Response){
        var data: any = req.query
        this.Glb.validacionCampos(data, [
            {op: 'tipoIdPaciente', txt: 'tipo documento'},
            {op: 'pacienteId', txt: 'documento'},
            {op: 'formulaPapel', txt: 'formula papel'},
            {op: 'empresaId', txt: 'empresa'},
        ])
        let response = await this.I013Hlp.buscarFormula(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async newDocTemp(req:Request, res:Response){
        var data: any = req.query
        this.Glb.validacionCampos(data, [
            {op: 'tipoIdPaciente', txt: 'tipo documento'},
            {op: 'pacienteId', txt: 'documento'},
            {op: 'formulaPapel', txt: 'formula papel'},
            {op: 'bodegasDocId', txt: 'Bodegas Doc Id'},
            {op: 'formulaId', txt: 'formula Id'},
            {op: 'usuarioId', txt: 'usuario'},
            {op: 'empresaId', txt: 'empresa'},
            {op: 'centroUtilidadId', txt: 'centro utilidad'},
            {op: 'bodegaId', txt: 'bodega'},
        ])
        let response = await this.I013Hlp.newDocTemp(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async deleteDocTemp(req:Request, res:Response){
        var data: any = req.query
        this.Glb.validacionCampos(data, [
            {op: 'docTempId', txt: 'documento termporal id'},
            {op: 'usuarioId', txt: 'usuario'},
        ])
        let response = await this.I013Hlp.deleteDocTemp(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async getDocTemp(req:Request, res:Response){
        var data: any = req.query
        this.Glb.validacionCampos(data, [
            {op: 'docTempId', txt: 'documento termporal id'},
            {op: 'usuarioId', txt: 'usuario'},
        ])
        let response = await this.I013Hlp.getDocTemp(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }


    async createDoc(req:Request, res:Response){
        var data: any = req.query
        this.Glb.validacionCampos(data, [
            {op: 'docTempId', txt: 'documento termporal id'},
            {op: 'formulaId', txt: 'formula Id'},
            {op: 'usuarioId', txt: 'usuario'},
        ])
        let response = await this.I013Hlp.createDoc(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    
    
}