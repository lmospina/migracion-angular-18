import notasProveedoresQuery from './notasProveedores.query'
import documentosbodegasQuery from './../documentosbodegas/documentosBodegas.query'
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import { glob } from '../../global_helpers/glob';

const number_money = (price) => {
    let newPrice = new Intl.NumberFormat("de-DE").format(price);
    newPrice = '$' + newPrice
        .replace(/(,)/g, "coma")
        .replace(/(\.)/g, "punto")
        .replace(/(coma)/g, ".")
        .replace(/(punto)/g, ",");
    return newPrice;
};

class notasProveedoresHelper {
    Err: Error;
    Glb: Global;
    nProvQry: notasProveedoresQuery

    constructor() {
        this.nProvQry = new notasProveedoresQuery();
        this.Err = new Error()
        this.Glb = new Global()
    }

    bdQry(): documentosbodegasQuery { return new documentosbodegasQuery(); }

    async crearNotaTemporal(obj:any){
        let parametros = obj
        var data = {temporal: {}, factura: {}}
        parametros.empresaId = parametros.empresaId
        parametros.usuarioId = parametros.usuarioId
        parametros.modulo = 'Inv_NotasFacturasProveedor'
        parametros.number_money = number_money
        parametros.conceptoGeneralDefaultCod = '1'
        parametros.conceptoGeneralDefaultNombre = 'Facturacion'
        parametros.conceptoEspecificoDefaultCod = '07'
        parametros.conceptoEspecificoDefaultNombre = 'Medicamentos'
        const concepGenId = parametros.conceptoGeneralDefaultCod

        let response = await this.nProvQry.temporalEncabezado(parametros)
        data.temporal['encabezado'] = response;
        
        let response1 = await this.nProvQry.temporalDetalle(parametros)

        data.temporal['detalle'] = response1;
        data.temporal['detalle'].totalBajaCostoString = number_money(String(data.temporal['detalle'].totalBajaCosto));
        data.temporal['detalle'].totalSubeCostoString = number_money(String(data.temporal['detalle'].totalSubeCosto))
        ;
        
        let response2 = await this.nProvQry.ParametrosNota(parametros)
        data['parametrosNota'] = response2[0]
        
        let response3 = await this.nProvQry.conceptosGenerales()
        data['conceptosGenerales'] = response3
        
        let response4 = await this.nProvQry.conceptosEspecificos({conceptoGeneral: concepGenId})
        data['conceptosEspecificos'] = response4
        
        let response5 = await this.nProvQry.facturaDetalle(parametros, data.temporal['detalle'].all, response4)
        data.factura['detalle'] = response5
        
        data.factura['detalle'].forEach(element => {
            element.check = false
        });
        
        let response6 = await this.nProvQry.ParametrosRetencion(parametros, data.temporal)
        data['retencionAnual'] = response6;

        data.temporal['encabezado'].totalConRetenciones =
                (
                    (
                        (
                            (
                                (data.temporal['encabezado'].total) -
                                data['retencionAnual'].retencionFuente) -
                            data['retencionAnual'].retencionIca) -
                        data['retencionAnual'].retencionIva) -
                    data.temporal['encabezado'].valor_descuento);
            data.temporal['encabezado'].totalConRetencionesString = number_money(String(data.temporal['encabezado'].totalConRetenciones));

        return data
    }

    async agregarDetalleTemporal(obj: any, trxn = null){
        let trx = trxn ? trxn : await this.nProvQry.knex.transaction();
        glob.trx = trx;

        obj.data.forEach(element => {
            element.empresaId = obj.empresaId
            element.usuarioId = obj.usuarioId
        });

        let result = await this.nProvQry.guardarTemporalDetalle(obj.data, trx)

        // if(!trxn) trx.rollback();
        if(!trxn) trx.commit();

        return result
    }

