import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CrearNotasProveedoresComponent } from './crear-notas-proveedores/crear-notas-proveedores.component';
import { VerNotasProveedoresComponent } from './ver-notas-proveedores/ver-notas-proveedores.component';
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
  tiposDocumento = [{viewValue: '---', value: undefined}, { viewValue: 'CC', value: 'CC'},{ viewValue: 'CE', value:'CE'},{ viewValue: 'NIT', value: 'NIT'}]
  valueDocumento: any
  tiposNota = [{viewValue: '---', value: undefined}, { viewValue: 'NDD', value: 'NDD'},{ viewValue: 'NCD', value: 'NCD'}]
  valueNota: any
  valueNumDocumento: any
  valueNombreTerc: any
  valueNumFactura: any
  valueNumNota: any
  listaNotasProveedores: any = []
  columnas:any = {...this.tabla.columnas}
  opened_: boolean;
  notaTemporal: any
  verNotaProv: any
  listaParametrosRetencion: any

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
  }

  async buscarNotasProveedores(){
    // if(this.value !== 'Tipo Doc'){ var tipoDoc = $scope.tipoDoc; }
    // if($scope.tipoNota !== 'Tipo Nota'){ var tipoNota = $scope.tipoNota; }

    const busquedaPorDocumento = (this.valueDocumento != undefined && this.valueDocumento?.value != undefined) && this.valueNumDocumento;
    const busquedaPorNota = (this.valueNota != undefined && this.valueNota?.value != undefined) && this.valueNumNota;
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
      height: '90%',
      width: '100%', 
      animation: { to: 'bottom' }
    });
        
    dialogRef.afterClosed().subscribe(async result => {
      if (result) {
        await this.verNotaProveedor(row, true)
      }
    })
  }

  async verNotaProveedor(row, valida){

    let notaTemporal = await this.crearNotaTemporal(row)

    let notaProveedor = await this.verNotasFactura(row)

    let parametrosRetencion = await this.parametrosRetencion(row)

    if (notaProveedor.tipos.all.length > 0) {

      row['notaTemporal'] = notaTemporal
      row['notaProveedor'] = notaProveedor
      row['parametrosRetencion'] = parametrosRetencion
      row['valida'] = valida

      const dialogRef = this.dialog.open(VerNotasProveedoresComponent, {
        data: row,
        maxWidth: '95vw',
        // maxHeight: '35vh',
        height: '80%',
        width: '100%', 
        animation: { to: 'bottom' }
      });
          
      dialogRef.afterClosed().subscribe(async result => {
        
      })
    }else{
      this._snackBar.open('La factura no tiene notas creadas!!', 'e')
    }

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

  async verNotasFactura(obj){
    this.service.comunicacionesService.showLoader()
    let response = await this.service.post('verNotasFactura', obj)
    this.service.comunicacionesService.hideLoader()
    if(this._snackBar.valError(response)) return;
    this.verNotaProv = response.payload

    return this.verNotaProv 
  }

  async parametrosRetencion(obj){
    this.service.comunicacionesService.showLoader()
    let response = await this.service.post('parametrosRetencion', obj)
    this.service.comunicacionesService.hideLoader()
    if(this._snackBar.valError(response)) return;
    this.listaParametrosRetencion = response.payload
    return this.listaParametrosRetencion 
  }

}