import { Component, OnInit } from '@angular/core';
import { Router } from "@angular/router";
import { Location } from '@angular/common';
import Tabla from '../../../../helpers_g/tabla';
import Form from '../../../../helpers_g/form';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import { FacturacionDespachosService } from '../../../../services/FacturacionDespachos/facturacion-despachos/facturacion-despachos.service';
import { DialogConfirmarComponent } from '../../../../component_utilities/dialog-confirmar/dialog-confirmar.component';

@Component({
  selector: 'app-facturar-despachos',
  templateUrl: './facturar-despachos.component.html',
  styleUrls: ['./facturar-despachos.component.scss']
})
export class FacturarDespachosComponent implements OnInit {

    cliente:any = {};
    pedidos:Array<any> = [];
    documentos:Array<any> = [];
    docs:any = {};
    tipoPagoFactura:string = '';
    documento:any = '';
    filtroBusqueda:string = '';
    columnas:any = {...this.tabla.columnas};
    loading:boolean = false;
    page = {limit: this.tabla.limit, count: this.tabla.limit, offset: 0, pageSize: this.tabla.limit, number: 1}

    constructor(
        private srvc: FacturacionDespachosService,
        public dialog: NgDialogAnimationService,
        public tabla: Tabla,
        public form: Form,
        private router: Router,
        private location: Location,
        private _snackBar: SnackBarService
    ) { }

