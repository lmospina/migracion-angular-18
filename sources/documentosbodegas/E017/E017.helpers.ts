import Global from '../../../global_helpers/global.helpers';
import documentosBodegasHelpers from '../documentosBodegas.helpers';
import E017Query from './E017.query';


class E017Helper {

    Glb: Global;
    E017Query: E017Query;
    docBodHelpers: documentosBodegasHelpers;
    constructor() {
        this.Glb = new Global();
        this.E017Query = new E017Query();
        this.docBodHelpers = new documentosBodegasHelpers();
    }

    async agregarItem(obj)
    {
        let trx = await this.E017Query.knex.transaction();
        
        try {

            let existe_producto = await this.docBodHelpers.consultarItem({...obj, lote:{lote: obj.lote, fecha_vencimiento: obj.fecha_vencimiento}});
            console.log("existe_producto >>> ", existe_producto);
            if (existe_producto.payload.rows.length > 0) { throw { msg: `El producto ${obj.codigo_producto}  ya se encuentra registrado en el documento de traslado.` } };

            let agregar_item = await this.E017Query.agregarItem(obj);

            trx.commit();

            return true

        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }

    }

    async newDocTemporal(obj) {
        let trx = await this.E017Query.knex.transaction();

        try {
            if (!('bodega_seleccionada' in obj) || obj.bodega_seleccionada.length == 0) {
                throw { msg: 'La bodega NO esta definida.' };
            }

            obj.bodegasDocId = obj.bodegas_doc_id;
            let newDocTemp = await this.docBodHelpers.dsbsQry.newDocTemp(obj,trx);
            if (newDocTemp.length == 0) { throw { msg: 'no se guardo el temporal'}};
            console.log("newDocTemp >>>>>>>>>>> ", newDocTemp);

            obj.doc_tmp_id=newDocTemp[0].doc_tmp_id;

            


            
            let insertar_bodegas_movimiento_Tmp = await this.E017Query.insertarBodegasMovimientoTmp(obj,trx);

            var parametros = {
                usuarioId: obj.usuarioId,
                doc_tmp_id: obj.doc_tmp_id,
                farmacia_id: obj.bodega_seleccionada.empresa_id,
                centro_utilidad: obj.bodega_seleccionada.centro_utilidad,
                bodega: obj.bodega_seleccionada.bodega
            }
            let insertar_traslado_farmacia_Tmp = await this.E017Query.insertarTrasladoFarmaciaTmp(parametros,trx);

            trx.commit();

            return obj.doc_tmp_id;

        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

    async crearDocumento(obj)
    {
        let trx = await this.E017Query.knex.transaction();
        console.log("veamos el obj de crearDocumento >>>>>>>>>>>>>>>>>> ", obj);

        try {
            var parametros = {};

            obj['docTempId'] = obj.docTmpId;

            var _crearDocumento = await this.docBodHelpers._crearDocumento(obj, trx);
            console.log("\n\n\n\n\n _crearDocumento >>>>>>>>>>>>>>>>>> ", _crearDocumento);

            parametros['empresaId'] = _crearDocumento.empresaId;
            parametros['prefijoDocumento'] = _crearDocumento.prefijoDocumento;
            parametros['numeracionDocumento'] = _crearDocumento.numeracionDocumento;
            parametros['docTmpId'] = obj.docTmpId;
            parametros['empresa_envia']= obj.empresaId;
            parametros['bodega_destino'] = obj.bodega_seleccionada;
            parametros['sw_estado']='1';
            parametros['usuarioId'] = obj.usuarioId;

            let agregar_movimiento_traslado_farmacia = await this.E017Query.agregarMovimientoTrasladoFarmacia(parametros,trx);
            let eliminar_movimiento_traslado_farmacia = await this.E017Query.eliminarMovimientoTrasladoFarmacia(parametros,trx);
            let eliminar_documento_temporal_d = await this.E017Query.eliminarDocumentoTemporal_d(parametros,trx);
            let eliminar_documento_temporal = await this.E017Query.eliminarDocumentoTemporal(parametros,trx);
            
            // throw { msg: 'Forzadoooo.' };

            trx.commit();

            var objDoc =
            {
                empresa_id: _crearDocumento.empresaId,
                prefijo: _crearDocumento.prefijoDocumento,
                numero: _crearDocumento.numeracionDocumento,
                tipo_doc_bodega_id: 'E017',
            }
            var pdf = await this.docBodHelpers.generarPDfDocumentoBodega(objDoc);
           
            console.log("doc >>>>>>>>>>> ",pdf);
            return pdf.payload;
            
        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }

    }

    


}
export default E017Helper;