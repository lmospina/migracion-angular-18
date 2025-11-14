import { Component, OnInit } from '@angular/core';
import Tabla from '../../../../helpers_g/tabla';
import Form from '../../../../helpers_g/form';
import Texto from '../../../../helpers_g/texto';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import { FacturacionDespachosService } from '../../../../services/FacturacionDespachos/facturacion-despachos/facturacion-despachos.service';
import { DialogConfirmarComponent } from '../../../../component_utilities/dialog-confirmar/dialog-confirmar.component';
import { StepService } from '../../../../services/step-service.service';
import { DialogFacturaComponent } from '../dialog-factura/dialog-factura.component';

@Component({
  selector: 'app-facturacion-cosmitet',
  templateUrl: './facturacion-cosmitet.component.html',
  styleUrls: ['./facturacion-cosmitet.component.scss']
})
export class FacturacionCosmitetComponent implements OnInit {

    readonly tipoIdTercero:string = 'NIT';
    readonly terceroId:string = '830023202';
    tipoPagoFactura:any = {};
    tiposPago:Array<any> = this.texto.tiposPago;
    nmroPedido:string = '';
    fechaInicial:string = "";
    fechaFinal:string = "";
    pedidos:Array<any> = [];
    columnas:any = {...this.tabla.columnas};
    loading:boolean = false;
    docs:any = {};
    page = {limit: this.tabla.limit, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1}

    constructor(
        private srvc: FacturacionDespachosService,
        public dialog: NgDialogAnimationService,
        public tabla: Tabla,
        public form: Form,
        public texto: Texto,
        private _snackBar: SnackBarService,
        private stepService: StepService
    ) { }

    ngOnInit(): void {
        this.inicializarTabla();
    }

    /**
      * Descripcion: funcion encargada de settear los campos de la tabla
      * @returns {void}
    */
     inicializarTabla() {
        // let width = 150;
        let columns:any = [
            {name: '#Pedido', prop: 'pedido_cliente_id', width: 10},
            {name: 'Vendedor', width: 300, val: (data) => data.tipo_id_vendedor + '-' + data.vendedor_id + ': ' + data.nombre},
            {name: '#Fecha', prop: 'fecha_registro', width: 50},
            {name: '#Factura', width: 430},
            {name: ' ', width: 20}
        ];
        this.columnas.cols = columns;
        this.columnas.allColumns = columns;
    }

     /**
      * +Descripcion: funcion que es llamada al buscar pedidos ya sea mediante enter o click en el icono de buscar
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
      async buscadorPedidosClientes(event: any) {
        console.log('event ============================================', event );
        if (this.form.enterOrNoButton(event.which))
            await this.listarPedidosClientes();
    }


    async listarPedidosClientes() {
        //QUEMADO
        this.loading = true;
        const listado:any = await this.srvc.get('listarPedidosClientes', {pedidoClienteId: this.nmroPedido, fechaInicial: '2021-2-1', fechaFinal: this.fechaFinal, pedidoMultipleFarmacia: '1', estadoProcesoPedido: '0', pagina: this.page.number});
        this.loading = false;
        console.log('listado ::::::::::::::::::::', listado);
        if(this._snackBar.valError(listado)) return;
        this.pedidos = listado.payload;
    }


    asignar(model: string, event: any) {
        this[model] = event;
    }

    async cambiarPagina(event: any): Promise<void> {
        if (this.page.number > event.offset + 1) this.page.count -= this.page.limit
        else this.page.count += this.page.limit
        this.page.number = event.offset + 1;
        await this.listarPedidosClientes();
    }

    async generarFactura(porRango: boolean){
        console.log('this.tipoPagoFactura :::::::::::::::::::::::::::::', this.tipoPagoFactura);
        if(!this.tipoPagoFactura?.id)
            this._snackBar.open('El tipo de pago es requerido', 'w')
        else{
            const dialogRef = this.dialog.open(DialogConfirmarComponent, {
                data: {title: `Generar factura agrupada`, mensaje: `Confirma que realizara la facturacion al tercero ${this.tipoIdTercero}-${this.terceroId}?`}, height: 'auto', width: '40%',});
            dialogRef.afterClosed().subscribe(async result => {
                if(result === true){
                    this.srvc.csSrvc.showLoader();
                    let response = porRango ? await this.generacionFacturaProceso() : await this.generacionFactura();
                    this.srvc.csSrvc.hideLoader();
                    if(this._snackBar.valError(response)) {
                        console.log('Entroooo porRango', porRango);
                        // if(porRango){
                        //     this.stepService.data = {step: 3};
                        // }
                    } else {
                        if(response){
                            response = response.payload;
                            this._snackBar.open('Se ha generado correctamente la factura');
                            // const dialogRef = this.dialog.open(DialogConfirmarComponent, {
                            //     data: {title: 'Resultado sincronizacion', mensaje: `
                            //         <h2 style="display: inline; margin: 0">Respuesta WS:</h2> <h3 style="display: inline; margin: 0;"> No sincronizado</h3><br>
                            //         <h2 style="display: inline; margin: 0">Respuesta BD:</h2> <h3 style="display: inline; margin: 0;"> Log Registrado Correctament</h3><br>
                            //         <h2 style="display: inline; margin: 0">Cliente:</h2> <h3 style="display: inline; margin: 0;"> ${response.tipoIdTercero}-${response.terceroId} </h3><br>
                            //         <h2 style="display: inline; margin: 0">Factura:</h2> <h3 style="display: inline; margin: 0;"><b>${response.prefijo}-${response.facturaFiscal}</b></h3>
                            //     `, esHtml: true, _quitarBotones: true}, height: 'auto', width: '40%',});
                            const dialogRef = this.dialog.open(DialogFacturaComponent, {data: response, height: 'auto', width: '40%',});
                            dialogRef.afterClosed().subscribe(async result => {
                                this.stepService.data = {step: 1, prefijo: response.prefijo,  facturaFiscal: response.facturaFiscal};
                            })
                        }
                    }
                }
            })
        }
    }

    async generacionFacturaProceso(){
        //QUEMADO
        let response = await this.srvc.post('procesarDespachos', {
            terminoBusqueda: '',
            empresa: this.srvc.emp.empresa_id,
            tipoIdTercero: this.tipoIdTercero,
            terceroId: this.terceroId,
            tipoPago: this.tipoPagoFactura.id,
            facturacionCosmitet: 1,
            fechaInicial: this.fechaInicial,
            fechaFinal: this.fechaFinal
        });
        return response;
    }

    async generacionFactura(){
        if(Object.keys(this.docs).length < 2)
            this._snackBar.open('Debe seleccionar mas de un despacho', 'w')
        else {
            let documentos:Array<any> = [];
            Object.values(this.docs).forEach((el:any) => { documentos = [...documentos, ...Object.values(el)]})
            if(!documentos.length) return false;
            let response = await this.srvc.post('generarFacturaAgrupada', {
                terminoBusqueda: '',
                empresa: this.srvc.emp.empresa_id,
                pagina: 1,
                tipoIdTercero: this.tipoIdTercero,
                terceroId: this.terceroId,
                tipoPago: this.tipoPagoFactura.id,
                documentos,
                facturacionCosmitet: 1,
            });
            if(this._snackBar.valError(response)) return;
            return response;
        }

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

}