    async crearNota(obj: any, trxn = null){
        let trx = trxn ? trxn : await this.nProvQry.knex.transaction();
        glob.trx = trx;

        let parametros = obj.data;
        let parametrosNota = parametros.parametrosNota;
        let temporal = parametros.temporal;
        let tiposNotas = [];

        const debito = {
            encabezado: temporal.encabezado,
            documentoId: parametrosNota.documento_id_debito,
            parametros: parametrosNota,
            prefijo: parametrosNota.prefijo_debito,
            numeracion: parametrosNota.numeracion_debito,
            items: temporal.detalle.bajaCosto,
            tabla: 'inv_notas_debito_proveedor',
            tablaDetalle: 'inv_notas_debito_proveedor_d',
            tipoNota: 'debito',
            valorNota: temporal.detalle.totalBajaCosto,
            signo: '-'
        };
        const credito = {
            encabezado: temporal.encabezado,
            documentoId: parametrosNota.documento_id_credito,
            parametros: parametrosNota,
            prefijo: parametrosNota.prefijo_credito,
            numeracion: parametrosNota.numeracion_credito,
            items: temporal.detalle.subeCosto,
            tabla: 'inv_notas_credito_proveedor',
            tablaDetalle: 'inv_notas_credito_proveedor_d',
            tipoNota: 'credito',
            valorNota: temporal.detalle.totalSubeCosto,
            signo: '+'
        };

        if(debito.items.length > 0){
            tiposNotas.push(debito);
        }
        if(credito.items.length > 0){
            tiposNotas.push(credito);
        }
        
        await this.__recorrerNotas(tiposNotas, trx)
        
        // if(!trxn) trx.rollback();
        if(!trxn) trx.commit();

        return
    }
    
    async __recorrerNotas(notas, trx){
        let lengthDatos = notas.length
        let count = 0
        let item: any

        while (count < lengthDatos) {
            let llave = Object.keys(notas)[count];
            item = notas[llave];
            count++
        
            await this.nProvQry.insertNotaProveedor(item,trx)
        
            await this.nProvQry.insertNotaProveedorDetalle(item,trx)
        
            await this.nProvQry.updateFacturasProveedores(item,trx)
        
            await this.nProvQry.updateDocumentos(item,trx)
        
            await this.nProvQry.eliminarProductosTemporal(item,trx)
            
            if(count == lengthDatos){
                return 
            }
        }
    }

    async verNotasFactura(obj:any){

        let notas = {
            encabezado: {},
            tipos: {
                all: [],
                debito: {
                    detalle: []
                },
                credito: {
                    detalle: []
                },
                devolucion: {
                    detalle: []
                }
            }
        };

        let parametros = obj;
        parametros.number_money = number_money;
        parametros.tabla = 'inv_notas_debito_proveedor'
        parametros.empresaId = parametros.empresaId;

        let notasDebito = await this.nProvQry.verNotasFactura(parametros)
        notas.tipos.debito['titulo'] = 'Debito'
        notas.tipos.debito['nombre'] = 'debito'
        if(notasDebito && notasDebito.length > 0){
            notas.tipos.debito.detalle = notasDebito;
            notas.tipos.all = notas.tipos.all.concat(notas.tipos.debito);
        }

        parametros.tabla = 'inv_notas_credito_proveedor'
        let notasCredito = await this.nProvQry.verNotasFactura(parametros)
        notas.tipos.credito['titulo'] = 'Credito';
        notas.tipos.credito['nombre'] = 'credito';
        if(notasCredito && notasCredito.length > 0){
            notas.tipos.credito.detalle = notasCredito;
            notas.tipos.all = notas.tipos.all.concat(notas.tipos.credito);
        }

        let notasDevolucion = await this.nProvQry.verNotasDevolucion(parametros)
        notas.tipos.devolucion['titulo'] = 'Devolucion';
        notas.tipos.devolucion['nombre'] = 'devolucion';
        if(notasDevolucion && notasDevolucion.length > 0){
            notas.tipos.devolucion.detalle = notasDevolucion;
            notas.tipos.all = notas.tipos.all.concat(notas.tipos.devolucion);
        }


        if(notas.tipos.all.length > 0){
            notas.encabezado['facturaId'] = notas.tipos.all[0].detalle[0].numero_factura;
        }

        return notas
    }

