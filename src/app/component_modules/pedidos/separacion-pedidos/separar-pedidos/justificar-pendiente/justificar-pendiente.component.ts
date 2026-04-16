import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import  { NgDialogAnimationService }  from '../../../../../services/dialog.service';
import { SnackBarService } from '../../../../../services/snackBar/snack-bar.service';
import { SeparacionProductosService } from '../../../../../services/pedidos/separacion-productos/separacion-productos.service';

@Component({
  selector: 'app-justificar-pendiente',
  templateUrl: './justificar-pendiente.component.html',
  styleUrls: ['./justificar-pendiente.component.scss']
})
export class JustificarPendienteComponent implements OnInit {
    justificacion: any = {};
    observacion: string = '';

    constructor(
        public dialogRef: MatDialogRef<JustificarPendienteComponent>,
        @Inject(MAT_DIALOG_DATA) public pedido: any,
        private service: SeparacionProductosService,
        private _snackBar: SnackBarService,
        public dialog: NgDialogAnimationService,
    ) { }

    ngOnInit(): void {
    }

    /**
      * +Descripcion: asgina un valor a una variable de la clase, (usualmente se usa en onchange para campos difrerentes a inputs)
      * @param {campo} string : nombre de la variable a la cual se le va a asignar el valor
      * @param {event} event : el evento para poder obtener el valor
      * @param {padre} string : en caso de que le variable este dentro de un objecto en este cmapo se envia el nombre del objeto
      * @returns {void}
    */
    asignar(campo:string, $event, padre = undefined){
        if(padre) this[padre][campo] = $event;
        else this[campo] = $event;
    }

    async justificarPendiente(){
        if(this.justificacion?.descripcion){
            console.log('producto :::::::::::::::::::::::', this.pedido.temporal);
            let response = await this.service.post('justificacionPendientes', {
                observacionSeparador: this.observacion,
                justificacionSeparador: this.justificacion.descripcion,
                docTmpId: this.pedido?.temporal?.documento_temporal_id || '',
                codigoProducto: this.pedido?.producto?.codigo_producto,
                cantidadPendiente: this.pedido?.producto?.cantidad_pendiente,
                existencia: this.pedido.disponibilidad.stock,
            })
            if(this._snackBar.valError(response)) return false;
            this._snackBar.open('Se ha asignado correctamente la justificacion');
            this.dialogRef.close(false);
        }
    }

}
