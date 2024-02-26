import Global from '../../../global_helpers/global.helpers';
import documentosBodegasHelpers from '../documentosBodegas.helpers';
import I007Query from './I007.query';
import { differenceInDays, format } from 'date-fns';

class I007Helper {

    Glb: Global;
    I007Query: I007Query;
    docBodHelpers: documentosBodegasHelpers;
    constructor() {
        this.Glb = new Global();
        this.I007Query= new I007Query();
        this.docBodHelpers = new documentosBodegasHelpers();

    }

    async validarIngresoProveedor(obj)
    {
        var validacionFactura = await this.I007Query.validarFacturacionFactura(obj);
        console.log("validacionFactura >>> ", validacionFactura);
        if (validacionFactura.length > 0) { throw { msg: 'Ya se facturo esta factura, no se puede ingresar productos bonificados.'}};
        
        var validacionIngresoProveedor = await this.I007Query.validarIngresoProveedor(obj);
        if (validacionIngresoProveedor.length == 0) { throw { msg: 'El ingreso no pertenece al proveedor.'}};
       
        var validacionIngresoBonificadosExixtentes = await this.I007Query.validarIngresoBonificadosExixtentes(obj);
        if (validacionIngresoBonificadosExixtentes.length > 0 &&  
            (validacionIngresoBonificadosExixtentes[0].prefijo_bonificado != null &&
            validacionIngresoBonificadosExixtentes[0].numero_bonificado != null)
            ) { throw { msg: 'la factura ya cuenta con otros ingresos bonificados, no se puede agregar mas.'}};

        return true;
    }

