/**
 * Componente desarrollado por Erick Herrera.
 * Modulo de Planillas de Despacho
 * Permite cargar un archivo de excel con las rutas asignadas a los despachos y generar un cronograma
*/

import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { planillasDespachoService } from 'src/app/services/planillasDespacho/planillasDespacho.service'
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import Tabla from 'src/app/helpers_g/tabla';
import Texto from 'src/app/helpers_g/texto';
import { NgDialogAnimationService } from 'src/app/services/dialog.service';
import { DialogExcelUploadNewComponent } from 'src/app/component_utilities/dialog-excel-upload-new/dialog-excel-upload-new.component';
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';

@Component({
  selector: 'app-cronograma-despacho',
  templateUrl: './cronograma-despacho.component.html',
  styleUrls: ['./cronograma-despacho.component.scss']
})
export class CronogramaDespachoComponent implements OnInit, AfterViewInit {

  //--------------------------Variables y Constructor--------------------------//

  fechaInicial: any
  fechaFinal: any
  tiposBusqueda: Array<any> = [
    { text: "Global", value: 1, placeholder: "Global" },
    { text: "N° Documento", value: 2, placeholder: "N° Documento" }
  ]
  valueTipoBusqueda: any
  filtro: string = ''
  page = { limit: this.tabla.limit, count: this.tabla.limit * 2, offset: 0, pageSize: this.tabla.limit, number: 1 }
  loading: boolean = false
  paginaActual: number = 1
  opened_: boolean
  columnas: any = { ...this.tabla.columnas }
  listaRutas: any
  @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;

  constructor(
    private pdService: planillasDespachoService,
    private _snackBar: SnackBarService,
    public dialog: NgDialogAnimationService,
    public tabla: Tabla,
    public texto: Texto,
  ) { }

  //---------------------------------Funciones---------------------------------//

  ngOnInit(): void {
    this.subscribeOpenedMenu()
    this.inicializarTabla();
    this.tabla.resizeTable(600);
  }

  ngAfterViewInit(): void {
    const item = this.my_table_.nativeElement;
    new ResizeObserver((entries) => {
        this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
    }).observe(item);
  }

  async asignar(campo: string, $event) {
    console.log("$event >>>>> ", $event);
    
    this[campo] = $event
  }

  async cargarCronograma(rutas, data) {
    await this.insertarRutas(rutas)
  }

  async buscar() {
    await this.listarRutas()
  }

  async cambiarPagina(event: any): Promise<void> {
    if (this.paginaActual > event.offset + 1) {
      this.page.count -= this.page.limit
    } else {
      this.page.count += this.page.limit
    }
    this.paginaActual = event.offset + 1;
    await this.buscar();
  }

  async desactivarRutas() {
    const dialogRef = this.dialog.open(DialogConfirmarComponent, {
      data: {title: 'Mensaje del Sistema', mensaje: 'Desea desactivar las rutas cargadas del dia de hoy?'},
    });

    dialogRef.afterClosed().subscribe(async result => {
      if(result === true){
        await this.desactivarEstadoRutas()
        await this.listarRutas()
        this.listaRutas = []
      }
    })
  }

  async openUploadFile() {
    // let columnas = ['codigo', 'cantidad', 'lote', 'fecha_vencimiento', 'valor_unitario', 'iva'];
    let columnas = [
      'cedula',
      'conteo_paradas',
      'nombre_ubicacion',
      'id_ubicacion',
      'distancia_recorrida',
      'tiempo_manejo',
      'hora_llegada',
      'hora_salida',
      'tiempo_trabajo',
      'ganancia_recaudada',
      'monto_recojo',
      'monto_entrega',
      'recojo_acumulado',
      'entrega_subtractiva',
      'carga',
      'observaciones'
    ];
    
    const dialogRef = this.dialog.open(DialogExcelUploadNewComponent, {
      data: {
        ctrl: this, 
        metodo: this.cargarCronograma, 
        columnas, 
        title: 'Cargar ruta despacho', 
        descripcion: 'Cargar archivo plano de rutas de despacho con los campos estipulados',
      }, 
      disableClose: true, 
      height: 'auto', 
      width: '40%',
    });
    dialogRef.afterClosed().subscribe(async result => {
      await this.buscar();
    });
  }


  //-----------------------------------Tabla-----------------------------------//

  subscribeOpenedMenu(){
    this.pdService.comunicacionesService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
      this.tabla.resizeTable(600);
    })
  }

  inicializarTabla() {
    let width = 150;
    let columns:any = [
      {name: 'Placa', prop: 'numero_placa_externo', porcent: 3},
      {name: 'Conductor', prop: 'nombre_conductor', porcent: 20},
      {name: 'Fecha Despacho', prop: 'fecha_despacho', porcent: 4},
      {name: 'Cedula', prop: 'cedula', porcent: 3},
      {name: 'Nombre', prop: 'nombre_ubicacion', porcent: 20},
      {name: 'Hora Llegada', prop: 'hora_llegada', porcent: 4},
      {name: 'Hora Salida', prop: 'hora_salida', porcent: 4},
      {name: 'Salida Real', prop: 'firma_paciente', porcent: 10},
      {name: 'Observaciones', prop: 'observaciones', porcent: 10},
    ];
    this.columnas.cols = columns;
  }

  //---------------------------------Servicios---------------------------------//

  async insertarRutas(datos){
    this.pdService.comunicacionesService.showLoader();
    let result = await this.pdService.post('insertarRutas', {datos})
    this.pdService.comunicacionesService.hideLoader();
    if(this._snackBar.valError(result)) return []
    this._snackBar.open('Rutas cargadas correctamente')
  }

  async listarRutas(){
    this.pdService.comunicacionesService.showLoader();
    let obj = {
      fechaFinal: this.fechaFinal,
      fechaInicial: this.fechaInicial,
      filtro: this.filtro,
      page: this.paginaActual,
      pageSize: this.page.limit
    }
    let result = await this.pdService.get('listarRutas', obj)
    this.pdService.comunicacionesService.hideLoader();
    if(this._snackBar.valError(result)) return []
    this.listaRutas = result.payload
    return this.listaRutas
  }

  async desactivarEstadoRutas(){
    this.pdService.comunicacionesService.showLoader();
    let result = await this.pdService.post('desactivarEstadoRutas', {})
    this.pdService.comunicacionesService.hideLoader();
    if(this._snackBar.valError(result)) return []
    this._snackBar.open('Rutas desactivadas correctamente')
  }
}
