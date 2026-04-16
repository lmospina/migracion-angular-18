import { Component, Inject, Input} from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
//import {MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA} from '@angular/material/legacy-dialog';
import { DialogConfirmComponent } from './../../../component_modules/ordenescompra/listar-ordenes/form-cargar-orden-compra/dialog-confirm/dialog-confirm.component';
import upload from './../../../helpers_g/global'
import { SnackBarService } from './../../../services/snackBar/snack-bar.service';

type AOA = any[][];

@Component({
  selector: 'app-dialog-upload-file',
  templateUrl: './dialog-upload-file.component.html',
  styleUrls: ['./dialog-upload-file.component.scss']
})
export class DialogUploadFileComponent {

    @Input() metodo: any = null;
    @Input() ctrl: any;
    @Input() title: any = "Subir Archivo";
    @Input() descripcion: any;

    public files: any[] = [];
    disableButton: boolean = true;
    fileContent: any;
    respuestaUpload: any;
    cabecera: any
    data:any = null;


    constructor(
      public dialogRef: MatDialogRef<DialogUploadFileComponent>,
      @Inject(MAT_DIALOG_DATA) public info: any,
      public dialog: MatDialog,
      private _snackBar: SnackBarService)
    { }

    onChange(fileList: any){
      let file;
      this.respuestaUpload = upload.fileList(fileList, null)
      this.files = this.respuestaUpload.files;
      file = this.files[0];
      this.data = this.files
      this.validarDatos();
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

    ngOnInit(){}

    //Cierra ventana sin hacer ningun cambio
    async cancelClick() {
      this.dialogRef.close();
    }


    //Cierra ventana y envia los datos ajustados
    async aceptClick(event) {
      console.log('data <>========================>', this.data)
      if(!this.disableButton){
        this.disableButton = true
        //Ejecuta la funcion envidada
        let response: any = await this.metodo.apply(this.ctrl, [this.data]);
        // console.log('response ::::::::::::::::::', response);
        this.disableButton = false;
      }
      this.dialogRef.close();
    }

}
