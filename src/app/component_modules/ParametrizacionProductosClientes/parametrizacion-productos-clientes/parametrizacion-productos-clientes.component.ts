import { Component, OnInit,AfterViewInit, ElementRef, Inject, ViewChild } from '@angular/core';
import { ParametrizacionProductosClientesService } from '../../../services/parametrizacion/parametrizacion-productos-clientes/parametrizacion-productos-clientes.service';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Router } from "@angular/router";
import Tabla from '../../../helpers_g/tabla';
import Form from '../../../helpers_g/form';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import  ComunicacionesService  from '../../../services/comunicaciones.service';
import { CreacionContratoClientesComponent } from '../creacion-contrato-clientes/creacion-contrato-clientes.component';
import { ModificarContratosComponent } from '../modificar-contrato/modificar-contrato.component';
//import HttpParams  from 'winston/lib/winston/transports';
import { format  } from 'date-fns'
import Fecha from 'src/app/helpers_g/fecha';
import { P } from '@angular/cdk/keycodes';
import { url } from 'inspector';
import { MatPlaceholder } from '@angular/material/form-field';
import  { NgDialogAnimationService }  from '../../../services/dialog.service';

interface Food {
  value: string;
  viewValue: string;
}

@Component({
  selector: 'app-parametrizacion-productos-clientes',
  templateUrl: './parametrizacion-productos-clientes.component.html',
  styleUrls: ['./parametrizacion-productos-clientes.component.scss']

})


export class ParametrizacionProductosClientesComponent implements OnInit, AfterViewInit {
  tiposBusquedas = [
    { viewValue: "Contrato", value: '0', placeholder: "contrato" },
    { viewValue: "Descripción", value: '1', placeholder: "descripcion" },
    { viewValue: "Nombre tercero", value: '2', placeholder: "Nombre tecero"}
  ];


  @ViewChild('my_table_5', { static: false, read: ElementRef }) my_table_5: ElementRef;
  page = {limit: this.tabla.limit-13, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1};
  buscador: any = {};
  filtro: String;
  opened_: boolean;
  paginaActual: number = 1;
  valueTipoBusqueda: any = '0';
  tipoBusqueda:any = [0];
  filtroBusqueda:string = '';
  listadoContratos: any[] = [];
  loading: boolean = false

  ColumnName = {};

  columnas:any = {cols: [], allColumns: [] }

  constructor(private ParametrizacionProductosClientesService: ParametrizacionProductosClientesService,
    // @Inject(MAT_DIALOG_DATA) public data: any,
    private comunicacionesService:ComunicacionesService,
    private router: Router,
    public form: Form,
    public fecha: Fecha,
    private _snackBar: SnackBarService,
    public dialog: NgDialogAnimationService,
    public tabla: Tabla) { }

  async ngOnInit(): Promise<void> {
    console.log('Tabla.administrarColumnas.width_tabla ---------------------------------->', this.tabla.administrarColumnas.width_tabla);
    this.tabla.resizeTable(600);
    this.inicializarTabla();
    this.buscarContrato({which : 13});
    this.suscribeOpenedMenu();

  }

  async buscarContrato(event: any) {
    if (this.form.enterOrNoButton(event.which)) {
      this.buscarProductos();
      this.inicializarTabla();
      this.tabla.resizeTable(600);
    }
  }

  async buscarProductos() {
    let obj = {
      page: this.paginaActual,
      pageSize: this.page.limit,
      tipoBusqueda: this.valueTipoBusqueda,
      terminoBusqueda: this.filtroBusqueda,
    };
    console.log('obj en buscarProductos >>>', obj);
    await this.listarContratos(obj);
  }

  async cambiarPagina(event: any): Promise<void> {
    if (this.paginaActual > event.offset + 1) {
      this.page.count -= this.page.limit;
    } else {
      this.page.count += this.page.limit;
    }
    this.paginaActual = event.offset + 1;
    await this.buscarProductos();
  }

  
  async CreacionContratoClientes() {
    const dialogRef = this.dialog.open(CreacionContratoClientesComponent, {
      data: {productos: this.listadoContratos[0] }, // Inyección de datos
      maxWidth: '92vw',
      maxHeight: '84vh',
      width: '100%',
      height: '100%',
      panelClass: 'icon-outside',
      animation: { to: 'top' },
      disableClose: true,
    });
  
    dialogRef.afterClosed().subscribe(async result => {
      await this.buscarProductos(); // Acción después de cerrar el diálogo
    });
  }



