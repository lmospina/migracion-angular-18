import { Component, OnInit, Inject, ViewChild, ElementRef } from '@angular/core';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import ComunicacionesService from '../../../services/comunicaciones.service';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialog } from '@angular/material/dialog';    //Angular 15
//import { MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef } from '@angular/material/legacy-dialog';
import { MatToolbarModule } from '@angular/material/toolbar';
import Tabla from '../../../helpers_g/tabla';
import Texto from '../../../helpers_g/texto';
import upload from 'src/app/helpers_g/global';
import { DialogConfirmComponent } from 'src/app/component_modules/ordenescompra/listar-ordenes/form-cargar-orden-compra/dialog-confirm/dialog-confirm.component';

const MAX_SIZE_MB = 3;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

@Component({
    selector: 'app-subir-documentos',
    templateUrl: './subir-documentos.component.html',
    styleUrls: ['./subir-documentos.component.scss']
})
export class SubirDocumentosComponent implements OnInit {
    @ViewChild('fileInput') fileInput: ElementRef<HTMLInputElement>;

    //--------------------------Variables y Constructor--------------------------//

    public files: any[] = [];
    docs: { otro: File | null } = {
        otro: null,
    };
    respuestaUpload: any;

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        private dialogRef: MatDialogRef<SubirDocumentosComponent>,
        public dialog: MatDialog,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public texto: Texto,
    ) { }

    get puedeSubir(): boolean {
        return !!this.docs.otro;
    }

    onSelect(key: string, event: Event) {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0] ?? null;

        console.log('Archivo seleccionado:', file?.name, 'Tamaño:', file?.size, 'Límite:', MAX_SIZE_BYTES);

        if (!file) {
            input.value = '';
            return;
        }

        if (!this.esArchivoValido(file)) {
            input.value = '';
            return;
        }

        this.docs[key] = file;
        input.value = '';
    }

    onDrop(key: string, files: any) {
        const file = files instanceof FileList ? files.item(0) : files?.[0] ?? null;

        if (!file) return;
        if (!this.esArchivoValido(file)) return;
        this.docs[key] = file;
        const input = document.getElementById(`file_${key}`) as HTMLInputElement | null;
        if (input) input.value = '';
    }

    esArchivoValido(file: File): boolean {
        if (file.size > MAX_SIZE_BYTES) {
            this._snackBar.open(`El archivo no puede superar ${MAX_SIZE_MB} MB`, 'w');
            return false;
        }
        return true;
    }

    esImagen(file: File): boolean {
        return file?.type?.startsWith('image/') ?? false;
    }

    remove(key: string, input?: HTMLInputElement) {
        this.docs[key] = null;

        if (input) {
            input.value = '';
        }
    }

    onChange(tipo, fileList: any) {
        let file;
        this.respuestaUpload = upload.fileList(fileList, 'pdf|jpg|jpeg|png|webp');

        if (this.respuestaUpload.valida == 1) {
            this.files = this.respuestaUpload.files;
            file = this.files[0];
        } else {
            this.files = this.respuestaUpload.files;
            this._snackBar.open("Solo se permiten archivos .pdf .jpg .jpeg .png", 'w');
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

    resetFileInput() {
        if (this.fileInput) {
            this.fileInput.nativeElement.value = '';
        }
    }
}
