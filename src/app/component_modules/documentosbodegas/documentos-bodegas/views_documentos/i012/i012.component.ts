import { Component, OnInit } from '@angular/core';
import { Router } from "@angular/router";
import { I012Service } from 'src/app/services/bodegas/I012/i012.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import Tabla from 'src/app/helpers_g/tabla';


@Component({
  selector: 'app-i012',
  templateUrl: './i012.component.html',
  styleUrls: ['./i012.component.scss']
})
export class I012Component implements OnInit {

  data = null;
  doc_tmp_id: string = "";
  observacion: string = "";
  tipoDocumento: any = null;

  listaClientes: any = [];
  cliente: any = [];
  listaFacturas: any = [];
  factura: any = [];
  productosFacturas: any = [];
  productosDevueltos: any = [];
  
  totales = {
    valorSubTotal: 0,
    valorIva: 0,
    valorRetFte: 0,
    valorRetIca: 0,
    valorRetIva: 0,
    valorTotal: 0,
  }

  parametros_retenciones = {
    base_rtf: null,
    base_ica: null,
    base_iva: null,
    porcentajeRetFte: null,
    porcentajeRetIca: null,
    porcentajeRetIva: null,
  }
  
  colums: any = { ...this.tabla.columnas };
  config  = {ctrl: this};

  constructor(
    private router: Router,
    private  service: I012Service,
    private _snackBar: SnackBarService,
    public tabla: Tabla,

  ) {
    this.data = this.router.getCurrentNavigation().extras.state;
   }

   asignar(model: string, event: any) {
    this[model] = event;
  }
  esTemporal() {
    return (this.doc_tmp_id != null && this.doc_tmp_id != "") ? true : false;
  }

  renderTotales()
  {
    for(const producto of this.productosDevueltos)
    {
      this.totales.valorSubTotal += parseFloat(producto.total_costo);
      this.totales.valorIva += parseFloat(producto.iva);

      this.totales.valorRetFte = (this.totales.valorSubTotal >= this.parametros_retenciones.base_rtf)?
                                        (this.totales.valorSubTotal * (this.parametros_retenciones.porcentajeRetFte / 100)):this.totales.valorRetFte;

      this.totales.valorRetIca = (this.totales.valorSubTotal >= this.parametros_retenciones.base_ica)?
                                        (this.totales.valorSubTotal * (this.parametros_retenciones.porcentajeRetIca / 1000)):this.totales.valorRetIca;

      this.totales.valorRetIva = (this.totales.valorSubTotal >= this.parametros_retenciones.base_iva)?
                                        (this.totales.valorIva * (this.parametros_retenciones.porcentajeRetIva / 100)):this.totales.valorRetIva;
    }
    this.totales.valorTotal = ((((this.totales.valorSubTotal + this.totales.valorIva) - this.totales.valorRetFte) - this.totales.valorRetIca) - this.totales.valorRetIva);

  }

  async parametrosRetencion()
  {
    var fecha  = new Date(this.listaFacturas[0].fecha_registro);
    
    var obj = 
    {
      anio:fecha.getFullYear()
    }
    let parametros_retencion = await this.service.get('parametrosRetencion', obj);
    if (this._snackBar.valError(parametros_retencion)) return;

      this.parametros_retenciones.base_rtf = parametros_retencion.payload[0].base_rtf;
      this.parametros_retenciones.base_ica = parametros_retencion.payload[0].base_ica;
      this.parametros_retenciones.base_iva = parametros_retencion.payload[0].base_reteiva;
      this.parametros_retenciones.porcentajeRetFte = parametros_retencion.payload[0].porcentaje_rtf;
      this.parametros_retenciones.porcentajeRetIca = parametros_retencion.payload[0].porcentaje_ica;
      this.parametros_retenciones.porcentajeRetIva = parametros_retencion.payload[0].porcentaje_reteiva;
  }




  async listarClientes(termino_busqueda)
  {

    var obj = 
    {
      termino_busqueda,
      esTemporal: (this.doc_tmp_id == '')?false:true
    }
    let lista_cliente = await this.service.get('listarClientes', obj);
    if (this._snackBar.valError(lista_cliente)) return;
    this.listaClientes = lista_cliente.payload;
    return  this.listaClientes;

  }

