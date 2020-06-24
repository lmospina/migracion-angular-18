import { Component, OnInit, Inject } from '@angular/core';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';
import { ListarActasComponent } from '../listar-actas.component';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';

@Component({
  selector: 'app-form-acta-tecnica-recepcion-productos',
  templateUrl: './form-acta-tecnica-recepcion-productos.component.html',
  styleUrls: ['./form-acta-tecnica-recepcion-productos.component.scss']
})
export class FormActaTecnicaRecepcionProductosComponent implements OnInit {

  constructor(
    public dialogRef: MatDialogRef<ListarActasComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private _formBuilder: FormBuilder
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
    {value: '0', viewValue: 'N/A'},
    {value: '1', viewValue: 'Crítico'},
    {value: '2', viewValue: 'Mayor'},
    {value: '3', viewValue: 'Menor'}
  ];
  label_concepto_calidad_medicamente = "Concepto de Calidad";
  data_concepto_calidad_medicamente = [
    {value: '0', viewValue: 'Aprobado'},
    {value: '1', viewValue: 'Rechazado'},
    {value: '2', viewValue: 'Retenido en Cuarentena'}
  ];

  firstFormGroup: FormGroup;
  secondFormGroup: FormGroup;
  thirdFormGroup: FormGroup;


  isOptional = false;

  obtenerFechaVencimiento($event){
    this.fechaVencimiento = $event;
  }

  onNoClick(): void {
    this.dialogRef.close();
  }

  ngOnInit(): void {
    this.firstFormGroup = this._formBuilder.group({
      //['', Validators.required]
      firstName: '',
      firstName2: '',
      firstName3: '',
      firstName4: '',
      firstName5: '',
      firstName6: '',
      firstName7: '',
      firstName8: '',
      firstName9: '',
      firstName10: '',
      firstName11: '',
      firstName12: '',
      firstName13: '',
      firstName14: ''
    });
    this.secondFormGroup = this._formBuilder.group({
      secondCtrl: ''
    });    
    this.thirdFormGroup = this._formBuilder.group({
      //thirdFormGroup: ''
    });    
  }

}
