import { Component, Inject} from '@angular/core';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DialogConfirmComponent } from './dialog-confirm/dialog-confirm.component';
import { OrdenesCompraService } from '../../../../services/ordenescompra/ordenesCompra.service';
import upload from '../../../../helpers_g/global'
import * as XLSX from 'xlsx';

type AOA = any[][];

@Component({
    selector: 'app-form-cargar-orden-compra',
    templateUrl: './form-cargar-orden-compra.component.html',
    styleUrls: ['./form-cargar-orden-compra.component.scss']
})

export class FormCargaOrdenCompra{

    public files: any[] = [];
    disableButton: boolean = true;
    fileContent: any;
    respuestaUpload: any;
    cabecera: any
    prb: any
    

    constructor(
        public dialogRef: MatDialogRef<FormCargaOrdenCompra>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private _snackBar: MatSnackBar,
        private OrdenesCompraService:OrdenesCompraService,
        public dialog: MatDialog)  { }


    // onFileChange(fileList: any){
      
    //   // const target: DataTransfer = <DataTransfer>fileList.target;
    //   let fileReader: FileReader = new FileReader();
    //   // console.log("onFileChange -------------------- ", fileReader);

    //   fileReader.onloadend = (e: any) =>{
    //     console.log("onFileChange -------------------- ", e);
    //   }

      
    //   let pFileList = fileList.target.files[0]
      
    //   if (pFileList.length != 0) {
    //     this.files = Object.keys(pFileList).map(key => pFileList[key]);      
    //     let extension = this.files[0].name.split('.').pop();
    //     if (extension == 'xls') {
    //       this.validarDatos();
    //     }else{
    //       this.files = [];
    //       this._snackBar.open("Solo se permiten archivos .xls", 'Cerrar', {
    //         duration: 5000,
    //       });
    //     }
    //   }else{
    //     this._snackBar.open("No se selecciono ningun archivo", 'Cerrar', {
    //       duration: 5000,
    //     });
    //   }
      
    // }

    onChange(fileList: any){

      let file;
      this.respuestaUpload = upload.fileList(fileList, 'xls')
      
      if (this.respuestaUpload.valida == 1) {
        this.files = this.respuestaUpload.files;
        file = this.files[0];
        this.validarDatos();
      }else{
        this.files = this.respuestaUpload.files;
        this._snackBar.open("Solo se permiten archivos .xls", 'Cerrar', {
          duration: 5000,
        });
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
          this._snackBar.open("Solo se permiten archivos .xls", 'Cerrar', {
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
      console.log("deleteFile -------------- ",this.files );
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
      // console.log("excel.string(50) --- ",excel.string(50));
      
    }

    //Cierra ventana sin hacer ningun cambio
    cancelClick() {
        this.dialogRef.close();
    }

    //Cierra ventana y envia los datos ajustados
    async aceptClick(event) {
      

      let infoExcel: any[] = [];
      // var obj = JSON.parse(json);

      var list = {
        'datos' :[]
      };

      this.cabecera = this.data[0]
      console.log("this.cabecera ------------ ", this.cabecera);
      
      
      this.data.shift()
      
      for (let index = 0; index < this.data.length; index++) {

        let info = this.data[index]

        infoExcel.push({unidad_negocio: info[0],
          codigo_proveedor: info[1],
          codigo_producto: info[2],
          cantidad: info[3],
          costo: info[4],
          observacion: info[5]})
      }



      // let prb = JSON.parse(this.data);
      let prb = {};

      // prb.datos=

      var json = JSON.stringify(list); // aqui tienes la lista de objetos en Json
      var obj = JSON.parse(json); //Parsea el Json al objeto anterior.

      console.log("prb --------------1 ",obj);

      console.log("JSON.parse(localStorage.getItem()) ------- ", JSON.parse(localStorage.getItem("usuario")).rol);

      // let usuario_id = JSON.parse(localStorage.getItem("usuario")).rol.usuario_id;
      // let empresa_id = JSON.parse(localStorage.getItem("data")).rol.empresa_id;
      // let bodega_id = JSON.parse(localStorage.getItem("data")).rol.bodega_id;
      // let centro_utilidad_id = JSON.parse(localStorage.getItem("data")).rol.centro_utilidad_id;
      // let bodega_id = JSON.parse(localStorage.getItem("data")).rol.bodega_id;
      let parametros ={
        // datos: JSON.stringify(infoExcel),
        // datos: Object.assign({}, infoExcel),
        cabecera: this.cabecera,
        datos: infoExcel,
        empresa_id: JSON.parse(localStorage.getItem("data")).empresa_id,
        usuario_id: JSON.parse(localStorage.getItem("usuario")).rol.usuario_id
      }

      console.log("infoExcel ---------------------- ", infoExcel);
      
      
      const subirArchivoOrdenes = await this.OrdenesCompraService.subirArchivoOrdenes(parametros)
    }
}