import { Component, OnInit, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { FormulacionExternaService } from 'src/app/services/formulacionExterna/formulacion-externa.service';
import { FirmaPacienteService } from 'src/app/services/firmaPaciente/firma-paciente.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { subDays, format } from 'date-fns';
import Tabla from '../../../helpers_g/tabla';
import SignaturePad from 'signature_pad';
import { NgDialogAnimationService } from 'src/app/services/dialog.service';
import { NovedadesComponent } from '../novedades/novedades.component';
import { AttachSession } from 'protractor/built/driverProviders';
import { FormControl, FormGroup } from '@angular/forms';
import { formatDate } from '@angular/common';

@Component({
  selector: 'app-firma-paciente',
  templateUrl: './firma-paciente.component.html',
  styleUrls: ['./firma-paciente.component.scss']
})
export class FirmaPacienteComponent implements  OnInit, AfterViewInit {

  @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;
  opened_: any;
  @ViewChild('signaturePad', { static: true }) signaturePadElement: ElementRef;
  private signaturePad: any;

  listaTipoDocumento = [];

  filtrosEmpresas = [
    { tipo: 'COS', descripcion: "Cosmitet" },
    { tipo: 'SAS', descripcion: "Santa Sofia" },
  ];

  tiposBusqueda = [
    { id: 'FE', descripcion: "F. Externa" },
    { id: 'EV', descripcion: 'Evolucion' },
    { id: '0', descripcion: 'Formulacion' },
    { id: '1', descripcion: 'Transcripcion' },
    { id: '2', descripcion: 'Form. Insumo' },
    { id: '3', descripcion: 'Trans. Insumo' },
  ];

  mostrarFormulario:Boolean = false
  firstFormGroup = null;
  isLinear = false;
  checkAutorizacion = false;

  
  filtroBusqueda: string = '';
  filtroEmpresa: any = this.filtrosEmpresas[0];
  tipoBusqueda: any = this.tiposBusqueda[0];
  documento_paciente: string = "";
  tipoDocumento: string = "";
  entrega: any = [];
  lista_entrega: any = [];

  formula: any = [];
  Documento: any = '';
  paciente: any = '';
  fecha_registro: any = '';
  fecha_formula: any = '';
  evolucion: any = '';
  formula_papel: any = '';
  existe_firma: any = '';
  ciudad: any = '';
  nombre_farmacia: any = '';
  necesita_autorizacion: boolean = false;

  detalle = [];
  novedades = [];
  colums: any = { ...this.tabla.columnas };

  constructor(
    private service: FirmaPacienteService,
    private _snackBar: SnackBarService,
    public tabla: Tabla,
    public _dialog: NgDialogAnimationService,
  ) { }lista_TipoDocumento

  /**
   * asigna valor a las valirables
   * @param model nombre de la variable
   * @param event valor que se quiere asignar
   */
   asignar(model: string, event: any) {
    console.log(`asignar: \n model: ${model} \n event: ${event} `);
    this[model] = event;
  }


  /**
   * 
   */

   chance_checkAutorizacion ()
   {
     this.checkAutorizacion = !this.checkAutorizacion
   }

  async obtenerTipoIdentificacion ()
  {
    let lista_TipoDocumento = await this.service.get('listarTipoDocumento', {}, 'dispensacionHc' );
    console.log( "lista_TipoDocumento >>>> ", lista_TipoDocumento);
    this.listaTipoDocumento = lista_TipoDocumento.payload;
    this.tipoDocumento=this.listaTipoDocumento[0]
    
  }
  async busquedaOnclick(BuscarEntrega) {



    this.service.comunicacionesService.showLoader();
    this.existe_firma = false;
    this.limipiarFirma();
    this.entrega = (BuscarEntrega)?this.entrega:[]
    
    var obj = {
      tipoBusqueda: this.tipoBusqueda.id,
      filtroBusqueda: this.filtroBusqueda,
      prefijo_empresa: this.filtroEmpresa.tipo,
      tipo_id_paciente: this.tipoDocumento['id'],
      paciente_id: this.documento_paciente,
      // domicilio: false,
      // citas: false
      entrega:JSON.stringify(this.entrega)
    }


    let formula__ = await this.service.get('buscarFormula', obj);
    console.log("formula >>>>>>>>>>>>>> ", formula__);
    this.service.comunicacionesService.hideLoader();
    if (this._snackBar.valError(formula__)) return;

    this.formula = formula__.payload;
    this.detalle = this.formula.detalle;
    this.Documento = this.formula.cabecera['paciente_id'];
    this.paciente =  this.formula.cabecera.nombres+ " "+this.formula.cabecera.apellidos;
    this.evolucion = this.formula.cabecera['evolucion_id'];
    this.formula_papel = this.formula.cabecera['formula_papel'];
    this.necesita_autorizacion = this.formula.mostrarFormAutorizacion;
    console.log("necesita_autorizacion >>>>>>>>>>>>>>>>> ", this.necesita_autorizacion);
    

    var date_fecha_registro = new Date(this.formula.cabecera.fecha_registro);
    this.fecha_registro = format(date_fecha_registro, 'yyyy-MM-dd');

    var date_fecha_formulacion = new Date(this.formula.cabecera.fecha_formulacion);
    this.fecha_formula = format(date_fecha_formulacion, 'yyyy-MM-dd');

    
    this.existe_firma = (this.formula.cabecera.dataurl !== null)? true: false;
    if (this.existe_firma) {
      this.signaturePad.fromDataURL(this.formula.cabecera.dataurl);
    }

    if (this.entrega.length === 0) {
      this.lista_entrega = this.formula.lista_entregas;
      this.entrega = this.lista_entrega[0];
    }

    await this.inicializarTabla();
    await this.verNovedadesEntrega();
    await this.traerMunicipioFarmacia();
    console.log( "this.nombre_farmacia 1 >>>>>>>>>>>>>>>> ", this.nombre_farmacia);

    if (this.necesita_autorizacion) 
        await this.crearFormularioAutorizacion();
    

  }


  async verNovedadesEntrega ()
  {
    this.service.comunicacionesService.showLoader();
    var obj = {
      // formula_id: this.formula.cabecera['numero_formula'],
      formula_id: this.entrega.formula_id || this.formula.cabecera['numero_formula'],
      productos: this.formula.detalle
    }

    let novedadesEntrega = await this.service.post('verNovedadesEntrega', obj);
    this.service.comunicacionesService.hideLoader();
    if (this._snackBar.valError(novedadesEntrega)) return;
    this.novedades = novedadesEntrega.payload
    return;
  }
  
  async traerMunicipioFarmacia ()
  {
    this.service.comunicacionesService.showLoader();
    let municipioFarmacia = await this.service.get('traerMunicipioFarmacia', {});
    this.service.comunicacionesService.hideLoader();
    console.log("municipioFarmacia >>>>> ", municipioFarmacia);
    console.log("municipioFarmacia.payload[0].bodega_descripcion; >>>>> ", municipioFarmacia.payload[0].bodega_descripcion);
    
    if (this._snackBar.valError(municipioFarmacia)) return;
    if (municipioFarmacia.payload.length > 0) {

      console.log("XXXXXXXX  >>>>> ", formatDate(new Date(), 'dd/MM/yyyy', 'en'));
      this.nombre_farmacia = municipioFarmacia.payload[0].bodega_descripcion;
      this.ciudad = municipioFarmacia.payload[0].municipio_descripcion;
    }
    return;
  }

  limipiarFirma() {

    if (this.existe_firma) {
      this._snackBar.open("No se puede eliminar o actualizar la firma", "e"); 
      return
    }
    this.signaturePad.clear();
  }

  async guardarFirma() {

    // console.log("firstFormGroup >>> ", this.firstFormGroup);

    // console.log("id_representante ==> ", this.firstFormGroup.value['id_representante']);
    // console.log("nombre_representante ==> ", this.firstFormGroup.value['nombre_representante']);
    // console.log("parentesco ==> ", this.firstFormGroup.value['parentesco']);
    // console.log("telefono ==> ", this.firstFormGroup.value['telefono']);

    if (this.existe_firma) {
      this._snackBar.open("No se puede eliminar o actualizar la firma", "e"); 
      return;
    }

    // console.log("this.signaturePad >>>>>>>>>>>", this.signaturePad.toDataURL());
    
    var objetoBase = {
      nombre_paciente: this.paciente,
      tipo_formula_hc: this.formula.cabecera.tipo_formula_hc,
      evolucion_id: this.evolucion,
      // numero_formula: this.formula.cabecera.numero_formula,
      numero_formula: this.entrega.formula_id || this.entrega.evolucion_id,
      numero_telefono: this.formula.cabecera['celular_telefono'],
      tipo_id_paciente: this.formula.cabecera.tipo_id_paciente,
      paciente_id: this.Documento,
      firma: this.signaturePad.toDataURL(),
      necesita_autorizacion: this.necesita_autorizacion,

      sede: null,
      ciudad: null,
      correo_electronico: null,
      nombre_representante: null,
      parentesco_representante: null,
      identificacion_representante: null,

      entrega: this.entrega
    };

    if (this.necesita_autorizacion == true){
      objetoBase = {
        ...objetoBase,
          sede: this.nombre_farmacia,
          ciudad: this.ciudad,
          correo_electronico: this.formula.cabecera.email,
          nombre_representante: this.firstFormGroup.value['nombre_representante'],
          parentesco_representante: this.firstFormGroup.value['parentesco'],
          identificacion_representante: this.firstFormGroup.value['id_representante'],
        }
      }
    
    // const objetoAutorizacion = this.necesita_autorizacion 
    //   ? {
    //     sede: this.nombre_farmacia,
    //     ciudad: this.ciudad,
    //     correo_electronico: this.formula.cabecera.email,
    //     nombre_representante: this.firstFormGroup.value['nombre_representante'],
    //     parentesco_representante: this.firstFormGroup.value['parentesco'],
    //     identificacion_representante: this.firstFormGroup.value['id_representante'],
    //     numero_telefono: this.firstFormGroup.value['telefono'],
    //     }
    //   : {};
    
    // const obj = {
    //   ...objetoBase,
    //   ...objetoAutorizacion
    // };

    console.log("obj >>>>>>>>>>>>> ", objetoBase);
    this.service.comunicacionesService.showLoader();
    let guardarFirma = await this.service.post('guardarFirma', objetoBase);
    this.service.comunicacionesService.hideLoader();
    console.log("guardarFirma >>>>>>>>>>>>>>>> ", guardarFirma);
    
    if (this._snackBar.valError(guardarFirma)) return;

    console.log('guardarFirma >>> ', guardarFirma);
    
    if ('pdf_autorizacion' in guardarFirma.payload) {
      
      // var response_html = pendietes_hc_PDF.payload.namePdf.replace('.pdf', '.html')
      let namePdf = '../../../assets/documents_generated/generals/' + guardarFirma.payload.pdf_autorizacion.namePdf;
      console.log("namePdf>>>>>>>>> ", namePdf);
      window.open(namePdf, '_blank')
    }

    this._snackBar.open('Se guardo la firma correctamente.', 's')



    
  }

  async modalAgregarNovedad ()
  {
    /**
     * si agregarNovedad es true abre la vista de agregar novedad
     * en caso contrario abre la vista de ver novedad
     */
    const dialogRef = this._dialog.open(NovedadesComponent, {
      data: {formula :this.formula, agregarNovedad: true, tipo_formula_hc: this.formula.cabecera.tipo_formula_hc,
      },
      maxWidth: 'none !important',
      // maxHeight: '70vh',
      width: '30%',
      disableClose: true,
      animation: { to: 'left' }
    });

    this.busquedaOnclick('');
  }

  async abrirModalVerNovedad ()
  {
    /**
     * si agregarNovedad es true abre la vista de agregar novedad
     * en caso contrario abre la vista de ver novedad
     */
     const dialogRef = this._dialog.open(NovedadesComponent, {
      data: {formula :this.formula, agregarNovedad: false, novedades: this.novedades},
      maxWidth: 'none !important',
      // maxHeight: '70vh',
      width: '30%',
      // disableClose: true,
      animation: { to: 'left' }
    });
    
  }

  disableBotonGuardar ()
  {
    if (this.formula.length==0) return true;
    if (this.signaturePad.isEmpty()) return true;
    if (this.necesita_autorizacion == true){
      if (
      // this.firstFormGroup.value['id_representante'] == '' ||
      // this.firstFormGroup.value['nombre_representante'] == '' ||
      // this.firstFormGroup.value['parentesco'] == '' ||
      this.firstFormGroup.value['telefono'] == ''  ||
      this.checkAutorizacion == false) {
         return true;
      }
    }
    return false;
  } 

  inicializarTabla () {
    let columns: any = [
      { name: 'Medicamentos', prop: 'descripcion_prod', porcent: 75 },
      { name: '# Unidades', prop: 'numero_unidades', porcent: 25 },
    ];

    this.colums.cols = columns;
    return;
  }

  ngAfterViewInit(): void {
    const item = this.my_table_.nativeElement;
    new ResizeObserver((entries) => {
      this.colums.cols = this.tabla.responseTabla(this.colums.cols, entries);
    }).observe(item);

    const canvas: HTMLCanvasElement = this.signaturePadElement.nativeElement;
    this.signaturePad = new SignaturePad(canvas);
  }

  subscribeOpenedMenu(){
    this.service.comunicacionesService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
      console.log("cambió opened");
      this.tabla.resizeTable(600);
    })
  }

  async crearFormularioAutorizacion ()
  {
    console.log( "this.nombre_farmacia >>>>>>>>>>>>>>>> ", this.nombre_farmacia);

    var fecha_ciudad = formatDate(new Date(), 'dd/MM/yyyy', 'en') +", " + this.ciudad
    
    
    this.firstFormGroup = new FormGroup({
      fecha_ciudad: new FormControl({ value: fecha_ciudad, disabled: true }),
      sede: new FormControl({ value: this.nombre_farmacia, disabled: true }),


      nombre_usuario: new FormControl({ value: this.paciente, disabled: true }),
      servicio: new FormControl({ value: "FARMACIA", disabled: true }),
      tipo_identificacion: new FormControl({ value: this.formula.cabecera['tipo_id_paciente'], disabled: true }),
      identificacion: new FormControl({ value: this.Documento, disabled: true }),

      telefono: new FormControl({ value: this.formula.cabecera['celular_telefono'], disabled: false }),
      parentesco: new FormControl({ value: "", disabled: false }),
      nombre_representante: new FormControl({ value: "", disabled: false }),
      id_representante: new FormControl({ value: "", disabled: false }),

    })
    this.mostrarFormulario = true;
    
  }

  ngOnInit(): void {

    this.obtenerTipoIdentificacion();

    
  }

}


