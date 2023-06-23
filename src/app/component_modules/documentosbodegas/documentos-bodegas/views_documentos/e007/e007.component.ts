import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ListaDocumentosBodegasComponent } from '../../lista-documentos-bodegas/lista-documentos-bodegas.component';
import { Router } from "@angular/router";
// import { ActivatedRoute, Router } from ;
import { E007Service } from "../../../../../services/bodegas/E007/e007.service";
import { ListarClientesDocumentosComponent } from '../listar-clientes-documentos/listar-clientes-documentos.component';
import { ListarProductosDocumentosComponent } from '../listar-productos-documentos/listar-productos-documentos.component';
import Texto from 'src/app/helpers_g/texto';
import Tabla from 'src/app/helpers_g/tabla';





@Component({
  selector: 'app-e007',
  templateUrl: './e007.component.html',
  styleUrls: ['./e007.component.scss']
})
export class E007Component implements OnInit {

  data = null;
  listaEgresos: any = [];
  tipoEngreso: string = "";
  doc_tmp_id: string = "144272";
  cliente: object = {};
  listProductoAdd: any = [];
  observacion: "";
  listaClientes: any[] = [];
  config  = {ctrl: this};
  




  constructor(
    private E007Service: E007Service,
    private router: Router,
    public dialog: MatDialog,
    private texto: Texto,
    public tabla: Tabla,


  ) { this.data = this.router.getCurrentNavigation().extras.state; }

  async listarEgresos() {
    var obj = {};
    const listar_Egresos = await this.E007Service.obtenerEgresos(obj);
    this.listaEgresos = await this.E007Service.listarEgresos(listar_Egresos);

  }

  async buscarlistProductoSeleccionados ()
  {
    console.log("vamos en productos seleccionados 1");
    var obj = { doc_tmp_id: this.doc_tmp_id }
    const listar_Pedidos = await this.E007Service.obtenerProductosSeleccioados(obj);
    this.listProductoAdd=listar_Pedidos;
    this.inicializarTabla();

    // this.inicializarTabla(this.documetosObj, this.listProductoAdd)

    // this.listaEgresos = await this.E007Service.listarEgresos(listar_Pedidos);
  }

  asignar(model: string, event: any)
  {    
    this[model] = event;    
  }

  btn_seleccionar_cliente() {
    const dialogRef = this.dialog.open(ListarClientesDocumentosComponent, {
      width: '60%',
      panelClass: 'div_Pclientes',
      // disableClose: true,
      data: ''
    });
    dialogRef.afterClosed().subscribe(async result => {

      if (result != null && result != undefined) {
        this.cliente = {};
        this.cliente = result;
      }
      console.log("cuando cerramos este es el result >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> ", this.cliente);


    })
  }

  async buscarCliente(prove) {

    console.log("event >>> ", prove);
    
    var obj = {
      filtroBusqueda: prove
    }

    this.listaClientes = await this.E007Service.buscarCliente(obj);
    let data= this.listaClientes;
    console.log("valores de listaClientes >> ", this.listaClientes);
    
    return  data;
  }


  btn_seleccionar_productos() {
    console.log("data >> ", this.data);

    this.data.observacion = this.observacion;
    this.data.cliente = this.cliente;
    this.data.tipoEngreso = this.tipoEngreso;
    this.data.doc_tmp_id = this.doc_tmp_id;

    const dialogRef = this.dialog.open(ListarProductosDocumentosComponent, {
      width: '60%',
      panelClass: 'div_Pclientes',
      disableClose: true,
      data: this.data
    });
    dialogRef.afterClosed().subscribe(async result => {

      if (result != null && result != undefined) {
        this.doc_tmp_id = "";
        this.doc_tmp_id = result.payload.movimiento_temporal_id;
      }
      console.log("cuando cerramos este es el result >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> ", this.doc_tmp_id);

    })
  }



  habilitar_btn_seleccionar_productos() {

    if (
      (this.tipoEngreso == "" || this.tipoEngreso == null || this.tipoEngreso == undefined) ||
      (this.cliente == {} || this.cliente == null || this.cliente == undefined || this.cliente['nombre'] == 'no hay cliente seleccionado') ||
      (this.observacion == "" || this.observacion == null || this.observacion == undefined)) {
      return true;
    }
    else {
      return false;
    }
  }

  eliminarItem(item)
  {
    console.log("item >> ", item);
    
  }

  async ngOnInit(): Promise<void>  {
    console.log(">>>>>>>>>>> ", this.data);
    this.listarEgresos();
    this.buscarlistProductoSeleccionados();
    this.cliente = { nombre: "no hay cliente seleccionado" }


  }


  /********************** INICIA CODIGO TABLA **********************/
  columnas:any = {...this.tabla.columnas};
  inicializarTabla() {
        let width = 150;
        let columns:any = [
            {name: 'Codigo Producto', prop: 'codigo_producto', width: 130},
            {name: 'Descripcion', prop: 'descripcion', width: 100},
            {name: 'Lote', prop: 'lote', width: 450 },
            {name: 'Fecha Vencimiento', prop: 'fecha_vencimiento', width: 100},
            {name: 'Cantidad', prop: 'cantidad', width: 380},
            {name: 'Disponibilidad', prop: 'cantidad_disponible', width: 250},
            {name: 'Opcion',  prop: 'dft_action', width: 100},
        ];
        this.columnas.cols = columns;
    }

    administrarVisibilidad(administrarColumnas) {
      administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%") ? "calc(100% - 200px)" : "100%";
      administrarColumnas.display_menu = (administrarColumnas.display_menu == "none") ? "block" : "none";
      this.tabla.resizeTable(100);
  }
}
