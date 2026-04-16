import { Component, OnInit, AfterViewInit, ElementRef, Inject, ViewChild, Input, NgModule } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar'; //Angular 15
//import { MatLegacySnackBar as MatSnackBar } from '@angular/material/legacy-snack-bar';    //Angular 14
import { DatatableComponent } from '@swimlane/ngx-datatable';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { ParametrizacionProductosClientesComponent } from '../parametrizacion-productos-clientes/parametrizacion-productos-clientes.component';
import { ParametrizacionProductosClientesService } from '../../../services/parametrizacion/parametrizacion-productos-clientes/parametrizacion-productos-clientes.service';
import Tabla from '../../../helpers_g/tabla';
import { ColumnMode } from '@swimlane/ngx-datatable';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';
import { trigger, state, style, animate, transition } from '@angular/animations';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { Observable } from 'rxjs';
import { HttpClientModule } from '@angular/common/http';
import { BrowserModule } from '@angular/platform-browser';
import { DialogExcelUploadComponent } from '../../../component_utilities/dialog-excel-upload/dialog-excel-upload.component';
import { MatSlideToggleChange } from '@angular/material/slide-toggle'; // La nueva ruta
//import { MatLegacySlideToggleChange as MatSlideToggleChange } from '@angular/material/legacy-slide-toggle';


interface Food {
  value: string;
  viewValue: string;
}
export interface DialogData {

}

