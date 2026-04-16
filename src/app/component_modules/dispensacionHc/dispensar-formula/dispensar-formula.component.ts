import { Component, OnInit, Input, AfterViewInit, ElementRef, ViewChild, Inject,  EventEmitter, Output  } from '@angular/core';
import { DispensarFormulangService } from 'src/app/services/dispensacionHc/dispensar-formula/dispensar-formulang.service';
import Tabla from '../../../helpers_g/tabla';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { Router } from "@angular/router";
import { NgDialogAnimationService } from 'src/app/services/dialog.service';
import { JustificacionDispensacionComponent } from '../justificacion-dispensacion/justificacion-dispensacion.component';
import { DispensacionMovimientoFormulasPacienteComponent } from '../dispensacion-movimiento-formulas-paciente/dispensacion-movimiento-formulas-paciente.component';
import { ObservacioncancelDomicilioComponent } from '../observacioncancel-domicilio/observacioncancel-domicilio.component';
import { global } from '../../../helpers_g/global';
import { ColumnMode } from '@swimlane/ngx-datatable';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog';
import { FormsModule } from '@angular/forms';
import { VentanaDispensacionComponent } from '../ventana-dispensacion/ventana-dispensacion.component';
// import { autorizaciones } from '../../ordenescompra/listar-autorizaciones/listar-autorizaciones.component';


@Component({
  selector: 'app-dispensar-formula',
  templateUrl: './dispensar-formula.component.html',
  styleUrls: ['./dispensar-formula.component.scss']
})
export class DispensarFormulaComponent implements OnInit, AfterViewInit {

  @Input() vistaPestana: string;
  @Input() dataPrincipal: any = [];;
  @Output() ejecutarEnPadre = new EventEmitter<void>();
  loading: boolean = false;
  config  = {ctrl: this};
  // filtroBusqueda: string = '4886397';
  // filtroBusqueda: string = '4886427';
  filtroBusqueda: string = '';
  fechaInicial: string = '';
  fechaFinal: string = '';
  estadoFormula: any = 0;
  listaFormulas: any = [];
  listaFarmaciasApoyo: any = [];
  listaFormulasPendientes: any = [];
  listaFormulasDomicilios: any = [];
  listaMedicamentosAnularDispensacion: any = [];
  listaDispensadosSincronizaron: any = [];
  listaFarmaciasDuana: any = [];
  esUsuarioFarmaciaApoyo: boolean = false;
  @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;
  ColumnMode = ColumnMode;

  tiposBusqueda = [
    { id: 'EV', descripcion: 'Evolucion' },
    { id: '0', descripcion: 'Formulacion' },
    { id: '1', descripcion: 'Transcripcion' },
    { id: '2', descripcion: 'Form. Insumo' },
    { id: '3', descripcion: 'Trans. Insumo' },
  ];
  tipoBusqueda: any = this.tiposBusqueda[0];

  estadosDomicilios = [
    "Activo",
    "Cancelado",
    "Dispensado",
    "Pendiente",
    "Finalizado",
]

  permisos: any = {
    entregarFormula: global.obtenerPermiso(this.service.modulo.opciones, 'sw_ajustar_entrega_formula'),
  };

  colums: any = { ...this.tabla.columnas };


  constructor(
    private service: DispensarFormulangService,
    public tabla: Tabla,
    private _snackBar: SnackBarService,
    private router: Router,
    public _dialog: NgDialogAnimationService,


  ) { }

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
   * @param dispensacion cambia de color el swicht dependiento al seleccionado (dispensacion/pendiente)
   * @returns retorna una clase para el componente (SCSS)
   */
  claseInterrutor(dispensacion) {
    if (dispensacion == 0 && this.estadoFormula == 0) {
      return "buttonEstdos _color_white _bg_success btn-xs";
    } else if (dispensacion == 1 && this.estadoFormula == 1) {
      return "buttonEstdos _color_white _bg_success btn-xs";
    }
    else {
      return "buttonEstdos _color_black _bg_light";
    }
  }

