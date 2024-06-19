import { Component, Inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { validacionDespachosService } from 'src/app/services/validacionDespachos/validacionDespachos.service'
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service'
import Form from '../../../helpers_g/form';
import Tabla from '../../../helpers_g/tabla';
import Ramdom from '../../../helpers_g/random';
import Texto from '../../../helpers_g/texto';
import  ComunicacionesService  from '../../../services/comunicaciones.service';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import  { NgDialogAnimationService }  from '../../../services/dialog.service';
import { DialogFileUploadComponent } from 'src/app/component_utilities/dialog-file-upload/dialog-file-upload.component';
import { NgxGalleryOptions, NgxGalleryImage, NgxGalleryAnimation } from '@kolkov/ngx-gallery';
import { DepachoMultiple } from './multiple-despacho/multiple-despacho.component';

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
    console.log("visualizar ---------------------------- ", row); 
    const dialogRef = this.dialog.open(AprobacionDespachoComponent,{
      data: {fechaInicial: this.fechaInicial, fechaFinal: this.fechaFinal, row: row},
      maxWidth: '95vw',
      width: '100%',
      animation: { to: 'top' },
      disableClose: true,
    })

    dialogRef.afterClosed().subscribe(async result => {
        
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
  listaDocAdicionado: Array<any> = []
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


  //---------------------------------Funciones---------------------------------//

  async ngOnInit(): Promise<void> {
    console.log("AprobacionDespachoComponent --------------------- ", this.data);
    
    
    if (this.data?.row != undefined) {
      console.log("Entra if ---------------------- ");
      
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
      console.log("this.valueDocumentos ---------------- ", this.listaDocumentos);
      this.subscribeOpenedMenu()
      // this.inicializarTabla2()
      // this.tabla.resizeTable(600)
    }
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

  validaCampos():boolean{



    return
  }

  trackByFn(index, item) {
    console.log("item ------------------- ", item);
    console.log("index ------------------- ", index);
    
    return item.prefijo; // Asegúrate de que cada item tenga una propiedad única, como id
  }

  async agregarDocumento(){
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
          prefijo: this.valuePrefijoM.toUpperCase(),
          seleccionado: true,
          temperatura_neveras: this.valueNevera > 0? '3,2' : '',
          observacion: this.valueObservacion
        }
        // this.listaDocAdicionado.push(obj)
        this.listaDocAdicionado = [...this.listaDocAdicionado, obj];
      });
      console.log('que hay aqui  --------------------- ',this.listaDocAdicionado);
      this.limpiarVariables()
      this.cdr.detectChanges();
      this.inicializarTabla2()
      this.tabla.resizeTable(600)
      // this.listaDocAdicionado
    // }
    // else{
    //   this._snackBar.open('Debe diligenciar los campos del formulario', 'e')
    // }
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
    // multiplesDocumentosOtros = await this.__multiplesDocumentosOtros(estado)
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
          estado: estado,
          detalle: this.documentosSeleccionados
        };
  
        // obj = {
        //     session: $scope.session,
        //     data: {
        //         validacionDespachos: {
        //             empresaId: $scope.datos_view.empresaSeleccionada.codigo,
        //             observacion: that.observacionValidacion, //+ " - No Cajas: "+ that.documentosSeleccionados.totalCajas
        //             detalle: that.documentosSeleccionados.documentos
        //         }
        //     }
        // };
        await this.ejecutarServicioRegistroAprobacion(obj);
      }else {
        this.llenarObservacion(1);
        // obj = {
        //     session: $scope.session,
        //     data: {
        //         validacionDespachos: {
        //             empresaId: $scope.datos_view.empresaSeleccionada.codigo,
        //             observacion: that.observacionValidacion,
        //             estado: estado,
        //             detalle: multiplesDocumentosOtros
        //         }
        //     }
        // };
        let obj = {
          observacion: this.observacionValidacion,
          estado: estado,
          detalle: multiplesDocumentosOtros,
        }

        await this.ejecutarServicioRegistroAprobacion(obj);
      }
    }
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
      this.observacionValidacion = this.valueCompletos.valueObservacion !== '' ? this.valueCompletos.valueObservacion + " " : "";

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

      await this.ejecutarServicioRegistroAprobacion(obj);
      
    }
    
  }

  async verImagenes(){

    let response = await this.listarImagenes(this.platillaIdCreada)

    // const dialogRef = this.dialog.open(DialogGalleryComponent,{
    const dialogRef = this.dialog.open(galleryImageComponent,{
      data: response,
      // maxWidth: '50vw',
      // width: '100%',
      // animation: { to: 'top' },
      disableClose: true,
    })

    dialogRef.afterClosed().subscribe(async result => {
      
    })
  }

  obtenerExtension(nombreArchivo: string): string {
    const partes = nombreArchivo.split('.');
    return partes.length >  1 ? partes[partes.length -  1] : '';
  }
  
  seleccionMultiple(){
    const dialogRef = this.dialog.open(DepachoMultiple,{
      data: {},
      maxWidth: '35vw',
      width: '100%',
      // animation: { to: 'top' },
      // disableClose: true,
    })

    dialogRef.afterClosed().subscribe(async result => {
      if (result) {
        console.log("IF DepachoMultiple al salir multipleDoc --------------------- ", result);
        this.documentosSeleccionados = result
        await this.llenarObservacion(0)
      }else{
        console.log("ELSE DepachoMultiple al salir multipleDoc --------------------- ", result);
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
      {name: 'Prefijo', prop: 'prefijo', width: 2},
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
    this._snackBar.open('Se guardo el despacho correctamente', 's')
    this.platillaIdCreada = result.payload.id_aprobacion_planillas
    console.log("ejecutarServicioRegistroAprobacion --------------------- ", result);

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

    this.platillaIdCreada = resultado[0].id_aprobacion_planillas
    this.valuePrefijoM = resultado[0].prefijo
    this.valueNumero = resultado[0].numero
    this.valueCaja = resultado[0].cantidad_cajas
    this.valueNevera = resultado[0].cantidad_neveras
    this.valueBolsa = resultado[0].cantidad_bolsas
    this.valueObservacion = resultado[0].observacion

    console.log("result listarDespachosAprobados --------------------- ", result);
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
      if (this.listaDocAdicionado.length <= 0 && this.platillaIdCreada == undefined) {
        this._snackBar.open('Se debe adicionar el documento para poder cargar el archivo', 'w')
        return
      }else{
        for(let i = 0; i < file.length; i++) {
          // const name = this.valueNumero+'-'+file[i].name
          const extension = this.obtenerExtension(file[i].name);
          const name = this.valueCompletos.valuePrefijoM+'-'+this.valueCompletos.valueNumero+'-'+this.random.string(7)+'.'+extension
          formData.append('files', file[i], name);
          formData.append('nameFile', name)
          formData.append('numero', this.valueCompletos.valueNumero)
          formData.append('prefijo', this.valueCompletos.valuePrefijoM)
          formData.append('idPlantilla', this.platillaIdCreada)          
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
        console.log("todo correcto false ---------------- ", this.valueDocumentos);
        for(let i = 0; i < file.length; i++) {
          // const name = this.valueDocumentos.prefijo+'-'+this.valueNumero+'-'+file[i].name
          const extension = this.obtenerExtension(file[i].name);
          const name = this.valueCompletos.valuePrefijoM+'-'+this.valueCompletos.valueNumero+'-'+this.random.string(7)+'.'+extension
          formData.append('files', file[i], name);
          formData.append('nameFile', name)
          formData.append('numero', this.valueCompletos.valueNumero)
          formData.append('prefijo', this.valueCompletos.valuePrefijoM)
          formData.append('idPlantilla', this.platillaIdCreada)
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
    let result = await this.vdService.get('listarImagenes', {id_aprobacion: id})
    if(this._snackBar.valError(result)) return []
    this.listaImagenes = result.payload
    return this.listaImagenes
  }

  async listarDespachosAprobados(obj){
    let result = await this.vdService.post('listarDespachosAprobados', obj)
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
  galleryImages: NgxGalleryImage[];
  arrayImagenes: any = []
 
  constructor(public dialogRefG: MatDialogRef<galleryImageComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) {}

  ngOnInit(): void {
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

    this.data.forEach(item => {
      this.arrayImagenes.push({
        small: '../../../assets/documents_uploaded/'+item.path,
        medium: '../../../assets/documents_uploaded/'+item.path,
        big: '../../../assets/documents_uploaded/'+item.path,
        id: item
      })
    })

    this.galleryImages = this.arrayImagenes

    console.log("this.galleryImages -------------------------- ", this.galleryImages);
  }

  onImageClick(event: any) {
    // event.index te dará el índice de la imagen clicada
    const clickedImage = this.galleryImages[event.index];
    console.log(clickedImage); // Aquí puedes manejar la información de la imagen clicada
  }

}