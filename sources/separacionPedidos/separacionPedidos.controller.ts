import {Request, Response, NextFunction} from 'express';
import SeparacionPedidosHelper from './separacionPedidos.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import { C } from '@angular/cdk/keycodes';

export default class SeparacionPedidosController {
    snpsHlp: SeparacionPedidosHelper;
    Err: any;
    Glb: any;

    constructor () {
        this.snpsHlp = new SeparacionPedidosHelper();
        this.Err = new Error();
        this.Glb = new Global();
    }

    /**
        * +Descripcion: Lista los indicadores de los pedidos segun los filtros
        * @returns {response {error: bool, payload: any[]}}
    */
     async listaPedidosClientesOperarioBodega(req:Request, res:Response){
        await this.snpsHlp.psfsCtl().psfsHlp.pscsCtl().listaPedidosClientesOperarioBodega(req, res);
    }

    /**
        * +Descripcion: Lista los indicadores de los pedidos segun los filtros
        * @returns {response {error: bool, payload: any[]}}
    */
     async listaPedidosFarmaciasOperarioBodega(req:Request, res:Response){
        await this.snpsHlp.psfsCtl().listaPedidosClientesOperarioBodega(req, res);
    }


    /**
        * +Descripcion: Lista los indicadores de los pedidos segun los filtros
        * @returns {response {error: bool, payload: any[]}}
    */
    async obtenerDetallePedidoOperarioBodegaClientes(req:Request, res:Response){
        await this.snpsHlp.psfsCtl().psfsHlp.pscsCtl().consultarDetallePedido(req, res);
    }

    /**
        * +Descripcion: Lista los indicadores de los pedidos segun los filtros
        * @returns {response {error: bool, payload: any[]}}
    */
     async obtenerDetallePedidoOperarioBodegaFarmacias(req:Request, res:Response){
        await this.snpsHlp.psfsCtl().consultarDetallePedido(req, res);
    }

    /**
        * +Descripcion: Obtiene toda información del tempotal clientes incluido el detalle
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarDocumentoTemporalClientes(req:Request, res:Response){
        await this.snpsHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().consultarDocumentoTemporalClientes(req, res);
    }

    /**
        * +Descripcion: Obtiene toda información del tempotal clientes incluido el detalle
        * @returns {response {error: bool, payload: any[]}}
    */
    async consultarDocumentoTemporalFarmacias(req:Request, res:Response){
        await this.snpsHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().consultarDocumentoTemporalFarmacias(req, res);
    }

    /**
        * +Descripcion: Obtiene toda información del tempotal clientes incluido el detalle
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarDisponibilidadProducto(req:Request, res:Response){
        await this.snpsHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.psCtl().consultarDisponibilidadProducto(req, res);
    }

    /**
        * +Descripcion: ELimina un el producto especificado de un temporal en este caso osea que este separado
        * @returns {response {error: bool, payload: any[]}}
    */
     async eliminarProductoDocumentoTemporal(req:Request, res:Response){
        await this.snpsHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().eliminarProductoDocumentoTemporal(req, res);
    }

    /**
        * +Descripcion:  Generar Cabecera del Documento Temporal de CLIENTES
        * @returns {response {error: bool, payload: any[]}}
    */
     async documentoTemporalClientes(req:Request, res:Response){
        await this.snpsHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().documentoTemporalClientes(req, res);
    }


    /**
        * +Descripcion:  Generar Cabecera del Documento Temporal de CLIENTES
        * @returns {response {error: bool, payload: any[]}}
    */
     async documentoTemporalFarmacias(req:Request, res:Response){
        await this.snpsHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().documentoTemporalFarmacias(req, res);
    }


    /**
        * +Descripcion:  inserta en el detalle de un temporal pero con las validaciones de separacion
        * @returns {response {error: bool, payload: any[]}}
    */
     async detalleDocumentoTemporalConValidacionCantidadIngresada(req:Request, res:Response){
        await this.snpsHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().detalleDocumentoTemporalConValidacionCantidadIngresada(req, res);
    }


    /**
        * +Descripcion:  Generar Cabecera del Documento Temporal de CLIENTES
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarDocumentosUsuario(req:Request, res:Response){
        await this.snpsHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().e008Hlp.dsbsCtl()._consultarDocumentosUsuario(req, res);
    }


    /**
        * +Descripcion:  Generar Cabecera del Documento Temporal de CLIENTES
        * @returns {response {error: bool, payload: any[]}}
    */
     async eliminarDocumentoTemporalClientes(req:Request, res:Response){
        await this.snpsHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().eliminarDocumentoTemporalClientes(req, res);
    }

    /**
        * +Descripcion:  Generar Cabecera del Documento Temporal de CLIENTES
        * @returns {response {error: bool, payload: any[]}}
    */
     async eliminarDocumentoTemporalFarmacias(req:Request, res:Response){
        await this.snpsHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().eliminarDocumentoTemporalFarmacias(req, res);
    }


    /**
        * +Descripcion:  Generar Cabecera del Documento Temporal de CLIENTES
        * @returns {response {error: bool, payload: any[]}}
    */
     async finalizarDocumentoTemporalClientes(req:Request, res:Response){
        await this.snpsHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().finalizarDocumentoTemporalClientes(req, res);
    }

    /**
        * +Descripcion:  Generar Cabecera del Documento Temporal de CLIENTES
        * @returns {response {error: bool, payload: any[]}}
    */
     async finalizarDocumentoTemporalFarmacias(req:Request, res:Response){
        await this.snpsHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().finalizarDocumentoTemporalFarmacias(req, res);
    }



    /**
        * +Descripcion:  Generar Cabecera del Documento Temporal de CLIENTES
        * @returns {response {error: bool, payload: any[]}}
    */
     async obtenerJustificaciones(req:Request, res:Response){
        await this.snpsHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().obtenerJustificaciones(req, res);
    }

    /**
        * +Descripcion:  Generar Cabecera del Documento Temporal de CLIENTES
        * @returns {response {error: bool, payload: any[]}}
    */
     async justificacionPendientes(req:Request, res:Response){
        await this.snpsHlp.psfsCtl().psfsHlp.pscsCtl().pscsHlp.e008Ctl().justificacionPendientes(req, res);
    }











}
