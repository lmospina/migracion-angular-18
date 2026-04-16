import { AfterViewInit, Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { notasProveedoresService } from 'src/app/services/notasProveedores/notasProveedores.service'
import { NotasProveedoresComponent } from '../notas-proveedores.component';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import Tabla from 'src/app/helpers_g/tabla';
import Texto from 'src/app/helpers_g/texto';

@Component({
  selector: 'app-ver-notas-proveedores',
  templateUrl: './ver-notas-proveedores.component.html',
  styleUrls: ['../notas-proveedores.component.scss']
})
export class VerNotasProveedoresComponent implements OnInit, AfterViewInit {

    //--------------------------Variables y Constructor--------------------------//

    config = {ctrl: this}
    columnas:any = {...this.tabla.columnas}
    columnas2:any = {...this.tabla.columnas}
    columnas3:any = {...this.tabla.columnas}
    notaTemporal: any
    notasFacturasDebito: any
    notasFacturasCredito: any
    notasFacturasDevolucion: any
    numFactura: any = '-'

    @ViewChild('my_table_1', { static: false, read: ElementRef }) my_table_: ElementRef;
    @ViewChild('my_table_2', { static: false, read: ElementRef }) my_table_2: ElementRef;
    @ViewChild('my_table_3', { static: false, read: ElementRef }) my_table_3: ElementRef;
    opened_: boolean;

    constructor(
        public dialogRef: MatDialogRef<NotasProveedoresComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public texto: Texto,
        public dialog: MatDialog,
        public service: notasProveedoresService,
    ) {
        this.numFactura = this.data.facturaNumero
    }


    //---------------------------------Funciones---------------------------------//

    ngAfterViewInit(): void {
        const item = this.my_table_.nativeElement;
        new ResizeObserver((entries) => {
          this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
        }).observe(item);

        const item2 = this.my_table_2?.nativeElement;
        if (item2) {
            new ResizeObserver((entries) => {
                this.columnas2.cols = this.tabla.responseTabla(this.columnas2.cols, entries);
            }).observe(item2);
        }

        const item3 = this.my_table_3?.nativeElement;
        if (item3) {
            new ResizeObserver((entries) => {
                this.columnas3.cols = this.tabla.responseTabla(this.columnas3.cols, entries);
            }).observe(item3);
        }
    }

    async ngOnInit(): Promise<void> {
        console.log("this.data -------------------------------- ", this.data)
        this.subscribeOpenedMenu()
        this.inicializarTabla()
        this.inicializarTabla2()
        this.inicializarTabla3()
        this.tabla.resizeTable(600)
        this.notasFacturasDebito = this.data.notaProveedor.tipos.all.find(item => item.nombre == 'debito')
        this.notasFacturasCredito = this.data.notaProveedor.tipos.all.find(item => item.nombre == 'credito')
        this.notasFacturasDevolucion = this.data.notaProveedor.tipos.all.find(item => item.nombre == 'devolucion')
    }

    async imprimirNota(row, tipo){
        let obj = {
            row: row,
            tipo: tipo,
            data: this.data,
            infoLogin: JSON.parse(localStorage.getItem('data'))
        }
        await this.generarPdf(obj)
    }

    //-----------------------------------Tabla-----------------------------------//

    inicializarTabla() {
        let width = 150;
        let columns:any = [
          {name: 'Documento', prop: 'documento', porcent: 2},
          {name: 'Tipo Nota', prop: 'tipoDoc', porcent: 30},
          {name: 'Proveedor', prop: 'tercero', porcent: 3},
          {name: 'Fecha', prop: 'fechaRegistro', porcent: 2},
          {name: 'Usuario', prop: 'Usuario', porcent: 2},
          {name: 'Valor Nota', prop: 'valorNotaString', porcent: 2},
          {name: 'Imprimir', porcent: 0.5},
        ];
        this.columnas.cols = columns;
    }

    inicializarTabla2() {
        let width = 150;
        let columns:any = [
          {name: 'Documento', prop: 'documento', porcent: 2},
          {name: 'Tipo Nota', prop: 'tipoDoc', porcent: 30},
          {name: 'Proveedor', prop: 'tercero', porcent: 3},
          {name: 'Fecha', prop: 'fechaRegistro', porcent: 2},
          {name: 'Usuario', prop: 'Usuario', porcent: 2},
          {name: 'Valor Nota', prop: 'valorNotaString', porcent: 2},
          {name: 'Imprimir', porcent: 0.5},
        ];
        this.columnas2.cols = columns;
    }

    inicializarTabla3() {
        let width = 150;
        let columns:any = [
          {name: 'Documento', prop: 'documento', porcent: 2},
          {name: 'Tipo Nota', prop: 'tipodoc', porcent: 30},
          {name: 'Proveedor', prop: 'tercero', porcent: 3},
          {name: 'Fecha', prop: 'fecharegistro', porcent: 2},
          {name: 'Usuario', prop: 'usuario', porcent: 2},
          {name: 'Imprimir', porcent: 0.5},
        ];
        this.columnas3.cols = columns;
    }

    subscribeOpenedMenu(){
        this.service.comunicacionesService.opened_.subscribe(opened_ => {
          this.opened_ = opened_;
          this.tabla.resizeTable(600);
        })
    }


    //---------------------------------Servicios---------------------------------//

    async generarPdf(obj){
        this.service.comunicacionesService.showLoader()
        let response = await this.service.post('imprimirNota', obj)
        this.service.comunicacionesService.hideLoader()
        if(this._snackBar.valError(response)) return;
        console.log("generarPdf component -------------------- ", response);
        this._snackBar.open(`Se creo el archivo pdf.`);
        var response_html = response.payload.namePdf.replace('.pdf', '.html')
        let namePdf = '../../../../assets/documents_generated/generals/' + response_html
        window.open(namePdf, '_blank')
    }

}
