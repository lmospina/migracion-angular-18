import { Component, ElementRef, Input, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog';
import Tabla from 'src/app/helpers_g/tabla';
import { FacturacionProveedoresService } from 'src/app/services/FacturacionDespachos/facturacion-proveedores/facturacion-proveedores.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { DetalleRecepcionComponent } from '../detalle-recepcion/detalle-recepcion.component';
import { FacturarRecepcionesParcialesComponent } from '../facturar-recepciones-parciales/facturar-recepciones-parciales.component';

@Component({
  selector: 'app-recepciones-parciales-fact-proveedores',
  templateUrl: './recepciones-parciales-fact-proveedores.component.html',
  styleUrls: ['./recepciones-parciales-fact-proveedores.component.scss']
})
export class RecepcionesParcialesFactProveedoresComponent implements OnInit, AfterViewInit {

  @Input() tipos_terceros: any = [];
  terminoBusqueda: string = '';
  tipoBusqueda: any = [];
  fechaInicio: string = '';
  fechaFin: string = '';
  sw_facturar: boolean = false;
  ordenProveedores:any = [];
  pedidosSeleccionados:any = [];

  tiposBusqueda = [
    {id: 'Nombre', descripcion: "Nombre"},
    {id: 'Orden', descripcion: "# Orden"},
    {id: 'Recepcion', descripcion: "# Recepcion"}
  ];
  loading: boolean = false;


  colums: any = { ...this.tabla.columnas };
  config  = {ctrl: this};

  @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;

  constructor(
    // private router: Router,
    public tabla: Tabla,
    private service: FacturacionProveedoresService,
    private _snackBar: SnackBarService,
    public dialog: MatDialog,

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


  async buscarFacturas(conPaginacion=true)
  {

    this.sw_facturar = (conPaginacion)?this.sw_facturar:true;
    this.pedidosSeleccionados = [];

    this.loading = true;
    var obj = {
      terminoBusqueda: this.terminoBusqueda,
      tipoBusqueda: this.tipoBusqueda.id,
      fechaInicio: this.fechaInicio,
      fechaFin: this.fechaFin,
      // porFacturar: (this.sw_facturar)?1:0,
      porFacturar: 1
    }

    console.log("obj de listarOrdenesCompraProveedor >>>>>> ", obj);


    let consultar_productos_traslados = await this.service.get('listarOrdenesCompraProveedor', obj);
    this.loading = false;
    if (this._snackBar.valError(consultar_productos_traslados)) return;
    this.ordenProveedores= consultar_productos_traslados.payload;

    if (!conPaginacion) {
      this.ordenProveedores.forEach(pedido => {
        this.seleccionarPedido(pedido);
      });
    }
    this.inicializarTabla();
  }

  async seleccionarPedido(row) {
    var check = row.seleccionado ? !row.seleccionado : true;

    if (check) {
      this.pedidosSeleccionados.forEach(pedido => {
        if (row.recepcion_parcial_id === pedido.recepcion_parcial_id) {
          this._snackBar.open("la recepcion parcial ya esta seleccioanda", 'w');
          check = false;
        }
        else if (pedido.prefijo !== row.prefijo) {
          this._snackBar.open("Se deben Facturar Documentos con el mismo prefijo", 'e');
          check = false;
        }
        else if (row.codigo_proveedor_id !== pedido.codigo_proveedor_id) {
          this._snackBar.open("Se deben Facturar Documentos del mismo proveedor", 'e');
          check = false;
        }
      });
      this.pedidosSeleccionados.push(row);

    } else {
      var temp = await this.pedidosSeleccionados.filter(objeto => objeto.recepcion_parcial_id !== row.recepcion_parcial_id);
      this.pedidosSeleccionados = temp;
    }
    row.seleccionado = check;
  }

  seleccionarTodosPedidos() {
    const todosSeleccionados = this.ordenProveedores.every(p => p.seleccionado);

    if (todosSeleccionados) {
      // Deseleccionar todos los pedidos
      this.ordenProveedores.forEach(pedido => pedido.seleccionado = false);
      this.pedidosSeleccionados = [];
    } else {
      // Seleccionar todos los pedidos con validaciones
      const prefijoConsistente = this.ordenProveedores[0].prefijo;
      const proveedorConsistente = this.ordenProveedores[0].codigo_proveedor_id;

      this.ordenProveedores.forEach(pedido => {
        let seleccionValida = true;

        // Validación de prefijo
        if (pedido.prefijo !== prefijoConsistente) {
          this._snackBar.open("Se deben Facturar Documentos con el mismo prefijo", 'e');
          seleccionValida = false;
        }

        // Validación de proveedor
        if (pedido.codigo_proveedor_id !== proveedorConsistente) {
          this._snackBar.open("Se deben Facturar Documentos del mismo proveedor", 'e');
          seleccionValida = false;
        }

        // Si todas las validaciones pasan, selecciona el pedido
        if (seleccionValida) {
          pedido.seleccionado = true;
        } else {
          pedido.seleccionado = false;
        }
      });

      // Actualizar la lista de pedidos seleccionados
      this.pedidosSeleccionados = this.ordenProveedores.filter(p => p.seleccionado);

    }
  }

  ver_detalleRecepcion(row)
  {
    const dialogRef = this.dialog.open(DetalleRecepcionComponent, {
      maxWidth: 'none !important',
      width: '90%',
      disableClose: true,
      data: row,
    });
  }

  async generarFactura()
  {
    var obj = {
      proveedor: this.pedidosSeleccionados[0].nombre_tercero,
      pedidosSeleccionados: this.pedidosSeleccionados
    }
      const dialogRef = this.dialog.open(FacturarRecepcionesParcialesComponent, {
        maxWidth: 'none !important',
        width: '50%',
        disableClose: true,
        data: obj,
      });

      dialogRef.afterClosed().subscribe(async result => {
        this.buscarFacturas();
    })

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
        {name: '#OC', prop: 'orden_pedido_id', porcent: 7},
        {name: '#Recepcion', prop: 'recepcion_parcial_id', porcent: 7},
        {name: 'Documento', prop: '', porcent: 9},
        {name: 'Proveedor', prop: 'nombre_tercero', porcent: 24},
        {name: 'Fecha. Vencimiento', prop: 'fecha_orden', porcent: 6},
        {name: 'Usuario', prop: 'nombre', porcent: 13},
        {name: 'Observación',  prop: 'observacion', porcent: 24},
        {name: 'Opciones',  prop: 'dft_action', porcent: 5},
        {name: 'seleccion',  prop: 'dft_action', porcent: 5},
    ];
    this.colums.cols = columns;
}

ngAfterViewInit(): void {
  const item = this.my_table_.nativeElement;
  new ResizeObserver((entries) => {
      this.colums.cols = this.tabla.responseTabla(this.colums.cols, entries);
  }).observe(item);
}

}