  async listarContratos(obj) {
    console.log("this.page >>> ", this.page);
    console.log("obj en listarContratos >>> ", obj);
    console.log('bodegaid', this.listadoContratos);

    this.loading = true
    let listar = await this.ParametrizacionProductosClientesService.get('listarContratos', obj, 'parametrizacionProductos');
    if (this._snackBar.valError(listar)) return;
    this.loading = false
    this.listadoContratos = listar.response;
    console.log('listadoContratos ', this.listadoContratos);
  }

  onChange1(row) {
    row.estado = row.estado === '1' ? '0' : '1';
    console.log('row.estado:', row.estado);
  }
  
  
  

  administrarVisibilidad(administrarColumnas) {
    administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%") ? "calc(100% - 200px)" : "100%";
    administrarColumnas.display_menu = (administrarColumnas.display_menu == "none") ? "block" : "none";
    this.tabla.resizeTable(100);
  }
  modificarContratoClien (row){
   // let obj:any = {nombreTercero: row.nombre_tercero}
    const dialogRef = this.dialog.open(ModificarContratosComponent, {
            data: row,
            maxWidth: '92vw',
            maxHeight: '84vh',
            width: '100%',
            height: '100%',
            panelClass:'icon-outside',
            animation: { to: 'top' },
            disableClose: true,
    });

    dialogRef.afterClosed().subscribe(async result => {
        console.log('The dialog was closed');
        await this.buscarProductos();
      });
  }

  toggle(col) {
    const isChecked = this.isChecked(col);

    if (isChecked) {
        const index = this.columnas.cols.findIndex(c => c.name === col.name);
        if (index !== -1) {
            // Guardar el índice de la columna eliminada
            col.removedIndex = index;
            this.columnas.cols = this.columnas.cols.filter(c => c.name !== col.name);
        }
    } else {
        if (col.removedIndex !== undefined) {
            // Insertar la columna de nuevo en su posición original
            this.columnas.cols.splice(col.removedIndex, 0, col);
            // Eliminar el índice de la columna removida
            delete col.removedIndex;
        } else {
            // Insertar la columna de nuevo al final de la lista
            this.columnas.cols.push(col);
        }
        // Reordenar las columnas según el índice inicial
        this.columnas.cols.sort((a, b) => a.initialIndex - b.initialIndex);
    }
}

isChecked(col) {
    return this.columnas.cols.some(c => c.name === col.name);
}

  inicializarTabla() {
    let columns:any = [

         {name: 'Contrato', prop: 'numero_contrato', porcent: 8, initialIndex: 0 },
         {name: 'ID Cliente', prop: 'contrato_tipo', porcent: 8, initialIndex: 1 },
         {name: 'Nombre', prop: 'nombre_tercero', porcent: 27, initialIndex: 2 },
        //  {name: 'Fecha inicio', prop: 'contrato_fecha_i',  porcent: 9},
        //  {name: 'Fecha fin', prop: 'contrato_fecha_f', porcent: 9},
         {name: 'Valor', prop: 'contrato_valor', porcent: 8, initialIndex: 3 },
         {name: 'vendedor', prop: 'vendedor_nombre', porcent: 10, initialIndex: 4 },
         {name: 'Descripcion', prop: 'descripcion_contrato', porcent: 16, initialIndex: 5 },
         {name: 'Mod', prop: 'Mod', porcent: 6, initialIndex: 5 },
         {name: 'Estado', prop: 'estado', porcent: 6},
    ];
    this.columnas.cols = [...columns];
    this.columnas.allColumns = [...columns];
//}
  }

  ngAfterViewInit(): void {
    const item = this.my_table_5.nativeElement;
    new ResizeObserver((entries) => {
        this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
    }).observe(item);
    }

    asignar(model: any, event: any) {
        this[model] = event;
    }

    suscribeOpenedMenu(){
        this.comunicacionesService.opened_.subscribe(opened_ => {
            this.opened_ = opened_;
            this.tabla.resizeTable(600);
        })
    }

    formatNumber(value:number): string {
        return new Intl.NumberFormat('es-ES').format(value);
    }



}
