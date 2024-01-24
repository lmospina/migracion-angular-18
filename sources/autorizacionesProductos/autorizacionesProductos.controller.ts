import {Request, Response, NextFunction} from 'express';
import AutorizacionesProductosHlp from './autorizacionesProductos.helpers';

export default class E008Controller {
    apHlp: AutorizacionesProductosHlp;

    constructor () {
        this.apHlp = new AutorizacionesProductosHlp();
    }


    /**
        * +Descripcion: Obtiene toda información del tempotal clientes incluido el detalle
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarProductosBloqueados(req:Request, res:Response){
        let data:any = req.query;
        console.log('data :::::::::::', data);
        let validacion = this.apHlp.apQry.Glb.validarCampos(data, [{op: 'empresaId', txt: 'empresa'}, {op: 'tipoPedido', txt: 'tipoPedido'}, {op: 'detalles', txt: 'detalles'}, {op: 'pagina', txt: 'pagina'}]);
        if(validacion) throw {msg: validacion};

        let payload = data.tipoPedido == this.apHlp.PEDIDOCLIENTES ?  await this.apHlp.apQry.listarProductosBloqueadosClientes(data.empresaId, data.terminoBusqueda, data.tipoPedido, data.detalles, data.pagina)
                                            : await this.apHlp.apQry.listarProductosBloqueadosfarmacia(data.empresaId, data.terminoBusqueda, data.tipoPedido, data.detalles, data.pagina);
        res.send(this.apHlp.apQry.Glb.r({payload}));
    }

    /**
        * +Descripcion: Obtiene toda información del tempotal clientes incluido el detalle
        * @returns {response {error: bool, payload: any[]}}
    */
     async modificarAutorizacionProductos(req:Request, res:Response){
        let data:any = req.body;
        console.log('modificarAutorizacionProductos :::::::::::', data);
        let validacion = this.apHlp.apQry.Glb.validarCampos(data, [{op: 'estado', txt: 'estado'}, {op: 'autorizacionId', txt: 'autorizacion id'}, {op: 'empresaId', txt: 'empresa'}, {op: 'numeroPedido', txt: 'pedido'}, {op: 'tipoPedido', txt: 'tipo pedido'}, {op: 'usuarioId', txt: 'usuario'}]);
        if(validacion) throw {msg: validacion};
        let payload = await this.apHlp.modificarAutorizacionProductos(data.empresaId, data.autorizacionId, data.estado, data.numeroPedido, data.tipoPedido, data.usuarioId);
        res.send(this.apHlp.apQry.Glb.r({payload: {finalizado: payload}}));
    }





}
