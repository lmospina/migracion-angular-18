import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { TemperaturasService } from '../../../services/temperaturas/temperaturas.service';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import { format } from 'date-fns';
// import { firstValueFrom } from 'rxjs';
import { ChangeDetectorRef } from '@angular/core';

@Component({
    selector: 'app-modal-registrar-temperatura',
    templateUrl: './modal-registrar-temperatura.component.html',
    styleUrls: ['./modal-registrar-temperatura.component.scss'],
})
export class ModalRegistrarTemperaturaComponent implements OnInit {
    neveras: any[] = [];

    // CAMPOS DEL FORMULARIO
    id_nevera!: number;
    temperatura!: number;
    humedad!: number;
    fecha_hora:any =  format(new Date(), "yyyy-MM-dd'T'HH:mm");
    observaciones: string = '';

    constructor(
        private dialogRef: MatDialogRef<ModalRegistrarTemperaturaComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private srvc: TemperaturasService,
        private _snackBar: SnackBarService,
        private cdr: ChangeDetectorRef
    ) {}

    async ngOnInit() {
        this.listarNeveras();
        if (this.data && this.data.nevera) {
            this.id_nevera = this.data.nevera.id_nevera;
        }
    }

    async listarNeveras(){
        const resp = await this.srvc.get('listarNeveras', {});
        if(this._snackBar.valError(resp)) return;
        this.neveras = resp.payload;
    }

    guardar() {
        // Validaciones
        if (
            this.id_nevera == null ||
            this.temperatura == null ||
            this.humedad == null
        ) {
            this._snackBar.open('Todos los campos son obligatorios', 'e');
            return;
        }

        const payload = {
            id_nevera: this.id_nevera,
            temperatura: this.temperatura,
            humedad: this.humedad,
            observaciones: this.observaciones || '',
            fecha_hora: this.fecha_hora
        };

        console.log('📤 Payload a enviar al backend:', payload);

        this.dialogRef.close(payload);
    }
}
