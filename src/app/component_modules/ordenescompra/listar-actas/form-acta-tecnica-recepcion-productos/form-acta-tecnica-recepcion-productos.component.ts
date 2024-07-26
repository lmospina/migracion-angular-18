import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ListarActasComponent } from '../listar-actas.component';
import { ListarActasService } from '../../../../services/ordenescompra/listar-actas/listar-actas.service';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { global } from '../../../../helpers_g/global';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';




@Component({
  selector: 'app-form-acta-tecnica-recepcion-productos',
  templateUrl: './form-acta-tecnica-recepcion-productos.component.html',
  styleUrls: ['./form-acta-tecnica-recepcion-productos.component.scss']
})
export class FormActaTecnicaRecepcionProductosComponent implements OnInit {

  constructor(
    public dialogRef: MatDialogRef<ListarActasComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private _formBuilder: FormBuilder,
    private ListarActasService: ListarActasService,
    private _snackBar: SnackBarService,

  ) { }

  lote;
  origen;
  registro_sanitario;
  fabricante;
  fechaVencimiento = "";
  _width_fecha_vencimiento = "calc(50% - 66px)";
  _label_fecha_vencimiento = "Fecha de Vencimiento";
  _width_select_estado_medicamento = "100%";
  label_select_estado_medicamente = "Grado de Defecto";
  data_select_estado_medicamente = [
    { value: '0', viewValue: 'N/A' },
    { value: '1', viewValue: 'Crítico' },
    { value: '2', viewValue: 'Mayor' },
    { value: '3', viewValue: 'Menor' }
  ];
  label_concepto_calidad_medicamente = "Concepto de Calidad";
  data_concepto_calidad_medicamente = [
    { value: '0', viewValue: 'Aprobado' },
    { value: '1', viewValue: 'Rechazado' },
    { value: '2', viewValue: 'Retenido en Cuarentena' }
  ];
  nombre_comercial = "";
  nombre_generico = "";
  presentacion_comercial = "";
  calidadSeleccionada = "";
  estado_medicamente_seleccionado = "";
  ListaProducto = {};
  miSnackBar : any;

  iten_evalucionVisual ={
    aparienciaC: {evaluacion_visual_id: 1, sw_cumple: true},
    rotuloC: {evaluacion_visual_id: 2, sw_cumple: true},
    empaqueC: {evaluacion_visual_id: 3, sw_cumple: true},
    otroC: {evaluacion_visual_id: 4, sw_cumple: true}
  }
    

  firstFormGroup: FormGroup;
  secondFormGroup: FormGroup;
  thirdFormGroup: FormGroup;


  isOptional = false;

  obtenerFechaVencimiento($event) {
    this.fechaVencimiento = $event;
  }

  obtenerOpcionCalidad($event) {
    this.calidadSeleccionada = $event;
  }

  obtener_estado_medicamente ($event) {
    this.estado_medicamente_seleccionado = $event;    
  }

  async guardarActa(firstFormGroup, secondFormGroup, thirdFormGroup) {
    
    var obj = {
      firstFormGroup: firstFormGroup,
      secondFormGroup: secondFormGroup,
      thirdFormGroup: thirdFormGroup,
      empresa: JSON.parse(localStorage.getItem('data')),
      user: [JSON.parse(localStorage.getItem('usuario'))][0].rol,
      ordenDetalle: this.data.ordenDetalle,
      codigo_producto: this.data.codigo_producto,
      fecha_vencimiento: this.fechaVencimiento,
      calidadSeleccionada: this.calidadSeleccionada,
      variableModulo: global.modulo['variables'][0].valor,
      estado_medicamente_seleccionado: this.estado_medicamente_seleccionado,
      iten_evalucionVisual: this.iten_evalucionVisual
    }

    console.log("en parametros *** >>> ", obj);

    const insertActaTecnica = await this.ListarActasService.guardarActa(obj);
    console.log("veamos el insertActaTecnica >>> ", insertActaTecnica);
    
    if(this._snackBar.valError(insertActaTecnica)) {return}
    else
    {
      this.dialogRef.close();
      this._snackBar.open("Se registro exitosamente",'s')
    };

  }

  evaluacion_Visual(index, valor)
  {
      this.iten_evalucionVisual[index].sw_cumple = valor;
    
    console.log("this.iten_evalucionVisual >> ", this.iten_evalucionVisual);
  }




  onNoClick(): void {
    this.dialogRef.close();
  }

  ngOnInit() {
    var that = this;

    let obj = {
      'ordenPedido': this.data.ordenDetalle,
      'codigoProducto': this.data.codigo_producto
    }

    this.ListarActasService.obtenerListarProducto(obj).then(resultado => {

      that.ListaProducto = resultado;
      that.nombre_comercial = that.ListaProducto[0].descripcion_producto;
      that.nombre_generico = that.ListaProducto[0].nombre_generico;
      that.presentacion_comercial = that.ListaProducto[0].presentacion_comercial;
      that.registro_sanitario = that.ListaProducto[0]?.codigo_invima;

      that.firstFormGroup = new FormGroup({
        registroSanitario: new FormControl({ value: that.registro_sanitario, disabled: false }),
        fabricante: new FormControl({ value: that.ListaProducto[0]?.fabricante, disabled: false }),
        origen: new FormControl({ value: '', disabled: false }),
        lote: new FormControl({ value: '', disabled: false }),
        loteC: new FormControl({ value: false, disabled: false }),
        vencimientoC: new FormControl({ value: false, disabled: false }),
        numero_remision: new FormControl({ value: '', disabled: false }),
        numero_factura: new FormControl({ value: '', disabled: false }),
        cantRecibida: new FormControl({ value: (that.ListaProducto[0]?.cantidad), disabled: false }),
        totalCorrugadas: new FormControl({ value: '', disabled: false }),
        unidadesCorrugada: new FormControl({ value: '', disabled: false }),
        CorrugadasAMst: new FormControl({ value: '', disabled: false }),
        uniCorrugadasAMst: new FormControl({ value: '', disabled: false }),
        unidadesAMst: new FormControl({ value: '', disabled: false }),
        undAdcionalesAMst: new FormControl({ value: '', disabled: false }),
        temperatura: new FormControl({ value: '', disabled: false }),
        argDobleMuestreo: new FormControl({ value: '', disabled: false })

      });
      // that.secondFormGroup = that._formBuilder.group({
      that.secondFormGroup = new FormGroup({
        maximoPermitidoRelacion: new FormControl({ value: '', disabled: false }),
        cantidadRelacion: new FormControl({ value: '', disabled: false }),
        observacionDefectuosos: new FormControl({ value: '', disabled: false }),
        oservacionVisualOtro: new FormControl({ value: '', disabled: false })
      });
      that.thirdFormGroup = new FormGroup({
        firstName: new FormControl({ value: '', disabled: false }),
        firstName2: new FormControl({ value: '', disabled: false }),
        observacionDiligenciar: new FormControl({ value: '', disabled: false }),
        observacionConcepto: new FormControl({ value: '', disabled: false })
      });
    });

  }

}
