import Global from '../../../global_helpers/global.helpers';
import I012Query from './I012.query';
import documentosBodegasHelpers from '../documentosBodegas.helpers';


class I012Helper {

    Glb: Global;
    I012Query: I012Query;
    docBodHelpers: documentosBodegasHelpers;

    constructor() {
        this.Glb = new Global();
        this.I012Query= new I012Query();
        this.docBodHelpers = new documentosBodegasHelpers();

    }


    async eliminarItem(obj)
    {
        let trx = await this.I012Query.knex.transaction();

        try {

            var tablaUpdate;

            if (obj.tipoDocumento === 1) {
                tablaUpdate = "inv_facturas_agrupadas_despacho_d";
            } else if (obj.tipoDocumento === 0) {
                tablaUpdate = "inv_facturas_despacho_d";
            }


            var parametros = {
                item_id: obj.item_id,
                item_id_compras: obj.item_id_compras,
                doc_tmp_id: obj.doc_tmp_id,
                usuarioId: obj.usuarioId,
                cantidad: obj.cantidad,
                codigo_producto: obj.codigo_producto,
                fechaVencimiento: obj.fechaVencimiento,
                lote: obj.lote,
                numero_doc: obj.numero_doc,
                prefijo: obj.prefijo,
                tabla: tablaUpdate
            };
            
            let eliminarItem = await this.docBodHelpers.dsbsQry.eliminarItem(parametros,trx);
            let prestamoTmp = await this.I012Query.restarCantidadFacturaD(parametros,trx);

            // throw { msg: 'Forzadoooo.'};

            trx.commit();

            return true;

        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }

    }

    async crearDocumento(obj)
    {
        let trx = await this.I012Query.knex.transaction();
        try {

            var parametros = {};
            var tablaUpdate;

            if (obj.tipoDocumento === 1) {
                tablaUpdate = "inv_facturas_agrupadas_despacho";
            } else if (obj.tipoDocumento === 0) {
                tablaUpdate = "inv_facturas_despacho";
            }
            obj['docTempId'] = obj.doc_tmp_id;

            var _crearDocumento = await this.docBodHelpers._crearDocumento(obj,trx);

            parametros['empresaId'] = _crearDocumento.empresaId;
            parametros['prefijoDocumento'] = _crearDocumento.prefijoDocumento;
            parametros['numeracionDocumento'] = _crearDocumento.numeracionDocumento;
            parametros['tipo_id_tercero'] = obj.tipo_id_tercero;
            parametros['tercero_id'] = obj.tercero_id;
            parametros['prefijo_doc_cliente'] = obj.prefijo_doc_cliente;
            parametros['numero_doc_cliente'] = obj.numero_doc_cliente;
            parametros['docTmpId'] = obj.doc_tmp_id;
            parametros['valorTotalFactura'] = obj.valorTotalFactura;
            parametros['usuarioId'] = obj.usuarioId;
            parametros['tablaUpdate']= tablaUpdate;

            
            await this.docBodHelpers.dsbsQry.agregarMovimientoCliente(parametros, trx);
            await this.docBodHelpers.dsbsQry.updateCostoTotalDocumento(parametros, trx);
            var SaldoFactura = await this.I012Query.consultarSaldoFactura(parametros, trx);
            if (SaldoFactura.length > 0 && SaldoFactura[0].saldo < 0) {
                await this.I012Query.updateSaldoFactura(parametros, trx);
            }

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
                tipo_doc_bodega_id: 'I012',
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

    async agregarItem(obj)
    {
        let trx = await this.I012Query.knex.transaction();

        try {
            var tablaUpdate;
            
            if (obj.tipoDocumento === 1) {
                tablaUpdate = "inv_facturas_agrupadas_despacho_d";
            } else if (obj.tipoDocumento === 0) {
                tablaUpdate = "inv_facturas_despacho_d";
            }

            
            obj.tablaUpdate = tablaUpdate;

            let newDocTemp = await this.docBodHelpers.dsbsQry.isExistenciaEnBodegaDestino({...obj, codProducto: obj.codigo_producto},trx);
            
            await this.I012Query.agregarItem(obj, trx);
            await this.I012Query.updatefacturaD(obj, trx);

      
            // throw { msg: 'Forzadoooo.'};
            trx.commit();
            return obj.doc_tmp_id;

            
        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

    async newDocTemporal(obj )
    {
        var trx = await this.I012Query.knex.transaction();
        try {

            obj.bodegasDocId = obj.bodegas_doc_id;
            let newDocTemp = await this.docBodHelpers.dsbsQry.newDocTemp(obj,trx);
            if (newDocTemp.length == 0) { throw { msg: 'no se guardo el temporal'}};

            obj.doc_tmp_id=newDocTemp[0].doc_tmp_id;

            
            await this.I012Query.generarMovimientoDevolucionClienteTmp(obj, trx);

            // throw { msg: 'Forzadoooo.'};
            trx.commit();
            return obj.doc_tmp_id;

        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

    async eliminarGetDocTemporal(obj){

        var trx = await this.I012Query.knex.transaction();
        try {

            var tablaUpdate;

            if (obj.tipoDocumento === 1) {
                tablaUpdate = "inv_facturas_agrupadas_despacho_d";
            } else if (obj.tipoDocumento === 0) {
                tablaUpdate = "inv_facturas_despacho_d";
            }
            
            obj.tabla = tablaUpdate

            let deleteDTemporal = await this.docBodHelpers.dsbsQry.eliminarDocumentoTemporal_d(obj,trx);
            let deleteTemporal = await this.docBodHelpers.dsbsQry.deleteDocumentoTemporal(obj,trx);
            await this.__updateMovimiento(obj,trx);

            trx.commit();
            return obj.doc_tmp_id;
        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }
    }

    async __updateMovimiento(obj, transaccion =null)
    {
        var productos = obj.listado;
        
        for (const producto of productos) {
            let prestamoTmp = await this.I012Query.restarCantidadFacturaD({...obj,item_id_compras:producto.item_id_compras, cantidad: producto.cantidad },transaccion);
        }
        return true;
     
    }
}

export default I012Helper;
