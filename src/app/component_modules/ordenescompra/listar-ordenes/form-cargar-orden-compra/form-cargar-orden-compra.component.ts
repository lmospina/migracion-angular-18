import { Component, Inject} from '@angular/core';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';
import {FormBuilder} from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DialogConfirmComponent } from './dialog-confirm/dialog-confirm.component';

@Component({
    selector: 'app-form-cargar-orden-compra',
    templateUrl: './form-cargar-orden-compra.component.html',
    styleUrls: ['./form-cargar-orden-compra.component.scss']
})

export class FormCargaOrdenCompra{

    public files: any[] = [];
    disableButton: boolean = true;

    constructor(
        public dialogRef: MatDialogRef<FormCargaOrdenCompra>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private _snackBar: MatSnackBar,
        public dialog: MatDialog,
        private _formBuilder: FormBuilder)  { }


    onFileChange(pFileList: File[]){
      if (pFileList.length != 0) {
        this.files = Object.keys(pFileList).map(key => pFileList[key]);      
        let extension = this.files[0].name.split('.').pop();
        if (extension == 'pdf') {
          this.validarDatos();
        }else{
          this.files = [];
          this._snackBar.open("Solo se permiten archivos .PDF", 'Cerrar', {
            duration: 5000,
          });
        }
      }else{
        this._snackBar.open("No se selecciono ningun archivo", 'Cerrar', {
          duration: 5000,
        });
      }
      
    }
  
    deleteFile(f){
      this.files = this.files.filter(function(w){ return w.name != f.name });
      this.disableButton = true;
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
          this.disableButton = true;
        }
      });
    }
  
    deleteFromArray(index) {      
      this.files.splice(index, 1);
    }

    validarDatos(){
      this.disableButton = (this.files.length == 0) ? true : false;
    }

    ngOnInit(){
        
    }

    //Cierra ventana sin hacer ningun cambio
    cancelClick(): void {
        this.dialogRef.close();
    }

    //Cierra ventana y envia los datos ajustados
    aceptClick():void {
        this.dialogRef.close();
    }
}