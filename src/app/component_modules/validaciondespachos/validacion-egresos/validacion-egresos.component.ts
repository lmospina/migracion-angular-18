import { Component, Inject, OnInit } from '@angular/core';
import { validacionDespachosService } from 'src/app/services/validacionDespachos/validacionDespachos.service'
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service'
import Form from '../../../helpers_g/form';
import Tabla from '../../../helpers_g/tabla';
import  ComunicacionesService  from '../../../services/comunicaciones.service';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import  { NgDialogAnimationService }  from '../../../services/dialog.service';
import { DialogFileUploadComponent } from 'src/app/component_utilities/dialog-file-upload/dialog-file-upload.component';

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
    console.log("visualizar ---------------------------- ", row);    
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
        
    })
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
        {name: 'Observacion', prop: 'observacion', width: 500},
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

import { NgxGalleryOptions, NgxGalleryImage, NgxGalleryAnimation } from '@kolkov/ngx-gallery';


@Component({
  selector: 'app-aprobacion-despacho',
  templateUrl: './aprobacion-despacho.component.html',
  styleUrls: ['./validacion-egresos.component.scss']
})
export class AprobacionDespachoComponent implements OnInit {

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


  constructor(public dialogRef: MatDialogRef<ValidacionEgresosComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private comunicacionesService:ComunicacionesService,
    private vdService:validacionDespachosService,
    private _snackBar: SnackBarService,
    public form: Form,
    public tabla: Tabla,
    public dialog: MatDialog,
    public _dialog: NgDialogAnimationService,
    
  ) {}  




  //---------------------------------Funciones---------------------------------//

  async ngOnInit(): Promise<void> {
    this.totalCajas = 0
    this.totalNeveras = 0
    this.totalBolsas = 0
    await this.consultarDocumentosUsuario()
    this.subscribeOpenedMenu()
    this.inicializarTabla2()
    this.tabla.resizeTable(600)

  }

  async asignar(campo:string, $event){    
    this[campo] = $event
    if (campo == 'selectSalida') {
      if ($event.checked) {
        this[campo] = $event.checked
        await this.listarEmpresas(this.nombreEmpresa)
        this.valueEmpresas = this.listaEmpresas[0]
      }else{
        this[campo] = $event.checked
        this.valueEmpresas = undefined
        this.valueDocumentos = undefined
      }      
    }else if(campo == 'valuePrefijoM'){
      this[campo] = $event.toUpperCase();
    }
  }

  onKeyPressAll(event: KeyboardEvent) {
    const inputChar = String.fromCharCode(event.keyCode)
    const pattern = /^[0-9]*$/
    if (!pattern.test(inputChar)) {
      event.preventDefault()
    }
  }

  async prb(){
    this.inicializarTabla2()
    this.tabla.resizeTable(600)
  }

  async agregarDocumento(){
    await this.validarExistenciaDocumento()
    // let prefijo = await this.validarPrefijoEmpresasOtras()
    let multiplesDocumentosOtros = await this.__multiplesDocumentosOtros(1)
    

    if (multiplesDocumentosOtros[0].prefijo?.length > 0 && multiplesDocumentosOtros[0].numero > 0) {
      multiplesDocumentosOtros.forEach(element => {
        let obj = {
          bodegas_doc_id: 0,
          cantidadBolsas: this.valueBolsa,
          cantidadCajas: this.valueCaja,
          cantidadNeveras: this.valueNevera,
          empresaId: this.valueEmpresas.empresa_id,
          estado: 1,
          numero: this.valueNumero,
          prefijo: this.valuePrefijoM.toUpperCase(),
          seleccionado: true,
          temperatura_neveras: this.valueNevera > 0? '3,2' : ''
        }
        this.listaDocAdicionado.push(obj)
      });
      // let cantidadCajas = (parseInt(this.totalCajas) + parseInt(this.listaDocAdicionado[0].cantidadCajas))
      // let cantidadNeveras = (parseInt(this.totalNeveras) + parseInt(this.listaDocAdicionado[0].cantidadNeveras))
      // let cantidadBolsas = (parseInt(this.totalBolsas) + parseInt(this.listaDocAdicionado[0].cantidadNeveras))
      // $scope.datos_view.documentosMedipol[0].setCantidadCajas(cantidadCajas);
      // $scope.datos_view.documentosMedipol[0].setCantidadNeveras(cantidadNeveras);
      // $scope.datos_view.documentosMedipol[0].setCantidadBolsas(cantidadBolsas);
      // this.listaDocAdicionado[0]
      // this.listaDocAdicionado[0].temperatura_neveras = this.valueNevera > 0 ? '3,2' : ''
      console.log('que hay aqui  --------------------- ',this.listaDocAdicionado);
      this.limpiarVariables()
      return this.listaDocAdicionado
    }else{
      this._snackBar.open('Debe diligenciar los campos del formulario', 'e')
    }
  }

