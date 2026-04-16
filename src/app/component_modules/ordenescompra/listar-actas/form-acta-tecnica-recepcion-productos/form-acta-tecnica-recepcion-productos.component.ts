import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { ListarActasComponent } from '../listar-actas.component';
import { ListarActasService } from '../../../../services/ordenescompra/listar-actas/listar-actas.service';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { global } from '../../../../helpers_g/global';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { DialogConfirmarComponent } from '../../../../component_utilities/dialog-confirmar/dialog-confirmar.component';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { firstValueFrom } from 'rxjs';



@Component({
  selector: 'app-form-acta-tecnica-recepcion-productos',
  templateUrl: './form-acta-tecnica-recepcion-productos.component.html',
  styleUrls: ['./form-acta-tecnica-recepcion-productos.component.scss']
})
export class FormActaTecnicaRecepcionProductosComponent implements OnInit {


    lote;
    origen;
    registro_sanitario;
    fabricante;
    fechaVencimiento = "";
    _width_fecha_vencimiento = "calc(45% - 66px)";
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

    constructor(
        public dialogRef: MatDialogRef<ListarActasComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        public dialog: NgDialogAnimationService,
        private _formBuilder: FormBuilder,
        private ListarActasService: ListarActasService,
        private _snackBar: SnackBarService,

    ) { }

    ngOnInit() {

        console.log('epa ::::::::::::::::::::::', this.ListarActasService.modulo.variables);
        let obj = {
            'ordenPedido': this.data.ordenDetalle,
            'codigoProducto': this.data.codigo_producto
        }

        this.ListarActasService.get('listarProducto',obj).then(resultado => {

        this.ListaProducto = resultado.payload;
        this.nombre_comercial = this.ListaProducto[0].descripcion_producto;
        this.nombre_generico = this.ListaProducto[0].nombre_generico;
        this.presentacion_comercial = this.ListaProducto[0].presentacion_comercial;
        this.registro_sanitario = this.ListaProducto[0]?.codigo_invima;

        this.firstFormGroup = new FormGroup({
            registroSanitario: new FormControl({ value: this.registro_sanitario, disabled: false }),
            fabricante: new FormControl({ value: '', disabled: false }),
            origen: new FormControl({ value: this.ListaProducto[0]?.fabricante, disabled: true }),
            lote: new FormControl({ value: '', disabled: false }),
            loteC: new FormControl({ value: true, disabled: false }),
            vencimientoC: new FormControl({ value: true, disabled: false }),
            numero_remision: new FormControl({ value: '', disabled: false }),
            numero_factura: new FormControl({ value: '', disabled: false }),
            cantRecibida: new FormControl({ value: (this.ListaProducto[0]?.cantidad_restante), disabled: false }, [Validators.max(this.ListaProducto[0]?.cantidad_restante || 0)]),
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
        this.secondFormGroup = new FormGroup({
            maximoPermitidoRelacion: new FormControl({ value: '', disabled: false }),
            cantidadRelacion: new FormControl({ value: '', disabled: false }),
            observacionDefectuosos: new FormControl({ value: '', disabled: false }),
            oservacionVisualOtro: new FormControl({ value: '', disabled: false })
        });
        this.thirdFormGroup = new FormGroup({
            firstName: new FormControl({ value: '', disabled: false }),
            firstName2: new FormControl({ value: '', disabled: false }),
            observacionDiligenciar: new FormControl({ value: '', disabled: false }),
            observacionConcepto: new FormControl({ value: '', disabled: false })
        });
        });

    }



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
        let nuevoRegistroSanitario = '';
        let variableModulo = global.modulo['variables']?.PersonaAprueba?.valor;
        if(!variableModulo){
            this._snackBar.open("Variable Sys PersonaAprueba no identificada",'e')
            return;
        }
        if(this.registro_sanitario != this.firstFormGroup.get('registroSanitario').value){
            nuevoRegistroSanitario = this.firstFormGroup.get('registroSanitario').value;
            nuevoRegistroSanitario = nuevoRegistroSanitario.trim();
            const dialogRef = this.dialog.open(DialogConfirmarComponent, {
                disableClose: true,
                data: {title: 'Desea cambiar el codigo sanitario?', mensaje: `Esta seguro que desea cambiar el codigo sanitario de '${this.registro_sanitario}' a '${nuevoRegistroSanitario}' ?`},
            });

            // dialogRef.afterClosed().subscribe(async result => {
            //     if(result === false){
            //         nuevoRegistroSanitario = '';
            //     }
            // })
            // const result = await dialogRef.afterClosed().toPromise();
            // if (result === false) {
            //     nuevoRegistroSanitario = '';
            // }
            const resultado = await firstValueFrom(dialogRef.afterClosed());
            if (resultado == false)
                nuevoRegistroSanitario = '';
        }

        var obj = {
            firstFormGroup: firstFormGroup,
            secondFormGroup: secondFormGroup,
            thirdFormGroup: thirdFormGroup,
            user: [JSON.parse(localStorage.getItem('usuario'))][0].rol,
            ordenDetalle: this.data.ordenDetalle,
            codigo_producto: this.data.codigo_producto,
            fecha_vencimiento: this.fechaVencimiento,
            calidadSeleccionada: this.calidadSeleccionada,
            variableModulo,
            estado_medicamente_seleccionado: this.estado_medicamente_seleccionado,
            iten_evalucionVisual: this.iten_evalucionVisual,
            nuevoRegistroSanitario
        }

        // console.log("en parametros *** >>> ", obj);
        const insertActaTecnica = await this.ListarActasService.post('guardarActa', obj);
        // console.log("veamos el insertActaTecnica >>> ", insertActaTecnica);
        if(this._snackBar.valError(insertActaTecnica)) {return}
        else{
            this.dialogRef.close();
            this._snackBar.open("Se registro exitosamente",'s')
        }
    }

    evaluacion_Visual(index, valor){
        this.iten_evalucionVisual[index].sw_cumple = valor;
        console.log("this.iten_evalucionVisual >> ", this.iten_evalucionVisual);
    }




    onNoClick(): void {
        this.dialogRef.close();
    }



}
