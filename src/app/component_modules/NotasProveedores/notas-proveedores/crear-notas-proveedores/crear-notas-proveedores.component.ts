import { AfterViewInit, Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { notasProveedoresService } from 'src/app/services/notasProveedores/notasProveedores.service'
import { NotasProveedoresComponent } from '../notas-proveedores.component';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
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
    multiplesProductos: any = []
    valueValorConcepto: any
    valueObservacion: any
    listaConceptoGeneral: any
    valueConceptoGeneral: any
    listaConceptoEspecifico: any
    valueConceptoEspecifico: any

    @ViewChild('my_table_1', { static: false, read: ElementRef }) my_table_: ElementRef;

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
    }
    
    async ngOnInit(): Promise<void> {
        console.log("Entra en dialog ----------------------------------- ", this.data);        
        this.inicializarTabla()
        this.tabla.resizeTable(600);
        await this.crearNotaTemporal(this.data)
        this.listaConceptoGeneral = this.notaTemporal.conceptosGenerales
        this.listaConceptoEspecifico = this.notaTemporal.conceptosEspecificos

    }

    async asignar(campo:string, $event){
        this[campo] = $event
        if(campo == 'check'){
            console.log("$event ------------------------ ", $event);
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

    onDetailToggle(event) {
        console.log('Detail Toggled---------------', event);
    }

    @ViewChild('my_table_1', { static: true }) table1: any;

    toggleExpandRow(row) {
        // let indexValida = index
        
        const objetosCoincidentes = this.multiplesProductos.filter(objeto => {
            return Object.keys(row).every(clave => objeto[clave] === row[clave]);
        });
        
        console.log("objetosCoincidentes ------------------------- ", objetosCoincidentes);
        
        if (!row.check && objetosCoincidentes.length == 0) {
            // this.table1.rowDetail.collapseAllRows();
            this.table1.rowDetail.toggleExpandRow(row);
        } else if (row.check && objetosCoincidentes.length > 0) {
            console.log('Toggled Expand Row!', row);
            // this.table1.rowDetail.collapseAllRows();
            this.table1.rowDetail.toggleExpandRow(row);
        }
    }

    getRowClass = (row) => {
        return {
          'selected-row': row.check
        };
    }

    //-----------------------------------Tabla-----------------------------------//

    inicializarTabla() {
        let width = 150;
        let columns:any = [            
          {name: 'Codigo Prodcuto', prop: 'codigo_producto', porcent: 2},
          {name: 'Descripcion', prop: 'descripcion', porcent: 40},
          {name: 'Cantidad', prop: 'cantidad', porcent: 1},
          {name: 'Valor', prop: 'valor', porcent: 1},
          {name: 'Iva', prop: 'porc_iva', porcent: 1},
          {name: 'Valor Total', prop: 'valorTotal', porcent: 2},
          {name: 'Op', porcent: 0.5},
        ];
        this.columnas.cols = columns;
    }


    //---------------------------------Servicios---------------------------------//

    async crearNotaTemporal(obj){
        this.service.comunicacionesService.showLoader()
        const response = await this.service.post('crearNotaTemporal', obj)
        this.service.comunicacionesService.hideLoader()
        if(this._snackBar.valError(response)) return;
        return this.notaTemporal = response.payload
    }
}