import Global from '../../../global_helpers/global.helpers'
import { glob } from '../../../global_helpers/glob'
import T001Query from './T001.query'
import authenticationQuery from '../../authentication/authentication.query'
import documentosBodegasQuery from '../documentosBodegas.query'

class I011Helper {

    Glb: Global
    T001Query: T001Query

    constructor() {
        this.Glb = new Global()
        this.T001Query= new T001Query()
    }

    dcbQry(): documentosBodegasQuery { return new documentosBodegasQuery() }
    athQry(): authenticationQuery { return new authenticationQuery() }

    async obtenerCentrosUtilidadEmpresa(obj){
        let athQry:authenticationQuery = this.athQry()
        let result = await athQry.obtenerCentrosUtilidadEmpresa(obj.empresaId)
        return result.rows
    }

    async obtenerBodegasEmpresaCentroUtilidad(obj){
        
        const empresa_id = obj['empresaId'];
        const centro_utilidad_id = obj['centroUtilidadId'];
        const login_id = obj['login_id'] || obj['usuarioId'];
        const empresa_id_perfil = obj['empresa_id_perfil'] || obj['empresaId'];

        let athQry:authenticationQuery = this.athQry()
        let result = await athQry.obtenerBodegasEmpresaCentroUtilidad(empresa_id, centro_utilidad_id, login_id, empresa_id_perfil)
        return result.rows
    }
    
    async isExistenciaEnBodegaDestino(parametros){
        
        let dcbQry:documentosBodegasQuery = this.dcbQry()

        let obj = {
            codProducto: parametros.codProducto,
            empresaId: parametros.empresaId,
            centroUtilidadId: parametros.centro,
            bodegaId: parametros.bodega,
        }

        await dcbQry.isExistenciaEnBodegaDestino(obj)

        return 
    }

    async newDocTemporal(obj, trxn = null){
        // let trx = trxn ? trxn : await this.T001Query.knex.transaction()
        // glob.trx = trx
        let trx = await this.Glb.crearTrx(trxn);
        let dcbQry:documentosBodegasQuery = this.dcbQry()
        
        let resultDocTmp = await dcbQry.newDocTemp(obj, trx)

        let parametros = {
            docTmpId: resultDocTmp[0].doc_tmp_id,
            usuarioId: obj.usuarioId            
        }

        let translado = await dcbQry.isBodegaDestino(parametros)

        if (translado.length == 0) {
            let parametros2 = {
                usuarioId: obj.usuarioId,
                docTempId: resultDocTmp[0].doc_tmp_id,
                empresaId: obj.empresaId,
                centroUtilidadId: obj.centroUtilidadId,
                bodegaId: obj.bodegaId,
                centroSeleccionado: obj.centroSeleccionado,
                bodegaSeleccionada: obj.bodegaSeleccionada
            }

            await this.T001Query.newMovTranslado(parametros2, trx)
        }

        // if(!trxn) trx.rollback()
        if(!trxn) trx.commit()

        let result = await this.T001Query.GetDocTemporal(resultDocTmp[0].doc_tmp_id, obj.usuarioId)

        return result
    }

    async addItemDocTemporal(obj, trxn = null){
        // let trx = trxn ? trxn : await this.T001Query.knex.transaction()
        // glob.trx = trx
        let dcbQry:documentosBodegasQuery = this.dcbQry()

        let parametros = {
            codProducto: obj.producto.codigo_producto,
            empresaId: obj.empresaId,
            centroUtilidadId: obj.centroUtilidadId,
            bodegaId: obj.bodegaId,
        }

        await dcbQry.isExistenciaEnBodegaDestino(parametros)

        let parametros2 = {
            usuarioId: obj.usuarioId,
            docTmpId: obj.docTmpId,
            empresa: obj.empresaId,
            centroUtilidad: obj.centroUtilidadId,
            bodega: obj.bodegaId,
            codProducto: obj.producto.codigo_producto,
            cantidad: obj.producto.cantida_ingresada,
            porcentajeGravamen: obj.producto.porc_iva,
            totalCosto: obj.producto.cantida_ingresada * parseFloat(obj.producto.costo),
            fechaVencimiento: obj.producto.fecha_vencimiento,
            lote: obj.producto.lote,
            localProd: '',
            totalCostoPed: 0,
            valorUnitario: null,
        }

        console.log("parametros2 ------------------------- ", parametros2);
        

        await dcbQry.ingresarBodegaMovimientoTmpProducto(parametros2, trxn)

        // if(!trxn) trx.rollback()
        // if(!trxn) trx.commit()

        return
    }