  /**
   * si es domicilio deja solamente los tipo de indentificacion del paciente para buscar
   * si no es domicilio, deja todos los tipos (tipo de formula e identificacion del paciente)
   */
  obtenerTiposBusqueda()
  {
    if (this.vistaPestana == 'domicilios') {
      this.tiposBusqueda = this.dataPrincipal.listaTipoDocumento;
    } else {
      this.tiposBusqueda = this.tiposBusqueda.concat(this.dataPrincipal.listaTipoDocumento);
    }
  }

  /**
   * muestra cual es la farmacia  de apoyo a la cual esta asiganada la formula
   * @param farmaciaApoyo farmcia de apoyo de la formula
   * @returns
   */
  mostrarFarmaicaApoyoSeleccionada(farmaciaApoyo)
  {
    if (farmaciaApoyo == null) {
      return this.listaFarmaciasApoyo[0];
    } else {

      var farmaciaSeleccionada = null;
      this.listaFarmaciasApoyo.forEach(function (element) {
        if (element.id == farmaciaApoyo) {
          farmaciaSeleccionada = element;
        }
      });
      return farmaciaSeleccionada;

    }

  }


  /**
   * lista la formula buscada
   * @param filtro valor a buccar
   * @param esListarSoloPendiente si solo se requiere formulas con pendientes (solo para farmacia de apoyo)
   * @returns
   */
  async listarFormulas(filtro, esListarSoloPendiente = false) {

    var obj = {
      tipoBusqueda: this.tipoBusqueda.id,
      filtroBusqueda: filtro,
      fechaInicial: this.fechaInicial,
      fechaFinal: this.fechaFinal,
      esListarSoloPendiente: esListarSoloPendiente,
    }
    this.listaFormulas = [];

    console.log(" >>>>>>>>>>>>>>>> obj:", obj);

    let listadoFormulas = await this.service.get('listarFormulas', obj,{loader:true});
    this.loading = false;
    if (this._snackBar.valError(listadoFormulas)) return;
    console.log("enserio > listadoFormulas %%%%%%%%%%%%%% ", listadoFormulas);

    this.listaFormulas = listadoFormulas.payload;
    console.log("listadoFormulas>>>> ", this.listaFormulas);
    this.inicializarTabla()
  }

  /**
   *  lista la formula con pendientes buscada
   * @param filtro valor a buccar
   * @returns
   */
  async listarFormulasPendientes(filtro) {

    var obj = {
      tipoBusqueda: this.tipoBusqueda.id,
      filtroBusqueda: filtro,
      fechaInicial: this.fechaInicial,
      fechaFinal: this.fechaFinal,
    }

    let listadoFormulaspendientes = await this.service.get('listarFormulasPendientes', obj, {loader:true});
    this.loading = false
    if (this._snackBar.valError(listadoFormulaspendientes)) return;

    this.listaFormulasPendientes = listadoFormulaspendientes.payload;
    console.log("listaFormulasPendientes>>>> ", this.listaFormulasPendientes);
    this.inicializarTabla();
  }


  async listarFormulasDomicilios(filtro) {

    var obj = {
      tipoBusqueda: this.tipoBusqueda.id,
      filtroBusqueda: filtro,
      fechaInicial: this.fechaInicial,
      fechaFinal: this.fechaFinal,
    }

    let listadoFormulasDomicilios = await this.service.get('listarFormulasDomicilios', obj);
    this.loading = false;
    if (this._snackBar.valError(listadoFormulasDomicilios)) return;
    console.log("enserio > listadoFormulas %%%%%%%%%%%%%% ", listadoFormulasDomicilios);

    this.listaFormulasDomicilios = listadoFormulasDomicilios.payload;
    console.log("listaFormulasDomicilios>>>> ", this.listaFormulasDomicilios);
    this.inicializarTabla();
  }