    ngOnInit(): void {
        const state:any = this.location.getState();
        let documentos = JSON.parse(this.srvc.modulo.variables.find(el => el.nombre == 'Documentos Facturación')?.valor || '{}');
        if(this.srvc.emp.empresa_id && documentos[this.srvc.emp.empresa_id])
            this.documentos = documentos[this.srvc.emp.empresa_id];



        this.cliente = {
            "tipo_id_tercero": "NIT",
            "tercero_id": "901601000",
            "direccion": "CR 34 4 A 95",
            "telefono": "",
            "email": "saludmedcol@gmail.com",
            "nombre_tercero": "SALUD MEDCOL S.A.S.",
            "tipo_bloqueo_id": "1",
            "departamento": "VALLE DEL CAUCA",
            "pais": "COLOMBIA",
            "municipio": "CALI",
            "contrato_cliente_id": 2574
        };
        this.pedidos = [
            {
              "prefijo": "RBD",
              "numero": 151,
              "tipo_id_tercero": "NIT",
              "tercero_id": "901601000",
              "nombre_tercero": "SALUD MEDCOL S.A.S.",
              "direccion": "CR 34 4 A 95",
              "pedido_cliente_id": 273434,
              "fecha_registro": "2023-09-22T13:53:16.600Z",
              "tipo_id_vendedor": "CC ",
              "vendedor_id": "13411557",
              "empresa_id": "03",
              "nombre": "MARTIN URBINA",
              "observacion": "VENCIMIENTO MAYOR A 1 AÑO / FAVOR DESPACHAR HOY ANTES DE LAS 5 PM A LA DIRECCIÓN  Autopista Calle 10  # 67-47",
              "telefono": "",
              "seleccionado": false,
              "documentos": [
                {
                  "pedido_cliente_id": 273434,
                  "numero": 151,
                  "prefijo": "RBD",
                  "empresa_id": "03",
                  "tipo_id_tercero": "NIT",
                  "tercero_id": "901601000",
                  "tiene_iva": ""
                }
              ]
            },
            {
              "prefijo": "RBD",
              "numero": 146,
              "tipo_id_tercero": "NIT",
              "tercero_id": "901601000",
              "nombre_tercero": "SALUD MEDCOL S.A.S.",
              "direccion": "CR 34 4 A 95",
              "pedido_cliente_id": 273428,
              "fecha_registro": "2023-09-22T13:29:42.800Z",
              "tipo_id_vendedor": "CC ",
              "vendedor_id": "13411557",
              "empresa_id": "03",
              "nombre": "MARTIN URBINA",
              "observacion": "VTO MAYOR A 1 AÑO",
              "telefono": "",
              "seleccionado": false,
              "documentos": [
                {
                  "pedido_cliente_id": 273428,
                  "numero": 146,
                  "prefijo": "RBD",
                  "empresa_id": "03",
                  "tipo_id_tercero": "NIT",
                  "tercero_id": "901601000",
                  "tiene_iva": ""
                }
              ]
            },
            {
              "prefijo": "RBD",
              "numero": 168,
              "tipo_id_tercero": "NIT",
              "tercero_id": "901601000",
              "nombre_tercero": "SALUD MEDCOL S.A.S.",
              "direccion": "CR 34 4 A 95",
              "pedido_cliente_id": 273422,
              "fecha_registro": "2023-09-22T13:03:41.900Z",
              "tipo_id_vendedor": "CC ",
              "vendedor_id": "13411557",
              "empresa_id": "03",
              "nombre": "MARTIN URBINA",
              "observacion": "VENCIMIENTO MAYOR A 1 AÑO / FAVOR DESPACHAR HOY ANTES DE LAS 5 PM A LA DIRECCIÓN  Autopista Calle 10  # 67-47",
              "telefono": "",
              "seleccionado": false,
              "documentos": [
                {
                  "pedido_cliente_id": 273422,
                  "numero": 168,
                  "prefijo": "RBD",
                  "empresa_id": "03",
                  "tipo_id_tercero": "NIT",
                  "tercero_id": "901601000",
                  "tiene_iva": ""
                }
              ]
            },
            {
              "prefijo": "RBD",
              "numero": 148,
              "tipo_id_tercero": "NIT",
              "tercero_id": "901601000",
              "nombre_tercero": "SALUD MEDCOL S.A.S.",
              "direccion": "CR 34 4 A 95",
              "pedido_cliente_id": 273420,
              "fecha_registro": "2023-09-22T13:03:30.100Z",
              "tipo_id_vendedor": "CC ",
              "vendedor_id": "13411557",
              "empresa_id": "03",
              "nombre": "MARTIN URBINA",
              "observacion": "VENCIMIENTO MAYOR A 1 AÑO / FAVOR DESPACHAR HOY ANTES DE LAS 5 PM A LA DIRECCIÓN  Autopista Calle 10  # 67-47",
              "telefono": "",
              "seleccionado": false,
              "documentos": [
                {
                  "pedido_cliente_id": 273420,
                  "numero": 148,
                  "prefijo": "RBD",
                  "empresa_id": "03",
                  "tipo_id_tercero": "NIT",
                  "tercero_id": "901601000",
                  "tiene_iva": ""
                }
              ]
            },
            {
              "prefijo": "RBD",
              "numero": 149,
              "tipo_id_tercero": "NIT",
              "tercero_id": "901601000",
              "nombre_tercero": "SALUD MEDCOL S.A.S.",
              "direccion": "CR 34 4 A 95",
              "pedido_cliente_id": 273337,
              "fecha_registro": "2023-09-21T19:26:26.800Z",
              "tipo_id_vendedor": "CC ",
              "vendedor_id": "13411557",
              "empresa_id": "03",
              "nombre": "MARTIN URBINA",
              "observacion": "VTO MAYOR A 1 AÑO",
              "telefono": "",
              "seleccionado": false,
              "documentos": [
                {
                  "pedido_cliente_id": 273337,
                  "numero": 149,
                  "prefijo": "RBD",
                  "empresa_id": "03",
                  "tipo_id_tercero": "NIT",
                  "tercero_id": "901601000",
                  "tiene_iva": ""
                }
              ]
            },
            {
              "prefijo": "RBD",
              "numero": 77,
              "tipo_id_tercero": "NIT",
              "tercero_id": "901601000",
              "nombre_tercero": "SALUD MEDCOL S.A.S.",
              "direccion": "CR 34 4 A 95",
              "pedido_cliente_id": 273291,
              "fecha_registro": "2023-09-21T16:32:49.200Z",
              "tipo_id_vendedor": "CC ",
              "vendedor_id": "67039648",
              "empresa_id": "03",
              "nombre": "CAICEDO CASTAÑO TATIANA",
              "observacion": "LEGALIZACION",
              "telefono": "",
              "seleccionado": false,
              "documentos": [
                {
                  "pedido_cliente_id": 273291,
                  "numero": 77,
                  "prefijo": "RBD",
                  "empresa_id": "03",
                  "tipo_id_tercero": "NIT",
                  "tercero_id": "901601000",
                  "tiene_iva": ""
                }
              ]
            },
            {
              "prefijo": "RBD",
              "numero": 76,
              "tipo_id_tercero": "NIT",
              "tercero_id": "901601000",
              "nombre_tercero": "SALUD MEDCOL S.A.S.",
              "direccion": "CR 34 4 A 95",
              "pedido_cliente_id": 273288,
              "fecha_registro": "2023-09-21T16:26:55.000Z",
              "tipo_id_vendedor": "CC ",
              "vendedor_id": "67039648",
              "empresa_id": "03",
              "nombre": "CAICEDO CASTAÑO TATIANA",
              "observacion": "LEGALIZACION",
              "telefono": "",
              "seleccionado": false,
              "documentos": [
                {
                  "pedido_cliente_id": 273288,
                  "numero": 76,
                  "prefijo": "RBD",
                  "empresa_id": "03",
                  "tipo_id_tercero": "NIT",
                  "tercero_id": "901601000",
                  "tiene_iva": ""
                }
              ]
            },
            {
              "prefijo": "RBD",
              "numero": 74,
              "tipo_id_tercero": "NIT",
              "tercero_id": "901601000",
              "nombre_tercero": "SALUD MEDCOL S.A.S.",
              "direccion": "CR 34 4 A 95",
              "pedido_cliente_id": 273285,
              "fecha_registro": "2023-09-21T16:07:34.300Z",
              "tipo_id_vendedor": "CC ",
              "vendedor_id": "67039648",
              "empresa_id": "03",
              "nombre": "CAICEDO CASTAÑO TATIANA",
              "observacion": "LEGALIZACION / SALUD MENTAL.",
              "telefono": "",
              "seleccionado": false,
              "documentos": [
                {
                  "pedido_cliente_id": 273285,
                  "numero": 74,
                  "prefijo": "RBD",
                  "empresa_id": "03",
                  "tipo_id_tercero": "NIT",
                  "tercero_id": "901601000",
                  "tiene_iva": ""
                }
              ]
            },
            {
              "prefijo": "RBD",
              "numero": 73,
              "tipo_id_tercero": "NIT",
              "tercero_id": "901601000",
              "nombre_tercero": "SALUD MEDCOL S.A.S.",
              "direccion": "CR 34 4 A 95",
              "pedido_cliente_id": 273284,
              "fecha_registro": "2023-09-21T16:01:21.900Z",
              "tipo_id_vendedor": "CC ",
              "vendedor_id": "67039648",
              "empresa_id": "03",
              "nombre": "CAICEDO CASTAÑO TATIANA",
              "observacion": "LEGALIZACION / SALUD MENTAL.",
              "telefono": "",
              "seleccionado": false,
              "documentos": [
                {
                  "pedido_cliente_id": 273284,
                  "numero": 73,
                  "prefijo": "RBD",
                  "empresa_id": "03",
                  "tipo_id_tercero": "NIT",
                  "tercero_id": "901601000",
                  "tiene_iva": ""
                }
              ]
            },
            {
              "prefijo": "RBD",
              "numero": 72,
              "tipo_id_tercero": "NIT",
              "tercero_id": "901601000",
              "nombre_tercero": "SALUD MEDCOL S.A.S.",
              "direccion": "CR 34 4 A 95",
              "pedido_cliente_id": 273282,
              "fecha_registro": "2023-09-21T15:20:34.900Z",
              "tipo_id_vendedor": "CC ",
              "vendedor_id": "67039648",
              "empresa_id": "03",
              "nombre": "CAICEDO CASTAÑO TATIANA",
              "observacion": "LEGALIZACION / SALUD MENTAL.",
              "telefono": "",
              "seleccionado": false,
              "documentos": [
                {
                  "pedido_cliente_id": 273282,
                  "numero": 72,
                  "prefijo": "RBD",
                  "empresa_id": "03",
                  "tipo_id_tercero": "NIT",
                  "tercero_id": "901601000",
                  "tiene_iva": ""
                }
              ]
            }
        ];


        // if(state?.cliente){
        //     this.cliente = state.cliente;
            // this.pedidos = state.pedidos;
        // }
        this.inicializarTabla();
    }