    async actualizarProductoTemporal(obj, trxn = null){
        // let trx = trxn ? trxn : await this.T001Query.knex.transaction()
        // glob.trx = trx

        await this.T001Query.actualizarProductoTemporal(obj, trxn)

        // if(!trxn) trx.rollback()
        // if(!trxn) trx.commit()

        return 
    }

    async eliminarProductoTemporal(obj, trxn = null){
        // let trx = trxn ? trxn : await this.T001Query.knex.transaction()
        // glob.trx = trx

        let dcbQry:documentosBodegasQuery = this.dcbQry()

        await dcbQry.deleteProductoMovTem(obj, trxn)

        // if(!trxn) trx.rollback()
        // if(!trxn) trx.commit()

        return 
    }

    async eliminarDocumentoTemporal(obj, trxn = null){
        // let trx = trxn ? trxn : await this.T001Query.knex.transaction()
        // glob.trx = trx
        let trx = await this.Glb.crearTrx(trxn);

        await this.T001Query.eliminarProductosDocTemporal(obj, trx)

        await this.T001Query.eliminarMovTransladoTemporal(obj, trx)

        await this.T001Query.eliminarDocTemporal(obj, trx)

        // if(!trxn) trx.rollback()
        if(!trxn) trx.commit()

        return 
    }

    async crearDocumento(obj, trxn = null){
        console.log("crearDocumento obj -------------------------------- ", obj);
        
        
        let dcbQry:documentosBodegasQuery = this.dcbQry()

        let cabecera = await this.T001Query.GetDocTemporal(obj.docTempId, obj.usuarioId)
                
        let detalle = await this.T001Query.GetItemsDocTemporal(obj.docTempId, obj.usuarioId)
        
        await dcbQry.__obtenerNumeracionDocumento(obj.empresaId, cabecera[0].documento_id)
        // let trx = trxn ? trxn : await this.T001Query.knex.transaction()
        // glob.trx = trx
        let trx = await this.Glb.crearTrx(trxn);
        let numeracion = await dcbQry.__actualizarNumeracion(obj.empresaId, cabecera[0].documento_id, trx)

        await this.T001Query.crearDocumentoCabecera(cabecera[0], obj.prefijoDoc, numeracion.numeracion, obj.usuarioId, trx) 

        await this.T001Query.crearMovimientoTranslado(obj, numeracion.numeracion, trx)
        
        // if(!trxn) trx.rollback()
        if(!trxn) trx.commit()
        
        await this.crearDocumentoDetalle(cabecera[0], obj.docTempId, obj.usuarioId, obj.prefijoDoc, numeracion.numeracion)
        await this.eliminarDocumentoTemporal(obj)

        return { empresaId: obj.empresaId, prefijoDocumento: obj.prefijoDoc, numeracionDocumento: numeracion.numeracion, nombreUsuario: cabecera[0].nombre_usuario }
    }

    async crearDocumentoDetalle(cabecera, doc_tmp_id, usuario_id, prefijo_doc, numero_doc, trxn = null){
        // let trx = trxn ? trxn : await this.T001Query.knex.transaction()
        // glob.trx = trx

        await this.T001Query.crearDocumentoDetalle(cabecera, doc_tmp_id, usuario_id, prefijo_doc, numero_doc, trxn)

        // if(!trxn) trx.rollback()
        // if(!trxn) trx.commit()
    }

}
export default I011Helper