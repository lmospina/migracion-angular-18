import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { ListaDocumentosBodegasComponent } from '../../lista-documentos-bodegas/lista-documentos-bodegas.component';
import { Router } from "@angular/router";
// import { ActivatedRoute, Router } from ;
import { E007Service } from "../../../../../services/bodegas/E007/e007.service";
// import { ListarClientesDocumentosComponent } from '../listar-clientes-documentos/listar-clientes-documentos.component';
import { ListarProductosDocumentosComponent } from '../listar-productos-documentos/listar-productos-documentos.component';
import Texto from 'src/app/helpers_g/texto';
import Tabla from 'src/app/helpers_g/tabla';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';





@Component({
  selector: 'app-e007',
  templateUrl: './e007.component.html',
  styleUrls: ['./e007.component.scss']
})
export class E007Component implements OnInit {

  data = null;
  listaEgresos: any = [];
  tipoEngreso: Array<any> = [];
  doc_tmp_id: string = "";
  // cliente: object = {};
  cliente: any;
  listProductoAdd: any = [];
  observacion: "";
  listaClientes: any[] = [];
  config  = {ctrl: this};


  tiposProducto: Array<any> = [
    {name: 'Todos',class: '_bg_primary', id: '0'},
    {name: 'Normales',class: '_bg_success', id: '1', cod: 'N'},
    {name: 'Alto Costo',class: '_bg_danger', id: '2', cod: 'A'},
    {name: 'Controlados',class: '_bg_info', id: '3', cod: 'C'},
    {name: 'Insumos',class: '_bg_warning', id: '4', cod: 'I'},
    {name: 'Neveras',class: '_bg_secondary', id: '5', cod: 'Ne'},
    {name: 'Nutricional',class: '_bg_info', id: '8', cod: 'Nu'},
    {name: 'Gerencia',class: '_bg_info', id: '9', cod: 'Ge'},
  ];




  constructor(
    private E007Service: E007Service,
    private router: Router,
    public dialog: MatDialog,
    private texto: Texto,
    public tabla: Tabla,
    private _snackBar: SnackBarService,
  ) { this.data = this.router.getCurrentNavigation().extras.state; }

  /**
   * metodo obtenerEgresos - consulta la lista de engresos
   * metodo listarEgresos - organiza la lista de engresos
   */
  async listarEgresos() {
    var obj = {};
    if (this.doc_tmp_id != null && this.doc_tmp_id !="") {
      obj['concepto_egreso_id'] = this.data.bodegatf;
    }
    const listar_Egresos = await this.E007Service.obtenerEgresos(obj);
    this.listaEgresos = await this.E007Service.listarEgresos(listar_Egresos);

  }

  /**
   * metodo obtenerProductosSeleccioados - obtiene los productos guardados
   */
  async buscarlistProductoSeleccionados ()
  {
    var obj = { doc_tmp_id: this.doc_tmp_id }
    let listar_Pedidos = await this.E007Service.get('listarProductosAdd', obj);
    console.log("listar_Pedidos >>>> ", listar_Pedidos);
    if (this._snackBar.valError(listar_Pedidos)) return;
    this.listProductoAdd=listar_Pedidos.payload;
    this.inicializarTabla();

    // this.inicializarTabla(this.documetosObj, this.listProductoAdd)

    // this.listaEgresos = await this.E007Service.listarEgresos(listar_Pedidos);
  }

  /**
   * Metodo encargado se modificar las variables del componente
   * @param model nombre de la variable
   * @param event valor a asignar
   */
  asignar(model: string, event: any)
  {
    console.log(`asignar: \n model: ${model} \n event: ${event} `);

    this[model] = event;
  }


  /**
   * metodo buscarCliente - busca un cliente dea cuerdo al valor de provee
   * @param prove valor a ser buscado
   * @returns
   */
  async buscarCliente(prove) {

    console.log("event >>> ", prove);

    var obj = {
      filtroBusqueda: prove,
      esTemporal: this.esTemporal()
    }

    this.listaClientes = await this.E007Service.buscarCliente(obj);
    let data= this.listaClientes;
    console.log("valores de listaClientes >> ", this.listaClientes);

    return  data;
  }

  /**
   * abre el modal para gestionar la busqueda y seleccion del producto
   */
  btn_seleccionar_productos() {
    console.log("data >> ", this.data);
    console.log("miremos los clientes >>>> ", this.cliente);

    this.data.observacion = this.observacion;
    this.data.tercero = this.cliente;
    this.data.tipoEngreso = this.tipoEngreso;
    this.data.doc_tmp_id = this.doc_tmp_id;
    this.data['tipo_doc']='E007';

    const dialogRef = this.dialog.open(ListarProductosDocumentosComponent, {
      maxWidth: 'none !important',
      width: '90%',
      disableClose: true,
      data: this.data,
    });
    dialogRef.afterClosed().subscribe(async result => {

      if (result != null && result != undefined) {
        this.doc_tmp_id = "";
        this.doc_tmp_id = result;
      }
      console.log("cuando cerramos este es el result >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> ", this.doc_tmp_id);
      if (this.doc_tmp_id != null && this.doc_tmp_id !="" ) {
        this.buscarlistProductoSeleccionados();
      }

    })
  }