  async listarFacturas()
  {
    
    var obj = 
    {
      tipo_documento: this.cliente.tipo_id_tercero,
      documento: this.cliente.tercero_id,
      prefijo: this.data.prefijo_idc,
      factura_fiscal: this.data.numero_factura,
      esTemporal: (this.doc_tmp_id == '') ? false : true
    }
    let listar_facturas = await this.service.get('listarFacturas', obj);
    if (this._snackBar.valError(listar_facturas)) return;
    this.listaFacturas = listar_facturas.payload;

    if (this.esTemporal()) {
      this.tipoDocumento = this.listaFacturas[0].fac_agrupada;
    }

    return  this.listaFacturas;

  }

  async listarProductosFacturas()
  {
    this.tipoDocumento = this.factura.fac_agrupada;
    
    var obj = 
    {
      prefijo: this.factura.prefijo,
      numero_doc: this.factura.factura_fiscal,
      esTemporal: (this.doc_tmp_id == '')?false:true
    }
    let lista_productos_facturas = await this.service.get('listarProductosFacturas', obj);
    if (this._snackBar.valError(lista_productos_facturas)) return;
    this.productosFacturas = lista_productos_facturas.payload;

    this.inicializarTabla();
  }

  
  async consultarProductosDevueltos() {
    var obj =
    {
      numero_doc: this.doc_tmp_id,
      esTemporal: (this.doc_tmp_id == '') ? false : true
    }
    let listar_productos_devueltos = await this.service.get('consultarProductosDevueltos', obj);
    if (this._snackBar.valError(listar_productos_devueltos)) return;
    this.productosDevueltos = listar_productos_devueltos.payload;

    this.renderTotales();
    this.inicializarTabla();
  }

  async eliminarItem(item) {
    
    var obj = {
      doc_tmp_id: this.doc_tmp_id,

      item_id: item.item_id,
      item_id_compras: item. item_id_compras,
      cantidad: item. cantidad,
      codigo_producto: item. codigo_producto,
      fechaVencimiento: item.fecha_vencimiento,
      lote: item.lote,

      prefijo: this.factura.prefijo,
      numero_doc: this.factura.factura_fiscal,

      tipoDocumento:this.tipoDocumento
    };
    // const eliminarItem = await this.E007Service.eliminarItem(obj);
    let eliminarItem = await this.service.post('eliminarItem', obj);
    if (this._snackBar.valError(eliminarItem)) return;
    this._snackBar.open(`El producto  ${item. codigo_producto} se elimiino correctamente`);
    this.consultarProductosDevueltos();
  }

  async crearDocumento()
  {
    var obj = {
      tipo_id_tercero: this.cliente.tipo_id_tercero,
      tercero_id: this.cliente.tercero_id,
      nombre_tercero: this.cliente.nombre_tercero,
      prefijo_doc_cliente: this.factura.prefijo,
      numero_doc_cliente: this.factura.factura_fiscal,
      doc_tmp_id: this.doc_tmp_id,
      valorTotalFactura: this.totales.valorTotal,
      tipoDocumento: this.tipoDocumento
    }

    this.service.comunicacionesService.showLoader();
    let docCreado = await this.service.post('crearDocumento', obj);
    this.service.comunicacionesService.hideLoader();
    if (this._snackBar.valError(docCreado)) return;
    var response_html = docCreado.payload.namePdf.replace('.pdf', '.html')
    let namePdf = '../../../../assets/documents_generated/generals/' + response_html
    window.open(namePdf, '_blank')
    this.router.navigate(['/documentosbodegas/DocumentosBodegas']);
  }

  async agregarItem(producto)
  {
console.log("sera que si es aqui????", producto);

    if (!this.esTemporal()) {
      var newDocTemporal = await this.newDocTemporal();
      if (newDocTemporal==false) return;
    }

    if (producto.cantidad_ingresar <=0) {
    this._snackBar.open(`La cantidad no puede ser menor a o igual a 0`, 'w');
      return ;
    }

    var valorTotal = (parseInt(producto.cantidad_ingresar) * parseInt(producto.valor_unitario))
    var obj={
      codigo_producto: producto.codigo_producto ,
      doc_tmp_id: this.doc_tmp_id,
      fechaVencimiento: producto.fecha_vencimiento,
      cantidad: parseInt(producto.cantidad_ingresar),
      lote: producto.lote,
      item_id: producto.item_id,
      gravamen: producto.porc_iva,
      totalCosto: valorTotal,
      valorU: producto.valor_unitario,
      totalCostoPedido: valorTotal,
      prefijo: this.factura.prefijo,
      numero_doc: this.factura.factura_fiscal,
      tipoDocumento: this.tipoDocumento,
    }

    this.service.comunicacionesService.showLoader();
    let agregar_Item = await this.service.post('agregarItem', obj);
    this.service.comunicacionesService.hideLoader();
    if (this._snackBar.valError(agregar_Item)) return;
    this._snackBar.open(`El producto  ${producto.codigo_producto} se agrego correctamente`);

    await this.listarProductosFacturas();
    await this.consultarProductosDevueltos();
  }

