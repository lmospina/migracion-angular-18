import { Component, OnInit } from '@angular/core';
import Tabla from '../../../../helpers_g/tabla';
import Form from '../../../../helpers_g/form';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service'
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { Router } from "@angular/router";
import { DialogConfirmarComponent } from '../../../../component_utilities/dialog-confirmar/dialog-confirmar.component';
import { FacturacionDespachosService } from '../../../../services/FacturacionDespachos/facturacion-despachos/facturacion-despachos.service';

@Component({
  selector: 'app-facturacion-consumo',
  templateUrl: './facturacion-consumo.component.html',
  styleUrls: ['./facturacion-consumo.component.scss']
})
export class FacturacionConsumoComponent implements OnInit {

    columnas:any = {...this.tabla.columnas};
    temporales:Array<any> = [];
    filtroBusqueda:string = '';
    loading:boolean = false;
    page = {limit: this.tabla.limit, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1}
    tiposBusqueda:Array<any> = [
        { text: "Todos", tipo:'Todos'},
        { text: "Nombre", tipo:'Nombre', divide:true},
    ];
    tipoBusqueda:any = this.tiposBusqueda[0];

    constructor(
        private srvc: FacturacionDespachosService,
        public dialog: NgDialogAnimationService,
        public tabla: Tabla,
        public form: Form,
        private router: Router,
        private _snackBar: SnackBarService
    ) { }

    ngOnInit(): void {
        console.log('modulo ::::::::::::::::', this.srvc.modulo);
        // let tiposTerceros = this.srvc.modulo.variables.find(el => el.nombre == 'Tipos Identificación')?.valor || [];
        // this.tiposBusqueda = [...this.tiposBusqueda, ...tiposTerceros]
        this.getTiposIdTerceros();
        this.inicializarTabla();
    }

    async getTiposIdTerceros(){
        let tiposIdTerceros = await this.srvc.getTiposIdTerceros();
        this.tiposBusqueda = [...this.tiposBusqueda, ...tiposIdTerceros];
    }

    /**
      * Descripcion: funcion encargada de settear los campos de la tabla
      * @returns {void}
    */
     inicializarTabla() {
        // let width = 150;
        let columns:any = [
            {name: 'Factura', width: 25, val: (data) => data.factura_fiscal ? data.prefijo + '-' + data.factura_fiscal : 'Sin factura'},
            {name: 'Cliente', width: 270, val: (data) => `${data.tipo_id_tercero}-${data.tercero_id}: ${data.nombre_tercero}`},
            {name: 'Empresa', prop: 'nombre_empresa', width: 60},
            {name: 'observaciones', prop: 'observaciones', width: 200},
            {name: 'F. Reg', prop: 'fecha_registro_corte', width: 25},
            {name: 'Tipo Pago', prop: 'descripcion_tipo_pago', width: 25},
            {name: 'Usuario', prop: 'nombre_usuario', width: 60},
            {name: 'Sub Total', prop: 'valor_sub_total', width: 25},
            {name: 'Total', prop: 'valor_total', width: 25},
            {name: 'Opc', width: 20},
            {name: 'Estado facturacion', width: 50},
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
        const listado = await this.srvc.get('listarFacturasTemporales', { terminoBusqueda: this.filtroBusqueda, pagina: this.page.number, tipo: this.tipoBusqueda?.tipo || 'Identificacion', tipoIdTercero: this.tipoBusqueda?.tipo ? '' : this.tipoBusqueda?.id});
        this.loading = false;
        if(this._snackBar.valError(listado)) return;
        this.temporales = listado.payload;
        await this.inicializarTabla();
    }

    async eliminarTemporalCliente(row){
        const dialogRef = this.dialog.open(DialogConfirmarComponent, {
            data: {title: `Eliminar temporal`, mensaje: `Confirma que desea eliminiar el temporal ${row.id_factura_xconsumo} y los productos dentro de este?`}, height: 'auto', width: '40%',});
        dialogRef.afterClosed().subscribe(async result => {
            if(result === true){
                let response = await this.srvc.post('eliminarTotalTemporalFacturaConsumo', {idFacturaXConsumo: row.id_factura_xconsumo});
                if(this._snackBar.valError(response)) return;
                this._snackBar.open('Se he eliminado correctamente el temporal');
                await this.listarTemporales();
            }
        })
    }


    async facturar(row: any = {}){
        this.router.navigateByUrl(`/FacturacionDespachos/GuardarFacturaConsumo`, { state: row });
    }

    async imprimirFactura(row){
        this.srvc.csSrvc.showLoader();
        let reporte = await this.srvc.get('generarReporteFacturaGenerada', {facturaFiscal: row.factura_fiscal, prefijo: row.prefijo, imprimir: true, consultarDian: false});
        this.srvc.csSrvc.hideLoader();
        if(this._snackBar.valError(reporte) || !reporte) return;
        let namePdf = '../../../../assets/documents_generated/generals/'+reporte.payload.namePdf
        window.open(namePdf, '_blank')
    }

    async cambiarPagina(event: any): Promise<void> {
        if (this.page.number > event.offset + 1) this.page.count -= this.page.limit
        else this.page.count += this.page.limit
        this.page.number = event.offset + 1;
        await this.listarTemporales();
    }

}
