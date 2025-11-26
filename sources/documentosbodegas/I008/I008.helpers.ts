// import PlanillasDespachoQuery from './planillasDespacho.query';
import Error from '../../../global_helpers/error/error.helpers';
import Global from '../../../global_helpers/global.helpers';
import I008Query from './I008.query'
import { glob } from '../../../global_helpers/glob';
import documentosBodegasHelpers from '../documentosBodegas.helpers';
import documentosBodegasQuery from '../documentosBodegas.query';

class I008Helper {

    Glb: Global;
    I008Query: I008Query;
    // docBodHelpers: documentosBodegasHelpers;
    // docBodQry: documentosBodegasQuery;


    constructor() {
        this.Glb = new Global();
        this.I008Query = new I008Query();
    }

    docBodQry(): documentosBodegasQuery { return new documentosBodegasQuery() }
    docBodHelpers(): documentosBodegasHelpers { return new documentosBodegasHelpers() }

    async updateMovimiento(listado, parametros, index, transaccion) {

        const item = listado[index];

        if (!item) {
            return 0;
        }

        parametros.item_id_compras = item.item_id_compras;
        parametros.cantidad = item.cantidad;

        try {
            console.log("PARAMETROS DE ELIMINAR MOVIMIENTO.........", parametros)
            await this.I008Query.restarCantidadMovimientoD(parametros, transaccion);

            return this.updateMovimiento(listado, parametros, index + 1, transaccion);
        } catch (error) {
            console.log("error", error);
            throw error;
        }
    }

    async nuevoDocTemporal(obj: any) {
        let trx = await this.Glb.crearTrx();
        let tabla = ''
        let docBodQry: documentosBodegasQuery = this.docBodQry()
        try {

            let doc_tmp_id = await docBodQry.obtenerIdentificadorMovimientoTemporal()
            console.log("AQUI FALLA --------------------", doc_tmp_id)
            await docBodQry.ingresarMovimientoBodegaTemporal(doc_tmp_id, obj.usuarioId, obj.bodega_doc_id, obj.observacion, trx)

            if (obj.empresaId == '17') {
                tabla = 'inv_bodegas_movimiento_tmp_ingresosdespachos_cliente';
            } else {
                tabla = 'inv_bodegas_movimiento_tmp_ingresosdespachos_farmacia';
            }

            var args = {
                usuario_id: obj.usuarioId,
                doc_tmp_id: doc_tmp_id,
                empresa_id: obj.empresaEnvia,
                prefijo: obj.prefijo_documento_seleccionado,
                numero: obj.numero_documento_seleccionado,
                tabla: tabla
            };

            await this.I008Query.insertarIngresoDespachoTmp(args, trx)

            trx.commit();
            return doc_tmp_id;
        } catch (error) {
            trx.rollback();
            throw error;
        }
    }

    async agregarItem(obj: any) {
        let trx = await this.Glb.crearTrx();
        let docBodQry: documentosBodegasQuery = this.docBodQry()
        var resultado = {}
        try {

            let productosEnBodega = await docBodQry.isExistenciaEnBodegaDestino(obj, trx)
            console.log("PRODUCTOS EN BODEGA---------------->", productosEnBodega)
            if (productosEnBodega.length > 0) {

                let consultarItem = await this.I008Query.consultarItem(obj, trx)
                console.log("RESPUESTA DE consultarItem ---------------->", consultarItem)
                if (consultarItem.length > 0) {
                    await this.I008Query.modificarAgregarItem(obj, trx);
                } else {
                    await this.I008Query.agregarItem(obj, trx);
                }

                resultado = await this.I008Query.actualizarMovimientoD(obj, trx);
            } else {
                throw { msg: "El producto " + obj.codProducto + " no se encuentra en existencias_bodegas." };
            }

            trx.commit();
            return { msg: 'Producto agregado correctamente.', data: resultado };
        } catch (error) {
            trx.rollback();
            throw error;
        }
    }

    async eliminarItem(obj: any) {
        let trx = await this.Glb.crearTrx()
        try {

            await this.I008Query.eliminarItem(obj, trx)

            let resultado = await this.I008Query.restarCantidadMovimientoD(obj, trx)

            trx.commit();
            return { msg: 'Producto borrado correctamente.', data: resultado };
        } catch (error) {
            trx.rollback();
            throw error;
        }

    }