  /**
   * @author Erick Riascos
   * @fecha 13/03/2025
   * +Descripcion Metodo encargado de invocar el servicio que
   *              listara todas la ultima entrega de una formula
   */
  async listarFormulaUtimaEntrega(filtro) {

    var obj = {
      tipoBusqueda: this.tipoBusqueda.id,
      // filtroBusqueda: filtro,
      filtroBusqueda: this.filtroBusqueda,
      fechaInicial: this.fechaInicial,
      fechaFinal: this.fechaFinal,
    }
    console.log("obj en listarFormulaUtimaEntrega >> ", obj);


    let listadoFormulaUtimaEntrega = await this.service.get('listarFormulaUtimaEntrega', obj,{loader:true});
    this.loading = false;
    if (this._snackBar.valError(listadoFormulaUtimaEntrega)) return;
    console.log("listadoFormulas >>>>  ", listadoFormulaUtimaEntrega);

    this.listaMedicamentosAnularDispensacion = listadoFormulaUtimaEntrega.payload;
    console.log("listaMedicamentosAnularDispensacion>>>> ", this.listaMedicamentosAnularDispensacion);
    this.inicializarTabla();
  }

  async listarDispensadosSincronizar(filtro) {
    var obj = {
      tipoBusqueda: this.tipoBusqueda.id,
      filtroBusqueda: this.filtroBusqueda,
      fechaInicial: this.fechaInicial,
      fechaFinal: this.fechaFinal,
      generarPdf: false
    }

    let listarDispensadosSincronizar = await this.service.get('listarDispensadosSincronizar', obj, {loader:true});
    this.loading = false;
    this.listaDispensadosSincronizaron = listarDispensadosSincronizar.payload;
    // console.log("this.listaDispensadosSincronizaron >>>>>>>>>> ", this.listaDispensadosSincronizaron);
    this.inicializarTabla();
  }

  /**
   *
   */
  async busquedaOnclick(filtro) {

    if (filtro == "" && this.vistaPestana != 'FA'  && this.vistaPestana != 'sincronizar_dispensados') {
      this._snackBar.valError({ error: true, msg: "El campo buscar esta vacio." });
      return;
    }

    this.loading = true;

    if (this.vistaPestana == 'dispensacion') {
      this.listarFormulas(filtro);
    }
    else if (this.vistaPestana == 'pendientes') {
      this.listarFormulasPendientes(filtro)
    }
    else if (this.vistaPestana == 'domicilios') {
      this.listarFormulasDomicilios(filtro)
    }
    else if (this.vistaPestana == 'FA') {
      this.listarFormulas(filtro, true)
    }
    else if (this.vistaPestana == 'Anular_dispensacion') {
      this.listarFormulaUtimaEntrega(filtro)
    }
    else if (this.vistaPestana == 'sincronizar_dispensados') {
      this.listarDispensadosSincronizar(filtro)
    }

  }
  prueba(row) {
    console.log("row >>>>>>>>>>>>>>", row);

  }

  /**
   * se direge a la seccion del detalle de la formula
   * @param row
   * @param pendientes
   * @param domicilio
   * @param citas
   * @returns
   */
  async dispensar_formula(row, pendientes, domicilio=false, citas=false) {

    let esFormulaFarmaciaApoyo = await this.service.get('esFormulaFarmaciaApoyo', { evolucion_id: row.evolucion_id });
    console.log("esFormulaFarmaciaApoyo >>> ", esFormulaFarmaciaApoyo);

    if (this._snackBar.valError(esFormulaFarmaciaApoyo)) return;

    row.esFormulaFarmaciaApoyo = esFormulaFarmaciaApoyo.payload;
    row.pendientes = pendientes;
    row.domicilio = domicilio;
    row.citas = citas;
    console.log("veamos los pendietes >>>>> ", row);


    const ruta = `dispensacionHc/dispensar-formula-detalle`;
    this.router.navigate([ruta], { state: row });
  }

  async listarFarmaciasApoyo(value=null)
  {

    var obj = {
      filtro: value
    }
    let listaFA = await this.service.get('listarFarmaciasApoyo', {}, {loader:true});


    this.listaFarmaciasApoyo = listaFA.payload;
    console.log("listarFarmaciasApoyo>>>> ", this.listaFarmaciasApoyo);
  }

