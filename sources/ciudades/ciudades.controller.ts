import {Request, Response, NextFunction} from 'express';
import CiudadesQuery from './ciudades.query';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import { C } from '@angular/cdk/keycodes';

export default class CiudadesController {
    CQuery: CiudadesQuery
    Error: Error;
    Global: Global;

    constructor () {
        this.CQuery = new CiudadesQuery()
        this.Error = new Error();
        this.Global = new Global();
    }

    /**
        * +Descripcion: Lista las ciudades por pais
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarCiudadesPais(req:Request, res:Response){
        let data: any = req.query
        let campos = [
            {op: 'pais_id', txt: 'Pais'},
        ]
        let validacion = this.Global.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.CQuery.listarCiudadesPais(data);
        res.send(this.Global.r({ error: false, payload: response }));
    }
    
}