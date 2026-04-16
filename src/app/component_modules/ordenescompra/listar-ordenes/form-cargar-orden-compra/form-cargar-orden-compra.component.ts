import { Component, Inject} from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import {MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA} from '@angular/material/legacy-dialog';
import { MatSnackBar } from '@angular/material/snack-bar'; //Angular 15
//import { MatLegacySnackBar as MatSnackBar } from '@angular/material/legacy-snack-bar';
import { DialogConfirmComponent } from './dialog-confirm/dialog-confirm.component';
import { OrdenesCompraService } from '../../../../services/ordenescompra/ordenesCompra.service';
import upload from '../../../../helpers_g/global'
import * as XLSX from 'xlsx';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';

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
    _width = "100%";
    config = { ctrl: this };
    valueBodegas: any
    listaBodegas: any = []


    constructor(
        public dialogRef: MatDialogRef<FormCargaOrdenCompra>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        // private _snackBar: MatSnackBar,
        private OrdenesCompraService:OrdenesCompraService,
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
            console.log(res);
          } else {
            console.log(res);
          }
        });

        const duplicados = this.validarDuplicados(this.data);

        console.log("duplicados ---------------------- ", duplicados);


        if (duplicados.length > 0) {
          this._snackBar.open('Hay productos duplicados validar el archivo de cargue','e')
          this.cancelClick()
        } else {
          this._snackBar.open('Todo correcto con el archivo de cargue')
        }
      }
      reader.readAsBinaryString(target.files[0]);

    }

    validarDuplicados(data: any[][]): string[] {
      const productosDuplicados: string[] = [];
      const codigosSet = new Set<string>();

      for (let i = 1; i < data.length; i++) {
        const codigoProducto = data[i][2]; // índice 2: codigo_producto

        if (codigosSet.has(codigoProducto)) {
          // Si ya existe, agregarlo al arreglo de duplicados
          if (!productosDuplicados.includes(codigoProducto)) {
            productosDuplicados.push(codigoProducto);
          }
        } else {
          // Si no existe, agregarlo al set
          codigosSet.add(codigoProducto);
        }
      }

      return productosDuplicados;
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
    cancelClick() {
        this.dialogRef.close();
    }

    //Cierra ventana y envia los datos ajustados
    async aceptClick(event) {

      console.log("valueBodegas >>>> ", this.valueBodegas);

      let infoExcel: any[] = [];

      this.cabecera = this.data[0]
      this.data.shift()
      this.OrdenesCompraService.comunicacionesService.showLoader();
      for (let index = 0; index < this.data.length; index++) {

        let info = this.data[index]

        if ((this.data[index]).length > 0) {
          infoExcel.push({unidad_negocio: info[0],
            codigo_proveedor: info[1],
            codigo_producto: info[2],
            cantidad: info[3],
            costo: info[4],
            observacion: info[5]})
        }
      }

      console.log("this.cabecera >>>>>> ", this.cabecera);
      console.log("infoExcel >>>>>> ", infoExcel);
      if ( this.valueBodegas == undefined || this.valueBodegas.length ==0) {
        this._snackBar.open("por favor seleccione el destino", 'w');
        return;
      }

      let parametros ={
        cabecera: this.cabecera,
        datos: infoExcel,
        tercero:  this.valueBodegas,
        empresa_id: JSON.parse(localStorage.getItem("data")).empresa_id,
        usuario_id: JSON.parse(localStorage.getItem("usuario")).rol.usuario_id
      }

      const subirArchivoOrdenes = await this.OrdenesCompraService.subirArchivoOrdenes(parametros)
      this.OrdenesCompraService.comunicacionesService.hideLoader()

      if (subirArchivoOrdenes.error == false) {
        this._snackBar.open("Se cargo correctamente la platilla de Excel!", "s")
      }

      if(this._snackBar.valError(subirArchivoOrdenes)) return;

      setTimeout(() => {
        this.dialogRef.close();
      }, 2000);

    }

    asignar(model: string, event: any) {
      console.log(`asignar: \n model: ${model} \n event: ${event} `);
      this[model] = event;
    }

    async listarBodegas(obj) {
      this.OrdenesCompraService.comunicacionesService.showLoader()
      let result = await this.OrdenesCompraService.get('listarBodegas', { obj })
      this.OrdenesCompraService.comunicacionesService.hideLoader()
      if (this._snackBar.valError(result)) return []
      result.payload.forEach(element => {
          element.descripcion = element.nombre_tercero + " - " + element.direccion
          element.id = element.tercero_id
          element.tipoIdTercero = element.tipo_id_tercero
      });
      return this.listaBodegas = result.payload
  }
}