    async crearDocumento(obj)
    {
        console.log("veamos el obj de cre >>>>>>>>>>>>>>>>>> ", obj);
        
        let trx = await this.I007Query.knex.transaction();

        try {

            var parametros = {};

            obj['docTempId'] = obj.docTmpId;
            console.log("\n\n\n\n\nveamos el obj X2 de cre >>>>>>>>>>>>>>>>>> ", obj);

            var _crearDocumento = await this.docBodHelpers._crearDocumento(obj,trx);
            console.log("\n\n\n\n\n _crearDocumento >>>>>>>>>>>>>>>>>> ", _crearDocumento);

            parametros['empresaId'] = _crearDocumento.empresaId;
            parametros['prefijoDocumento'] = _crearDocumento.prefijoDocumento;
            parametros['numeracionDocumento'] = _crearDocumento.numeracionDocumento;
            parametros['tipo_id_tercero'] =     obj.tipo_id_tercero;
            parametros['tercero_id'] = obj.tercero_id;
            parametros['tipo_prestamo_id'] = obj.prestamo_id
            parametros['tipo_movimiento'] = 'I';
            parametros['docTmpId'] = obj.docTmpId;
            parametros['usuarioId'] = obj.usuarioId;

            console.log("parametros ===:::::: ", parametros);

            if ('esBonificado' in obj && obj.esBonificado == true) {
                console.log("entramos en bonificacion!!!!!!!!!!!!!!!!!!");
                

                if (!('prefijoIngreso' in obj) || !('numeroIngreso' in obj)) { throw { msg: 'faltan campos de bonificacion'}}

                parametros['prefijoIngreso'] = obj.prefijoIngreso.descripcion;
                parametros['numeroIngreso'] = obj.numeroIngreso;

                await this.I007Query.actualizarCostoTotalBonificado(parametros,trx);
                await this.I007Query.actualizarRececionesParcialesIngreso(parametros,trx);
               var actualizarCostoUltimaCompra = await this.__actualizarCostoUltimaCompra(parametros,trx);

            }
            
            await this.I007Query.agregarMovimientoPrestamo(parametros,trx);
            await this.I007Query.eliminarPrestamoTemporal(parametros,trx);
            await this.I007Query.eliminarDocumentoTemporal_d(parametros,trx);
            await this.I007Query.eliminarDocumentoTemporal(parametros,trx);

            trx.commit();

            var objDoc =
            {
                empresa_id: _crearDocumento.empresaId,
                prefijo: _crearDocumento.prefijoDocumento,
                numero: _crearDocumento.numeracionDocumento,
                tipo_doc_bodega_id: 'I007',
                tipo_id_tercero: obj.tipo_id_tercero,
                tercero_id: obj.tercero_id,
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

    async __actualizarCostoUltimaCompra(obj, transaccion = null)
    {
        var productos = [];
        var doc = {
            prefijoDocumento: obj.prefijoDocumento,
            numeracionDocumento: obj.numeracionDocumento,
            empresaId: obj.empresaId,
        }

        var bonificados = await this.I007Query.consultar_Productos(doc,transaccion);
        productos['bonificados'] = bonificados;
        
        doc.prefijoDocumento = obj.prefijoIngreso;
        doc.numeracionDocumento = obj.numeroIngreso;

        var no_bonificados = await this.I007Query.consultar_Productos(doc,transaccion);
        productos['no_bonificados'] = no_bonificados;

        var productos_promediados = [];
        var i = 0;

        console.log("bonificados :::::::  ", bonificados);
        console.log("no_bonificados :::::::  ", no_bonificados);

        for (const boni of bonificados) {
            console.log("boni  >>> ", boni);
            var noBoni = no_bonificados.find(no_boni => no_boni.codigo_producto == boni.codigo_producto);

            console.log("encontramos el boni y noBoni >>> ", noBoni);
            if (noBoni != null && noBoni != undefined) {
                productos_promediados[i] = {
                    'codigo_producto': boni.codigo_producto,
                    'prefijoIngreso': noBoni.prefijo,
                    'numeroIngreso': noBoni.numero,
                    'prefijoBonificado': boni.prefijo,
                    'numeroBonificado': boni.numero,
                    'cantidad': parseInt(boni.cantidad) + parseInt(noBoni.cantidad),
                    'total_costo': noBoni.total_costo,
                    'promedio': (parseInt(noBoni.total_costo) / (parseInt(boni.cantidad) + parseInt(noBoni.cantidad))),
                    'empresa': boni.empresa_id
                }
                i++;
            } 
        }
        console.log("productos_promediados >>>>>>>> ", productos_promediados);

        for (const productoPromediado of productos_promediados) {
            
            await this.I007Query.actualizar_costo_bonificado(productoPromediado.prefijoIngreso, productoPromediado.numeroIngreso, productoPromediado,transaccion);
            await this.I007Query.actualizar_costo_bonificado(productoPromediado.prefijoBonificado, productoPromediado.numeroBonificado, productoPromediado,transaccion);
            await this.I007Query.actualizar_peultima_compra(productoPromediado,transaccion);
            await this.I007Query.actualizar_ultima_compra(productoPromediado,transaccion);
            
        }
            console.log("Terminamos el __actualizarCostoUltimaCompra");
        return  true;
    }

    async agregarItem( obj)
    {
        var fechaActual = new Date();
        var fecha_vencimiento = new Date(obj.fecha_vencimiento);
        var diferenciaDeDias = differenceInDays(fecha_vencimiento, fechaActual);


        if (diferenciaDeDias <= 0) { throw { msg: 'No se permite trasladar productos vencidos.'}};
        
        obj['total'] = (obj.esBonificado == true) ? 0 : (obj.cantidad * obj.costo);
        
        var obj2 = {...obj};
        obj2.lote = {
            lote:obj.lote,
            fecha_vencimiento:obj.fecha_vencimiento
        }
        let existe_producto = await this.docBodHelpers.consultarItem(obj2);
        if (existe_producto.payload.rows.length > 0) { throw { msg: `El producto ${obj.codigo_producto}  ya se encuentra registrado en el documento de traslado.`}};
        await this.I007Query.agregarItem(obj);
        
        
        return true;
    }

    async newDocTemporal(obj)
    {
        let trx = await this.I007Query.knex.transaction();
        try {

            obj.bodegasDocId = obj.bodegas_doc_id;
            let newDocTemp = await this.docBodHelpers.dsbsQry.newDocTemp(obj,trx);
            if (newDocTemp.length == 0) { throw { msg: 'no se guardo el temporal'}};

            obj.doc_tmp_id=newDocTemp[0].doc_tmp_id;
            let prestamoTmp = await this.I007Query.generarMovimientoPrestamoTmp(obj,trx);
            // throw { msg: 'Forzadoooo.'};
            trx.commit();
            return obj.doc_tmp_id;

        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }

    }
}

export default I007Helper;
