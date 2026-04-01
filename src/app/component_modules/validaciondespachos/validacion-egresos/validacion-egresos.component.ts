import { Component, Inject, OnInit, ChangeDetectorRef, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { validacionDespachosService } from 'src/app/services/validacionDespachos/validacionDespachos.service'
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service'
import Form from '../../../helpers_g/form';
import Tabla from '../../../helpers_g/tabla';
import Ramdom from '../../../helpers_g/random';
import Texto from '../../../helpers_g/texto';
import  ComunicacionesService  from '../../../services/comunicaciones.service';
import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog';
import  { NgDialogAnimationService }  from '../../../services/dialog.service';
import { DialogFileUploadComponent } from 'src/app/component_utilities/dialog-file-upload/dialog-file-upload.component';
import { NgxGalleryOptions, NgxGalleryImage, NgxGalleryAnimation } from '@kolkov/ngx-gallery';
import { DepachoMultiple } from './multiple-despacho/multiple-despacho.component';
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';

//Paguina principal ------------------------------------------------
// -----------------------------------------------------------------

@Component({
  selector: 'app-validacion-egresos',
  templateUrl: './validacion-egresos.component.html',
  styleUrls: ['./validacion-egresos.component.scss']
})
export class ValidacionEgresosComponent implements OnInit {

  //--------------------------Variables y Constructor--------------------------//

  config  = {ctrl: this}
  titulo:any = ['Validacion Salidas']
  fechaFinal: any
  fechaInicial: any
  listaEmpresas: any = []
  valueEmpresas: any  
  listaDesAprobados: any = []
  // valueDesAprobados: any  
  tiposBusqueda: Array<any> = [
    { text: "Prefijo", value: 1, placeholder: "Prefijo" },
    { text: "Numero", value: 2, placeholder: "Numero" }
  ]
  filtroPrefijo: any
  filtroNumero: any
  valueTipoBusqueda: any = this.tiposBusqueda[0]
  paginaActual: number = 1
  page = {
      limit: 17,
      count: 34,
      offset: 0,
      pageSize: 10
  };
  columnas:any = {...this.tabla.columnas}
  opened_:  boolean
  loading: boolean = false

  constructor(
    private comunicacionesService:ComunicacionesService,
    private vdService:validacionDespachosService,
    private _snackBar: SnackBarService,
    public form: Form,
    public tabla: Tabla,
    public texto: Texto,
    public dialog: NgDialogAnimationService,
    private cdr: ChangeDetectorRef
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

  async buscarProductos(){
    let obj = {
      prefijo: this.filtroPrefijo,
      numero: this.filtroNumero,
      fechaInicial: this.fechaInicial,
      fechaFinal: this.fechaFinal,
      page: this.paginaActual,
      pageSize: this.page.limit,
      registroUnico: false,
      idPlantilla: 0
    }

    await this.listarDespachosAprobados(obj)
  }

  async visualizar(row){
    const dialogRef = this.dialog.open(AprobacionDespachoComponent,{
      data: {fechaInicial: this.fechaInicial, fechaFinal: this.fechaFinal, row: row},
      maxWidth: '95vw',
      width: '100%',
      animation: { to: 'top' },
      disableClose: true,
    })

    dialogRef.afterClosed().subscribe(async result => {
      await this.buscarProductos()
    })   
  }

  async aprobarDespacho(){
    const dialogRef = this.dialog.open(AprobacionDespachoComponent,{
      data: {fechaInicial: this.fechaInicial, fechaFinal: this.fechaFinal},
      maxWidth: '95vw',
      width: '100%',
      animation: { to: 'top' },
      disableClose: true,
    })

    dialogRef.afterClosed().subscribe(async result => {
      await this.buscarProductos()
    })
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
        {name: 'Observacion', prop: 'observacion', width: 300},
        {name: 'Cant Cajas', prop: 'cantidad_cajas', width: 3},
        {name: 'Cant Neveras', prop: 'cantidad_neveras', width: 2},
        {name: 'Cant Bolsas', prop: 'cantidad_bolsas', width: 3},
        {name: 'Fecha Registro', prop: 'fecha_registro1', width: 1},
        {name: 'Opciones', width: 1},
    ];
    this.columnas.cols = columns;
  }

  //---------------------------------Servicios---------------------------------//

  async listarEmpresas(terminoBusqueda){
    let result = await this.vdService.get('listarEmpresas', {empresaNombre: terminoBusqueda})
    if(this._snackBar.valError(result)) return []
    return this.listaEmpresas = result.payload    
  }

  async listarDespachosAprobados(obj){
    let result = await this.vdService.post('listarDespachosAprobados', obj)
    if(this._snackBar.valError(result)) return []
    return this.listaDesAprobados = result.payload    
  }

}



//Aprobacion Despachos ------------------------------------------------
// --------------------------------------------------------------------

@Component({
  selector: 'app-aprobacion-despacho',
  templateUrl: './aprobacion-despacho.component.html',
  styleUrls: ['./validacion-egresos.component.scss']
})
export class AprobacionDespachoComponent implements OnInit, AfterViewInit {

  //--------------------------Variables y Constructor--------------------------//

  // galleryOptions: NgxGalleryOptions[];
  // galleryImages: NgxGalleryImage[];

  config  = {ctrl: this}
  filesUpload:any
  columnas2:any = {...this.tabla.columnas}
  opened_:  boolean
  loading: boolean = false
  listaEmpresas: any = []
  valueEmpresas: any
  selectSalida: boolean = false
  nombreEmpresa = JSON.parse(localStorage.getItem('data')).empresa_nombre
  listaDocumentos: any = []
  valueDocumentos: any
  valuePrefijoM: any
  PrefijoM: any
  valueNumero: any
  valueCaja: any = 0
  valueNevera: any = 0
  valueBolsa: any = 0
  valueObservacion: any
  listaDocAdicionado: any = []
  existenciaDocumento: any = true
  totalCajas: any
  totalNeveras: any
  totalBolsas: any
  despachoId: any = '1'
  disabledBtnGuardar: boolean = true
  observacionValidacion: any = ''
  documentosSeleccionados: any
  platillaIdCreada: any
  valueCompletos: any = {}
  countImagenes: number = 0
  listaImagenes: any
  page = {limit: this.tabla.limit-11, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1}

  validaGuardarODistribuir: any = 0

  constructor(public dialogRef: MatDialogRef<ValidacionEgresosComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private comunicacionesService:ComunicacionesService,
    private vdService:validacionDespachosService,
    private _snackBar: SnackBarService,
    public form: Form,
    public tabla: Tabla,
    public texto: Texto,
    public dialog: MatDialog,
    public _dialog: NgDialogAnimationService,
    public random: Ramdom,
    private cdr: ChangeDetectorRef,
  ) {}  

  @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;
  
  //---------------------------------Funciones---------------------------------//

  ngAfterViewInit(): void {
    const item = this.my_table_?.nativeElement;
    if (item) {
      new ResizeObserver((entries) => {
        this.columnas2.cols = this.tabla.responseTabla(this.columnas2.cols, entries);
      }).observe(item);
    }
  }
  
  async ngOnInit(): Promise<void> {
            
    if (this.data?.row != undefined) {
      this.selectSalida = true
      await this.listarEmpresas(this.nombreEmpresa)
      this.valueEmpresas = this.listaEmpresas[0]
      this.platillaIdCreada = this.data.row.id_aprobacion_planillas
      this.valuePrefijoM = this.data.row.prefijo
      this.valueNumero = this.data.row.numero
      this.valueCaja = this.data.row.cantidad_cajas
      this.valueNevera = this.data.row.cantidad_neveras
      this.valueBolsa = this.data.row.cantidad_bolsas
      this.valueObservacion = this.data.row.observacion
      this.valueCompletos = {
        valuePrefijoM: this.valuePrefijoM.toUpperCase(),
        valueNumero: this.valueNumero,
        valueCaja: this.valueCaja,
        valueNevera: this.valueNevera,
        valueBolsa: this.valueBolsa,
        valueObservacion: this.valueObservacion
      }

      await this.listarImagenes(this.data.row.id_aprobacion_planillas)
      this.countImagenes = this.listaImagenes.length
    }else{
      await this.listarEmpresas(this.nombreEmpresa)
      this.valueEmpresas = this.listaEmpresas[0]
      this.totalCajas = 0
      this.totalNeveras = 0
      this.totalBolsas = 0
      await this.consultarDocumentosUsuario()
      this.valueDocumentos = this.listaDocumentos.find((item) => item.prefijo == 'EFC')
      this.subscribeOpenedMenu()
      this.inicializarTabla2()
      this.tabla.resizeTable(600)
    }
  }

  isButtonDisabled(): boolean {
    return this.listaDocAdicionado.length <= 0 || this.platillaIdCreada !== undefined;
  }

  isButtonDisabled2(): boolean {
    return this.documentosSeleccionados === undefined || this.platillaIdCreada !== undefined;
  }

  async asignar(campo:string, $event){    
    this[campo] = $event
    if (campo == 'selectSalida') {
      if ($event.checked) {
        this[campo] = $event.checked
        await this.listarEmpresas(this.nombreEmpresa)
        this.valueEmpresas = this.listaEmpresas[0]
      }else{
        await this.listarEmpresas(this.nombreEmpresa)
        this.valueEmpresas = this.listaEmpresas[0]
        await this.consultarDocumentosUsuario()
        this.valueDocumentos = this.listaDocumentos.find((item) => item.prefijo == 'EFC')
        this[campo] = $event.checked
        this.valueEmpresas = undefined
        this.valueDocumentos = undefined
      }
    }else if(campo == 'valuePrefijoM'){
      this[campo] = $event.toUpperCase();
    }
  }

  trackByFn(index, item) {
    return item.prefijo; // Asegúrate de que cada item tenga una propiedad única, como id
  }

  async agregarDocumento(){
    if (!this.valuePrefijoM || !this.valueNumero) {
      this._snackBar.open("Los campos Prefijo y Numero son obligatorios",'e')
      return
    }

    await this.validarExistenciaDocumento()
    let multiplesDocumentosOtros = await this.__multiplesDocumentosOtros(1)
    

    // if (multiplesDocumentosOtros[0].prefijo?.length > 0 && multiplesDocumentosOtros[0].numero > 0) {
    multiplesDocumentosOtros.forEach(element => {
      let obj = {
        bodegas_doc_id: 0,
        cantidadBolsas: this.valueBolsa,
        cantidadCajas: this.valueCaja,
        cantidadNeveras: this.valueNevera,
        empresaId: this.valueEmpresas.empresa_id,
        estado: 1,
        numero: this.valueNumero,
        prefijo: this.valuePrefijoM?.toUpperCase(),
        seleccionado: true,
        temperatura_neveras: this.valueNevera > 0? '3,2' : '',
        observacion: this.valueObservacion
      }
      this.listaDocAdicionado = [...this.listaDocAdicionado, obj];
    });
    this.limpiarVariables()
    this.cdr.detectChanges();
    this.inicializarTabla2()
    this.tabla.resizeTable(600)
  }

  async eliminar(row){
    const index = this.listaDocAdicionado.findIndex(item => item.prefijo === row.prefijo && item.numero === row.numero);
    if (index !== -1) {
      this.listaDocAdicionado.splice(index, 1);
      this._snackBar.open('')
    }
  }

  async validarExistenciaDocumento(){
    this.PrefijoM = this.valuePrefijoM
    let prefijo = await this.validarPrefijoEmpresasOtras()

    if (this.selectSalida) {
      let multiplesDocumentosOtros = await this.__multiplesDocumentosOtros(1)
      let result = await this.validarExistenciaDocumentoAprobado(prefijo, multiplesDocumentosOtros)
      if (result.error) {
        return
      }

      if (result.payload?.documentosAprobados.length > 0) {
        this.existenciaDocumento = false;
        // this.ventanaDocumentosAprobados(result.payload.documentosAprobados);
      } else if (result.payload?.documentosNoAprobados.length > 0){
        this.existenciaDocumento = false;
      }else {
        this.existenciaDocumento = true;
      }
    }
  }

  async __multiplesDocumentosOtros(estado){
    this.PrefijoM = this.valuePrefijoM
    let prefijo = await this.validarPrefijoEmpresasOtras()
    let multiplesDocumentosOtros = []
    let numeroIngresado = this.valueNumero
    if (numeroIngresado === '0' || numeroIngresado === undefined) {
      this._snackBar.open('El campo numero es obligatorio y no puede ser 0', 'e')
      this.valueNumero = undefined
    }
    
    multiplesDocumentosOtros.push({
      prefijo: prefijo,
      numero: numeroIngresado,
      cantidadCajas: parseInt(this.valueCaja),
      cantidadNeveras: parseInt(this.valueNevera),
      cantidadBolsas: parseInt(this.valueBolsa),
      estado: estado
    })

    return multiplesDocumentosOtros
  }

  async validarPrefijoEmpresasOtras(){
    let prefijo
    if (this.selectSalida) {
      prefijo = this.PrefijoM.toUpperCase()
    }else{
      prefijo = this.valueDocumentos.prefijo  
    }
    return prefijo
  }

  async limpiarVariables(){
    this.PrefijoM = this.valuePrefijoM.toUpperCase()
    this.valueCompletos = {
      valuePrefijoM: this.valuePrefijoM.toUpperCase(),
      valueNumero: this.valueNumero,
      valueCaja: this.valueCaja,
      valueNevera: this.valueNevera,
      valueBolsa: this.valueBolsa,
      valueObservacion: this.valueObservacion
    }
    this.valuePrefijoM = undefined
    this.valueNumero = undefined
    this.valueCaja = 0
    this.valueNevera = 0
    this.valueBolsa = 0
    this.valueObservacion = ''
    this.inicializarTabla2()
    this.tabla.resizeTable(600)
  }

  async uploadImagen(){
    const dialogRef = this.dialog.open(DialogFileUploadComponent, {
        data: {ctrl: this, metodo: this.cargarArchivo, title: 'Cargar archivo'},
        disableClose: true
    });

    dialogRef.afterClosed().subscribe(async result => {
      dialogRef.close()
      await this.listarImagenes(this.platillaIdCreada)
      this.countImagenes = this.listaImagenes.length
    });
  }

  async aprobarDespacho(){

    if (this.selectSalida === true) {
      if (this.listaDocAdicionado.length > 0) {
        this.registrarAprobacionTabla(1);
      } else {
        this.registrarAprobacion(1);
      }
    } else {
      this.validarCantidadCajasNeveras();
    }
  }

  async validarCantidadCajasNeveras(){
    this.registrarAprobacion(0)
    return
  }

  async registrarAprobacion(estado){
    let prefijo = await this.validarPrefijoEmpresasOtras()
    // let obj = {}
    var multiplesDocumentosOtros = await this.__multiplesDocumentosOtros(estado);
    var cantidadCajas = parseInt(this.valueCaja)
    var cantidadNeveras = parseInt(this.valueNevera)
    var cantidadBolsas = parseInt(this.valueBolsa)
    let documentos = this.documentosSeleccionados
    let numeroDocumento = this.valueNumero

    if (this.documentosSeleccionados) {
      if (this.documentosSeleccionados.length > 0) {
        
        if (multiplesDocumentosOtros.length > 1) {
          multiplesDocumentosOtros.forEach(function (row) {
            this.documentosSeleccionados.push(row);
          })
        }else {
          if (multiplesDocumentosOtros[0].numero > 0) {
            this.documentosSeleccionados.push(multiplesDocumentosOtros[0]);
          }
        }

        this.observacionValidacion = this.valueObservacion !== undefined ? this.valueObservacion + " " : "";

        let obj = {
          observacion: this.observacionValidacion,
          detalle: this.documentosSeleccionados,
          selectSalida: this.selectSalida
        };
  
        await this.ejecutarServicioRegistroAprobacion(obj);
      }else {
        this.llenarObservacion(1);
        let obj = {
          observacion: this.observacionValidacion,
          estado: estado,
          detalle: multiplesDocumentosOtros,
          selectSalida: this.selectSalida
        }

        await this.ejecutarServicioRegistroAprobacion(obj);
      }
    }
  }

  async registrarAprobacionTabla(estado){
    let prefijo = await this.validarPrefijoEmpresasOtras()
    let obj = {}
    let totalCajas = 0
    let totalNeveras = 0
    let totalBolsas = 0
    let documentos = this.listaDocAdicionado
    let numeroDocumento = this.valueNumero

    if (documentos.length > 0) {
      this.observacionValidacion = this.valueCompletos.valueObservacion ? this.valueCompletos.valueObservacion + " " : "";

      documentos.forEach(data=>{
        var observacion = "";
        if (parseInt(data.cantidadCajas) > 0) {
            var s = parseInt(data.cantidadCajas) > 1 ? "S" : "";
            observacion = " | CAJA" + s + ": " + parseInt(data.cantidadCajas);
        }
        if (parseInt(data.cantidadNeveras) > 0) {
            var s = parseInt(data.cantidadNeveras) > 1 ? "S" : "";
            observacion += " | NEVERA" + s + ": " + parseInt(data.cantidadNeveras);
        }
        if (parseInt(data.cantidadBolsas) > 0) {
            var s = parseInt(data.cantidadBolsas) > 1 ? "S" : "";
            observacion += " | BOLSA" + s + ": " + parseInt(data.cantidadBolsas);
        }
        
        this.observacionValidacion += "(" + data.prefijo + "-" + data.numero + " " + observacion + ") ";
        
        totalCajas = totalCajas + data.cantidadCajas;
        totalNeveras = totalNeveras + data.cantidadNeveras;
        totalBolsas = totalBolsas + data.cantidadBolsas;
      });

      if (this.documentosSeleccionados) {
        if (this.documentosSeleccionados.documentos.length > 0) {
          this.documentosSeleccionados.documentos.forEach(function (row) {
            documentos.push(row);
          });
        }
      }

      let obj = {
        observacion: this.observacionValidacion,
        estado: estado,
        detalle: documentos,
        selectSalida: this.selectSalida
      };

      console.log("this.valueNumero --------------------------- ", );
      

      await this.ejecutarServicioRegistroAprobacion(obj);
      
    }
    
  }

  async verImagenes(){
    let response = await this.listarImagenes(this.platillaIdCreada)
    this.countImagenes = this.listaImagenes.length

    const dialogRef = this.dialog.open(galleryImageComponent,{
      data: response,
      disableClose: true,
    })

    dialogRef.afterClosed().subscribe(async result => {
      await this.listarImagenes(this.platillaIdCreada)
      this.countImagenes = this.listaImagenes.length
    })
  }

  obtenerExtension(nombreArchivo: string): string {
    const partes = nombreArchivo.split('.');
    return partes.length >  1 ? partes[partes.length -  1] : '';
  }
  
  seleccionMultiple(){
    const dialogRef = this.dialog.open(DepachoMultiple,{
      data: {documentosSeleccionados: this.documentosSeleccionados, validaGuardarODistribuir: this.validaGuardarODistribuir},
      width: '90vw',
      height: '60vw',
      maxWidth: '100vw',
      maxHeight: '70vh'
      // animation: { to: 'top' },
      // disableClose: true,
    })

    dialogRef.afterClosed().subscribe(async result => {
      
      if (result.multiplesDespachos) {
        result.multiplesDespachos.forEach(element => {
          element['cantidadCajas'] = element.cajas
          element['cantidadNeveras'] = element.nevera
          element['cantidadBolsas'] = element.bolsa
        });
        this.documentosSeleccionados = result.multiplesDespachos
        this.validaGuardarODistribuir = result.validaGuardarODistribuir
        this.valueObservacion = ''
        await this.llenarObservacion(0)
      }
      
    })
  }

  async llenarObservacion(estado){
    this.observacionValidacion = this.valueObservacion !== undefined ? this.valueObservacion + ' ' : ''
    let multiplesDocumentosOtros: any
    if (estado === 1) {
      // that.documentosSeleccionados = __multiplesDocumentosOtros(estado);
      multiplesDocumentosOtros = await this.__multiplesDocumentosOtros(estado)
    } else {
      if (this.documentosSeleccionados) {
        this.documentosSeleccionados = this.documentosSeleccionados;

      } else {
        return;
      }
    }

    var cantidadCajas = 0;
    var cantidadNeveras = 0;
    var cantidadBolsas = 0;

    this.documentosSeleccionados.forEach(row => {
      var observacion = "";

        if (parseInt(row.cantidadCajas) > 0) {
            cantidadCajas += row.cantidadCajas;
            var s = parseInt(row.cantidadCajas) > 1 ? "S" : "";
            observacion = " | CAJA" + s + ": " + row.cantidadCajas + " ";
        }
        if (parseInt(row.cantidadNeveras) > 0) {
            cantidadNeveras += row.cantidadNeveras;
            var s = parseInt(row.cantidadNeveras) > 1 ? "S" : "";
            observacion += " | NEVERA" + s + ": " + row.cantidadNeveras + " ";
        }
        if (parseInt(row.cantidadBolsas) > 0) {
            cantidadBolsas += row.cantidadBolsas;
            var s = parseInt(row.cantidadBolsas) > 1 ? "S" : "";
            observacion += " | BOLSA" + s + ": " + row.cantidadBolsas + " ";
        }
        if(!(this.observacionValidacion.includes(row.numero))){
            this.observacionValidacion += "(" + row.prefijo + "-" + row.numero + " " + observacion + ") "
        }
    })

    this.valueCaja = cantidadCajas
    this.valueNevera = cantidadNeveras
    this.valueBolsa = cantidadBolsas
    this.valueObservacion = this.observacionValidacion
  }
 

  //-----------------------------------Tabla-----------------------------------//

  subscribeOpenedMenu(){
    this.comunicacionesService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
      this.tabla.resizeTable(600);
    })
  }

  inicializarTabla2() {
    let width = 150;
    let columns:any = [
      {name: 'Prefijo', prop: 'prefijo', porcent: 2},
      {name: 'Nro Documento', prop: 'numero', porcent: 2},
      {name: 'Cajas', prop: 'cantidadCajas', porcent: 1},
      {name: 'Neveras', prop: 'cantidadNeveras', porcent: 1},
      {name: 'Bolsas', prop: 'cantidadBolsas', porcent: 1},
      {name: 'Temperatura', prop: 'temperatura_neveras', porcent: 1.5},
      {name: 'Opciones', porcent: 1},
    ];
    this.columnas2.cols = columns;
  }


  //---------------------------------Servicios---------------------------------//

  async ejecutarServicioRegistroAprobacion(obj){
    this.vdService.comunicacionesService.showLoader()
    let result = await this.vdService.post('registrarAprobacion', obj)
    this.vdService.comunicacionesService.hideLoader()
    if(this._snackBar.valError(result)) return []
    this._snackBar.open('Se guardo el despacho correctamente', 's')
    this.platillaIdCreada = result.payload.id_aprobacion_planillas

    let info = {
      prefijo: 0,
      numero: 0,
      fechaInicial: "",
      fechaFinal: "",
      page: 1,
      pageSize: 1,
      registroUnico: true,
      idPlantilla: this.platillaIdCreada
    }

    let resultado = await this.listarDespachosAprobados(info)
    console.log("listarDespachosAprobados ---------------- ", resultado);
    

    this.platillaIdCreada = resultado[0].id_aprobacion_planillas
    this.valuePrefijoM = resultado[0].prefijo
    this.valueNumero = resultado[0].numero
    this.valueCaja = resultado[0].cantidad_cajas
    this.valueNevera = resultado[0].cantidad_neveras
    this.valueBolsa = resultado[0].cantidad_bolsas
    this.valueObservacion = resultado[0].observacion

    console.log("this.valueNumero -------------------------- ", this.valueNumero, '\nthis.valuePrefijoM ------------------ ', this.valuePrefijoM);
    
    return
    // return this.listaEmpresas = result.payload
  }

  async listarEmpresas(terminoBusqueda){
    let result = await this.vdService.get('listarEmpresas', {empresaNombre: terminoBusqueda})
    if(this._snackBar.valError(result)) return []
    return this.listaEmpresas = result.payload
  }

  async consultarDocumentosUsuario(){
    let result = await this.vdService.get('consultarDocumentosUsuario', {tipoDocumento: 'E008'})
    if(this._snackBar.valError(result)) return []
      result.payload.forEach(element => {
      element.descripcion = element.prefijo+'-'+element.descripcion
    });
    this.listaDocumentos = result.payload
    return this.listaDocumentos
  }

  async validarExistenciaDocumentoAprobado(prefijo, numeroDocumentos){
    let obj = {
      prefijo: prefijo,
      numero: numeroDocumentos
    }
    let result  = await this.vdService.post('validarExistenciaDocumento', obj)
    if(this._snackBar.valError(result)) return []
    return result
  }

  convertirABase64_old(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  }

  convertirABase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result as string;
        
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
  
          // Configuración de compresión
          const MAX_WIDTH = 1200; // Tamaño máximo de ancho
          let width = img.width;
          let height = img.height;
  
          if (width > MAX_WIDTH) {
            height = (MAX_WIDTH / width) * height;
            width = MAX_WIDTH;
          }
  
          canvas.width = width;
          canvas.height = height;
          ctx.drawImage(img, 0, 0, width, height);
  
          // Aquí ocurre la magia: 0.7 es el 70% de calidad
          // Puedes usar 'image/jpeg' o 'image/webp' para mayor ahorro
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
          resolve(compressedBase64);
        };
      };
      
      reader.onerror = error => reject(error);
    });
  }
  
  async cargarArchivo(file: any){
    const formData = new FormData();
    formData.append('files', file);

    // this.platillaIdCreada = resultado[0].id_aprobacion_planillas
    // this.valuePrefijoM = resultado[0].prefijo
    // this.valueNumero = resultado[0].numero
    // this.valueCaja = resultado[0].cantidad_cajas
    // this.valueNevera = resultado[0].cantidad_neveras
    // this.valueBolsa = resultado[0].cantidad_bolsas
    // this.valueObservacion = resultado[0].observacion

    if (this.selectSalida) {
      if (this.listaDocAdicionado.length <= 0 && this.platillaIdCreada == undefined) {
        this._snackBar.open('Se debe adicionar el documento para poder cargar el archivo', 'w')
        return
      }else{
        for(let i = 0; i < file.length; i++) {
          // const name = this.valueNumero+'-'+file[i].name
          const extension = this.obtenerExtension(file[i].name);
          const name = this.valuePrefijoM+'-'+this.valueNumero+'-'+this.random.string(7)+'.'+extension
          const archivoBase64File = await this.convertirABase64(file[i]);
          formData.append('files', file[i], name);
          formData.append('nameFile', name)
          formData.append('numero', this.valueNumero)
          formData.append('prefijo', this.valuePrefijoM)
          formData.append('idPlantilla', this.platillaIdCreada)
          formData.append('archivoBase64File', archivoBase64File)
        }
        let reponse = await this.vdService.upload('uploadFile', formData)
        if(this._snackBar.valError(reponse)) return []
        this._snackBar.open('Se cargo la(s) imagen(es) correctamente', 's')
        this.countImagenes = reponse.payload.length
        return reponse
      }
    }else if(!this.selectSalida){
      if (this.valueDocumentos == undefined || this.valueDocumentos == '') {
        this._snackBar.open('Se debe seleccionar el prefijo para poder cargar las imagenes', 'w')
        return
      }else if(this.valueNumero == undefined || this.valueNumero == ''){
        this._snackBar.open('Se debe diligenciar el numero para poder cargar las imagenes', 'w')
        return
      }else{
        for(let i = 0; i < file.length; i++) {
          // const name = this.valueDocumentos.prefijo+'-'+this.valueNumero+'-'+file[i].name
          const extension = this.obtenerExtension(file[i].name);
          const name = this.valuePrefijoM+'-'+this.valueNumero+'-'+this.random.string(7)+'.'+extension
          const archivoBase64File = await this.convertirABase64(file[i]);
          formData.append('files', file[i], name);
          formData.append('nameFile', name)
          formData.append('numero', this.valueNumero)
          formData.append('prefijo', this.valuePrefijoM)
          formData.append('idPlantilla', this.platillaIdCreada)
          formData.append('archivoBase64File', archivoBase64File)
        }
        let reponse = await this.vdService.upload('uploadFile', formData)
        if(this._snackBar.valError(reponse)) return []
        this._snackBar.open('Se cargo la(s) imagen(es) correctamente', 's')
        this.countImagenes = reponse.payload.length
        return reponse
      }
    }
  }

  async listarImagenes(id){
    this.vdService.comunicacionesService.showLoader()
    let result = await this.vdService.get('listarImagenes', {id_aprobacion: id})
    this.vdService.comunicacionesService.hideLoader()
    if(this._snackBar.valError(result)) return []
    this.listaImagenes = result.payload
    return this.listaImagenes
  }

  async listarDespachosAprobados(obj){
    this.vdService.comunicacionesService.showLoader()
    let result = await this.vdService.post('listarDespachosAprobados', obj)
    this.vdService.comunicacionesService.hideLoader()
    if(this._snackBar.valError(result)) return []
    return result.payload    
  }
}