  async asignarPendientesFarmaciaApoyo(formula)
  {

    var obj = {
      evolucion_id: formula.evolucion_id,
      farmaciaApoyo: this.mostrarFarmaicaApoyoSeleccionada(formula.farmacia_apoyo)
    }

    console.log("formula #### ", obj);

    let asignacion = await this.service.post('asignarPendientesFarmaciaApoyo', obj);
    console.log("asignarPendientesFarmaciaApoyo>>>> ", asignacion);
    if (this._snackBar.valError(asignacion)) return;
    this._snackBar.open(asignacion.payload, 's');
  }

  async obtenerBodegasFD()
  {
    let bodegasFD = await this.service.get('obtenerBodegasFD', {}, {loader:true});
    if (this._snackBar.valError(bodegasFD)) return;
    this.listaFarmaciasDuana = bodegasFD.payload;
    console.log("obtenerBodegasFD>>>> ", this.listaFarmaciasDuana);
  }

  obenterlistaFarmacia(bodega)
  {
    console.log("bodega >>>> ", bodega);

    if (bodega == '') {
      return "";
    } else {
      const resultados = this.listaFarmaciasDuana.filter(objeto => objeto.centro_utilidad === bodega);
      console.log("resultados >>>> ", resultados);
      console.log("bodega >>>> ", bodega);
      return resultados[0].descripcion;
    }
                }

  descartarFormula(obj)
  {
    console.log("filtroBusqueda >>>>>>>>> ", this.filtroBusqueda);
    const dialogRef = this._dialog.open(JustificacionDispensacionComponent, {
      data: obj,
      maxWidth: 'none !important',
      // maxHeight: '70vh',
      width: '30%',
      // disableClose: true,
      animation: { to: 'left' }
    });
    dialogRef.afterClosed().subscribe(async result => {

      this.listarFormulasPendientes(this.filtroBusqueda)

    })
  }

  visualizarBASE64(base64)
  {
    var pad = global.visualizarBASE64(base64['cabecera'].pdf_dispensacion);
  }

  /**
   * metodo encargado de abrir una ventana para visualizar los movimientos de un medicamento
   * @param row datos de la fila seleccionada
   */
  async ventanaMovimiento(row)
  {
    console.log("veamos el row >>> ", row);
    var obj = {
      tipoPacienteId: row.tipo_id_paciente,
      pacienteId: row.paciente_id,
    }

    const dialogRef = this._dialog.open(DispensacionMovimientoFormulasPacienteComponent, {
      data: row,
      maxWidth: 'none !important',
      // maxHeight: '70vh',
      width: '80%',
      // disableClose: true,
      animation: { to: 'left' }
    });
    dialogRef.afterClosed().subscribe(async result => {
    })
  }

  /**
   * metodo encargado de abrir una ventana para visualizar el datalle de una dispensacion.
   * @param row datos de la fila seleccionada
   */
  async verDestalleDispensacion(formula)
  {
    var data = {
      main: "detalle-dispensacion",
      titulo: "Detalle Dispensacion",
      data: formula
    }
    const dialogRef = this._dialog.open(VentanaDispensacionComponent, {
      data: data,
      maxWidth: 'none !important',
      width: '80%',
      animation: { to: 'left' }
    });
    dialogRef.afterClosed().subscribe(async result => {
    })
  }

  /**
   * metodo encargado de enviar una dispensacion a comsitet.
   * @param row datos de la fila seleccionada
   */
  async SincronizarFormulaDispensada(formula)
  {
    var obj = {
      formula
    }

    let formulaSincronizada = await this.service.post('SincronizarFormulaDispensada', obj);
    // console.log("SincronizarFormulaDispensada>>>> ", formulaSincronizada);
    if (this._snackBar.valError(formulaSincronizada)) return;
    this._snackBar.open(formulaSincronizada.payload.msg, 's');

  }

