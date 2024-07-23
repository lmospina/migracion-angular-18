import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import Texto from 'src/app/helpers_g/texto';
import Tabla from 'src/app/helpers_g/tabla';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { NgDialogAnimationService } from 'src/app/services/dialog.service';
import { T001Service } from 'src/app/services/bodegas/T001/t001.service';
import { listarProductosT001 } from './listar-productos/listar-productos.component'

@Component({
  selector: 'app-t001',
  templateUrl: './t001.component.html',
  styleUrls: ['./t001.component.scss']
})
export class T001Component implements OnInit, AfterViewInit {

  // -------------------------- Variables + Constructor -------------------------- \\

  config  = {ctrl: this}
  data: any
  doc_tmp_id: number = 0
  seleccionEmpresaCUBodega: any = JSON.parse(localStorage.getItem("data"))
  listaCentrosUtilidad: Array<any>
  valueCentroUtilidad: any
  listaBodegas: Array<any>
  valueBodegas: any
  valueObservacion: string
  listaProductosSeleccionados: any
  page = {limit: this.tabla.limit-11, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1}
  @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;
  columnas:any = {...this.tabla.columnas}
  loading: boolean = false
  opened_:  boolean

  constructor(
    private router: Router,
    public tabla: Tabla,
    public texto: Texto,
    private _snackBar: SnackBarService,
    private  service: T001Service,
    public dialog: NgDialogAnimationService,
  ) {this.data = this.router.getCurrentNavigation().extras.state}


  //---------------------------------Funciones---------------------------------//

  async ngOnInit(): Promise<void> {
    this.subscribeOpenedMenu()
    this.inicializarTabla();
    await this.obtenerCentrosUtilidadEmpresa()
    this.valueCentroUtilidad = this.listaCentrosUtilidad.find(item => item.centro_utilidad_id == this.seleccionEmpresaCUBodega.centro_utilidad_id)
    await this.obtenerBodegasEmpresaCentroUtilidad()
  }

  ngAfterViewInit(): void {
    const item = this.my_table_.nativeElement;
    new ResizeObserver((entries) => {
        this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
    }).observe(item);
  }

  async asignar(campo:string, $event){    
    this[campo] = $event
  }

  atras(){
    this.router.navigate(['/documentosbodegas/DocumentosBodegas']);
  }
                                                                                                    
  agregarProductos(){
    if (this.valueBodegas != undefined) {      
      const dialogRef = this.dialog.open(listarProductosT001,{
        data: {bodegaIdSeleccionada: this.valueBodegas.bodega_id},
        maxWidth: '95vw',
        maxHeight: '95vh',
        width: '100%',
        height: '100%',
        animation: { to: 'top' },
        disableClose: false,
      })
  
      dialogRef.afterClosed().subscribe(async result => {
        // await this.buscarProductos()
      })
    }else{
      this._snackBar.open('Se debe seleccionar la bodega para poder agregar los productos','e')
    }
  }

  //-----------------------------------Tabla-----------------------------------//


  subscribeOpenedMenu(){
    this.service.comunicacionesService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
      this.tabla.resizeTable(600);
    })
  }

  inicializarTabla() {
    let columns: any = [
      { name: 'Codigo', prop: 'codigo_producto', porcent: 4, initialIndex: 0 },
      { name: 'Descripcion', prop: 'descripcion', porcent: 38, initialIndex: 1 },
      { name: 'Lote', prop: 'lote', porcent: 5, initialIndex: 2 },
      { name: 'Fecha Vencimiento', prop: 'fecha_vencimiento', porcent: 3, initialIndex: 3 },
      { name: 'Cantidad', prop: 'cantidad', porcent: 3, initialIndex: 4 },
      { name: 'Iva%', prop: 'iva', porcent: 0.2, initialIndex: 5 },
      { name: 'Costo', prop: 'costo', porcent: 0.2, initialIndex: 6 },
      { name: 'Opciones', porcent: 0.2, initialIndex: 6 },
    ];
    this.columnas.cols = columns;
  }

  //---------------------------------Servicios---------------------------------//

  async obtenerCentrosUtilidadEmpresa(){
    this.service.comunicacionesService.showLoader()
    let result = await this.service.get('obtenerCentrosUtilidadEmpresa', {})
    this.service.comunicacionesService.hideLoader()
    if(this._snackBar.valError(result)) return []
    return this.listaCentrosUtilidad = result.payload
  }

  async obtenerBodegasEmpresaCentroUtilidad(){
    this.service.comunicacionesService.showLoader()
    let result = await this.service.get('obtenerBodegasEmpresaCentroUtilidad', {})
    this.service.comunicacionesService.hideLoader()
    if(this._snackBar.valError(result)) return []
    let filteredArray = result.payload.filter(item => item.bodega_id != this.seleccionEmpresaCUBodega.bodega_id);
    return this.listaBodegas = filteredArray
  }

}
