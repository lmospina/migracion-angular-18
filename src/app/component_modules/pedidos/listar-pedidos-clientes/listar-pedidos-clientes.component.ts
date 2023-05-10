import { Component, OnInit } from '@angular/core';
import { ListarPedidosClientesService } from '../../../services/pedidos/listar-pedidos-clientes/listar-pedidos-clientes.service';
import { Router } from "@angular/router";
import { global } from '../../../helpers_g/global';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import Fecha from '../../../helpers_g/fecha';
import Texto from '../../../helpers_g/texto';
import Tabla from '../../../helpers_g/tabla';
import Form from '../../../helpers_g/form';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
@Component({
    selector: 'app-listar-pedidos-clientes',
    templateUrl: './listar-pedidos-clientes.component.html',
    styleUrls: ['./listar-pedidos-clientes.component.scss']
  })


export class ListarPedidosClientesComponent implements OnInit {

  //------------------------ Filtro ------------------------
    fechaInicial:string = "";
    fechaFinal:string = "";
    tiposBusqueda:Array<any> = [
        { text: "Numero", value: 0, placeholder: "No. Pedido"},
        { text: "Cliente", value: 1, placeholder: "Cliente" },
        { text: "Vendedor", value: 2, placeholder: "Vendedor" }
    ];


    estados:Array<any> = [
        { descripcion: 'Todos', value: ''},
        { descripcion: 'Inactivo', value: 0, estado: true },
        { descripcion: 'Activo', value: 1, estado: true },
        { descripcion: 'Anulado', value: 2, estado: true },
        { descripcion: 'Entregado', value: 3, estado: true },
        { descripcion: 'Autorizar cartera', value: 4, estado: true },
        { descripcion: 'Denegado cartera', value: '5', estado: true, divide: true},
        { descripcion: 'No Asignado', value: 0, estado: false },
        { descripcion: 'Asignado', value: 1, estado: false },
        { descripcion: 'Auditado', value: 2, estado: false },
        { descripcion: 'En Zona Despacho', value: 3, estado: false },
        { descripcion: 'Despachado', value: 4, estado: false },
        { descripcion: 'Despachado con Pendientes', value: 5, estado: false },
        { descripcion: 'Separacion Finalizada', value: 6, estado: false },
        { descripcion: 'En Auditoria', value: 7, estado: false },
        { descripcion: 'Auditado con pdtes', value: 8, estado: false },
        { descripcion: 'En zona con pdtes', value: 9, estado: false },
        { descripcion: 'Por Autorizar' , value: 10, estado: false },
        { descripcion: 'Denegado', value: 11, estado: false },
    ];

    estado: any = this.estados[0];

    //------------------------ General ------------------------

    opcionesPedido:any[] = [
        { text: "Crear Individual", value: 0 },
        { text: "Crear Multiple", value: 1 }
    ];
    //model del input del flttro
    filtroBusqueda:string = '';
    tipoOpcion = null;
    tipoBusqueda:any = this.tiposBusqueda[0];
    listadoPedidos: any[] = [];


    colums:any = this.tabla.columnas;

    permisos:any = {
        anularPedido: global.obtenerPermiso(this.service.modulo.opciones, 'sw_anulacion_pedidos_clientes'),
        consultarLogs: global.obtenerPermiso(this.service.modulo.opciones, 'sw_consultar_logs'),
        crearCotizacion: global.obtenerPermiso(this.service.modulo.opciones, 'sw_crear_cotizacion'),
        anularPedidos: global.obtenerPermiso(this.service.modulo.opciones, 'sw_anulacion_pedidos_clientes'),
        crearPedido: global.obtenerPermiso(this.service.modulo.opciones, 'sw_crear_pedido'),
        visualizarPedido: global.obtenerPermiso(this.service.modulo.opciones, 'sw_visualizar_pedido'),
        PDFPedido: global.obtenerPermiso(this.service.modulo.opciones, 'habilitar_generacion_reporte'),
        enviarEmailPedido: global.obtenerPermiso(this.service.modulo.opciones, 'sw_enviar_email_pedidos'),
        moficarPedido: global.obtenerPermiso(this.service.modulo.opciones, 'sw_modificar_pedido'),
        cartera: global.obtenerPermiso(this.service.modulo.opciones, 'sw_observacion_cartera_pedidos'),
    };


  constructor(private service: ListarPedidosClientesService,
  // @Inject(MAT_DIALOG_DATA) public data: any,
  public dialog: MatDialog,
  private router: Router,
  private _snackBar: SnackBarService,
  public form: Form,
  public fecha: Fecha,
  public tabla: Tabla) { }


