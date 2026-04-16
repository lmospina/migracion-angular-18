import { AfterViewInit, Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { notasProveedoresService } from 'src/app/services/notasProveedores/notasProveedores.service'
import { NotasProveedoresComponent } from '../notas-proveedores.component';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import Tabla from 'src/app/helpers_g/tabla';
import Texto from 'src/app/helpers_g/texto';

@Component({
  selector: 'app-crear-notas-proveedores',
  templateUrl: './crear-notas-proveedores.component.html',
  styleUrls: ['../notas-proveedores.component.scss']
})
export class CrearNotasProveedoresComponent implements OnInit, AfterViewInit {

    //--------------------------Variables y Constructor--------------------------//

    config = {ctrl: this}
    notaTemporal: any
    columnas:any = {...this.tabla.columnas}
    columnas2:any = {...this.tabla.columnas}
    multiplesProductos: any = []
    valueValorConcepto: any
    valueObservacion: any
    listaConceptoGeneral: any
    valueConceptoGeneral: any
    listaConceptoEspecifico: any
    valueConceptoEspecifico: any

    @ViewChild('my_table_1', { static: false, read: ElementRef }) my_table_: ElementRef;
    @ViewChild('my_table_2', { static: false, read: ElementRef }) my_table_2: ElementRef;
    opened_: boolean;

    constructor(
        public dialogRef: MatDialogRef<NotasProveedoresComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public texto: Texto,
        public dialog: MatDialog,
        public service: notasProveedoresService
    ) { }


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
    }

    async ngOnInit(): Promise<void> {
        this.subscribeOpenedMenu()
        this.inicializarTabla()
        this.inicializarTabla2()
        this.tabla.resizeTable(600);
        await this.crearNotaTemporal(this.data)
        this.listaConceptoGeneral = this.notaTemporal.conceptosGenerales
        this.listaConceptoEspecifico = this.notaTemporal.conceptosEspecificos
    }

    async asignar(campo:string, $event){
        this[campo] = $event
        if(campo == 'check'){
            if ($event.check) {
                this.multiplesProductos.push($event)
            }else{
                let index = this.multiplesProductos.findIndex(obj => obj.codigo_producto == $event.codigo_producto)
                if (index !== -1) {
                    this.multiplesProductos.splice(index, 1);
                }
            }
        }
    }

    async asignarTabla(campo:string, $event, row){
        if (campo == 'CGeneral') {
            this.notaTemporal?.factura.detalle.forEach(element => {
                if (element.codigo_producto == row.codigo_producto) {
                    element[campo] = $event
                }
            });
        }else if (campo == 'CEspecifico') {
            this.notaTemporal?.factura.detalle.forEach(element => {
                if (element.codigo_producto == row.codigo_producto) {
                    element[campo] = $event
                }
            });
        }
    }

    @ViewChild('my_table_1', { static: true }) table1: any;

    toggleExpandRow(row) {
        const objetosCoincidentes = this.multiplesProductos.filter(objeto => {
            return Object.keys(row).every(clave => objeto[clave] === row[clave]);
        });

        if (!row.check && objetosCoincidentes.length == 0) {
            this.table1.rowDetail.toggleExpandRow(row);
            this.notaTemporal?.factura.detalle.forEach(element => {
                if (element.codigo_producto == row.codigo_producto) {
                    element.valorConcepto = null
                    element.observacion = null
                    element.CGeneral = null
                    element.CEspecifico = null
                }
            });
        } else if (row.check && objetosCoincidentes.length > 0) {
            this.table1.rowDetail.toggleExpandRow(row);
        }
    }

    getRowClass = (row) => {
        return {
          'selected-row': row.check
        };
    }

    async agregarDetalleTemporal(){
        let producto = this.notaTemporal?.factura.detalle
        let errores = 0
        let toUpdate = []

        producto.forEach(element => {
            if (element.check) {
                if (!element.valorConcepto) {
                    errores++
                }else if (!element.observacion){
                    errores++
                }else if (!element.CGeneral){
                    errores++
                }else if (!element.CEspecifico){
                    errores++
                }else{
                    toUpdate.push(element)
                }
            }
        });

        if (errores > 0) {
            this._snackBar.open('Debe llenar correctamente el formulario!', 'e')
        }else if (toUpdate.length == 0){
            this._snackBar.open('Debe seleccionar al menos 1 producto!', 'e')
        }else{
            await this.guardarDetalleTemporal({data: toUpdate})
        }
    }

    async eliminarItemTemp(row){
        await this.eliminarProductoTemporal(row)
    }


    //-----------------------------------Tabla-----------------------------------//

    inicializarTabla() {
        let width = 150;
        let columns:any = [
          {name: 'Codigo Producto', prop: 'codigo_producto', porcent: 2},
          {name: 'Descripcion', prop: 'descripcion', porcent: 40},
          {name: 'Cantidad', prop: 'cantidad', porcent: 1},
          {name: 'Valor', prop: 'valor', porcent: 1},
          {name: 'Iva', prop: 'porc_iva', porcent: 1},
          {name: 'Valor Total', prop: 'valorTotal', porcent: 2},
          {name: 'Op', porcent: 0.5},
        ];
        this.columnas.cols = columns;
    }

    inicializarTabla2(){
        let columns2:any = [
            {name: 'Producto', prop: 'descripcionConCodigo', porcent: 30},
            {name: 'Tipo de Nota', prop: 'tipoNota', porcent: 4},
            {name: 'Concepto General', prop: 'conceptoGeneral', porcent: 3},
            {name: 'Concepto Especifico', prop: 'conceptoEspecifico', porcent: 3},
            {name: 'Cantidad', prop: 'cantidad', porcent: 1},
            {name: 'Valor Unidad Concepto', prop: 'valorConceptoUnitario', porcent: 1},
            {name: 'Valor Total Concepto', prop: 'valorConcepto', porcent: 2},
            {name: 'Borrar', porcent: 0.5},
        ];
        this.columnas2.cols = columns2;
    }

    subscribeOpenedMenu(){
        this.service.comunicacionesService.opened_.subscribe(opened_ => {
          this.opened_ = opened_;
          this.tabla.resizeTable(600);
        })
    }


    //---------------------------------Servicios---------------------------------//

    async crearNotaTemporal(obj){
        this.service.comunicacionesService.showLoader()
        let response = await this.service.post('crearNotaTemporal', obj)
        this.service.comunicacionesService.hideLoader()
        if(this._snackBar.valError(response)) return;
        response.payload.factura.detalle.forEach(element => {
            element.CGeneral = null
            element.CEspecifico = null
            element.valorConcepto = null
            element.observacion = null
        })

        this.notaTemporal = response.payload

        this.notaTemporal.temporal.detalle.all.forEach(element => {
            let index = this.notaTemporal.factura.detalle.findIndex(obj => obj.codigo_producto == element.codigo)
            if (index !== -1) {
                this.notaTemporal.factura.detalle.splice(index, 1);
            }
        });

        return this.notaTemporal
    }

    async guardarDetalleTemporal(obj){
        this.service.comunicacionesService.showLoader()
        let response = await this.service.post('agregarDetalleTemporal', obj)
        this.service.comunicacionesService.hideLoader()
        if(this._snackBar.valError(response)) return;
        this._snackBar.open('Detalle del temporal creado con exito!!')
        await this.crearNotaTemporal(this.data)
    }

    async eliminarProductoTemporal(obj){
        this.service.comunicacionesService.showLoader()
        let response = await this.service.post('eliminarProductoTemporal', obj)
        this.service.comunicacionesService.hideLoader()
        if(this._snackBar.valError(response)) return;
        this._snackBar.open('Item temporal eliminado con exito!!')
        await this.crearNotaTemporal(this.data)
    }

    async crearNota(){
        this.service.comunicacionesService.showLoader()
        let response = await this.service.post('crearNota', {data: this.notaTemporal})
        this.service.comunicacionesService.hideLoader()
        if(this._snackBar.valError(response)) return;
        this._snackBar.open('Nota creada exitosamen!!')
        await this.crearNotaTemporal(this.data)
        this.dialogRef.close(true)
    }
}
