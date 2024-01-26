import {Request, Response, NextFunction} from 'express';
import FacturacionDespachosHlp from './facturacionDespachos.helpers';

export default class FacturacionDespachosController {
    fncsHlp: FacturacionDespachosHlp;

    constructor () {
        this.fncsHlp = new FacturacionDespachosHlp();
    }

    async listarTiposTerceros(req:Request, res:Response){
        await this.fncsHlp.pscsHlp().tcrsCtl().listarTiposTerceros(req, res);
    }

    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarClientes(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarClientes :::::::::::', data);
        let validacion = this.fncsHlp.fndsQry.Glb.validarCampos(data, [{op: 'tipo', txt: 'tipo'}, {op: 'empresaId', txt: 'empresa'}, {op: 'terminoBusqueda', txt: 'termino busquda'}, {op: 'pagina', txt: 'pagina'}]);
        if(validacion) throw { msg: validacion };
        let payload = await this.fncsHlp.fndsQry.listarClientes(data.empresaId, data.terminoBusqueda, {tipo: data.tipo, tipoTercero: data.tipoTercero}, data.pagina);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }

    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarPedidosClientes(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarClientes :::::::::::', data);
        let validacion = this.fncsHlp.fndsQry.Glb.validarCampos(data, [{op: 'empresaId', txt: 'empresa'}, {op: 'tipoIdTercero', txt: 'tipo tercero'}, {op: 'terceroId', txt: 'identificacion'}, {op: 'terminoBusqueda', txt: 'busqueda', strict: false}]);
        if(validacion) throw { msg: validacion };
        let payload = await this.fncsHlp.fndsQry.listarPedidosClientes(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }







}
