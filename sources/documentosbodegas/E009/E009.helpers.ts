import Global from '../../../global_helpers/global.helpers';
import documentosBodegasHelpers from '../documentosBodegas.helpers';
import E009Query from './E009.query';

class E009Helper {

    Glb: Global;
    E009Query: E009Query;
    docBodHelpers: documentosBodegasHelpers;

    constructor() {
        this.Glb = new Global();
        this.E009Query= new E009Query();
        this.docBodHelpers = new documentosBodegasHelpers();

    }

    async newDocTemporal(obj) {

        let trx = await this.E009Query.knex.transaction();

        try {
            obj.bodegasDocId = obj.bodegas_doc_id;
            let newDocTemp = await this.docBodHelpers.dsbsQry.newDocTemp(obj,trx);
            if (newDocTemp.length == 0) { throw { msg: 'no se guardo el temporal'}};
            console.log("newDocTemp >>>>>>>>>>> ", newDocTemp);

            obj.doc_tmp_id=newDocTemp[0].doc_tmp_id;
            let movimientoDevolucionTmp = await this.E009Query.insertarBodegasMovimientoDevolucionTmp(obj,trx);
            console.log("ovimientoDevolucionTmp >>>>>> ", movimientoDevolucionTmp);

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
        // let trx = await this.E009Query.knex.transaction();
        try {

            let existenciaEnBodegaDestino = await this.docBodHelpers.dsbsQry.isExistenciaEnBodegaDestino({...obj, codProducto:obj.codigo_producto});
            if (existenciaEnBodegaDestino.length == 0) { throw { msg: `El producto ${obj.codigo_producto} no se encuentra en bodegas_existencias.`}};

            // let existeItem = await this.E009Query.consultarItem(obj,trx);
            let existeItem = await this.E009Query.consultarItem(obj);
            console.log("existeItem >>>>>>> ", existeItem);
            if (existeItem.length > 0) { throw { msg: `El producto  ${obj.codigo_producto} ya se encuentra registrado en el documento de devolucion.`}};

            // let agregarItem = await this.E009Query.agregarItem(obj,trx);
            let agregarItem = await this.E009Query.agregarItem(obj);

            // trx.commit();
            return true;
        } catch (error) {
            // trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }

    }

    async crearDocumento(obj)
    {
        let trx = await this.E009Query.knex.transaction();
        try {
            var parametros = {};
            var ExistenciasBodegasLotesFv = await this.__validarExistencias(obj, obj.productos, trx)

            obj['docTempId'] = obj.docTmpId;
            var _crearDocumento = await this.docBodHelpers._crearDocumento(obj,trx);
            console.log("\n\n\n\n\n _crearDocumento >>>>>>>>>>>>>>>>>> ", _crearDocumento);

            parametros['empresaId'] = _crearDocumento.empresaId;
            parametros['prefijoDocumento'] = _crearDocumento.prefijoDocumento;
            parametros['numeracionDocumento'] = _crearDocumento.numeracionDocumento;
            parametros['numero_doc'] = obj.docTmpId;
            parametros['bodega_destino'] = obj.bodega_seleccionada;
            parametros['docTmpId'] = obj.docTmpId;
            parametros['doc_tmp_id'] = obj.docTmpId;
            parametros['usuarioId'] = obj.usuarioId;

            console.log("veamos el parametros>>> ", parametros);


            let detalleDevolucion = await this.E009Query.consultarDetalleDevolucion(parametros,trx);

            await this.E009Query.modificarDocumentoDevolucion(parametros,trx);
            await this.E009Query.eliminarDocumentoTemporal_d(parametros,trx);
            await this.E009Query.eliminarDocumentoTemporal(parametros,trx);

            // throw { msg: 'Forzadoooo.'};
            trx.commit();

            var objDoc =
            {
                empresa_id: _crearDocumento.empresaId,
                empresaId: _crearDocumento.empresaId,
                prefijo: _crearDocumento.prefijoDocumento,
                numero: _crearDocumento.numeracionDocumento,
                tipo_doc_bodega_id: 'E009'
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
    async __validarExistencias(obj, listProducto, transaccion = null)
    {
        var resta = 0;
        var empresa = {
            empresaId: obj.empresaId,
            centroUtilidadId: obj.centroUtilidadId,
            bodegaId: obj.bodegaId,
        }

        for (const producto of listProducto) {
            var ExistenciasBodegasLotesFv = await this.E009Query.actualizarExistenciasBodegasLotesFv({...producto, ...empresa}, transaccion);
            console.log("ExistenciasBodegasLotesFv >>>>>>>>> ",ExistenciasBodegasLotesFv);
            if (ExistenciasBodegasLotesFv.length <= 0) { throw { msg: `Error no se encuentra el lote: ${producto.lote} del producto: ${producto.codigo_producto} con fecha de vencimiento: ${producto.fecha_vencimiento}`}};

            resta = (ExistenciasBodegasLotesFv[0].existencia_actual - producto.cantidad);
            if (resta<0) { throw { msg: `Error al actualizar las existencias de los lotes por que no pueden ser menores a 0 para el lote: ${producto.lote} del producto: ${producto.codigo_producto}`}};

            var existenciasBodegas = await this.E009Query.actualizarExistenciasBodegas({...producto, ...empresa}, transaccion);
            console.log("existenciasBodegas >>>>>>>>> ",existenciasBodegas);
            if (existenciasBodegas.length <= 0) { throw { msg: `Error no se encuentra existencias en bodega para el lote: ${producto.lote} del producto: ${producto.codigo_producto} con fecha de vencimiento: ${producto.fecha_vencimiento}`}};

            resta = (existenciasBodegas[0].existencia - producto.cantidad);

            if (resta < 0) { throw { msg: `Error al actualizar las existencias de bodega por que no pueden ser menores a 0 para el lote: ${producto.lote} del producto: ${producto.codigo_producto}`}};

        }
        return true;
    }
}
export default E009Helper;
