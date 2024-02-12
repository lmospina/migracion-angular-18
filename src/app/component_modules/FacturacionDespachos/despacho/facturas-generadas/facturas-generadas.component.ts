import { Component, OnInit } from '@angular/core';
import { Router } from "@angular/router";
import { Location } from '@angular/common';
import Tabla from '../../../../helpers_g/tabla';
import Form from '../../../../helpers_g/form';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import { FacturacionDespachosService } from '../../../../services/FacturacionDespachos/facturacion-despachos/facturacion-despachos.service';

@Component({
  selector: 'app-facturas-generadas',
  templateUrl: './facturas-generadas.component.html',
  styleUrls: ['./facturas-generadas.component.scss']
})
export class FacturasGeneradasComponent implements OnInit {


    pedido:string = '';
    tipoIdTercero:any = {};
    tiposIdTercero:Array<any> = [{ text: "Todos", tipo:'Todos', divide:true},];
    terceroId:string = '';
    prefijosFactura:Array<any> = [];
    prefijoFactura:any = {};
    facturaFiscal:any = '';
    prefijosDocumento:Array<any> = [];
    prefijoDocumento:any = {};
    numeroDocumento:string = '';
    nombreTercero:string = '';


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
        this.consultarDocumentosPorTipo()

    }

    /**
      * +Descripcion: funcion que es llamada al buscar pedidos ya sea mediante enter o click en el icono de buscar
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
     async buscadorFacturas(event: any) {
        if (this.form.enterOrNoButton(event.which)) await this.listarFacturas();
    }

    /**
      * +Descripcion: obtiene el listado de pedidos mediante el llamado al api
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
     async listarFacturas() {
        // const listado = await this.srvc.get('listarDespachosAuditados', {
        //     tipoBusqueda: this.tipoBusqueda.value,
        //     pagina: this.page.number,
        //     filtroBusqueda: this.filtroBusqueda,
        //     fechaInicial: this.fechaInicial,
        //     fechaFinal: this.fechaFinal,
        //     registroUnico: false
        // });
        // if(this._snackBar.valError(listado)) return;
        // this.pedidos = listado.payload;
        // console.log('this.pedidos :::::::::::::::::::::::', listado.payload);

        // await this.inicializarTabla();
    }

    async consultarDocumentosPorTipo() {
        const listado = await this.srvc.get('consultarDocumentosPorTipo', {tipoDocumento: 'E008'});
        if(this._snackBar.valError(listado)) return;
        this.prefijosDocumento = listado.payload;
    }

}
