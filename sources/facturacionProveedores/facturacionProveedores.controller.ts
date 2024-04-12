import { Request, Response, NextFunction } from 'express';
import facturacionProveedoresHelpers from './facturacionProveedores.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

export default class facturacionProveedoresController {

    facturacionProveedoresHelpers: facturacionProveedoresHelpers
    Error: any;
    Global: Global;

    constructor() {
        this.facturacionProveedoresHelpers = new facturacionProveedoresHelpers()
        this.Error = new Error();
        this.Global = new Global();
    }

    async ingresarFactura(req: Request, res: Response) {
        let data: any = req.body
        let campos = [
            {op: 'numeroFactura', txt: 'Numero Factura'},
            {op: 'descripcionFactura', txt: 'Descripcion Factura'},
            {op: 'fechaRadicacion', txt: 'Fecha Radicacion'},
            {op: 'fechaFactura', txt: 'Fecha Factura'},
            // {op: 'totalDescuento', txt: 'Total Descuento'},
        ]
        let validacion = this.Global.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        data.serverUrl = this.Global.getReqReferer(req)
        let error = await this.facturacionProveedoresHelpers.ingresarFactura(data);
        res.send(this.Global.r(error));
    }
    
    async ingresar_factura(req: Request, res: Response) {
        let data: any = req.body
        let campos = [
            {op: 'numeroFactura', txt: 'Numero Factura'},
            {op: 'descripcionFactura', txt: 'Descripcion Factura'},
            {op: 'fechaRadicacion', txt: 'Fecha Radicacion'},
            {op: 'fechaFactura', txt: 'Fecha Factura'},
            // {op: 'totalDescuento', txt: 'Total Descuento'},
        ]
        let validacion = this.Global.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        data.serverUrl = this.Global.getReqReferer(req)
        let error = await this.facturacionProveedoresHelpers.ingresar_factura(data);
        res.send(this.Global.r(error));
    }
   
    async listarOrdenesCompraProveedor(req: Request, res: Response) {
        let data: any = req.query;
        let campos = [
            {op: 'terminoBusqueda', txt: 'filtro busqueda'},
            {op: 'tipoBusqueda', txt: 'tipo de busqueda'},
            {op: 'fechaInicio', txt: 'fecha inicial'},
            {op: 'fechaFin', txt: 'fecha final'},

        ]
        let validacion = this.Global.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        data.serverUrl = this.Global.getReqReferer(req)
        let response = await this.facturacionProveedoresHelpers.listarOrdenesCompraProveedor(data);
        res.send(this.Global.r({error: false, payload:response}));
    }

    async detalleRecepcionParcial(req: Request, res: Response)
    {
        let data: any = req.query;
        let campos = [
            {op: 'recepcion_parcial_id', txt: 'recepcion parcial'},
            {op: 'porcentajeCree', txt: 'porcentaje Cree'},
            {op: 'porcentajeRtf', txt: 'porcentaje Rtf'},
            {op: 'porcentajeIca', txt: 'porcentaje Ica'},
            {op: 'porcentajeReteiva', txt: 'porcentaje Reteiva'},

        ]
        let validacion = this.Global.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.facturacionProveedoresHelpers.detalleRecepcionParcial(data);
        res.send(this.Global.r({error: false, payload:response}));
    }
    
    async consultarFacturaProveedor(req: Request, res: Response)
    {
        let data: any = req.query;
        
        let campos = [
            {op: 'terminoBusqueda', txt: 'filtro busqueda'},
            {op: 'tipoBusqueda', txt: 'tipo de busqueda'},
            {op: 'fechaInicio', txt: 'fecha inicial'},
            {op: 'fechaFin', txt: 'fecha final'},
        ]

        let validacion = this.Global.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.facturacionProveedoresHelpers.consultarFacturaProveedor(data);
        res.send(this.Global.r({error: false, payload:response}));
    }
    
    async reporteFactura(req: Request, res: Response)
    {
        let data: any = req.query;        
        data.serverUrl = this.Global.getReqReferer(req)
        
        let error = await this.facturacionProveedoresHelpers.reporteFactura(data);
        res.send(this.Global.r(error));;
    }
    
    async sincronizarFi(req: Request, res: Response)
    {
        let data: any = req.body;
        
        let campos = [
            {op: 'codigoProveedor', txt: 'codigo de proveedor'},
            {op: 'numeroFactura', txt: 'numero de factura'},
        ]

        let validacion = this.Global.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        data.serverUrl = this.Global.getReqReferer(req)
        
        let error = await this.facturacionProveedoresHelpers.sincronizarFi(data);
        res.send(this.Global.r(error));;
    }

}