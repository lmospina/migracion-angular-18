import {Request, Response, NextFunction} from 'express';
import pcHelper from './pedidosCliente.helpers';
import PedidosClienteQuery from './pedidosCliente.query';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import { glob } from '../../global_helpers/glob';

export default class PedidosClienteController {
    pcHelper: pcHelper;
    PedidosClienteQuery: PedidosClienteQuery;
    Error: Error;
    Glb: Global;

    constructor () {
        this.pcHelper = new pcHelper();
        this.PedidosClienteQuery = new PedidosClienteQuery();
        this.Error = new Error();
        this.Glb = new Global();
    }

    /**
        * +Descripcion: Lista las cotizaciones por empresa y se le pueden eviar una serie de filtros
        * @returns {response {error: bool, payload: any[]}}
    */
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

        let response = await this.pcHelper.listarCotizaciones(data.empresaId, data.bodegaId, data.fechaInicial, data.fechaFinal, data.terminoBusqueda, data.tipoBusqueda, 1);
        res.send(this.Glb.r(response));
    }


    /**
        * +Descripcion: Lista las cotizaciones por empresa y se le pueden eviar una serie de filtros
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarPedidosClientes(req:Request, res:Response){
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

        let response = await this.pcHelper.listarPedidosClientes(data.empresaId, data.bodegaId, data.fechaInicial, data.fechaFinal, data.terminoBusqueda, data.tipoBusqueda, 1);
        res.send(this.Glb.r(response));
    }




    /**
        * +Descripcion: permite listar los clientes de acuerdo a un termino de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarClientes(req:Request, res:Response){
        let response = await this.pcHelper.tercerosController.listaClientes(req.query);
        if(response.error) throw response;
        else res.send(this.Glb.r(response));
    }

    /**
        * +Descripcion: obtiene la lista de vendedores
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarVendedores(req:Request, res:Response){
        let response = await this.pcHelper.tercerosController.listaVendedores();
        if(response.error) throw response;
        else res.send(this.Glb.r(response));
    }

    /**
        * +Descripcion: obtiene la lista de labtoratorios
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarLaboratorios(req:Request, res:Response){
        let response = await this.pcHelper.tercerosController.listarLaboratorios();
        if(response.error) throw response;
        else res.send(this.Glb.r(response));
    }

    /**
        * +Descripcion: permite listar productos para la cotizacion cliente de acuerdo a una serio de filrtros
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarProductosClientes(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarProductosClientes ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'centroUtilidadId', txt: 'centro utilidad'},
            {op: 'bodegaId', txt: 'bodega'},
            {op: 'contratoClienteId', txt: 'contrato'},
            {op: 'pagina', txt: 'pagina'},
            {txt: 'debes ingresar un termino de busqueda valido', val: (row)=> row.terminoBusqueda.length < 3 && (!row.codigo && !row.descripcion && !row.molecula && !row.concentracion)},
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

        let response = await this.pcHelper.listarProductosClientes(data.empresaId, data.centroUtilidadId, data.bodegaId, data.contratoClienteId, data.tipoProducto, data.tipoPedido, data.tipoBusqueda ,data.tipoFiltro, data.terminoBusqueda, filtroAvanzado, data.pagina, data.numeroCotizacion);
        res.send(this.Glb.r(response));
    }


    /**
        * +Descripcion: valida si un prodcto cumple con todas las validaciones
        * @returns {response {error: bool, payload: boolean}}
    */
    async validacionViabilidadProducto(req:Request, res:Response){
        let data:any = req.query;
        console.log('validacionViabilidadProducto ==========>', data);

        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'codigoProducto', txt: 'codigo producto'},
            {op: 'cantidadSolicitada', txt: 'cantidad solicitada'},
            {op: 'swUnidadMedida', txt: 'swtich unidad de medida'},
            {op: 'iva', txt: 'iva'},
            {op: 'empresa', txt: 'empresa producto'},
            {op: 'centro', txt: 'centro producto'},
            {op: 'bodega', txt: 'bodega producto'},
            {op: 'terceroId', txt: 'tercero'},
            {op: 'tipoIdTercero', txt: 'tipo tercero'},
            {txt: 'El valor del precio de venta no puede ser cero (0)', op: 'precioVentaIva', val: (row)=> parseFloat(row.precioVentaIva) <= 0},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        data.cantidadSolicitada = parseFloat(data.cantidadSolicitada);
        data.precioVentaIva = parseFloat(data.precioVentaIva);
        data.iva = parseFloat(data.iva);
        console.log('Si por que');
        let response = await this.pcHelper.validarViabilidadProducto(data);
        console.log('Claro que yes por que');
        res.send(this.Glb.r(response));
    }

    /**
        * +Descripcion: Permite insertar una cotizacion
        * @returns {response {error: bool, payload: any{}}}
    */
    async insertarCaberceraCotizacion(req:Request, res:Response){
        let data:any = req.body;
        console.log('insertarCaberceraCotizacion ==========>', data);

        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'centroUtilidadId', txt: 'centro utilidad'},
            {op: 'bodegaId', txt: 'bodega'},
            {op: 'tipo', txt: 'tipo'},
            {op: 'tipoProductoId', txt: 'tipoProductoId'},
            {op: 'usuarioId', txt: 'usuarioId'},
            {op: 'clienteSeleccionado', txt: 'cliente', obj: true},
            {op: 'vendedorSelecionado', txt: 'vendedor', obj: true},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let insercion = await this.pcHelper.insertarCaberceraCotizacion(data);
        console.log('eoa *********************************+', insercion);
        res.send(this.Glb.r(insercion));


    }


    /**
        * +Descripcion: valida si un prodcto cumple con todas las validaciones
        * @returns {response {error: bool, payload: boolean}}
    */
     async insertarDetalleCotizacion(req:Request, res:Response){
        let data:any = req.body;


        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'codigoProducto', txt: 'codigo producto'},
            {op: 'cantidadSolicitada', txt: 'cantidad solicitada'},
            {op: 'swUnidadMedida', txt: 'swtich unidad de medida'},
            {op: 'iva', txt: 'iva', strict: false},
            {op: 'empresa', txt: 'empresa producto'},
            {op: 'centro', txt: 'centro producto'},
            {op: 'bodega', txt: 'bodega producto'},
            {op: 'terceroId', txt: 'tercero'},
            {op: 'tipoIdTercero', txt: 'tipo tercero'},
            {op: 'numeroCotizacion', txt: 'numero cotizacion'},
            {txt: 'El valor del precio de venta no puede ser cero (0)', op: 'precioVentaIva', val: (row)=> parseFloat(row.precioVentaIva) <= 0},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        data.cantidadSolicitada = parseFloat(data.cantidadSolicitada);
        data.precioVentaIva = parseFloat(data.precioVentaIva);
        data.iva = parseFloat(data.iva);
        console.log('validacionViabilidadProducto ==========>', data);
        console.log('Si por que');
        let response = await this.pcHelper.insertarDetalleCotizacion(data);
        console.log('Claro que yes por que', response);
        res.send(this.Glb.r(response));
    }

    /**
        * +Descripcion: Lista  el detalle de una cotiacion
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarDetalleCotizacion(req:Request, res:Response){
        let data:any = req.query;
        console.log('consultarDetalleCotizacion ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'numeroCotizacion', txt: 'numero cotizacion'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.pcHelper.consultarDetalleCotizacion(data.numeroCotizacion, data.bodegaId, data.terminoBusquda, data.bodegaOrigenId);
        res.send(this.Glb.r(response));
    }



    /**
        * +Descripcion: Metodo encargado de validar la disponibilidad de un producto
        * @returns {response {error: bool, payload: any[]}}
    */
     async validarDisponibilidad(req:Request, res:Response){
        let data:any = req.query;
        console.log('validarDisponibilidad ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'codigoProducto', txt: 'codigo producto'},
            {op: 'empresa', txt: 'empresa producto'},
            {op: 'centro', txt: 'centro utilidad producto'},
            {op: 'bodega', txt: 'bodega producto'},
            {op: 'contratoClienteId', txt: 'contrato'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};


        data.cantidadSolicitada = parseFloat(data.cantidadSolicitada);
        data.cantidad =  parseFloat(data.cantidad);

        let response:any = await this.pcHelper.validarDisponibilidad(data);
        response = response[0];
        if(response)
            throw { msg: response };
        res.send(this.Glb.r({error: false, payload: true}));
    }


    /**
        * +Descripcion:  Modificar detalle cotizacion
        * @returns {response {error: bool, payload: any[]}}
    */
     async modificarDetalleCotizacion(req:any, res:Response){
        let data:any = req.body;
        console.log('modificarDetalleCotizacion ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'codigoProducto', txt: 'codigo producto'},
            {op: 'numeroCotizacion', txt: 'numero cotizacion'},
            {op: 'cantidadSolicitada', txt: 'cantidad solicitada'},
            {op: 'precioProducto', txt: 'precio producto'},
            {op: 'empresa', txt: 'empresa producto'},
            {op: 'centro', txt: 'centro utilidad producto'},
            {op: 'bodega', txt: 'bodega producto'},
            {op: 'contratoClienteId', txt: 'contrato'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};


        data.cantidadSolicitada = parseFloat(data.cantidadSolicitada);
        data.cantidad =  parseFloat(data.cantidad);
        data.precioProducto = parseFloat(data.precioProducto);

        let response = await this.pcHelper.modificacionDetalleCotizacion(data);
        res.send(this.Glb.r({error: false, payload: true}));
    }


    /**
        * +Descripcion: Permite insertar una cotizacion
        * @returns {response {error: bool, payload: any{}}}
    */
     async eliminarProductoCotizacion(req:Request, res:Response){
        let data:any = req.body;
        console.log('eliminarProductoCotizacion ==========>', data);

        let campos = [
            {op: 'numeroCotizacion', txt: 'numero cotizacion'},
            {op: 'codigoProducto', txt: 'codigo producto'},
            {op: 'empresa', txt: 'empresa producto'},
            {op: 'centro', txt: 'centro utilidad producto'},
            {op: 'bodega', txt: 'bodega producto'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let insercion = await this.pcHelper.eliminarProductoCotizacion(data);
        console.log('eoa *********************************+', insercion);
        res.send(this.Glb.r(insercion));


    }


}
