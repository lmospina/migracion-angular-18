import Global from '../../../global_helpers/global.helpers';
import documentosBodegasHelpers from '../documentosBodegas.helpers';
import E003Query from './E003.query';

class E003Helper {

    Glb: Global;
    E003Query: E003Query;
    docBodHelpers: documentosBodegasHelpers;

    constructor() {
        this.Glb = new Global();
        this.E003Query= new E003Query();
        this.docBodHelpers = new documentosBodegasHelpers();

    }

    async newDocTemporal(obj) {
        console.log("ENTRA A NEWDOCTEMPORAL")
        let trx = await this.E003Query.knex.transaction();

        try {
            obj.bodegasDocId = obj.bodegas_doc_id;
            let newDocTemp = await this.docBodHelpers.dsbsQry.newDocTemp(obj,trx);
            if (newDocTemp.length == 0) { throw { msg: 'no se guardo el temporal'}};
            console.log("newDocTemp >>>>>>>>>>> ", newDocTemp);

            obj.doc_tmp_id=newDocTemp[0].doc_tmp_id;
            let movimientoDevolucionTmp = await this.E003Query.newDocAjusteTemp(obj,trx);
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

    async agregarItem(obj)
    {
        let trx = await this.E003Query.knex.transaction();
        try {

            let existenciaEnBodegaDestino = await this.docBodHelpers.dsbsQry.isExistenciaEnBodegaDestino({...obj, codProducto:obj.codigo_producto});
            if (existenciaEnBodegaDestino.length == 0) { throw { msg: `El producto ${obj.codigo_producto} no se encuentra en bodegas_existencias.`}};

            let existeItem = await this.E003Query.consultarItem(obj,trx);
            console.log("existeItem >>>>>>> ", existeItem);
            if (existeItem.length > 0) { throw { msg: `El producto  ${obj.codigo_producto} ya se encuentra registrado en el documento de devolucion.`}};

            let agregarItem = await this.E003Query.agregarItem(obj,trx);
            console.log("DATOS QUE DEVUELVE AGREGAR ITEM>>>>>>>>>>>>>", agregarItem)

            if(agregarItem.length > 0 && agregarItem[0].hasOwnProperty('item_id')) {
                var newObj = {
                    item_id: agregarItem[0].item_id,
                    justificacion: obj.justificacion
                }

                await this.E003Query.agregarJustificacion(newObj,trx);

            } else{
                throw { msg: `No fue posible añadir el producto ${obj.codigo_producto} al documento`}
            }

            trx.commit();
            return true;
        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

    async verificarAutorizacion(obj){
        console.log("OBJD DE verificarAutorizacion --->> ", obj)

        let trx = await this.E003Query.knex.transaction();
        try {
            let autorizacionesDoc = await this.E003Query.verificarAutorizacion(obj,trx);
            console.log("autorizacionesDoc >>>>>> ", autorizacionesDoc);
            return autorizacionesDoc;

        } catch (error) {
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

    async eliminarAutorizacionCI(obj){
        let trx = await this.E003Query.knex.transaction();
        try {
            await this.E003Query.eliminarAutorizacionCI(obj,trx);
            console.log("HELPER --> ", obj)
            trx.commit();
            return true;

        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }
    // async crearDocumento(obj)
    // {
    //     let trx = await this.E003Query.knex.transaction();
    //     try {
    //         var parametros = {};
    //         var ExistenciasBodegasLotesFv = await this.__validarExistencias(obj, obj.productos, trx)

    //         obj['docTempId'] = obj.docTmpId;
    //         var _crearDocumento = await this.docBodHelpers._crearDocumento(obj,trx);
    //         console.log("\n\n\n\n\n _crearDocumento >>>>>>>>>>>>>>>>>> ", _crearDocumento);

    //         parametros['empresaId'] = _crearDocumento.empresaId;
    //         parametros['prefijoDocumento'] = _crearDocumento.prefijoDocumento;
    //         parametros['numeracionDocumento'] = _crearDocumento.numeracionDocumento;
    //         parametros['numero_doc'] = obj.docTmpId;
    //         parametros['bodega_destino'] = obj.bodega_seleccionada;
    //         parametros['docTmpId'] = obj.docTmpId;
    //         parametros['doc_tmp_id'] = obj.docTmpId;
    //         parametros['usuarioId'] = obj.usuarioId;

    //         console.log("veamos el parametros>>> ", parametros);


    //         let detalleDevolucion = await this.E003Query.consultarDetalleDevolucion(parametros,trx);

    //         await this.E003Query.modificarDocumentoDevolucion(parametros,trx);
    //         await this.E003Query.eliminarDocumentoTemporal_d(parametros,trx);
    //         await this.E003Query.eliminarDocumentoTemporal(parametros,trx);

    //         // throw { msg: 'Forzadoooo.'};
    //         trx.commit();

    //         var objDoc =
    //         {
    //             empresa_id: _crearDocumento.empresaId,
    //             prefijo: _crearDocumento.prefijoDocumento,
    //             numero: _crearDocumento.numeracionDocumento,
    //             tipo_doc_bodega_id: 'E003'
    //         }
    //         var pdf = await this.docBodHelpers.generarPDfDocumentoBodega(objDoc);
    //         console.log("doc >>>>>>>>>>> ",pdf);
    //         return pdf.payload;

    //     } catch (error) {
    //         trx.rollback();
    //         console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
    //         throw error;
    //     }


    // }
    async __validarExistencias(obj, listProducto, transaccion = null)
    {
        var resta = 0;
        var empresa = {
            empresaId: obj.empresaId,
            centroUtilidadId: obj.centroUtilidadId,
            bodegaId: obj.bodegaId,
        }

        for (const producto of listProducto) {
            var ExistenciasBodegasLotesFv = await this.E003Query.actualizarExistenciasBodegasLotesFv({...producto, ...empresa}, transaccion);
            console.log("ExistenciasBodegasLotesFv >>>>>>>>> ",ExistenciasBodegasLotesFv);
            if (ExistenciasBodegasLotesFv.length <= 0) { throw { msg: `Error no se encuentra el lote: ${producto.lote} del producto: ${producto.codigo_producto} con fecha de vencimiento: ${producto.fecha_vencimiento}`}};

            resta = (ExistenciasBodegasLotesFv[0].existencia_actual - producto.cantidad);
            if (resta<0) { throw { msg: `Error al actualizar las existencias de los lotes por que no pueden ser menores a 0 para el lote: ${producto.lote} del producto: ${producto.codigo_producto}`}};

            var existenciasBodegas = await this.E003Query.actualizarExistenciasBodegas({...producto, ...empresa}, transaccion);
            console.log("existenciasBodegas >>>>>>>>> ",existenciasBodegas);
            if (existenciasBodegas.length <= 0) { throw { msg: `Error no se encuentra existencias en bodega para el lote: ${producto.lote} del producto: ${producto.codigo_producto} con fecha de vencimiento: ${producto.fecha_vencimiento}`}};

            resta = (existenciasBodegas[0].existencia - producto.cantidad);

            if (resta < 0) { throw { msg: `Error al actualizar las existencias de bodega por que no pueden ser menores a 0 para el lote: ${producto.lote} del producto: ${producto.codigo_producto}`}};

        }
        return true;
    }
}
export default E003Helper;