  /**
   *
   * @param row metodo encargado de abrir la ventana para cancelar el domicilio
   * @param domicilio indica si se quiere cancelar el domicilio o una cita
   * (true es domicilio)
   * (false es cita agenda)
   */
  ventanaCancelarDomicilio(row, domicilio) {

    row.domicilio = domicilio;
    const dialogRef = this._dialog.open(ObservacioncancelDomicilioComponent, {
      data: row,
      maxWidth: 'none !important',
      // maxHeight: '70vh',
      width: '60%',
      // disableClose: true,
      animation: { to: 'left' }
    });
    dialogRef.afterClosed().subscribe(async result => {
      this.listarFormulasDomicilios(this.filtroBusqueda)
    })
  }

/**
 * metodo encargado de calcular las horas que transcurrieron desde que se
 * dejo como pendiente la formula a la horas actual
 * @param fechaPen decha pendiente
 * @returns
 */
  calcularhoras(fechaPen)
  {

    var fechaActual = new Date();
    var fechaPendiente = new Date(fechaPen);
    var diferencia = fechaActual.getTime() - fechaPendiente.getTime();
    var horasTranscurridas = Math.floor(diferencia / (1000 * 60 * 60));
    return horasTranscurridas;
  }

  /**
   * metodo encargado para dar la clase (color)
   * deacuerdo a cuanto tiempo ha trascurrido
   * desde que se dejo una formula como pendiente
   * con respeto a la hora acutal
   * @param fecha fecha del pendiente
   * @returns
   */
  clase_by_time(fecha) {
    var horas = this.calcularhoras(fecha)
    var index = (horas > 46) ? 0: (horas > 40 && horas <= 46)? 4: 5;
    return this.tabla.getDescripcionEstadoFormulas(index);
  };

  seleccionarFarmaciaApoyo(index, farmacia)
  {
    this.listaFormulas[index].farmacia_apoyo = farmacia.id
  }


  async ajustarNumeroEntregaFormula(formula)
  {

    console.log("permisos >>>> ", this.permisos.entregarFormula);
    console.log("formula >>>> ", formula);

    if (formula.ajuste ==undefined || formula.ajuste == null ) {
      this._snackBar.open("el campo 'ajuste' esta vacio", 'w');
      return;
    }

    var obj = {
      evolucion_id: formula.evolucion_id,
      numero_entrega: formula.ajuste,
      ParametrizacionUsuario: this.permisos.entregarFormula
    }

    let ajusteFormula = await this.service.post('ajustarNumeroEntregaFormula', obj);
    console.log("ajustarNumeroEntregaFormula>>>> ", ajusteFormula);
    if (this._snackBar.valError(ajusteFormula)) return;
    this._snackBar.open(ajusteFormula.payload, 's');
    await this.listarFormulas(this.filtroBusqueda);
  }

  async eliminarTmpFormula(formula)
  {
    var obj = {
      evolucion_id: formula.evolucion_id,
    }
    let eliminarTmp = await this.service.post('eliminarTmpFormula', obj);
    if (this._snackBar.valError(eliminarTmp)) return;
    this._snackBar.open('Temporal eliminado.', 's');
    await this.listarFormulas(this.filtroBusqueda);

  }

  mostrarPrefijoEmpresa(prefijo) {

    var i =  (prefijo == 'COS')? 5:1;
    return this.tabla.getDescripcionEstadoFormulas(i)
  }

  esSicronizado(row) {
    var result  = (row.sw_sincronizacion_dispensacion==0)?false:true;
    return result;
  }

  async sincronizar(row) {
    console.log("row >>>>> ", row);

    // this._snackBar.open("Falta proceso de sincronizar a cosmitet", 'w');

    let resul = await this.service.post('sincronizarDispensadosCosmitet', row);
    return '';
  }

  comfirmarAnulacion(row)
  {
    const dialogRef = this._dialog.open(ConfirmacionDialogComponent, {
      data: row,
      maxWidth: 'none !important',
      width: '30%',
      animation: { to: 'left' }
    });
    dialogRef.afterClosed().subscribe(async result => {
      console.log("result >>>> ", result);
      if (result.anular) {
        await this.anularEntrega({...row, observacion: result.observacion});

      }
    })
  }

