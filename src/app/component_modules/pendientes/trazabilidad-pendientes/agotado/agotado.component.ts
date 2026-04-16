import { Component, OnInit, Inject, ViewChild, ElementRef } from '@angular/core';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import ComunicacionesService from '../../../../services/comunicaciones.service';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef } from '@angular/material/legacy-dialog';
import Tabla from '../../../../helpers_g/tabla';
import Texto from '../../../../helpers_g/texto';
import upload from 'src/app/helpers_g/global';
import { DialogConfirmComponent } from 'src/app/component_modules/ordenescompra/listar-ordenes/form-cargar-orden-compra/dialog-confirm/dialog-confirm.component';
import { TrazabilidadPendientesService } from 'src/app/services/trazabilidadPendientes/trazabilidadPendientes.service';

@Component({
    selector: 'app-agotado',
    templateUrl: './agotado.component.html',
    styleUrls: ['./agotado.component.scss']
})
export class Agotado implements OnInit {
    @ViewChild('fileInput') fileInput: ElementRef<HTMLInputElement>;

    //--------------------------Variables y Constructor--------------------------//

    public files: any[] = [];
    respuestaUpload: any;

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        private TrazabilidadPendientesService: TrazabilidadPendientesService,
        private dialogRef: MatDialogRef<Agotado>,
        public dialog: MatDialog,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public texto: Texto,
    ) { }


    //---------------------------------Funciones---------------------------------//

    onChange(fileList: any) {
        let file;
        this.respuestaUpload = upload.fileList(fileList, 'pdf')

        if (this.respuestaUpload.valida == 1) {
            this.files = this.respuestaUpload.files;
            file = this.files[0];
        } else {
            this.files = this.respuestaUpload.files;
            this._snackBar.open("Solo se permiten archivos .pdf", 'w');
        }
        this.resetFileInput();
    }

    openConfirmDialog(pIndex): void {
        const dialogRef = this.dialog.open(DialogConfirmComponent, {
            panelClass: 'modal-xs'
        });
        dialogRef.componentInstance.fName = this.files[pIndex].name;
        dialogRef.componentInstance.fIndex = pIndex;
        dialogRef.afterClosed().subscribe(result => {
            if (result !== undefined) {
                this.deleteFromArray(result);
            }
        });
    }

    deleteFromArray(index) {
        this.files.splice(index, 1);
        this.resetFileInput();
    }

    async cargarArchivo() {

        if (!this.files || this.files.length === 0) {
            this._snackBar.open("No hay archivos para cargar", 'w');
            return;
        }

        const file = this.files[0];
        const archivoBase64File = await this.convertirABase64(file);

        let data = {
            pdfBase64: archivoBase64File,
            id: this.data.id_tramite_pendiente,
            codigo_medicamento: this.data.codigo_medicamento,
            formula_id: this.data.formula_id
        }

        var result = await this.TrazabilidadPendientesService.put('cargarArchivoAgotado',data, this.data.id_tramite_pendiente)

        if (this._snackBar.valError(result)) return;
        this._snackBar.open('Trámite guardado correctamente','s')
        this.dialogRef.close({ success: true });

    }

    convertirABase64(file: File): Promise<string> {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = error => reject(error);
        });
    }

    async aceptClick(event) {
        this.cargarArchivo()
    }

    async ngOnInit(): Promise<void> {

    }

    //-----------------------------------Tabla-----------------------------------//


    //---------------------------------Servicios---------------------------------//
    resetFileInput() {
        if (this.fileInput) {
          this.fileInput.nativeElement.value = '';
        }
      }
}
