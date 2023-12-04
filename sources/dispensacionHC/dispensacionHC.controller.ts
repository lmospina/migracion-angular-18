import {Request, Response, NextFunction} from 'express';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import HcHelper from './dispensacionHC.helpers';


export default class dispensacionHCController {

    Error: any;
    Glb: Global;
    chHelper: HcHelper;
    

    constructor() {
        this.Error = new Error();
        this.Glb = new Global();
        this.chHelper = new HcHelper();

    }

    async listarTipoDocumento(req:Request, res:Response){

        let data:any = req.query;
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.chHelper.hcQuery.listarTipoDocumento(data);
        res.send(this.Glb.r({error: false, payload:response}));

        
    }
   
    async listarFormulas(req:Request, res:Response){

        let data:any = req.query;
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'tipoBusqueda', txt: 'tipo de busqueda'},
            {op: 'filtroBusqueda', txt: 'valor buscado'},
        ];
        
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.chHelper.hcQuery.listarFormulas(data);
        res.send(this.Glb.r({error: false, payload:response}));

        
    }

}