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
    selector: 'app-subir-documentos',
    templateUrl: './subir-documentos.component.html',
    styleUrls: ['./subir-documentos.component.scss']
})
export class SubirDocumentosComponent implements OnInit {
    @ViewChild('fileInput') fileInput: ElementRef<HTMLInputElement>;

    //--------------------------Variables y Constructor--------------------------//

    public files: any[] = [];
    docs: { boucher: File | null; derechos: File | null; formula: File | null; otro: File | null } = {
        boucher: null,
        derechos: null,
        formula: null,
        otro: null,
    };
    respuestaUpload: any;

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        private TrazabilidadPendientesService: TrazabilidadPendientesService,
        private dialogRef: MatDialogRef<SubirDocumentosComponent>,
        public dialog: MatDialog,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public texto: Texto,
    ) { }


    //---------------------------------Funciones---------------------------------//

    get puedeSubir(): boolean {
        return !!this.docs.boucher || !!this.docs.derechos || !!this.docs.formula || !!this.docs.otro;
    }

    nombreRepetido(fileName: string, keyActual: string) {
        const name = (fileName || '').trim().toLowerCase();

        return Object.entries(this.docs).some(([key, f]) => {
            if (key === keyActual) return false;
            return !!f && f.name.trim().toLowerCase() === name;
        });
    }


    onSelect(key: string, event: Event) {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0] ?? null;

        if (!file) {
            input.value = '';
            return;
        }

        if (file.type !== 'application/pdf') {
            alert('Solo se permiten archivos PDF');
            input.value = '';
            return;
        }

        if (this.nombreRepetido(file.name, key)) {
            this._snackBar.open('Ya cargaste un documento con ese mismo nombre', 'w');
            input.value = '';
            return;
        }

        this.docs[key] = file;

        // Reset del input para permitir volver a subir el mismo archivo
        input.value = '';
    }


    onDrop(key: string, files: any) {
        const file =
            files instanceof FileList ? files.item(0) : files?.[0] ?? null;

        if (!file) return;

        if (file.type !== 'application/pdf') {
            alert('Solo se permiten archivos PDF');
            return;
        }

        if (this.nombreRepetido(file.name, key)) {
            this._snackBar.open('Ya cargaste un documento con ese mismo nombre', 'w');
            return;
        }

        this.docs[key] = file;

        // Reset del input asociado
        const input = document.getElementById(`file_${key}`) as HTMLInputElement | null;
        if (input) input.value = '';
    }

    remove(key: string, input?: HTMLInputElement) {
        this.docs[key] = null;

        if (input) {
            input.value = '';
        }
    }

    onChange(tipo, fileList: any) {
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

    openConfirmDialog(pIndex) {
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


    convertirABase64(file: File): Promise<string> {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = error => reject(error);
        });
    }

    confirmar() {

        if (!this.puedeSubir) {
            this._snackBar.open('Debe adjuntar por lo menos un archivo.', 'w');
            return;
        }

        this.dialogRef.close({
            success: true,
            files: this.docs
        });
    }

    onClose() {
        this.dialogRef.close({
            success: false,
            files: null
        });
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