  async anularEntrega (row)
  {
    this.service.comunicacionesService.showLoader();
    console.log("veamos el row >>> ", row);
    let anularEntrega = await this.service.post('anularEntrega', row);
    console.log("anularEntrega>>>> ", anularEntrega);
    this.service.comunicacionesService.hideLoader();
    if (this._snackBar.valError(anularEntrega)) return;
    this._snackBar.open(anularEntrega.payload, 's');
    this.listarFormulaUtimaEntrega("");

  }

  /* ------------------------------------------------------------------------------ */
  /* -------------------------------- METODOS PDS --------------------------------- */
  /* ------------------------------------------------------------------------------ */

  async generarPDfPendientes(row, todos_Pendientes=0)
  {
    console.log("row - generarPDfPendientes >>>>> ", row);

    var obj = {
      evolucion_id: row.evolucion_id,
      tipoPacienteId: row.tipo_id_paciente,
      pacienteId: row.paciente_id,
      todos_Pendientes
    }
    let pendietes_hc_PDF = await this.service.post('generarPDfPendientes', obj);
    if (this._snackBar.valError(pendietes_hc_PDF)) return;
    console.log("pendietes_hc_PDF >>>>>>>>> ",pendietes_hc_PDF );

    // var response_html = pendietes_hc_PDF.payload.namePdf.replace('.pdf', '.html')
    let namePdf = '../../../assets/documents_generated/generals/' + pendietes_hc_PDF.payload.namePdf;
    console.log("namePdf>>>>>>>>> ", namePdf);

    window.open(namePdf, '_blank')
  }

  async generarPDFmedicamentosDispensados(row, estado=0, imprimirDespacho= false) //usar este
  {
    this.service.comunicacionesService.showLoader();
    var obj: any = {
      evolucion_id: row.evolucion_id,
      tipoPacienteId: row.tipo_id_paciente,
      pacienteId: row.paciente_id,
      pendientes: estado
    }
    if(imprimirDespacho && row?.bodegas_doc_id && row?.numeracion) obj = {...obj, bodegasDocId : row.bodegas_doc_id, numeracion : row.numeracion}


    let medicamentos_PDF = await this.service.get('listarMedicamentosDispensados', obj, {loader:true});
    if (this._snackBar.valError(medicamentos_PDF)) {
      this.service.comunicacionesService.hideLoader();
      return;}
    console.log("medicamentos_PDF >>>>>>>>> ",medicamentos_PDF );

    // var response_html = pendietes_hc_PDF.payload.namePdf.replace('.pdf', '.html')
    let namePdf = '../../../assets/documents_generated/generals/' + medicamentos_PDF.payload.namePdf;
    console.log("namePdf>>>>>>>>> ", namePdf);
    setTimeout(async () => {
      this.service.comunicacionesService.hideLoader();
      window.open(namePdf, '_blank')
    }, 2000);
  }

  async generarPDFtodoMedicamentosDispensados(row, estado=0)
  {
    console.log("row - listarTodoMedicamentosDispensados >>>>> ", row);
    this.service.comunicacionesService.showLoader();

    var obj = {
      evolucion_id: row.evolucion_id,
      tipoPacienteId: row.tipo_id_paciente,
      pacienteId: row.paciente_id,
      pendientes: estado
    }

    let todo_medicamentos_PDF = await this.service.post('listarTodoMedicamentosDispensados', obj);
    if (this._snackBar.valError(todo_medicamentos_PDF)) {
      this.service.comunicacionesService.hideLoader();
      return;
    };
    console.log("medicamentos_PDF >>>>>>>>> ",todo_medicamentos_PDF );

    let namePdf = '../../../assets/documents_generated/generals/' + todo_medicamentos_PDF.payload.namePdf;
    // window.open(namePdf, '_blank')
    setTimeout(async () => {
      this.service.comunicacionesService.hideLoader();
      window.open(namePdf, '_blank')
    }, 2000);
  }