    async parametrosRetencion(obj: any){
        let bdQry:documentosbodegasQuery = this.bdQry();
        let result = await bdQry.listarParametrosRetencion(obj)
        return result
    }

    async generarPdf(params: any){
        let parametros_retencion = params.data.notaTemporal.retencionAnual
        let parametros_cabecera = params.data.notaTemporal.temporal.encabezado
        let parametros_devolucion = params.data.notaProveedor.tipos.devolucion
        let logo = ''

        if (params.tipo == 3) {
            if (params.empresaId == '03') {
                params['empresaString'] = 'DUANA'
                logo = 'logocliente.png'
            }else if (params.empresaId == 'EC') {
                params['empresaString'] = 'COSMITET'
                logo = 'cosmitet.png'
            }
            params['tipoMovimiento'] = 'E'
            params['bodegaDocId'] = 'E012'
            
            
            let documento = {
                'cabecera': params,
                'detalle': params.row,
                'footerr': {
                  nombreUsuario: params.nombreUsuario,
                  fechaActual: this.Glb.dateFrmt2(new Date()),
                },
                serverUrl: params.serverUrl,
                logo
            }

            let formatoDocumentoPdf = 'notasReportDevolucion.html'
            
            console.log("generarPdf documento ----------------------- ", documento);

            // return
            // try {
            //     let obj = {
                //       name: this.Glb.ramdom(10) + "_" + this.Glb.dateFrmt1(new Date()),
            //       html: `./sources/notasProveedores/reports/${formatoDocumentoPdf}`, //-----------------
            //       helpers: { formatMoney: this.Glb.formatMoney },
            //       fechaActual: this.Glb.dateFrmt1(new Date()),
            //       data: { info: documento },
            //       makeHtml: true,
            //       serverUrl: params.serverUrl,
            //       margin: "100px",
            //       footer: {
            //         contents: {
            //           default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>PRB</p>`
            //         }
            //       },
            //     }
          
            //     console.log("obj para pdf >>>> ", obj);
            //     const response = await this.Glb.generatePdf(obj);
            //     return response;
            // } catch (error) {
            //     console.log("algo esta mal >>> ", error);
            // }

        }else {

            params.row.totalReteFuente = 0;
            params.row.totalReteIca = 0;
            params.row.totalReteIva = 0;
            params.row.totalIva = 0;
            params.row.reteFuente = 0;
            params.row.reteIca = 0;
            params.row.totalNotaConRetenciones = 0;

            let reteFuente = 0;
            let reteIca = 0;
            let reteIva = 0;
            let totalIva = 0;
            let subtotal = 0;

            
            params.row['valor_iva'] = params.row.valorNota * (params.row.porc_iva/100)
            params.row['valorIvaString'] = number_money(String(params.row['valor_iva']))
            
            params.row['valor_nota_con_iva'] = params.row['valor_nota_con_iva'] + params.row['valor_iva']
            params.row['valorNotaConIvaString'] = number_money(String(params.row['valor_nota_con_iva']))
            // valorNotaConIvaString
            console.log("params.row ------------------------------ ", params.row);
            let totalReteFuente = 0
            let totalReteIca = 0
            
            if (parametros_retencion.sw_rtf == '2' || parametros_retencion.sw_rtf == '3') {
                if (parametros_cabecera.subtotal >= parseInt(parametros_retencion.base_rtf)) {
                    for (let item of params.row.detalle) {
                        console.log("params.row.detalle  -------------------------- ", item);
                        
                        params.data.notaTemporal.retencionAnual.retencionFuente += item.valorConcepto * (parseFloat(params.row.porc_rtf)/100)
                        params.data.notaTemporal.retencionAnual.retencionFuenteString = number_money(String(params.data.notaTemporal.retencionAnual.retencionFuente))
                    }
                }
            }
            
            if (parametros_retencion.sw_ica == '2' || parametros_retencion.sw_ica == '3') {
                if (parametros_cabecera.subtotal >= parseInt(parametros_retencion.base_ica)) {
                    for (let item of params.row.detalle) {
                        params.data.notaTemporal.retencionAnual.retencionIca += item.valorConcepto * (parseFloat(params.row.porc_ica)/100)
                        params.data.notaTemporal.retencionAnual.retencionIcaString = number_money(String(params.data.notaTemporal.retencionAnual.retencionIca))
                    }
                }
            }
            
            if (params.row.porc_iva != '0.00') {
                params.data.notaTemporal.retencionAnual.retencionIva = params.row.valor_iva * (parseFloat(params.row.porc_rtiva)/100)
                params.data.notaTemporal.retencionAnual.retencionIvaString = number_money(String(params.data.notaTemporal.retencionAnual.retencionIva))
            }

            params.row['valor_total'] = params.row.valorNota + (params.row['valor_iva']) - ( parametros_retencion.retencionFuente + parametros_retencion.retencionIca + parametros_retencion.retencionIva )
            params.row['valorTotalString'] = number_money(String(params.row['valor_total']))

            
            if (params.empresaId == '03') {
                logo = 'logocliente.png'
            }else if (params.empresaId == 'EC') {
                logo = 'cosmitet.png'
            }else{
                logo = 'logocliente.png'
            }

            params.row.itemsHtml = `
                <tr align="center">
                    <td><p><b>CODIGO PRODUCTO</b></p></td>
                    <td><p><b>DESCRIPCION</b></p></td>
                    <td><b>CANTIDAD</b></td>
                    <td><b>%IVA</b></td>
                    <td><b>VALOR UND.</b></td>
                    <td><b>VALOR UND. + IVA</b></td>         
                    <td><b>VALOR TOTAL + IVA</b></td>                                           
                </tr>
            `;

            for (let item of params.row.detalle) {
                item.descripcion = item.descripcion.toLowerCase();
        
                reteFuente = 0;
                reteIca = 0;
                reteIva = 0;
                totalIva = 0;
        
                if(!item.cantidad_devuelta) {
                    item.cantidad_devuelta = 0;
                }
        
                if(item.porc_iva > 0) {
                    item.porc_iva = item.porc_iva / 100;
                }else{
                    item.porc_iva = 0;
                }
                totalIva = (item.valorUnitario * (item.cantidad - item.cantidad_devuelta)) * item.porc_iva;
                subtotal += item.valorUnitario * item.cantidad;
        
                // if(params.row.retencionAnual.sw_rtf === '2' || params.row.retencionAnual.sw_rtf === '3') {
                //     if (item.subtotal >= params.row.retencionAnual.base_rtf) {
                //         parseFloat(reteFuente = item.valor_concepto * (item.porc_rtf / 100));
                //     }
                // }
                // if(params.row.retencionAnual.sw_ica === '2' || params.row.retencionAnual.sw_ica === '3') {
                //     if(item.subtotal >= params.row.retencionAnual.base_ica) {
                //         parseFloat(reteIca = item.valor_concepto * (item.porc_ica / 1000));
                //     }
                // }
                /*  CONDICIONAL COMENTADO EN EL PHP
                    if($parametros_retencion['sw_reteiva']=='2' ||$parametros_retencion['sw_reteiva']=='3')
                        if($dtl['iva'] >= $parametros_retencion['base_reteiva'])
                            $ret_iva = $dtl['iva']*($this->datos['porc_rtiva']/100);
                */
                // params.row.totalReteFuente += reteFuente;
                // params.row.totalReteIca += reteIca;
                // params.row.totalReteIva += reteIva;
                params.row.totalIva += totalIva;
        
                // item.descripcion.charAt(0) = item.descripcion.charAt(0).toUpperCase();
        
                params.row.itemsHtml += `                    
                    <tr align="center">
                        <td>${item.codigo_producto}</td>
                        <td align="left">${item.descripcion}</td>
                        <td>${item.cantidad}<input type="hidden" name="cantidad0" id="cantidad0" value="40040"></td>
                        <td class="normal_10AN">${item.porc_iva}</td>
                        <td class="normal_10AN">${item.valorUnitarioString}</td>                       
                        <td class="normal_10AN">${item.conceptoUnidadString}</td>     
                        <td class="normal_10AN">${item.valorConceptoString}</td>                                                                                                                                                                               
                    </tr>
                    <tr class="modulo_list_oscuro">
                        <td style="border-right: 0px;">
                            <p><b>OBSERVACION:</b></p>                                                                                                                                                                                                                            
                        </td>
                        <td colspan="6" style="border-left: 0px; text-align: justify;">
                            <p>${item.observacion}</p>
                        </td>                        
                    </tr>
                `;
            }


            // if(parametros_retencion.sw_rtf === '2' || params.row.retencionAnual.sw_rtf === '3') {
            //     if (parseFloat(params.row.subtotal) >= parseFloat(params.row.retencionAnual.base_rtf)) {
            //         totalReteFuente = parseFloat(subtotal * (params.row.porc_rtf / 100));
            //     }
            // }
            // if(params.row.retencionAnual.sw_ica === '2' || params.row.retencionAnual.sw_ica === '3') {
            //     if(parseFloat(params.row.subtotal) >= parseFloat(params.row.retencionAnual.base_ica)) {
            //         totalReteIca = parseFloat(subtotal * (params.row.porc_ica / 1000));
            //     }
            // }

            // params.row.totalReteFuenteString = parametros.number_money(String(totalReteFuente));
            // params.row.totalReteIcaString = parametros.number_money(String(totalReteIca));
            // params.row.totalReteIvaString = parametros.number_money(String(params.row.totalReteIva));
            // params.row.totalIvaString = parametros.number_money(String(params.row.totalIva));
            // // params.row.totalNotaSinRetenciones = parseFloat(params.row.valorNota - params.row.totalReteFuente - params.row.totalReteIca - params.row.totalReteIva - params.row.totalIva);
            // params.row.totalNotaSinRetenciones = parseFloat(params.row.valorNota - params.row.totalIva);
            // params.row.totalNotaSinRetencionesString = parametros.number_money(String(params.row.totalNotaSinRetenciones));
            // // params.row.totalNotaConRetenciones = parseFloat(params.row.valorNota);
            // params.row.totalNotaConRetenciones = parseFloat(params.row.valorNota - (totalReteFuente + totalReteIca));
            // params.row.totalNotaConRetencionesString = parametros.number_money(String(params.row.totalNotaConRetenciones));
    
            let documento = {
                'cabecera': params.data,
                'detalle': params.row,
                'footerr': {
                  nombreUsuario: params.nombreUsuario,
                  fechaActual: this.Glb.dateFrmt2(new Date()),
                },
                serverUrl: params.serverUrl,
                logo: logo
            }
    
            let formatoDocumentoPdf = 'notasReport.html'
    
            try {
                let obj = {
                  name: this.Glb.ramdom(10) + "_" + this.Glb.dateFrmt1(new Date()),
                  html: `./sources/notasProveedores/reports/${formatoDocumentoPdf}`, //-----------------
                  helpers: { formatMoney: this.Glb.formatMoney },
                  fechaActual: this.Glb.dateFrmt1(new Date()),
                  data: { info: documento },
                  makeHtml: true,
                  serverUrl: params.serverUrl,
                  margin: "100px",
                  footer: {
                    contents: {
                      default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>PRB</p>`
                    }
                  },
                }
          
                console.log("obj para pdf >>>> ", obj);
                const response = await this.Glb.generatePdf(obj);
                return response;
            } catch (error) {
                console.log("algo esta mal >>> ", error);
            }
        }

    }
}

export default notasProveedoresHelper;