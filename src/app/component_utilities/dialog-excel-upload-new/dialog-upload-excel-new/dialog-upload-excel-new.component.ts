/**
 * Componente desarrollado por Erick Herrera.
 * Permite cargar un archivo Excel, y obtener las informacion para utilizar una funcion en el componente
 * Soporta selección de archivo y funcionalidad de arrastrar y soltar.
*/

import { Component, ElementRef, Inject, Input, ViewChild} from '@angular/core';
import {MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA} from '@angular/material/legacy-dialog';
import { DialogConfirmComponent } from './../../../component_modules/ordenescompra/listar-ordenes/form-cargar-orden-compra/dialog-confirm/dialog-confirm.component';
import * as XLSX from 'xlsx';
import { SnackBarService } from './../../../services/snackBar/snack-bar.service';
import ComunicacionesService from './../../../services/comunicaciones.service';

type AOA = any[][];

@Component({
  selector: 'app-dialog-upload-excel-new',
  templateUrl: './dialog-upload-excel-new.component.html',
  styleUrls: ['./dialog-upload-excel-new.component.scss']
})
export class DialogUploadExcelNewComponent {

    @Input() metodo: any = null;
    @Input() ctrl: any;
    @Input() title: any = "Subir Archivo Plano";
    @Input() descripcion: any;
    @Input() infoAdicional: any;
    @Input() adicional: any;

    public files: any[] = [];
    disableButton: boolean = true;
    fileContent: any;
    respuestaUpload: any;
    cabecera: any
    data:any = null;
    // adicional: any = {};

    selectedFileName: string = ''
    isDragOver: boolean = false
    headers: any
    @ViewChild('fileDropRef') fileInput!: ElementRef<HTMLInputElement>;


    constructor(
        public dialogRef: MatDialogRef<DialogUploadExcelNewComponent>,
        @Inject(MAT_DIALOG_DATA) public info: any,
        // private _snackBar: MatSnackBar,
        public dialog: MatDialog,
        public cService: ComunicacionesService,
        private _snackBar: SnackBarService)
    { }

    onChange(event: any): void {
        const file = event.target.files ? event.target.files[0] : event[0];
        if (!file) return;
      
        this.selectedFileName = file.name;
        const reader: FileReader = new FileReader();
      
        reader.onload = (e: any) => {
            const arrayBuffer: ArrayBuffer = e.target.result;
            const workbook: XLSX.WorkBook = XLSX.read(arrayBuffer, { type: 'array' });
        
            const worksheetName: string = workbook.SheetNames[0];
            const worksheet: XLSX.WorkSheet = workbook.Sheets[worksheetName];
        
            // Convertir a arreglo de arreglos (AOA)
            const rawData = <AOA>XLSX.utils.sheet_to_json(worksheet, { header: 1 });
            this.data = rawData.filter(row => {
                // row.some() devuelve true si al menos una celda cumple la condición
                return row.some(cell => cell !== null && cell !== undefined && cell !== '');
            });
        
            // Convertir los encabezados a minúsculas y limpiar espacios
            this.data[0] = this.data[0].map((cell: any) =>
                typeof cell === 'string' ? cell.toLowerCase().trim() : cell
            );
        
            // Guardar archivo
            this.files = [file];
        
            // Validar datos después de cargar el archivo
            this.validarDatos();
        
            const headers = this.data[0] || [];
            this.headers = headers;
        
            // Lista fija de columnas que representan tiempo
            const camposTiempo = [
                'tiempo_manejo',
                'hora_llegada',
                'hora_salida',
                'tiempo_trabajo'
            ];
        
            // Identificar índices de columnas de tiempo según encabezado exacto
            const timeColumnIndexes = headers.reduce((indexes, header, idx) => {
                if (typeof header === 'string' && camposTiempo.includes(header)) {
                    indexes.push(idx);
                }
                return indexes;
            }, [] as number[]);
        
          // Procesar filas
            for (let i = 1; i < this.data.length; i++) {
                const row = this.data[i];
        
                for (let j = 0; j < headers.length; j++) {
                    let value = row[j];
            
                    // Convertir número a hora si es una columna de tiempo
                    if (timeColumnIndexes.includes(j) && typeof value === 'number') {
                        row[j] = this.convertExcelTimeToString(value);
                    }
            
                    // Reemplazar vacío o undefined con null
                    if (value === undefined || value === '') {
                        row[j] = null;
                    }
                }
        
                // Completar la fila si tiene menos columnas
                while (row.length < headers.length) {
                    row.push(null);
                }
            }
      
            console.log("this.headers:", this.headers);
            console.log("this.data:", this.data);
        };
      
        reader.readAsArrayBuffer(file);
    }
      
    /**
     * Limpia el archivo seleccionado y los datos del Excel cargados. Limpia
     * el input de archivo para permitir subir el mismo archivo nuevamente.
     * Actualiza el estado del botón de subir.
     */
    removeFile(): void {
        this.selectedFileName = '';
        this.data = []; // Limpiamos el array de arrays que contiene los datos del Excel
        this.files = []; // Limpiamos el arreglo de archivos cargados
      
        // Restablece el input de archivo para permitir volver a subir el mismo archivo
        if (this.fileInput) {
          this.fileInput.nativeElement.value = '';
        }
      
        this.validarDatos(); // Actualiza el estado del botón según si hay archivos o no
    }

