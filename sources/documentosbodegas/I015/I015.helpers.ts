import Global from '../../../global_helpers/global.helpers';
import I015Query from './I015.query';
import documentosBodegasHelpers from '../documentosBodegas.helpers';

class I015Helper {


    Glb: Global;
    I015Query: I015Query;
    docBodHelpers: documentosBodegasHelpers;

    constructor() {
        this.Glb = new Global();
        this.I015Query= new I015Query();
        this.docBodHelpers = new documentosBodegasHelpers();

    }

    async guardarNewDocTmp(obj)
    {
        let trx = await this.Glb.crearTrx();
        try {

            var tmp_doc_tmp_id = await this.docBodHelpers.dsbsQry.newDocTemp({observacion: obj.observacion,usuarioId: obj.usuarioId,bodegasDocId: obj.bodega_doc_id}, trx);
            if(tmp_doc_tmp_id[0].length==0) throw { msg: 'Error, no se encontro el id del telporal del movimiento' };
            var doc_tmp_id = tmp_doc_tmp_id[0].doc_tmp_id;

            var paramteros = {
                doc_tmp_id,
                usuarioId: obj.usuarioId,
                farmacia_id: obj.empresaId,
                prefijo: obj.prefijo_documento,
                numero: obj.numero_documento,
            }
            await this.I015Query.insertarTrasladoFarmaciaTmp(paramteros, trx)
            trx.commit();
            return {doc_tmp_id};
        } catch (error) {
            console.log("error en guardarNewDocTmp ", error);
            trx.rollback()
            throw error
        }
    }

    async guardarProductoTmp (obj)
    {
        let trx = await this.Glb.crearTrx();
        try {

            if (obj. cantidad<obj. cantidad_enviada) throw { msg: 'la cantidad ingresada no puede ser mayor a la cantidad disponible!' };


            var item = await this.docBodHelpers.dsbsQry.consultarItem({...obj, lote: {
                lote: obj.lote,
                fecha_vencimiento: obj.fechaVencimiento
            }})
            // rows
            // if(item.rows?.length==0) throw { msg: 'Error, no se encontro el id del telporal del movimiento' };

            var obj_producto = {
                empresa_id: obj.empresaId,
                centro_utilidad: obj.centroUtilidadId,
                bodega: obj.bodegaId,
                codigo_producto: obj.codigo_producto,
                doc_tmp_id: obj.doc_tmp_id,
                cantidad: obj.cantidad_enviada,
                fecha_vencimiento: obj.fechaVencimiento,
                lote: obj.lote,
                usuario_id: obj.usuarioId,
                item_id_compras: obj.item_id,
                total_costo: obj.total_costo,
            }
            
            if (item.rows.length > 0) {
                await this.I015Query.modificarAgregarItem(obj, trx);
            } else {
                await this.docBodHelpers.dsbsQry.ingresarBodegaMovimientoTmpProductosAutomatico(obj_producto, trx);
            }

            await this.I015Query.updateMovimientoD(obj,0, trx);

            trx.commit();
            return true;

        } catch (error) {
            console.log("error en guardarProductoTmp ", error);
            trx.rollback()
            throw error
        }

    }

    async eliminarItem(obj)
    {
        let trx = await this.Glb.crearTrx();
        try {

            await this.docBodHelpers.dsbsQry.eliminarItem(obj, trx);
            await this.I015Query.updateMovimientoD(obj, 1, trx);
            
            trx.commit();
            return true;
        } catch (error) {
            console.log("error en eliminarItem ", error);
            trx.rollback()
            throw error
        }
    }
    
    async eliminarGetDocTemporal(obj)
    {
        let trx = await this.Glb.crearTrx();
        try {

            var productosValidados = await this.I015Query.listarProductosValidados(obj);
            console.log("obj eliminarGetDocTemporal >>>>>>>>>> ", obj);

            obj['productosValidados'] = productosValidados

            
            
            await this.docBodHelpers.dsbsQry.eliminarDocumentoTemporal_d(obj, trx);
            await this.I015Query.eliminarDocumentoTrasladoFarmaciaTemporal(obj, trx);
            await this.docBodHelpers.dsbsQry.eliminarDocumentoTemporal({...obj, docTmpId: obj.doc_tmp_id}, trx);
            await this.I015Query.actualizarEstadoTraslado({...obj, bodega_origen: 'FD', sw_estado: 1 }, trx);
            await this.I015Query.restarCantidadMovimientoD(obj, trx);
            // await this.I015Query.updateMovimientoD(obj, trx);

            // throw { msg: 'ALV!!!!!!!!!!!!!!!!! ' };
            trx.commit();
            return true;
        } catch (error) {
            console.log("error en eliminarItem ", error);
            trx.rollback()
            throw error
        }
    }
    
    async crearDocumento(obj)
    {
        let trx = await this.Glb.crearTrx();
        try {

            // _crearDocumento
            var crearDoc = await this.docBodHelpers._crearDocumento({ ...obj, docTempId: obj.doc_tmp_id }, trx);

            obj['prefijoDocumento'] = crearDoc.prefijoDocumento;
            obj['numeracionDocumento'] = crearDoc.numeracionDocumento;

            await this.I015Query.agregarMovimientoIngresoTrasladoFarmacia({ ...obj, empresaId: crearDoc.empresaId }, trx);
            await this.I015Query.actualizarEstadoTraslado({ ...obj, bodega_origen: obj.bodega_origen['empresa_id'] }, trx);
            await this.I015Query.eliminarDocumentoTrasladoFarmaciaTemporal(obj, trx);
            await this.docBodHelpers.dsbsQry.eliminarDetalleMovimientoBodegaTemporal(obj.doc_tmp_id, obj.usuarioId, trx);
            await this.docBodHelpers.dsbsQry.eliminarMovimientoBodegaTemporal(obj.doc_tmp_id, obj.usuarioId, trx);

            trx.commit();
            var obj_pdf = {
                empresaId: obj.empresaId,
                prefijo: crearDoc.prefijoDocumento,
                numero: crearDoc.numeracionDocumento,
                tipo_doc_bodega_id: 'I015',
                numero_doc_cliente: obj.numero_documento,
                prefijo_doc_cliente: obj.prefijo_documento,

            }

            var response = await this.docBodHelpers.generarPDfDocumentoBodega(obj_pdf);

            return response.payload;
        } catch (error) {
            console.log("error en crear el documento ", error);
            trx.rollback()
            throw error
        }
    }

    

}
export default I015Helper;