  async ngOnInit(): Promise<void> {
    this.esUsuarioFarmaciaApoyo = this.dataPrincipal.esUsuarioFarmaciaApoyo;
    this.listaFarmaciasApoyo = this.dataPrincipal.farmaciasApoyo;

    if (this.esUsuarioFarmaciaApoyo == true) {
      this.asignar('estadoFormula', 1)
      this.obtenerBodegasFD();
    }

    this.tabla.resizeTable(600);
    await this.obtenerTiposBusqueda();
    await this.ngAfterViewInit();

  }

  /********************** INICIA CODIGO TABLA **********************/
  inicializarTabla() {
    console.log("vistaPestaña >>>>>>>>>>>>>>> ", this.vistaPestana);

    let width = 150;
    let columns: any  = [];

    if (this.vistaPestana == 'dispensacion') {
      columns = [
        { name: '#Evo', prop: 'evolucion_id', width: 5 },
        { name: '#Formula', prop: 'numero_formula', width: 9 },
        { name: '#Identificacion', prop: '', width: 9 },
        { name: 'Paciente', prop: '', width: 13 },
        { name: 'F.Formulacion', prop: 'fecha_formulacion', width: 9 },
        { name: 'F.Finalizacion', prop: 'fecha_finalizacion', width: 9 },
        { name: '#Entregas', prop: '', width: 9 },
        { name: 'Ajuste', prop: '', width: 9 },
        { name: 'Plan', prop: 'plan_descripcion', width: 9 },
        { name: 'Tipo', prop: 'descripcion_tipo_formula', width: 9 },
        { name: 'Prefijo Empresa', prop: 'prefijo_empresa', width: 9 },
        { name: 'Opc', prop: 'tipo_movimiento', width: 9 },
        { name: 'Estado', prop: '', width: 9 },
        // { name: 'Sincronizar', prop: '', width: 9 },
      ];
    } else if (this.vistaPestana == 'pendientes') {
      columns = [
        { name: '#Evo', prop: 'evolucion_id', width: 140 },
        { name: '#Formula', prop: 'numero_formula', width: 140 },
        { name: '#Identificacion', prop: 'tipo_id_paciente', width: 140 },
        { name: 'Paciente', prop: 'paciente_id', width: 140 },
        { name: 'Edad', prop: 'edad', width: 140 },
        { name: 'Sexo', prop: 'sexo', width: 140 },
        { name: 'Codigo', prop: 'codigo_medicamento', width: 140 },
        { name: 'Descripcion', prop: 'descripcion', width: 140 },
        { name: 'Cantidad', prop: 'cantidad', width: 140 },
        { name: 'Opciones', prop: '', width: 140 },
      ];
    } else if (this.vistaPestana == 'domicilios') {
       columns = [
        { name: '#Evo', prop: 'evolucion_id', width: 140 },
        { name: '#Identificacion', prop: 'tipo_id_paciente', width: 140 },
        { name: 'Paciente', prop: 'paciente_id', width: 140 },
        { name: 'Direccion', prop: 'residencia_direccion', width: 140 },
        { name: 'Telefono', prop: 'telefono_domicilio', width: 140 },
        { name: 'Farmacia', prop: 'farmacianame', width: 140 },
        { name: 'Plan', prop: 'plan_descripcion', width: 140 },
        { name: 'Observación1', prop: 'observacion', width: 140 },
        { name: 'Estado', prop: '', width: 140 },
        { name: 'Estado Dom', prop: '', width: 140 },
        { name: 'Opciones', prop: 'tipo_movimiento', width: 140 },

      ];
    } else if (this.vistaPestana == 'FA' && this.esUsuarioFarmaciaApoyo == false) {
      columns = [
        { name: '#Evo', prop: 'evolucion_id', width: 140 },
        { name: '#Formula', prop: 'numero_formula', width: 140 },
        { name: '#Identificacion', prop: '', width: 140 },
        { name: 'Paciente', prop: '', width: 140 },
        { name: 'F.Formulacion', prop: 'fecha_formulacion', width: 140 },
        { name: 'Pendientes', prop: 'cantidad_pendientes', width: 140 },
        // { name: 'Ver Pendientes', prop: '', width: 140 },
        { name: 'tiempo trascurrido', prop: '', width: 140 },
        { name: 'Farmacias Apoyo', prop: '', width: 140 },
        { name: 'Enviar', prop: '', width: 140 },
      ];
    } else if (this.vistaPestana == 'FA' && this.esUsuarioFarmaciaApoyo == true) {
      columns = [

        { name: '#Evo', prop: 'evolucion_id', width: 140 },
        { name: '#Formula', prop: 'numero_formula', width: 140 },
        { name: '#Identificacion', prop: '', width: 140 },
        { name: 'Paciente', prop: '', width: 140 },
        { name: 'F.Formulacion', prop: 'fecha_formulacion', width: 140 },
        { name: 'Pendientes', prop: 'cantidad_pendientes', width: 140 },
        { name: 'Empresa origen', prop: '', width: 140 },
        { name: 'Estado', prop: '', width: 140 },
        { name: 'Opc', prop: 'tipo_movimiento', width: 140 },
      ];
    } else if (this.vistaPestana == 'Anular_dispensacion') {
      columns = [

        { name: '#Evo', prop: 'evolucion_id', width: 140 },
        { name: '#Formula', prop: 'numero_formula', width: 140 },
        { name: '#Identificacion', prop: '', width: 140 },
        { name: 'Paciente', prop: '', width: 140 },

        { name: 'Codigo', prop: 'codigo_producto', width: 140 },
        { name: 'Descripcion', prop: 'descripcion_prod', width: 140 },
        { name: 'Lote', prop: 'lote', width: 140 },
        { name: 'Cantidad Dispensada', prop: 'numero_unidades', width: 140 },
        { name: 'Opiones', prop: '', width: 140 },
      ];
    } else if (this.vistaPestana == 'sincronizar_dispensados') {


      columns = [
        { name: '#Evo', prop: 'evolucion_id', width: 100, shoyType: "0"},
        { name: '#Formula', prop: 'numeroFormula', width: 100, shoyType: "0"},
        { name: 'Identificacion', width: 150 },
        { name: '# Entrega', prop: 'numeroEntrega', width: 100, shoyType: "0" },
        { name: '# plan id', prop: 'plan_id', width: 100, shoyType: "0"},
        { name: 'Fecha dispensacion', prop: 'fechaDispensacion', width: 150 , shoyType: "1"},
        { name: 'PDF', width: 100 },
        { name: 'Detalle', sortable: false, width: 100 },
        { name: 'Sincronizar', sortable: false, width: 120 },
      ];

    }


    this.colums.cols = columns;
    console.log('this.colums.cols', this.colums.cols);
  }

