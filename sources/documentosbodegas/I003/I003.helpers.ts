import Global from '../../../global_helpers/global.helpers';
import documentosBodegasHelpers from '../documentosBodegas.helpers';
import I003Query from './I003.query';

class I003Helper {

    Glb: Global;
    I003Query: I003Query;
    docBodHelpers: documentosBodegasHelpers;

    constructor() {
        this.Glb = new Global();
        this.I003Query = new I003Query();
        this.docBodHelpers = new documentosBodegasHelpers();

    }

    async newDocTemporal(obj) {
        // console.log("ENTRA A NEWDOCTEMPORAL")
        let trx = await this.I003Query.knex.transaction();

        try {
            obj.bodegasDocId = obj.bodegas_doc_id;
            let newDocTemp = await this.docBodHelpers.dsbsQry.newDocTemp(obj, trx);
            if (newDocTemp.length == 0) { throw { msg: 'no se guardo el temporal' } };
            console.log("newDocTemp >>>>>>>>>>> ", newDocTemp);

            obj.doc_tmp_id = newDocTemp[0].doc_tmp_id;
            let movimientoDevolucionTmp = await this.I003Query.newDocAjusteTemp(obj, trx);
            console.log("newDocAjusteTmp >>>>>> ", movimientoDevolucionTmp);

            // throw { msg: 'Forzadoooo.'};
            trx.commit();
            return obj.doc_tmp_id;

        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }

    }

