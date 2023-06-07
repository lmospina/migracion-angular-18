import { Component, Inject, Input} from '@angular/core';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DialogConfirmComponent } from './../../component_modules/ordenescompra/listar-ordenes/form-cargar-orden-compra/dialog-confirm/dialog-confirm.component';
import upload from './../../helpers_g/global'
import * as XLSX from 'xlsx';
import { SnackBarService } from './../../services/snackBar/snack-bar.service';

type AOA = any[][];

@Component({
  selector: 'app-dialog-upload-excel',
  templateUrl: './dialog-upload-excel.component.html',
  styleUrls: ['./dialog-upload-excel.component.scss']
})
export class DialogUploadExcelComponent {

    @Input() metodo: any = null;
    @Input() ctrl: any;
    @Input() title: any = "Subir Archivo Plano";
    @Input() conCabecera: boolean = true;

    public files: any[] = [];
    disableButton: boolean = true;
    fileContent: any;
    respuestaUpload: any;
    cabecera: any
    prb: any


    constructor(
        public dialogRef: MatDialogRef<DialogUploadExcelComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        // private _snackBar: MatSnackBar,
        public dialog: MatDialog,
        private _snackBar: SnackBarService)
      { }



    onChange(fileList: any){

      let file;
      this.respuestaUpload = upload.fileList(fileList, 'xls')

      if (this.respuestaUpload.valida == 1) {
        this.files = this.respuestaUpload.files;
        file = this.files[0];
        this.validarDatos();
      }else{
        this.files = this.respuestaUpload.files;
        this._snackBar.open("Solo se permiten archivos .xls", 'w');
      }

      const target: DataTransfer = <DataTransfer>fileList.target;

      const reader: FileReader = new FileReader();

      reader.onloadend = (e: any) => {

        const bstr: string = e.target.result;
        const wb: XLSX.WorkBook = XLSX.read(bstr, { type: 'binary' });

        const wsname: string = wb.SheetNames[0];
        const ws: XLSX.WorkSheet = wb.Sheets[wsname];

        this.data = <AOA>XLSX.utils.sheet_to_json(ws, { header: 1 });
        console.log('data:', this.data);
        this.data.map((res) => {
          if (res[0] === 'no') {
            console.log(res[0]);
          } else {
            console.log(res[0]);
          }
        });

      }
      reader.readAsBinaryString(target.files[0]);

    }

    validaCargueArchivo(fileList, formato){

      let file: any;

      if (fileList.length == undefined ) {
        file = fileList.target.files;
      }else{
        file = fileList;
      }

      if (fileList.length != 0 || fileList.length == undefined) {
        this.files = Object.keys(file).map(key => file[key]);
        let extension = this.files[0].name.split('.').pop();
        if (extension == formato) {
          this.validarDatos();
        }else{
          this.files = [];
          this._snackBar.open("Solo se permiten archivos .xls", 'w');
        }
      }else{
        this._snackBar.open("No se selecciono ningun archivo", 'w');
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

    ngOnInit(){}

    //Cierra ventana sin hacer ningun cambio
    async cancelClick() {
        console.log('data <>========================>', this.metodo);
        // this.dialogRef.close();
    }

    //Cierra ventana y envia los datos ajustados
    async aceptClick(event) {
        console.log('data <>========================>', this.data);
        if(this.conCabecera) {
            let keys = this.data[0];
            this.data.shift()
            const obj = this.data.map((item) => {
                const object = {};
                keys.forEach((key, index) => (object[key] = item.at(index)));
                return object;
            });
            this.data = obj;
        }

        this.data = await this.metodo.apply(this.ctrl, [this.data]);
        // setTimeout(() => {
        //     this.dialogRef.close();
        // }, 2000);
    }

}
