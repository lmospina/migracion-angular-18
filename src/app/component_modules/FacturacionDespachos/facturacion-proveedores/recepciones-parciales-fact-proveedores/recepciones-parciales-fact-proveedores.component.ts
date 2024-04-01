import { Component, Input, OnInit } from '@angular/core';
import Tabla from 'src/app/helpers_g/tabla';
import { FacturacionProveedoresService } from 'src/app/services/FacturacionDespachos/facturacion-proveedores/facturacion-proveedores.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';

@Component({
  selector: 'app-recepciones-parciales-fact-proveedores',
  templateUrl: './recepciones-parciales-fact-proveedores.component.html',
  styleUrls: ['./recepciones-parciales-fact-proveedores.component.scss']
})
export class RecepcionesParcialesFactProveedoresComponent implements OnInit {
  
  @Input() tipos_terceros: any = [];
  terminoBusqueda: string = '';
  tipoBusqueda: any = [];
  fechaInicio: string = '';
  fechaFin: string = '';
  sw_facturar: boolean = false;
  listaProveedores:any = [];

  tiposBusqueda = [
    {id: 'Nombre', descripcion: "Nombre"},
    {id: 'Orden', descripcion: "# Orden"},
    {id: 'Recepcion', descripcion: "# Recepcion"}
  ];
  loading: boolean = false;


  colums: any = { ...this.tabla.columnas };
  config  = {ctrl: this};

  constructor(
    // private router: Router,
    public tabla: Tabla,
    private service: FacturacionProveedoresService,
    private _snackBar: SnackBarService,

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

  click_swFacturar()
  {
    this.sw_facturar = !this.sw_facturar;
    console.log(" this.sw_facturar >>>>>>> ",  this.sw_facturar);
  }


  async buscarFacturas()
  {
    this.loading = true;
    var obj = {
      terminoBusqueda: this.terminoBusqueda,
      tipoBusqueda: this.tipoBusqueda.id,
      fechaInicio: this.fechaInicio,
      fechaFin: this.fechaFin,
      porFacturar: this.sw_facturar
    }

    console.log("obj de listarOrdenesCompraProveedor >>>>>> ", obj);
    

    let consultar_productos_traslados = await this.service.get('listarOrdenesCompraProveedor', obj);
    this.loading = false;
    if (this._snackBar.valError(consultar_productos_traslados)) return;

  }

  async generarFactura(porRango:boolean)
  {

  }

  ngOnInit(): void {
    console.log("tipos_terceros >>>>>>>>>> ", this.tipos_terceros);
    this.tiposBusqueda = this.tiposBusqueda.concat(this.tipos_terceros);
    console.log("tiposBusqueda >>>>>>>>>> ", this.tiposBusqueda);
    this.tipoBusqueda = this.tiposBusqueda[0]
  }

  inicializarTabla() {
    let width = 150;
    let columns:any = [
        {name: 'Codigo', prop: 'codigo_producto', width: 225},
        {name: 'Descripcion', prop: 'descripcion', width: 450},
        {name: 'Molecula', prop: 'subClase', width: 150 },
        {name: 'Cantidad', prop: 'cantidad', width: 225},
        {name: 'Fecha. Vencimiento', prop: 'fecha_vencimiento', width: 150},
        {name: 'Lote', prop: 'lote', width: 150},
        {name: 'Opcion',  prop: 'dft_action', width: 150},
        {name: 'select',  prop: 'dft_action', width: 150},
    ];
    this.colums.cols = columns;
}

}