    async crearDocumento(obj: any) {
        let trx = await this.Glb.crearTrx()
        let docbHlp: documentosBodegasHelpers = this.docBodHelpers()
        let docBodQry: documentosBodegasQuery = this.docBodQry()
        var tabla;
        var modificacion;
        var tabla_1;
        var tabla_2;

        try {

            let _crearDocumento: any = await docbHlp._crearDocumento(obj, trx);

            if (obj.empresaId == '17') {
                tabla = 'inv_bodegas_movimiento_tmp_ingresosdespachos_cliente';
                tabla_1 = 'inv_bodegas_movimiento_ingresosdespachos_clientes';
                tabla_2 = 'inv_bodegas_movimiento_despachos_clientes';
                modificacion = 'factura_gener';
            } else {
                tabla = 'inv_bodegas_movimiento_tmp_ingresosdespachos_farmacia';
                tabla_1 = 'inv_bodegas_movimiento_ingresosdespachos_farmacias';
                tabla_2 = 'inv_bodegas_movimiento_despachos_farmacias';
                modificacion = 'sw_confirma';
            }

            obj.empresaId = _crearDocumento.empresaId;
            obj.prefijoDocumento = _crearDocumento.prefijoDocumento;
            obj.numeracionDocumento = _crearDocumento.numeracionDocumento;
            obj.tabla = tabla;
            obj.tabla_1 = tabla_1;
            obj.tabla_2 = tabla_2;
            obj.modificacion = modificacion;
            console.log("AQUI SE DEBEN BUSCAR LOS CAMPOS", _crearDocumento)

            let ingresoDespachoFarmacia: any = await this.I008Query.consultarMovimientoIngresoDespachoFarmacia(obj, trx)
            if (ingresoDespachoFarmacia.length > 0) {
                throw { msg: "EFC ya registrado." };
            }

            await this.I008Query.agregarMovimientoIngresoDespachoFarmacia(obj, trx)
            await this.I008Query.eliminarDocumentoIngresoDespachoTemporal(obj, trx)
            await docBodQry.eliminarDocumentoTemporal_d(obj, trx)
            await docBodQry.eliminarDocumentoTemporal(obj, trx)

            trx.commit();

            var objDoc = {
                empresa_id: _crearDocumento.empresaId,
                empresaId: _crearDocumento.empresaId,
                usuarioId: obj.usuarioId,
                serverUrl: obj.serverUrl,
                prefijo: _crearDocumento.prefijoDocumento,
                numero: _crearDocumento.numeracionDocumento,
                tipo_doc_bodega_id: 'I008',
            }

            let pdf = await docbHlp.generarPDfDocumentoBodega(objDoc)
            return { msg: 'Documento creado correctamente.', namePdf: pdf.payload.namePdf };
        } catch (error) {
            trx.rollback();
            throw error;
        }
    }

    async eliminarDocTmp(obj: any) {
        let docBodQry: documentosBodegasQuery = this.docBodQry()
        let trx = await this.Glb.crearTrx()
        var tabla = ''
        try {
            if (obj.empresaId === '17') {
                tabla = 'inv_bodegas_movimiento_tmp_ingresosdespachos_cliente';
            } else {
                tabla = 'inv_bodegas_movimiento_tmp_ingresosdespachos_farmacia';
            }

            obj.tabla = tabla

            await docBodQry.eliminarDocumentoTemporal_d(obj, trx)
            await this.I008Query.eliminarDocumentoIngresoDespachoTemporal(obj, trx)
            await docBodQry.eliminarDocumentoTemporal(obj, trx)
            await this.updateMovimiento(obj.listado, obj, 0, trx)

            trx.commit();
            return { msg: 'Documento eliminado correctamente.', data: obj };
        } catch (error) {
            trx.rollback();
            throw error;
        }

    }

    async consultarTrasladoPorDocumento(obj: any){
        var tabla = ''
        try {
            if (obj.empresaId === '17') {
                tabla = 'inv_bodegas_movimiento_tmp_ingresosdespachos_cliente';
            } else {
                tabla = 'inv_bodegas_movimiento_tmp_ingresosdespachos_farmacia';
            }

            obj.tabla = tabla

            let resultado = await this.I008Query.consultarTrasladoPorDocumento(obj)

            return resultado;
        } catch (error) {
            throw error;
        }
    }
}

export default I008Helper;
