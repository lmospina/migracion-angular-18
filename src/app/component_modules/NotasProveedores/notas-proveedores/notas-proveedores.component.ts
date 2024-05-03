import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CrearNotasProveedoresComponent } from './crear-notas-proveedores/crear-notas-proveedores.component';
import { notasProveedoresService } from 'src/app/services/notasProveedores/notasProveedores.service'
import { NgDialogAnimationService } from 'src/app/services/dialog.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import Tabla from 'src/app/helpers_g/tabla';
import Texto from 'src/app/helpers_g/texto';

@Component({
  selector: 'app-notas-proveedores',
  templateUrl: './notas-proveedores.component.html',
  styleUrls: ['./notas-proveedores.component.scss']
})
export class NotasProveedoresComponent implements OnInit, AfterViewInit {

  //--------------------------Variables y Constructor--------------------------//

  titulos = ['Notas Proveedores']
  tiposDocumento = [{ viewValue: 'CC', value: 'CC'},{ viewValue: 'CE', value:'CE'},{ viewValue: 'NIT', value: 'NIT'}]
  valueDocumento: any
  tiposNota = [{ viewValue: 'NDD', value: 'NDD'},{ viewValue: 'NCD', value: 'NCD'}]
  valueNota: any
  valueNumDocumento: any
  valueNombreTerc: any
  valueNumFactura: any
  valueNumNota: any
  listaNotasProveedores: any = []
  columnas:any = {...this.tabla.columnas}
  opened_: boolean;

  @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;

  constructor(
    private _snackBar: SnackBarService,
    public tabla: Tabla,
    public texto: Texto,
    public dialog: NgDialogAnimationService,
    public service: notasProveedoresService
  ) { }


  //---------------------------------Funciones---------------------------------//

  ngAfterViewInit(): void {
    const item = this.my_table_.nativeElement;
    new ResizeObserver((entries) => {
      this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
    }).observe(item);
  }

  ngOnInit(): void {
    this.subscribeOpenedMenu()
    this.inicializarTabla()
    this.tabla.resizeTable(600);
  }

  asignar(campo: string, event: any) {
    this[campo] = event;

    console.log("campo ----------------- ", campo, "valor ------------------------ ", event);
    
  }

  async buscarNotasProveedores(){
    // if(this.value !== 'Tipo Doc'){ var tipoDoc = $scope.tipoDoc; }
    // if($scope.tipoNota !== 'Tipo Nota'){ var tipoNota = $scope.tipoNota; }

    const busquedaPorDocumento = this.valueDocumento != undefined && this.valueNumDocumento;
    const busquedaPorNota = this.valueNota != undefined && this.valueNumNota;
    const busquedaPorTercero = !!this.valueNombreTerc;
    const busquedaPorFactura = !!this.valueNumFactura;

    if(!busquedaPorDocumento && !busquedaPorNota && !busquedaPorTercero && !busquedaPorFactura){
      this._snackBar.open('Filtrado incorrecto!', 'e')
    } else {
      await this.listarNotasProveedores()
    }
  }

  async crearNotaProveedor(row){
    const dialogRef = this.dialog.open(CrearNotasProveedoresComponent, {
      data: row,
      maxWidth: '95vw',
      // maxHeight: '35vh',
      // height: '100%',
      width: '100%', 
      animation: { to: 'bottom' }
    });
        
    dialogRef.afterClosed().subscribe(async result => {
      
    })
  }


  //-----------------------------------Tabla-----------------------------------//

  inicializarTabla() {
    let width = 150;
    let columns:any = [            
      {name: 'Factura', prop: 'facturaNumero', porcent: 1},
      {name: 'Proveedor', prop: 'proveedorNombre', porcent: 1},
      {name: 'Documento', prop: 'documento', porcent: 1},
      {name: 'Observaciones', prop: 'facturaObservacion', porcent: 40},
      {name: 'Fecha', prop: 'fecha', porcent: 4},
      {name: 'Valor Factura', prop: 'facturaValor', porcent: 1},
      {name: 'Saldo', prop: 'facturaSaldo', porcent: 1},
      {name: 'Crear', porcent: 0.5},
      {name: 'Ver', porcent: 0.5},
    ];
    this.columnas.cols = columns;
  }

  subscribeOpenedMenu(){
    this.service.comunicacionesService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
      this.tabla.resizeTable(600);
    })
  } 


  //---------------------------------Servicios---------------------------------//

  async listarNotasProveedores(){
    this.service.comunicacionesService.showLoader()
    let obj = {
      tipo_documento: this.valueDocumento,
      numero_documento: this.valueNumDocumento,
      nombre: this.valueNombreTerc,
      factura: this.valueNumFactura,
      tipo_nota: this.valueNota,
      numero_nota: this.valueNumNota
    }
    const response = await this.service.get('listarNotasProveedor', obj)
    this.service.comunicacionesService.hideLoader()
    if(this._snackBar.valError(response)) return;
    return this.listaNotasProveedores = response.payload
  }

}