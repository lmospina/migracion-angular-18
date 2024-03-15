import Global from '../../../global_helpers/global.helpers';
import documentosBodegasHelpers from '../documentosBodegas.helpers';
import ABC1Query from './ABC1.query';
import { subDays, format, isWeekend } from 'date-fns';

class ABC1 {

    Glb: Global;
    ABC1Query: ABC1Query;
    docBodHelpers: documentosBodegasHelpers;
    
    constructor() {
        this.Glb = new Global();
        this.ABC1Query= new ABC1Query();
        
    }

    async listarAgrupar(obj)
    {

        var movimientoPrestamoTmp = await this.ABC1Query.generarMovimientoPrestamoTmp(obj);
        console.log("movimientoPrestamoTmp >>> ", movimientoPrestamoTmp);
        var documentosAjustes = await this.ABC1Query.listarDocumentosAjustes(obj);
        console.log("documentosAjustes >>> ", documentosAjustes);

        var listarAgrupar = {
            listarAgrupar: movimientoPrestamoTmp,
            documentosAjustes: documentosAjustes
        }

        return listarAgrupar;
    }

    async generarReporteFactura(parametros)
    {
        var today = new Date();
        const fecha_actual = format(today, 'dd/MM/yyyy hh:mm:ss a');

        var data = {
            cabecera: '',
            impuestos: '',
            detalle: '',
            serverUrl: '',
            justificacion: parametros.justificacion,
            usuario_id: parametros.usuario_id,
            usuario_nombre: parametros.usuario_nombre,
            fecha_actual: fecha_actual,
            producto_id: parametros.producto_id,
            empresa_id: parametros.empresa_id,
            empresa_nombre: parametros.empresa_nombre,
            documento_id: parametros.documento_id,
            producto_cantidad: parametros.producto_cantidad,
            producto_costo_anterior: parametros.costo_anterior,
            producto_costo_nuevo: parametros.costo_asignado,
            total_diferencia: parametros.total_diferencia,
            aprobacion: parametros.aprobacion,
            producto_descripcion: parametros.descripcion,
            nueva_numeracion: parametros.prefijo+'-'+parametros.numeracion,
            prefijo: parametros.prefijo,
            titulo: parametros.titulo,
        }
        


        let obj = {
            name: this.Glb.ramdom(10) + "_" + this.Glb.dateFrmt1(new Date()),
            html: `./sources/documentosbodegas/reports/ajuste_sube_costo.html`, //-----------------
            helpers: { formatMoney: this.Glb.formatMoney },
            fechaActual: this.Glb.dateFrmt1(new Date()),
            data: { info: data },
            makeHtml: true,
            serverUrl: parametros.serverUrl,
            margin: "100px",
            footer: {
              contents: {
                default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>{{page}}/{{pages}}</p>`
              }
            },
          }
          const response = await this.Glb.generatePdf(obj);
          return response.payload;
    }

}
export default ABC1;
