import { Request, Response, NextFunction } from 'express';
import ActasTecnicasHelper from './actasTecnicas.helpers';
import Global from '../../global_helpers/global.helpers';

export default class ActasTecnicasController {
    ActsTsHlp: ActasTecnicasHelper;
    Glb: Global;

    constructor() {
        this.ActsTsHlp = new ActasTecnicasHelper();
        this.Glb = new Global();
    }

    async listarProveedores(req: Request, res: Response) {
        var data: any = req.query
        this.Glb.validacionCampos(data, [
            { op: 'empresaId', txt: 'empresa' },
        ])
        let payload = await this.ActsTsHlp.ActsTsQry.listarProveedores(data);
        res.send(this.Glb.r({payload}));
    }

    async obtenerRegistrosRecepcion(req: Request, res: Response) {
        const newToken = res.getHeader("newToken");
        const fechaInit = req.query.fechaini;
        const fechaFinal = req.query.fechafin;
        const filtro = req.query.filtro;
        try {
            const registroRecepcion = await this.ActsTsHlp.obtenerRegistrosRecepcion(fechaInit, fechaFinal, filtro);
            registroRecepcion['newToken'] = newToken;
            res.send(registroRecepcion);
            return true;
        } catch (err) {
            const response = { error: true, payload: err, newToken: newToken };
            res.send(response);
            return false;
        }
    }

    async listarActasTecnicas(req: Request, res: Response) {
        var data: any = req.query
        let response = await this.ActsTsHlp.ActsTsQry.listarActasTecnicas(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async listarDetalleOrden(req: Request, res: Response) {
        let data: any = req.query
        this.Glb.validacionCampos(data, [
            { op: 'ordenPedido', txt: 'orden del pedido' },
        ])
        const payload = await this.ActsTsHlp.ActsTsQry.listarDetalleOrden(data);
        res.send(this.Glb.r({payload}));
    }

    async listarProducto(req: Request, res: Response) {
        let data: any = req.query;
        this.Glb.validacionCampos(data, [
            { op: 'ordenPedido', txt: 'orden del pedido' },
            { op: 'codigoProducto', txt: 'codigo' },
        ])
        const payload = await this.ActsTsHlp.ActsTsQry.listarProducto(data)
        res.send(this.Glb.r({payload}));
    }
    
    
    async guardarActa(req: Request, res: Response) {
        let obj = req.body;
        console.log("obj >>>>>>>>>>>>> ", obj);
        let data = {
            empresa: obj.empresaId,
            centro_utilidad: obj.centroUtilidadId,
            bodega: obj.bodegaId,
            usuario_id: obj.usuarioId,
            orden_pedido_id: obj.ordenDetalle,
            codigo_producto: obj.codigo_producto,
            lote: obj.firstFormGroup['lote'],
            fecha_vencimiento: obj.fecha_vencimiento,
            numero_factura: obj.firstFormGroup['numero_factura'],
            numero_remision: obj.firstFormGroup['numero_remision'],
            registro_sanitario: obj.firstFormGroup['registroSanitario'],
            argumentacion_doble_muestreo: obj.firstFormGroup['argDobleMuestreo'],
            total_corrugadas: obj.firstFormGroup['totalCorrugadas'],
            unidad_corrugadas: obj.firstFormGroup['unidadesCorrugada'],
            unidad_corrugadas_a_muestrear: obj.firstFormGroup['uniCorrugadasAMst'],
            corrugadas_a_muestrear: obj.firstFormGroup['CorrugadasAMst'],
            sw_concepto_calidad: obj.calidadSeleccionada,
            observacion: obj.thirdFormGroup['observacionDiligenciar'],
            responsable_realiza: obj.user['username'],
            responsable_verifica: obj.variableModulo,
            cantidad: obj.firstFormGroup['cantRecibida'],
            c_nc_lote: (obj.firstFormGroup['loteC'] == true ? 1 : 0),
            c_nc_vencimiento: (obj.firstFormGroup['vencimientoC'] == true ? 1 : 0),
            prefijo: null,
            numero: null,
            unidades_a_muestrear: obj.firstFormGroup['unidadesAMst'],
            unidades_adicionales_a_muestrear: obj.firstFormGroup['undAdcionalesAMst'],
            relacion_defectos: obj.estado_medicamente_seleccionado,
            cantidad_defectusos: obj.secondFormGroup['cantidadRelacion'],
            maximo_permitido: obj.secondFormGroup['maximoPermitidoRelacion'],
            observacion_defectuosos: obj.secondFormGroup['observacionDefectuosos'],
            observacion_calidad: obj.thirdFormGroup['observacionConcepto'],
            fabricante: obj.firstFormGroup['fabricante'],
            temperatura: obj.firstFormGroup['temperatura'],
            evaluaciones: obj.iten_evalucionVisual,
            oservacionVisualOtro: obj.secondFormGroup['oservacionVisualOtro'],
            nuevoRegistroSanitario: obj.nuevoRegistroSanitario
        }
        console.log('obj.iten_evalucionVisual  :::::::::::::::::::::::::::.', obj.nuevoRegistroSanitario);
        const payload = await this.ActsTsHlp.guardarActa(data)
        res.send(this.Glb.r({payload}));
    }


    
    async getProductoActaTecnica(req: Request, res: Response) {
        let data: any = req.query;
        this.Glb.validacionCampos(data, [
            { op: 'ordenPedido', txt: 'orden del pedido' },
            { op: 'codigoProducto', txt: 'codigo' },
            { op: 'actaTecnicaId', txt: 'identificador acta' },

        ])
        const payload = await this.ActsTsHlp.ActsTsQry.getProductoActaTecnica(data)
        res.send(this.Glb.r({payload}));
    }

    

    async generarPdf(req: Request, res: Response) {
        const obj = req.body;
        console.log('generarPdf ::::::::::::::::::::::::::::::::::::::::', obj.data.info.detalleProductoActaTecnica);
        obj.helpers = {formatMoney: this.Glb.formatMoney}
        const response = await this.Glb.generatePdf(obj)
        res.send(this.Glb.r(response));
        
        
    }


}