  ngOnInit(): void {
      console.log('Tabla.administrarColumnas.width_tabla ---------------------------------->', this.tabla.administrarColumnas.width_tabla);
      this.initTable();
      this.tabla.resizeTable(600);
      this.buscadorPedidos({which : 13});
      console.log('global *************', this.service.modulo);
  }

    obtenerOpcionSelect(event) {
        console.log('ENTRO', new Date() , this.tipoOpcion);
        console.log('private route:ActivatedRoute');
        if(!this.permisos.crearCotizacion)
            this._snackBar.open('No tiene permiso para crear cotizacioness', 'e');
        else if(!this.permisos.crearPedido)
            this._snackBar.open('No tiene permiso para crear pedidos', 'e');
        else {
            if (event.value === 0) {
                this.router.navigate(['/pedidos/#/Cotizacion']);
            } if (event.value === 1) {
                this.router.navigate(['/pedidos/#/Cotizaciones']);
            }
        }
    }

  asignar(model: string, event: any) {
      this[model] = event;
  }

  /**
      * +Descripcion: funcion que es llamada al buscar cotizaciones ya sea mediante enter o click en el icono de buscar
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
  */
  async buscadorPedidos(event: any) {
      console.log('event ============================================', event );

      if (this.form.enterOrNoButton(event.which)) {
          await this.listarPedidos();
          //this.tabla.resizeTable(600);
      }
  }


    async generarObservacionCartera(pedido){
        this.router.navigateByUrl(`/pedidos/%23/CarteraPedido`, { state: {numeroPedido: pedido.numero_pedido, cartera: true} });
    }

    async visualizarPedido(pedido){
        if (pedido.numero_pedido > 0) {
            this.router.navigateByUrl(`/pedidos/%23/VisualizarPedido`, { state: {numeroPedido: pedido.numero_pedido, visualizacion: true} });
        }
    }

  /**
      * +Descripcion: Funcion encargada de consultar la lista de cotizaciones
      * @param {type} estado
      * @returns {void}
  */
    async listarPedidos() {
        console.log('localStorage.getItem("data")', localStorage.getItem("data"));
        let obj = {
            emp: '',
            fechaInicial: '2022-01-01',
            //fechaInicial: this.fechaInicial,
            //fechaFinal: this.fechaFinal,
            fechaFinal: '2023-12-29',
            tipoBusqueda: this.tipoBusqueda.value,
            terminoBusqueda: this.filtroBusqueda,
            estado: this.estado.value >= 0 && this.estado.estado == true ? this.estado.value : '',
            estado_pedido: this.estado.value >= 0 && this.estado.estado == false ? this.estado.value : '',
            empresaId: JSON.parse(localStorage.getItem("data") || '{}').empresa_id,
            bodegaId: JSON.parse(localStorage.getItem("data") || '{}').bodega_id
        };
        const listado = await this.service.obtenerPedidos(obj);

        if(this._snackBar.valError(listado)) return;
        this.listadoPedidos = listado.payload;
        await this.initTable();
        console.log('obtenerPedidos ', this.listadoPedidos);


    }


    async generarPdfPedido(producto) {
        let pdf:any = await this.service.post('generarPdfPedido', {numeroPedido: producto.numero_pedido});
        if(this._snackBar.valError(pdf)) return;
        let namePdf = '../../../../assets/documents_generated/generals/'+pdf.payload.namePdf
        window.open(namePdf, '_blank')
    }



    administrarVisibilidad(administrarColumnas) {
        administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%") ? "calc(100% - 200px)" : "100%";
        administrarColumnas.display_menu = (administrarColumnas.display_menu == "none") ? "block" : "none";
        this.tabla.resizeTable(100);
    }




    async obtenerOpciones($event, obj, rowIndex) {

    }


    async modificarCotizacionCliente(pedido){
        this.router.navigateByUrl(`/pedidos/%23/ModificarPedido`, { state: {numeroCotizacion: 295867, numeroPedido: pedido.numero_pedido , modificacion: true} });
    }





initTable() {
      let width = 150;
      let columns:any = [
          {name: 'Estado Actual', width: 140},
          {name: 'No. Pedido', prop: 'numero_pedido', width: 100},
          {name: 'Multiple', width: 450 , val: (data)=> (data.es_pedido_destino) ? data.es_pedido_destino : (data.es_pedido_final) ? data.es_pedido_final: (data.es_pedido_origen) ? data.es_pedido_origen : 'No Multiple'},
          {name: 'Factura', prop: 'factura_fiscal', width: 110},
          {name: 'Cliente', prop: 'nombre_cliente', width: 380},
          {name: 'Vendedor', prop: 'nombre_vendedor', width: 240},
          {name: 'Fecha', width: 180, val: (row) => row.fecha_registro },
          {name: 'Opciones', width: 100},
      ];
      this.colums.cols = columns;
      console.log('this.colums.cols', this.colums.cols)
  //}
}

}
