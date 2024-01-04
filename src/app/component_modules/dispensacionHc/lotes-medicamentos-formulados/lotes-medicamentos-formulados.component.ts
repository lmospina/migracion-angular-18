import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import Tabla from 'src/app/helpers_g/tabla';
import { DispensarFormulangService } from 'src/app/services/dispensacionHc/dispensar-formula/dispensar-formulang.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';


@Component({
  selector: 'app-lotes-medicamentos-formulados',
  templateUrl: './lotes-medicamentos-formulados.component.html',
  styleUrls: ['./lotes-medicamentos-formulados.component.scss']
})
export class LotesMedicamentosFormuladosComponent implements OnInit {

  lotes:any ={};

  constructor(
    public tabla: Tabla,
    private service: DispensarFormulangService,
    private _snackBar: SnackBarService,
    @Inject(MAT_DIALOG_DATA) public data: any,

  ) { }

  async temporalLotes(row)
  {
    console.log("prueba!!!!!!!!!!!!   ", row);
    var obj = {
      evolucion:this.data.cabecera.evolucion_Id,
      detalle: row,
      codigoProducto:this.data.cabecera.codigo_medicamento,
      cantidadSolicitada:this.data.cabecera.cantidad_entrega,
    }
    let temporalLotes = await this.service.post('temporalLotes', obj);
    if (this._snackBar.valError(temporalLotes)) return;
    console.log("temporalLotes >>>> ", temporalLotes);
    if (temporalLotes.error == false) {
      this._snackBar.open(temporalLotes.payload.msg)
    }

  }

  async ngOnInit(): Promise<void> {
    console.log("tenemos lo que necesitamos? >>>> ", this.data);
    this.lotes = this.data.lotes;
    console.log("this.lote >>>> ", this.lotes);
    
    await this.inicializarTabla();
  }

  /********************** INICIA CODIGO TABLA **********************/
  
  columnasLotes:any = {...this.tabla.columnas};

  /**
          * Descripcion: funcion encargada de settear los campos de la tabla
          * @returns {void}
        */
   inicializarTabla() {
    // let width = 150;
    let columns:any = [
        {name: 'Codigo', prop: 'codigo_producto',  width: 250},
        {name: 'Descripcion', prop: 'producto' , width: 250},
        {name: 'Concentracion', prop: 'concentracion', width: 250},
        {name: 'F.Farmacologica', prop: 'forma_farmacologica', width: 250},
        {name: 'Laboratorio Productos', prop: 'laboratorio', width: 250},
        {name: 'Lote', prop: 'lote', width: 150},
        {name: 'Fecha vencimiento', prop: 'fecha_vencimiento', width: 250},
        {name: 'Existencia', prop: 'existencia_actual', width: 250},
        {name: 'Cantidad',  width: 250},
        {name: 'Dispensar', width: 250},
    ];
    this.columnasLotes.cols = columns;
  }

  // administrarVisibilidad(administrarColumnas) {
  //   administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%") ? "calc(100% - 200px)" : "100%";
  //   administrarColumnas.display_menu = (administrarColumnas.display_menu == "none") ? "block" : "none";
  //   this.tabla.resizeTable(100);
// }


}
