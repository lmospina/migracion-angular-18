import {Request, Response} from 'express';
import AuditoriaPedidosHelper from './auditoriaPedidos.helpers';

export default class AuditoriaPedidosController {
    aapdHlp: AuditoriaPedidosHelper;

    constructor () {
        this.aapdHlp = new AuditoriaPedidosHelper();
    }

    /**
        * +Descripcion: Obtiene toda información del tempotal clientes incluido el detalle
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarDocumentosTemporalesClientes(req:Request, res:Response){
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().consultarDocumentosTemporalesClientes(req, res);
    }

    /**
        * +Descripcion: Obtiene toda información del tempotal clientes incluido el detalle
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarDocumentosTemporalesFarmacias(req:Request, res:Response){
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().consultarDocumentosTemporalesFarmacias(req, res);
    }

    /**
        * +Descripcion:  Obtiene los documentos de un tipo general especifico a los que un usuario tiene permiso
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarDocumentosUsuario(req:Request, res:Response){
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().e008Hlp.dsbsCtl()._consultarDocumentosUsuario(req, res);
    }

    /**
        * +Descripcion: Obtiene toda información del tempotal clientes incluido el detalle)
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarDocumentoTemporalClientes(req:Request, res:Response){
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().consultarDocumentoTemporalClientes(req, res);
    }

    /**
        * +Descripcion: Obtiene toda información del tempotal clientes incluido el detalle)
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarDocumentoTemporalFarmacias(req:Request, res:Response){
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().consultarDocumentoTemporalFarmacias(req, res);
    }

    /**
        * +Descripcion:  Obtiene los documentos de un tipo general especifico a los que un usuario tiene permiso
        * @returns {response {error: bool, payload: any[]}}
    */
     async actualizarTipoDocumentoTemporalClientes(req:Request, res:Response){
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().actualizarTipoDocumentoTemporalClientes(req, res);
    }

    /**
        * +Descripcion:  Obtiene los documentos de un tipo general especifico a los que un usuario tiene permiso
        * @returns {response {error: bool, payload: any[]}}
    */
     async actualizarTipoDocumentoTemporalFarmacias(req:Request, res:Response){
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().actualizarTipoDocumentoTemporalFarmacias(req, res);
    }

    /**
        * +Descripcion:  Obtiene los documentos de un tipo general especifico a los que un usuario tiene permiso
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarProductosAuditados(req:Request, res:Response){
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().consultarProductosAuditados(req, res);
    }

    /**
        * +Descripcion:  Obtiene los documentos de un tipo general especifico a los que un usuario tiene permiso
        * @returns {response {error: bool, payload: any[]}}
    */
     async auditoriaProductosFarmacias(req:Request, res:Response){
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().auditoriaProductosFarmacias(req, res);
    }

    /**
        * +Descripcion:  Obtiene los documentos de un tipo general especifico a los que un usuario tiene permiso
        * @returns {response {error: bool, payload: any[]}}
    */
     async auditoriaProductosClientes(req:Request, res:Response){
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().auditoriaProductosClientes(req, res);
    }


    /**
        * +Descripcion:  Obtiene los documentos de un tipo general especifico a los que un usuario tiene permiso
        * @returns {response {error: bool, payload: any[]}}
    */
     async buscarItemsTemporal(req:Request, res:Response){
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().buscarItemsTemporal(req, res);
    }

    /**
        * +Descripcion: Obtiene toda información del tempotal clientes incluido el detalle
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarDisponibilidadProducto(req:Request, res:Response){
        console.log('consultarDisponibilidadProducto :::::::::::::::::::::::::');
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.psCtl().consultarDisponibilidadProducto(req, res);
    }

    /**
        * +Descripcion: ELimina un el producto especificado de un temporal en este caso osea que este separado
        * @returns {response {error: bool, payload: any[]}}
    */
     async eliminarProductoDocumentoTemporal(req:Request, res:Response){
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().eliminarProductoDocumentoTemporal(req, res);
    }

    /**
        * +Descripcion:  inserta en el detalle de un temporal pero con las validaciones de separacion
        * @returns {response {error: bool, payload: any[]}}
    */
     async detalleDocumentoTemporalConValidacionCantidadIngresada(req:Request, res:Response){
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().detalleDocumentoTemporalConValidacionCantidadIngresada(req, res);
    }

    /**
        * +Descripcion:  obtiene las justificacion para productos pendientes en pedidos por empresa
        * @returns {response {error: bool, payload: any[]}}
    */
     async obtenerJustificaciones(req:Request, res:Response){
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().obtenerJustificaciones(req, res);
    }


    /**
        * +Descripcion: ELimina un el producto especificado de un temporal en este caso osea que este separado
        * @returns {response {error: bool, payload: any[]}}
    */
     async auditarProductoDocumentoTemporalClientes(req:Request, res:Response){
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().auditarProductoDocumentoTemporalClientes(req, res);
    }

    /**
        * +Descripcion: ELimina un el producto especificado de un temporal en este caso osea que este separado
        * @returns {response {error: bool, payload: any[]}}
    */
     async auditarProductoDocumentoTemporalFarmacias(req:Request, res:Response){
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().auditarProductoDocumentoTemporalFarmacias(req, res);
    }

    /**
        * +Descripcion: Generar Documento Despacho Clientes
        * @returns {response {error: bool, payload: any[]}}
    */
     async generarDocumentoDespachoClientes(req:Request, res:Response){
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().generarDocumentoDespachoClientes(req, res);
    }

    /**
        * +Descripcion: Generar Documento Despacho Farmacias
        * @returns {response {error: bool, payload: any[]}}
    */
     async generarDocumentoDespachoFarmacias(req:Request, res:Response){
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().generarDocumentoDespachoFarmacias(req, res);
    }

    /**
        * +Descripcion: Generar Documento Despacho Clientes
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarDespachosAuditados(req:Request, res:Response){
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().listarDespachosAuditados(req, res);
    }

    /**
        * +Descripcion: Generar Documento Despacho Clientes
        * @returns {response {error: bool, payload: any[]}}
    */
     async imprimirDocumentoDespacho(req:Request, res:Response){
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().imprimirDocumentoDespacho(req, res);
    }

    /**
        * +Descripcion: Consulta la planilla despacho de un pedido
        * @returns {response {error: bool, payload: any[]}}
    */
     async reportePlanillaDespachoPedido(req:Request, res:Response){
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.psdsCtl().reportePlanillaDespachoPedido(req, res);
    }


    /**
        * +Descripcion: Consulta la planilla despacho de un pedido
        * @returns {response {error: bool, payload: any[]}}
    */
     async sincronizarDocumentoDespacho(req:Request, res:Response){
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().sincronizarDocumentoDespacho(req, res);
    }

    /**
        * +Descripcion: Consulta la planilla despacho de un pedido
        * @returns {response {error: bool, payload: any[]}}
    */
     async crearTemporalDocumentoDespacho(req:Request, res:Response){
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().crearTemporalDocumentoDespacho(req, res);
    }
   
    /**
        * +Descripcion: Valida que la caja este abierta
        * @returns {response {error: bool, payload: any[]}}
    */
     async validarCajaProducto(req:Request, res:Response){
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().validarCajaProducto(req, res);
    }

    /**
        * +Descripcion: actualiza caja de item en temporal
        * @returns {response {error: bool, payload: any[]}}
    */
     async actualizarCajaDeTemporales(req:Request, res:Response){
        await this.aapdHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().actualizarCajaDeTemporales(req, res);
    }








}