// Componente para visualizar las imagenes --------------------------------------
// ------------------------------------------------------------------------------

@Component({
  selector: 'app-galleryimage',
  templateUrl: './gallery-image.component.html',
  styleUrls: ['./validacion-egresos.component.scss']
})
export class galleryImageComponent implements OnInit {

  galleryOptions: NgxGalleryOptions[];
  galleryImages: any[];
  arrayImagenes: any = []
 
  constructor(public dialogRefG: MatDialogRef<galleryImageComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private vdService:validacionDespachosService,
    private _snackBar: SnackBarService,
    public dialog: MatDialog,
  ) {
    this.galleryOptions = [
      {
        width: '600px',
        height: '400px',
        thumbnailsColumns: 4,
        imageAnimation: NgxGalleryAnimation.Slide,
        imageActions: [
          {
            icon: 'fas fa-trash-alt',
            onClick: (event: Event, index: number) => this.deleteImage(index),
            titleText: 'delete'
          }
        ]
      }
    ];

  }
  
  ngOnInit(): void {

    const baseUrl = "../../../assets/documents_uploaded/"
  
    this.galleryImages = this.data.map(img => {
      return {
        small: img.img_base64,  // Puedes cambiar por diferentes URLs si es necesario
        medium: img.img_base64,
        big: img.img_base64,
        path: img.path,
        id: img.id,  // Convertir ID a string si es necesario
        id_aprobacion: img.id_aprobacion
      } as NgxGalleryImage;
    });
  }

  deleteImage(index: number): void {
    // Obtener ID de la imagen a eliminar
    const imageId = this.galleryImages[index].id;
    const image = this.galleryImages[index].path;

    // Llamar al servicio de eliminación aquí, pasando `imageId` como parámetro
    // TuServicioDeEliminación.eliminarImagen(imageId).subscribe(...);
    const dialogRef = this.dialog.open(DialogConfirmarComponent, {
      data: {title: 'Mensaje del Sistema', mensaje: 'Desea eliminar la imagen', _quitarBotones:false},
    });

    dialogRef.afterClosed().subscribe(async result => {
      if (result) {
        this.eliminarImagen(imageId, image)
        // Eliminar la imagen del array de imágenes
        this.galleryImages.splice(index, 1);
      }
    })
  }

  async eliminarImagen(id, imagen){
    this.vdService.comunicacionesService.showLoader()
    let result = await this.vdService.post('eliminarImagen', {id: id, imagen: imagen})
    this.vdService.comunicacionesService.hideLoader()
    if(this._snackBar.valError(result)) return []
    this._snackBar.open('Se elimino la imagen correctamente', 's')
    return result
  }

}