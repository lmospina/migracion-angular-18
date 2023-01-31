import {Request, Response, NextFunction} from 'express';
import PedidosClienteHelper from './pedidosCliente.helpers';
import TercerosController from '../terceros/terceros.controller';
import PedidosClienteQuery from './pedidosCliente.query';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import { glob } from '../../global_helpers/glob';

export default class PedidosClienteController {
    PedidosClienteHelper: PedidosClienteHelper;
    PedidosClienteQuery: PedidosClienteQuery;
    tercerosController : TercerosController;
    Error: Error;
    Glb: Global;

    constructor () {
        this.PedidosClienteHelper = new PedidosClienteHelper();
        this.PedidosClienteQuery = new PedidosClienteQuery();
        this.Error = new Error();
        this.Glb = new Global();
        this.tercerosController = new TercerosController();
    }

    async listarCotizaciones(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarCotizaciones ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'fechaInicial', txt: 'fecha inicial'},
            {op: 'fechaFinal', txt: 'fecha final'},
            {op: 'tipoBusqueda', txt: 'tipo busqueda'},
            {op: 'bodegaId', txt: 'bodega'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.PedidosClienteHelper.listarCotizaciones(data.empresaId, data.bodegaId, data.fechaInicial, data.fechaFinal, data.terminoBusqueda, data.tipoBusqueda, 1);
        res.send(this.Glb.r(response));
    }


    async listarClientes(req:Request, res:Response){
        console.log('req.query', req.query);
        let response = await this.tercerosController.listaClientes(req.query);
        if(response.error) throw response;
        else res.send(this.Glb.r(response));
    }


    async listarVendedores(req:Request, res:Response){
        let response = await this.tercerosController.listaVendedores();
        if(response.error) throw response;
        else res.send(this.Glb.r(response));
    }

    async listarLaboratorios(req:Request, res:Response){
        let response = await this.tercerosController.listarLaboratorios();
        if(response.error) throw response;
        else res.send(this.Glb.r(response));
    }

    async listarProductosClientes(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarProductosClientes ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'centroUtilidadId', txt: 'centro utilidad'},
            {op: 'bodegaId', txt: 'bodega'},
            {op: 'contratoClienteId', txt: 'contrato'},
            {op: 'pagina', txt: 'pagina'},
            {op: 'terminoBusqueda', txt: 'debes ingresar un termino de busqueda valido', val: (row)=> row.terminoBusqueda.lenght < 3 && (!row.codigo && !row.descripcion && !row.molecula && !row.concentracion)},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let filtroAvanzado:any = {
            laboratorioId: data.laboratorioId,
            filtroProducto: 0,
            tipo: 2,
            codigo: data.codigo,
            descripcion: data.descripcion,
            molecula: data.molecula,
            concentracion: data.concentracion,
            convencion: data.convencion
        };

        let response = await this.PedidosClienteHelper.listarProductosClientes(data.empresaId, data.centroUtilidadId, data.bodegaId, data.contratoClienteId, data.tipoProducto, data.tipoPedido, data.tipoBusqueda ,data.tipoFiltro, data.terminoBusqueda, filtroAvanzado, data.pagina, data.numeroCotizacion);
        res.send(this.Glb.r(response));
    }

}
