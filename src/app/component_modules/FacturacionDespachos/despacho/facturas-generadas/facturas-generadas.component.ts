import { Component, OnInit } from '@angular/core';
import { Router } from "@angular/router";
import { Location } from '@angular/common';
import Tabla from '../../../../helpers_g/tabla';
import Texto from '../../../../helpers_g/texto';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import { FacturacionDespachosService } from '../../../../services/FacturacionDespachos/facturacion-despachos/facturacion-despachos.service';
import { StepService } from '../../../../services/step-service.service';
import { T } from '@angular/cdk/keycodes';

@Component({
  selector: 'app-facturas-generadas',
  templateUrl: './facturas-generadas.component.html',
  styleUrls: ['./facturas-generadas.component.scss']
})
export class FacturasGeneradasComponent implements OnInit {

    pedidoClienteId:string = '';
    tipoIdTercero:any = {};
    tiposIdTercero:Array<any> = [{ text: "Todos", tipo:'Todos', divide:true},];
    terceroId:string = '';
    prefijosFactura:Array<any> = [];
    prefijoFactura:any = {};
    facturaFiscal:any = '25188';
    nombreTercero:string = '';
    page = {limit: this.tabla.limit, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1}
    columnas:any = {...this.tabla.columnas};
    pedidos:Array<any> = [];
    loading:boolean = false;


    constructor(
        private srvc: FacturacionDespachosService,
        public dialog: NgDialogAnimationService,
        public tabla: Tabla,
        public texto: Texto,
        private location: Location,
        private _snackBar: SnackBarService,
        private stepService: StepService
    ) { }

    ngOnInit(): void {
        const state:any = this.location.getState();
        this.getTiposIdTerceros();
        this.prefijosFactura = this.srvc.modulo.variables.find(el => el.nombre == 'Prefijos Facturación')?.valor || [];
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
                    this.listarFacturas();
                }
            }
        });

    }
    async getTiposIdTerceros(){
        let tiposIdTerceros = await this.srvc.getTiposIdTerceros();
        this.tiposIdTercero = [...this.tiposIdTercero, ...tiposIdTerceros];
    }

    /**
      * Descripcion: funcion encargada de settear los campos de la tabla
      * @returns {void}
    */
     inicializarTabla() {
        // let width = 150;
        let columns:any = [
            {name: '#Factura', width: 50, val: (data) => data.prefijo + '-' + data.factura_fiscal},
            {name: 'Cliente', val: (data) => data.tipo_id_tercero + '-' + data.tercero_id, width: 100},
            {name: 'Cliente', prop: 'nombre_tercero', width: 340},
            {name: 'Vendedor', width: 100, val: (data) => data.tipo_id_vendedor + '-' + data.vendedor_id},
            {name: 'F.Factura', prop: 'fecha_registro', width: 100},
            {name: 'Valor', prop: 'valor_total', width: 100},
            {name: 'Saldo', prop: 'saldo', width: 100},
            {name: 'inhabil. despacho', width: 50},
            {name: 'Opc', width: 40},
            {name: 'FI', width: 50},
            {name: 'Dian', width: 50},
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
        if(this.terceroId && this.terceroId.length <= 2){
            this._snackBar.open('identificacion debe terner al menos 2 carateres', 'e')
            this.loading = false;
            return false;
        } if(this.nombreTercero && this.nombreTercero.length <= 4){
            this._snackBar.open('Nombre tercero debe terner al menos 4 carateres', 'e')
            this.loading = false;
            return false;
        }
        const listado = await this.srvc.get('listarFacturasGeneradas', {
            pagina: this.page.number,
            pedidoClienteId: this.pedidoClienteId,
            prefijoFactura: this.prefijoFactura?.descripcion || '',
            facturaFiscal: this.facturaFiscal,
            tipoIdTercero: this.tipoIdTercero?.id  || '',
            terceroId: this.terceroId,
            nombreTercero: this.nombreTercero,
        });
        this.loading = false;
        if(this._snackBar.valError(listado)) return;
        this.pedidos = listado.payload;
        console.log('this.pedidos :::::::::::::::::::::::', listado.payload);
        await this.inicializarTabla();
    }

    /**
      * +Descripcion: funcion que es llamada al buscar pedidos ya sea mediante enter o click en el icono de buscar
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
    async buscadorFacturas(event: any) {
        if (this.texto.enterOrNoButton(event.which)) await this.listarFacturas();
    }


    async validaionSincDIAN(event: any) {
        return 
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

    async imprimirFactura(row){
        this.srvc.csSrvc.showLoader();
        let reporte = await this.srvc.get('generarReporteFacturaGenerada', {facturaFiscal: row.factura_fiscal, prefijo: row.prefijo, imprimir: true, consultarDian: false});
        this.srvc.csSrvc.hideLoader();
        console.log('reporte.payload', reporte.payload);
        if(this._snackBar.valError(reporte) || !reporte) return;
        let namePdf = '../../../../assets/documents_generated/generals/'+reporte.payload.namePdf
        window.open(namePdf, '_blank')
    }

    async imprimirFacturaDian(row){
        this.srvc.csSrvc.showLoader();
        let reporte = await this.srvc.get('generarReporteFacturaGeneradaDian', {facturaFiscal: row.factura_fiscal, prefijo: row.prefijo});
        this.srvc.csSrvc.hideLoader();
        console.log('reporte.payload', reporte.payload);
        if(this._snackBar.valError(reporte)) return;
        let namePdf = '../../../../assets/documents_generated/generals/'+reporte.payload.namePdf
        window.open(namePdf, '_blank')
    }

    async generarSincronizacionDianIndividual(row){
        if(!this.texto.prefijosFaturacion.includes(row.prefijo)){
            this._snackBar.open(`El prefijo ${row.prefijo} no esta disponible para sinconizar con la DIAN`)
        } else { 
            let reporte = await this.srvc.post('generarSincronizacionDianIndividual', {facturaFiscal: row.factura_fiscal, prefijo: row.prefijo, tipoIdTercero: row.tipo_id_tercero, terceroId: row.tercero_id}, {loader: true});
            console.log('reporte.payload', reporte.payload);
            if(this._snackBar.valError(reporte)) return;
            this._snackBar.open(reporte.payload.msg)
        }
    }


}
