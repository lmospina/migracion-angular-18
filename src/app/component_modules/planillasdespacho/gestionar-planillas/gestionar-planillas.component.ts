import { Component, OnInit } from '@angular/core';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service'
import ComunicacionesService from 'src/app/services/comunicaciones.service';
import  { NgDialogAnimationService }  from '../../../services/dialog.service';
import Tabla from '../../../helpers_g/tabla';
import Texto from '../../../helpers_g/texto';

@Component({
  selector: 'app-gestionar-planillas',
  templateUrl: './gestionar-planillas.component.html',
  styleUrls: ['./gestionar-planillas.component.scss']
})
export class GestionarPlanillasComponent implements OnInit {

  //--------------------------Variables y Constructor--------------------------//

  config  = {ctrl: this}
  titulo:any = ['Administración Planillas Despacho']
  filtro: any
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

  constructor(
    private comunicacionesService:ComunicacionesService,
    private _snackBar: SnackBarService,
    public tabla: Tabla,
    public texto: Texto,
    public dialog: NgDialogAnimationService,
  ) { }



  //---------------------------------Funciones---------------------------------//

  ngOnInit(): void {
    this.subscribeOpenedMenu()
    this.inicializarTabla();
    this.tabla.resizeTable(600);
  }

  async asignar(campo:string, $event){    
    this[campo] = $event
  }

  async generarPlantilla(){

  }

  async buscarProductos(){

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
        {name: '#Guia', prop: 'observacion', width: 1},
        {name: 'Tipo Guia', prop: 'cantidad_cajas', width: 1},
        {name: 'Transportador', prop: 'cantidad_neveras', width: 1},
        {name: 'Observacion', prop: 'cantidad_bolsas', width: 300},
        {name: 'Cant. Cajas', prop: 'fecha_registro1', width: 1},
        {name: 'Cant. Neveras', prop: 'fecha_registro1', width: 1},
        {name: 'Cant. Bolsas', prop: 'fecha_registro1', width: 1},
        {name: 'Estado', prop: 'fecha_registro1', width: 1},
        {name: 'F. Registro', prop: 'fecha_registro1', width: 1},
        {name: 'F. Despacho', prop: 'fecha_registro1', width: 1},
        {name: 'Opciones', width: 1},
    ];
    this.columnas.cols = columns;
  }


  //---------------------------------Servicios---------------------------------//

}
