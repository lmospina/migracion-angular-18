import {Request, Response} from 'express';
import PedidosClienteHelper from './pedidosCliente.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';


export default class PedidosClienteController {
    pscsHlp: PedidosClienteHelper;
    Error: Error;
    Glb: Global;

    constructor () {
        this.pscsHlp = new PedidosClienteHelper();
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
            {op: 'pagina', txt: 'pagina'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let payload = await this.pscsHlp.pscsQry.listarCotizaciones(data.empresaId, data.bodegaId, data.fechaInicial, data.fechaFinal, data.terminoBusqueda, data.tipoBusqueda, data.pagina, data.estado);
        res.send(this.Glb.r({payload}));
    }


    /**
        * +Descripcion: Lista los pedidos por empresa y se le pueden eviar una serie de filtros
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarPedidosClientes(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarPedidosClientes ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'fechaInicial', txt: 'fecha inicial'},
            {op: 'fechaFinal', txt: 'fecha final'},
            {op: 'tipoBusqueda', txt: 'tipo busqueda'},
            {op: 'bodegaId', txt: 'bodega'},
            {op: 'pagina', txt: 'pagina'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let payload = await this.pscsHlp.pscsQry.listarPedidosClientes(data.empresaId, data.bodegaId, data.fechaInicial, data.fechaFinal, data.terminoBusqueda, data.tipoBusqueda, data.estado, data.estado_pedido, data.pagina, data.urgenciaId);
        res.send(this.Glb.r({payload}));
    }




    /**
        * +Descripcion: permite listar los clientes de acuerdo a un termino de busqueda
        * @returns {response {error: bool, {payload}: any[]}}
    */
    async listarClientes(req:Request, res:Response){
        await this.pscsHlp.tcrsCtl().listaClientes(req, res);
    }

    /**
        * +Descripcion: obtiene la lista de vendedores
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarVendedores(req:Request, res:Response){
        await this.pscsHlp.tcrsCtl().listaVendedores(req, res);
    }

    /**
        * +Descripcion: obtiene la lista de labtoratorios
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarLaboratorios(req:Request, res:Response){
        await this.pscsHlp.tcrsCtl().listarLaboratorios(req, res);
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


        let bodegasPedidos = await this.pscsHlp.pscsQry.listarBodegasPedidos({sw_modulo: '0'});

        let response = await this.pscsHlp.listarProductosClientes(data.empresaId, data.centroUtilidadId, data.bodegaId, data.contratoClienteId, data.tipoProducto, data.tipoPedido, data.tipoBusqueda ,data.tipoFiltro, data.terminoBusqueda, filtroAvanzado, data.pagina, bodegasPedidos,data.numeroCotizacion);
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
        let response = await this.pscsHlp.validarViabilidadProducto(data);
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
            {op: 'tipo', txt: 'tipo', strict:false},
            {op: 'tipoProductoId', txt: 'tipoProductoId'},
            {op: 'usuarioId', txt: 'usuarioId'},
            {op: 'cliente', txt: 'cliente', obj: true},
            {op: 'vendedorSelecionado', txt: 'vendedor', obj: true},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let insercion = await this.pscsHlp.insertarCaberceraCotizacion(data);
        console.log('eoa *********************************+', insercion);
        res.send(this.Glb.r(insercion));


    }




    /**
        * +Descripcion: Si cumple con las validaciones insertar un producto en una cotización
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
        let response = await this.pscsHlp.insertarDetalleCotizacion(data);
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

        let payload = await this.pscsHlp.pscsQry.consultarDetalleCotizacion(data.numeroCotizacion, data.bodegaId, data.terminoBusquda, data.bodegaOrigenId);
        res.send(this.Glb.r({payload}));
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

        let response:any = await this.pscsHlp.validarDisponibilidad(data);
        response = response[0];
        if(response)
            throw { msg: response };
        res.send(this.Glb.r({error: false, payload: true}));
    }

    /**
        * +Descripcion: Metodo encargado de validar la disponibilidad de un producto
        * @returns {response {error: bool, payload: any[]}}
    */
     async validarDisponibilidadCotizacion(req:Request, res:Response){
        let data:any = req.query;
        console.log('validarDisponibilidadCotizacion ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'numeroCotizacion', txt: 'numero cotizacion'},
            {op: 'contratoClienteId', txt: 'contrato'},
            {op: 'tipoProducto', txt: 'tipo producto'},
            {op: 'tipoPedido', txt: 'tipo pedido'},
            {op: 'swUnidadMedida', txt: 'swtich unidad de medida'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};


        data.cantidadSolicitada = parseFloat(data.cantidadSolicitada);
        data.cantidad =  parseFloat(data.cantidad);
        let response:any = await this.pscsHlp.validarDisponibilidadCotizacion(data);
        console.log('response ********************', response);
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
            {op: 'iva', txt: 'iva', strict:false},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};


        data.cantidadSolicitada = parseFloat(data.cantidadSolicitada);
        data.cantidad =  parseFloat(data.cantidad);
        data.precioProducto = parseFloat(data.precioProducto);

        let response = await this.pscsHlp.modificacionDetalleCotizacion(data);
        res.send(this.Glb.r({error: false, payload: true}));
    }


    /**
        * +Descripcion: Permite eliminar un producto de una cotización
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

        let insercion = await this.pscsHlp.eliminarProductoCotizacion(data);
        console.log('eoa *********************************', insercion);
        res.send(this.Glb.r(insercion));


    }


    /**
        * +Descripcion: Permite cambiar de estado una cotización
        * @returns {response {error: bool, payload: any[]}}
    */
     async modificarEstadoCotizacion(req:Request, res:Response){
        let data:any = req.body;
        console.log('modificarEstadoCotizacion ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'bodegaId', txt: 'bodega'},
            {op: 'numeroCotizacion', txt: 'numero cotizacion'},
            {op: 'estado', txt: 'estado'},
            {op: 'estadoActual', txt: 'estado actual'},
            {op: 'terceroId', txt: 'tercero'},
            {op: 'tipoIdTercero', txt: 'tipo tercero'},
            {op: 'tipoProducto', txt: 'tipo pedido'},
            {op: 'tipoPedido', txt: 'tipo pedido'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.pscsHlp.modificarEstadoCotizacion(data);
        res.send(this.Glb.r(response));
    }


    /**
        * +Descripcion: Valida la disponibilidad de todo el detalle una cotización
        * @returns {response {error: bool, payload: any[]}}
    */
     async validarDetalleCotizacion(req:Request, res:Response){
        let data:any = req.query;
        let response: any;
        console.log('validarDetalleCotizacion ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'bodegaId', txt: 'bodega'},
            {op: 'numeroCotizacion', txt: 'numero cotizacion'},
            {op: 'terceroId', txt: 'tercero'},
            {op: 'tipoIdTercero', txt: 'tipo tercero'},
            {op: 'tipoProducto', txt: 'tipo pedido'},
            {op: 'tipoPedido', txt: 'tipo pedido'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let obj = await this.pscsHlp.validarDetalleCotizacion(data);
        let noDisponiblles: any[] = obj.noDisponiblles;
        if(noDisponiblles.length > 0)
            throw {msg: 'No hay disponibilidad los siguiente(s) producto(s): ' + noDisponiblles.map(itm => `${itm.codigo_producto}`).join(', ')};
        else
            response = {error: false, payload: true}
        res.send(this.Glb.r(response));
    }

    /**
        * +Descripcion: Hace las validaciones necesarias para enviar una cotizaci+on a autorización
        * @returns {response {error: bool, payload: any[]}}
    */
     async solicitarAutorizacion(req:Request, res:Response){
        let data:any = req.body;
        console.log('modificarEstadoCotizacion ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'bodegaId', txt: 'bodega'},
            {op: 'numeroCotizacion', txt: 'numero cotizacion'},
            {op: 'estado', txt: 'estado'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.pscsHlp.solicitarAutorizacion(data);
        res.send(this.Glb.r(response));
    }


    /**
        * +Descripcion: Devuelve el estado de una cotizacion
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarEstadoCotizacion(req:Request, res:Response){
        let data:any = req.query;
        console.log('consultarEstadoCotizacion ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'numeroCotizacion', txt: 'numero cotizacion'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let payload = await this.pscsHlp.pscsQry.consultarEstadoCotizacion(data.numeroCotizacion);
        res.send(this.Glb.r({payload}));
    }

    /**
        * +Descripcion: Devuelve el estado de una cotizacion
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarCabeceraCotizacion(req:Request, res:Response){
        let data:any = req.query;
        console.log('consultarEstadoCotizacion ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'numeroCotizacion', txt: 'numero cotizacion'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let payload = await this.pscsHlp.pscsQry.consultarCabeceraCotizacion(data.numeroCotizacion, data.empresaId);
        res.send(this.Glb.r(payload));
    }

    /**
        * +Descripcion: Devuelve la cabecera y el detalle de una cotizacion
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarCotizacion(req:Request, res:Response){
        let data:any = req.query;
        console.log('consultarCotizacion ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'numeroCotizacion', txt: 'numero cotizacion'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.pscsHlp.consultarCotizacion(data);
        res.send(this.Glb.r(response));
    }


    async consultarPedido(req:Request, res:Response){
        let data:any = req.query;
        console.log('consultarPedido ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'numeroPedido', txt: 'numero pedido'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let payload = await this.pscsHlp.consultarPedido(data.numeroPedido, data.empresaId);
        res.send(this.Glb.r({payload}));
    }

    async consultarDetallePedido(req:Request, res:Response){
        let data:any = req.query;
        console.log('consultarDetallePedido ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'numeroPedido', txt: 'numero pedido'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let payload = await this.pscsHlp.pscsQry.consultarDetallePedidoClientes(data.numeroPedido);
        res.send(this.Glb.r({payload}));
    }


    async observacionCarteraPedido(req:Request, res:Response){
        let data:any = req.body;
        console.log('observacionCarteraPedido ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'numeroPedido', txt: 'numero pedido'},
            {op: 'aprobado', txt: 'aprobado cartera'},
            {op: 'observacionCartera', txt: 'observacion cartera'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.pscsHlp.observacionCarteraPedido(data);
        res.send(this.Glb.r(response));
    }


    /**
        * +Descripcion: Servicio encargado de consultar los pedidos clientes que se hacen desde otra bodega
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarPedidoMultipleCliente(req:Request, res:Response){
        let data:any = req.query;
        console.log('consultarPedidoMultipleCliente ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'numeroCotizacion', txt: 'numero cotizacion'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let payload = await this.pscsHlp.consultarPedidoMultipleCliente(data);
        res.send(this.Glb.r(payload));
    }


    /**
        * +Descripcion: Generar las observaciones ingresadas por el area de cartera
        * @returns {response {error: bool, payload: any[]}}
    */
     async observacionCarteraCotizacion(req:Request, res:Response){
        let data:any = req.body;
        console.log('observacionCarteraCotizacion ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'numeroCotizacion', txt: 'numero cotizacion'},
            {op: 'aprobadoCartera', txt: 'aprobado cartera'},
            {op: 'terceroId', txt: 'identificacion tercero'},
            {op: 'tipoIdTercero', txt: 'tipo identificacion tercero'},
            {op: 'observacionCartera', txt: 'observacion cartera'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.pscsHlp.observacionCarteraCotizacion(data);
        res.send(this.Glb.r(response));
    }

    /**
        * +Descripcion: Confirma que una cotizacion no tenga ya pedidos creados
        * @returns {response {error: bool, payload: any[]}}
    */
     async confirmacionExistenciaPedido(req:Request, res:Response){
        let data:any = req.query;
        console.log('confirmacionExistenciaPedido ==========>', data);
        let campos = [ {op: 'numeroCotizacion', txt: 'numero cotizacion'}, ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.pscsHlp.confirmacionExistenciaPedido(data.numeroCotizacion);
        res.send(this.Glb.r(response));
    }


    /**
        * +Descripcion: Permite generar un pedido individual
        * @returns {response {error: bool, payload: any{}}}
    */
     async generarPedido(req:Request, res:Response){
        let data:any = req.body;
        console.log('generarPedido ==========>', data);

        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'numeroCotizacion', txt: 'numero cotizacion'},
            {op: 'usuarioId', txt: 'usuario'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let insercion = await this.pscsHlp.generarPedido(data);
        res.send(this.Glb.r(insercion));


    }

    /**
        * +Descripcion: Permite generar un pedido individual
        * @returns {response {error: bool, payload: any{}}}
    */
     async actualizarCabeceraCotizacion(req:Request, res:Response){
        let data:any = req.body;
        console.log('actualizarCabeceraCotizacion ==========>', data);

        let campos = [
            {op: 'numeroCotizacion', txt: 'numero cotizacion'},
            {op: 'observacion', txt: 'observación'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let insercion = await this.pscsHlp.actualizarCabeceraCotizacion(data);
        console.log('eoa *********************************+', insercion);
        res.send(this.Glb.r(insercion));


    }


    /**
        * +Descripcion: Permite generar un pedido individual
        * @returns {response {error: bool, payload: any{}}}
    */
     async generarPedidoMultiple(req:Request, res:Response){
        let data:any = req.body;
        console.log('generarPedidoMultiple ==========>', data);

        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'numeroCotizacion', txt: 'numero cotizacion'},
            {op: 'usuarioId', txt: 'usuario'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let insercion = await this.pscsHlp.generarPedidoMultiple(data);
        console.log('generarPedidoMultiple *********************************+', insercion);
        res.send(this.Glb.r(insercion));


    }







    /**
        * +Descripcion: Lista los pedidos pendientes x cliente
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarPedidosPendientesByProducto(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarPedidosPendientesByProducto ==========>', data);
        let campos = [
            {op: 'empresaSeleccionada', txt: 'empresa'},
            {op: 'codigoProducto', txt: 'codigo producto'},
            {op: 'bodegaSeleccionada', txt: 'bodega'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.pscsHlp.listarPedidosPendientesByProducto(data);
        res.send(this.Glb.r(response));
    }


    /**
        * +Descripcion: Lista los pedidos pendientes x cliente
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarFacturasPedido(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarPedidosPendientesByProducto ==========>', data);
        let campos = [{op: 'numeroPedido', txt: 'numeroPedido'},];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.pscsHlp.listarFacturasPedido(data.numeroPedido);
        res.send(this.Glb.r({error:false,  payload: response}));
    }


    /**
        * +Descripcion: Permite generar el pdf de una cotizacion
        * @returns {response {error: bool, payload: any[]}}
    */
    async generarPdfCotizacion(req: Request, res: Response) {
        let data:any = req.body;
        console.log('req ************************', req);
        let campos = [{op: 'numeroCotizacion', txt: 'numero cotizacion'}, {op: 'nombreUsuario', txt: 'usuario'}];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        data.serverUrl = (this.Glb.getReqReferer(req) == 'http://10.21.0.5:4200/'? this.Glb.getReqReferer(req): 'http://10.21.0.5:4200/');
        console.log('data.serverUrl', data.serverUrl);
        let response = await this.pscsHlp.generarPdfCotizacion(data);
        res.send(this.Glb.r(response));
    }


    /**
        * +Descripcion: Permite generar el pdf de un pedido
        * @returns {response {error: bool, payload: any[]}}
    */
     async generarPdfPedido(req: Request, res: Response) {
        let data:any = req.body;
        console.log('generarPdfPedido ************************', req);
        let campos = [{op: 'numeroPedido', txt: 'numero pedidos'}, {op: 'nombreUsuario', txt: 'usuario'}];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        data.serverUrl = this.Glb.getReqReferer(req);
        let response = await this.pscsHlp.generarPdfPedido(data);
        res.send(this.Glb.r(response));
    }


    /**
        * +Descripcion: Lista los pedidos pendientes x cliente
        * @returns {response {error: bool, payload: any[]}}
    */
     async modificarDetallePedido(req:Request, res:Response){
        let data:any = req.body;
        console.log('modificarDetallePedido ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'producto', txt: 'producto'},
            {op: 'numeroPedido', txt: 'numero pedido'},
            {op: 'cliente', txt: 'cliente', obj: true},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.pscsHlp.modificarDetallePedido(data);
        res.send(this.Glb.r(response));
    }


    /**
        * +Descripcion: Lista los pedidos pendientes x cliente
        * @returns {response {error: bool, payload: any[]}}
    */
     async eliminarProductoPedido(req:Request, res:Response){
        let data:any = req.body;
        console.log('eliminarProductoPedido ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'codigoProducto', txt: 'codigo producto'},
            {op: 'id', txt: 'numero pedido'},

        ];
        data.id = req.params.id;
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.pscsHlp.eliminarProductoPedido(data);
        res.send(this.Glb.r(response));
    }



    /**
        * +Descripcion: Actualizar estado del pedidos
        * @returns {response {error: bool, payload: any[]}}
    */
     async actualizarEstadoPedidoValidacion(req:Request, res:Response){
        let data:any = req.body;
        let campos = [{op: 'empresaId', txt: 'empresa'}, {op: 'estado', txt: 'estado'}, {op: 'estado', txt: 'estado'}, {op: 'numeroPedido', txt: 'numero pedido'},];
        data.numeroPedido = req.params.id;
        console.log('actualizarEstadoPedidoValidacion ==========>', data);
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.pscsHlp.actualizarEstadoPedidoValidacion(data);
        res.send(this.Glb.r(response));
    }

    /**
        * +Descripcion: Consulta los logs de un pedido
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarLogs(req:Request, res:Response){
        await this.pscsHlp.psCtl().consultarLogs(req, res);
    }


    /**
        * +Descripcion: Consulta la planilla despacho de un pedido
        * @returns {response {error: bool, payload: any[]}}
    */
     async reportePlanillaDespachoPedido(req:Request, res:Response){
        await this.pscsHlp.psdsCtl().reportePlanillaDespachoPedido(req, res);
    }

    /**
        * +Descripcion: Genera el docuemento despacho de un pedido
        * @returns {response {error: bool, payload: any[]}}
    */
     async imprimirDocumentoDespacho(req:Request, res:Response){
        await this.pscsHlp.e008Ctl().imprimirDocumentoDespacho(req, res);
    }

    /**
        * +Descripcion: Recibe la información de los productos que se cargaron desde un archivo plano
        * @returns {response {error: bool, payload: any[]}}
    */
     async cargarPoductosPlano(req:Request, res:Response){
        let data:any = req.body;
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'centroUtilidadId', txt: 'centro utilidad'},
            {op: 'bodegaId', txt: 'bodega'},
            {op: 'tipo', txt: 'tipo', strict:false},
            {op: 'usuarioId', txt: 'usuarioId'},
            {op: 'cliente', txt: 'cliente', obj: true},
            {op: 'vendedorSelecionado', txt: 'vendedor', obj: true},
            {op: 'productos', txt: 'productos', obj: true},
        ];
        data.numeroPedido = req.params.id;
        console.log('actualizarEstadoPedidoValidacion ==========>', data);
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.pscsHlp.cargarPoductosPlano(data);
        res.send(this.Glb.r(response));
    }

    /**
        * +Descripcion: Recibe la información de los productos que se cargaron desde un archivo plano
        * @returns {response {error: bool, payload: any[]}}
    */
     async eliminarCotizacion(req:Request, res:Response){
        let data:any = req.body;
        let validacion = this.Glb.validarCampos(data, [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'numeroCotizacion', txt: 'numero cotizacion'},
        ]);
        if(validacion) throw {msg: validacion};
        let payload = await this.pscsHlp.eliminarCotizacion(data);
        res.send(this.Glb.r({payload}));
    }





     /**
        * +Descripcion: Lista los indicadores de los pedidos segun los filtros
        * @returns {response {error: bool, payload: any[]}}
    */
      async listaPedidosClientesOperarioBodega(req:Request, res:Response){
        let data:any = req.query;
        console.log('listaPedidosClientesOperarioBodega  ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'centroUtilidadId', txt: 'centro utilidad'},
            {op: 'bodegaId', txt: 'bodega'},
            {op: 'tipo', txt: 'tipo'},
            {op: 'usuarioId', txt: 'usuario'},
            {op: 'pagina', txt: 'pagina'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.pscsHlp.listaPedidosOperarioBodega(data.empresaId, data.centroUtilidadId, data.bodegaId, data.usuarioId, data.terminoBusqueda, data.tipo, data.pagina, data.limite);
        res.send(this.Glb.r({error: false, payload:response}));
    }


    /**
        * +Descripcion: Lista los indicadores de los pedidos segun los filtros
        * @returns {response {error: bool, payload: any[]}}
    */
     async obtenerDetallePedidoOperarioBodega(req:Request, res:Response){
        let data:any = req.query;
        console.log('obtenerDetallePedidoOperarioBodega ==========>', data);
        let campos = [ {op: 'empresaId', txt: 'empresa'}, {op: 'numeroPedido', txt: 'numero pedido'} ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let payload = await this.pscsHlp.obtenerDetallePedidoOperarioBodega(data.empresaId, data.numeroPedido);
        res.send(this.Glb.r({payload}));
    }



    /**
        * +Descripcion: Lista los indicadores de los pedidos segun los filtros
        * @returns {response {error: bool, payload: any[]}}
    */
    async obtenerDisponibilidadLotes(req:Request, res:Response){
        await this.pscsHlp.psCtl().obtenerDisponibilidadLotesProducto(req, res);
        
    }



}