    /**
      * +Descripcion: funcion que es llamada al buscar pedidos ya sea mediante enter o click en el icono de buscar
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
     async buscadorPedidosClientes(event: any) {
        console.log('event ============================================', event );
        if (this.form.enterOrNoButton(event.which)) {
            await this.listarPedidosClientes();

        }
    }

    /**
      * Descripcion: funcion encargada de settear los campos de la tabla
      * @returns {void}
    */
    inicializarTabla() {
        // let width = 150;
        let columns:any = [
            {name: '#Pedido', prop: 'pedido_cliente_id', width: 30},
            {name: 'Vendedor', width: 200, val: (data) => data.tipo_id_vendedor + '-' + data.vendedor_id + ': ' + data.nombre},
            {name: '#Fecha', prop: 'fecha_registro', width: 50},
            {name: '#Factura', width: 410},
            {name: 'Opc', width: 20},
            {name: ' ', width: 20}
        ];
        this.columnas.cols = columns;
        this.columnas.allColumns = columns;
    }

    async generarFactura(agrupada:boolean, despacho:any = null){
        this.router.navigateByUrl(`/FacturacionDespachos/%23/Despacho`, { state: {step: 0, prefijo: 'FED', facturaFiscal: 26} });
        // this.tipoPagoFactura = '3';
        // this.documento = this.documentos[0];
        // if(!this.documento?.documentoId || !this.tipoPagoFactura)
        //     this._snackBar.open('El tipo de pago y docuemnto de facturación son requeridos', 'w')
        // else if(agrupada && Object.keys(this.docs).length < 2)
        //     this._snackBar.open('Debe seleccionar mas de un despacho', 'w')
        // else{
        //     const dialogRef = this.dialog.open(DialogConfirmarComponent, {
        //         data: {title: `Generar factura ${agrupada ? 'agrupada' : 'individual'}`, mensaje: `Confirma que realizara la facturacion , con el prefijo ${this.documento.prefijo} ?
        //                     ${agrupada ? `Para los despachos ${Object.values(this.docs).map(el => Object.keys(el).join(', ')).join(', ')}?` : `` }`}, height: 'auto', width: '40%',});
        //     dialogRef.afterClosed().subscribe(async result => {
        //         await this.generacionFactura(agrupada, despacho);
        //     })
        // }
    }

