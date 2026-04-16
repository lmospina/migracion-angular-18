import { Component, OnInit, AfterViewInit, ElementRef, Inject, ViewChild } from '@angular/core';
import { ParametrizacionProductosClientesService } from '../../../services/parametrizacion/parametrizacion-productos-clientes/parametrizacion-productos-clientes.service';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { Router } from "@angular/router";
import Tabla from '../../../helpers_g/tabla';
import Form from '../../../helpers_g/form';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import { MatSnackBar } from '@angular/material/snack-bar'; //Angular 15
//import { MatLegacySnackBar as MatSnackBar } from '@angular/material/legacy-snack-bar';   //Angular 14
import ComunicacionesService from '../../../services/comunicaciones.service';
import { CreacionContratoClientesComponent } from '../creacion-contrato-clientes/creacion-contrato-clientes.component';
import { ModificarContratosComponent } from '../modificar-contrato/modificar-contrato.component';
//import HttpParams  from 'winston/lib/winston/transports';
import { format } from 'date-fns'
import Fecha from 'src/app/helpers_g/fecha';
import { P } from '@angular/cdk/keycodes';
import { url } from 'inspector';
//import { MatLegacyPlaceholder as MatPlaceholder } from '@angular/material/legacy-form-field'; //Angular 14 ya no se requiere importar el placeholder
import { NgDialogAnimationService } from '../../../services/dialog.service';
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';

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
    { viewValue: "Nombre tercero", value: '2', placeholder: "Nombre tecero" }
  ];


  @ViewChild('my_table_5', { static: false, read: ElementRef }) my_table_5: ElementRef;
  page = { limit: this.tabla.limit - 13, count: this.tabla.limit * 2, offset: 0, pageSize: this.tabla.limit, number: 1 };
  buscador: any = {};
  filtro: String;
  opened_: boolean;
  paginaActual: number = 1;
  valueTipoBusqueda: any = '0';
  tipoBusqueda: any = [0];
  filtroBusqueda: string = '';
  listadoContratos: any[] = [];
  tercero_id: any;
  terceroIdEstado: any;
  tipo_id_tercero: any;
  terceroTipoIdEstado: any;
  loading: boolean = false
  creacionContratosDatos: any;
  verificarEstado: any[] = [];
  buscarGenericos: any;
  estadoToggle: any;

  ColumnName = {};

  columnas: any = { cols: [], allColumns: [] }

  constructor(private ParametrizacionProductosClientesService: ParametrizacionProductosClientesService,
    // @Inject(MAT_DIALOG_DATA) public data: any,
    private comunicacionesService: ComunicacionesService,
    private router: Router,
    public form: Form,
    public fecha: Fecha,
    private _snackBar: SnackBarService,
    private _snackBarA: MatSnackBar,
    public dialog: NgDialogAnimationService,
    public tabla: Tabla) { }

  async ngOnInit(): Promise<void> {
    //console.log('Tabla.administrarColumnas.width_tabla ---------------------------------->', this.tabla.administrarColumnas.width_tabla);
    this.tabla.resizeTable(600);
    this.inicializarTabla();
    this.buscarContrato({ which: 13 });
    this.suscribeOpenedMenu();

    this.buscarProductos();
  }

  async buscarContrato(event: any) {
    if (this.form.enterOrNoButton(event.which)) {
      this.buscarProductos();
      this.inicializarTabla();
      this.tabla.resizeTable(600);
    }
  }

  async CreacionContratoClientes() {
    const dialogRef = this.dialog.open(CreacionContratoClientesComponent, {
      data: { productos: this.listadoContratos[0] }, // Inyección de datos
      maxWidth: '92vw',
      maxHeight: '84vh',
      width: '100%',
      height: '100%',
      panelClass: 'icon-outside',
      animation: { to: 'top' },
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe(async result => {

      if (result) {
        this.creacionContratosDatos = result;
        //console.log('this.creacionContratosDatos <----------->', this.creacionContratosDatos);
      }

      this.tercero_id = this.creacionContratosDatos.tercero_id;
      this.tipo_id_tercero = this.creacionContratosDatos.tipo_id_tercero;

      await this.buscarProductos();
    });
  }


  async buscarProductos_busqueda(event: any) {
    if (this.form.enterOrNoButton(event.which)) {
      this.terceroIdEstado = null;
      this.terceroTipoIdEstado = null;
      this.valueTipoBusqueda = (this.valueTipoBusqueda != '' && this.valueTipoBusqueda != null) ? this.valueTipoBusqueda : '0';
      this.buscarProductos();
      this.inicializarTabla();
      this.tabla.resizeTable(600);
    }
  }

  async buscarProductos() {
    if (this.tipo_id_tercero !== null && this.tercero_id !== null) {
      this.terceroIdEstado = this.tercero_id;
      this.terceroTipoIdEstado = this.tipo_id_tercero;
      if(this.creacionContratosDatos !== undefined && this.creacionContratosDatos !== true && this.creacionContratosDatos !== false){
        this.filtroBusqueda = null;
        //this.page = { limit: this.tabla.limit - 13, count: this.tabla.limit * 2, offset: 0, pageSize: this.tabla.limit, number: 1 };
      }
    }

    let obj = {
      buscarGenericos: this.buscarGenericos,
      page: this.paginaActual,
      pageSize: 10,
      tipoBusqueda: this.valueTipoBusqueda,
      terminoBusqueda: this.filtroBusqueda,
      EstadoTerceroId: this.terceroIdEstado,
      tipoTerceroIdEstado: this.terceroTipoIdEstado,
    };


    //console.log('obj en buscarProductos con tercero >>>', obj);

    await this.listarContratos(obj);
    this.tipo_id_tercero = null;
    this.tercero_id = null;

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

  async onChange() {

    this.estadoToggle = !this.estadoToggle;

    if (this.estadoToggle) {
      //console.log('El toggle está activado');
      this.buscarGenericos = '1';
    } else {
      //console.log('El toggle está desactivado');
      this.buscarGenericos = '0';
    }

    //console.log('Estado actual:', this.buscarGenericos);
    await this.buscarProductos();
  }

  async listarContratos(obj) {

    // console.log("obj en listarContratos >>> ", obj);
    // console.log('bodegaid', this.listadoContratos);

    this.loading = true
    let listar = await this.ParametrizacionProductosClientesService.get('listarContratos', obj, 'parametrizacionProductos');
    if (this._snackBar.valError(listar)) return;
    this.loading = false
    this.listadoContratos = listar.response;
    // console.log('listadoContratos ', this.listadoContratos);
    // this.tercero_id = null;
    // this.tipo_id_tercero = null;
  }

  isActive(row: any): boolean {
    return row.estado === '1'; // Devuelve true si el estado es '1', de lo contrario false
  }


  async onEstadoChange(event: any, row: any): Promise<void> {

    // Guardamos el estado original
    const originalEstado = row.estado;
    // console.log('originalEstado -------->', originalEstado);

    // Controlamos visualmente el cambio
    const newEstado = event.checked ? '1' : '0';
    // console.log('newEstado ---------- ', newEstado);



    const dialogRef = this.dialog.open(DialogConfirmarComponent, { data: { title: `¿Deseas cambiar el estado?` } });

    dialogRef.afterClosed().subscribe(async result => {
      if (result) {
        if (originalEstado === '0' && newEstado === '1') { // Si el estado original era '0' y se quiere activar
          let obj = {
            terminoBusqueda: row.documento,
            tipoBusqueda: row.tipo_documento,
          };

          try {
            let verificarActivos = await this.ParametrizacionProductosClientesService.get('verificarEstado', obj);

            if (this._snackBar.valError(verificarActivos)) {
              event.source.checked = false; // Forzamos el mat-slide-toggle a estar desactivado
              return;
            }

            this.verificarEstado = verificarActivos.response;
            if (this.verificarEstado.length > 0) {
              this.terceroIdEstado = row.documento;
              this.terceroTipoIdEstado = row.tipo_documento;
              this.filtroBusqueda = null;

              this._snackBarA.open('Ya hay un estado activo.', 'Cerrar', {
                duration: 4500,
                verticalPosition: 'top'
              });

              // Revertimos el estado del toggle solo para este row
              row.estado = originalEstado; // Mantener el estado original si no se puede activar
              event.source.checked = originalEstado === '1'; // El toggle vuelva a su estado original
              this.valueTipoBusqueda = null;
              this.filtroBusqueda = null;

              await this.buscarProductos();
            } else {
              // Si pasa todas las validaciones, actualizamos el estado real
              row.estado = newEstado;
              let obj = {
                estado: row.estado,
                numero_contrato: row.numero_contrato,
              }

              let result = await this.ParametrizacionProductosClientesService.post('modificarEstado', obj);
              if (this._snackBar.valError(result)) return;
              this._snackBar.open(`El estado se ACTIVO con éxito`);
            }
          } catch (error) {
            // Manejo de errores en la llamada al servicio
            console.error('Error al verificar estado:', error);
            event.source.checked = originalEstado === '1'; // Revertimos el toggle en caso de error
          }
        } else if (newEstado === '0' && originalEstado === '1') {
          // Si se desactiva el estado y el estado original era '1'
          row.estado = newEstado;

          // **POST para desactivar el estado**
          let obj = {
            estado: row.estado,
            numero_contrato: row.numero_contrato,
          };

          let result = await this.ParametrizacionProductosClientesService.post('modificarEstado', obj);
          if (this._snackBar.valError(result)) return;
          this._snackBar.open(`El estado fue DESACTIVADO con éxito`);
        }
      } else {
        // Si el usuario cancela, revertimos el estado visual al original
        event.source.checked = originalEstado === '1';
      }
    });
  }










  async estado(row) {
    let estado = row.estado = row.estado === '1' ? '0' : '1';

    // console.log('row en estado ------------------>>>', row);

    if (row.estado == '1') {

    } else if (row.estado == '0') {


    }

    let cambiarEstado = await this.ParametrizacionProductosClientesService.post('modificarEstado', row.estado);

  }

  administrarVisibilidad(administrarColumnas) {
    administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%") ? "calc(100% - 200px)" : "100%";
    administrarColumnas.display_menu = (administrarColumnas.display_menu == "none") ? "block" : "none";
    this.tabla.resizeTable(100);
  }
  modificarContratoClien(row) {
    // let obj:any = {nombreTercero: row.nombre_tercero}
    const dialogRef = this.dialog.open(ModificarContratosComponent, {
      data: row,
      maxWidth: '92vw',
      maxHeight: '84vh',
      width: '100%',
      height: '100%',
      panelClass: 'icon-outside',
      animation: { to: 'top' },
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe(async result => {
      //console.log('The dialog was closed');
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
    let columns: any = [

      { name: 'Contrato', prop: 'numero_contrato', porcent: 8, initialIndex: 0 },
      { name: 'ID Cliente', prop: 'contrato_tipo', porcent: 8, initialIndex: 1 },
      { name: 'Nombre', prop: 'nombre_tercero', porcent: 27, initialIndex: 2 },
      //  {name: 'Fecha inicio', prop: 'contrato_fecha_i',  porcent: 9},
      //  {name: 'Fecha fin', prop: 'contrato_fecha_f', porcent: 9},
      { name: 'Valor', prop: 'contrato_valor', porcent: 8, initialIndex: 3 },
      { name: 'vendedor', prop: 'vendedor_nombre', porcent: 10, initialIndex: 4 },
      { name: 'Descripcion', prop: 'descripcion_contrato', porcent: 16, initialIndex: 5 },
      { name: 'Mod', prop: 'Mod', porcent: 6, initialIndex: 5 },
      { name: 'Estado', prop: 'estado', porcent: 6 },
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

  suscribeOpenedMenu() {
    this.comunicacionesService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
      this.tabla.resizeTable(600);
    })
  }

  formatNumber(value: number): string {
    return new Intl.NumberFormat('es-ES').format(value);
  }



}
