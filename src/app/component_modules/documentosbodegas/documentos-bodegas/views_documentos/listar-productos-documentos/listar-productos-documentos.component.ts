import { Component, OnInit, Inject, ViewChild, QueryList, ContentChildren } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ColumnMode, DataTableColumnDirective} from '@swimlane/ngx-datatable';
import Texto from 'src/app/helpers_g/texto';
import { ListarClientesDocumentosService } from 'src/app/services/bodegas/ListarClientesDocumentos/listar-clientes-documentos.service';
import { E007Component } from '../e007/e007.component';
import { ListarSeleccionarLoteDocumentosComponent } from '../listar-seleccionar-lote-documentos/listar-seleccionar-lote-documentos.component';

@Component({
  selector: 'app-listar-productos-documentos',
  templateUrl: './listar-productos-documentos.component.html',
  styleUrls: ['./listar-productos-documentos.component.scss']
})
export class ListarProductosDocumentosComponent implements OnInit {

  producto: string = "";
  listaTipoBusquedaProducto: any = [];
  tipobusquedaProducto: object = {};
  listProducto: any = [];

  //---- lotes - debemos organizar esto
  listaLotes: any = [];


  constructor(
    private ListarClientesDocumentosService: ListarClientesDocumentosService,
    private dialogRef: MatDialogRef<E007Component>,
    public dialog: MatDialog,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private texto: Texto
  ) { }

  seleccionarTipoFiltro(event) {
    this.tipobusquedaProducto = event;
    console.log("tipobusquedaProducto >>> ", this.tipobusquedaProducto);

  }

  async buscarProducto(event) {//--- aqui esta el controlller de listar los productos eric

    var obj = {
      tipobusqueda: this.tipobusquedaProducto['value'],
      filtroBusqueda: this.producto
    }

    this.listProducto = await this.ListarClientesDocumentosService.listarProductos(obj);
    console.log("buscar producto >>>>>>>>>> ", this.listProducto);

    this.inicializarTabla( this.detalleOrdenObj, this.listProducto)


  }

  async tiposBusquedaProducto() {
    this.listaTipoBusquedaProducto = await this.ListarClientesDocumentosService.tiposBusquedaProductos();
    this.tipobusquedaProducto = this.listaTipoBusquedaProducto[0];

  }

  // seleccionarProducto(producto)
  // {
  //   console.log("medicamento seleccionado >>> ", producto );

  //   const dialogRef = this.dialog.open(ListarSeleccionarLoteDocumentosComponent, {
  //     // height: '50%',
  //     width: '50%',
  //     panelClass: 'div_Pclientes',
  //     disableClose: true,
  //     data: {
  //           codigo_producto: producto.codigo,
  //           descripcion: producto.descripcion,
  //           bodegas_doc_id:  this.data.bodegas_doc_id,
  //           observacion:  this.data.observacion
  //         }
  //   });
  // }
  
  // ----------------------------------------------------------------------------------------------------------
  // --------------------------------------  METODO DE LISTA EXPANDIBLE  --------------------------------------
  // ----------------------------------------------------------------------------------------------------------
  @ContentChildren(DataTableColumnDirective) columnDirectives: QueryList<DataTableColumnDirective>;
  @ViewChild('myTable', { static: true }) table: any;

  toggleExpandRow(row) {
    this.listarLotes(row);
    console.log('Toggled Expand Row!', row);
    this.table.rowDetail.collapseAllRows();
    this.table.rowDetail.toggleExpandRow(row);

  }

  onDetailToggle(event) {
    console.log('Detail Toggled---------------', event);
   }


   async listarLotes(producto) {

    var obj = {
      codigo:  producto.codigo
    }
    this.listaLotes = await this.ListarClientesDocumentosService.listarLotes(obj);
    console.log("listaLotes >>>>>>>>>>>>>>>>>>>>>>>> ", this.listaLotes);
    this.data.producto = producto;
    
    this.inicializarTabla(this.detalleOrdenLoteObj, this.listaLotes)
  }

