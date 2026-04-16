import { Component, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog';
import { Router } from '@angular/router';
import Tabla from 'src/app/helpers_g/tabla';
import { E017Service } from 'src/app/services/bodegas/E017/e017.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { ListarProductosDocumentosComponent } from '../listar-productos-documentos/listar-productos-documentos.component';

@Component({
  selector: 'app-e017',
  templateUrl: './e017.component.html',
  styleUrls: ['./e017.component.scss']
})
export class E017Component implements OnInit {


  data = null;
  doc_tmp_id: string = "";
  loading: boolean = false;

  listaFarmacias: any = [];
  farmacia: any = [];
  observacion: string = '';
  listProductoAdd: any = [];

  colums: any = { ...this.tabla.columnas };
  config = { ctrl: this };

  constructor(
    private router: Router,
    public tabla: Tabla,
    private service: E017Service,
    private _snackBar: SnackBarService,
    public dialog: MatDialog,

  ) {
    this.data = this.router.getCurrentNavigation().extras.state;
  }

  /**
  * Metodo encargado se modificar las variables del componente
  * @param model nombre de la variable
  * @param event valor a asignar
  */
  asignar(model: string, event: any) {
    console.log(`asignar: \n model: ${model} \n event: ${event} `);
    this[model] = event;
  }

  esTemporal() {
    return (this.doc_tmp_id != null && this.doc_tmp_id != "") ? true : false;
  }

  /**
  * verifica que prestamo, tercero y observacion no este vacio
  * retorna verdadro o falso para deshabilitar el boton de seleccionar el producto
  * @returns boolean
  */
  disableBtnProducto() {

    if (this.farmacia.length == 0 || this.observacion == "") {
      return true;
    }
    else {
      return false;
    }
  }


  async buscarFarmacias(termino_busqueda) {

    var obj =
    {
      termino_busqueda,
      esTemporal: (this.doc_tmp_id == '') ? false : true,

      empresa_id_destino: (this.doc_tmp_id == '') ? null : this.data.farmacia_id,
      centro_utilidad_destino: (this.doc_tmp_id == '') ? null : this.data.centrotf,
      bodega_destino: (this.doc_tmp_id == '') ? null : this.data.bodegatf,

    }
    let listar_bodegas = await this.service.get('listarBodegas', obj);

    if (this._snackBar.valError(listar_bodegas)) return;
    this.listaFarmacias = listar_bodegas.payload;
    return this.listaFarmacias;

  }

  async btn_seleccionar_productos() {

    this.data.observacion = this.observacion;
    this.data.tercero = this.farmacia;
    this.data.doc_tmp_id = this.doc_tmp_id;
    this.data['tipo_doc']='E017';

    const dialogRef = this.dialog.open(ListarProductosDocumentosComponent, {
      maxWidth: 'none !important',
      maxHeight: '95vh',
      width: '90%',
      height: '90%',
      disableClose: true,
      data: this.data,
    });

    dialogRef.afterClosed().subscribe(async result => {

      if (result != null && result != undefined) {
        this.doc_tmp_id = "";
        this.doc_tmp_id = result;
      }
      if (this.doc_tmp_id != null && this.doc_tmp_id !="" ) {
        this.consultarProductosTraslados();
      }
    });

  }

  async consultarProductosTraslados() {
    this.loading = true;
    let consultar_productos_traslados = await this.service.get('consultarProductosTraslados', { doc_tmp_id: this.doc_tmp_id });
    this.loading = false;

    if (this._snackBar.valError(consultar_productos_traslados)) return;
    this.listProductoAdd = consultar_productos_traslados.payload;
    this.inicializarTabla();

  }

   /**
   * metodo que elimina un porudto registrado en el documento
   * @param item producto que se quiere eliminar
   */
    async eliminarItem(item) {
      var obj = {
        item_id: item.item_id,
        doc_tmp_id: this.doc_tmp_id
      };
      // const eliminarItem = await this.E007Service.eliminarItem(obj);
      let eliminarItem = await this.service.post('eliminarItem', obj, 'bodegas');
      if (this._snackBar.valError(eliminarItem)) return;
      this.consultarProductosTraslados();
    }



    async crearDocumento()
    {
      var obj ={
        docTmpId: this.doc_tmp_id,
        bodega_seleccionada: this.farmacia,
      }
      this.service.comunicacionesService.showLoader();
      let docCreado = await this.service.post('crearDocumento', obj, 'E017');
      this.service.comunicacionesService.hideLoader();
      if (this._snackBar.valError(docCreado)) return;
      var response_html = docCreado.payload.namePdf.replace('.pdf', '.html')
      let namePdf = '../../../../assets/documents_generated/generals/' + response_html
      window.open(namePdf, '_blank')
      this.router.navigate(['/documentosbodegas/DocumentosBodegas']);
    }

    async eliminarGetDocTemporal()
    {
      var obj = {
        doc_tmp_id: this.doc_tmp_id
      }
      let eliminar_documento = await this.service.post('eliminarGetDocTemporal', obj, 'bodegas');
      if (this._snackBar.valError(eliminar_documento)) return;
      this._snackBar.open(`Se elimino el temporal exitosamente`, 's');
      this.router.navigate(['/documentosbodegas/DocumentosBodegas']);
    }


  async ngOnInit(): Promise<void> {
    this.doc_tmp_id = (this.data.doc_tmp_id != null && this.data.doc_tmp_id != "") ? this.data.doc_tmp_id : this.doc_tmp_id;
    await this.buscarFarmacias("");
    if ((this.data.doc_tmp_id != null && this.data.doc_tmp_id != "") == true) {
      await this.consultarProductosTraslados();
      this.farmacia=this.listaFarmacias[0];
      this.observacion = this.data.observacion;
    }

  }

  inicializarTabla() {
    let width = 150;
    let columns: any = [
      { name: 'Codigo', prop: 'codigo_producto', width: 225 },
      { name: 'Descripcion', prop: 'descripcion', width: 450 },
      { name: 'Molecula', prop: 'subClase', width: 150 },
      { name: 'Cantidad Vencimiento', prop: 'cantidad', width: 225 },
      { name: 'Fecha. Vencimiento', prop: 'fecha_vencimiento', width: 150 },
      { name: 'Lote', prop: 'lote', width: 150 },
      { name: 'Opcion', prop: 'dft_action', width: 150 },
    ];
    this.colums.cols = columns;
  }

  administrarVisibilidad(administrarColumnas) {
    administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%") ? "calc(100% - 200px)" : "100%";
    administrarColumnas.display_menu = (administrarColumnas.display_menu == "none") ? "block" : "none";
    this.tabla.resizeTable(100);
  }
}
