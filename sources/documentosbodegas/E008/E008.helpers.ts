import E008Query from './E008.query';
import Global from '../../../global_helpers/global.helpers';
import pedidosFarmaciasController from './../../pedidosFarmacias/pedidosFarmacias.controller';
import DocumentosBodegasController from './../documentosbodegas.controller';
import { glob } from '../../../global_helpers/glob';


class E008Helper {
    e008Qry: E008Query;
    Glb: Global;
    // pfController: PedidosFarmaciasController;

    constructor() {
        this.e008Qry = new E008Query();
        // this.pfController = new PedidosFarmaciasController();
        this.Glb = new Global();
    }

    psfsCtl(): pedidosFarmaciasController { return new pedidosFarmaciasController(); }
    dsbsCtl(): DocumentosBodegasController { return new DocumentosBodegasController(); }



    /**
        * +Descripcion: Obtiene la infotmación necesaria y genera el documento del depacho
        * @param {empresaId} string: empresa id del documento
        * @param {prefijo} string : prefijo del documento
        * @param {numero} string :  numero del documento
        * @param {usuarioId} string : usuario que imprime
        * @param {serverUrl} string : url del server para obtener las imagenes en el PDF
        * @returns {response {error: bool, payload: any[]}}
    */
    async imprimirDocumentoDespacho(empresaId: string, prefijo: string, numero: string|number, usuarioId: string|number, serverUrl: string, trx = null){
        let dsbsCtl = this.dsbsCtl();
        let cabecera = await dsbsCtl.dsbsHlp.dsbsQry.consultarDocumentoDespacho(empresaId, prefijo, numero, usuarioId, trx);
        if(cabecera.direccion_sede) cabecera.direccion = cabecera.direccion_sede;
        let detalle = await dsbsCtl.dsbsHlp.dsbsQry.consultarDetalleDocumentoDespacho(empresaId, prefijo, numero, trx);
        let datosAdcicionales = await dsbsCtl.dsbsHlp.dsbsQry.consultarDatosAdicionalesDocumento(empresaId, prefijo, numero, cabecera.tipo_doc_bodega_id, trx);
        datosAdcicionales =dsbsCtl.dsbsHlp.darFormatoTituloAdicionesDocumento(datosAdcicionales);
        let info = {
            name: this.Glb.ramdom(10)+"_"+this.Glb.dateFrmt1(new Date()),
            htmlUrl: './sources/documentosbodegas/E008/reports/despacho.html',
            helpers: {formatMoney: this.Glb.formatMoney},
            fechaActual: this.Glb.dateFrmt2(new Date()),
            makeHtml: true,
            nombreUsuario: cabecera.usuario_imprime,
            serverUrl: serverUrl,
            margin: "10px",
            footer: {
                contents: {
                    default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>{{page}}/{{pages}}</p>`
                }
            },
            cabecera: {...cabecera, total: 0, subTotal: 0, totalIva: 0},
            detalle,
            datosAdcicionales
        };
        detalle.forEach(item => {
            info.cabecera.subTotal += item.valor_unitario * item.cantidad;
            info.cabecera.totalIva += (item.iva * item.cantidad);
        })
        info.cabecera.total = (info.cabecera.subTotal + info.cabecera.totalIva).toFixed(2);
        info.cabecera.subTotal = info.cabecera.subTotal.toFixed(2);
        info.cabecera.totalIva = info.cabecera.totalIva.toFixed(2);
        console.log('datosAdcicionales.departamento', datosAdcicionales.departamento);
        info.cabecera.departamentos = datosAdcicionales?.departamento?.valor || info.cabecera.departamento;
        info.detalle.sort(function (a, b) {
            if (a.numero_caja > b.numero_caja)
                return 1;
            if (a.numero_caja < b.numero_caja)
                return -1;
            return 0;
        });
        const obj = {
            name: info.name,
            html: info.htmlUrl,
            data: { info },
            helpers: info.helpers,
            makeHtml: info.makeHtml
        };
        console.log('datosAdcicionales ::::::::::::::::::::::::::::::::::::::::::', info.datosAdcicionales);
        console.log('departamentos ::::::::::::::::::::::::::::::::::::::::::', info.cabecera.departamentos);

        const response = await this.Glb.generatePdf(obj);
        console.log('response ::::::::::::::::::::::::::::::::::::::', response);
        return response.payload;
    }

    async consultarDocumentoTemporalClientes(numeroPedido, usuarioId = null, eliminarItemTablet = null){
        let documentoTemporal = await this.e008Qry.consultarDocumentoTemporalClientes(numeroPedido);
        console.log('documentoTemporal ::::::::::::::::::::::::::::::::::: 11111', usuarioId , documentoTemporal);
        if(documentoTemporal){
            let detalle = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.consultarDetallePedidoClientes(numeroPedido);
            console.log('detalle :::::::::::::::::::::::::::::::::::::::', detalle);
            if (eliminarItemTablet){
                return this.generarArrayProductos(detalle);
            }
            let detalleTemporal = await this.dsbsCtl().dsbsHlp.dsbsQry.consultarDetalleMovimientoBodegaTemporal(documentoTemporal.documento_temporal_id, documentoTemporal.usuario_id);
            console.log('detalleTemporal :::::::::::::::::::::::::::::::::::::::', detalleTemporal);
            let msg = '';
            detalleTemporal.forEach(producto => {
                if(!msg){
                    let _prod = detalle.find(_item => _item.codigo_producto == producto.codigo_producto);
                    if(_prod){
                        producto.cantidad_solicitada = _prod.cantidad_solicitada;
                        producto.cantidad_pendiente = _prod.cantidad_solicitada - _prod.cantidad_ingresada;
                        producto.justificacion = _prod.justificacion;
                        producto.justificacion_auditor = _prod.justificacion_auditor;
                    } else msg = `El prodcuto ${producto.codigo_producto} no fue identificado`;
                }
            })
            if(msg) throw {msg};
            documentoTemporal.lista_productos = detalleTemporal;
            return documentoTemporal;
        } else
            return null;
    }


    async consultarDocumentoTemporalFarmacias(numeroPedido, usuarioId = null, eliminarItemTablet = null){
        let documentoTemporal = await this.e008Qry.consultarDocumentoTemporalFarmacias(numeroPedido);
        if(documentoTemporal){
            let detalle = await this.psfsCtl().psfsHlp.psfsQry.consultarDetallePedidoFarmacia(numeroPedido);
            let detalleTemporal = await this.dsbsCtl().dsbsHlp.dsbsQry.consultarDetalleMovimientoBodegaTemporal(documentoTemporal.documento_temporal_id, documentoTemporal.usuario_id);
            console.log('detalleTemporal :::::::::::::', detalleTemporal);
            console.log('detalle :::::::::::::', detalle);

            let msg = '';
            detalleTemporal.forEach(producto => {
                if(!msg){
                    let _prod = detalle.find(_item => _item.codigo_producto == producto.codigo_producto);
                    if(_prod){
                        producto.cantidad_solicitada = _prod.cantidad_solicitada;
                        producto.cantidad_pendiente = _prod.cantidad_pendiente;
                        producto.justificacion = _prod.justificacion;
                        producto.justificacion_auditor = _prod.justificacion_auditor;
                    } else msg = `El prodcuto ${producto.codigo_producto} no fue identificado`;
                }
            })
            if(msg) throw {msg};
            documentoTemporal.lista_productos = detalleTemporal;
            return documentoTemporal;
        } else
            return null;
    }
    async eliminarProductoDocumentoTemporal(documentoTemporalId, itemId, codigoProducto, usuarioId, trxn = null){
        let trx = trxn ? trxn : await this.e008Qry.knex.transaction();
        glob.trx = trx;
        await this.dsbsCtl().dsbsHlp.dsbsQry.eliminarProductoMovimientoBodegaTemporal(itemId, trx);
        await this.e008Qry.eliminarJustificacionesTemporalesProducto(documentoTemporalId, codigoProducto, usuarioId, trx)
        if(!trxn) trx.commit();
    }

    generarArrayProductos(data){
        let itemsRecorridos = [];
        let arrayProductos = [];
        data.forEach(_item => {
            if(!(itemsRecorridos.includes(_item.codigo_producto))){
                itemsRecorridos.push(_item.codigo_producto);
            }
        })

        itemsRecorridos.forEach(item=>{
            let arrayMismoProducto = data.filter(_item => { return _item.codigo_producto == item });
            if(arrayMismoProducto.length > 0){
                let productoUnificado = this.retornarCantidadUnificarProducto(arrayMismoProducto);
                arrayProductos.push(productoUnificado);
            }
        })

        return arrayProductos;
    }

    retornarCantidadUnificarProducto(arrayProducto){
        let producto = JSON.parse(JSON.stringify(arrayProducto[0]));
        let cantidad = 0;

        console.log("arrayProducto ====== ", JSON.stringify(arrayProducto));
        arrayProducto.map(item => {
          cantidad += Number(item.cantidad_ingresada)
        } );

        producto.cantidad_ingresada = cantidad;
        producto.cantidad_temporalmente_separada = cantidad;
        producto.cantidad_pendiente = producto.cantidad_solicitada - cantidad;
        return producto
    }

    async documentoTemporalClientes(empresaId, numeroPedido, tipoTerceroId, terceroId, observacion, usuarioId, trx = null){
        let bodegasDocId = 0;
        let valido = await this.__validarEstadoPedidoDesasignadoClientes(numeroPedido, usuarioId, trx);
        if(!valido) { trx.rollback(); throw {msg: 'No se puedo crear el temporal de Clientes ya que no paso la validación de estado'}};
        let docTmpId = this.ingresarDespachoClientesTemporal(bodegasDocId, empresaId, numeroPedido, tipoTerceroId, terceroId, observacion, usuarioId, trx)
        return docTmpId;
    }

    async documentoTemporalFarmacias(empresaId, numeroPedido, farmaciaId, observacion, usuarioId, trx = null){
        let bodegasDocId = 0;
        let valido = await this.__validarEstadoPedidoDesasignadoFarmacias(numeroPedido, usuarioId, trx);
        if(!valido) throw {msg: 'No se puedo crear el temporal de Farmacias ya que no paso la validación de estado'};
        let docTmpId = this.ingresarDespachoFarmaciasTemporal(bodegasDocId, empresaId, numeroPedido, farmaciaId, observacion, usuarioId, trx)
        return docTmpId;
    }

    async __validarEstadoPedidoDesasignadoClientes(numeroPedido, usuarioId, trx = null){
        let continuar = false;
        let responsables = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.obtenerResponsablesDelPedido(numeroPedido, trx);
        console.log('responsables ::::::::::', responsables);
        if(responsables.length){
            if(responsables[0].estado == '1' && responsables[0].usuario_id_responsable == usuarioId) continuar = true;
        }
        return continuar;
    }

    async __validarEstadoPedidoDesasignadoFarmacias(numeroPedido, usuarioId, trx = null){
        let continuar = false;
        let responsables = await this.psfsCtl().psfsHlp.psfsQry.obtenerResponsablesDelPedido(numeroPedido, trx);
        console.log('responsables ::::::::::::::::::::::::::::', responsables);
        if(responsables.length){
            if(responsables[0].estado == '1' && responsables[0].usuario_id_responsable == usuarioId) continuar = true;
        }
        return continuar;
    }

    async ingresarDespachoClientesTemporal(bodegasDocId, empresaId, numeroPedido, tipoTerceroId, terceroId, observacion, usuarioId, trxn = null){
        let dsbsHlp = this.dsbsCtl().dsbsHlp;
        const movimientoTemporalId = await dsbsHlp.dsbsQry.obtenerIdentificadorMovimientoTemporal();
        let trx = trxn ? trxn : await this.e008Qry.knex.transaction();
        glob.trx = trx;
        await dsbsHlp.dsbsQry.ingresarMovimientoBodegaTemporal(movimientoTemporalId, usuarioId, bodegasDocId, observacion, trx);
        await this.e008Qry.ingresarMovimientoTmpClientes(movimientoTemporalId, numeroPedido, tipoTerceroId, terceroId, usuarioId, trx);
        if(!trxn) trx.commit();
        console.log('movimientoTemporalId ::::::::::::::::::::::::::::', movimientoTemporalId);
        return movimientoTemporalId;
    }

    async ingresarDespachoFarmaciasTemporal(bodegasDocId, empresaId, numeroPedido, farmaciaId, observacion, usuarioId, trxn = null){
        let dsbsHlp = this.dsbsCtl().dsbsHlp;
        const movimientoTemporalId = await dsbsHlp.dsbsQry.obtenerIdentificadorMovimientoTemporal();
        let trx = trxn ? trxn : await this.e008Qry.knex.transaction();
        glob.trx = trx;
        await dsbsHlp.dsbsQry.ingresarMovimientoBodegaTemporal(movimientoTemporalId, usuarioId, bodegasDocId, observacion, trx);
        await this.e008Qry.ingresarMovimientoTmpFarmacias(movimientoTemporalId, numeroPedido, farmaciaId, usuarioId, trx);
        if(!trxn) trx.commit();
        console.log('movimientoTemporalId ::::::::::::::::::::::::::::', movimientoTemporalId);
        return movimientoTemporalId;
    }

    async detalleDocumentoTemporalConValidacionCantidadIngresada(empresaId ,centroUtilidadId ,bodegaId, docTmpId, codigoProducto, lote, fechaVencimiento, cantidadIngresada, cantidadSolicitada, iva, valorUnitario, totalCosto, totalCostoPedido, usuarioSeparador, validar){
        let dsbsHlp = this.dsbsCtl().dsbsHlp;
        let cantidadTotal = await dsbsHlp.dsbsQry.obtenerCantidadTotalIngresada(docTmpId, empresaId, centroUtilidadId, bodegaId,codigoProducto) || 0;
        if ((parseInt(cantidadTotal) + parseInt(cantidadIngresada) > parseInt(cantidadSolicitada)) && validar) throw {msg: 'Error la cantidad ingresada no puede ser mayor a la pendiente'};
        let existencia = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.psCtl().psHlp.psQry.consultarExistenciasProducto(empresaId, centroUtilidadId, bodegaId, codigoProducto, {codigoLote: lote, fechaVencimiento});
        if (existencia.length != 1) throw {msg: 'Error al constultar la dispobibilidad del lote selecionado.'};
        if (cantidadIngresada > existencia[0].disponible) throw {msg: 'La cantidad solicitada supera la disponibilidad del lote'};
        let itemId =  await dsbsHlp.dsbsQry.ingresarDetalleMovimientoBodegaTemporal(empresaId ,centroUtilidadId ,bodegaId, docTmpId, codigoProducto, cantidadIngresada, lote, fechaVencimiento, iva, valorUnitario, totalCosto, totalCostoPedido, usuarioSeparador);
        return itemId;
    }

    async detalleDocumentoTemporalConValidacionCantidadIngresadaAutomatico(productos, trx){
        let validar = true;
        let base = productos[0];
        let errores = [];

        let productosCantidades = await this.dsbsCtl().dsbsHlp.dsbsQry.obtenerCantidadTotalIngresada(base.doc_tmp_id, base.empresa_id, base.centro_utilidad, base.bodega, productos.map(el => `'${el.codigo_producto}'`), trx) || [];
        let codigosMultiples = "(a.codigo_producto, a.fecha_vencimiento, a.lote) in (" + productos.map(el => `('${el.codigo_producto}', '${el.fecha_vencimiento}', '${el.lote}')`).join(',') + ")";
        let existencias = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.psCtl().psHlp.psQry.consultarExistenciasProducto(base.empresa_id, base.centro_utilidad, base.bodega, null, {codigosMultiples}, trx);
        if (!existencias.length) throw {msg: 'Error al constultar la dispobibilidad de los lotes selecionado.'};
        productos.forEach(_prod => {
            let cantidadTotal = productosCantidades.find(el => el.codigo_producto == _prod.codigo_producto);
            let existencia = existencias.find(el => el.codigo_producto == _prod.codigo_producto && el.fb == _prod.fecha_vencimiento && el.lote == _prod.lote);
            if ((parseInt(cantidadTotal || 0) + parseInt(_prod.cantidad) > parseInt(_prod.cantidad)) && validar) errores.push(`En el producto ${_prod.codigo_producto} la cantidad ingresada no puede ser mayor a la pendiente`);
            if(!existencia) errores.push(`En el producto ${_prod.codigo_producto} (${_prod.fecha_vencimiento} - ${_prod.lote}) no fue idenditicado al consultar existencias`)
            else{
                if (_prod.cantidad > existencia.disponible)  errores.push(`En el producto ${_prod.codigo_producto} la cantidad solicitada supera la disponibilidad del lote`);
            }
        })
        if(errores.length) {
            if(trx) trx.rollback();
            throw {msg: errores.join(', ')}
        }
        let nmroItems =  await this.dsbsCtl().dsbsHlp.dsbsQry.ingresarBodegaMovimientoTmpProductosAutomatico(productos, trx);
        return nmroItems;
    }

    // Eliminar un definitivamente un documento temporal de CLIENTES
    async eliminarDocumentoTemporalClientes(numeroPedido, usuarioId){
        let documentoTemporal = await this.e008Qry.consultarDocumentoTemporalClientes(numeroPedido);
        if(!documentoTemporal) throw {msg: 'El Documento Temporal No Existe'};
        console.log('documentoTemporal.documento_temporal_id', documentoTemporal.documento_temporal_id);
        await this._eliminarDocumentoTemporalClientes(documentoTemporal.documento_temporal_id, usuarioId);
    }

    // Eliminar un definitivamente un documento temporal de CLIENTES
    async eliminarDocumentoTemporalFarmacias(numeroPedido, usuarioId){
        let documentoTemporal = await this.e008Qry.consultarDocumentoTemporalFarmacias(numeroPedido);
        if(!documentoTemporal) throw {msg: 'El Documento Temporal No Existe'};
        await this._eliminarDocumentoTemporalFarmacias(documentoTemporal.documento_temporal_id, usuarioId);
    }

    // Eliminar un definitivamente un documento temporal de CLIENTES
    async _eliminarDocumentoTemporalClientes(docTmpId, usuarioId, trxn = null){
        let dsbsCtl = this.dsbsCtl();
        let trx = trxn ? trxn : await this.e008Qry.knex.transaction();
        glob.trx = trx;
        await dsbsCtl.dsbsHlp.dsbsQry.eliminarDetalleMovimientoBodegaTemporal(docTmpId, usuarioId, trx);
        await this.e008Qry.eliminarJustificacionesTemporalesPendientes(docTmpId, usuarioId, trx);
        await this.e008Qry.eliminarDespachoTemporalClientes(docTmpId, usuarioId, trx);
        await dsbsCtl.dsbsHlp.dsbsQry.eliminarMovimientoBodegaTemporal(docTmpId, usuarioId, trx);
        if(!trxn) trx.commit();
    }


    // Eliminar un definitivamente un documento temporal de CLIENTES
    async _eliminarDocumentoTemporalFarmacias(docTmpId, usuarioId, trxn = null){
        let dsbsCtl = this.dsbsCtl();
        let trx = trxn ? trxn : await this.e008Qry.knex.transaction();
        glob.trx = trx;
        await dsbsCtl.dsbsHlp.dsbsQry.eliminarDetalleMovimientoBodegaTemporal(docTmpId, usuarioId, trx);
        await this.e008Qry.eliminarJustificacionesTemporalesPendientes(docTmpId, usuarioId, trx);
        await this.e008Qry.eliminarDespachoTemporalFarmacias(docTmpId, usuarioId, trx);
        await dsbsCtl.dsbsHlp.dsbsQry.eliminarMovimientoBodegaTemporal(docTmpId, usuarioId, trx);
        if(!trxn) trx.commit();
    }

    // Eliminar un definitivamente un documento temporal de CLIENTES
    async finalizarDocumentoTemporalClientes(data, trxn = null){
        let pscsHlp = this.psfsCtl().psfsHlp.pscsCtl().pscsHlp;
        let estado = '6';
        let noValidos = await this.validarDetalleTemporal(data.empresaId, data.centroUtilidadId, data.bodegaId, data.docTmpId, data.usuarioId);
        if(noValidos.length) throw {msg: `Prductos no Validos: ${noValidos.join(',')}`};
        let operario = await pscsHlp.tcrsCtl().tsHlp.tsQry.seleccionarOperarioPorUsuarioId(data.usuarioId);
        let pedidoFinal = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.verificarPedidoMultiple({pedidoFinal: data.numeroPedido, swTipoPedido: '1'})
        let trx = trxn ? trxn : await this.e008Qry.knex.transaction();
        glob.trx = trx;
        if(pedidoFinal){
            let responsablesPedidoDestino = await pscsHlp.pscsQry.obtenerResponsablesDelPedido(pedidoFinal.id_orden_pedido_destino);
            console.log('0', responsablesPedidoDestino);
            let responsableAsignacion = responsablesPedidoDestino.find(el => el.estado == '6');
            if(!responsableAsignacion) throw {msg: 'No se puedo obtener el responsable del pedido destino'};
            await pscsHlp.asignarResponsablesPedidos(data.numeroPedido, '1', responsableAsignacion.operario_id, responsableAsignacion.usuario_id, trx);
            await pscsHlp.asignarResponsablesPedidos(data.numeroPedido, '2', responsableAsignacion.operario_id, responsableAsignacion.usuario_id, trx);
            await pscsHlp.asignarResponsablesPedidos(data.numeroPedido, estado, responsableAsignacion.operario_id, responsableAsignacion.usuario_id, trx);
        } else await pscsHlp.asignarResponsablesPedidos(data.numeroPedido, estado, operario.operario_id, data.usuarioId, trx);
        await pscsHlp.pscsQry.terminarEstadoPedido(data.numeroPedido, ['1', '6'], '1', trx)
        await this.e008Qry.actualizarEstadoDocumentoTemporalClientes(data.numeroPedido, '1', trx)
        if(data.auditar === true){
            if(!data.bodegasDocId) throw {msg: 'Si desea finalizar y auditar la separación, el identificador del documento es necesario.'}
            await this.actualizarTipoDocumentoTemporalClientes(data.docTmpId, data.bodegasDocId, data.numeroPedido, data.usuarioId, data.usuarioId, trx);
            await this.dsbsCtl().dsbsHlp.dsbsQry.auditarMovimientoBodegaTemporal(data.docTmpId, data.usuarioId, true, trx)
        }

        if(!trxn) await trx.commit();
    }

    // Eliminar un definitivamente un documento temporal de CLIENTES
    async finalizarDocumentoTemporalFarmacias(data, trxn = null){
        let psfsCtl = this.psfsCtl();
        let estado = '6';
        let noValidos = await this.validarDetalleTemporal(data.empresaId, data.centroUtilidadId, data.bodegaId, data.docTmpId, data.usuarioId);
        if(noValidos.length) throw {msg: `Prductos no validos : ${noValidos.join(',')}`};
        let operario = await psfsCtl.psfsHlp.pscsCtl().pscsHlp.tcrsCtl().tsHlp.tsQry.seleccionarOperarioPorUsuarioId(data.usuarioId);
        let pedidoFinal = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.verificarPedidoMultiple({pedidoFinal: data.numeroPedido, swTipoPedido: '0'})
        let trx = trxn ? trxn : await this.e008Qry.knex.transaction();
        glob.trx = trx;
        if(pedidoFinal){
            let responsablesPedidoDestino = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.obtenerResponsablesDelPedido(pedidoFinal.id_orden_pedido_destino);
            console.log('responsablesPedidoDestino ::::::::::::::::::::::::', responsablesPedidoDestino);
            let responsableAsignacion = responsablesPedidoDestino.find(el => el.estado == '6');
            if(!responsableAsignacion) throw {msg: 'No se puedo obtener el responsable del pedido destino'};
            await psfsCtl.psfsHlp.asignarResponsablesPedidos(data.numeroPedido, '1', responsableAsignacion.operario_id, responsableAsignacion.usuario_id, trx);
            await psfsCtl.psfsHlp.asignarResponsablesPedidos(data.numeroPedido, estado, responsableAsignacion.operario_id, responsableAsignacion.usuario_id, trx);
        } else await psfsCtl.psfsHlp.asignarResponsablesPedidos(data.numeroPedido, estado, operario.operario_id, data.usuarioId, trx);
        await psfsCtl.psfsHlp.psfsQry.terminarEstadoPedido(data.numeroPedido, ['1', '6'], '1', trx);
        await this.e008Qry.actualizarEstadoDocumentoTemporalFarmacias(data.numeroPedido, '1', trx);
        if(data.auditar === true){
            if(!data.bodegasDocId) throw {msg: 'Si desea finalizar y auditar la separación, el identificador del documento es necesario.'}
            await this.actualizarTipoDocumentoTemporalFarmacias(data.docTmpId, data.bodegasDocId, data.numeroPedido, data.usuarioId, data.usuarioId, trx);
            await this.dsbsCtl().dsbsHlp.dsbsQry.auditarMovimientoBodegaTemporal(data.docTmpId, data.usuarioId, true, trx)
        }
        let responsablesPedidoDestino = await this.psfsCtl().psfsHlp.psfsQry.obtenerResponsablesDelPedido(data.numeroPedido, trx);
        console.log('responsablesPedidoDestino ::::::::::::::::::::::::', responsablesPedidoDestino);
        if(!trxn) trx.commit();
    }


    async validarDetalleTemporal(empresaId, centroUtilidadId, bodegaId, docTmpId, usuarioId){
        let noValidos = [];
        let detalleTemporal = await this.dsbsCtl().dsbsHlp.dsbsQry.consultarDetalleMovimientoBodegaTemporal(docTmpId, usuarioId);
        if(!detalleTemporal.length) throw {msg: 'El tempotal esta vacio'};
        let codigosMultiples = "(a.codigo_producto, a.fecha_vencimiento, a.lote) in (" + detalleTemporal.map(el => `('${el.codigo_producto}', '${el.fv}', '${el.lote}')`).join(',') + ")";
        let existencias = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.psCtl().psHlp.psQry.consultarExistenciasProducto(empresaId, centroUtilidadId, bodegaId, null, {tmpId: docTmpId, usuarioId, codigosMultiples});
        if (existencias.length == 0) throw {msg: 'Error al constultar existencia'};
        detalleTemporal.forEach((_prod) => {
            let producto = existencias.find(el => el.codigo_producto == _prod.codigo_producto && el.lote == _prod.lote && el.fb == _prod.fv)
            let txt = `${_prod.codigo_producto} (${_prod.lote} - ${_prod.fv})`
            if(producto){
                if(_prod.cantidad_ingresada > producto.disponible) noValidos.push(`${txt}: la cantidad solicitada supera la disponibilidad del lote`)
            } else noValidos.push(`${txt}: no fue identificado al validar`)
        })
        return noValidos;

    }



    // Ingresar las justificaciones de los productos pendientes en el desapAcho de CLIENTES / FARMACIAS
    async gestionarJustificacionesTemporalesPendientes(docTmpId, usuarioId, codigoProducto, justificacionSeparador, observacionSeparador, justificacionAuditor, observacionAuditor, cantidadPendiente, existencia, trxn = null){
        // console.log('gestionarJustificacionesTemporalesPendientes ::::::::::::::::::::::::::::');
        // console.log('docTmpId:' + docTmpId, 'usuarioId:' + usuarioId, 'codigoProducto:' + codigoProducto, 'justificacionSeparador:' + justificacionSeparador, 'observacionSeparador:' + observacionSeparador, 'justificacionAuditor:' + justificacionAuditor, 'observacionAuditor:' + observacionAuditor, 'cantidadPendiente:' + cantidadPendiente, 'existencia:' + existencia);

        let trx = trxn ? trxn : await this.e008Qry.knex.transaction();
        glob.trx = trx;
        let justificaciones = docTmpId ?  await this.e008Qry.consultarJustificacionesTemporalesPendientes(docTmpId, usuarioId, codigoProducto) : [];
        if(justificaciones.length) await this.e008Qry.actualizarJustificacionesTemporalesPendientes(docTmpId, usuarioId, codigoProducto, justificacionSeparador, justificacionAuditor, cantidadPendiente, existencia, observacionSeparador, observacionAuditor, trx);
        else await this.e008Qry.ingresarJustificacionesTemporalesPendientes(docTmpId, usuarioId, codigoProducto, justificacionSeparador, justificacionAuditor, cantidadPendiente, existencia, observacionSeparador, observacionAuditor, trx)
        if(!trxn) trx.commit();
    }



    async consultarDocumentosTemporalesClientes(empresaId, centroUtilidadId, bodegaId ,terminoBusqueda , tipo, pagina){
        let temporales = await this.e008Qry.consultarDocumentosTemporalesClientes(empresaId, centroUtilidadId, bodegaId ,terminoBusqueda , tipo, pagina);
        console.log('temporales ::::::::::::::::::::::::::::', temporales.length , temporales);
        if(temporales.length){
            let detalleGeneral = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.obtenerResponsablesDelPedido(temporales.map(el => el.numero_pedido));
            temporales = this.consultarDocumentosTemporales(temporales, detalleGeneral);
        }
        return temporales;
    }


    async consultarDocumentosTemporalesFarmacias(empresaId, centroUtilidadId, bodegaId ,terminoBusqueda , tipo, pagina){
        let temporales = await this.e008Qry.consultarDocumentosTemporalesFarmacias(empresaId, centroUtilidadId, bodegaId ,terminoBusqueda , tipo, pagina);
        if(temporales.length){
            let detalleGeneral = await this.psfsCtl().psfsHlp.psfsQry.obtenerResponsablesDelPedido(temporales.map(el => el.numero_pedido));
            console.log('detalleGeneral :::::::::::', detalleGeneral);
            temporales = this.consultarDocumentosTemporales(temporales, detalleGeneral);
        }
        return temporales;
    }

    async consultarDocumentosTemporales(temporales, detalleGeneral){
        let objTemporales:any = {};
        if(temporales.length){
            detalleGeneral.forEach(item => {
                if(objTemporales[item.numero_pedido])
                    objTemporales[item.numero_pedido].push(item);
                else
                    objTemporales[item.numero_pedido] = [item];
            });

            temporales.forEach(item => {
                item.responsables = objTemporales[item.numero_pedido];
            })
            console.log('objTemporales ::::::::::::::::::::::::::::', temporales);
            if(temporales.length != Object.keys(objTemporales).length) throw {msg: "Error al validar el detalle del temporal"};

            temporales.forEach(temporal => {
                let responsables = temporal.responsables.filter(el => (parseInt(el.estado) === 7 && parseInt(el.sw_terminado) === 0) || (parseInt(el.estado) === 1 && parseInt(el.sw_terminado) === 1));
                temporal.auditor_responsable = '';
                responsables.forEach(el => {
                    if(parseInt(el.estado) === 1){
                        temporal.separador_responsable = el.nombre_responsable;
                        temporal.separador_operario_id = el.operario_id;
                        temporal.separador_usuario_id = el.usuario_id;
                    } else if(parseInt(el.estado) === 7){
                        temporal.auditor_responsable = el.nombre_responsable;
                        temporal.auditor_operario_id = el.operario_id;
                        temporal.auditor_usuario_id = el.usuario_id;
                    }
                })
            })

        }
        return temporales;
    }


    //  Actualizar bodegas_doc_id en documento temporal farmacias.
    async actualizarTipoDocumentoTemporalClientes(documentoTemporalId, bodegasDocId, numeroPedido, usuarioSeparador, usuarioId, trxn = null){
        let pscsHlp = this.psfsCtl().psfsHlp.pscsCtl().pscsHlp;
        let estado = '2';
        let estadoPedido = '7'; //En auditora
        let responsables = await pscsHlp.pscsQry.obtenerResponsablesDelPedido(numeroPedido);
        let existeEstadoAuditoria = false;
        let _responsables = [];
        responsables.forEach(responsable => {
            if (responsable.estado === '7' && responsable.sw_terminado === '0') existeEstadoAuditoria = true;
            if (responsable.usuario_id_responsable === usuarioId && responsable.estado === '7' && responsable.sw_terminado === '0')
                _responsables.push(responsable);
        })
        console.log('_responsables :::::::::::::', _responsables);
        console.log('existeEstadoAuditoria :::::::::::::', existeEstadoAuditoria);

        //deja asignar el documento al auditor siempre y cuando sea el mismo o no exista auditor
        if (_responsables.length > 0 || (_responsables.length === 0 && !existeEstadoAuditoria)) {
            let operario = await pscsHlp.tcrsCtl().tsHlp.tsQry.seleccionarOperarioPorUsuarioId(usuarioId);
            let pedidoFinal = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.verificarPedidoMultiple({pedidoFinal: numeroPedido, swTipoPedido: '1'})
            console.log('pedidoFinal ::::::::::::::::::::::::::::::::::::', pedidoFinal);
            let trx = trxn ? trxn : await this.e008Qry.knex.transaction();
            glob.trx = trx;
            if(pedidoFinal) await this.dsbsCtl().dsbsHlp.dsbsQry.auditarMovimientoBodegaTemporal(documentoTemporalId, usuarioSeparador, true, trx)
            await this.dsbsCtl().dsbsHlp.dsbsQry.actualizarTipoDocumentoTemporal(documentoTemporalId, usuarioSeparador, bodegasDocId, trx);
            // Actualizar estado documento a "En Auditoria"
            await this.e008Qry.actualizarEstadoDocumentoTemporalClientes(numeroPedido, estado, trx);
            // Actualizar Estado Pedido. a "En Auditoria"
            await pscsHlp.asignarResponsablesPedidos(numeroPedido, estadoPedido, operario.operario_id, usuarioId, trx);
            if(!trxn) await trx.commit();
        } else
            throw {msg: 'El pedido esta siendo auditado'}
        return true;
    }

    async actualizarTipoDocumentoTemporalFarmacias(documentoTemporalId, bodegasDocId, numeroPedido, usuarioSeparador, usuarioId, trxn = null){
        let psfsHlp = this.psfsCtl().psfsHlp;
        let estado = '2';
        let estadoPedido = '7'; //En auditora
        let responsables = await psfsHlp.psfsQry.obtenerResponsablesDelPedido(numeroPedido);
        let existeEstadoAuditoria = false;
        let _responsables = [];
        responsables.forEach(responsable => {
            if (responsable.estado === '7' && responsable.sw_terminado === '0') existeEstadoAuditoria = true;
            if (responsable.usuario_id_responsable === usuarioId && responsable.estado === '7' && responsable.sw_terminado === '0')
                _responsables.push(responsable);
        })
        //deja asignar el documento al auditor siempre y cuando sea el mismo o no exista auditor
        if (_responsables.length > 0 || (_responsables.length === 0 && !existeEstadoAuditoria)) {
            let operario = await psfsHlp.pscsCtl().pscsHlp.tcrsCtl().tsHlp.tsQry.seleccionarOperarioPorUsuarioId(usuarioId);
            let pedidoFinal = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.verificarPedidoMultiple({pedidoFinal: numeroPedido, swTipoPedido: '0'})
            console.log('pedidoFinal ::::::::::::::::::::::::::::::::::::', pedidoFinal);
            let trx = trxn ? trxn : await this.e008Qry.knex.transaction();
            glob.trx = trx;
            if(pedidoFinal) await this.dsbsCtl().dsbsHlp.dsbsQry.auditarMovimientoBodegaTemporal(documentoTemporalId, usuarioSeparador, true, trx)
            await this.dsbsCtl().dsbsHlp.dsbsQry.actualizarTipoDocumentoTemporal(documentoTemporalId, usuarioSeparador, bodegasDocId, trx);
            // Actualizar estado documento a "En Auditoria"
            await this.e008Qry.actualizarEstadoDocumentoTemporalFarmacias(numeroPedido, estado, trx);
            // Actualizar Estado Pedido. a "En Auditoria"
            await psfsHlp.asignarResponsablesPedidos(numeroPedido, estadoPedido, operario.operario_id, usuarioId, trx);
            if(!trxn) await trx.commit();
        } else
            throw {msg: 'El pedido esta siendo auditado'}
        return true;
    }

    // Ingresar las justificaciones de los productos pendientes en el desapAcho de CLIENTES / FARMACIAS
    async auditoriaProductosClientes(empresaId, numeroPedido, terminoBusqueda, filtro){
        let detallePedido:any = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.consultarDetallePedidoClientes(numeroPedido, empresaId, {...filtro, terminoBusqueda});
        let doc = await this.e008Qry.consultarDocumentoTemporalClientes(numeroPedido, empresaId);
        if(!doc) throw {msg: 'El Documento Temporal No Existe'};
        let listaProductos:Array<any> = await this.auditoriaProductos(doc, terminoBusqueda, filtro, detallePedido);
        return listaProductos;
    }

    async auditoriaProductosFarmacias(empresaId, numeroPedido, terminoBusqueda, filtro){
        let detallePedido:any = await this.psfsCtl().psfsHlp.psfsQry.consultarDetallePedidoFarmacia(numeroPedido, {...filtro, empresaId, terminoBusqueda});
        console.log('detallePedido :::::::::::::::', detallePedido);
        let doc = await this.e008Qry.consultarDocumentoTemporalFarmacias(numeroPedido, empresaId);
        if(!doc) throw {msg: 'El Documento Temporal No Existe'};
        let listaProductos:Array<any> = await this.auditoriaProductos(doc, terminoBusqueda, filtro, detallePedido);

        return listaProductos;
        // let listaProductos:Array<any> = await this.auditoriaProductos(empresaId, numeroPedido, terminoBusqueda, filtro, detallePedido);
        // return listaProductos;
    }



    async auditoriaProductos(doc, terminoBusqueda, filtro,  detallePedido){
        let detalleTemp = await this.dsbsCtl().dsbsHlp.dsbsQry.consultarDetalleMovimientoBodegaTemporalPorTermino(doc.documento_temporal_id,terminoBusqueda, {...filtro, sinAuditar: true}, doc.usuario_id);
        let listaProductos:Array<any> = [];
        if(detalleTemp.length){
            console.log('Inicio');
            let justificaciones:Array<any> = detalleTemp.length ? await this.e008Qry.consultarJustificacionesTemporalesPendientes(doc.documento_temporal_id, doc.usuario_id,detalleTemp.length ? detalleTemp.map(el => `'${el.codigo_producto}'`) : []) : [];
            console.log('Termino');
            //Por el momento no se considera necesarios ya que es para si los productos del detalle estan repetidos
            // detallePedido = this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.psCtl().psHlp.unificarLotesDetalle(detallePedido);
            let error = '';
            detalleTemp.forEach(detalle => {
                if(detalle.auditado == '0'){
                    detalle.justificaciones = justificaciones.filter(value => detalle.codigo_producto === value.codigo_producto);
                    let producto = detallePedido.find(value => detalle.codigo_producto === value.codigo_producto);
                    if (producto) {
                        detalle.cantidad_separada = parseInt(detalle.cantidad_ingresada);
                        detalle.cantidad_solicitada = producto.cantidad_solicitada;
                        detalle.cantidad_pendiente = producto.cantidad_pendiente;
                        detalle.cantidad_ingresada = parseInt(producto.cantidad_ingresada);
                        detalle.porcentaje_gravamen = producto.porcentaje_iva;
                        detalle.valor_unitario = producto.valor_unitario;
                        detalle.porcentaje_iva = detalle.porcentaje_gravamen;
                        listaProductos.push(detalle);
                    } else error = `El producto ${detalle.codigo_producto} no fue indeitificado en el detalle`;
                }
            })
            if(error) throw {msg: error}
        }
        detallePedido.forEach(producto => {

            if(!listaProductos.find(_prod => _prod.codigo_producto == producto.codigo_producto)){
                console.log('_prod ::::::::::::::::::::::::::::::::::::', producto);

                if(producto.auditado == '0' || (producto.cantidad_pendiente > 0 && !producto.observacion_justificacion_auditor)){
                    producto.cantidad_separada = 0;
                    listaProductos.push(producto);
                }
            }

        })
        return listaProductos;
    }


    /**
        * +Descripcion: Datos requeridos para auditar con la justificacion
        * IMPORTANTE: En caso de no enviarse el itemId , pero si el codigoProducto auditara todo el codigo
        * @returns {response {error: bool, payload: any[]}}
    */
    async auditarProductoDocumentoTemporalClientes(docTmpId, usuarioSeparador, codigoProducto, itemId, numeroPedido, auditado, justificacion){
        let producto:any = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.consultarDetallePedidoClientes(numeroPedido, null, {codigoProducto: true, terminoBusqueda:codigoProducto});
        if(producto.length == 0 || producto.length > 1) throw {msg: 'Error al validar producto detalle'};
        await this.auditarProductoDocumentoTemporal(docTmpId, usuarioSeparador, codigoProducto, itemId, numeroPedido, auditado, justificacion, producto[0]);

    }


    /**
        * +Descripcion: Datos requeridos para auditar con la justificacion
        * IMPORTANTE: En caso de no enviarse el itemId , pero si el codigoProducto auditara todo el codigo
        * @returns {response {error: bool, payload: any[]}}
    */
     async auditarProductoDocumentoTemporalFarmacias(docTmpId, usuarioSeparador, codigoProducto, itemId, numeroPedido, auditado, justificacion){
        let producto:any = await this.psfsCtl().psfsHlp.psfsQry.consultarDetallePedidoFarmacia(numeroPedido, {codigoProducto: true, terminoBusqueda:codigoProducto});
        if(producto.length == 0 || producto.length > 1) throw {msg: 'Error al validar producto detalle'};
        await this.auditarProductoDocumentoTemporal(docTmpId, usuarioSeparador, codigoProducto, itemId, numeroPedido, auditado, justificacion, producto[0]);

    }


    /**
        * +Descripcion: Datos requeridos para auditar con la justificacion
        * IMPORTANTE: En caso de no enviarse el itemId , pero si el codigoProducto auditara todo el codigo
        * @returns {response {error: bool, payload: any[]}}
    */
     async auditarProductoDocumentoTemporal(docTmpId, usuarioSeparador, codigoProducto, itemId, numeroPedido, auditado, justificacion, producto){
            let trx =  await this.e008Qry.knex.transaction();
            let deletes = 0;
            glob.trx = trx;
            console.log('auditado && codigoProducto && !itemId', auditado && codigoProducto && !itemId);
            console.log('!auditado', !auditado);
            //puede venir por codigo para auditarlo todo o por un solo item id
            if(auditado && codigoProducto && !itemId){
                if(producto.cantidad_pendiente > 0){
                    console.log('producto -------------:::::::::::::::', producto);
                    if(!justificacion.justificacionAuditor) {trx.rollback(); throw {msg: 'Hay pendientes la justificación es necesaria'}}
                    await this.gestionarJustificacionesTemporalesPendientes(docTmpId, usuarioSeparador, codigoProducto, '', '', justificacion.justificacionAuditor, justificacion.observacionAuditor, producto.cantidad_pendiente, producto.existencia_bodega, trx);
                }
            } else if(!auditado) deletes = await this.e008Qry.reiniciarJustificacionesTemporalesProducto(docTmpId, codigoProducto, usuarioSeparador, 'auditor', trx);
            let updates = await this.dsbsCtl().dsbsHlp.dsbsQry.auditarProductoMovimientoBodegaTemporal(docTmpId, usuarioSeparador, codigoProducto, itemId, auditado, trx)
            //Normalmente debe hacer un update pero suponiendo el caso en que no hay productos por audtitar  y solo se esta enviando la justuficación
            if((deletes == 0 && updates == 0) && !justificacion.justificacionAuditor) throw {msg: 'Error al auditar el producto'};
            trx.commit();


    }

    async generarDocumentoDespachoFarmacias(empresaId, centroUtilidadId, bodegaId, docTmpId, usuarioSeparador, usuarioId, numeroPedido, serverUrl){
        let psfsHlp = this.psfsCtl().psfsHlp;
        let existeEstadoAuditoria = false;
        let estado = '2';
        let objMultiple = null;
        await psfsHlp.validacionReguladoProductoPedido([numeroPedido]);
        await psfsHlp.validacionValorProductoPedidoDespacho(docTmpId, usuarioSeparador, numeroPedido)
        let noValidos = await this.validarDetalleTemporal(empresaId, centroUtilidadId, bodegaId, docTmpId, usuarioSeparador);
        if(noValidos.length) throw {msg: `prductos no validos: ${noValidos.join(',')}`};


        // let bodegasPedidos:any = await psfsHlp.pscsCtl().pscsHlp.pscsQry.listarBodegasPedidos({sw_modulo: '0'});
        let pedido:any = await psfsHlp.consultarPedido(numeroPedido, empresaId);
        let responsables = await psfsHlp.psfsQry.obtenerResponsablesDelPedido(numeroPedido);
        let _responsables = responsables.filter(responsable => {
            if (responsable.estado === '7' && responsable.sw_terminado === '0') existeEstadoAuditoria = true;
            return responsable.usuario_id_responsable == usuarioId && responsable.estado === '7' && responsable.sw_terminado === '0';
        })
        //deja asignar el documento al auditor siempre y cuando sea el mismo o no exista auditor
        if (!(_responsables.length > 0 || (_responsables.length === 0 && !existeEstadoAuditoria)))  throw {msg: 'El pedido esta siendo auditado'}
        let operario = await psfsHlp.pscsCtl().pscsHlp.tcrsCtl().tsHlp.tsQry.seleccionarOperarioPorUsuarioId(usuarioId);
        let validacion = await this.__validarProductosPedidos(docTmpId, usuarioSeparador, numeroPedido, pedido.detalle)
        if (validacion.productosPendientesInvalidos.length > 0)
            throw {error :true, msg: `Hay ${validacion.productosPendientesInvalidos.length} ${validacion.productosPendientesInvalidos.length > 1 ? 'productos' : 'producto'} con cantidades pendientes invalidas`, payload: validacion};
        else if (validacion.productosNoAuditados.length > 0 || validacion.productosPendientes.length > 0)
            throw {error :true, msg: `Hay ${validacion.productosNoAuditados.length || validacion.productosPendientes.length} ${validacion.productosNoAuditados.length + validacion.productosPendientes.length > 1 ? 'productos' : 'producto'} sin auditar o pendientes sin justificación.`, payload: validacion};
        else if (validacion.productosSinExistencias.length > 0)
            throw {error :true, msg: `Hay ${validacion.productosSinExistencias.length} ${validacion.productosSinExistencias.length > 1 ? 'productos' : 'producto'} con existencias menores a las cantidades ingresadas en la auditoria.`, payload: validacion};
        //Sigue _validar_rotulos_cajas pero no se esta usando
        console.log('Antes del E008', operario);
        let trx =  await this.e008Qry.knex.transaction();
        glob.trx = trx;
        let doc = await this._generarDocumentoDespachoFarmacias(docTmpId, usuarioSeparador, usuarioId, numeroPedido, operario.operario_id, trx);
        let detalle:any = await psfsHlp.psfsQry.consultarDetallePedidoFarmacia(numeroPedido, {empresaId}, trx);
        let cantidadPediente = detalle.reduce((acc, currentObj) => acc + currentObj.cantidad_pendiente_real, 0)
        if(cantidadPediente > 0) estado =  '8';
        await psfsHlp.asignarResponsablesPedidos(numeroPedido, estado, operario.operario_id, usuarioId, trx);
        await psfsHlp.psfsQry.terminarEstadoPedido(numeroPedido, [estado, '7'], '1', trx);
        //PENDIENTEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE -> no se toma en cuenta por ahora
        //marcar_cajas_como_despachadas
        let response:any = await this.imprimirDocumentoDespacho(empresaId, doc.prefijoDocumento, doc.numeracionDocumento, usuarioId, serverUrl, trx);
        console.log('doc ::::::::::::', doc);
        console.log('obj.pedidoMultiple ::::::::::::', cantidadPediente);
        trx.commit();
        return response;

    }

    async generarDocumentoDespachoClientes(empresaId, centroUtilidadId, bodegaId, docTmpId, usuarioSeparador, usuarioId, numeroPedido, serverUrl){
        let psfsHlp = this.psfsCtl().psfsHlp;
        let pscsHlp = psfsHlp.pscsCtl().pscsHlp;
        let existeEstadoAuditoria = false;
        let estado = '2';

        // let objMultiple = null;
        await pscsHlp.validacionReguladoProductoPedido([numeroPedido]);
        await pscsHlp.validacionValorProductoPedidoDespacho(docTmpId, usuarioSeparador, numeroPedido)
        let noValidos = await this.validarDetalleTemporal(empresaId, centroUtilidadId, bodegaId, docTmpId, usuarioSeparador);
        if(noValidos.length) throw {msg: `prductos no validos: ${noValidos.join(',')}`};


        let bodegasPedidos:any = await pscsHlp.pscsQry.listarBodegasPedidos({sw_modulo: '0'});
        console.log('Mirame aquiiiiiii',    );
        const pedidoMultiple = await pscsHlp.pscsQry.verificarPedidoMultiple({pedidoDestino: numeroPedido});
        if (pedidoMultiple && ((empresaId == bodegasPedidos[1].empresa_id && pedidoMultiple.sw_origen_destino != 0) || (empresaId == bodegasPedidos[0].empresa_id && pedidoMultiple.sw_origen_destino != 1)))
            throw {error :true, msg: 'Se ha presentado un error con el tipo origen del pedido'}
        if(!(bodegaId.includes(['03', 'BQ', 'HC', 'CH', 'CV'])) && !(bodegasPedidos.map(item => item.bodega_id).includes(bodegaId)))
            throw {error :true, msg: "No llega la bodega de sssion (Comunicarse con Sistemas)", status: 404};
        let tipoPedido:any = await pscsHlp.pscsQry.tipoPedido({numeroPedido, camposAdicionales: true});
        await pscsHlp.validacionCostoOrigenDestinoDespacho(docTmpId, usuarioSeparador, tipoPedido[0]?.id_orden_pedido_destino == numeroPedido)

        let pedido:any = await pscsHlp.pscsQry.consultarCabeceraPedido(numeroPedido, empresaId);
        let responsables = await pscsHlp.pscsQry.obtenerResponsablesDelPedido(numeroPedido);
        let _responsables = responsables.filter(responsable => {
            if (responsable.estado === '7' && responsable.sw_terminado === '0') existeEstadoAuditoria = true;
            return responsable.usuario_id_responsable == usuarioId && responsable.estado === '7' && responsable.sw_terminado === '0';
        })
        //deja asignar el documento al auditor siempre y cuando sea el mismo o no exista auditor
        if (!(_responsables.length > 0 || (_responsables.length === 0 && !existeEstadoAuditoria)))  throw {msg: 'El pedido esta siendo auditado'}
        let operario = await pscsHlp.tcrsCtl().tsHlp.tsQry.seleccionarOperarioPorUsuarioId(usuarioId);
        let validacion = await this.__validarProductosPedidos(docTmpId, usuarioSeparador, numeroPedido, pedido.detalle)
        if (validacion.productosPendientesInvalidos.length > 0)
            throw {error :true, msg: `Hay ${validacion.productosPendientesInvalidos.length} ${validacion.productosPendientesInvalidos.length > 1 ? 'productos' : 'producto'} con cantidades pendientes invalidas`, payload: validacion};
        else if (validacion.productosNoAuditados.length > 0 || validacion.productosPendientes.length > 0)
            throw {error :true, msg: `Hay ${validacion.productosNoAuditados.length || validacion.productosPendientes.length} ${validacion.productosNoAuditados.length + validacion.productosPendientes.length > 1 ? 'productos' : 'producto'} sin auditar o pendientes sin justificación.`, payload: validacion};
        else if (validacion.productosSinExistencias.length > 0)
            throw {error :true, msg: `Hay ${validacion.productosSinExistencias.length} ${validacion.productosSinExistencias.length > 1 ? 'productos' : 'producto'} con existencias menores a las cantidades ingresadas en la auditoria.`, payload: validacion};
        //Sigue _validar_rotulos_cajas pero no se esta usando

        console.log('Antes del E008', operario);
        let trx =  await this.e008Qry.knex.transaction();
        glob.trx = trx;

        let doc = await this._generarDocumentoDespachoClientes(docTmpId, usuarioSeparador, usuarioId, numeroPedido, operario.operario_id, trx);
        console.log('doc ::::::::::::::::::::::::::::::', doc);

        let detalle:any = await pscsHlp.pscsQry.consultarDetallePedidoClientes(numeroPedido, empresaId, null,trx);
        let cantidadPediente = detalle.reduce((acc, currentObj) => acc + currentObj.cantidad_pendiente_real, 0);
        console.log('obj.pedidoMultiple ::::::::::::', cantidadPediente);

        if(cantidadPediente > 0) estado =  '8';
        await pscsHlp.asignarResponsablesPedidos(numeroPedido, estado, operario.operario_id, usuarioId, trx);
        await pscsHlp.pscsQry.terminarEstadoPedido(numeroPedido, [estado, '7'], '1', trx);
        //PENDIENTEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE -> no se toma en cuenta por ahora
        //marcar_cajas_como_despachadas

        //por el pedido origen hay un problema en el cual los pedidos clientes se pueden cruzar con el pedidos farmacias, por lo tanto se opta por solo verificar el destino que es donde se guarda el pedido cliente multiple
        // let pedidoMultiple = await pscsHlp.pscsQry.consultarPedidoMultipleCliente({numeroPedido, swTipoPedido: tipoPedido[0]?.sw_tipo_pedido || '1'});


        let response:any = await this.imprimirDocumentoDespacho(empresaId, doc.prefijoDocumento, doc.numeracionDocumento, usuarioId, serverUrl, trx);
        // let response:any = {};
        console.log('response', response);
        console.log('pedidoMultiple :::::::::::::::', pedidoMultiple);
        if(pedidoMultiple){
            //nos fuimos con multiple

            response.multiple = await this.generarOrdenDeCompraAuditado({
                trx,
                cantidadPediente,
                bodegasPedidos,
                numeroPedido,
                usuarioId,
                empresaId,
                centroUtilidadId,
                bodegaId,
                prefijoDocumento: doc.prefijoDocumento,
                numeracionDocumento: doc.numeracionDocumento,
                nombreUsuario: doc.nombreUsuario,
                pedidoMultiple,
                serverUrl,
                noValidarOC: true,
                pedido
            });
        }
        await trx.commit();
        return response;

    }
//
    async generarOrdenDeCompraAuditado(obj){
        let psfsHlp =  this.psfsCtl().psfsHlp;
        if(!obj.bodegasPedidos?.length)
            obj.bodegasPedidos = await psfsHlp.pscsCtl().pscsHlp.pscsQry.listarBodegasPedidos({sw_modulo: '0'});
        if(!obj.pedidoMultiple){
            obj.pedidoMultiple = await psfsHlp.pscsCtl().pscsHlp.pscsQry.verificarPedidoMultiple({pedidoDestino: obj.numeroPedido});
            if(!obj.pedidoMultiple) { obj.trx.rollback(); throw { msg: 'El pedido no es multiple' } }
        }
        console.log('obj.pedidoMultiple :::::::::::::::::', obj.pedidoMultiple);
        console.log('obj.bodegasPedidos :::::::::::::::::', obj.bodegasPedidos);

        if(!(obj.pedidoMultiple.sw_tipo_pedido === '0' || obj.pedidoMultiple.sw_tipo_pedido === '1'))  { obj.trx.rollback(); throw { msg: `Tipo pedido inexistente.` } }
        console.log('obj.pedidoMultiple :::::::::::::', obj.pedidoMultiple);
        let sinItemId = [];
        let empresaContraria = obj.bodegasPedidos.find(el => el.empresa_id != obj.empresaId);
        let detalle:any = await psfsHlp.pscsCtl().pscsHlp.pscsQry.consultarDetallePedidoClientes(obj.numeroPedido, obj.empresaId, null, obj.trx);
        let cantidadPendiente = detalle.reduce((acc , currentValue) => acc  + currentValue.cantidad_pendiente_real, 0);
        if(!empresaContraria) { obj.trx.rollback(); throw { msg: 'Error al idenficar la bodega contraria' } }
        let productos = await this.e008Qry.obtenerTotalDetalleDespachoAutomatico(obj.empresaId , obj.prefijoDocumento, obj.numeracionDocumento, obj.trx);
        console.log('productos :::::::::::::::::', productos);
        //cuandp se toma bodegasPedidos[0] es sabiendo que con el {sw_modulo: '0'} se esta onteniendo la ppal (Duana) en el idx 0 y la segundaria(Cosmitet) en el 1
        //sw_origen_destino ::::::::::  0 => pedido multiple de Duana a Cosmitet, 1 => pedido multiple de Cosmitet a Duana.
        obj = {...obj,
            productos,
            codigoProveedor: (empresaContraria.empresa_id == obj.bodegasPedidos[0].empresa_id ? obj.bodegasPedidos[1] : obj.bodegasPedidos[0]).codigo_proveedor_id,
            bodegasDocId: (empresaContraria.empresa_id == obj.bodegasPedidos[0].empresa_id ?  obj.bodegasPedidos[0] :  obj.bodegasPedidos[1]).bodegas_doc_id, //'1634' : '80' ojo en produccion va 1634 en pruebas 1541
            // codigoProveedor: (obj.pedidoMultiple.sw_origen_destino == 0 ? obj.bodegasPedidos[1] : obj.bodegasPedidos[0]).codigo_proveedor_id,
            // bodegasDocId: (obj.pedidoMultiple.sw_origen_destino == 1 ? obj.bodegasPedidos[1] : obj.bodegasPedidos[0]).bodegas_doc_id, //'1634' : '80' ojo en produccion va 1634 en pruebas 1541
            unidadNegocio: empresaContraria.codigo_unidad_negocio,
            empresaPedido: empresaContraria.empresa_id,
            centroUtilidadPedido: empresaContraria.centro_utilidad_id,
            bodegaPedido: empresaContraria.bodega_id,
            observacion: this.observacionPedidoAutomatico(obj.prefijoDocumento, obj.numeracionDocumento),
            cantidadPendiente,
            terceroDestino: null,
            terminarOrden: true
        }
        console.log('cantidadPendiente ....:::::::::::::::', cantidadPendiente);
        obj.ordenCompraId = await this.e008Qry.__insertarOrdenCompraAutomatica(obj);
        let insertProductos =  await this.e008Qry.__gestionaDetalleOrdenCompraAutomatica(obj);
        if(insertProductos != productos.length) { obj.trx.rollback(); throw { msg: 'Error al insertar el detalle de la orden de compra automatica' } }
        await this.e008Qry.finalizarOrdenCompra(obj.ordenCompraId, 1, obj.trx);
        obj.productosActas = await this.e008Qry.listarProductosParaActas(obj.ordenCompraId, obj.trx);
        obj.productos.forEach(_prod => {
            let producto = obj.productosActas.find(el => el.codigo_producto == _prod.codigo_producto && el.fv == _prod.fv && el.lote_temp == _prod.lote)
            if(producto && producto.item_id) _prod.itemId = producto.item_id
            else sinItemId.push(_prod);
        });
        if(sinItemId.length) { obj.trx.rollback(); throw { msg: 'Error con los productos de la orden de compra ya que no se puedo identificar el identificador del item' } }
        await this.__generacionAutomatica(obj);
        return {pedidoFinal: obj.pedidoFinal, prefijoDocumento: obj.docI002.prefijo, numeracionDocumento: obj.docI002.numero, usuarioId: obj.usuarioId, docTmpId: obj.docTmpIdDespacho, pdf: obj.docI002.namePdf}
    }


    async __generacionAutomatica(obj){
        let ejecutar = true;
        console.log('obj.pedidoMultiple.sw_estado', obj.pedidoMultiple.sw_estado);
        console.log('bodegasPedidos :x:x:x:x:x:x:x:', obj.bodegasPedidos);
        console.log('pedidoMultiple :x:x:x:x:x:x:x:', obj.pedidoMultiple);

        if (ejecutar && obj.pedidoMultiple.sw_estado === '0' && !((obj.empresaId == obj.bodegasPedidos[1].empresa_id && obj.pedidoMultiple.sw_origen_destino != 0) || (obj.empresaId == obj.bodegasPedidos[0].empresa_id && obj.pedidoMultiple.sw_origen_destino != 1))) {
            //Hace todo lo referente a I002 crea el temporal y hace el ingreso
            await this.__newDocTemporalI002(obj);
        } else { obj.trx.rollback(); throw { msg: 'No cumple los criterios para hacer el ingreso automatico' } }
        //crea documento y pedidos
        await this.__ejecutarDocumento(obj);
    }

    async __newDocTemporalI002(obj){
        let dsbsHlp = this.dsbsCtl().dsbsHlp;
        console.log('bodegasDocId :::::::::::::::::::::::::::::::', obj.bodegasDocId);
        //Cabecera
        obj.docTmpId = await dsbsHlp.dsbsQry.obtenerIdentificadorMovimientoTemporalReturning(obj.bodegasDocId, obj.usuarioId);
        //Despues del insert hace modificar_movimiento_bodega_temporal,  pero actualiza los mismos campos que se insertaron
        //Tabala relacional
        await dsbsHlp.dsbsQry.I002InsertBodegasMovimientoOrdenesCompraTmp({docTmpId: obj.docTmpId, usuarioId: obj.usuarioId, ordenPedidoId: obj.ordenCompraId}, obj.trx);
        //Detalle
        await this.__productosTemporalI002Automatico(obj);
    }


    async __productosTemporalI002Automatico(obj){
        let dsbsHlp = this.dsbsCtl().dsbsHlp;
        let prodcutosValidacion = await dsbsHlp.dsbsQry.isExistenciaBodega({docTmpId: obj.docTmpId, usuarioId: obj.usuarioId, codigosProducto: obj.productos.map(el => `'${el.codigo_producto}'`).join(', ')});
        let productosInvalidados = obj.productos.filter(el => !prodcutosValidacion.find(item => el.codigo_producto == item.codigo_producto));
        if(productosInvalidados.length) { obj.trx.rollback(); throw { msg: `Los sigs no existen en la bodega: ${productosInvalidados.map(el => `'${el.codigo_producto}'`).join(', ')}` } }
        let productosInsert = [];
        obj.productos.forEach(item => {
            productosInsert.push({
                usuario_id: obj.usuarioId,
                doc_tmp_id: obj.docTmpId,
                empresa_id: obj.empresaPedido,
                centro_utilidad: obj.centroUtilidadPedido,
                bodega: obj.bodegaPedido,
                codigo_producto: item.codigo_producto,
                cantidad: item.cantidad,
                porcentaje_gravamen: item.porcentaje_gravamen,
                total_costo: (item.valor_unitario * (1 + (parseInt(item.porcentaje_gravamen) / 100))) * parseInt(item.cantidad),
                fecha_vencimiento: item.fecha_vencimiento,
                lote: item.lote,
                local_prod: 'NA',
                total_costo_pedido: '0',
                valor_unitario: '0',
                item_id_compras: item.itemId
            });
        });
        if(await dsbsHlp.dsbsQry.ingresarBodegaMovimientoTmpProductosAutomatico(productosInsert, obj.trx) != obj.productos?.length) { obj.trx.rollback(); throw { msg: `Error al ingresar productos al temporal automatico.` } }
    }

    async __ejecutarDocumento(obj){
        let psfsHlp = this.psfsCtl().psfsHlp;
        let pscsHlp = psfsHlp.pscsCtl().pscsHlp;
        obj.docI002 = await this.dsbsCtl().dsbsHlp.execCrearDocumento({
            docTempId: obj.docTmpId,
            ordenPedidoId: obj.ordenCompraId,
            bodegas_pedidos: obj.bodegasPedidos,
            nombreUsuario: obj.nombreUsuario,
            empresaId:  obj.empresaPedido,
            centroUtilidadId:  obj.centroUtilidadPedido,
            bodegaId:  obj.bodegaPedido,
            usuarioId:  obj.usuarioId,
            serverUrl:  obj.serverUrl
        }, obj.trx);
        console.log('docTmpId :::::::::::::::::::::::::::::::', obj.docI002);
        console.log('obj.pedidoMultiple.sw_tipo_pedido :::::::::::::::::::::::::::::::', obj.pedidoMultiple.sw_tipo_pedido);
        if(obj.pedidoMultiple.sw_tipo_pedido == '0'){
            // let info =  obj.pedidoMultiple.id_orden_pedido_origen === null && obj.pedidoMultiple.id_orden_cotizacion_origen === null ?
            //     await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.consultarEstadoCotizacion(obj.pedidoMultiple.id_orden_cotizacion_destino) :
            //     await this.psfsCtl().psfsHlp.psfsQry.consultaSolicitudProductosABodegaPrincipal(obj.pedidoMultiple.id_orden_pedido_origen);
            let pedidoAutomatico =  await psfsHlp.__pedidoClienteAPedidoFarmacia({
                swTipoPedido: obj.pedidoMultiple.sw_tipo_pedido,
                numeroPedido: obj.numeroPedido,
                pedidoFarmacia: obj.pedidoMultiple.id_orden_pedido_origen,
                empresaDesapcho: obj.empresaId,
                prefijoDocumento: obj.prefijoDocumento,
                numeracionDocumento: obj.numeracionDocumento,
                empresaId:  obj.empresaPedido,
                centroUtilidadId:  obj.centroUtilidadPedido,
                bodegaId:  obj.bodegaPedido,
                usuarioId: obj.pedido.usuario_id,
                observacion: obj.pedido.observacion,
                urgenciaId: obj.pedido.urgencia_id
            }, obj.trx);

            obj.pedidoFinal = pedidoAutomatico.numeroPedido;
            obj.farmaciaId = pedidoAutomatico.farmaciaId;
        } else {
            //antes se hacia asi para obtener la bodega contraria  obj.bodegasPedidos[obj.pedidoMultiple.sw_origen_destino === 0 ? 0 : 1], pero ki ignoro por que anteriormente ya lo hbia hecho
            let duplicaPediddo = await pscsHlp.execDuplicarPedido(obj.empresaPedido, obj.centroUtilidadPedido, obj.bodegaPedido, obj.numeroPedido, obj.pedidoMultiple.sw_origen_destino , obj.trx);
            obj.tipoIdTerceroPedido = duplicaPediddo.tipoIdTercero;
            obj.terceroIdPedido = duplicaPediddo.terceroId;
            await pscsHlp.pscsQry.actualizarPedidoMultipleCliente({
                idOrdenPedidoFinal: duplicaPediddo.pedidoFinal,
                cotizacionOrigen: obj.pedidoMultiple.id_orden_cotizacion_origen,
                cotizacionDestino: obj.pedidoMultiple.id_orden_cotizacion_destino,
                swTipoPedido: obj.pedidoMultiple.sw_tipo_pedido,
                cantidad_pendiente: obj.cantidadPediente
            }, obj.trx)
            obj.docI002.pedidoFinal = duplicaPediddo.pedidoFinal;
            obj.pedidoFinal = duplicaPediddo.pedidoFinal;

        }

        let doc = await this.__ejecutaAsignacionDePedido(obj);
    }

    async __ejecutaAsignacionDePedido(obj){
        let psfsHlp = this.psfsCtl().psfsHlp;
        let pscsHlp = this.psfsCtl().psfsHlp.pscsCtl().pscsHlp;
        let estado = '1';
        let responsableId = await pscsHlp.pscsQry.consultarResponsablePedido(obj.pedidoMultiple.id_orden_pedido_destino, '7', obj.trx);
        if(obj.pedidoMultiple.sw_tipo_pedido == '0'){
            await psfsHlp.asignarResponsablesPedidos(obj.pedidoFinal, '1', responsableId, obj.usuarioId, obj.trx);
            obj.docTmpIdDespacho =  await this.documentoTemporalFarmacias(obj.empresaPedido, obj.pedidoFinal, obj.farmaciaId, `Pedido Automatico Farmacia #${obj.pedidoFinal}`, obj.usuarioId, obj.trx);
            console.log('docTmpIdSeparacion FARMACIASSSS :::::::::::::::', obj.docTmpIdDespacho);
        } else {
            await pscsHlp.asignarResponsablesPedidos(obj.pedidoFinal, estado, responsableId, obj.usuarioId, obj.trx);
            //listar_pedidos_del_operario
            //consultar_rotulo_caja_tipo
            //validarCajaProductoAutomatico
            obj.docTmpIdDespacho =  await this.documentoTemporalClientes(obj.empresaPedido, obj.pedidoFinal, obj.tipoIdTerceroPedido, obj.terceroIdPedido, `Pedido Automatico Cliente #${obj.pedidoFinal}`, obj.usuarioId, obj.trx);
            console.log('docTmpIdSeparacion :::::::::::::::', obj.docTmpIdDespacho);
        }

        await this.__enviarDocumentoTemporal(obj);


    }

    async __enviarDocumentoTemporal(obj){
        let noEncontrados = [];
        let valoresCotizacion = [];
        let productos = await this.e008Qry.obtenerTotalDetalleDespachoAutomatico(obj.empresaId , obj.prefijoDocumento, obj.numeracionDocumento, obj.trx);
        if(obj.pedidoMultiple.sw_tipo_pedido == '1'){
            valoresCotizacion = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.consultarValorUnitarioCotizacionProducto(obj.pedidoMultiple.id_orden_cotizacion_origen, null, obj.trx);
        }
        productos.forEach(_prod => {
            if(obj.pedidoMultiple.sw_tipo_pedido == '1'){
                let productoValor = valoresCotizacion.find(el => el.codigo_producto == _prod.codigo_producto)
                if(productoValor){
                    _prod.valorUnitario = productoValor.valor_unitario;
                    _prod.totalCosto = productoValor.valor_unitario * _prod.cantidad;
                } else noEncontrados.push(_prod.codigo_producto);
            } else {
                _prod.valorUnitario = _prod.valor_unitario;
                _prod.totalCosto = _prod.total_costo;
            }
        })

        if(await this.detalleDocumentoTemporalConValidacionCantidadIngresadaAutomatico(productos.map(_prod => {
            return {
                empresa_id: obj.empresaPedido,
                centro_utilidad: obj.centroUtilidadPedido,
                bodega: obj.bodegaPedido,
                doc_tmp_id: obj.docTmpIdDespacho,
                usuario_id: obj.usuarioId,
                codigo_producto: _prod.codigo_producto,
                lote: _prod.lote,
                fecha_vencimiento: _prod.fv,
                cantidad: _prod.cantidad,
                porcentaje_gravamen: _prod.porcentaje_gravamen,
                valor_unitario: _prod.valorUnitario,
                total_costo: _prod.totalCosto,
                total_costo_pedido: _prod.total_costo_pedido,
                local_prod: ''
            };
        }), obj.trx) != productos.length) { obj.trx.rollback(); throw { msg: 'Error al insertar los productos en la separacion automatica' } }


    }


    observacionPedidoAutomatico(prefijoDocumento, numeracionDocumento){
        return `Orden Generada por documento:  ${prefijoDocumento} - ${numeracionDocumento}`;
    }


    async _generarDocumentoDespachoClientes(docTmpId, usuarioSeparador, usuarioId, numeroPedido, auditorId, trx){
        let doc = await this.dsbsCtl().dsbsHlp._crearDocumento({docTempId: docTmpId, usuarioId: usuarioSeparador, usuarioAditor: usuarioId}, trx);
        await this.e008Qry.__asignarResponsableDespacho(doc.empresaId, doc.prefijoDocumento, doc.numeracionDocumento, usuarioId, trx);
        await this.e008Qry.__ingresarDocumentoDespachoClientes(docTmpId, usuarioId, usuarioSeparador, doc.empresaId , doc.prefijoDocumento, doc.numeracionDocumento, trx)
        await this.e008Qry.__ingresarJustificacionesDespachos(docTmpId, usuarioId, usuarioSeparador, doc.empresaId , doc.prefijoDocumento, doc.numeracionDocumento, trx)
        await this.__eliminarDocumentoTemporalClientes(docTmpId, usuarioSeparador, trx)
        await this.e008Qry.eliminarJustificacionesTemporalesPendientes(docTmpId, usuarioSeparador, trx);
        await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.actualizarDespachosPedidosCliente(numeroPedido, doc.prefijoDocumento, doc.numeracionDocumento, trx);
        console.log('detalleTemporal ::::::::::::::::::::::::::::::::::::', doc);
        return doc;
    }

    async _generarDocumentoDespachoFarmacias(docTmpId, usuarioSeparador, usuarioId, numeroPedido, auditorId, trx){
        let doc = await this.dsbsCtl().dsbsHlp._crearDocumento({docTempId: docTmpId, usuarioId: usuarioSeparador, usuarioAditor: usuarioId}, trx);
        await this.e008Qry.__asignarResponsableDespacho(doc.empresaId, doc.prefijoDocumento, doc.numeracionDocumento, usuarioId, trx);
        await this.e008Qry.__ingresarDocumentoDespachoFarmacias(docTmpId, usuarioId, usuarioSeparador, doc.empresaId , doc.prefijoDocumento, doc.numeracionDocumento, trx)
        await this.e008Qry.__ingresarJustificacionesDespachos(docTmpId, usuarioId, usuarioSeparador, doc.empresaId , doc.prefijoDocumento, doc.numeracionDocumento, trx)
        await this.__eliminarDocumentoTemporalFarmacias(docTmpId, usuarioSeparador, trx)
        await this.e008Qry.eliminarJustificacionesTemporalesPendientes(docTmpId, usuarioSeparador, trx);
        await this.psfsCtl().psfsHlp.psfsQry.actualizarCantidadPendienteEnSolicitud(numeroPedido, doc.prefijoDocumento, doc.numeracionDocumento, trx);
        console.log('detalleTemporal ::::::::::::::::::::::::::::::::::::', doc);
        return doc;
    }

    async __eliminarDocumentoTemporalClientes(docTmpId, usuarioId, trx){
        let dsbsHlp = this.dsbsCtl().dsbsHlp;
        await this.e008Qry.eliminarDespachoTemporalClientes(docTmpId, usuarioId, trx);
        await dsbsHlp.dsbsQry.eliminarDetalleMovimientoBodegaTemporal(docTmpId, usuarioId, trx);
        await dsbsHlp.dsbsQry.eliminarMovimientoBodegaTemporal(docTmpId, usuarioId, trx);
    }

    async __eliminarDocumentoTemporalFarmacias(docTmpId, usuarioId, trx){
        let dsbsHlp = this.dsbsCtl().dsbsHlp;
        await this.e008Qry.eliminarDespachoTemporalFarmacias(docTmpId, usuarioId, trx);
        await dsbsHlp.dsbsQry.eliminarDetalleMovimientoBodegaTemporal(docTmpId, usuarioId, trx);
        await dsbsHlp.dsbsQry.eliminarMovimientoBodegaTemporal(docTmpId, usuarioId, trx);
    }

    async __validarProductosPedidos(docTmpId, usuarioId, numeroPedido, detalle = null){
        let productosPendientes = [];
        let productosNoAuditados = [];
        let productosSinExistencias = [];
        let productosPendientesInvalidos = [];
        detalle = detalle ? detalle : await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.consultarDetallePedidoClientes(numeroPedido);
        console.log('detalle ::::::::::::::::::::::', detalle);
        let detalleTemporal = await this.dsbsCtl().dsbsHlp.dsbsQry.consultarDetalleMovimientoBodegaTemporal(docTmpId, usuarioId);
        if(!detalleTemporal.length) throw {msg: 'El detalle del temporal al validar producto esta vacio'};
        console.log('detalleTemporal', detalleTemporal);

        detalle.forEach(function (productoPedido) {
            console.log('productoPedido :::::::::::::::', productoPedido);

            let _prod = {codigo_producto: productoPedido.codigo_producto, descripcion_producto: productoPedido.descripcion_producto, cantidad_pendiente: productoPedido.cantidad_pendiente, auditado: productoPedido.auditado, observacion_justificacion_auditor: productoPedido.observacion_justificacion_auditor}
            //validar que la cantidad pendiente sea mayor a cero en ventas_ordenes_pedidos_d
            if (productoPedido.cantidad_pendiente_real > 0) {
                // Producto seleccionado por el operario de bodega
                var producto_separado = detalleTemporal.filter(function (value) {
                    return productoPedido.codigo_producto === value.codigo_producto && value.auditado === '1';
                });

                var cantidad_pendiente = productoPedido.cantidad_pendiente;
                //Verificar productos con cantidades pendientes
                if (cantidad_pendiente < 0)
                    productosPendientesInvalidos.push(_prod);
                else {
                    if (producto_separado.length === 0) {
                        //productos_pendientes = __agregarProducto(producto_pedido, productos_pendientes);
                        if (productoPedido.item_id > 0) {
                            productosNoAuditados.push(_prod);
                            //productos_no_auditados = __agregarProducto(producto_pedido, productos_no_auditados);
                        }
                    }
                    // Producto que no fue separado y le falta la justificacion del auditor ---- Verificar que los productos con pendientes esten justificados po el auditor
                    if (cantidad_pendiente > 0 && productoPedido.justificacion_auditor === '')
                        productosPendientes.push(_prod);
                    else if (productoPedido.auditado === '0')
                        productosNoAuditados.push(_prod);
                }
            }
        });
        return {productosPendientes, productosNoAuditados, productosSinExistencias, productosPendientesInvalidos};
    }


    async listarDespachosAuditados(empresaId, fechaInicial, fechaFinal, prefijo, numero, registroUnico, pagina){
        let prefijos = '';
        let bodegasPedidos:any = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.listarBodegasPedidos({sw_modulo: '0'});
        if(empresaId===bodegasPedidos[1].empresa_id){
            //comitet
            prefijos = "'DTM','EFM','EDFM','EFC','DCC'";
        }
        if(empresaId===bodegasPedidos[0].empresa_id){
            //duana
           prefijos = "'EFC','RBD', 'EFM'";
        }
        if(empresaId==='BQ'){
            prefijos = "'EFB'";
        }
        let pedidos = await this.e008Qry.listarDespachosAuditados(empresaId, prefijos, fechaInicial, fechaFinal, prefijo, numero, registroUnico, pagina)
        console.log('pedidos :::::::::', pedidos);

        return pedidos;
    }


}

export default E008Helper;
