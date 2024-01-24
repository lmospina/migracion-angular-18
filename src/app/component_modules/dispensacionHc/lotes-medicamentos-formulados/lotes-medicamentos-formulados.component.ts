import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef ,MAT_DIALOG_DATA } from '@angular/material/dialog';
import Tabla from 'src/app/helpers_g/tabla';
import { DispensarFormulangService } from 'src/app/services/dispensacionHc/dispensar-formula/dispensar-formulang.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { DispensarFormulaDetalleComponent } from '../dispensar-formula-detalle/dispensar-formula-detalle.component';


@Component({
  selector: 'app-lotes-medicamentos-formulados',
  templateUrl: './lotes-medicamentos-formulados.component.html',
  styleUrls: ['./lotes-medicamentos-formulados.component.scss']
})
export class LotesMedicamentosFormuladosComponent implements OnInit {

  lotes:any ={};
  esFormulaFarmaciaApoyo: boolean = false;

  constructor(
    public tabla: Tabla,
    private service: DispensarFormulangService,
    private _snackBar: SnackBarService,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<DispensarFormulaDetalleComponent>,

  ) { }

  async temporalLotes(row, index)
  {

    console.log("row en temporalLotes >>> ", row);
    
    if (!this.validacionCamposFarmaciaApoyo(row)) {
      this._snackBar.open("Por favor verifique que todos los campos esten diligenciados", "e");
    } else if (row.loteseleccionado == false) {
      row.estado_producto= this.estadoProductoVencimiento_farmaciaApoyo(row);

      var obj = {
        evolucion: this.data.cabecera.evolucion_Id,
        detalle: row,
        codigoProducto: this.data.cabecera.codigo_medicamento,
        cantidadSolicitada: this.data.cabecera.cantidad_entrega,
      }
      let temporalLotes = await this.service.post('temporalLotes', obj);
      if (this._snackBar.valError(temporalLotes)) return;
      this.lotes[index].loteseleccionado = true;
      console.log("temporalLotes >>>> ", temporalLotes);
      if (temporalLotes.error == false) {
        this._snackBar.open(temporalLotes.payload.msg)
      }
    } else {
      this.eliminarTemporalFormula(row, index);
    }
  }

  async eliminarTemporalFormula(row,index) {

    console.log("row >>>>>>>>>>> ", row);
    
    var obj = {
      evolucion_id: this.data.cabecera.evolucion_Id,
      codigo_producto: row.codigo_producto,
      hc_dispen_tmp_id:'0',
    }

    console.log("veamos que hay en obj de eliminarTemporalFormula >>> ", obj);
    let eliminarItem = await this.service.post('eliminarTemporalFormula', obj);
    if (this._snackBar.valError(eliminarItem)) return;
    this._snackBar.open("se elimino el temporal sastifactoriamente","s")
    this.lotes[index].loteseleccionado = false;

  }

  duplicarProducto(row, index) {
    let lote = {...row};
        lote.lote = "";
        lote.fecha_vencimiento = "";
        lote.cantidadDispensada = 0;
        lote.loteseleccionado = false;
        let _lotes = [...this.lotes];
        _lotes.splice(index + 1, 0, lote);
        this.lotes = _lotes;
    }

    validacionCamposFarmaciaApoyo(entity)
    {
      if (this.esFormulaFarmaciaApoyo === true) {
        if ((entity.lote == null || entity.lote == "") || (entity.fecha_vencimiento == null || entity.fecha_vencimiento == "") || (entity.cantidadDispensada == null || entity.cantidadDispensada == "")) {
          return false
        } else {
          return true
        }
      }
      else {
        return true;
      }

    }

  estadoProductoVencimiento_farmaciaApoyo(producto) {

    if (this.esFormulaFarmaciaApoyo == false) {
      return producto.estado_producto;
    }

    var fecha30Dias = new Date();
    fecha30Dias.setDate(fecha30Dias.getDate() + 30);
    var fecha_vencimiento = new Date(producto.fecha_vencimiento);


    console.log("fecha30Dias >>> ", fecha30Dias);
    console.log("fecha_vencimiento >>> ", fecha_vencimiento);
    console.log("((fecha_vencimiento > fecha30Dias) ? 0 : 1) >>> ", (fecha_vencimiento > fecha30Dias) ? 0 : 1);
    
    return (fecha_vencimiento > fecha30Dias) ? 0 : 1;
  }

  onClose(data = null) {
    this.dialogRef.close(data);
  }


  async ngOnInit(): Promise<void> {
    console.log("tenemos lo que necesitamos? >>>> ", this.data);
    this.lotes = this.data.lotes;
    console.log("this.lote >>>> ", this.lotes);
    this.esFormulaFarmaciaApoyo = this.data.esFormulaFarmaciaApoyo;
    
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
    let columns:any = [];

    console.log("this.esFormulaFarmaciaApoyo >>>>>>>> ", this.esFormulaFarmaciaApoyo);
    
    if (this.esFormulaFarmaciaApoyo == false) {
      columns=[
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
    } else {
      columns=[
        {name: 'Codigo', prop: 'codigo_producto',  width: 250},
        {name: 'Descripcion', prop: 'producto' , width: 250},
        {name: 'Concentracion', prop: 'concentracion', width: 250},
        {name: 'F.Farmacologica', prop: 'forma_farmacologica', width: 250},
        {name: 'Laboratorio Productos', prop: 'laboratorio', width: 250},
        {name: 'Lote', prop: '', width: 150},
        {name: 'Fecha vencimiento', prop: '', width: 250},
        {name: 'Cantidad',  width: 250},
        {name: 'Dispensar', width: 150},
        {name: 'add', width: 150},
    ];
    }
    
    this.columnasLotes.cols = columns;
  }

  // administrarVisibilidad(administrarColumnas) {
  //   administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%") ? "calc(100% - 200px)" : "100%";
  //   administrarColumnas.display_menu = (administrarColumnas.display_menu == "none") ? "block" : "none";
  //   this.tabla.resizeTable(100);
// }


}
