import { AfterViewInit, Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog';
import Tabla from 'src/app/helpers_g/tabla';
import { FacturacionProveedoresService } from 'src/app/services/FacturacionDespachos/facturacion-proveedores/facturacion-proveedores.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';

@Component({
  selector: 'app-facturas-generadas-fact-proveedores',
  templateUrl: './facturas-generadas-fact-proveedores.component.html',
  styleUrls: ['./facturas-generadas-fact-proveedores.component.scss']
})
export class FacturasGeneradasFactProveedoresComponent implements OnInit, AfterViewInit {

  @Input() tipos_terceros: any = [];

  fechaInicio: string = '';
  fechaFin: string = '';
  tipoBusqueda: any = [];
  terminoBusqueda: string = '';
  facturasProveedores: any = [];

  tiposBusqueda = [
    {id: 'Nombre', descripcion: "Nombre"},
    {id: 'Factura', descripcion: "# Factura"}
  ];

  loading: boolean = false;
  colums: any = { ...this.tabla.columnas };
  config  = {ctrl: this};
  @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;
  opened_: any;

  constructor(
    public tabla: Tabla,
    private _snackBar: SnackBarService,
    public dialog: MatDialog,
    private service: FacturacionProveedoresService,

  ) { }


  /**
   * asigna valor a las valirables
   * @param model nombre de la variable
   * @param event valor que se quiere asignar
   */
   asignar(model: string, event: any) {
    console.log(`asignar: \n model: ${model} \n event: ${event} `);
    this[model] = event;
  }

  async buscarFacturas(conPaginacion=true)
  {
    this.loading = true;

    var obj = {
      terminoBusqueda: this.terminoBusqueda,
      tipoBusqueda:JSON.stringify({ tipo: this.tipoBusqueda.id}),
      fechaInicio: this.fechaInicio,
      fechaFin: this.fechaFin,
    }

    console.log("obj de consultarFacturaProveedor >>>>>> ", obj);
    let consultar_productos_traslados = await this.service.get('consultarFacturaProveedor', obj);
    console.log(consultar_productos_traslados)
    this.loading = false;
    if (this._snackBar.valError(consultar_productos_traslados)) return;
    this.facturasProveedores = consultar_productos_traslados.payload
    this.inicializarTabla();
  }

  async sincronizar(row)
  {
    console.log("row en sincronizar >>>>>>>>> ", row);

    var obj = {};
    obj['documentos'] = [{
      codigoProveedor: row.codigo_proveedor_id,
      documentoNumero: row.numero_factura,
      servicio: 11
    }]

    this.service.comunicacionesService.showLoader();
    let sincronizarFi = await this.service.post('sincronizarDocumentos', obj, 'sincronizacionDocumentos' );
    this.service.comunicacionesService.hideLoader();
    if (this._snackBar.valError(sincronizarFi)) return;
    console.log("sincronizarFi *--*-*-*-*-*-* ", sincronizarFi);
    this._snackBar.open(sincronizarFi.payload);


  }

  esSicronizado(row)
  {
    return (row.estado == 0)? true:false;
  }

  async impimirPDF(row)
  {
    console.log("row >>>>>>>>>>> ", row );
    var obj = row;
    this.service.comunicacionesService.showLoader()
    let reporte_factura = await this.service.get('reporteFactura', obj);
    if (this._snackBar.valError(reporte_factura)) {this.service.comunicacionesService.hideLoader(); return;}

    // let namePdf = '../../../../assets/documents_generated/generals/'+reporte_factura.payload.namePdf;

    console.log("reporte_factura >>>>>>>>>>> ", reporte_factura);
    var response_html = reporte_factura.payload.namePdf;
    console.log("response_html >>>>>>>>>>> ", response_html);

    let namePdf = '../../../../assets/documents_generated/generals/'+response_html
    window.open(namePdf, '_blank')
    this.service.comunicacionesService.hideLoader()
    // setTimeout(() => {
    //     this._snackBar.open("SE CREO LA FACTURACION CORRECTAMENTE...")
    // }, 2000);

    // setTimeout(() => {
    //     var response_html = namePdf.replace('.pdf', '.pdf')
    //     window.open(response_html, '_blank')
    // }, 4000);

  }

  ngOnInit(): void {
    console.log("tipos_terceros >>>>>>>>>> ", this.tipos_terceros);
    this.tiposBusqueda = this.tiposBusqueda.concat(this.tipos_terceros);
    console.log("tiposBusqueda >>>>>>>>>> ", this.tiposBusqueda);
    this.tipoBusqueda = this.tiposBusqueda[0]
    this.subscribeOpenedMenu();
  }





  inicializarTabla() {
    let width = 150;
    let columns:any = [
        {name: 'Prefijo', prop: 'prefijo_numero_ingreso', porcent: 7},
        {name: '#Factura', prop: 'numero_factura', porcent: 7},
        {name: 'Proveedor', prop: 'nombre_tercero', porcent: 12},
        {name: 'Total', prop: 'valor_factura', porcent: 5},
        {name: 'Descuento', prop: 'valor_descuento', porcent: 5},
        {name: 'Usuario', prop: 'nombre', porcent: 11},
        {name: 'Observaciones', prop: 'observaciones', porcent: 22},
        {name: 'Observaciones WS', prop: 'mensaje', porcent: 18},
        {name: 'Detalle',  prop: 'dft_action', porcent: 4},
        {name: 'DUSOFT FI',  prop: 'dft_action', porcent: 8},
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
