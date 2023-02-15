import { Request, Response, NextFunction } from 'express';
import ActasTecnicasHelper from './actasTecnicas.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

export default class ActasTecnicasController {
    ActasTecnicasHelper: any;
    Error: any;
    Global: any;

    constructor() {
        this.ActasTecnicasHelper = new ActasTecnicasHelper();
        this.Error = new Error();
        this.Global = new Global();
    }

    ejemplo(req: Request, res: Response) {
        res.send({ message: "funciona ************" });
    }

    async listarProveedores(req: Request, res: Response) {


        const newToken = res.getHeader("newToken");
        var empresa_info = req.query.empresa_info
        var data = req.query;

        try {
            const registroslDetalleOrden = await this.ActasTecnicasHelper.listarProveedores(data);
            registroslDetalleOrden.newToken = newToken;
            res.send(registroslDetalleOrden);
            return true;
        } catch (err) {
            const response = { error: true, payload: err, newToken: newToken };
            res.send(response);
            return false;
        }
    }

    async obtenerRegistrosRecepcion(req: Request, res: Response) {
        const newToken = res.getHeader("newToken");
        const fechaInit = req.query.fechaini;
        const fechaFinal = req.query.fechafin;
        const filtro = req.query.filtro;
        try {
            const registroRecepcion = await this.ActasTecnicasHelper.obtenerRegistrosRecepcion(fechaInit, fechaFinal, filtro);
            registroRecepcion.newToken = newToken;
            res.send(registroRecepcion);
            return true;
        } catch (err) {
            const response = { error: true, payload: err, newToken: newToken };
            res.send(response);
            return false;
        }
    }

    async listarActasTecnicas(req: Request, res: Response) {
        const newToken = res.getHeader("newToken");
        
        var data = {
            codigoProveedor: req.query.codigoProveedor,
            terminoBusqueda: req.query.termino
        };        

        try {
            const registrosActasTecnicas = await this.ActasTecnicasHelper.listarActasTecnicas(data);
            registrosActasTecnicas.newToken = newToken;
            res.send(registrosActasTecnicas);
            return true;
        } catch (err) {
            const response = { error: true, payload: err, newToken: newToken };
            res.send(response);
            return false;
        }
    }

    async listarDetalleOrden(req: Request, res: Response) {
        const newToken = res.getHeader("newToken");
        var data = {
            ordenPedido: req.query.ordenPedido
            // ordenPedido: '228636'
        };

        try {
            const registroslDetalleOrden = await this.ActasTecnicasHelper.listarDetalleOrden(data);
            
            registroslDetalleOrden.newToken = newToken;
            res.send(registroslDetalleOrden);
            return true;
        } catch (err) {
            const response = { error: true, payload: err, newToken: newToken };
            res.send(response);
            return false;
        }
    }

    async listarProducto(req: Request, res: Response) {
        
        const newToken = res.getHeader("newToken");
        var data = {
            ordenPedido: req.query.ordenPedido,
            codigoProducto: req.query.codigoProducto
        };
        console.log(" Controller de a listar producto ------------------------ ", data);

        try {
            const lista_productos_actas_tecnicas = await this.ActasTecnicasHelper.listarProducto(data);
            lista_productos_actas_tecnicas.newToken = newToken;
            res.send(lista_productos_actas_tecnicas);
            return true;
        } catch (err) {
            const response = { error: true, payload: err, newToken: newToken };
            res.send(response);
            return false;
        }
    }
    
    
    async guardarActa(req: Request, res: Response) {

        const newToken = res.getHeader("newToken");
        var that = this;
        var obj = req.body;
        var respuesta = {};

        console.log("obj >>>>>>>>>>>>> ", obj);


        var parametros = {
            acta_tecnica_id: '13728',
            empresa: obj.empresa['empresa_id'],
            centro_utilidad: obj.empresa['centro_utilidad_id'],
            bodega: obj.empresa['bodega_id'],
            usuario_id: obj.user['usuario_id'],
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
            fabricante: obj.firstFormGroup['fabricante']
        }


        try {
            const insert_acta_tecnica = await that.ActasTecnicasHelper.guardarActa(parametros).then(function (data) {

                console.log("data >>> ", data);

                parametros['acta_tecnica_id'] = data['acta_tecnica_id'];
                parametros['visual'] = obj.iten_evalucionVisual;
                parametros['oservacionVisualOtro'] = obj.secondFormGroup['oservacionVisualOtro'];
                respuesta['data']= data;
                return parametros;

                
            }).then(async function (parametros) {
                
                console.log("para visual seria : >>>> ", parametros);

                const evaluacionVisual = await that.__insertarEvaluacionVisual(that, parametros, 0, function (params) {
                });
    
                return evaluacionVisual;
                
            });

            respuesta['newToken'] = newToken;
            respuesta['msg'] = "Acta tecnica registrada correctamente";
            console.log("insert_acta_tecnica >>> ", respuesta);

            res.send(respuesta);
            return true;
        } catch (err) {
            const response = { error: true, payload: err, msg: "Error al guardar el acta tecnica.", newToken: newToken };
            console.log("error insert_acta_tecnica >>> ", response);
            res.send(response);
            return false;
        }
    }


    async __insertarEvaluacionVisual(that, parametros = {}, index, callback) {

        var evaluacion = parametros["visual"];
        
        console.log("visual *-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-");        

        try {
            
            for (const index in evaluacion ) {

                var visual = evaluacion[index];

    
                visual.acta_tecnica_id = parametros["acta_tecnica_id"];
                visual.observacionEvaluacion = "";
    
                if (visual.sw_cumple == false) {
                    visual.observacionEvaluacion = parametros['oservacionVisualOtro']
                }
    
                console.log(" visual seria :: ", visual);
    
                    var sqlVisual = await that.ActasTecnicasHelper.evalucacionVisual(visual);
            }
            
        } catch (error) {
            console.log("error >>>>>>>>>>>>>>>>>>>> ", error);
            
        }      
    }
    async getProductoActaTecnica(req: Request, res: Response) {

        const newToken = res.getHeader("newToken");
        var data = {
            orden_compra: req.query.ordenPedido,
            codigo_Producto: req.query.codigoProducto
        };
        console.log(" Controller de a listar detalle de acta tecnica ------------------------ ", data);

        try {
            const getProductoActaTecnica = await this.ActasTecnicasHelper.getProductoActaTecnica(data);
            getProductoActaTecnica.newToken = newToken;            
            res.send(getProductoActaTecnica);
            return true;
        } catch (err) {
            const response = { error: true, payload: err, newToken: newToken };
            res.send(response);
            return false;
        } 
    }

    

    async generarPdf(req: Request, res: Response) {
        req.body.helpers = {formatMoney: this.Global.formatMoney}
        const obj = {
            name: req.body.name,
            html: req.body.htmlUrl,
            data: { info: req.body.data },
            helpers: req.body.helpers,
            makeHtml: req.body.makeHtml
        };
        const response = await this.Global.generatePdf(obj)
        res.send(this.Global.r(response));
        
        
    }


}