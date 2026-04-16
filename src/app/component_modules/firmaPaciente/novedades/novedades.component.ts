import { AfterViewInit, Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { global } from '../../../helpers_g/global';
import upload from 'src/app/helpers_g/global';
import { FirmaPacienteService } from 'src/app/services/firmaPaciente/firma-paciente.service';
import { FirmaPacienteComponent } from '../firma-paciente/firma-paciente.component';
import Tabla from '../../../helpers_g/tabla';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';

@Component({
  selector: 'app-novedades',
  templateUrl: './novedades.component.html',
  styleUrls: ['./novedades.component.scss']
})
export class NovedadesComponent implements  OnInit, AfterViewInit {

  @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;
  opened_: any;


  tipoNovedad = [
    {descripcion:"El paciente no se encontraba"},
    {descripcion:"El producto no era el solicitado"},
    {descripcion:"Pendiente fue entregado por tercero"},
    {descripcion:"No abrieron la puerta"},
    {descripcion:"No contestaron llamada al teléfono"},
    {descripcion:"Portería"},
    {descripcion:"No había un mayor de edad para recibir"},
    {descripcion:"Entrega a pariente"}
  ];

  listaParentesco = [
    {descripcion: "Padre"},
    {descripcion: "Madre"},
    {descripcion: "Hermano-a"},
    {descripcion: "Hijo-a"},
  ];

  // si es true abre la vista de agregar novedad, si no muestra la vista de ver novedad.
  tipoModal: boolean = true;
  novedades: any = [];
  tipo_formula_hc = null;

  novedad: string = '';
  parentesco: string = '';

  public files: any[] = [];
  dataPhoto:any = null;
  disableButton: boolean = true;
  fileContent: any;
  respuestaUpload: any;
  base64: any;

  colums: any = { ...this.tabla.columnas };

  constructor(
    private dialogRef: MatDialogRef<FirmaPacienteComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private service: FirmaPacienteService,
    public tabla: Tabla,
    private _snackBar: SnackBarService,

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

  onClose(data = null) {
    this.dialogRef.close(data);
  }


  async guardarNovedad()
  {

    this.service.comunicacionesService.showLoader();
    console.log("dataPhoto >>> ",this.dataPhoto);
    var formula = this.data.formula

    var obj = {
      formula_id: formula.cabecera.numero_formula,
      nombre: formula.cabecera.nombres+ " "+ formula.cabecera.apellidos,
      telefono: formula.cabecera.celular_telefono,
      evolucion_id: formula.cabecera.evolucion_id,
      novedad_entrega: this.novedad,
      entrega_exitosa: this.novedad == "Entrega a pariente" || this.novedad == "Portería"? true : false,
      codigo_medicamento: formula.detalle,
      evidencia_novedad: this.base64,
      pariente: (this.novedad == 'Entrega a pariente')? this.parentesco: null,
      tipo_formula_hc: this.tipo_formula_hc,
    }


    console.log("obj >>>>>> ", obj);

    // ingresarNovedadEntrega

    let ingresarNovedadEntrega = await this.service.post('ingresarNovedadEntrega', obj);
    console.log("ingresarNovedadEntrega >>>>>>>>> ", ingresarNovedadEntrega);

    this.service.comunicacionesService.hideLoader();
    if (this._snackBar.valError(ingresarNovedadEntrega)) return;
    this._snackBar.open('Se guardo la novedad correctamente.', 's')


    this.onClose(ingresarNovedadEntrega)
  }

  onChange(fileList: any){
    let file;
    this.respuestaUpload = upload.fileList(fileList, null)
    this.files = this.respuestaUpload.files;
    file = this.files[0];
    this.dataPhoto = this.files
    // this.validarDatos();

    // Convertir el primer archivo a base64
    const reader = new FileReader();
    reader.onloadend = () => {
        const base64String = reader.result;
        console.log('Archivo convertido a base64:', base64String);
        this.base64 = base64String;
    };
    reader.readAsDataURL(file);
  }

  disabledBottonGuardar() {

    if (!this.base64) return true;

    if (this.novedad !== '' && this.novedad !== 'Entrega a pariente') {
        return false;
    }
    return !(this.novedad === 'Entrega a pariente' && this.parentesco !== '');
  }

  deleteFromArray(index) {
    this.files.splice(index, 1);
    this.base64 = '';

    this.respuestaUpload = null;
    this.dataPhoto = null;
}

visualizarBASE64(base64)
  {
    const datos2 = base64.evidencia_novedad.replace('data:image/png;base64,', '');
    var pad = global.visualizarBASE64(datos2, 'image/png');
  }

  ngOnInit(): void {
    // console.log("veamos esea data en NovedadesComponent >>>>>>>>>>> ", this.data);
    this.tipoModal = this.data.agregarNovedad
    if (this.tipoModal == false) {
      this.novedades = this.data.novedades
      this.inicializarTabla();
      setTimeout(() => {
        console.log("Retrasado por 1 segundo.");
        this.tabla.resizeTable(600);
      }, 1000);
    }else{
      this.tipo_formula_hc = this.data.tipo_formula_hc;
    }
    // console.log("this.novedades >>>> ", this.novedades);

  }

  inicializarTabla() {
    let width = 150;
    let columns: any = [
      { name: 'Novedad', prop: 'novedad_entrega', porcent: 55 },
      { name: 'Fecha Registro', prop: 'fecha_registro', porcent: 30  },
      { name: 'Img', porcent: 15 },
    ];
    this.colums.cols = columns;
    console.log('this.colums.cols', this.colums.cols);
  }

  ngAfterViewInit(): void {
    const item = this.my_table_.nativeElement;

    new ResizeObserver((entries) => {
      this.colums.cols = this.tabla.responseTabla(this.colums.cols, entries);
    }).observe(item);
  }

  subscribeOpenedMenu(){
    this.service.comunicacionesService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
      console.log("cambió opened");
      this.tabla.resizeTable(600);
    })
  }


}
