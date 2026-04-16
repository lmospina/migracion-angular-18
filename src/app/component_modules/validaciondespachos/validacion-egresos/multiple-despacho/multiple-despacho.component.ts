import { AfterViewInit, Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { validacionDespachosService } from 'src/app/services/validacionDespachos/validacionDespachos.service'
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service'
import Form from '../../../../helpers_g/form';
import Tabla from '../../../../helpers_g/tabla';
import Texto from '../../../../helpers_g/texto';
import  ComunicacionesService  from '../../../../services/comunicaciones.service';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';  //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { AprobacionDespachoComponent } from '../validacion-egresos.component';

@Component({
    selector: 'app-multiple-despacho',
    templateUrl: './multiple-despacho.component.html',
    styleUrls: ['./multiple-despacho.component.scss']
})
export class DepachoMultiple implements OnInit, AfterViewInit {

  //--------------------------Variables y Constructor--------------------------//

  config  = {ctrl: this}
  listaClientes: any = []
  valueClientes: any
  listaFarmacias: any = []
  valueFarmacias: any
  selectTipo: boolean = false
  title: any = {cl: 'CLIENTES', fr: 'FARMACIAS'}
  // seleccion: string[] = ['Cajas', 'Neveras', 'Bolsas'];
  seleccion: any[] = [
    { id: '1', value: 'Cajas', checked: false },
    { id: '2', value: 'Neveras', checked: false },
    { id: '3', value: 'Bolsas', checked: false }
  ];
  cantidadMultiple: number = 0
  filtroBusqueda: any
  listaDocDespacho: any
  multiplesDespachos: any = []
  seleccionMultiple: string | null = null;

  documentosSeleccionados: any = 0

  page = {limit: (this.tabla.limit - 15), count: (this.tabla.limit - 15)*2, offset: 0, pageSize: (this.tabla.limit - 15), number: 1}
  paginaActual: number = 1
  columnas:any = {...this.tabla.columnas}
  opened_:  boolean
  loading: boolean = false
  @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;

  validaGuardarODistribuir: any = 0

  constructor(public dialogRef: MatDialogRef<AprobacionDespachoComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private comunicacionesService:ComunicacionesService,
    private vdService:validacionDespachosService,
    private _snackBar: SnackBarService,
    public form: Form,
    public tabla: Tabla,
    public texto: Texto,
    public dialog: NgDialogAnimationService,
  ) { }

  //---------------------------------Funciones---------------------------------//

  ngAfterViewInit(): void {
    const item = this.my_table_?.nativeElement;
    if (item) {
      new ResizeObserver((entries) => {
        this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
      }).observe(item);
    }
  }

  ngOnInit(): void {
    this.documentosSeleccionados = this.data.documentosSeleccionados
    this.validaGuardarODistribuir = this.data.validaGuardarODistribuir
    this.subscribeOpenedMenu()
    this.inicializarTabla();
    this.tabla.resizeTable(600);
  }

  toggleCheckbox(selectedItem: any) {
    const currentlyChecked = selectedItem.checked;
    this.seleccion.forEach(item => {
      item.checked = false; // Desmarcar todos primero
    });

    // Marcar el seleccionado solo si anteriormente no estaba marcado
    selectedItem.checked = !currentlyChecked;

    if (selectedItem.checked && this.validaGuardarODistribuir !== 1) {
      this.seleccionMultiple = selectedItem.value;
    } else {
      this.seleccion.forEach(item => {
        item.checked = false; // Desmarcar todos primero
      });
      this.seleccionMultiple = null;
    }

  }

  async asignar(campo:string, $event){
    this[campo] = $event
    if (campo == 'selectTipo') {
      this[campo] = $event.checked
      return this.listaDocDespacho = undefined
    }else if(campo == 'valueClientes'){
      await this.documentosDespachosPorCliente('')
    }else if(campo == 'valueFarmacias'){
      await this.documentosDespachosPorFarmacia('')
    }
  }

  async buscarProductos(){
    if (!this.selectTipo) { //Clientes
      await this.documentosDespachosPorCliente(this.filtroBusqueda)
    }else{ //Farmacias
      await this.documentosDespachosPorFarmacia(this.filtroBusqueda)
    }
  }

  async cambiarPagina(event: any): Promise<void> {
    if (this.paginaActual > event.offset + 1) {
        this.page.count -= this.page.limit
    }else{
        this.page.count += this.page.limit
    }
    this.paginaActual = event.offset + 1;

    if (this.selectTipo) {
      await this.documentosDespachosPorFarmacia('')
    }else{
      await this.documentosDespachosPorCliente('');
    }

  }

  async distribuirCajas(){
    this.documentosSeleccionados = 2 // 2 es igual guardar cambios distruyendo
    if (!this.selectTipo) { //Clientes
      if (this.valueClientes != undefined) {

        this.multiplesDespachos = this.listaDocDespacho.filter(doc => doc.check === true);

        if (this.multiplesDespachos.length > 0) {
          this.aplicarDistribucionMultiplesDespachos(this.multiplesDespachos);

          let obj = {
            validaGuardarODistribuir: this.validaGuardarODistribuir,
            multiplesDespachos: this.multiplesDespachos
          }
          this.dialogRef.close(obj);
        }else{
          this._snackBar.open('Se debe seleccionar documentos','w')
          return
        }
      }else{
        this._snackBar.open('Debe seleccionar un cliente','w')
        return
      }
    }else {
      if (this.valueFarmacias != undefined) {

        this.multiplesDespachos = this.listaDocDespacho.filter(doc => doc.check === true);

        if (this.multiplesDespachos.length > 0) {
          this.aplicarDistribucionMultiplesDespachos(this.multiplesDespachos);

          let obj = {
            validaGuardarODistribuir: this.validaGuardarODistribuir,
            multiplesDespachos: this.multiplesDespachos
          }
          this.dialogRef.close(obj);
        }else{
          this._snackBar.open('Debe seleccionar un cliente','w')
          return
        }
      }else{
        this._snackBar.open('Debe seleccionar la farmacia','w')
        return
      }
    }
  }

  aplicarDistribucionMultiplesDespachos(multiplesDespachos: any[]): void {
    multiplesDespachos.forEach((doc, index) => {
      if (index === 0) { // Solo aplicar a el primer documento seleccionado
        if (this.seleccionMultiple === 'Cajas') {
          doc.cajas = this.cantidadMultiple;
        } else if (this.seleccionMultiple === 'Neveras') {
          doc.nevera = this.cantidadMultiple;
        } else if (this.seleccionMultiple === 'Bolsas') {
          doc.bolsa = this.cantidadMultiple;
        }
      } else {
        doc.cajas = doc.nevera = doc.bolsa = 0; // Asegurar que otros documentos no reciban nada
      }
    });
  }


  async guardarDocumentosSeleccionados(){
    this.validaGuardarODistribuir = 1 // 1 es igual guardar cambios manual
    if (!this.selectTipo) {  //Clientes
      if (this.valueClientes != undefined) {

        this.multiplesDespachos = this.listaDocDespacho.filter(doc => doc.check === true);

        if (this.multiplesDespachos.length > 0) {

          this.aplicarCantidadATodos(this.multiplesDespachos);

          let obj = {
            validaGuardarODistribuir: this.validaGuardarODistribuir,
            multiplesDespachos: this.multiplesDespachos
          }
          this.dialogRef.close(obj);

        }else{
          this._snackBar.open('Se debe seleccionar documentos','w')
          return
        }
      }else{
        this._snackBar.open('Debe seleccionar un cliente','w')
        return
      }
    }else { //Farmacias
      if (this.valueFarmacias != undefined) {

        this.multiplesDespachos = this.listaDocDespacho.filter(doc => doc.check === true);

        if (this.multiplesDespachos.length > 0) {

          this.aplicarCantidadATodos(this.multiplesDespachos);
          let obj = {
            validaGuardarODistribuir: this.validaGuardarODistribuir,
            multiplesDespachos: this.multiplesDespachos
          }
          this.dialogRef.close(obj);

        }else{
          this._snackBar.open('Debe seleccionar un cliente','w')
          return
        }
      }else{
        this._snackBar.open('Debe seleccionar la farmacia','w')
        return
      }
    }
  }

  aplicarCantidadATodos(multiplesDespachos: any[]): void {
    multiplesDespachos.forEach(doc => {
      if (this.seleccionMultiple === 'Cajas') {
        doc.cajas = this.cantidadMultiple;
      } else if (this.seleccionMultiple === 'Neveras') {
        doc.nevera = this.cantidadMultiple;
      } else if (this.seleccionMultiple === 'Bolsas') {
        doc.bolsa = this.cantidadMultiple;
      }
    });
  }

  actualizarDocumentosSeleccionados(listaDocDespacho, documentosSeleccionados) {
    for (let docSeleccionado of documentosSeleccionados) {
      for (let docDespacho of listaDocDespacho) {
        if (docDespacho.prefijo === docSeleccionado.prefijo && docDespacho.numero === docSeleccionado.numero) {
          docDespacho.check = docSeleccionado.check;
          docDespacho.cajas = docSeleccionado.cajas;
          docDespacho.nevera = docSeleccionado.nevera;
          docDespacho.bolsa = docSeleccionado.bolsa;
        }
      }
    }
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
      {name: '', porcent: 0.5},
      {name: 'Documento Bodega', prop: 'descripcion', porcent: 15},
      {name: 'Cajas', porcent: 1},
      {name: 'Nevera', porcent: 1},
      {name: 'Bolsa', porcent: 1},
    ];
    this.columnas.cols = columns;
  }

  //---------------------------------Servicios---------------------------------//

  async listarClientesCiudad(terminoBusqueda){
    let obj = {
      ciudadId: '001',
      paisId: 'CO',
      departamento_id: '76',
      estado: '1',
      terminoBusqueda: terminoBusqueda
    }
    let result = await this.vdService.get('listarClientesCiudad', obj)
    if(this._snackBar.valError(result)) return []
    return this.listaClientes = result.payload
  }

  async listarCentrosUtilidadbodega(terminoBusqueda){
    let result = await this.vdService.get('listarCentrosUtilidadbodega', {terminoBusqueda: terminoBusqueda})
    if(this._snackBar.valError(result)) return []
    return this.listaFarmacias = result.payload
  }

  async documentosDespachosPorCliente(terminoBusqueda){
    this.vdService.comunicacionesService.showLoader()
    this.loading = true
    let obj = {
      tipo_id: this.valueClientes.tipo_id_tercero,
      tercero_id: this.valueClientes.tercero_id.trim(),
      termino_busqueda: terminoBusqueda,
      estadoValidarDespachos: 1,
      page: this.paginaActual,
      pageSize: this.page.limit
    }

    let result = await this.vdService.get('documentosDespachosPorCliente', obj)
    this.vdService.comunicacionesService.hideLoader()
    if(this._snackBar.valError(result)) return []
    this.loading = false
    let resultDocumentos = result.payload.filter(doc => doc.estado_documento == 0);

    if (this.documentosSeleccionados && this.documentosSeleccionados.length > 0) {
      this.actualizarDocumentosSeleccionados(resultDocumentos, this.documentosSeleccionados);
    }
    return this.listaDocDespacho = resultDocumentos
  }

  async documentosDespachosPorFarmacia(terminoBusqueda){
    this.vdService.comunicacionesService.showLoader()
    this.loading = true
    let obj = {
      farmacia_id: this.valueFarmacias.empresa_id,
      centro_utilidad_id: this.valueFarmacias.centro_utilidad_id,
      termino_busqueda: terminoBusqueda,
      estadoValidarDespachos: 1,
      page: this.paginaActual,
      pageSize: this.page.limit
    }

    let result = await this.vdService.get('documentosDespachosPorFarmacia', obj)
    this.vdService.comunicacionesService.hideLoader()
    if(this._snackBar.valError(result)) return []
    this.loading = false
    let resultDocumentos = result.payload.filter(doc => doc.estado_documento == 0);

    if (this.documentosSeleccionados && this.documentosSeleccionados.length > 0) {
      this.actualizarDocumentosSeleccionados(resultDocumentos, this.documentosSeleccionados);
    }
    return this.listaDocDespacho = resultDocumentos
  }



}
