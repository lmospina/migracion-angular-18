import Global from '../../../global_helpers/global.helpers'
import { glob } from '../../../global_helpers/glob'
import I011Query from './I011.query'
import documentosBodegasHelpers from '../documentosBodegas.helpers'
import documentosBodegasQuery from '../documentosBodegas.query'

class I011Helper {

    Glb: Global
    I011Query: I011Query
    // dbHelper: documentosBodegasHelpers
    
    constructor() {
        this.Glb = new Global()
        this.I011Query= new I011Query()
        // this.dbHelper = new documentosBodegasHelpers()
    }

    dcbQry(): documentosBodegasQuery { return new documentosBodegasQuery() }
    dcbHlp(): documentosBodegasHelpers { return new documentosBodegasHelpers() }

    async eliminarGetDocTemporal(obj:any, trxn = null){
        let trx = trxn ? trxn : await this.I011Query.knex.transaction()
        glob.trx = trx

        let parametros = {
            docTmpId: obj.doc_tmp_id,
            numero: obj.numero,
            prefijo: obj.prefijo,
            cantidad: 0,
            usuarioId: obj.usuarioId,
            listado: obj.listado
        }

        await this.I011Query.eliminarDocumentoTemporal_d(parametros, trx)

        await this.I011Query.eliminarDocumentoTemporal(parametros, trx)

        await this.I011Query.eliminarMovimientoDevolucionFarmacia(parametros, trx)

        await this.I011Query.updateAllMovimientoD(parametros, trx)

        // if(!trxn) trx.rollback()
        if(!trxn) trx.commit()
        
        return parametros
    }

    async newDocTemporal(obj:any, trxn = null){
        let trx = trxn ? trxn : await this.I011Query.knex.transaction()
        glob.trx = trx
        let dcbQry:documentosBodegasQuery = this.dcbQry()
        let args = obj
        let usuarioId = obj.usuarioId
        let empresaId = args.empresaId
        let centroUtilidad = args.centroUtilidadId
        let bodega = args.bodegaId
        let prefijo = 'EDB'
        let bodega_doc_id = args.bodega_doc_id
        let empresa_envia = args.empresa_envia
        let numero = args.numero_doc
        let abreviatura = args.abreviatura
        let observacion = args.observacion

        let doc_tmp_id = await dcbQry.obtenerIdentificadorMovimientoTemporal()

        await dcbQry.ingresarMovimientoBodegaTemporal(doc_tmp_id, usuarioId, bodega_doc_id, observacion, trx)

        await this.I011Query.modificarIngresoDevolucionTmp({doc_tmp_id: doc_tmp_id, abreviatura: abreviatura}, trx)

        let parametros1 = {
            prefijo: prefijo,
            numeracionDocumento: numero,
            empresa_envia: empresa_envia,
            usuario_id: usuarioId,
            doc_tmp_id: doc_tmp_id
        }
        await this.I011Query.generarMovimientoDevolucionFarmaciaTmp(parametros1, trx)
        let parametros2 = {
            prefijo: prefijo,
            numero: numero,
            empresa_envia: empresa_envia,
            empresaId: empresaId,
            centroUtilidad: centroUtilidad,
            bodega: bodega,
            usuarioId: usuarioId,
            doc_tmp_id: doc_tmp_id
        }
        await this.I011Query.agregarDocumentoVerificacionTmp(parametros2, trx)

        // if(!trxn) trx.rollback()
        if(!trxn) trx.commit()

        return {doc_tmp_id}
    }

