import { AfterViewInit, Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { FacturacionProveedoresService } from 'src/app/services/FacturacionDespachos/facturacion-proveedores/facturacion-proveedores.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { RecepcionesParcialesFactProveedoresComponent } from '../recepciones-parciales-fact-proveedores/recepciones-parciales-fact-proveedores.component';
import Tabla from 'src/app/helpers_g/tabla';

@Component({
  selector: 'app-detalle-recepcion',
  templateUrl: './detalle-recepcion.component.html',
  styleUrls: ['./detalle-recepcion.component.scss']
})
export class DetalleRecepcionComponent implements OnInit, AfterViewInit {

  listaProductos: any= [];
  totales: any= [];
  loading: boolean = false;

  colums: any = { ...this.tabla.columnas };
  config  = {ctrl: this};

  @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;
  opened_: any;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public tabla: Tabla,
    private dialogRef: MatDialogRef<RecepcionesParcialesFactProveedoresComponent>,
    private service: FacturacionProveedoresService,
    private _snackBar: SnackBarService,
    ) { }

  async detalleRecepcionParcial()
  {
    var obj = {
      recepcion_parcial_id: this.data.recepcion_parcial_id,
      porcentajeCree: this.data.porcentaje_cree,
      porcentajeRtf: this.data.porcentaje_rtf,
      porcentajeIca: this.data.porcentaje_ica,
      porcentajeReteiva: this.data.porcentaje_reteiva,
    }

    console.log("consullta en detalleRecepcionParcial >>>> ", obj);


    let detalle_recepcion_parcial = await this.service.get('detalleRecepcionParcial', obj);
    console.log("detalle_recepcion_parcial >>>> ", detalle_recepcion_parcial);
    if (this._snackBar.valError(detalle_recepcion_parcial)) return;

    this.totales=detalle_recepcion_parcial.payload['impuestos'][0];
    this.listaProductos=detalle_recepcion_parcial.payload['recepcionDetalle'];
    this.inicializarTabla();
  }

  onClose() {
    this.dialogRef.close();
}

  ngOnInit(): void {
    console.log("data >>>>>>> ", this.data);
    this.detalleRecepcionParcial();
    this.subscribeOpenedMenu();
  }

  inicializarTabla() {
    let width = 150;
    let columns: any = [
      { name: 'Codigo Producto', prop: 'codigo_producto', porcent: 10 },
      { name: 'Descripcion', prop: 'descripcion', porcent: 40 },
      { name: 'Cantidad', prop: 'cantidad', porcent: 10 },
      { name: 'Valor', prop: 'valor', porcent: 10 },
      { name: '%Iva', prop: 'porc_iva', porcent: 5 },
      { name: 'Lote', prop: 'lote', porcent: 5 },
      { name: 'Fecha Vencimiento', prop: 'fecha_vencimiento', porcent: 10 },
      { name: 'SubTotal', prop: '', porcent: 10 },
    ];
    this.colums.cols = columns;
  }

  ngAfterViewInit(): void {
    const item = this.my_table_.nativeElement;
    new ResizeObserver((entries) => {
      this.colums.cols = this.tabla.responseTabla(this.colums.cols, entries);
    }).observe(item);
  }
  subscribeOpenedMenu(){
    this.service.comunicacionesService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
      console.log("cambió opened");
      this.tabla.resizeTable(600);
    })
  }
}
