import {Request, Response, NextFunction} from 'express';
import PedidosFarmaciasHelper from './pedidosFarmacias.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';



export default class PedidosFarmaciasController {
    psfsHlp: PedidosFarmaciasHelper;
    Error: Error;
    Glb: Global;

    constructor () {
        this.psfsHlp = new PedidosFarmaciasHelper();
        this.Error = new Error();
        this.Glb = new Global();
    }

    /**
        * +Descripcion: Lista los pedidos pendientes x Farmacia
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarPedidosPendientesByProducto(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarPedidosPendientesByProducto Farmacias ==========>', data);
        let campos = [
            {op: 'empresaSeleccionada', txt: 'empresa'},
            {op: 'codigoProducto', txt: 'codigo producto'},
            {op: 'bodegaSeleccionada', txt: 'bodega'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.psfsHlp.listarPedidosPendientesByProducto(data);
        res.send(this.Glb.r(response));
    }


    /**
        * +Descripcion: Lista los pedidos pendientes x Farmacia
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarPedidos(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarPedidos ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'empresaIdSeleccionada', txt: 'empresa seleccionada'},
            {op: 'filtro', txt: 'filtro'},
            {op: 'paginaActual', txt: 'pagina'},
        ];
        data.urgenciaId = parseInt(data.urgenciaId);8
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.psfsHlp.psfsQry.listarPedidos(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }


    /**
        * +Descripcion: Lista los pedidos pendientes x Farmacia
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarPedidosTemporales(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarPedidosTemporales ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'empresaIdSeleccionada', txt: 'empresa seleccionada'},
            {op: 'paginaActual', txt: 'pagina'},
            {op: 'urgenciaId', txt: 'urgencia', strict: false},
        ];
        data.urgenciaId = parseInt(data.urgenciaId);8
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.psfsHlp.psfsQry.listarPedidosTemporales(data);
        console.log('response ********************************', response);

        res.send(this.Glb.r(response));
    }


    /**
        * +Descripcion: Consulta los tipos de urgencia
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarTiposUrgencia(req:Request, res:Response){
        let data:any = req.query;
        console.log('consultarTiposUrgencia ==========>', data);
        let response = await this.psfsHlp.consultarTiposUrgencia();
        res.send(this.Glb.r({error:false, payload: response}));
    }


    /**
        * +Descripcion: obtiene la lista de labtoratorios
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarLaboratorios(req:Request, res:Response){
        await this.psfsHlp.pscsCtl().pscsHlp.tcrsCtl().tsHlp.tsQry.listarLaboratorios();
    }


    /**
        * +Descripcion: Lista los pedidos pendientes x Farmacia
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarProductos(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarProductos Farmacias ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'centroUtilidadId', txt: 'centro de utilidad'},
            {op: 'bodegaId', txt: 'bodega'},
            {op: 'empresaDestino', txt: 'empresa destino'},
            {op: 'centroUtilidadDestino', txt: 'centro utilidad destino'},
            {op: 'bodegaDestino', txt: 'bodega destino'},
            {op: 'terminoBusqueda', txt: 'termino busqueda'},
            {op: 'tipoProductoId', txt: 'tipo producto', strict: false},
            {op: 'tipoBusqueda', txt: 'tipo busqueda'},
            {op: 'tipoPedido', txt: 'tipo pedido'},
            {op: 'pagina', txt: 'pagina'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.psfsHlp.listarProductosFarmacia(data.empresaId, data.centroUtilidadId, data.bodegaId, data.empresaDestino, data.centroUtilidadDestino, data.bodegaDestino, data.tipoPedido, data.terminoBusqueda, data.tipoProductoId, data.tipoBusqueda, data.pagina, {});
        if(response.error) throw response;
        res.send(this.Glb.r({error: false, payload:response}));
    }


    /**
        * +Descripcion: Permite buscar si algun usuario a guardado un producto en un temporal
        * @returns {response {error: bool, payload: any[]}}
    */
     async buscarUsuarioBloqueo(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarProductos Farmacias ==========>', data);
        let campos = [
            {op: 'farmaciaId', txt: 'farmacia'},
            {op: 'centroUtilidadDestino', txt: 'centro de utilidad farmacia'},
            {op: 'codigoProducto', txt: 'codigo producto'},
            {op: 'empresaOrigenProducto', txt: 'empresa origen'},
            {op: 'centroUtilidadOrigenProducto', txt: 'centro utilidad origen'},
            {op: 'bodegaOrigenProducto', txt: 'bodega origen'},
            {op: 'usuarioId', txt: 'usuario'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.psfsHlp.buscarUsuarioBloqueo(data.farmaciaId, data.centroUtilidadDestino, data.codigoProducto, data.empresaOrigenProducto, data.centroUtilidadOrigenProducto, data.bodegaOrigenProducto, data.usuarioId);
        console.log('response ****************', response);
        res.send(this.Glb.r({error: false, payload: response}));
    }


    /**
        * +Descripcion: Permite guardar el encabezado del pedido temporal
        * @returns {response {error: bool, payload: any[]}}
    */
     async guardarPedidoTemporal(req:Request, res:Response){
        let data:any = req.body;
        console.log('listarProductos Farmacias ==========>', data);
        let campos = [
            {op: 'tipo', txt: 'tipo', strict: false},
            {op: 'observacion', txt: 'observacion'},
            {op: 'urgenciaId', txt: 'urgencia', strict: false},
            {op: 'farmaciaDestino', txt: 'farmacia'},
            {op: 'centroUtilidadDestino', txt: 'centro de utilidad farmacia'},
            {op: 'bodegaDestino', txt: 'bodega farmacia'},
            {op: 'empresaOrigen', txt: 'empresa origen'},
            {op: 'centroUtilidadOrigen', txt: 'centro utilidad origen'},
            {op: 'bodegaOrigen', txt: 'bodega origen'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        await this.psfsHlp.guardarPedidoTemporal(data.farmaciaDestino, data.centroUtilidadDestino, data.bodegaDestino, data.empresaOrigen, data.centroUtilidadOrigen, data.bodegaOrigen, data.observacion, data.urgenciaId, data.tipo, data.usuarioId);
        res.send(this.Glb.r({error: false, payload: true}));
    }

    /**
        * +Descripcion: Ingresa un producto en el pedido temporal
        * @returns {response {error: bool, payload: any[]}}
    */
     async ingresarDetallePedidoTemporal(req:Request, res:Response){
        let data:any = req.body;
        console.log('listarProductos Farmacias ==========>', data);
        let campos = [
            {op: 'numeroPedido', txt: 'numero pedido'},
            {op: 'cantidadSolicitada', txt: 'cantidad solicitada'},
            {op: 'farmaciaDestino', txt: 'farmacia'},
            {op: 'centroUtilidadDestino', txt: 'centro de utilidad farmacia'},
            {op: 'bodegaDestino', txt: 'bodega farmacia'},
            {op: 'usuarioId', txt: 'usuario'},
            {op: 'producto', txt: 'producto', obj: true},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        await this.psfsHlp.ingresarDetallePedidoTemporal(data.numeroPedido, data.farmaciaDestino, data.centroUtilidadDestino, data.bodegaDestino, data.cantidadSolicitada, data.usuarioId, data.producto);
        res.send(this.Glb.r({error: false, payload: true}));
    }



    /**
        * +Descripcion: Permite consultar el encabezado del pedido temporal
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarPedidoFarmaciaTemporal(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarProductos Farmacias ==========>', data);
        let campos = [
            {op: 'farmaciaDestino', txt: 'farmacia'},
            {op: 'centroUtilidadDestino', txt: 'centro de utilidad farmacia'},
            {op: 'bodegaDestino', txt: 'bodega farmacia'},
            {op: 'usuarioId', txt: 'usuario'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.psfsHlp.psfsQry.consultarPedidoFarmaciaTemporal(data.farmaciaDestino, data.centroUtilidadDestino, data.bodegaDestino, data.usuarioId);
        res.send(this.Glb.r({error: false, payload: response}));
    }


    /**
        * +Descripcion: Permite consultar el detalle del pedido temporal
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarDetallePedidoTemporal(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarProductos Farmacias ==========>', data);
        let campos = [
            {op: 'farmaciaDestino', txt: 'farmacia'},
            {op: 'centroUtilidadDestino', txt: 'centro de utilidad farmacia'},
            {op: 'bodegaDestino', txt: 'bodega farmacia'},
            {op: 'usuarioId', txt: 'usuario'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.psfsHlp.psfsQry.listarDetallePedidoTemporal(data.farmaciaDestino, data.centroUtilidadDestino, data.bodegaDestino, data.usuarioId);
        res.send(this.Glb.r({error: false, payload: response}));
    }


    /**
        * +Descripcion: Elimina un producto del pedido temporal
        * @returns {response {error: bool, payload: any[]}}
    */
     async eliminarRegistroDetalleTemporal(req:Request, res:Response){
        let data:any = req.body;
        console.log('listarProductos Farmacias ==========>', data);
        let campos = [
            {op: 'farmaciaDestino', txt: 'farmacia'},
            {op: 'centroUtilidadDestino', txt: 'centro de utilidad farmacia'},
            {op: 'bodegaDestino', txt: 'bodega farmacia'},
            {op: 'empresaOrigenProducto', txt: 'empresa origen'},
            {op: 'centroUtilidadOrigenProducto', txt: 'centro utilidad origen'},
            {op: 'bodegaOrigenProducto', txt: 'bodega origen'},
            {op: 'codigoProducto', txt: 'codigo producto'},
            {op: 'usuarioId', txt: 'usuario'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.psfsHlp.psfsQry.eliminarRegistroDetalleTemporal(data.codigoProducto, data.farmaciaDestino, data.centroUtilidadDestino, data.bodegaDestino, data.empresaOrigenProducto, data.centroUtilidadOrigenProducto, data.bodegaOrigenProducto, data.usuarioId);
        res.send(this.Glb.r({error: false, payload: response}));
    }


    /**
        * +Descripcion: Actualiza la cabecera
        * @returns {response {error: bool, payload: any[]}}
    */
     async actualizarCabeceraTemporal(req:Request, res:Response){
        let data:any = req.body;
        console.log('listarProductos Farmacias ==========>', data);
        let campos = [
            {op: 'farmaciaDestino', txt: 'farmacia'},
            {op: 'centroUtilidadDestino', txt: 'centro de utilidad farmacia'},
            {op: 'bodegaDestino', txt: 'bodega farmacia'},
            {op: 'empresaId', txt: 'empresa origen'},
            {op: 'centroUtilidadId', txt: 'centro utilidad origen'},
            {op: 'bodegaId', txt: 'bodega origen'},
            {op: 'observacion', txt: 'observacion'},
            {op: 'usuarioId', txt: 'usuario'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.psfsHlp.psfsQry.actualizarCabeceraTemporal(data.observacion, data.farmaciaDestino, data.centroUtilidadDestino, data.bodegaDestino, data.empresaId, data.centroUtilidadId, data.bodegaId, data.usuarioId);
        res.send(this.Glb.r({error: false, payload: response}));
    }

    /**
        * +Descripcion: Actualiza la cabecera
        * @returns {response {error: bool, payload: any[]}}
    */
     async generarPedidoFarmacia(req:Request, res:Response){
        let data:any = req.body;
        console.log('generarPedidoFarmacia ==========>', data);
        let campos = [
            {op: 'farmaciaDestino', txt: 'farmacia'},
            {op: 'centroUtilidadDestino', txt: 'centro de utilidad farmacia'},
            {op: 'bodegaDestino', txt: 'bodega farmacia'},
            {op: 'tipoProductoId', txt: 'tipo producto'},
            {op: 'urgenciaId', txt: 'urgencia', strict: false},
            {op: 'multiple', txt: 'multiple', strict: false},
            {op: 'observacion', txt: 'observacion'},
            {op: 'usuarioId', txt: 'usuario'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.psfsHlp.generarPedidoFarmacia(data.farmaciaDestino, data.centroUtilidadDestino, data.bodegaDestino, data.empresaId, data.centroUtilidadId, data.bodegaId, data.multiple, data.tipoProductoId, data.urgenciaId, data.observacion, data.usuarioId);
        res.send(this.Glb.r({error: false, payload: response}));
    }

    /**
        * +Descripcion: Actualiza la cabecera
        * @returns {response {error: bool, payload: any[]}}
    */
     async eliminarPedidoTemporal(req:Request, res:Response){
        let data:any = req.body;
        console.log('listarProductos Farmacias ==========>', data);
        let campos = [
            {op: 'farmaciaDestino', txt: 'farmacia'},
            {op: 'centroUtilidadDestino', txt: 'centro de utilidad farmacia'},
            {op: 'bodegaDestino', txt: 'bodega farmacia'},
            {op: 'usuarioId', txt: 'usuario'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let error = await this.psfsHlp.eliminarPedidoTemporal(data.farmaciaDestino, data.centroUtilidadDestino, data.bodegaDestino, data.usuarioId);
        res.send(this.Glb.r({error}));
    }

    /**
        * +Descripcion: Genera el PDF del pedido Farmcia
        * @returns {response {error: bool, payload: any[]}}
    */
     async generarPdfPedido(req:Request, res:Response){
        let data:any = req.query;
        console.log('generarPdfPedido Farmacias ==========>', data);
        let campos = [
            {op: 'numeroPedido', txt: 'numero pedido'},
            {op: 'nombreEmbresa', txt: 'empresa origen'},
            {op: 'nombreCentroU', txt: 'centro utilidad origen'},
            {op: 'nombreBodega', txt: 'bodega origen'},
            {op: 'usuarioId', txt: 'usuario'},
            {op: 'nombreUsuario', txt: 'nombre usuario'},

        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let serverUrl = this.Glb.getReqReferer(req);
        let response = await this.psfsHlp.generarPDF(data.numeroPedido, data.nombreEmbresa, data.nombreCentroU, data.nombreBodega, data.nombreUsuario, serverUrl);
        res.send(this.Glb.r(response));
    }

    /**
        * +Descripcion: Consulta la cabecera y el detalle de un pedido
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarPedido(req:Request, res:Response){
        let data:any = req.query;
        console.log('consultarPedido Farmacias ==========>', data);
        let campos = [ {op: 'numeroPedido', txt: 'numero pedido'}, {op: 'empresaId', txt: 'empresa'},];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let payload = await this.psfsHlp.consultarPedido(data.numeroPedido, data.empresaId);
        res.send(this.Glb.r({payload}));
    }


    /**
        * +Descripcion: Consulta la cabecera y el detalle de un pedido
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarDetallePedido(req:Request, res:Response){
        let data:any = req.query;
        //console.log('consultarDetallePedido Farmacias ==========>', data);
        let campos = [ {op: 'numeroPedido', txt: 'numero pedido'}];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let payload = await this.psfsHlp.psfsQry.consultarDetallePedidoFarmacia(data.numeroPedido);
        res.send(this.Glb.r({payload}));
    }



    /**
        * +Descripcion: Consulta la cabecera y el detalle de un pedido
        * @returns {response {error: bool, payload: any[]}}
    */
     async eliminarProductoDetallePedido(req:Request, res:Response){
        let data:any = req.body;
        console.log('eliminarProductoDetallePedido Farmacias ==========>', data);
        let campos = [ {op: 'numeroPedido', txt: 'numero pedido'}, {op: 'codigoProducto', txt: 'codigo prodcuto'}, {op: 'empresaId', txt: 'empresa'} , {op: 'usuarioId', txt: 'usuario'}];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let payload = await this.psfsHlp.eliminarProductoDetallePedido(data.numeroPedido, data.codigoProducto, data.empresaId,data.usuarioId);
        res.send(this.Glb.r({payload}));
    }


    /**
        * +Descripcion: Consulta la cabecera y el detalle de un pedido
        * @returns {response {error: bool, payload: any[]}}
    */
     async actualizarCantidadesDetallePedido(req:Request, res:Response){
        let data:any = req.body;
        console.log('eliminarProductoDetallePedido Farmacias ==========>', data);
        let campos = [ {op: 'numeroPedido', txt: 'numero pedido'}, {op: 'codigoProducto', txt: 'codigo prodcuto'}, {op: 'cantidadSolicitada', txt: 'cantidad solicitada'}, {op: 'cantidadSolic', txt: 'cantidad modificada'}, {op: 'cantidadPendiente', txt: 'cantidad pendiente'}, {op: 'empresaId', txt: 'empresa'} , {op: 'usuarioId', txt: 'usuario'}];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let payload = await this.psfsHlp.actualizarCantidadesDetallePedido(data.numeroPedido, data.codigoProducto, data.cantidadSolicitada, data.cantidadSolic, data.cantidadPendiente, data.empresaId,data.usuarioId);
        res.send(this.Glb.r({payload}));
    }

    async cargarPoductosPlano(req:Request, res:Response){
        let data:any = req.body;
        console.log('eliminarProductoDetallePedido Farmacias ==========>', data);
        let campos = [
            {op: 'empresaDestino', txt: 'farmacia'},
            {op: 'centroUtilidadDestino', txt: 'centro de utilidad farmacia'},
            {op: 'bodegaDestino', txt: 'bodega farmacia'},
            {op: 'empresaId', txt: 'empresa origen'},
            {op: 'centroUtilidadId', txt: 'centro utilidad origen'},
            {op: 'bodegaId', txt: 'bodega origen'},
            {op: 'empresaId', txt: 'empresa'},
            {op: 'usuarioId', txt: 'usuario'},
            {op: 'tipo', txt: 'tipo pedido', strict: false},
            {op: 'esTemporal', txt: 'es tempotal', strict: false},
            {op: 'productos', txt: 'productos', obj: true},
            {op: 'observacion', txt: 'observacion'},
            {op: 'urgenciaId', txt: 'urgencia', strict: false},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let payload = await this.psfsHlp.cargarPoductosPlano(data.empresaId, data.centroUtilidadId, data.bodegaId, data.empresaDestino, data.centroUtilidadDestino, data.bodegaDestino, data.productos,data.tipo, data.tipoProductoId, data.esTemporal, data.observacion, data.urgenciaId, data.usuarioId);
        res.send(this.Glb.r({payload}));
    }


    async actualizarPedido(req:Request, res:Response){
        let data:any = req.body;
        console.log('actualizarPedido Farmacias ==========>', data);
        let validacion = this.Glb.validarCampos(data, [
            {op: 'numeroPedido', txt: 'numero pedido'},
            {op: 'observacion', txt: 'observacion'},
        ]);
        if(validacion) throw {msg: validacion};
        let payload = await this.psfsHlp.actualizarPedido(data);
        res.send(this.Glb.r({payload}));
    }


    /**
        * +Descripcion: Actualizar estado del pedidos
        * @returns {response {error: bool, payload: any[]}}
    */
     async actualizarEstadoPedidoFarmacia(req:Request, res:Response){
        let data:any = req.body;
        let campos = [{op: 'empresaId', txt: 'empresa'}, {op: 'estado', txt: 'estado'}, {op: 'numeroPedido', txt: 'numero pedido'}, {op: 'usuarioId', txt: 'usuario'}];
        data.numeroPedido = req.params.id;
        console.log('actualizarEstadoPedidoValidacion ==========>', data);
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.psfsHlp.actualizarEstadoPedido(data.empresaId, data.numeroPedido, data.estado, data.usuarioId, data.validacion);
        res.send(this.Glb.r(response));
    }

    /**
        * +Descripcion: Consulta los logs de un pedido
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarLogs(req:Request, res:Response){
        await this.psfsHlp.pscsCtl().pscsHlp.psCtl().consultarLogs(req, res);
    }


    /**
        * +Descripcion: Hace un llamado para generar el pdf de la planilla de despacho
        * @returns {response {error: bool, payload: any[]}}
    */
     async reportePlanillaDespachoPedido(req:Request, res:Response){
        await this.psfsHlp.pscsCtl().pscsHlp.psdsCtl().reportePlanillaDespachoPedido(req, res);
    }

    /**
        * +Descripcion: Hace un llamado para generar el pdf del despacho E008
        * @returns {response {error: bool, payload: any[]}}
    */
     async imprimirDocumentoDespacho(req:Request, res:Response){
        await this.psfsHlp.pscsCtl().pscsHlp.e008Ctl().imprimirDocumentoDespacho(req, res);
    }


    /**
        * +Descripcion: Lista los indicadores de los pedidos segun los filtros
        * @returns {response {error: bool, payload: any[]}}
    */
     async listaPedidosClientesOperarioBodega(req:Request, res:Response){
        let data:any = req.query;
        console.log('listaPedidosClientesOperarioBodega ==========>', data);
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
        let response = await this.psfsHlp.listaPedidosOperarioBodega(data.empresaId, data.centroUtilidadId, data.bodegaId, data.usuarioId, data.terminoBusqueda, data.tipo, data.pagina, data.limite);
        res.send(this.Glb.r({error: false, payload:response}));
    }





















}
