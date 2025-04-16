import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service'
import ComunicacionesService from 'src/app/services/comunicaciones.service';
import { planillasDespachoService } from 'src/app/services/planillasDespacho/planillasDespacho.service'
import  { NgDialogAnimationService }  from '../../../services/dialog.service';
import { GenerarPlantilla } from './generarPlantilla/generar-plantilla.component'
import Tabla from '../../../helpers_g/tabla';
import Texto from '../../../helpers_g/texto';

@Component({
  selector: 'app-gestionar-planillas',
  templateUrl: './gestionar-planillas.component.html',
  styleUrls: ['./gestionar-planillas.component.scss']
})
export class GestionarPlanillasComponent implements OnInit, AfterViewInit {

  //--------------------------Variables y Constructor--------------------------//

  config = {ctrl: this}
  titulos: any = ['Planillas Despacho', 'Cronograma de Despacho']
  filtro: any = ''
  tiposBusqueda: Array<any> = [
    { text: "Global", value: 1, placeholder: "Global" },
    { text: "N° Documento", value: 2, placeholder: "N° Documento" }
  ]
  valueTipoBusqueda: any
  page = {limit: this.tabla.limit, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1}
  listaPlantillas: any
  loading: boolean = false
  paginaActual: number = 1
  opened_:  boolean
  columnas:any = {...this.tabla.columnas}
  fechaInicial: any
  fechaFinal: any

  index: any = 0;
  tabs: any[] = [];

  constructor(
    private comunicacionesService:ComunicacionesService,
    private pdService: planillasDespachoService,
    private _snackBar: SnackBarService,
    public tabla: Tabla,
    public texto: Texto,
    public dialog: NgDialogAnimationService,
  ) { }
  
  @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;
  
  //---------------------------------Funciones---------------------------------//
  
  ngAfterViewInit(): void {
    const item = this.my_table_.nativeElement;
    new ResizeObserver((entries) => {
        this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
    }).observe(item);
  }

  ngOnInit(): void {
    this.subscribeOpenedMenu()
    this.inicializarTabla();
    this.tabla.resizeTable(600);
    this.tabs.push({ index: 0, title: 'Planillas Despacho', tabKey: 'step1' });
    this.tabs.push({ index: 1, title: 'Ruteo Despacho', tabKey: 'step2' });
  }

  async asignar(campo:string, $event){
    this[campo] = $event
  }

  tabChange(event) {
    const tab = this.tabs[event.index];
    this.index = event.index
  }

  async generarPlantilla(){
    const dialogRef = this.dialog.open(GenerarPlantilla,{
      data: {fechaInicial: this.fechaInicial, fechaFinal: this.fechaFinal, estadoPlantilla: '1', guiaId: 0, modificar: false},
      maxWidth: '95vw',
      maxHeight: '95vh',
      width: '100%',
      height: '100%',
      animation: { to: 'top' },
      disableClose: true,
    })

    dialogRef.afterClosed().subscribe(async result => {
      this.buscarProductos()
      console.log("dialogRef.afterClosed ------------------- ",result);        
    })
  }

  async buscarProductos(){

    let obj = {
      page: this.paginaActual,
      pageSize: this.page.limit,
      terminoBusqueda: this.filtro,
      fechaInicial: this.fechaInicial,
      fechaFinal: this.fechaFinal,
      valueTipoBusqueda: this.valueTipoBusqueda?.value
    }

    await this.listarPlanillasDespachos(obj)
  }

  async cambiarPagina(event: any): Promise<void> {
    if (this.paginaActual > event.offset + 1) {
        this.page.count -= this.page.limit
    }else{
        this.page.count += this.page.limit
    }
    this.paginaActual = event.offset + 1;
    await this.buscarProductos();
  }

  async modificarPlantilla(row){
    
    let obj = {
      fechaInicial: this.fechaInicial, 
      fechaFinal: this.fechaFinal, 
      estadoPlantilla: row.estado, 
      fechaDespacho: row.fecha_despacho,
      guiaId: row.numero_guia,
      row: row,
      modificar: true
    }

    const dialogRef = this.dialog.open(GenerarPlantilla,{
      data: obj,
      maxWidth: '95vw',
      maxHeight: '95vh',
      width: '100%',
      height: '100%',
      animation: { to: 'top' },
      disableClose: true,
    })

    dialogRef.afterClosed().subscribe(async result => {
      await this.buscarProductos();
    })
  }

  async verPDFPlantilla(row){
    await this.reportePlanillaDespacho(row)
  }

  async sendMail(row){

  }


  //-----------------------------------Tabla-----------------------------------//

  subscribeOpenedMenu(){
    this.comunicacionesService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
      this.tabla.resizeTable(600);
    })
  }

  inicializarTabla() {
    let width = 150;
    let columns:any = [
        {name: '#Guia', prop: 'numero_guia', porcent: 1},
        {name: 'Tipo Guia', prop: 'tipo_planilla', porcent: 2},
        {name: 'Transportador', prop: 'nombre_transportadora', porcent: 10},
        {name: 'Observacion', prop: 'observacion', porcent: 10},
        {name: 'Cant. Cajas', prop: 'total_cajas', porcent: 1},
        {name: 'Cant. Neveras', prop: 'total_neveras', porcent: 1.5},
        {name: 'Cant. Bolsas', prop: 'total_bolsas', porcent: 1.5},
        {name: 'Estado', prop: 'descripcion_estado', porcent: 1},
        {name: 'F. Registro', prop: 'fecha_registro', porcent: 1},
        {name: 'F. Despacho', prop: 'fecha_despacho', porcent: 1},
        {name: 'Opciones', porcent: 0.4},
    ];
    this.columnas.cols = columns;
  }


  //---------------------------------Servicios---------------------------------//


  async listarPlanillasDespachos(obj){
    this.loading = true
    let result = await this.pdService.get('listarPlanillasDespachos', obj)
    if(this._snackBar.valError(result)) return []

    if (result.payload.length > 0) {
      result.payload.forEach(element => {
        if (element.tipo_planilla == 'M') {
          element.tipo_planilla = 'MEDICAMENTOS'
        }else if (element.tipo_planilla == 'I'){
          element.tipo_planilla = 'INSUMOS'
        }else if (element.tipo_planilla == 'N'){
          element.tipo_planilla = 'NUTRICION'
        }

        if (element.placa_vehiculo) {
          element.nombre_transportadora = element.nombre_transportadora+' ('+element.placa_vehiculo+')'
        }
      })      
    }

    this.loading = false
    this.listaPlantillas = result.payload
    this.inicializarTabla()
  }

  async reportePlanillaDespacho(row){
    this.comunicacionesService.showLoader();
    let result = await this.pdService.post('reportePlanillaDespacho', {planilla_id: row.id})
    this.comunicacionesService.hideLoader();
    if(this._snackBar.valError(result)) return []
    this.comunicacionesService.showLoader();    
    // var response_html = result.payload.namePdf.replace('.pdf', '.html')
    let namePdf = '../../../../assets/documents_generated/generals/' + result.payload.namePdf
    window.open(namePdf, '_blank')
    this.comunicacionesService.hideLoader();
  }

}