    async generacionFactura(agrupada: boolean, despacho:any = null){
        let documentos:Array<any> = [];
        if(!agrupada){
            let despachosSeleccionados:number = 0;
            console.log('this.documento ::::::::::::::::::', this.documento);
            despacho.documentos.forEach(item => {
                if(item.individual) despachosSeleccionados++;
            });

            if(Object.keys(this.docs).length == 0)
                this._snackBar.open('Debe haber por lo menos un despacho seleccionado', 'w');
            else if(Object.keys(this.docs).length > 1)
                this._snackBar.open('Solo debe de haber un pedido seleccionado.', 'w');
            else if(despachosSeleccionados != 1)
                this._snackBar.open('Debe    seleccionar un despacho', 'w')
            else {
                documentos = Object.values(this.docs[despacho.pedido_cliente_id]);
                documentos = documentos.filter(el => el.pedido_cliente_id == despacho.pedido_cliente_id);
            }
        } else
            Object.values(this.docs).forEach((el:any) => { documentos = [...documentos, ...Object.values(el)]})
        if(!documentos.length) return false;
        let response = await this.srvc.post(agrupada  ? 'generarFacturaAgrupada' : 'generarFacturaIndividual', {
            terminoBusqueda: this.filtroBusqueda,
            empresa: this.srvc.emp.empresa_id,
            pagina: 1,
            tipoIdTercero: this.cliente.tipo_id_tercero,
            terceroId: this.cliente.tercero_id,
            tipoPago: this.tipoPagoFactura,
            pedido: despacho,
            documentos,
            documentoId: this.documento.documentoId,
            facturacionCosmitet: 0,
        });
        if(this._snackBar.valError(response)) return;
        response = response. payload;
        this._snackBar.open('Se ha generado correctamente la factura')
        const dialogRef = this.dialog.open(DialogConfirmarComponent, {
            data: {title: 'Resultado sincronizacion', mensaje: `
                <h2 style="display: inline; margin: 0">Respuesta WS:</h2> <h3 style="display: inline; margin: 0;"> No sincronizado</h3><br>
                <h2 style="display: inline; margin: 0">Respuesta BD:</h2> <h3 style="display: inline; margin: 0;"> Log Registrado Correctament</h3><br>
                <h2 style="display: inline; margin: 0">Cliente:</h2> <h3 style="display: inline; margin: 0;"> ${response.tipoIdTercero}-${response.terceroId} </h3><br>
                <h2 style="display: inline; margin: 0">Factura:</h2> <h3 style="display: inline; margin: 0;"><b>${response.prefijo}-${response.facturaFiscal}</b></h3>
            `, esHtml: true, _quitarBotones: true}, height: 'auto', width: '40%',});
        dialogRef.afterClosed().subscribe(async result => {
            this.router.navigateByUrl(`/FacturacionDespachos/%23/Despacho`, { state: {step: 1} });
        })
    }

