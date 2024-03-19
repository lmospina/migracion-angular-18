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
        
        console.log("veamos el parametro ", parametros.serverUrl);
        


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
    

    async bajaCosto(obj)
    {
        let trx = await this.ABC1Query.knex.transaction();
        
        try {
            var parametros = {...obj}

            var sube_costo_update_inventary = await this.ABC1Query.subeCosto_UpdateInventary(parametros,trx);
            var sube_costo_selec_inventario = await this.ABC1Query.subeCosto_SelecInventario(parametros,trx);
            console.log("sube_costo_selec_inventario >>> ", sube_costo_selec_inventario);
            
            parametros.descripcion = sube_costo_selec_inventario[0].descripcion;
            parametros.producto_cantidad = sube_costo_selec_inventario[0].existencia;
            
            var sube_costo_select_documents = await this.ABC1Query.subeCosto_SelectDocuments(parametros,trx);
            console.log("sube_costo_select_documents >>> ", sube_costo_select_documents);

            parametros.nueva_numeracion = parseInt(sube_costo_select_documents[0].numeracion) + 1;
            parametros.documento_id = sube_costo_select_documents[0].documento_id;
            parametros.prefijo = sube_costo_select_documents[0].prefijo;


            var sube_costo_update_documentos = await this.ABC1Query.subeCosto_UpdateDocumentos(parametros,trx);
            var sube_costo_insert_invBodAjusPrice = await this.ABC1Query.subeCosto_InsertInvBodAjusPrice(parametros,trx);


            console.log("parametross >>>>>>>>>>>>> ", parametros);
            
            

            // throw { msg: 'Forzadoooo.'};
            trx.commit();


            var param_pdf ={
                ...parametros,
                usuario_id: parametros.usuarioId,
                empresa_id: parametros.empresaId,
                costo_anterior: parametros.anterior_precio,
                costo_asignado: parametros.nuevo_precio,
                numeracion: parametros.nueva_numeracion
            }
            // param_pdf.nueva_numeracion = parametros.prefijo+'-'+parametros.nueva_numeracion;

            console.log("veamos el param_pdf >>>" , param_pdf);
            

            var pdf = this.generarReporteFactura(param_pdf);

            return pdf;
            
        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

}
export default ABC1;
