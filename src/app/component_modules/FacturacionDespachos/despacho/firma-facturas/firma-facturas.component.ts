import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Location } from '@angular/common';
import Tabla from '../../../../helpers_g/tabla';
import Form from '../../../../helpers_g/form';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import { FacturacionDespachosService } from '../../../../services/FacturacionDespachos/facturacion-despachos/facturacion-despachos.service';
import { StepService } from '../../../../services/step-service.service';
import SignaturePad from 'signature_pad';

@Component({
  selector: 'app-firma-facturas',
  templateUrl: './firma-facturas.component.html',
  styleUrls: ['./firma-facturas.component.scss']
})
export class FirmaFacturasComponent implements OnInit, AfterViewInit {
    @ViewChild('signaturePad', { static: true }) signaturePadElement: ElementRef;
    private signaturePad: any;

    fechaInicial:string = "";
    fechaFinal:string = "";
    pedidoClienteId:string = '273799';
    tipoIdTercero:any = {};
    tiposIdTercero:Array<any> = [{ text: "Todos", tipo:'Todos', divide:true},];
    terceroId:string = '';
    prefijosFactura:Array<any> = [];
    prefijoFactura:any = {};
    facturaFiscal:any = '';
    nombreTercero:string = '';
    page = {limit: this.tabla.limit, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1}
    columnas:any = {...this.tabla.columnas};
    pedidos:Array<any> = [];
    loading:boolean = false;


    constructor(
        private srvc: FacturacionDespachosService,
        public dialog: NgDialogAnimationService,
        public tabla: Tabla,
        public form: Form,
        private location: Location,
        private _snackBar: SnackBarService,
        private stepService: StepService
    ) { }

    ngOnInit(): void {
        const state:any = this.location.getState();
        let tiposTerceros = this.srvc.modulo.variables.find(el => el.nombre == 'Tipos Identificación')?.valor || [];
        this.prefijosFactura = this.srvc.modulo.variables.find(el => el.nombre == 'Prefijos Facturación')?.valor || [];
        this.tiposIdTercero = [...this.tiposIdTercero, ...tiposTerceros];
        if(state.prefijo && state.facturaFiscal){
            let prefijo = this.prefijosFactura.find(el => el.descripcion === state.prefijo);
            if(prefijo){
                this.facturaFiscal = state.facturaFiscal;
                this.prefijoFactura = prefijo;
            }
        }
        this.stepService.data$.subscribe(data => {
            console.log('data ::::::::::', data);
            if (data.prefijo && data.facturaFiscal) {
                let prefijo = this.prefijosFactura.find(el => el.descripcion === data.prefijo);
                if(prefijo){
                    this.facturaFiscal = data.facturaFiscal;
                    this.prefijoFactura = prefijo;
                }
            }
        });

    }

    ngAfterViewInit() {
        const canvas: HTMLCanvasElement = this.signaturePadElement.nativeElement;
        this.signaturePad = new SignaturePad(canvas);
    }

    /**
      * Descripcion: funcion encargada de settear los campos de la tabla
      * @returns {void}
    */
     inicializarTabla() {
        // let width = 150;
        let columns:any = [
            {name: '#Factura', width: 30, val: (data) => data.prefijo + '-' + data.factura_fiscal},
            {name: 'Identificacion', val: (data) => data.tipo_id_tercero + '-' + data.tercero_id, width: 100},
            {name: 'Cliente', prop: 'nombre_tercero', width: 340},
            {name: 'Vendedor', width: 100, val: (data) => data.tipo_id_vendedor + '-' + data.vendedor_id},
            {name: 'F.Factura', prop: 'fecha_registro', width: 100},
            {name: 'Correo', prop: 'valor_total', width: 100},
            {name: 'Pedidos', width: 40},
            {name: 'Seleccionar', width: 50},
        ];
        this.columnas.cols = columns;
        this.columnas.allColumns = columns;
    }

    /**
      * +Descripcion: obtiene el listado de pedidos mediante el llamado al api
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
     async listarFacturas() {
        const listado = await this.srvc.get('listarFacturasGeneradas', {
            pagina: this.page.number,
            pedidoClienteId: this.pedidoClienteId,
            prefijoFactura: this.prefijoFactura?.descripcion || '',
            facturaFiscal: this.facturaFiscal,
            tipoIdTercero: this.tipoIdTercero?.descripcion  || '',
            terceroId: this.terceroId,
            nombreTercero: this.nombreTercero,
        });
        if(this._snackBar.valError(listado)) return;
        this.pedidos = listado.payload;
        console.log('this.pedidos :::::::::::::::::::::::', listado.payload);
        await this.inicializarTabla();
        this.tabla.resizeTable(200);
    }

    /**
      * +Descripcion: funcion que es llamada al buscar pedidos ya sea mediante enter o click en el icono de buscar
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
     async buscadorFacturas(event: any) {
        if (this.form.enterOrNoButton(event.which)) await this.listarFacturas();
    }


    // async consultarDocumentosPorTipo() {
    //     const listado = await this.srvc.get('consultarDocumentosPorTipo', {tipoDocumento: 'E008'});
    //     if(this._snackBar.valError(listado)) return;
    //     this.prefijosDocumento = listado.payload;
    // }

    async inahilitarDespachoFactura(event, row){
        this.srvc.csSrvc.showLoader();
        const response = await this.srvc.post('inahilitarDespachoFactura', {opcion: event.checked, prefijo: row.prefijo, facturaFiscal: row.factura_fiscal});
        this.srvc.csSrvc.hideLoader();
        if(this._snackBar.valError(response)) {
            row.inhabilitarFactura = !event.checked;
            return
        };
        this._snackBar.open(`Se ha ${event.checked ? `habilitado` : `inhabilidato`} la factura correctamente.`)
    }

    async cambiarPagina(event: any): Promise<void> {
        if (this.page.number > event.offset + 1) this.page.count -= this.page.limit
        else this.page.count += this.page.limit
        this.page.number = event.offset + 1;
        await this.listarFacturas();
    }

    asignar(model: string, event: any) {
        this[model] = event;
    }

    
    
    limipiarFirma() {
        this.signaturePad.clear();
    }

    saveSignature() {
        const signatureDataUrl = this.signaturePad.toDataURL();
        console.log(signatureDataUrl);
    }


}