  /**
   * verifica que tipoEgreso, cliente y observacion no sea null
   * retorna verdadro o falso para deshabilitar el boton de seleccionar el producto
   * @returns boolean
   */
  habilitar_btn_seleccionar_productos() {
    const tipoEngresoVacio = !this.tipoEngreso || this.tipoEngreso.length === 0;
    const clienteInvalido = !this.cliente || Object.keys(this.cliente).length === 0 || this.cliente['nombre'] === 'no hay cliente seleccionado';
    const observacionVacia = !this.observacion || (this.observacion as string).trim() === "";

    if (tipoEngresoVacio || clienteInvalido || observacionVacia) {
        return true;
    } else {
        return false;
    }
  }

  /**
   * metodo que elimina un porudto registrado en el documento
   * @param item producto que se quiere eliminar
   */
  async eliminarItem(item)
  {
    console.log("item >> ", item);
    var obj = {
      item_id: item.item_id,
      doc_tmp_id: this.doc_tmp_id
     };
    let eliminarItem = await this.E007Service.post('eliminarItem', obj);
    this.buscarlistProductoSeleccionados();

  }

  /**
   * Crea el documento y genera el PDF
   * @returns
   */
  async crearDocumento(){
    console.log("veamos el cliente >>>  ", this.cliente);

    var obj = {
      doc_tmp_id: this.doc_tmp_id,
      concepto_egreso_id: this.tipoEngreso['concepto_egreso_id'],
      tipo_id_tercero: this.cliente?.tipo_id_tercero,
      tercero_id: this.cliente?.tercero_id,
      nombreTercero: this.cliente['nombre_tercero'],
     };
    const documentoCreado = await this.E007Service.crearDocumento(obj);
    console.log("resultado de documentoCreado >>> ", documentoCreado);
    if (documentoCreado.error == true) {

      this._snackBar.open(documentoCreado.payload, 'e');
    } else {
      this._snackBar.open(`El documento  ${this.doc_tmp_id} se guardo correctamente`);
      console.log("tenemos el documentoCreado >>> ", documentoCreado);

      const pdf = await this.E007Service.generarPDfDocumentoBodega({
        empresa_id:documentoCreado.payload.empresa_id,
        prefijo: documentoCreado.payload.prefijo_documento,
        numero: documentoCreado.payload.numeracion_documento,
        tipo_id_tercero: this.cliente['tipo_id_tercero'],
        tercero_id: this.cliente['tercero_id'],
        tipoEngreso: JSON.stringify(this.tipoEngreso),
        tipo_doc_bodega_id: 'E007'
      });

      if(this._snackBar.valError(pdf)) return;
      var response_html = pdf.payload.namePdf.replace('.pdf', '.html')
        let namePdf = '../../../../assets/documents_generated/generals/'+response_html
        window.open(namePdf, '_blank')

    }
    this.router.navigate(['/documentosbodegas/DocumentosBodegas']);
  }

  async eliminarGetDocTemporal()
  {
    var obj = {
      doc_tmp_id: this.doc_tmp_id
    }

    let eliminar_documento = await this.E007Service.post('eliminarGetDocTemporal', obj);
    console.log("eliminar_documento >>>> ", eliminar_documento);
    if (this._snackBar.valError(eliminar_documento)) return;
    this.router.navigate(['/documentosbodegas/DocumentosBodegas']);

  }

  /**
   * metodo que indica que tipo de producto es el medicamento o insumo (normales, Normales, Alto Costo, Controlados, Insumos, Neveras, etc)
   * @param id tipo_producto_id del producto
   * @returns
   */
  obtenerTipoProdcucto(id) {
    return this.tiposProducto.find((item) => item.id == id);
  }
  /**
   * metodo que muentra que un cliente esta inactivo
   * @param item cliente
   * @returns
   */
  deshabilitar(item) {
    return item.tipo_bloqueo_id != '1';
  }

  esTemporal()
  {
    return (this.doc_tmp_id != null && this.doc_tmp_id !="" )?true:false;
  }

  async ngOnInit(): Promise<void>  {
    console.log(">>>>>>>>>>> ", this.data);
    this.doc_tmp_id = ( this.data.doc_tmp_id != null && this.data.doc_tmp_id !="")? this.data.doc_tmp_id : this.doc_tmp_id;

    await this.listarEgresos();
    await this.buscarCliente(this.data.tercero_id)
    if (this.doc_tmp_id != null && this.doc_tmp_id !="" ) {
      this.buscarlistProductoSeleccionados();
      this.tipoEngreso = this.listaEgresos[0];
      this.cliente = this.listaClientes[0];
      this.observacion = this.data.observacion

    }
    else{
      this.cliente = { nombre: "no hay cliente seleccionado" }
    }
  }


  /********************** INICIA CODIGO TABLA **********************/
  columnas:any = {...this.tabla.columnas};
  inicializarTabla() {
        let width = 150;
        let columns:any = [
            {name: 'Codigo Producto', prop: 'codigo_producto', width: 225},
            {name: 'Descripcion', prop: 'descripcion', width: 450},
            {name: 'Lote', prop: 'lote', width: 150 },
            {name: 'Fecha Vencimiento', prop: 'fecha_vencimiento', width: 225},
            {name: 'Cantidad', prop: 'cantidad', width: 150},
            {name: 'Disponibilidad', prop: 'cantidad_disponible', width: 150},
            {name: 'Opcion',  prop: 'dft_action', width: 150},
        ];
        this.columnas.cols = columns;
    }

    administrarVisibilidad(administrarColumnas) {
      administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%") ? "calc(100% - 200px)" : "100%";
      administrarColumnas.display_menu = (administrarColumnas.display_menu == "none") ? "block" : "none";
      this.tabla.resizeTable(100);
  }
}
