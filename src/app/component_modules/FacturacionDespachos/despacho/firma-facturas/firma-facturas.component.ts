import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Location } from '@angular/common';
import Tabla from '../../../../helpers_g/tabla';
import Form from '../../../../helpers_g/form';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import { FacturacionDespachosService } from '../../../../services/FacturacionDespachos/facturacion-despachos/facturacion-despachos.service';
import SignaturePad from 'signature_pad';
import { DialogPedidosFacturaComponent } from '../dialog-pedidos-factura/dialog-pedidos-factura.component';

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
    pedidoClienteId:string = '';
    tipoIdTercero:any = {};
    tiposIdTercero:Array<any> = [{ text: "Todos", tipo:'Todos', divide:true},];
    terceroId:string = '';
    prefijosFactura:Array<any> = [];
    prefijoFactura:any = {};
    facturaFiscal:any = '';
    nombreTercero:string = '';
    page = {limit: this.tabla.limit, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1}
    columnas:any = {...this.tabla.columnas};
    facturas:Array<any> = [];
    loading:boolean = false;


    constructor(
        private srvc: FacturacionDespachosService,
        public dialog: NgDialogAnimationService,
        public tabla: Tabla,
        public form: Form,
        private location: Location,
        private _snackBar: SnackBarService,
    ) { }

    ngOnInit(): void {
        const state:any = this.location.getState();
        this.prefijosFactura = this.srvc.modulo.variables.find(el => el.nombre == 'Prefijos Facturación')?.valor || [];
        // let tiposTerceros = this.srvc.modulo.variables.find(el => el.nombre == 'Tipos Identificación')?.valor || [];
        // this.tiposIdTercero = [...this.tiposIdTercero, ...tiposTerceros];
    }

    async getTiposIdTerceros(){
        let tiposIdTerceros = await this.srvc.getTiposIdTerceros();
        this.tiposIdTercero = [...this.tiposIdTercero, ...tiposIdTerceros];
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
            {name: '#Factura', width: 40, val: (data) => data.prefijo + '-' + data.factura_fiscal},
            {name: 'Cliente', val: (data) => data.tipo_id_tercero + '-' + data.tercero_id + ' ' + data.nombre_tercero, width: 320},
            {name: 'F.Factura', prop: 'fecha_registro', width: 100},
            {name: 'Correo', prop: 'email', width: 100},
            {name: 'Pedidos', width: 60},
            {name: 'Seleccionar', width: 60},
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
        this.loading = true;
        const listado = await this.srvc.get('listarFacturasGeneradas', {
            pagina: this.page.number,
            pedidoClienteId: this.pedidoClienteId,
            prefijoFactura: this.prefijoFactura?.descripcion || '',
            facturaFiscal: this.facturaFiscal,
            tipoIdTercero: this.tipoIdTercero?.descripcion  || '',
            terceroId: this.terceroId,
            nombreTercero: this.nombreTercero,
        });
        this.loading = false;
        if(this._snackBar.valError(listado)) return;
        this.facturas = listado.payload;
        console.log('this.facturas :::::::::::::::::::::::', listado.payload);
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

    verPedidos(row: any) {
        console.log('row :::::::::::::::::::', row);
        this.dialog.open(DialogPedidosFacturaComponent, {data: {empresaId: row.empresa_id, prefijo: row.prefijo, facturaFiscal: row.factura_fiscal}, height: 'auto', width: '40%',});
    }
    
    
    limipiarFirma() {
        this.signaturePad.clear();
    }

    async guardarFirma() {
        let facturas = this.facturas.flatMap(el => el.seleccionado ? [{inhabilitarFactura: el.inhabilitarFactura, prefijo: el.prefijo, facturaFiscal: el.factura_fiscal}] : []);
        if(!facturas.length) this._snackBar.open('Debe seleccionar por lo menos una factura', 'w')
        else if (this.signaturePad.isEmpty()) this._snackBar.open('La firma es obligatoria', 'w')
        else {
            const signatureDataUrl = this.signaturePad.toDataURL();    
            const listado = await this.srvc.post('guardarFirma', {
                facturas,
                firma: signatureDataUrl,
            });
            if(this._snackBar.valError(listado)) return;
            this._snackBar.open('Se registro la firma correctamente');
            await this.listarFacturas()
        }
        
    }


}