    /**
     * Dispara el evento de selección de archivo cuando el usuario hace clic en el área de carga.
     */
    triggerFileInput(): void {
        document.getElementById('fileDropRef')?.click();
    }
      
    /**
     * Maneja el evento cuando un archivo se arrastra sobre el área de carga.
     * @param event Evento de arrastre
     */
    onDragOver(event: DragEvent): void {
        event.preventDefault();
        event.stopPropagation();
        this.isDragOver = true; // Activa el resaltado del área de carga
    }
    
    /**
     * Maneja el evento cuando un archivo deja de estar sobre el área de carga.
     * @param event Evento de arrastre
     */
    onDragLeave(event: DragEvent): void {
        event.preventDefault();
        event.stopPropagation();
        this.isDragOver = false; // Quita el resaltado del área de carga
    }

    /**
     * Maneja el evento cuando se suelta un archivo en el área de carga.
     * @param event Evento de soltar archivo
     */
    onDrop(event: DragEvent): void {
        event.preventDefault();
        event.stopPropagation();
        this.isDragOver = false; // Quita el resaltado después de soltar

        if (event.dataTransfer && event.dataTransfer.files.length > 0) {
            const file = event.dataTransfer.files[0]; 
            this.onChange({ target: { files: [file] } });
        }
    }

    validarDatos(){
        this.disableButton = (this.files.length == 0) ? true : false;
    }


    /**
     * Convierte un número de tipo Excel time en un string con formato "HH:mm".
     * Un número de tipo Excel time es un valor entre 0 y 1, que representa una hora del día.
     * @param time Número de tipo Excel time
     * @returns String con formato "HH:mm" que representa la hora pasada como parámetro
     */
    convertExcelTimeToString(time: number): string {
        if (typeof time !== 'number') return '';
        const totalMinutes = Math.round(time * 24 * 60);
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;
        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    }
    // ----------------------------------------------------- OLD
  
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

    
  
    ngOnInit(){}

    //Cierra ventana sin hacer ningun cambio
    async cancelClick() {
        this.dialogRef.close();
    }
  
  
    /**
     * Cierra ventana y envia los datos ajustados
     * Verifica si el botón está habilitado (para evitar múltiples clics)
     * Valida que todas las columnas requeridas estén presentes en los headers
     * Convierte cada fila en un objeto, con los headers como clave
     * Prepara los datos para enviarlos al método
     * Llama al método dinámico que fue pasado a este componente
     * Verifica si se debe cerrar el modal según la respuesta
     * Si se debe cerrar, lo hace después de un pequeño delay
     * @param event Evento de clic en el botón
     */
    async aceptClick(event) {
        // Verifica si el botón está habilitado (para evitar múltiples clics)
        if (!this.disableButton) {
            this.disableButton = true; // Desactiva el botón temporalmente
            let stop = false; // Bandera para detener el proceso si hay un error
            let close = true; // Bandera para saber si se debe cerrar el modal
            let data = [...this.data]; // Clona el arreglo de datos
            let keys = data[0]; // Obtiene los encabezados (cabecera)
    
            // Valida que todas las columnas requeridas estén presentes en los headers
            this.info.columnas.forEach(item => {
                let columna = keys.find(text => text == item);
                if (!columna) {
                    this._snackBar.open(`No se identifico la columna '${item}'`, 'e'); // Muestra error
                    stop = true; // Detiene el proceso
                    return false; // Sale del forEach
                }
            });
    
            if (stop) return false; // Si hay error en columnas, detiene ejecución
    
            data.shift(); // Elimina la primera fila (encabezados)
    
            // Convierte cada fila en un objeto, con los headers como clave
            const obj = data.flatMap((item) => {
                if (item.length) {
                    const object = {};
                    keys.forEach((key, index) => (object[key] = item.at(index)));
                    return [object]; // Devuelve objeto en array para usar flatMap
                } else {
                    return []; // Si la fila está vacía, no devuelve nada
                }
            });
    
            data = obj; // Actualiza `data` con los objetos generados
    
            // Prepara los datos para enviarlos al método
            let resp = [data];
            console.log('this.infoAdicional ::::::::::::::::::::::::::', this.infoAdicional);
            if (this.infoAdicional) resp.push(this.adicional); // Si hay info extra, la agrega
    
            this.cService.showLoader(); // Muestra cargando
    
            // Llama al método dinámico que fue pasado a este componente
            let response: any = await this.metodo.apply(this.ctrl, resp);
    
            this.cService.hideLoader(); // Oculta cargando
    
            // Verifica si se debe cerrar el modal según la respuesta
            if(typeof response == 'boolean')
                close = response;
            else if(typeof response == 'object' && 'close' in response)
                close = response.close;
    
            // Si se debe cerrar, lo hace después de un pequeño delay
            if (close) {
                setTimeout(() => {
                    this.dialogRef.close({
                        info: this.info + ', valide el plano o cantacte a soporte',
                        response,
                        file: data
                    });
                }, 1000);
            }
            this.disableButton = false;
        }
    }
    
    asignar(campo:string, $event, padre = undefined){
        if(padre)
            this[padre][campo] = $event;
        else
            this[campo] = $event;
    }

}
