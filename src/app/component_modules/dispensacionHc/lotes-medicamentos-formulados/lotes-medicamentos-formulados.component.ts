import { Component, Inject, OnInit, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef ,MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import Tabla from 'src/app/helpers_g/tabla';
import { DispensarFormulangService } from 'src/app/services/dispensacionHc/dispensar-formula/dispensar-formulang.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { DispensarFormulaDetalleComponent } from '../dispensar-formula-detalle/dispensar-formula-detalle.component';


@Component({
  selector: 'app-lotes-medicamentos-formulados',
  templateUrl: './lotes-medicamentos-formulados.component.html',
  styleUrls: ['./lotes-medicamentos-formulados.component.scss']
})
export class LotesMedicamentosFormuladosComponent implements OnInit, AfterViewInit {

  lotes:any ={};
  campos:any =[];
  esFormulaFarmaciaApoyo: boolean = false;
  @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;
  opened_: any;
  loading: boolean = false;
  config  = {ctrl: this};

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
        lote.cantidadDispensada = this.data.cabecera.cantidadPendiente;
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

  async existenciasBodegas ()
  {
    this.loading = true;

    let existenciasBodegas = await this.service.get('existenciasBodegas', this.campos);
    this.lotes = existenciasBodegas.payload;
    this.loading = false;
    this.lotes.forEach(row => {
      row.cantidadDispensada = this.data.cabecera.cantidadPendiente
    });
    this.inicializarTabla();
    await this.ngAfterViewInit();

  }


  async ngOnInit(): Promise<void> {
    this.esFormulaFarmaciaApoyo = this.data.esFormulaFarmaciaApoyo;
    this.campos = this.data.campos;
    await this.existenciasBodegas();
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
    console.log("inicio el iniciar tabla");

    console.log("this.esFormulaFarmaciaApoyo >>>>>>>> ", this.esFormulaFarmaciaApoyo);

    if (this.esFormulaFarmaciaApoyo == false) {
      columns=[
        {name: 'Codigo', prop: 'codigo_producto', porcent: 10 },
        {name: 'Descripcion', prop: 'producto', porcent: 17 },
        {name: 'Concentracion', prop: 'concentracion', porcent: 10 },
        {name: 'F.Farmacologica', prop: 'forma_farmacologica', porcent: 10 },
        {name: 'Laboratorio Productos', prop: 'laboratorio', porcent: 10 },
        {name: 'Lote', prop: 'lote', porcent: 7 },
        {name: 'Fecha vencimiento', porcent: 10 },
        {name: 'Existencia', prop: 'existencia_actual', porcent: 10 },
        {name: 'Cantidad', porcent: 10 },
        {name: 'Dispensar', porcent: 6 },
      ];
    } else {
      columns=[
        {name: 'Codigo', prop: 'codigo_producto',  porcent: 10},
        {name: 'Descripcion', prop: 'producto' , porcent: 17},
        {name: 'Concentracion', prop: 'concentracion', porcent: 10},
        {name: 'F.Farmacologica', prop: 'forma_farmacologica', porcent: 10},
        {name: 'Laboratorio Productos', prop: 'laboratorio', porcent: 10},
        {name: 'Lote', prop: '', porcent: 7},
        {name: 'Fecha vencimiento', prop: '', porcent: 10},
        {name: 'Cantidad',  porcent: 10},
        {name: 'Dispensar', porcent: 10},
        {name: 'add', porcent: 6},
    ];
    }

    this.columnasLotes.cols = columns;
  }

  ngAfterViewInit(): void {
    const item = this.my_table_.nativeElement;
    new ResizeObserver((entries) => {
      this.columnasLotes.cols = this.tabla.responseTabla(this.columnasLotes.cols, entries);
    }).observe(item);
  }

  subscribeOpenedMenu(){
    this.service.comunicacionesService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
      console.log("cambió opened");
      this.tabla.resizeTable(600);
    })
  }

  // administrarVisibilidad(administrarColumnas) {
  //   administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%") ? "calc(100% - 200px)" : "100%";
  //   administrarColumnas.display_menu = (administrarColumnas.display_menu == "none") ? "block" : "none";
  //   this.tabla.resizeTable(100);
// }


}
