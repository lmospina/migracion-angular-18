import {Request, Response, NextFunction} from 'express';
import AsignacionPedidosHelper from './asignacionPedidos.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import PedidosClienteController from './../pedidosCliente/pedidosCliente.controller';
import PedidosFarmaciasController from './../pedidosFarmacias/pedidosFarmacias.controller';
import TercerosController from './../terceros/terceros.controller';

export default class AsignacionPedidosController {
    apHelper: AsignacionPedidosHelper;
    Err: Error;
    Glb: Global;
    pcController: PedidosClienteController;
    pdController: PedidosFarmaciasController;
    terController: TercerosController;

    constructor () {
        this.apHelper = new AsignacionPedidosHelper();
        this.pcController = new PedidosClienteController();
        this.pdController = new PedidosFarmaciasController();
        this.terController = new TercerosController();
        this.Err = new Error();
        this.Glb = new Global();
    }


    /**
        * +Descripcion: Consulta los tipos de urgencia
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarTiposUrgencia(req:Request, res:Response){
        await this.pdController.consultarTiposUrgencia(req, res);
    }

    /**
        * +Descripcion: Obtiene el listado de pedidos clientes
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarPedidosClientes(req:Request, res:Response){
        await this.pcController.listarPedidosClientes(req, res);
    }

    /**
        * +Descripcion: Obtiene el listado de pedidos farmacias
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarPedidosFarmacias(req:Request, res:Response){
        await this.pdController.listarPedidos(req, res);
    }


    /**
        * +Descripcion: Obtiene el listado de operarios bodegas
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarOperariosBodega(req:Request, res:Response){
        await this.terController.listarOperariosBodega(req, res);
    }



    /**
        * +Descripcion: asignar el reponsable a pedidos clientes
        * @returns {response {error: bool, payload: any[]}}
    */
     async asignarResponsableCliente(req:Request, res:Response){
        let data:any = req.body;
        console.log('data ::::::::::::::::::::::::::', data);
        let validacion = this.Glb.validarCampos(data, [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'responsableId', txt: 'operador'},
            {op: 'estadoPedido', txt: 'estado pedidos'},
            {op: 'pedidos', txt: 'pedidos', obj: true},
            {op: 'usuarioId', txt: 'usuario'},
        ]);
        if(validacion) throw {msg: validacion};
        await this.apHelper.__asignarResponsables(data.responsableId, data.estadoPedido, data.pedidos, data.usuarioId);
        res.send(this.Glb.r({error: false}));
    }

    /**
        * +Descripcion: elimina el reponsable a pedidos clientes
        * @returns {response {error: bool, payload: any[]}}
    */
    async desasignarPedidoCliente(req:Request, res:Response){
        let data:any = req.body;
        console.log('data ::::::::::::::::::::::::::', data);
        let validacion = this.Glb.validarCampos(data, [ {op: 'numeroPedido', txt: 'numero pedido'}, ]);
        if(validacion) throw {msg: validacion};
        await this.apHelper.desasignarPedidoCliente(data.numeroPedido);
        res.send(this.Glb.r({error: false}));
    }

    /**
        * +Descripcion: elimina el reponsable a pedidos clientes
        * @returns {response {error: bool, payload: any[]}}
    */
     async eliminarResponsablesPedidoFarmacia(req:Request, res:Response){
        let data:any = req.body;
        console.log('data ::::::::::::::::::::::::::', data);
        let validacion = this.Glb.validarCampos(data, [ {op: 'numeroPedido', txt: 'numero pedido'}, ]);
        if(validacion) throw {msg: validacion};
        await this.pdController.pfHelper.eliminarResponsablesPedido(data.numeroPedido);
        res.send(this.Glb.r({error: false}));
    }




    /**
        * +Descripcion: asignar el reponsable a pedidos farmacias
        * @returns {response {error: bool, payload: any[]}}
    */
     async asignarResponsableFarmacias(req:Request, res:Response){
        let data:any = req.body;
        console.log('data ::::::::::::::::::::::::::', data);
        let validacion = this.Glb.validarCampos(data, [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'responsableId', txt: 'operador'},
            {op: 'estadoPedido', txt: 'estado pedidos'},
            {op: 'pedidos', txt: 'pedidos', obj: true},
            {op: 'usuarioId', txt: 'usuario'},
        ]);
        if(validacion) throw {msg: validacion};
        await this.pdController.pfHelper.__asignarResponsablesFarmacia(data.responsableId, data.estadoPedido, data.pedidos, data.usuarioId);
        res.send(this.Glb.r({error: false}));
    }



    /**
        * +Descripcion: Lista los indicadores de los pedidos segun los filtros
        * @returns {response {error: bool, payload: any[]}}
    */
     async listaIndicadoresPedidos(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarPedidosPendientesByProducto Farmacias ==========>', data);
        let campos = [
            {op: 'empresas', txt: 'empresas'},
            {op: 'estados', txt: 'estados'},
            {op: 'filtro', txt: 'filtro'},
            {op: 'fechaInicial', txt: 'fecha inicial'},
            {op: 'fechaFinal', txt: 'fecha final'},
            {op: 'pagina', txt: 'pagina'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.apHelper.apQuery.listarIndicadorPedidos(data.fechaInicial, data.fechaFinal, data.filtro, data.terminoBusqueda, data.estados.split(','), data.empresas.split(','), data.pagina);
        res.send(this.Glb.r({error: false, payload:response}));
    }

}
