/**
 * Componente desarrollado por Erick Herrera.
 * Permite cargar un archivo Excel, convertirlo a JSON y copiar los datos al portapapeles.
 * Soporta selección de archivo y funcionalidad de arrastrar y soltar.
*/

import { Component } from '@angular/core';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-convertir-json',
  templateUrl: './convertir-json.component.html',
  styleUrls: ['./convertir-json.component.scss']
})
export class ConvertirJsonComponent {
  
  isDragOver: boolean = false; // Indica si el área de carga está activa cuando se arrastra un archivo sobre ella
  jsonData: any = []; // Permite tanto un array como un objeto
  selectedFileName: string = ''; // Nombre del archivo seleccionado
  isJsonTransformed: boolean = true;

  constructor(
    private snackBar: SnackBarService,
  ) { }

  /**
   * Maneja el evento de cambio de archivo.
   * Lee el archivo seleccionado y lo convierte en JSON.
   * @param event Evento de cambio de archivo o archivo arrastrado
   */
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
  
      // Configuración para mantener las columnas vacías y asignar null a valores faltantes
      this.jsonData = XLSX.utils.sheet_to_json(worksheet, {
        raw: true,
        defval: null, // Opción para que los valores vacíos sean null en lugar de eliminar la clave
      });
      this.isJsonTransformed = false;
    };
    
    reader.readAsArrayBuffer(file);
  }
  
  

  /**
   * Elimina el archivo seleccionado y limpia los datos JSON generados.
   */
  removeFile(): void {
    this.selectedFileName = '';
    this.jsonData = [];

    // Resetear el input de archivo para permitir subir el mismo archivo nuevamente
    const fileInput = document.getElementById('fileDropRef') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
    this.isJsonTransformed = true
  }  

  /**
   * Copia el JSON generado al portapapeles.
   */
  copyToClipboard(): void {
    const jsonText = JSON.stringify(this.jsonData, null, 2);
    const textarea = document.createElement('textarea');
    textarea.value = jsonText;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);

    // Muestra un mensaje de confirmación
    this.snackBar.open('JSON copiado al portapapeles', 's');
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


    descargarArchivoJson(): void {
        const data = JSON.stringify(this.jsonData, null, 2);
        const blob = new Blob([data], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'convertido';
        document.body.appendChild(a);
        a.click();

    
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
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

  /**
   * Ajusta el JSON para que tenga la estructura de un objeto con una clave que sea
   * "usuarios" o "medicamentos" y como valor el array de objetos que se encontraba
   * en el JSON original. Luego copia el JSON modificado al portapapeles.
   * @param type Tipo de clave a asignar al objeto. Puede ser "usuarios" o "medicamentos".
   */
  adjustJson(type: 'usuarios' | 'medicamentos'): void {
    if (!this.jsonData || this.jsonData.length === 0) return;
  
    // Si el JSON ya está transformado en un objeto, extraer el array
    if (typeof this.jsonData === 'object' && !Array.isArray(this.jsonData)) {
      const currentData = Object.values(this.jsonData)[0]; // Extrae el array actual
      this.jsonData = { [type]: currentData };
    } else {
      this.jsonData = { [type]: this.jsonData };
    }
    this.copyToClipboard();
  }
  
  
}