    async listarPedidosClientes() {
        this.pedidos = [];
        const listado = await this.srvc.get('listarPedidosClientes', {pedidoClienteId: this.filtroBusqueda, terceroId: this.cliente.tercero_id, tipoIdTercero: this.cliente.tipo_id_tercero, pedidoMultipleFarmacia: '0', estadoProcesoPedido: '0', pagina: 1});
        if(this._snackBar.valError(listado)) return;
        this.pedidos = listado.payload;

    }


    /**
      * +Descripcion: Al dar click en el checkbox valida si esta checked para saber si debe agregarlo a objeto
      * Se dicide hacerlo mediante un array ya que se puede verificar rapidamente si existe y no es necesario estar haciendo iteraciones
      * En el anterior tambien se usaba la funcin buscarSeleccion, pero en esta no lo considere necesario
      * @param {event} event : el evento para poder identificar si esta checked
      * @param {row} object : obj del pedido en listado de solcitudes
      * @returns {void}
    */
    onDocumentoSeleccionado(event, row, pedidoSel){
        let doc = `${row.prefijo}-${row.numero}`;
        let pedido = this.docs[row.pedido_cliente_id];
        if(event.checked && !(pedido || {})[doc]?.prefijo){
            if(!pedido) pedido = this.docs[row.pedido_cliente_id] = {};
            pedido[doc] = row;
        }else if(!event.checked){
            delete pedido[doc];
            //si queda vacio
            if(!Object.keys(pedido).length) {
                delete this.docs[row.pedido_cliente_id];
                pedidoSel.agrupado = false;
            };
        }
        console.log('this.docs :::::::::::::::::', this.docs);
        //En caso se que sea un
        // let doc = `${row.prefijo}-${row.numero}`;
        // if(event.checked && !this.docs[doc]?.prefijo)
        //     this.docs[doc] = row;
        // else if(!event.checked)
        //     delete this.docs[doc];
    }

    onPedidoSeleccionado(event, row){
        let objDocumentos = {};
        row.documentos.forEach(el => {
            objDocumentos[`${row.prefijo}-${row.numero}`] = el;
            el.individual = event.checked;
        });
        if(event.checked && !this.docs[row.pedido_cliente_id])
            this.docs[row.pedido_cliente_id] = objDocumentos;
        else if(!event.checked)
            delete this.docs[row.pedido_cliente_id];
    }

    async imprimirDespacho(row){
        this.srvc.csSrvc.showLoader();
        let reporte = await this.srvc.get('imprimirDocumentoDespacho', {numero: row.numero, prefijo: row.prefijo});
        this.srvc.csSrvc.hideLoader();
        if(this._snackBar.valError(reporte)) return;
        window.open(`../../../../assets/documents_generated/generals/${reporte.payload.namePdf}`, '_blank')
    }

    async generarPdfPedido(row) {
        this.srvc.csSrvc.showLoader();
        let pdf:any = await this.srvc.post('generarPdfPedido', {numeroPedido: row.pedido_cliente_id});
        this.srvc.csSrvc.hideLoader();
        if(this._snackBar.valError(pdf)) return;
        window.open(`../../../../assets/documents_generated/generals/${pdf.payload.namePdf}`, '_blank')
    }


    async cambiarPagina(event: any): Promise<void> {
        if (this.page.number > event.offset + 1) this.page.count -= this.page.limit
        else this.page.count += this.page.limit
        this.page.number = event.offset + 1;
        await this.listarPedidosClientes();
    }

}