    async agregarItem(obj:any, trxn = null){
        let trx = trxn ? trxn : await this.I011Query.knex.transaction()
        glob.trx = trx
        let dcbQry:documentosBodegasQuery = this.dcbQry()
        var args = obj
        var usuarioId = obj.usuarioId

        var parametros = {
            empresaId: args.empresaId,
            centroUtilidad: args.centroUtilidadId,
            centroUtilidadId: args.centroUtilidadId,
            bodega: args.bodegaId,
            bodegaId: args.bodegaId,
            codigoProducto: args.codigoProducto,
            codProducto: args.codigoProducto,
            cantidad: args.cantidad,
            lote: args.lote,
            fechaVencimiento: args.fechaVencimiento,
            docTmpId: args.docTmpId,
            usuarioId: usuarioId,
            empresa_envia: args.empresa_envia,
            prefijo: 'EDB',
            numero: args.numero_doc,
            movimiento_id: args.item_id,
            novedad_id: args.novedadId,
            total_costo: args.total_costo,
            novedad_anexa: args.novedadAnexa,
            item_id: null
        };

        let result = await dcbQry.isExistenciaEnBodegaDestino(parametros)

        if (result.length > 0) {
            let result = await this.I011Query.agregarItem(parametros, trx)
            parametros.item_id = result[0].item_id

            await this.I011Query.agregarMovimientoDevolucionFarmaciaTmpD(parametros, trx)
            
            await this.I011Query.agregarDocumentoVerificacionTmpD(parametros, trx)

            await this.I011Query.updateMovimientoD(parametros, trx)

            // if(!trxn) trx.rollback()
            if(!trxn) trx.commit()

        }else{
            throw {msg: "El producto " + parametros.codigoProducto + " no se encuentra en bodegas_existencias."}
        }
    }

    async eliminarItem(obj:any, trxn = null){
        let trx = trxn ? trxn : await this.I011Query.knex.transaction()
        glob.trx = trx

        let args = obj

        var parametros = {
            item_id: args.item_id,
            docTmpId: args.docTmpId,
            lote: args.lote,
            cantidad: args.cantidad,
            movimiento_id: args.movimiento_id,
            usuarioId: args.usuarioId
        }

        await this.I011Query.eliminarItem(parametros, trx)

        await this.I011Query.eliminarItemMovimientoDevolucionFarmacia(parametros, trx)

        await this.I011Query.restarCantidadMovimientoD(parametros, trx)

        // if(!trxn) trx.rollback()
        if(!trxn) trx.commit()
    }

    async crearDocumento(obj:any, trxn = null){
        let trx = trxn ? trxn : await this.I011Query.knex.transaction()
        glob.trx = trx
        let dcbHlp:documentosBodegasHelpers = this.dcbHlp()
        let args = obj
        let usuarioId
        let datoSeleccion = args.datoSeleccion
        let parametros = {}
        let docTmpId = args.docTmpId
        let cabecera = []
        let detallea = []
        obj['docTempId'] = obj.doc_tmp_id

        let _crearDocumento = await dcbHlp._crearDocumento(obj, trx);

        parametros['empresaId'] = _crearDocumento.empresaId; //getDoc
        parametros['empresa_id'] = _crearDocumento.empresaId; //creacion_documento
        parametros['prefijoDocumento'] = _crearDocumento.prefijoDocumento; //creacion_documento
        parametros['numeracionDocumento'] = _crearDocumento.numeracionDocumento; //creacion_documento
        parametros['numero_doc'] = args.numero_doc; //creacion_documento
        parametros['prefijo_doc'] = args.prefijo_doc; //creacion_documento
        parametros['empresa_envia'] = args.empresa_envia; //creacion_documento
        parametros['docTmpId'] = args.docTmpId; // eliminarDocumentoTemporal 
        parametros['usuario_id'] = usuarioId;
        parametros['usuarioId'] = usuarioId;

        await this.I011Query.agregarMovimientoFarmacia(parametros, trx)

        if (datoSeleccion === 0) {
            // return G.Q.nfcall(that.m_i011.creacion_documento, parametros, transaccion);
        } else {
            // return 0;
        }

        if(!trxn) trx.rollback()
        // if(!trxn) trx.commit()
    }

    async creacion_documento(parametros, transaccion){
        
    }

}
export default I011Helper