  ngAfterViewInit(): void {
    const item = this.my_table_.nativeElement;
    new ResizeObserver((entries) => {
        this.colums.cols = this.tabla.responseTabla(this.colums.cols, entries);
    }).observe(item);
  }

}

@Component({
  selector: 'app-confirmacion-dialog',
  templateUrl: `./dispensar-formula.component-comfirmar.html`,
  styleUrls: ['./dispensar-formula.component.scss'],
  standalone: true,
  imports: [FormsModule],
})

export class ConfirmacionDialogComponent  implements OnInit {

  observacion: string = "";

    constructor(
    // public dialogRef: MatDialogRef<ConfirmacionDialogComponent>,
    public dialogRef: MatDialogRef<DispensarFormulaComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public _dialog: NgDialogAnimationService,
    private _snackBar: SnackBarService,
  ) { }
  ngOnInit(): void {
    // throw new Error('Method not implemented.');
  }

  cerrar(anular) {
    console.log("Observacion ", this.observacion);
    console.log("cantidad caracteres ", this.observacion.length);

    if ((this.observacion.length <20) && anular == true ) {
      this._snackBar.open("la observacion debe tener mas de 20 caracteres.", 'w');
      return;
    }
    this.dialogRef.close({anular, observacion: this.observacion});
  }

}
