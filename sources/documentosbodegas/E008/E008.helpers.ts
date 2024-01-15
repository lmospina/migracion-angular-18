import E008Query from './E008.query';
import Global from '../../../global_helpers/global.helpers';
import pedidosFarmaciasController from './../../pedidosFarmacias/pedidosFarmacias.controller';
import DocumentosBodegasController from './../documentosbodegas.controller';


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
    async imprimirDocumentoDespacho(empresaId: string, prefijo: string, numero: string|number, usuarioId: string|number, serverUrl: string){
        let cabecera = await this.dsbsCtl().dsbsHlp.dsbsQry.consultarDocumentoDespacho(empresaId, prefijo, numero, usuarioId);
        if(cabecera.direccion_sede) cabecera.direccion = cabecera.direccion_sede;
        let detalle = await this.dsbsCtl().dsbsHlp.dsbsQry.consultarDetalleDocumentoDespacho(empresaId, prefijo, numero);
        let datosAdcicionales = await this.dsbsCtl().dsbsHlp.dsbsQry.consultarDatosAdicionalesDocumento(empresaId, prefijo, numero, cabecera.tipo_doc_bodega_id);
        datosAdcicionales = this.dsbsCtl().dsbsHlp.darFormatoTituloAdicionesDocumento(datosAdcicionales);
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
            let detalleTemporal = await this.dsbsCtl().dsbsHlp.dsbsQry.consultarDetalleMovimientoBodegaTemporal(documentoTemporal.documento_temporal_id, usuarioId || documentoTemporal.usuario_id);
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
            let detalle = await this.psfsCtl().psfsHlp.consultarDetallePedido(numeroPedido);
            let detalleTemporal = await this.dsbsCtl().dsbsHlp.dsbsQry.consultarDetalleMovimientoBodegaTemporal(documentoTemporal.documento_temporal_id, usuarioId || documentoTemporal.usuario_id);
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

    async documentoTemporalClientes(empresaId, numeroPedido, tipoTerceroId, terceroId, observacion, usuarioId){
        let bodegasDocId = 0;
        let valido = await this.__validarEstadoPedidoDesasignadoClientes(numeroPedido, usuarioId);
        if(!valido) throw {msg: 'No se puedo crear el temporal de Clientes ya que no paso la validación de estado'};
        let docTmpId = this.ingresarDespachoClientesTemporal(bodegasDocId, empresaId, numeroPedido, tipoTerceroId, terceroId, observacion, usuarioId)
        return docTmpId;
    }

    async documentoTemporalFarmacias(empresaId, numeroPedido, farmaciaId, observacion, usuarioId){
        let bodegasDocId = 0;
        let valido = await this.__validarEstadoPedidoDesasignadoFarmacias(numeroPedido, usuarioId);
        if(!valido) throw {msg: 'No se puedo crear el temporal de Farmacias ya que no paso la validación de estado'};
        let docTmpId = this.ingresarDespachoFarmaciasTemporal(bodegasDocId, empresaId, numeroPedido, farmaciaId, observacion, usuarioId)
        return docTmpId;
    }

    async __validarEstadoPedidoDesasignadoClientes(numeroPedido, usuarioId){
        let continuar = false;
        let responsables = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.obtenerResponsablesDelPedido(numeroPedido);
        if(responsables.length){
            if(responsables[0].estado == '1' && responsables[0].usuario_id_responsable == usuarioId) continuar = true;
        }
        return continuar;
    }

    async __validarEstadoPedidoDesasignadoFarmacias(numeroPedido, usuarioId){
        let continuar = false;
        let responsables = await this.psfsCtl().psfsHlp.psfsQry.obtenerResponsablesDelPedido(numeroPedido);
        console.log('responsables ::::::::::::::::::::::::::::', responsables, responsables[0].estado);
        if(responsables.length){
            if(responsables[0].estado == '1' && responsables[0].usuario_id_responsable == usuarioId) continuar = true;
        }
        return continuar;
    }

    async ingresarDespachoClientesTemporal(bodegasDocId, empresaId, numeroPedido, tipoTerceroId, terceroId, observacion, usuarioId, trxn = null){
        const movimientoTemporalId = await this.dsbsCtl().dsbsHlp.dsbsQry.obtenerIdentificadorMovimientoTemporal();
        let trx = trxn ? trxn : await this.e008Qry.knex.transaction();
        await this.dsbsCtl().dsbsHlp.dsbsQry.ingresarMovimientoBodegaTemporal(movimientoTemporalId, usuarioId, bodegasDocId, observacion, trx);
        await this.e008Qry.ingresarMovimientoTmpClientes(movimientoTemporalId, numeroPedido, tipoTerceroId, terceroId, usuarioId, trx);
        if(!trxn) trx.commit();
        console.log('movimientoTemporalId ::::::::::::::::::::::::::::', movimientoTemporalId);
        return movimientoTemporalId;
    }

    async ingresarDespachoFarmaciasTemporal(bodegasDocId, empresaId, numeroPedido, farmaciaId, observacion, usuarioId, trxn = null){
        const movimientoTemporalId = await this.dsbsCtl().dsbsHlp.dsbsQry.obtenerIdentificadorMovimientoTemporal();
        let trx = trxn ? trxn : await this.e008Qry.knex.transaction();
        await this.dsbsCtl().dsbsHlp.dsbsQry.ingresarMovimientoBodegaTemporal(movimientoTemporalId, usuarioId, bodegasDocId, observacion, trx);
        await this.e008Qry.ingresarMovimientoTmpFarmacias(movimientoTemporalId, numeroPedido, farmaciaId, usuarioId, trx);
        if(!trxn) trx.commit();
        console.log('movimientoTemporalId ::::::::::::::::::::::::::::', movimientoTemporalId);
        return movimientoTemporalId;
    }

    async detalleDocumentoTemporalConValidacionCantidadIngresada(empresaId ,centroUtilidadId ,bodegaId, docTmpId, codigoProducto, lote, fechaVencimiento, cantidadIngresada, cantidadSolicitada, iva, valorUnitario, totalCosto, totalCostoPedido, usuarioId, validar){
        let cantidadTotal = await this.dsbsCtl().dsbsHlp.dsbsQry.obtenerCantidadTotalIngresada(docTmpId, empresaId, centroUtilidadId, bodegaId,codigoProducto) || 0;
        if ((parseInt(cantidadTotal) + parseInt(cantidadIngresada) > parseInt(cantidadSolicitada)) && validar) throw {msg: 'Error la cantidad ingresada no puede ser mayor a la pendiente'};
        let existencia = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.psCtl().psHlp.psQry.consultarExistenciasProducto(empresaId, centroUtilidadId, bodegaId, codigoProducto, {codigoLote: lote, fechaVencimiento});
        if (existencia.length != 1) throw {msg: 'Error al constultar la dispobibilidad del lote selecionado.'};
        if (cantidadIngresada > existencia[0].disponible) throw {msg: 'La cantidad solicitada supera la disponibilidad del lote'};
        let itemId =  await this.dsbsCtl().dsbsHlp.dsbsQry.ingresarDetalleMovimientoBodegaTemporal(empresaId ,centroUtilidadId ,bodegaId, docTmpId, codigoProducto, cantidadIngresada, lote, fechaVencimiento, iva, valorUnitario, totalCosto, totalCostoPedido, usuarioId);
        return itemId;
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
        let trx = trxn ? trxn : await this.e008Qry.knex.transaction();
        await this.dsbsCtl().dsbsHlp.dsbsQry.eliminarDetalleMovimientoBodegaTemporal(docTmpId, usuarioId, trx);
        await this.e008Qry.eliminarJustificacionesTemporalesPendientes(docTmpId, usuarioId, trx);
        await this.e008Qry.eliminarDespachoTemporalClientes(docTmpId, usuarioId, trx);
        await this.dsbsCtl().dsbsHlp.dsbsQry.eliminarMovimientoBodegaTemporal(docTmpId, usuarioId, trx);
        if(!trxn) trx.commit();
    }


    // Eliminar un definitivamente un documento temporal de CLIENTES
    async _eliminarDocumentoTemporalFarmacias(docTmpId, usuarioId, trxn = null){
        let trx = trxn ? trxn : await this.e008Qry.knex.transaction();
        await this.dsbsCtl().dsbsHlp.dsbsQry.eliminarDetalleMovimientoBodegaTemporal(docTmpId, usuarioId, trx);
        await this.e008Qry.eliminarJustificacionesTemporalesPendientes(docTmpId, usuarioId, trx);
        await this.e008Qry.eliminarDespachoTemporalFarmacias(docTmpId, usuarioId, trx);
        await this.dsbsCtl().dsbsHlp.dsbsQry.eliminarMovimientoBodegaTemporal(docTmpId, usuarioId, trx);
        if(!trxn) trx.commit();
    }

    // Eliminar un definitivamente un documento temporal de CLIENTES
    async finalizarDocumentoTemporalClientes(empresaId, centroUtilidadId, bodegaId, docTmpId, numeroPedido, usuarioId, trxn = null){
        let estado = '6';
        let noValidos = await this.validarDetalleTemporal(empresaId, centroUtilidadId, bodegaId, docTmpId, usuarioId);
        if(noValidos.length) throw {msg: `Prductos no Validos: ${noValidos.join(',')}`};
        let operario = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.tcrsCtl().tsHlp.tsQry.seleccionarOperarioPorUsuarioId(usuarioId);
        let trx = trxn ? trxn : await this.e008Qry.knex.transaction();
        await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.asignarResponsablesPedidos(numeroPedido, estado, operario.operario_id, usuarioId, trx);
        await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.terminarEstadoPedido(numeroPedido, ['1', '6'], '1', trx)
        await this.e008Qry.actualizarEstadoDocumentoTemporalClientes(numeroPedido, '1', trx)
        if(!trxn) trx.commit();
    }

    // Eliminar un definitivamente un documento temporal de CLIENTES
    async finalizarDocumentoTemporalFarmacias(empresaId, centroUtilidadId, bodegaId, docTmpId, numeroPedido, usuarioId, trxn = null){
        let estado = '6';
        let noValidos = await this.validarDetalleTemporal(empresaId, centroUtilidadId, bodegaId, docTmpId, usuarioId);
        if(noValidos.length) throw {msg: `Prductos no validos : ${noValidos.join(',')}`};
        let operario = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.tcrsCtl().tsHlp.tsQry.seleccionarOperarioPorUsuarioId(usuarioId);
        let trx = trxn ? trxn : await this.e008Qry.knex.transaction();
        await this.psfsCtl().psfsHlp.asignarResponsablesPedidos(numeroPedido, estado, operario.operario_id, usuarioId, trx);
        await this.psfsCtl().psfsHlp.psfsQry.terminarEstadoPedido(numeroPedido, ['1', '6'], '1', trx)
        await this.e008Qry.actualizarEstadoDocumentoTemporalFarmacias(numeroPedido, '1', trx)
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
        let justificaciones = docTmpId ?  await this.e008Qry.consultarJustificacionesTemporalesPendientes(docTmpId, usuarioId, codigoProducto) : [];
        if(justificaciones.length) await this.e008Qry.actualizarJustificacionesTemporalesPendientes(docTmpId, usuarioId, codigoProducto, justificacionSeparador, justificacionAuditor, cantidadPendiente, existencia, observacionSeparador, observacionAuditor, trx);
        else await this.e008Qry.ingresarJustificacionesTemporalesPendientes(docTmpId, usuarioId, codigoProducto, justificacionSeparador, justificacionSeparador, cantidadPendiente, existencia, justificacionAuditor)
        if(!trxn) trx.commit();
    }



    async consultarDocumentosTemporalesClientes(empresaId, centroUtilidadId, bodegaId ,terminoBusqueda , tipo, pagina){
        let objTemporales:any = {};
        let temporales = await this.e008Qry.consultarDocumentosTemporalesClientes(empresaId, centroUtilidadId, bodegaId ,terminoBusqueda , tipo, pagina);
        console.log('temporales ::::::::::::::::::::::::::::', temporales.length , temporales);
        if(temporales.length){
            let detalleGeneral = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.obtenerResponsablesDelPedido(temporales.map(el => el.numero_pedido));
            console.log('detalleGeneral ::::::::::::::::::::::::::::', detalleGeneral);
            detalleGeneral.forEach(item => {
                if(objTemporales[item.numero_pedido])
                    objTemporales[item.numero_pedido].push(item);
                else
                    objTemporales[item.numero_pedido] = [item];
            });
            console.log('objTemporales ::::::::::::::::::::::::::::', objTemporales);
            temporales.forEach(item => {
                item.responsables = objTemporales[item.numero_pedido];
            })
            if(temporales.length != Object.keys(objTemporales).length) throw {msg: "Error al validar el detalle clientes"};

            temporales.forEach(temporal => {
                let responsables = temporal.responsables.filter(el => (parseInt(el.estado) === 7 && parseInt(el.sw_terminado) === 0) || (parseInt(el.estado) === 1 && parseInt(el.sw_terminado) === 1));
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
    async actualizarTipoDocumentoTemporalClientes(documentoTemporalId, bodegasDocId, numeroPedido, usuarioId){
        let estado = '2';
        let estadoPedido = '7'; //En auditora
        let responsables = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.obtenerResponsablesDelPedido(numeroPedido);
        let existeEstadoAuditoria = false;
        let _responsables = [];
        responsables.forEach(responsable => {
            if (responsable.estado === '7' && responsable.sw_terminado === '0') existeEstadoAuditoria = true;
            if (responsable.usuario_id_responsable === usuarioId && responsable.estado === '7' && responsable.sw_terminado === '0')
                _responsables.push(responsable);
        })
        //deja asignar el documento al auditor siempre y cuando sea el mismo o no exista auditor
        if (_responsables.length > 0 || (_responsables.length === 0 && !existeEstadoAuditoria)) {
            let operario = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.tcrsCtl().tsHlp.tsQry.seleccionarOperarioPorUsuarioId(usuarioId);
            let trx = await this.e008Qry.knex.transaction();
            await this.dsbsCtl().dsbsHlp.dsbsQry.actualizarTipoDocumentoTemporal(documentoTemporalId, usuarioId, bodegasDocId, trx);
            // Actualizar estado documento a "En Auditoria"
            await this.e008Qry.actualizarEstadoDocumentoTemporalClientes(numeroPedido, estado, trx);
            // Actualizar Estado Pedido. a "En Auditoria"
            await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.asignarResponsablesPedidos(numeroPedido, estadoPedido, operario.operario_id, usuarioId, trx);
            trx.commit();
        } else
            throw {msg: 'El pedido esta siendo auditado'}
        return true;
    }

    // Ingresar las justificaciones de los productos pendientes en el desapAcho de CLIENTES / FARMACIAS
    async auditoriaProductosClientes(empresaId, numeroPedido, terminoBusqueda, filtro){
        let listaProductos:Array<any> = [];
        let doc = await this.e008Qry.consultarDocumentoTemporalClientes(numeroPedido, empresaId);
        console.log('doc --- :::::::::::::::::::::::::::::', doc);
        if(!doc) throw {msg: 'El Documento Temporal No Existe'};
        let detallePedido:any = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.consultarDetallePedidoClientes(numeroPedido, empresaId, {...filtro, terminoBusqueda});
        let detalleTemp = await this.dsbsCtl().dsbsHlp.dsbsQry.consultarDetalleMovimientoBodegaTemporalPorTermino(doc.documento_temporal_id,terminoBusqueda, {...filtro, sinAuditar: true}, doc.usuario_id);

        //Por el momento no se considera necesarios ya que es para si los productos del detalle estan repetidos
        // detallePedido = this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.psCtl().psHlp.unificarLotesDetalle(detallePedido);
        console.log('detalleTemp --- :::::::::::::::::::::::::::::', detalleTemp);
        if(detalleTemp.length){
            let justificaciones = await this.e008Qry.consultarJustificacionesTemporalesPendientes(doc.documento_temporal_id, doc.usuario_id,detalleTemp.length ? detalleTemp.map(el => `'${el.codigo_producto}'`) : [])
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
                if(producto.auditado == '0' || (producto.cantidad_pendiente > 0 && !producto.observacion_justificacion_auditor)){
                    producto.cantidad_separada = 0;
                    listaProductos.push(producto);
                }
            }

        })
        console.log('listaProductos --- :::::::::::::::::::::::::::::', listaProductos);
        return listaProductos;
    }


    /**
        * +Descripcion: Datos requeridos para auditar con la justificacion
        * IMPORTANTE: En caso de no enviarse el itemId , pero si el codigoProducto auditara todo el codigo
        * @returns {response {error: bool, payload: any[]}}
    */
    async auditarProductoDocumentoTemporal(docTmpId, usuarioId, codigoProducto, itemId, numeroPedido, auditado, justificacion){
        let trx =  await this.e008Qry.knex.transaction();
        if(auditado && codigoProducto && !itemId){
            let producto:any = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.consultarDetallePedidoClientes(numeroPedido, null, {codigoProducto: true, terminoBusqueda:codigoProducto});
            if(producto.length == 0 || producto.length > 1) {trx.rollback(); throw {msg: 'Error al validar producto detalle'};}
            producto = producto[0];
            if(producto.cantidad_pendiente > 0){
                console.log('Aquii voy :::::::::::::::::::::::::::::::::::::');
                if(!justificacion.justificacionAuditor) {trx.rollback(); throw {msg: 'Hay pendientes la justificación es necesaria'}}
                await this.gestionarJustificacionesTemporalesPendientes(docTmpId, usuarioId, codigoProducto, '', '', justificacion.justificacionAuditor, justificacion.observacionAuditor, producto.cantidad_pendiente, producto.existencia_bodega, trx);
            }
        } else if(!auditado) await this.e008Qry.eliminarJustificacionesTemporalesProducto(docTmpId, codigoProducto, usuarioId, trx);
        let updates = await this.dsbsCtl().dsbsHlp.dsbsQry.auditarProductoMovimientoBodegaTemporal(docTmpId, codigoProducto, itemId, auditado, trx)
        //Normalmente debe hacer un update pero suponiendo el caso en que no hay productos por audtitar  y solo se esta enviando la justuficación
        if(updates == 0 && !justificacion.justificacionAuditor) throw {msg: 'Error al auditar el producto'};
        trx.commit();

    }

    async generarDocumentoDespachoClientes(empresaId, centroUtilidadId, bodegaId, docTmpId, usuarioId, numeroPedido){
        let existeEstadoAuditoria = false;
        let estado = '2';
        await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.validacionReguladoProductoPedido([numeroPedido]);
        await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.validacionValorProductoPedidoDespacho(docTmpId, usuarioId, numeroPedido)
        let noValidos = await this.validarDetalleTemporal(empresaId, centroUtilidadId, bodegaId, docTmpId, usuarioId);
        if(noValidos.length) throw {msg: `prductos no validos: ${noValidos.join(',')}`};
        console.log('Mirame aquiiiiiii');

        let bodegasPedidos:any = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.listarBodegasPedidos({sw_modulo: '0'});
        if(!(bodegaId.includes(['03', 'BQ', 'HC', 'CH', 'CV'])) && !(bodegasPedidos.map(item => item.bodega_id).includes(bodegaId)))
            throw {msg: "No llega la bodega de session (Comunicarse con Sistemas)1", status: 404};
        let tipoPedido:any = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.tipoPedido({numeroPedido, camposAdicionales: true});
        await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.validacionCostoOrigenDestinoDespacho(docTmpId, usuarioId, tipoPedido[0]?.id_orden_pedido_destino == numeroPedido)

        let pedido:any = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.consultarCabeceraPedido(numeroPedido, empresaId);
        let responsables = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.obtenerResponsablesDelPedido(numeroPedido);
        let _responsables = responsables.filter(responsable => {
            if (responsable.estado === '7' && responsable.sw_terminado === '0') existeEstadoAuditoria = true;
            return responsable.usuario_id_responsable == usuarioId && responsable.estado === '7' && responsable.sw_terminado === '0';
        })
        //deja asignar el documento al auditor siempre y cuando sea el mismo o no exista auditor
        if (!(_responsables.length > 0 || (_responsables.length === 0 && !existeEstadoAuditoria)))  throw {msg: 'El pedido esta siendo auditado'}
        let operario = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.tcrsCtl().tsHlp.tsQry.seleccionarOperarioPorUsuarioId(usuarioId);
        let validacion = await this.__validarProductosPedidosClientes(docTmpId, usuarioId, numeroPedido, pedido.detalle)
        if (validacion.productosPendientesInvalidos.length > 0)
            throw {error :true, msg: `Hay ${validacion.productosPendientesInvalidos.length} ${validacion.productosPendientesInvalidos.length > 1 ? 'productos' : 'producto'} con cantidades pendientes invalidas`, payload: validacion};
        else if (validacion.productosNoAuditados.length > 0 || validacion.productosPendientes.length > 0)
            throw {error :true, msg: `Hay ${validacion.productosNoAuditados.length || validacion.productosPendientes.length} ${validacion.productosNoAuditados.length + validacion.productosPendientes.length > 1 ? 'productos' : 'producto'} sin auditar o pendientes sin justificación.`, payload: validacion};
        else if (validacion.productosSinExistencias.length > 0)
            throw {error :true, msg: `Hay ${validacion.productosSinExistencias.length} ${validacion.productosSinExistencias.length > 1 ? 'productos' : 'producto'} con existencias menores a las cantidades ingresadas en la auditoria.`, payload: validacion};
        //Sigue _validar_rotulos_cajas pero no se esta usando

        console.log('Antes del E008', operario);
        let trx =  await this.e008Qry.knex.transaction();
        let doc = await this._generarDocumentoDespachoClientes(docTmpId, usuarioId, numeroPedido, operario.operario_id, trx);
        let detalle:any = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.consultarDetallePedidoClientes(numeroPedido, empresaId, null,trx);
        if(detalle.filter(el => el.cantidad_pendiente_real > 0).length) estado =  '8';
        await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.asignarResponsablesPedidos(numeroPedido, estado, operario.operario_id, usuarioId, trx);
        await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.terminarEstadoPedido(numeroPedido, [estado, '7'], '1', trx);
        //PENDIENTEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE -> no se toma en cuenta por ahora
        //marcar_cajas_como_despachadas
        let pedidoMultiple = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.consultarPedidoMultipleCliente({empresaId, numeroPedido, swTipoPedido: tipoPedido[0]?.sw_tipo_pedido || '1'});


        if(pedidoMultiple){
            let pedidoDestino = await await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.verificarPedidoMultiple(numeroPedido);

            if(pedidoDestino.length){
                //nos fuimos con multiple
                await this.generarOrdenDeCompraAuditado({
                    trx,
                    bodegasPedidos,
                    numeroPedido,
                    usuarioId,
                    empresaId,
                    centroUtilidadId,
                    bodegaId,
                    prefijoDocumento: doc.prefijoDocumento,
                    numeracionDocumento: doc.numeracionDocumento,
                    pedidoMultiple,
                    noValidarOC: true

                });
                await trx.rollback();
                throw {msg: 'Calmado que es multiple'};
            } else { await  trx.rollback(); throw { msg: 'Es multiple pero no cumple la validacion de pedido destino' } }

        } else {
            await trx.rollback();
        }

        return doc;
    }
//
    async generarOrdenDeCompraAuditado(obj){
        if(!obj.bodegasPedidos?.length)
            obj.bodegasPedidos = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.listarBodegasPedidos({sw_modulo: '0'});
        if(!obj.pedidoMultiple){
            obj.pedidoMultiple = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.consultarPedidoMultipleCliente({empresaId: obj.empresaId, numeroPedido: obj.numeroPedido});
            if(!obj.pedidoMultiple) { obj.trx.rollback(); throw { msg: 'El pedido no es multiple' } }
        }
        console.log('obj.pedidoMultiple :::::::::::::', obj.pedidoMultiple);

        let empresaContraria = obj.bodegasPedidos.find(el => el.empresa_id != obj.empresaId);
        let detalle:any = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.consultarDetallePedidoClientes(obj.numeroPedido, obj.empresaId, null, obj.trx);
        let cantidadPendiente = detalle.reduce((acc , currentValue) => acc  + currentValue.cantidad_pendiente_real, 0);
        if(!empresaContraria) { obj.trx.rollback(); throw { msg: 'Error al idenficar la bodega contraria' } }
        let productos = await this.e008Qry.obtenerTotalDetalleDespachoAutomatico(obj.empresaId , obj.prefijoDocumento, obj.numeracionDocumento, obj.trx);
        console.log('productos :::::::::::::::::', productos);
        //cuandp se toma bodegasPedidos[0] es sabiendo que con el {sw_modulo: '0'} se esta onteniendo la ppal (Duana) en el idx 0 y la segundaria(Cosmitet) en el 1
        //sw_origen_destino ::::::::::  0 => pedido multiple de Duana a Cosmitet, 1 => pedido multiple de Cosmitet a Duana.
        obj = {...obj,
            productos,
            codigoProveedor: (obj.pedidoMultiple.sw_origen_destino == 0 ? obj.bodegasPedidos[1] : obj.bodegasPedidos[0]).codigo_proveedor_id,
            bodegasDocId: (obj.pedidoMultiple.sw_origen_destino == 1 ? obj.bodegasPedidos[1] : obj.bodegasPedidos[0]).bodegas_doc_id, //'1634' : '80' ojo en produccion va 1634 en pruebas 1541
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
        let productosActas = await this.e008Qry.listarProductosParaActas(obj.ordenCompraId, obj.trx);
        await this.__generacionAutomatica(obj);

    }


    async __generacionAutomatica(obj){
        let ejecutar = true;
        console.log('obj.pedidoMultiple.sw_estado', obj.pedidoMultiple.sw_estado);
        console.log('bodegasPedidos', obj.bodegasPedidos);
        if (ejecutar && obj.pedidoMultiple.sw_estado === '0' && ((obj.bodegaId === obj.bodegasPedidos[0].bodega_id && obj.pedidoMultiple.sw_origen_destino === 1) || (obj.bodegaId === obj.bodegasPedidos[1].bodega_id && obj.pedidoMultiple.sw_origen_destino === 0) || (obj.bodegaId === obj.bodegasPedidos[1].bodega_id && obj.pedidoMultiple.sw_origen_destino === 1))) {
            await this.__newDocTemporalI002(obj);
        } else { obj.trx.rollback(); throw { msg: 'No cumple los criterios para hacer el ingreso automatico' } }


    }

    async __newDocTemporalI002(obj){
        console.log('bodegasDocId :::::::::::::::::::::::::::::::', obj.bodegasDocId);
        let docTmpId = await this.dsbsCtl().dsbsHlp.dsbsQry.obtenerIdentificadorMovimientoTemporalReturning(obj.bodegasDocId, obj.usuarioId);
        //Despues del insert hace modificar_movimiento_bodega_temporal,  pero actualiza los mismos campos que se insertaron
        await this.dsbsCtl().dsbsHlp.dsbsQry.I002InsertBodegasMovimientoOrdenesCompraTmp({docTmpId, usuarioId: obj.usuarioId, ordenPedidoId: obj.ordenCompraId}, obj.trx);
        console.log('docTmpId :::::::::::::::::::::::::::::::', docTmpId);
    }

            // [
        //         {
        //           empresa_id: '03',
        //           centro_utilidad_id: '1 ',
        //           bodega_id: '03',
        //           orden: '0',
        //           tercero_id: '830023202',
        //           codigo_unidad_negocio: '4',
        //           codigo_proveedor_id: 2071,
        //           bodegas_doc_id: 80
        //         },
        // ]




    observacionPedidoAutomatico(prefijoDocumento, numeracionDocumento){
        return `Orden Generada por documento:  ${prefijoDocumento} - ${numeracionDocumento}`;
    }


    async _generarDocumentoDespachoClientes(docTmpId, usuarioId, numeroPedido, auditorId, trx){
        let doc = await this.dsbsCtl().dsbsHlp._crearDocumento({docTempId: docTmpId, usuarioId}, trx);
        await this.e008Qry.__asignarResponsableDespacho(doc.empresaId, doc.prefijoDocumento, doc.numeracionDocumento, usuarioId, trx);
        await this.e008Qry.__ingresarDocumentoDespachoClientes(docTmpId, usuarioId, doc.empresaId , doc.prefijoDocumento, doc.numeracionDocumento, trx)
        await this.e008Qry.__ingresarJustificacionesDespachos(docTmpId, usuarioId, doc.empresaId , doc.prefijoDocumento, doc.numeracionDocumento, trx)
        await this.__eliminarDocumentoTemporalClientes(docTmpId, usuarioId, trx)
        await this.e008Qry.eliminarJustificacionesTemporalesPendientes(docTmpId, usuarioId, trx);
        await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.actualizarDespachosPedidosCliente(numeroPedido, doc.prefijoDocumento, doc.numeracionDocumento, trx);
        console.log('detalleTemporal ::::::::::::::::::::::::::::::::::::', doc);
        return doc;
    }

    async __eliminarDocumentoTemporalClientes(docTmpId, usuarioId, trx){
        await this.e008Qry.eliminarDespachoTemporalClientes(docTmpId, usuarioId, trx);
        await this.dsbsCtl().dsbsHlp.dsbsQry.eliminarDetalleMovimientoBodegaTemporal(docTmpId, usuarioId, trx);
        await this.dsbsCtl().dsbsHlp.dsbsQry.eliminarMovimientoBodegaTemporal(docTmpId, usuarioId, trx);
    }

    async __validarProductosPedidosClientes(docTmpId, usuarioId, numeroPedido, detalle = null){
        let productosPendientes = [];
        let productosNoAuditados = [];
        let productosSinExistencias = [];
        let productosPendientesInvalidos = [];
        detalle = detalle ? detalle : await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.consultarDetallePedidoClientes(numeroPedido);
        console.log('detalle ::::::::::::::::::::::', detalle);
        let detalleTemporal = await this.dsbsCtl().dsbsHlp.dsbsQry.consultarDetalleMovimientoBodegaTemporal(docTmpId, usuarioId);
        detalle.forEach(function (productoPedido) {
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
                        // Producto que no fue separado y le falta la justificacion del auditor
                        if (cantidad_pendiente > 0 && productoPedido.justificacion_auditor === '') {
                            productosPendientes.push(_prod);
                            //productos_pendientes = __agregarProducto(producto_pedido, productos_pendientes);
                        } else if (productoPedido.item_id > 0) {
                            productosNoAuditados.push(_prod);
                            //productos_no_auditados = __agregarProducto(producto_pedido, productos_no_auditados);
                        }
                    } else {

                        // Verificar que los productos con pendientes esten justificados po el auditor/
                        if (cantidad_pendiente > 0 && productoPedido.justificacion_auditor === '')
                            productosPendientes.push(_prod);
                        else if (productoPedido.auditado === '0')
                            productosNoAuditados.push(_prod);
                    }
                }
            }
        });
        return {productosPendientes, productosNoAuditados, productosSinExistencias, productosPendientesInvalidos};
    }


}

export default E008Helper;