    async agregarItem(obj) {
        let trx = await this.I003Query.knex.transaction();
        try {

            let existenciaEnBodegaDestino = await this.docBodHelpers.dsbsQry.isExistenciaEnBodegaDestino({ ...obj, codProducto: obj.codigo_producto });
            if (existenciaEnBodegaDestino.length == 0) { throw { msg: `El producto ${obj.codigo_producto} no se encuentra en bodegas_existencias.` } };

            let existeItem = await this.I003Query.consultarItem(obj);
            console.log("existeItem >>>>>>> ", existeItem);
            if (existeItem.length > 0) { throw { msg: `El producto  ${obj.codigo_producto} ya se encuentra registrado en el documento de devolucion.` } };

            let agregarItem = await this.I003Query.agregarItem(obj, trx);
            console.log("DATOS QUE DEVUELVE AGREGAR ITEM>>>>>>>>>>>>>", agregarItem)

            if (agregarItem.length > 0 && agregarItem[0].hasOwnProperty('item_id')) {
                var newObj = {
                    item_id: agregarItem[0].item_id,
                    justificacion: obj.justificacion
                }

                await this.I003Query.agregarJustificacion(newObj, trx);

            } else {
                throw { msg: `No fue posible añadir el producto ${obj.codigo_producto} al documento` }
            }

            trx.commit();
            return true;
        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

    async verificarAutorizacion(obj) {
        console.log("OBJD DE verificarAutorizacion --->> ", obj)

        // let trx = await this.I003Query.knex.transaction();
        try {
            // let autorizacionesDoc = await this.I003Query.verificarAutorizacion(obj, trx);
            let autorizacionesDoc = await this.I003Query.verificarAutorizacion(obj);
            console.log("autorizacionesDoc >>>>>> ", autorizacionesDoc);
            return autorizacionesDoc;

        } catch (error) {
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

    async eliminarAutorizacionCI(obj) {
        // let trx = await this.I003Query.knex.transaction();
        try {
            // await this.I003Query.eliminarAutorizacionCI(obj, trx);
            await this.I003Query.eliminarAutorizacionCI(obj);
            console.log("HELPER --> ", obj)
            // trx.commit();
            return true;

        } catch (error) {
            // trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

    async getDocumentoAjuste(parametros){
        // let trx = await this.I003Query.knex.transaction();
        try {
            await this.I003Query.getDocumentoAjuste(parametros);
            // trx.commit()
        }catch (error) {
            // trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

    async crearDocumentoAjuste(parametros){
        // let trx = await this.I003Query.knex.transaction();
        try {
            await this.I003Query.crearDocumentoAjuste(parametros);
            // trx.commit()
        }catch (error) {
            // trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

    async crearDocumento(obj) {
        let trx = await this.I003Query.knex.transaction();
        try {
            var parametros = {};
            // console.log("DATOS QUE LLEGAN AL HELPER DE CREAR DOCUMENTO _______________________", obj)

            obj['docTempId'] = obj.doc_tmp_id;

            var _crearDocumento = await this.docBodHelpers._crearDocumento(obj, trx);

            var datosTemporal = await this.I003Query.datosDocumentoTemporal(obj)
            console.log(datosTemporal)

            parametros['empresaId'] = _crearDocumento.empresaId;
            parametros['prefijoDocumento'] = _crearDocumento.prefijoDocumento;
            parametros['numeracionDocumento'] = _crearDocumento.numeracionDocumento;
            parametros['coordinador_auxiliar'] = datosTemporal[0].coordinador_auxiliar;
            parametros['control_interno'] = datosTemporal[0].control_interno;
            parametros['fecha_selectivo'] = datosTemporal[0].fecha_selectivo;
            parametros['usuario_control_interno'] = datosTemporal[0].usuario_control_interno;
            parametros['usuario_jefe_bodega'] = datosTemporal[0].usuario_jefe_bodega;
            parametros['toma_fisica_id'] = datosTemporal[0].toma_fisica_id;

            console.log(parametros)

            await this.I003Query.eliminarDocumentoTemporalAjuste(obj, trx);
            console.log("SE ELIMINÓ EL DOCUMENTO TEMPORAL AJUSTE")
            await this.docBodHelpers.dsbsQry.eliminarDetalleMovimientoBodegaTemporal(obj.docTempId, obj.usuarioId, trx);
            console.log("SE ELIMINÓ EL DETALLE MOVIMIENTO BODEGA TEMPORAL")
            await this.docBodHelpers.dsbsQry.eliminarMovimientoBodegaTemporal(obj.docTempId, obj.usuarioId, trx);
            console.log("SE ELIMINÓ EL MOVIMIENTO BODEGA TEMPORAL")
            trx.commit();

            await this.crearDocumentoAjuste(parametros)

            //CREAR PDF PARA LOS DOCUMENTOS CREADOS

            // var nombreUsuario = JSON.parse(localStorage.getItem('data') || '{}').nombreUsuario;

            // var objDoc =
            // {
            //     empresa_id: _crearDocumento.empresaId,
            //     prefijo: _crearDocumento.prefijoDocumento,
            //     numero: _crearDocumento.numeracionDocumento,
            //     tipo_doc_bodega_id: 'I003',
            //     nombreUsuario: nombreUsuario,
            // }
            // var pdf = await this.docBodHelpers.generarPDfDocumentoBodega(objDoc);
            // console.log("doc >>>>>>>>>>> ",pdf);

            // if (pdf.error) return;
            // var response_html = pdf.payload.namePdf.replace('.pdf', '.html')
            // let namePdf = '../../../../assets/documents_generated/generals/' + response_html
            // window.open(namePdf, '_blank')

            return _crearDocumento;

        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

    async __validarExistencias(obj, listProducto, transaccion = null) {
        var resta = 0;
        var empresa = {
            empresaId: obj.empresaId,
            centroUtilidadId: obj.centroUtilidadId,
            bodegaId: obj.bodegaId,
        }

        for (const producto of listProducto) {
            var ExistenciasBodegasLotesFv = await this.I003Query.actualizarExistenciasBodegasLotesFv({ ...producto, ...empresa }, transaccion);
            console.log("ExistenciasBodegasLotesFv >>>>>>>>> ", ExistenciasBodegasLotesFv);
            if (ExistenciasBodegasLotesFv.length <= 0) { throw { msg: `Error no se encuentra el lote: ${producto.lote} del producto: ${producto.codigo_producto} con fecha de vencimiento: ${producto.fecha_vencimiento}` } };

            resta = (ExistenciasBodegasLotesFv[0].existencia_actual - producto.cantidad);
            if (resta < 0) { throw { msg: `Error al actualizar las existencias de los lotes por que no pueden ser menores a 0 para el lote: ${producto.lote} del producto: ${producto.codigo_producto}` } };

            var existenciasBodegas = await this.I003Query.actualizarExistenciasBodegas({ ...producto, ...empresa }, transaccion);
            console.log("existenciasBodegas >>>>>>>>> ", existenciasBodegas);
            if (existenciasBodegas.length <= 0) { throw { msg: `Error no se encuentra existencias en bodega para el lote: ${producto.lote} del producto: ${producto.codigo_producto} con fecha de vencimiento: ${producto.fecha_vencimiento}` } };

            resta = (existenciasBodegas[0].existencia - producto.cantidad);

            if (resta < 0) { throw { msg: `Error al actualizar las existencias de bodega por que no pueden ser menores a 0 para el lote: ${producto.lote} del producto: ${producto.codigo_producto}` } };

        }
        return true;
    }
}
export default I003Helper;