  async eliminar(row){
    console.log("eliminar --------------------- ", row);    
  }

  atras(){
    this.dialogRef.close()
  }

  async validarExistenciaDocumento(){
    this.PrefijoM = this.valuePrefijoM
    let prefijo = await this.validarPrefijoEmpresasOtras()

    if (this.selectSalida) {
      let multiplesDocumentosOtros = await this.__multiplesDocumentosOtros(1)
      let result = await this.validarExistenciaDocumentoAprobado(prefijo, multiplesDocumentosOtros)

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
    if (this.valueDocumentos != undefined) {
      prefijo = this.valueDocumentos.prefijo  
    }else if(this.PrefijoM != undefined){
      prefijo = this.PrefijoM
    }
    return prefijo
  }

  async limpiarVariables(){
    this.PrefijoM = this.valuePrefijoM
    this.valuePrefijoM = undefined
    this.valueNumero = undefined
    this.valueCaja = 0
    this.valueNevera = 0
    this.valueBolsa = 0
    this.valueObservacion = ''
    // this.inicializarTabla()
    // this.tabla.resizeTable(600)
  }

  async uploadImagen(){
    const dialogRef = this.dialog.open(DialogFileUploadComponent, {
        data: {ctrl: this, metodo: this.cargarArchivo, title: 'Cargar archivo'},
        disableClose: true
    });

    dialogRef.afterClosed().subscribe(async result => {
      dialogRef.close()
    });
  }

  async aprobarDespacho(){

    if (this.selectSalida === true) {
      if (this.listaDocAdicionado.length > 0) {
        console.log("entra aqui -------------------- if   ");
        this.registrarAprobacionTabla(1);
      } else {
          // this.registrarAprobacion(1);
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

  }
  
  async registrarAprobacionTabla(estado){
    // await this.validarExistenciaDocumento()
    let prefijo = await this.validarPrefijoEmpresasOtras()
    let obj = {}
    let totalCajas = 0
    let totalNeveras = 0
    let totalBolsas = 0
    let documentos = this.listaDocAdicionado
    let numeroDocumento = this.valueNumero

    if (documentos.length > 0) {
      this.observacionValidacion = this.valueObservacion !== undefined ? this.valueObservacion + " " : "";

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
        detalle: documentos
      };

      // if (numeroDocumento === 0 || numeroDocumento === undefined || numeroDocumento === '') {
      //   $scope.documentoDespachoAprobado.numero = $scope.datos_view.documentosMedipol[0].numero;
      //   $scope.documentoDespachoAprobado.prefijo = $scope.datos_view.documentosMedipol[0].prefijo;
      //   numeroDocumento = $scope.datos_view.documentosMedipol[0].numero;
      //   $scope.documentoDespachoAprobado.cantidadCajas = totalCajas;
      //   $scope.documentoDespachoAprobado.cantidadNeveras = totalNeveras;
      //   $scope.documentoDespachoAprobado.cantidadBolsas = totalBolsas;
      //   $scope.documentoDespachoAprobado.observacion = that.observacionValidacion;
      // }

      await this.ejecutarServicioRegistroAprobacion(obj);
      
    }
    
  }



  async verImagenes(){

    // const dialogRef = this.dialog.open(DialogGalleryComponent,{
    const dialogRef = this.dialog.open(galleryImageComponent,{
      data: {},
      // maxWidth: '50vw',
      // width: '100%',
      // animation: { to: 'top' },
      disableClose: true,
    })

    dialogRef.afterClosed().subscribe(async result => {
      dialogRef.close()
    })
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
      {name: 'Prefijo', prop: 'descripcion', width: 2},
      {name: 'Nro Documento', prop: 'numero', width: 2},
      {name: 'Cajas', prop: 'cantidadCajas', width: 2},
      {name: 'Neveras', prop: 'cantidadNeveras', width: 2},
      {name: 'Bolsas', prop: 'cantidadBolsas', width: 2},
      {name: 'Temperatura', prop: 'temperatura_neveras', width: 2},
      {name: 'Opciones', width: 1},
    ];
    this.columnas2.cols = columns;
  }

  //---------------------------------Servicios---------------------------------//

  async ejecutarServicioRegistroAprobacion(obj){
    let result = await this.vdService.post('registrarAprobacion', obj)
    if(this._snackBar.valError(result)) return []
    console.log("ejecutarServicioRegistroAprobacion --------------------- ", result);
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
      result.payload.rows.forEach(element => {
      element.descripcion = element.prefijo+'-'+element.descripcion
    });
    this.listaDocumentos = result.payload.rows
    console.log("que hay aquiiii .----------------- ", this.listaDocumentos);    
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
  
  async cargarArchivo(file: any){
    const formData = new FormData();
    formData.append('files', file);
    if (this.selectSalida) {
      if (this.valuePrefijoM == undefined || this.valuePrefijoM == '') {
        this._snackBar.open('Se debe diligenciar el prefijo para poder cargar las imagenes', 'w')
        return
      }else if(this.valueNumero == undefined || this.valueNumero == ''){
        this._snackBar.open('Se debe diligenciar el numero para poder cargar las imagenes', 'w')
        return
      }else{
        for(let i = 0; i < file.length; i++) {
          const name = this.valuePrefijoM.toUpperCase()+'-'+this.valueNumero+'-'+file[i].name
          formData.append('files', file[i], name);
          formData.append('nameFile', name)
        }
        let reponse = await this.vdService.upload('uploadFile', formData)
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
        console.log("todo correcto false ---------------- ", this.valueDocumentos);
        for(let i = 0; i < file.length; i++) {
          const name = this.valueDocumentos.prefijo+'-'+this.valueNumero+'-'+file[i].name
          formData.append('files', file[i], name);
          formData.append('nameFile', name)
        }
        let reponse = await this.vdService.upload('uploadFile', formData)
        return reponse
      }
    }
  }


}


@Component({
  selector: 'app-galleryimage',
  templateUrl: './gallery-image.component.html',
  styleUrls: ['./validacion-egresos.component.scss']
})
export class galleryImageComponent implements OnInit {

  galleryOptions: NgxGalleryOptions[];
  galleryImages: NgxGalleryImage[];
 
  constructor(public dialogRefG: MatDialogRef<galleryImageComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) {}

  ngOnInit(): void {
    console.log("galleryImageComponent ----------------------- ", this.data);    

    this.galleryOptions = [
      {
        width: '600px',
        height: '400px',
        // thumbnailsColumns: 4,
        arrowPrevIcon: 'fa fa-chevron-left',
        arrowNextIcon: 'fa fa-chevron-right',
        imageAnimation: NgxGalleryAnimation.Slide
      },{
        breakpoint: 800,
        width: '100%',
        height: '600px',
        imagePercent: 80,
        thumbnailsPercent: 20,
        thumbnailsMargin: 20,
        // thumbnailMargin: 20
      },{
        breakpoint: 400,
        preview: false
      },{ 
        previewZoom: true, 
        previewRotate: true 
      },{ 
        breakpoint: 500, 
        width: "300px", 
        height: "300px", 
        thumbnailsColumns: 3 
      },{ 
        breakpoint: 300, 
        width: "100%", 
        height: "200px", 
        thumbnailsColumns: 2 
      }
    ]

    this.galleryImages = [
      {
        small: '../../../assets/documents_uploaded/archivos/PRB-12345-17065640220131458655784.jpg',
        medium: '../../../assets/documents_uploaded/archivos/PRB-12345-17065640220131458655784.jpg',
        big: '../../../assets/documents_uploaded/archivos/PRB-12345-17065640220131458655784.jpg'
      },{
        small: 'https://preview.ibb.co/kPE1D6/clouds.jpg',
        medium: 'https://preview.ibb.co/kPE1D6/clouds.jpg',
        big: 'https://preview.ibb.co/kPE1D6/clouds.jpg'
      },{
        small: 'https://preview.ibb.co/mwsA6R/img7.jpg',
        medium: 'https://preview.ibb.co/mwsA6R/img7.jpg',
        big: 'https://preview.ibb.co/mwsA6R/img7.jpg'
      },{
        small: 'https://preview.ibb.co/kZGsLm/img8.jpg',
        medium: 'https://preview.ibb.co/kZGsLm/img8.jpg',
        big: 'https://preview.ibb.co/kZGsLm/img8.jpg'
      },
      // ,{
      //   small: '../../../documents_uploaded/archivos/DC-233-angular-copy.jpg',
      //   medium: '../../../documents_uploaded/archivos/DC-233-angular-copy.jpg',
      //   big: '../../../documents_uploaded/archivos/DC-233-angular-copy.jpg'
      // },
      // ,{
      //   small: '../../../../documents_uploaded/archivos/DC-233-angular-copy.jpg',
      //   medium: '../../../../documents_uploaded/archivos/DC-233-angular-copy.jpg',
      //   big: '../../../../documents_uploaded/archivos/DC-233-angular-copy.jpg'
      // }
      // assets\documents_uploaded\archivos\
    ]

    console.log("prueba de si entra aqui  --------------------------------- ", this.galleryImages, '\nopciones ------------------- ',this.galleryOptions);    
  }

}