  async seleccionarLote(lote) {
    // console.log("lote >>> ", lote);

    if (lote.Cantidad == null) {
      alert("la cantidad esta vacia!");


    } else if (lote.Cantidad > lote.Existencias) {
      alert("La cantidad no puede ser mayor a la existencia");

    } else {
      // console.log("this.data -----------  ", this.data);

      if (this.data.doc_tmp_id === "" || this.data.doc_tmp_id === "00000") {
        var obj = {
          tipo_id_tercero: this.data.cliente.tipo_id_tercero,
          tercero_id: this.data.cliente.tercero_id,
          observacion: this.data.observacion,
          concepto_egreso_id: this.data.tipoEngreso.concepto_egreso_id,
          bodegas_doc_id: this.data.bodegas_doc_id
        }
  
  
        var newDocumento = null;
        newDocumento = await this.ListarClientesDocumentosService.newDocTemporal(obj)
        console.log("newDocumento >>>>>>>>> ", newDocumento);
  
        if (newDocumento != {} && newDocumento != null) {
          this.data.doc_tmp_id = newDocumento.payload.movimiento_temporal_id;
          this.guardarProductoTmp(lote);
        }
        // this.dialogRef.close(newDocumento);
        alert("siiiiiiiiiiii!");

      } else {
        // console.log("\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n------------------------------------------------------------------------------------");
  
        this.guardarProductoTmp(lote);
        // console.log("producto >>>> ", lote );
        alert("noooo!");
        // console.log("------------------------------------------------------------------------------------\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n");
  
      }
    }

  }

  async guardarProductoTmp(lote)
  {

    
    // console.log("producto en guardarProductoTmp >> ", this.data.producto);
    // console.log("lote en guardarProductoTmp >> ", lote);
    
    var obj = {
      doc_tmp_id:this.data.doc_tmp_id,
      codigo_producto: this.data.producto.codigo,
      total_costo:  (lote.Cantidad * parseFloat(this.data.producto.costo)),
      disponible:  parseFloat(this.data.producto.disponibilidad),
      lote: JSON.stringify(lote)
      
    }
    console.log("guardarProductoTmp obj >>> ", obj);

    var agregarItem = await this.ListarClientesDocumentosService.agregarItem(obj)
    console.log("guardarProductoTmp >>>>>>>>> ", agregarItem);
    
  }

  getIsShowColName({ row, column, value }) {  
    console.log("lelgamos aqui a getIsShowColName ",column);
     
    if(column.name =='Costo') {
      console.log("entro a costo");
      
     return {
       'hide': true
     };
    }
    
   }

  // ----------------------------------------------------------------------------------------------------------


  onClose() {
    this.dialogRef.close();
  }


  ngOnInit(): void {
    this.tiposBusquedaProducto()
    console.log("data en listarProductosBodegas>>> ", this.data);
    

  }

  /********************** INICIA CODIGO TABLA **********************/

  administrarColumnasDetalleOrden = { width_tabla: "100%", display_menu: "none" };
  ColumnMode = ColumnMode;
  scrollH: boolean = false;
  ColumnWidth = {};
  ColumnName = {};
  detalleOrdenObj = { columns: [], allColumns: [] };
  detalleOrdenLoteObj = { columns: [], allColumns: [] };


  inicializarTabla(objColumns, data) {
    objColumns.columns = this.obtenercolumns(data);
    objColumns.allColumns = this.obtenercolumns(data);
  }


  obtenercolumns(data) {
    if (data.length > 0) {
      var keys = Object.keys(data[0]);
      var columns = [];
      keys.map(column => {
        var width = !!(this.ColumnWidth[column]) ? this.ColumnWidth[column] : 150;
        var name = !!(this.ColumnName[column]) ? this.ColumnName[column] : this.texto.capitalize(column.replace(/_/g, " "));
        columns.push({ prop: column, name: name, width: width });
      })
      return columns
    }
    return [];
  }

}