@Component({
  selector: 'app-modificar-contrato.component',
  templateUrl: './modificar-contrato.component.html',
  styleUrls: ['./modificar-contrato.component.scss'],
  animations: [
    trigger('botonAnimacion', [
      state('normal', style({ backgroundColor: '#c01b1b' })),
      state('activo', style({ backgroundColor: '#ff0000' })),
      transition('normal <=> activo', animate('0.5s'))
    ])
  ]
})
export class ModificarContratosComponent implements OnInit, AfterViewInit {

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    //private modificar: ParametrizacionProductosClientesComponent,
    private service: ParametrizacionProductosClientesService,
    public dialog: MatDialog,
    private _snackBar: SnackBarService,
    private _snackBarA: MatSnackBar,
    public tabla: Tabla) { }

  ngOnInit(): void {

    // this.setIpAddress(); NOTA: Sirve para optener la ip publica

    // console.log(`this.data*************************************`, this.data);
    this.actualizarContrato();
    this.actualizarPrecioPactado;
    this.listarVendedor();
    //this.listarProductosAgregar();
    this.listadoProductosContrato();
    this.inicializarTablaProducto();
    this.unidadNegocio();
    this.unidadNegocioActual();

    this.inicializarTablaAgregaralContrato();
    this.tabla.resizeTable(600);

    this.ivaa = this.data.facturar_iva === '1';
    this.autorizacionn = this.data.sw_autorizacion === '1';
    this.sincronizaa = this.data.sw_sincroniza === '1';

    this.data.porcentaje_marcas = this.formatPercentage(this.data.porcentaje_marcas);
    this.data.porcentaje_genericos = this.formatPercentage(this.data.porcentaje_genericos);
    this.data.porcentajes_insumos = this.formatPercentage(this.data.porcentajes_insumos);
    this.data.contrato_valor = this.formatPercentage(this.data.contrato_valor);

  }


  tipoNegocio: any[] = [];
  unidadesNegocio: any[] = [];
  IngresoTipoBusqueda: any;
  valueTipoBusqueda: any = this.data.tipo_contrato;
  toggleState = false;
  resultadoFile: any;
  mostrarTablaYBoton: boolean = false;
  filtroBusqueda: string = '';
  filtroBusqueda1: string = '';
  filtroBusqueda2: string = '';
  filtroBusqueda3: string = '';
  ip: any
  agregarJustificacion: any;
  agregarPrecioVenta: any;
  isDisabled = true;
  ivaa: any;
  sincronizaa: any;
  autorizacionn: any;
  previousPrecioPactado: { [key: string]: number | null } = {};

  estadoBoton = 'normal';
  editingTextoRowIndex: number | null = null;
  editingRowIndex: number | null = null;
  showStep = "show";
  columnas: any = this.tabla.columnas;
  columnasAgregar: any = { cols: [], allColumns: [] };
  vendedores: any[] = [];
  vendedor: any;
  productos: any[] = [];
  producto: any;
  fechaInicial: any;
  fechaFinal: any;
  listaProductosAgregar: any[] = [];
  listarProductosContrato: any[] = [];
  tipobusquedaProducto: object = {};
  loading: boolean = false;
  listProducto: any = [];
  columnasProdutos: any = { ...this.tabla.columnas };
  columnasLotes: any = { ...this.tabla.columnas };
  @ViewChild('my_table_5', { static: false, read: ElementRef }) my_table_5: ElementRef;
  @ViewChild('ngxDatatable') ngxDatatable: DatatableComponent;
  deshabilitar: boolean = true;


  tiposBusquedas = [
    { viewValue: "Cliente especifico", value: '1', placeholder: "Cliente especifico" },
    { viewValue: "Unidad de negocio", value: '2', placeholder: "Unidad de negocio" },
    { viewValue: "Contrato generico", value: '3', placeholder: "Contrato generico" },
  ];

  async actualizarContrato() {
    let obj = {
      // tipo_documento: this.data.tipo_documento,
      // documento: this.data.documento,
      contrato_cliente_id: this.data.numero_contrato,
      nombre_vendedor: this.data.vendedor_nombre,
      valor_contrato: this.data.contrato_valor,
      dias_plazo: this.data.dias_plazo,
      porcentaje_genericos: this.data.porcentaje_genericos,
      porcentaje_marcas: this.data.porcentaje_marcas,
      porcentajes_insumos: this.data.porcentajes_insumos,
      descripcion_contrato: this.data.descripcion_contrato,
      condiciones_cliente: this.data.condiciones_cliente,
      saldo: this.data.saldo,
      fecha_inicio2: this.data.fecha_inicio2,
      fecha_final2: this.data.fecha_final2,
      usuario_id: this.data.usuario_id,
      observaciones: this.data.observaciones,
      tipo_id_vendedor: this.vendedor.tipo_id_vendedor,
      vendedor_id: this.vendedor.vendedor_id,
      facturar_iva: this.data.facturar_iva,
      sw_sincroniza: this.data.sw_sincroniza,
      sw_autorizacion: this.data.sw_autorizacion,
    };
    let result = await this.service.post('actualizarContrato', obj);

    if (this._snackBar.valError(result)) return;
    this._snackBar.open('El contrato se ha actualizado correctamente.');
    // console.log("Actualizar Contratoo--------------", obj);
  }

  formatPercentageInput() {
    this.data.porcentaje_marcas = this.formatPercentage(this.data.porcentaje_marcas);
  }

  formatPercentageInput1() {
    this.data.porcentaje_genericos = this.formatPercentage(this.data.porcentaje_genericos);
  }

  formatPercentageInput2() {
    this.data.porcentajes_insumos = this.formatPercentage(this.data.porcentajes_insumos);
  }

  formatPercentageInput3() {
    this.data.contrato_valor = this.formatPercentage(this.data.contrato_valor);
  }

  formatPercentage(value: number): string {
    return parseFloat(value.toString()).toString();
  }

  onChange() {
    this.data.facturar_iva = this.ivaa ? '1' : '0';
    // console.log('this.ivaa------------', this.ivaa);
    // console.log('this.data.facturar_iva ------------', this.data.facturar_iva);
  }

  onChange2() {
    this.data.sw_sincroniza = this.sincronizaa ? '1' : '0';
    // console.log('this.sincronizaa------------', this.sincronizaa);
    // console.log('this.data.sw_sincroniza ------------', this.data.sw_sincroniza);
  }

  onChange1() {
    this.data.sw_autorizacion = this.autorizacionn ? '1' : '0';
    // console.log('this.autorizacionn------------', this.autorizacionn);
    // console.log('this.data.sw_autorizacion ------------', this.data.sw_autorizacion);
  }



  async listarVendedor() {
    let vendedores = await this.service.get('listarVendedor', {});
    this.vendedores = vendedores.payload;
    if (this.data.vendedor_id) {
      let vendedor = { tipo_id_vendedor: this.data.tipo_id_vendedor, vendedor_id: this.data.vendedor_id, descripcion: this.data.vendedor_nombre }
      this.vendedor = vendedor;
    }
    // console.log('vendedores-----------------------*****************', this.vendedores);

  }

  async unidadNegocioActual() {

    let obj = {
      codigo_unidad_negocio: this.data.codigo_unidad_negocio,
    }

    // console.log('unidadNegocio obj ------------->', obj);

    let uNegocio = await this.service.get('unidadNegocioActual', obj);
    this.unidadesNegocio = uNegocio.response[0];
    // console.log('this.unidadesNegocio <------------------->', this.unidadesNegocio);

  }

  async unidadNegocio() {
    let tNegocio = await this.service.get('unidadNegocio', {});
    this.tipoNegocio = tNegocio.response
    // console.log('this.tipoNegocio <------------------>', this.tipoNegocio);
  }

  /**
    * asigna valor a las valirables
    * @param model nombre de la variable
    * @param event valor que se quiere asignar
  */
  asignar(campo: string, $event, padre = undefined) {
    if (padre) {
      this[padre][campo] = $event;
    } else {
      this[campo] = $event;
    }
  }

  async omitirPrimeraOpcion(propiedad: string, valor: any) {
    if (valor === "0") {
      return; // Evita que se asigne el valor si es "0"
    }
    this[propiedad] = valor;
  }

  obtenerFecha(type: String, event: any) {
    let fecha = event;
    this.fechaInicial = (type === 'I') ? fecha : this.data.fecha_inicio2;
    this.fechaFinal = (type === 'F') ? fecha : this.data.fecha_final2;
    // console.log("Fecha inicio .................", this.fechaInicial);
  }

  async listadoProductosContrato() {
    let contratoId = this.data.numero_contrato;
    let productos = await this.service.get('listadoProductosContrato', { contratoId });
    this.listarProductosContrato = productos.response.map(producto => {
      producto.precio_pactado = parseFloat(producto.precio_pactado);
      producto.costo_ultima_compra = parseFloat(producto.costo_ultima_compra);
      return producto;
    });
    // console.log('Productos cargados:', this.listarProductosContrato);
  }


  async buscarProducto(event) {
    this.loading = true;
    var filtro = {
      filtroBusqueda: this.filtroBusqueda,
      filtroBusqueda1: this.filtroBusqueda1,
      filtroBusqueda2: this.filtroBusqueda2,
      filtroBusqueda3: this.filtroBusqueda3,
    }

    // console.log('filtroBusqueda+++++++++++++++++', this.filtroBusqueda);
    // console.log('filtroBusqueda1+++++++++++++++++', this.filtroBusqueda1);
    await this.listarProductosAgregar(filtro);
    this.mostrarTablaYBoton = true;
  }

  async listarProductosAgregar(filtro) {
    let obj = {
      contratoId: this.data.numero_contrato,
      filtroBusqueda: filtro.filtroBusqueda,
      filtroBusqueda1: filtro.filtroBusqueda1,
      filtroBusqueda2: filtro.filtroBusqueda2,
      filtroBusqueda3: filtro.filtroBusqueda3,
      filtroCodigoArchivoplano: null,
      contrato_cliente_id: this.data.numero_contrato,
    };
    // console.log('obj de listarProductosAgregar-------------------', obj);

    let listar = await this.service.get('listarProductosAgregar', obj);
    if (this._snackBar.valError(listar)) return;

    this.listaProductosAgregar = listar.response.map((producto: any) => {
      return {
        ...producto,
        justificacion: '', // Agregar la propiedad justificacion a cada producto
        precio_venta: null,
        agregar: false,
      };
    });
    // console.log('listaProductosAgregar  en listarProductosAgregar xdxdxdxdxdxd', this.listaProductosAgregar);


  }

  async actualizarPrecioPactado(row: any) {

    const rowId = row.contrato_cliente_id;

    if (!this.previousPrecioPactado[rowId]) {
      this.previousPrecioPactado[rowId] = parseFloat(row.precio_pactado); // Almacenas el valor original solo la primera vez
    }

    const nuevoPrecioPactado = parseFloat(row.precio_pactado);
    const costoUltimaCompra = parseFloat(row.costo_ultima_compra);

    // Validation for precio pactado equal to the previous one
    if (this.previousPrecioPactado[rowId] === nuevoPrecioPactado) {
      this._snackBarA.open('El número digitado es igual al anterior.', 'Cerrar', {
        duration: 4500,
        verticalPosition: 'top'
      });

      this.previousPrecioPactado[rowId] = null

      return;
    }

    // Validation for justification if precio_pactado is less than costo_ultima_compra
    if (nuevoPrecioPactado < costoUltimaCompra && (!row.justificacion || row.justificacion.length < 20)) {
      this._snackBarA.open('Debe ingresar una justificación de al menos 20 caracteres si el precio pactado es menor que el costo de la última compra.', 'Cerrar', {
        duration: 4500,
        verticalPosition: 'top'
      });

      // console.log('Fecha Inicio:', this.data.fecha_inicio2);
      // console.log('Fecha Final:', this.data.fecha_final2);

      return;
    }

    // if (nuevoPrecioPactado > costoUltimaCompra && (row.justificacion || row.justificacion.length > 0)) {
    //   this._snackBarA.open('Se quito la justificacion. El precio venta es mayor que el costo.', 'Cerrar', {
    //     duration: 4500,
    //     verticalPosition: 'top'
    //   });
    //   row.justificacion = null;
    // }

    // Proceed with the update if all validations pass
    let obj = {
      contrato_cliente_id: row.contrato_cliente_id,
      codigo_producto: row.codigo_producto,
      precio_pactado: nuevoPrecioPactado,
      justificacion: row.justificacion
    };

    // console.log('actualizarPrecioPactado obj-----------------', obj);

    let result = await this.service.post('actualizarPrecioPactado', obj);
    if (this._snackBar.valError(result)) return;
    this._snackBar.open('El valor ha sido actualizado');

    // Update the previousPrecioPactado only after a successful update
    this.previousPrecioPactado[rowId] = nuevoPrecioPactado;
  }

  async agregarProducto() {
    // Filtrar productos que tienen el checkbox marcado
    let productosSeleccionados = this.listaProductosAgregar.filter(producto => producto.agregar);

    if (productosSeleccionados.length === 0) {
      this._snackBarA.open('No se ha seleccionado ningún producto.', 'Cerrar', {
        duration: 4500,
        verticalPosition: 'top'
      });
      return;
    }

    // Crear el objeto para enviar al servicio
    let obj = productosSeleccionados.map(producto => ({
      contrato_cliente_id: this.data.numero_contrato,
      codigo_producto: producto.codigo,
      descripcion: producto.descripcion,
      requiere_autorizacion: producto.requiere_autorizacion,
      costoUltimaCompra: producto.costo_ultima_compra,
      justificacion: producto.justificacion,
      precio_pactado: producto.precio_venta,
      checkBox: producto.agregar,
      ip: this.ip,
    }));

    // Crear un mapa para detectar productos duplicados
    let productoMapeo = {};
    for (let producto of obj) {
      if (productoMapeo[producto.codigo_producto]) {
        productoMapeo[producto.codigo_producto]++;
      } else {
        productoMapeo[producto.codigo_producto] = 1;
      }
    }

    // Validar todos los productos antes de enviarlos
    for (let productoSeleccionado of obj) {
      const precio_venta1 = parseFloat(productoSeleccionado.precio_pactado);
      const costo_ultima_compra1 = parseFloat(productoSeleccionado.costoUltimaCompra);
      const justificacion1 = productoSeleccionado.justificacion;

      // console.log('productoSeleccionado - - - - - - - - - - - - ', productoSeleccionado);


      // Validar productos duplicados
      if (productoMapeo[productoSeleccionado.codigo_producto] > 1) {
        this._snackBarA.open(`El producto con código ${productoSeleccionado.codigo_producto} está duplicado.`, 'Cerrar', {
          duration: 6500,
          verticalPosition: 'top'
        });
        return; // Detener el envío si hay un producto duplicado
      }

      // Validar que se haya ingresado un precio de venta
      if (!precio_venta1 || isNaN(precio_venta1)) {
        this._snackBarA.open('Debe ingresar un precio de venta para el producto seleccionado.', 'Cerrar', {
          duration: 4500,
          verticalPosition: 'top'
        });
        return; // Detener el envío si falta el precio de venta
      }

      // Validar justificación si el precio pactado es menor que el costo de la última compra
      if (precio_venta1 < costo_ultima_compra1 && (!justificacion1 || justificacion1.length < 20)) {
        this._snackBarA.open('Debe ingresar una justificación de al menos 20 caracteres si el precio pactado es menor que el costo de la última compra.', 'Cerrar', {
          duration: 4500,
          verticalPosition: 'top'
        });
        return; // Detener el envío si falta la justificación
      }

      // Validar justificación si el precio pactado es MAYOR que el costo de la última compra
      // if (precio_venta1 > costo_ultima_compra1 && (justificacion1 || justificacion1.length > 0)) {
      //   this._snackBarA.open('Debe de quitar la justificación. El precio venta es mayor que el costo.', 'Cerrar', {
      //     duration: 4500,
      //     verticalPosition: 'top'
      //   });
      //   return; // Detener el envío si falta la justificación
      // }
    }

    // Si todas las validaciones pasan, enviar los productos
    for (let productoSeleccionado of obj) {
      let result = await this.service.post('agregarProducto', productoSeleccionado);
      if (this._snackBar.valError(result)) return;

      this._snackBar.open(`El producto fue agregado con éxito`);
    }

    // Actualizar la lista de productos después de enviar todos

    this.listadoProductosContrato();
  }




  async agregarProductoFile(productos) {
    // console.log("agregarProductoFile productos ------------------->>>>>>>", productos);

    let errorEnProceso = false;

    // Iterar sobre los productos y extraer los códigos de los productos
    let codigosProductos = productos.map(producto => producto.codigo_producto).join(',');

    // Crear el objeto de solicitud incluyendo los códigos concatenados
    let objeto = {
      contratoId: this.data.numero_contrato,
      filtroBusqueda: null,
      filtroBusqueda1: null, // Enviamos los códigos de productos
      filtroBusqueda2: null,
      filtroCodigoArchivoplano: codigosProductos,
      filtroBusqueda3: null,
      contrato_cliente_id: this.data.numero_contrato,
    };

    // console.log('Objeto a enviar:', objeto);

    let listar = await this.service.get('listarProductosAgregar', objeto);
    if (this._snackBar.valError(listar)) return;

    // console.log('listar en agregarProductoFile', listar);

    // Mapeo de productos del Excel con los datos adicionales
    let productosConDetalles = productos.map(producto => {
      let detalle = listar.response.find(item => item.codigo === producto.codigo_producto);

      if (!detalle) {
        console.error(`No se encontró el detalle para el producto con código: ${producto.codigo_producto}`);
        return null;
      }

      return {
        contrato_cliente_id: this.data.numero_contrato,
        codigo_producto: producto.codigo_producto,
        justificacion: producto.justificacion,
        precio_pactado: producto.precio_pactado,
        filtroBusqueda1: producto.codigo_producto,
        descripcion: detalle.descripcion,
        requiere_autorizacion: detalle.requiere_autorizacion,
        costo_ultima_compra: detalle.costo_ultima_compra,
        precio_regulado: detalle.precio_regulado
      };
    }).filter(producto => producto !== null);

    // console.log('agregarProductoFile productos con detalles:', productosConDetalles);

    // console.log('agregarProductoFile objj-+++++++++++++++>>>>>>>>>>>>>>>', productosConDetalles);

    // Verificar duplicados
    let productosMap = {};
    for (let producto of productosConDetalles) {
      if (productosMap[producto.codigo_producto]) {
        productosMap[producto.codigo_producto]++;
      } else {
        productosMap[producto.codigo_producto] = 1;
      }
    }

    // Validar todos los productos antes de enviar
    for (let productoSeleccionado of productosConDetalles) {
      const precio_venta1 = parseFloat(productoSeleccionado.precio_pactado);
      const justificacion1 = productoSeleccionado.justificacion;
      const costo_ultima_compra1 = productoSeleccionado.costo_ultima_compra;


      if (productosMap[productoSeleccionado.codigo_producto] > 1) {
        this._snackBarA.open(`El producto con código ${productoSeleccionado.codigo_producto} está duplicado.`, 'Cerrar', {
          duration: 6500,
          verticalPosition: 'top'
        });
        errorEnProceso = true;
        break;
      }

      if (precio_venta1 < costo_ultima_compra1 && (!justificacion1 || justificacion1.length < 20)) {
        this._snackBarA.open('Debe ingresar una justificación de al menos 20 caracteres si el precio pactado es menor que el costo de la última compra.', 'Cerrar', {
          duration: 4500,
          verticalPosition: 'top'
        });
        errorEnProceso = true;
        break; // Detener la validación y no enviar ningún producto
      }

      if (!precio_venta1 || isNaN(precio_venta1)) {
        this._snackBarA.open('Debe ingresar un precio de venta para el producto seleccionado.', 'Cerrar', {
          duration: 4500,
          verticalPosition: 'top'
        });
        errorEnProceso = true;
        break; // Detener la validación y no enviar ningún producto
      }
    }

    // Actualizar la lista de productos en la tabla independientemente de errores
    this.listaProductosAgregar = [
      ...this.listaProductosAgregar,
      ...productosConDetalles.map(producto => ({
        codigo: producto.codigo_producto,
        justificacion: producto.justificacion,
        precio_venta: producto.precio_pactado,
        filtroBusqueda1: producto.filtroBusqueda1,
        descripcion: producto.descripcion,
        requiere_autorizacion: producto.requiere_autorizacion,
        costo_ultima_compra: producto.costo_ultima_compra,
        precio_regulado: producto.precio_regulado,
        agregar: true, // Marcar si el producto está listo para ser enviado
      }))
    ];

    // console.log('listaProductosAgregar actualizada ', this.listaProductosAgregar);

    // Mostrar la tabla incluso si hay errores
    this.mostrarTablaYBoton = true;

    // Si hubo algún error en la validación, no se envían productos
    if (errorEnProceso) {
      console.log('No se enviaron productos debido a errores de validación.');
      return;
    }

    // Si la validación fue exitosa, enviar productos
    for (let productoSeleccionado of productosConDetalles) {
      let result = await this.service.post('agregarProducto', productoSeleccionado);
      if (this._snackBar.valError(result)) return;

      this._snackBar.open(`El producto fue agregado con éxito`);
    }

    // Actualizar la lista de productos en el contrato
    this.listadoProductosContrato();
  }

  async openUploadFile() {
    // Limpiar la tabla antes de cargar nuevos productos desde el Excel
    this.listaProductosAgregar = [];
    this.mostrarTablaYBoton = false;

    let columnas = ['codigo_producto', 'precio_pactado', 'justificacion'];
    const dialogRef = this.dialog.open(DialogExcelUploadComponent, {
      data: { ctrl: this, metodo: this.agregarProductoFile, columnas, title: 'Cargar productos al contrato', descripcion: 'Solo se agregaran a la cotización los productos que son 100% validos.' },
      disableClose: true,
      height: '95%',
    });
  }



  onToggleChange(event: MatSlideToggleChange) {
    this.toggleState = event.checked;
    if (this.toggleState) {
      this.openUploadFile(); // Llama al método si el toggle está en true
      this.mostrarTablaYBoton = false;
    } else {
      this.mostrarTablaYBoton = false;
    }
  }


  async RemoveProductAlert(row) {
    const dialogRef = this.dialog.open(DialogConfirmarComponent, { data: { title: `¿Estas seguro de eliminar el Producto?`, mensaje: `Desea eliminar el producto ${row.codigo_producto}?` } });
    dialogRef.afterClosed().subscribe(async result => {

      if (result == true) {
        await this.removeProduct(row);
        //await this.actuTabla();
        await this.listadoProductosContrato();
      }

    })
  }

  async removeProduct(row: any) {
    let obj = {
      contrato_cliente_id: row.contrato_cliente_id,
      codigo_producto: row.codigo_producto
    };

    let result = await this.service.post('removeProduct', obj)
    if (this._snackBar.valError(result)) return;
    this._snackBar.open('El producto fue eliminado con exito');

    if (this.listarProductosContrato.length < 2) {
      this.listarProductosContrato = [];
    }

  }

  async removeAllProducts() {
    let obj = {
      contrato_cliente_id: this.data.numero_contrato,
    };

    let result = await this.service.post('removeAllProducts', obj)
    // console.log('obj remover todo_producto----------', obj);

    if (this._snackBar.valError(result)) return;
    this._snackBar.open('Los productos fueron eliminados con exito');

    this.listarProductosContrato = [];

  }

  async removeAllProductsAlert() {
    this.estadoBoton = 'activo';
    const dialogRef = this.dialog.open(DialogConfirmarComponent, { data: { title: `¿Estas seguro de eliminar TODOS los productos del contrato?` } });
    dialogRef.afterClosed().subscribe(async result => {

      if (result == true) {
        await this.removeAllProducts();
        await this.listadoProductosContrato();
      }
    })
    setTimeout(() => {
      this.estadoBoton = 'normal';
    }, 1000); // Restablece el estado después de 1 segundo
  }

  async actuTabla() {
    setTimeout(() => {
      this.ngxDatatable.element.click();
    }, 500); // Espera 500ms antes de simular el clic
  }


  inicializarTablaProducto() {
    let columns: any = [
      { name: 'Código', prop: 'codigo_producto', porcent: 8 },
      { name: 'descripción', prop: 'nombre_producto', porcent: 25 },
      { name: 'Autorización', prop: 'requiere_autorizacion', porcent: 10 },
      { name: 'P. regulado', prop: 'precio_regulado', porcent: 10 },
      { name: 'Última Compra', prop: 'costo_ultima_compra', porcent: 10 },
      { name: 'Precio Venta', prop: 'precio_pactado', porcent: 10 },
      { name: 'justificación', prop: 'justificacion', porcent: 10 },
      { name: 'Actualizar', porcent: 7 },
      { name: 'Borrar', porcent: 6 },
    ];
    this.columnas.cols = [...columns];
    //}
  }

  inicializarTablaAgregaralContrato() {
    let columnas: any = [
      { name: 'Código', prop: 'codigo', porcent: 10 },
      { name: 'descripción', prop: 'descripcion', porcent: 29 },
      { name: 'Autorización', prop: 'requiere_autorizacion', porcent: 10 },
      { name: 'precio regulado', prop: 'precio_regulado', porcent: 12 },
      { name: 'Costo Última Compra', prop: 'costo_ultima_compra', porcent: 16 },
      { name: 'Precio venta', prop: '', porcent: 10 },
      { name: 'justificación', prop: '', porcent: 12 },
      { name: 'Agregar', prop: '', porcent: 7 },
    ];
    this.columnasAgregar.cols = [...columnas]
  }

  ngAfterViewInit(): void {
    const item = this.my_table_5.nativeElement;
    new ResizeObserver((entries) => {
      this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
      this.columnasAgregar.cols = this.tabla.responseTabla(this.columnasAgregar.cols, entries);
    }).observe(item);

    this.actualizarContrato();
  }

  // Método para limpiar y convertir el valor a número
  limpiarValor(valor: any): number {
    if (typeof valor === 'string') {
      // Reemplazar cualquier carácter no deseado y convertir a número
      return parseFloat(valor.replace(/[^0-9.-]+/g, ''));
    } else if (typeof valor === 'number') {
      return valor; // Si ya es un número, lo devolvemos tal cual
    } else {
      // En caso de que el valor sea nulo o indefinido, devolvemos 0 o algún valor predeterminado
      return 0;
    }
  }


  // Método para comparar los valores
  esPrecioVentaMasBajo(precioPactado: any, costoUltimaCompra: any): boolean {
    const precioNumerico = this.limpiarValor(precioPactado);
    const costoNumerico = this.limpiarValor(costoUltimaCompra);
    return precioNumerico < costoNumerico;
  }

  formatNumber(value: number): string {
    return new Intl.NumberFormat('es-ES').format(value);
  }

  formatNumberInput(value: number): string {
    // Si el valor es entero (sin decimales relevantes)
    if (value % 1 === 0) {
      return value.toString(); // Muestra solo el número entero
    }

    return new Intl.NumberFormat('es-ES', {
      minimumFractionDigits: 4,
      maximumFractionDigits: 4
    }).format(value);
  }

  onBlur(row: any, index: number): void {
    row.precio_pactado = parseFloat(row.precio_pactado); // Mantén el valor como flotante
    // console.log('Precio pactado después de blur:', row.precio_pactado);
    this.editingRowIndex = null;
  }


  isEditing(index: number): boolean {
    return this.editingRowIndex === index;
  }

  enableEditing(index: number, row: any): void {
    this.editingRowIndex = index;
    const rowId = row.contrato_cliente_id; // O el identificador único que estés usando

    if (!this.previousPrecioPactado[rowId]) {
      this.previousPrecioPactado[rowId] = parseFloat(row.precio_pactado); // Almacenas el valor original solo la primera vez
      //console.log('se ejecuta enable dentro del if - - - - - - - - - ', this.previousPrecioPactado[rowId]);
    }
  }


  onBlurTexto(row: any, index: number): void {
    this.editingTextoRowIndex = null;
  }

  isEditingTexto(index: number): boolean {
    return this.editingTextoRowIndex === index;
  }

  // enableEditingTexto(index: number): void {
  //     this.editingTextoRowIndex = index;
  // }

  enableEditingTexto(row: any, index: number): void {
    const precioPactado = parseFloat(row.precio_pactado);
    const costoUltimaCompra = parseFloat(row.costo_ultima_compra);

    if (!isNaN(precioPactado) && !isNaN(costoUltimaCompra) && precioPactado < costoUltimaCompra) {
      this.editingTextoRowIndex = index;
    } else {

      this.editingTextoRowIndex = index;

      // this._snackBarA.open('No se puede editar este campo porque "Precio Venta" no es menor que "Ultima Compra".', 'Cerrar', {
      //   duration: 3000,
      //   verticalPosition: 'top'
      // });
    }
  }

  enableEditingTexto1(row: any, index: number): void {
    const precio_venta = parseFloat(row.precio_venta);
    const costo_ultima_compra = parseFloat(row.costo_ultima_compra);

    if (!isNaN(precio_venta) && !isNaN(costo_ultima_compra) && precio_venta < costo_ultima_compra) {
      this.editingTextoRowIndex = index;
    } else {

      this.editingTextoRowIndex = index;

      // this._snackBarA.open('No se puede editar este campo porque "Precio Venta" no es menor que "Ultima Compra".', 'Cerrar', {
      //   duration: 3000,
      //   verticalPosition: 'top'
      // });
    }
  }


}

export class ErroresArchivoPlanoClientes {

  constructor(
    public dialogRef: MatDialogRef<ErroresArchivoPlanoClientes>,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) {
    console.log(this.data);
  }

  onNoClick(): void {
    this.dialogRef.close();
  }
}
