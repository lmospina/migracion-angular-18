import Global from '../../../global_helpers/global.helpers';
import I014Query from './I014.query';
import documentosBodegasHelpers from '../documentosBodegas.helpers';

class I014Helper {


    Glb: Global;
    I014Query: I014Query;
    docBodHelpers: documentosBodegasHelpers;

    constructor() {
        this.Glb = new Global();
        this.I014Query= new I014Query();
        this.docBodHelpers = new documentosBodegasHelpers();

    }

    async newDocTemporal(obj )
    {
        var trx = await this.I014Query.knex.transaction();
        try {

            obj.bodegasDocId = obj.bodegas_doc_id;
            let newDocTemp = await this.docBodHelpers.dsbsQry.newDocTemp(obj,trx);
            if (newDocTemp.length == 0) { throw { msg: 'no se guardo el temporal'}};

            obj.doc_tmp_id=newDocTemp[0].doc_tmp_id;

            
            await this.I014Query.modificarDevolucionFacturaTmp(obj, trx);
            await this.I014Query.generarMovimientoDevolucionClienteTmp(obj, trx);
            await this.I014Query.insertarProductosDevolucionAutomaticamente(obj, trx);

            // throw { msg: 'Forzadoooo.'};
            trx.commit();
            return obj.doc_tmp_id;

        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

    async eliminarGetDocTemporal(obj)
    {
        var trx = await this.I014Query.knex.transaction();
        try {

            await this.docBodHelpers.dsbsQry.eliminarDocumentoTemporal_d(obj,trx);
            await this.docBodHelpers.dsbsQry.deleteDocumentoTemporal(obj,trx);

            // throw { msg: 'Forzadoooo.'};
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
        var trx = await this.I014Query.knex.transaction();
        try {
            var parametros = {};
            var tablaUpdate;

            if (obj.tipoDocumento === 1) {
                tablaUpdate = "inv_facturas_agrupadas_despacho";
            } else if (obj.tipoDocumento === 0) {
                tablaUpdate = "inv_facturas_despacho";
            }

            obj['docTempId'] = obj.doc_tmp_id;
            parametros['tablaUpdate'] = tablaUpdate;


            var estadoRemision = await this.I014Query.consultarEstadoRemision(obj, trx);
            if (estadoRemision.length != 1) { throw { msg: 'Fallo: El despacho ya se encuentra facturado o el EFC devuelto' }; }

            var _crearDocumento = await this.docBodHelpers._crearDocumento(obj, trx);

            parametros['empresaId'] = _crearDocumento.empresaId;
            parametros['prefijoDocumento'] = _crearDocumento.prefijoDocumento;
            parametros['numeracionDocumento'] = _crearDocumento.numeracionDocumento;
            parametros['tipo_id_tercero'] = obj.tipo_id_tercero;
            parametros['tercero_id'] = obj.tercero_id;
            parametros['prefijo_doc_cliente'] = obj.prefijo_doc_cliente;
            parametros['numero_doc_cliente'] = obj.numero_doc_cliente;
            parametros['docTmpId'] = obj.doc_tmp_id;
            parametros['doc_tmp_id'] = obj.doc_tmp_id;
            parametros['valorTotal'] = obj.valor_total;
            parametros['valorTotalFactura'] = obj.valor_total;
            parametros['usuarioId'] = obj.usuarioId;


            await this.docBodHelpers.dsbsQry.agregarMovimientoCliente(parametros, trx);
            await this.docBodHelpers.dsbsQry.updateCostoTotalDocumento(parametros, trx);

            await this.I014Query.updateEstadoDocumentoDepacho(parametros, trx);

            await this.docBodHelpers.dsbsQry.eliminarMovimientoDevolucionCliente(parametros, trx);
            await this.docBodHelpers.dsbsQry.eliminarDocumentoTemporal_d(parametros, trx);
            await this.docBodHelpers.dsbsQry.eliminarDocumentoTemporal(parametros, trx);


            // throw { msg: 'Forzadoooo.'};
            trx.commit();


            var objDoc =
            {
                empresa_id: _crearDocumento.empresaId,
                prefijo: _crearDocumento.prefijoDocumento,
                numero: _crearDocumento.numeracionDocumento,
                tipo_doc_bodega_id: 'I014',
                tipo_id_tercero: obj.tipo_id_tercero,
                tercero_id: obj.tercero_id,
                numero_doc_cliente: obj.numero_doc_cliente,
                prefijo_doc_cliente: obj.prefijo_doc_cliente,
            }
            
            var pdf = await this.docBodHelpers.generarPDfDocumentoBodega(objDoc);
            return pdf.payload;

        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }


}
export default I014Helper;
