import { Component, OnInit } from '@angular/core';
import Tabla from '../../../../helpers_g/tabla';
import Form from '../../../../helpers_g/form';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import { FacturacionDespachosService } from '../../../../services/FacturacionDespachos/facturacion-despachos/facturacion-despachos.service';
import { StepService } from '../../../../services/step-service.service';
import { DialogConfirmarComponent } from '../../../../component_utilities/dialog-confirmar/dialog-confirmar.component';

@Component({
  selector: 'app-facturacion-clinicas',
  templateUrl: './facturacion-clinicas.component.html',
  styleUrls: ['./facturacion-clinicas.component.scss']
})
export class FacturacionClinicasComponent implements OnInit {

    columnas:any = {...this.tabla.columnas};
    procesos:Array<any> = [];
    filtroBusqueda:string = '';
    loading:boolean = false;
    page = {limit: this.tabla.limit, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1}
    documento:any = '';
    documentos:Array<any> = [];
    tiposBusqueda:Array<any> = [
        { text: "Id", value: 0, placeholder: "id" },
        { text: "Nombre", value: 1, placeholder: "nombre" }
    ]
    tipoBusqueda:any = this.tiposBusqueda[0];
    estadoBotones: [
        "glyphicon glyphicon-edit",
        "glyphicon glyphicon-ok",
        "fa fa-spinner fa-spin",
        "glyphicon glyphicon-remove"
    ]

    constructor(
        private srvc: FacturacionDespachosService,
        public dialog: NgDialogAnimationService,
        public tabla: Tabla,
        public form: Form,
        private stepService: StepService,
        private _snackBar: SnackBarService
    ) { }

    ngOnInit(): void {
        let documentos = JSON.parse(this.srvc.modulo.variables.find(el => el.nombre == 'Documentos Facturación')?.valor || '{}');
        if(this.srvc.emp.empresa_id && documentos[this.srvc.emp.empresa_id])
            this.documentos = documentos[this.srvc.emp.empresa_id];
        this.listarTemporales();
    }

    /**
      * Descripcion: funcion encargada de settear los campos de la tabla
      * @returns {void}
    */
     inicializarTabla() {
        // let width = 150;
        let columns:any = [
            {name: 'id', prop: 'grupo_id', width: 50},
            {name: 'Factura', width: 100, val: (data) => data.factura_fiscal ? data.prefijo + '-' + data.factura_fiscal : 'Sin factura'},
            {name: 'Nombre Corte', prop: 'nombre_producto_consumo', width: 200},
            {name: 'observaciones', prop: 'observacion', width: 200},
            {name: 'F. Registro', prop: 'fecha_registro', width: 50},
            {name: 'Opc', width: 40},
            {name: 'Estado facturacion', width: 100},
        ];
        this.columnas.cols = columns;
        this.columnas.allColumns = columns;
    }


    /**
      * +Descripcion: funcion que es llamada al buscar pedidos ya sea mediante enter o click en el icono de buscar
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
    async buscadorTemporales(event: any) {
        if (this.form.enterOrNoButton(event.which)) await this.listarTemporales();
    }

    /**
      * +Descripcion: obtiene el listado de pedidos mediante el llamado al api
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
     async listarTemporales() {
        this.loading = true;
        const listado = await this.srvc.get('listarFacturasConsumoBarranquillaTemporales', { terminoBusqueda: this.filtroBusqueda, pagina: this.page.number, tipo: this.tipoBusqueda?.placeholder || ''});
        this.loading = false;
        if(this._snackBar.valError(listado)) return;
        this.procesos = listado.payload;
        await this.inicializarTabla();
    }

    /**
      * +Descripcion: obtiene el listado de pedidos mediante el llamado al api
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
     async procesar(row) {
        this.loading = true;
        let response:any = await this.srvc.post('generarFacturasAgrupadasEnProceso', { idProceso: row.id, facturacionCosmitet: 1, empresa: this.srvc.emp.empresa_id,});
        this.loading = false;
        if(this._snackBar.valError(response)) return;
        response = response.payload;
        this._snackBar.open('Se ha generado correctamente la factura');
        const dialogRef = this.dialog.open(DialogConfirmarComponent, {
            data: {title: 'Resultado sincronizacion', mensaje: `
                <h2 style="display: inline; margin: 0">Respuesta WS:</h2> <h3 style="display: inline; margin: 0;"> No sincronizado</h3><br>
                <h2 style="display: inline; margin: 0">Respuesta BD:</h2> <h3 style="display: inline; margin: 0;"> Log Registrado Correctament</h3><br>
                <h2 style="display: inline; margin: 0">Cliente:</h2> <h3 style="display: inline; margin: 0;"> ${response.tipoIdTercero}-${response.terceroId} </h3><br>
                <h2 style="display: inline; margin: 0">Factura:</h2> <h3 style="display: inline; margin: 0;"><b>${response.prefijo}-${response.facturaFiscal}</b></h3>
            `, esHtml: true, _quitarBotones: true}, height: 'auto', width: '40%',});
        dialogRef.afterClosed().subscribe(async result => {
            this.stepService.data = {step: 1, prefijo: response.prefijo,  facturaFiscal: response.facturaFiscal};
        })
        await this.listarTemporales();
    }

    async cambiarPagina(event: any): Promise<void> {
        if (this.page.number > event.offset + 1) this.page.count -= this.page.limit
        else this.page.count += this.page.limit
        this.page.number = event.offset + 1;
        await this.listarTemporales();
    }

    asignar(model: string, event: any) {
        this[model] = event;
    }

}
