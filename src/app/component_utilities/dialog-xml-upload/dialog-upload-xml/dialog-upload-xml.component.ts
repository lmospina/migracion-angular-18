import { Component, Inject, Input} from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import {MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA} from '@angular/material/legacy-dialog';
import { MatSnackBar } from '@angular/material/snack-bar'; //Angular 15
//import { MatLegacySnackBar as MatSnackBar } from '@angular/material/legacy-snack-bar';    //Angular 14
import { DialogConfirmComponent } from './../../../component_modules/ordenescompra/listar-ordenes/form-cargar-orden-compra/dialog-confirm/dialog-confirm.component';
import upload from './../../../helpers_g/global'
import * as XLSX from 'xlsx';
import { SnackBarService } from './../../../services/snackBar/snack-bar.service';

type AOA = any[][];

@Component({
  selector: 'app-dialog-upload-xml',
  templateUrl: './dialog-upload-xml.component.html',
  styleUrls: ['./dialog-upload-xml.component.scss']
})
export class DialogUploadXmlComponent {

    @Input() metodo: any = null;
    @Input() ctrl: any;
    @Input() title: any = "Subir Archivo Plano";
    @Input() descripcion: any;

    public files: any[] = [];
    disableButton: boolean = true;
    fileContent: any;
    respuestaUpload: any;
    cabecera: any
    prb: any
    data:any = null;


    constructor(
        public dialogRef: MatDialogRef<DialogUploadXmlComponent>,
        @Inject(MAT_DIALOG_DATA) public info: any,
        public dialog: MatDialog,
        private _snackBar: SnackBarService)
      { }

    onChange(fileList: any){

      let file;
      this.respuestaUpload = upload.fileList(fileList, 'xml')

      if (this.respuestaUpload.valida == 1) {
        this.files = this.respuestaUpload.files;
        file = this.files[0];
        this.validarDatos();
      }else{
        this.files = this.respuestaUpload.files;
        this._snackBar.open("Solo se permiten archivos .xml", 'w');
      }

      const target: DataTransfer = <DataTransfer>fileList.target;

      const reader: FileReader = new FileReader();

      console.log("FileReader ------------------ ", reader);

      reader.onloadend = (e: any) => {

        const bstr: string = e.target.result;

      //   const wb: XLSX.WorkBook = XLSX.read(bstr, { type: 'binary' });

      //   const wsname: string = wb.SheetNames[0];
      //   const ws: XLSX.WorkSheet = wb.Sheets[wsname];

      //   this.data = <AOA>XLSX.utils.sheet_to_json(ws, { header: 1 });
      //   console.log('data:', this.data);
      //   this.data.map((res) => {
      //     if (res[0] === 'no') {
      //       console.log(res[0]);
      //     } else {
      //       console.log(res[0]);
      //     }
      //   });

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
          this._snackBar.open("Solo se permiten archivos .xml", 'w');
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
        this.dialogRef.close();
    }


    //Cierra ventana y envia los datos ajustados
    async aceptClick(event) {
        console.log('data <>========================>', this.data);
        if(!this.disableButton){
            this.disableButton = true;
            let stop = false;
            //SE define para en caso de que no quiera que se cierre el modal
            let close = true;
            //cabecera
            let data = [...this.data];
            let keys = data[0];
            //validacion cabecerta sena
            this.info.columnas.forEach(item => {
                let columna = keys.find( text => text == item );
                if(!columna){
                    this._snackBar.open(`No se identifico la columna '${item}'`, 'e');
                    stop = true;
                    return false;
                }
            })
            if(stop)
                return false;

            //Esto es para convertir cada posicion a un objeto con propiedad y valor
            data.shift()
            const obj = data.map((item) => {
                const object = {};
                keys.forEach((key, index) => (object[key] = item.at(index)));
                return object;
            });
            data = obj;


            //Ejecuta la funcion envidada
            let response: any = await this.metodo.apply(this.ctrl, [data]);
            console.log('response ::::::::::::::::::', response);

            //Valida si retornaron un boolean indicando si se cierra el modal o la propiedad cloese dentro del objeto
            if(typeof response == 'boolean')
                close = response;
            else if(typeof response == 'object' && 'close' in response)
                close = response.close;


            if(close){
                setTimeout(() => {
                    this.dialogRef.close({info: this.info, response, file: data});
                }, 2000);
            }
            this.disableButton = false;
        }

    }

}