  async newDocTemporal() {
    var obj = {
      bodegas_doc_id: this.data.bodegas_doc_id,
      observacion: this.observacion,
      abreviatura: this.data.prefijo,
      tipo_id_tercero: this.cliente.tipo_id_tercero,
      tercero_id: this.cliente.tercero_id,
      prefijo_factura: this.factura.prefijo,
      numero_factura: this.factura.factura_fiscal,

    }    
    this.service.comunicacionesService.showLoader();
    let new_doc_temporal = await this.service.post('newDocTemporal', obj);
    this.service.comunicacionesService.hideLoader()
    if (this._snackBar.valError(new_doc_temporal)) return false;
    this.doc_tmp_id = new_doc_temporal.payload;
    return true;
  }

  async eliminarGetDocTemporal() {
    var obj = {
      doc_tmp_id: this.doc_tmp_id,
      listado: this.productosDevueltos,
      prefijo: this.factura.prefijo,
      numero_doc: this.factura.factura_fiscal,
      tipoDocumento: this.tipoDocumento
    }
    this.service.comunicacionesService.showLoader();
    let eliminar_get_doc_temporal = await this.service.post('eliminarGetDocTemporal', obj);
    this.service.comunicacionesService.hideLoader()
    if (this._snackBar.valError(eliminar_get_doc_temporal)) return false;
    this.router.navigate(['/documentosbodegas/DocumentosBodegas']);

  }

  async ngOnInit(): Promise<void> {
    
    this.doc_tmp_id = (this.data.doc_tmp_id != null && this.data.doc_tmp_id != "") ? this.data.doc_tmp_id : this.doc_tmp_id;
    if (this.esTemporal()) {
      this.observacion = this.data.observacion; 
      await this.listarClientes(this.data.tercero_id);
      this.cliente = this.listaClientes[0]; 
      await this.listarFacturas();
      this.factura=this.listaFacturas[0];
      await this.listarProductosFacturas();
      await this.consultarProductosDevueltos();
      await this.parametrosRetencion();
    }
  }

  inicializarTabla() {
    let width = 150;
    let columns:any = [
        {name: 'Torre', prop: 'torre', width: 150},
        {name: 'Codigo', prop: 'codigo_producto', width: 150},
        {name: 'Descripcion', prop: 'descripcion_producto', width: 450 },
        {name: 'Cantidad', prop: 'cantidad_resta', width: 150},
        {name: 'Fecha. Vencimiento', prop: 'fecha_vencimiento', width: 250},
        {name: 'Lote', prop: 'lote', width: 150},
        {name: 'IVA(%)',  prop: 'porc_iva', width: 150},
        {name: 'VLR/U',  prop: 'valor_unitario', width: 150},
        {name: 'Cantidad Ingresar',  prop: '', width: 150},
        {name: 'Opcion',  prop: 'dft_action', width: 150},
    ];
    this.colums.cols = columns;

    let columnsDevueltos:any = [
      {name: 'Torre', prop: 'torre', width: 150},
      {name: 'Codigo', prop: 'codigo_producto', width: 150},
      {name: 'Descripcion', prop: 'descripcion', width: 450 },
      {name: 'Fecha. Vencimiento', prop: 'fecha_vencimiento', width: 250},
      {name: 'Lote', prop: 'lote', width: 150},
      {name: 'Cantidad Ingresada', prop: 'cantidad', width: 150},
      {name: 'Gravemen(%)', prop: 'porc_iva', width: 150},
      {name: 'Costo', prop: 'total_costo', width: 150},

      {name: 'Opcion',  prop: 'dft_action', width: 150},
  ];
  this.colums.cols_devueltos = columnsDevueltos;

  }

}
