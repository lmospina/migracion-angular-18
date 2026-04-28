import { Component, OnInit, Inject, ViewChild, ElementRef, AfterViewInit  } from '@angular/core';
import { global } from '../../../../helpers_g/global';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import Form from '../../../../helpers_g/form';
// import { ListarProductosClientesService } from '../../../../services/pedidos/gestionar-pedidos-clientes/listar-productos-clientes/listar-productos-clientes.service';
import { BaseApiService } from '../../../../services/base-api.service'
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import Tabla from '../../../../helpers_g/tabla';
import Texto from '../../../../helpers_g/texto';
import { ProductoDisponibilidadComponent } from './../producto-disponibilidad/producto-disponibilidad.component';

export interface DialogData {
    cliente: any;
    vendedorSelecionado: any;
    sedeSeleccionada: any;
    laboratorios: any;
    tipo: number;
    tipoProductoId: string;
    numeroCotizacion: number;
    numeroPedido:  number;
    change: boolean;
}


@Component({
  selector: 'app-listar-productos-clientes',
  templateUrl: './listar-productos-clientes.component.html',
  styleUrls: ['./listar-productos-clientes.component.scss'],
  providers: [BaseApiService]
})
export class ListarProductosClientesComponent implements OnInit, AfterViewInit {

    info: any = {
        texto: '',
    };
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
    busqueda: number = 0;
    laboratorio: any = {};
    tipoProducto: any = {};
    terminoBusqueda: string = '';
    convencion: boolean = false;
    loading: boolean = false;
    busqAvanzada:any = {
        codigo: '',
        descripcion: '',
        molecula: '',
        concentracion: '',
    }
    listaProductos:any[]  = [];
    columnas:any = {...this.tabla.columnas};

    tiposBusqueda:Array<any> = [
        { text: "Descripcion", value: 0, placeholder: "Descripcion" },
        { text: "Codigo", value: 2, placeholder: "Codigo Producto" },
        { text: "Molecula", value: 1, placeholder: "Molecula", divide: true },
        // { text: "Busqueda Avanzada", value: null, placeholder: "" }
    ];

    avanzada =  { text: "Busqueda Avanzada", value: null, placeholder: "" };

    bods:any = this.tabla.bods;

    tipoBusqueda:any = this.tiposBusqueda[0];

    permisos:any = {
        crearCotizacion: global.obtenerPermiso(this.srvc.modulo.opciones, 'sw_crear_cotizacion'),
        crearCotizacionMultiple: global.obtenerPermiso(this.srvc.modulo.opciones, 'sw_crear_cotizacion_multiple'),
        modificarPedido: global.obtenerPermiso(this.srvc.modulo.opciones, 'sw_modificar_pedido'),
    };


    @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;
    opened_: boolean;


    constructor(
        public dialogRef: MatDialogRef<ListarProductosClientesComponent>,
        @Inject(MAT_DIALOG_DATA) public data: DialogData,
        private srvc: BaseApiService,
        private _snackBar: SnackBarService,
        public form: Form,
        public tabla: Tabla,
        public texto: Texto,
        public dialog: MatDialog,
    ) {
        this.srvc.setRouteKey('getionarPedidosClientes');
        //Laboratorio seleccionado
        this.laboratorio = this.data.laboratorios[0];
        if(this.data.tipoProductoId){
            let tipo = this.obtenerTipoProdcucto(this.data.tipoProductoId);
            this.tipoProducto = tipo;
        }

        // this.data.numeroCotizacion = 295757;
    }

    ngOnInit(): void {
        this.inicializarTabla();
        this.tabla.resizeTable(600);
        this.subscribeOpenedMenu()
    }

    inicializarTabla() {
        let width = 90;
        this.columnas.cols = [
            {name: 'Código', porcent: 8, prop: 'codigo_producto', mostrar: false},
            {name: 'Nombre', prop: 'descripcion_producto', porcent: 40},
            {name: 'Bods', porcent: 4, prop: 'nombre_bodega', mostrar: false},
            {name: 'Cum', prop: 'codigo_cum', porcent: 6},
            {name: '#Cod.invima/F.Ven', porcent: 14, prop: 'nInvima'},
            {name: '$ Regulado', porcent: 5},
            {name: '$ Venta', porcent: 4, prop: 'precio', mostrar: false},
            {name: 'Iva', porcent: 4, prop: 'nIva',  type: 'numbers'},
            {name: 'Stock', prop: 'existencia', porcent: 4, type: 'number'},
            {name: 'Dispo.', prop: 'cantidad_disponible', porcent: 4,  type: 'number'},
            {name: 'Cantidad', porcent: 4 , prop: 'cantidad_solicitada', mostrar: false},
            {name: 'Opciones', porcent: 3},

        ];
    //}
    }

    ngAfterViewInit(): void {
        const item = this.my_table_.nativeElement;
        new ResizeObserver((entries) => {
            this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
            console.log("this.columnas.cols >>>>> ", this.columnas.cols);

        }).observe(item);
     }

    asignar(campo:string, $event){
        this[campo] = $event;
    }

    subscribeOpenedMenu(){
        this.srvc.csSrvc.opened_.subscribe(opened_ => {
          this.opened_ = opened_;
          this.tabla.resizeTable(600);
        })
    }


    async buscarProductos(event: any) {
        console.log('buscarProductos *************************', this.data.cliente);
        if (this.form.enterOrNoButton(event.which)) {
            await this.busquedaProductos();
        }
    }

    async busquedaProductos(tipoBusqueda = 0) {
        this.busqueda = tipoBusqueda;
        //this.service.cService.showLoader();
        this.loading = true;
        this.listaProductos = [];
        let obj = this.obtenerObjeto(tipoBusqueda);
        let productosCLientes = await this.srvc.get('listarProductosClientes', obj);
        this.loading = false;
        //this.service.cService.hideLoader();
        if(this._snackBar.valError(productosCLientes)) {return;}
        this.listaProductos = productosCLientes.payload;
        if(this.listaProductos.length == 0)
            this._snackBar.open('No se encontraron productos', 'w');
        else {
                this.listaProductos = this.listaProductos.map(row => {
                    row.nInvima = `${row.codigo_invima} / ${row.vencimiento_codigo_invima}`;
                    row.nIva = `${parseInt(row.iva)} %`;
                    return row;
                })
            }

    }



    obtenerObjeto(tipoBusqueda){
        let tipoProducto = this.tipoProducto.id || this.data.tipoProductoId || '';
        console.log('this.busqAvanzada.laboratorio', this.busqAvanzada.laboratorio);
        console.log('this.laboratorio.laboratorio', this.laboratorio);
        console.log('this.data.cliente', this.data.cliente);
        return {
            pagina: 1,
            tipoProducto,
            tipoBusqueda,
            tipoPedido: this.data.tipo,
            contratoClienteId: this.data.cliente.contrato_cliente_id,
            terminoBusqueda: this.terminoBusqueda,
            tipoFiltro: this.tipoBusqueda.value,
            laboratorioId: tipoBusqueda == 1 ? (this.busqAvanzada.laboratorio?.laboratorio_id || '')  : this.laboratorio.laboratorio_id,
            codigo: tipoBusqueda == 1 ? this.busqAvanzada.codigo : '',
            descripcion: tipoBusqueda == 1 ? this.busqAvanzada.descripcion : '',
            molecula: tipoBusqueda == 1 ? this.busqAvanzada.molecula : '',
            concentracion: tipoBusqueda == 1 ? this.busqAvanzada.concentracion : '',
            convencion: Number(this.convencion),
        };
    }

    busquedaAvanzada(){
        this.tipoBusqueda = this.avanzada;
        let obj:any = {laboratorios: this.data.laboratorios, busqueda: this.busqAvanzada};
        const dialogRef = this.dialog.open(BusquedaAvanzadaClientes, {
            data: obj, width: '100%', maxWidth: '35vw', maxHeight: '35vh', height: '100%',
        });

        dialogRef.afterClosed().subscribe(result => {
            this.tipoBusqueda = this.tiposBusqueda[0];
            console.log('estoy pasando', result);
            if(result && typeof result == 'object'){
                console.log('vamos bien omeeeeeeeeeeeeeeeeeeeeee', result);
                this.busqAvanzada = result;
                this.busquedaProductos(1);
            }
        });
    }

    async modalDispobilidad(row){
        if(row.cantidad_disponible > 0){
            let lotesProducto = await this.srvc.get('obtenerDisponibilidadLotes', {
                empresa: row.empresa_id,
                centroUtilidad: row.centro_utilidad,
                bodega: row.bodega,
                codigoProducto: row.codigo_producto,
                meses: true,
                activos: true,
                dispobibilidad: true,
                estadoAprobacion: '1'}, {loader: true});
            if(this._snackBar.valError(lotesProducto)) {return;}
            if(lotesProducto.payload?.lotes?.length){
                if(lotesProducto.payload?.cantidadPpendiente == 0 && row.cantidad_total_pendiente > 0)
                    this._snackBar.open('No se encontraron pendientes del producto ' + row.codigo_producto, 'w')
                let obj:any = {laboratorios: this.data.laboratorios, busqueda: this.busqAvanzada};
                this.dialog.open(ProductoDisponibilidadComponent, {
                    data: {...row, lotes: lotesProducto.payload.lotes}, width: '100%', maxWidth: '35vw', maxHeight: '100vh', height: 'auto',
                });
            } else this._snackBar.open('No se encontraron lotes para el producto ' + row.codigo_producto, 'e')
        } else this._snackBar.open('Canidad Disponible en 0 ', 'w')

    }


    obtenerTipoProdcucto(id){
        // console.log("obtenerTipoProdcucto ------------------ ",this.tiposProducto)
        return this.tiposProducto.find((item) => item.id == id);
    }


    onNoClick(): void {
        console.log('se cerrrooooooo this.data', this.data)
        this.dialogRef.close(this.data);
    }




    validarNumeroProductos () {

        //if (get_productos().length >= 60)
        //    return true;
        return false;

    };

    validaExistenciaCodigo(data) {
        let emp: any = JSON.parse(localStorage.getItem('data') || '{}');
        if (data.bodega !== emp.bodega_id && data.existe_producto_bodega_actual === 0) {
            data.cantidad_solicitada = "NE";//no existe en bodega
            return false;
        } else
            return true;
    };


    async solicitudProducto(producto: any) {
        console.log('producto **************************************************', producto);

    }


    async solicitarProducto(producto: any) {
        console.log('producto :::::::::::::::::', producto);

        //estadoInvima !== null Antes de entrar aqui debe hacer la validacion del codigo invima
        let tipo_producto = this.tiposProducto.find(item => item.id == producto.tipo_producto_id);
        console.log('this.data.tipo *****************************', this.data.tipo);

        if (this.data.tipo != 0 && this.data.tipo != 1) {
            this._snackBar.open('Error al obtener el tipo cotizacion, por favor vuelve a intentar.', 'w');
            return false;
        }else{

            console.log('validacion :',parseInt(producto.cantidad_disponible) <= 0);
            if(parseInt(producto.cantidad_solicitada) === 0 || this.texto.isEmpty(producto.cantidad_solicitada)){
                this._snackBar.open("La cantidad solicitada debe ser mayor a cero (0)", 'w'); return;
            }else if (parseInt(producto.cantidad_solicitada) > parseInt(producto.cantidad_disponible) || parseInt(producto.cantidad_disponible) <= 0) {
                this._snackBar.open("LA CANTIDAD INGRESADA " + producto.cantidad_solicitada + " ES MAYOR A LA DISPONIBLE " + producto.cantidad_disponible , 'w'); return;
            }else if(producto.sw_regulado == '1' && parseFloat(producto.precio_regulado) <= 1){
                this._snackBar.open("Esta marcado como regulado pero no tiene precio regulado", 'w'); return;
            }else if(producto.sw_regulado != '1' && parseFloat(producto.precio_regulado) > 0){
                this._snackBar.open("Tiene precio regulado pero no esta marcado como regulado", 'w'); return;
            }else if(parseFloat(producto.precio_regulado) > 0 && parseFloat(producto.precio) > parseFloat(producto.precio_regulado)){
                this._snackBar.open("El preio producto supera el regulado", 'w'); return;
            }else if(!tipo_producto?.cod){
                this._snackBar.open("No se pudo identificar el tipo de producto del producto", 'w'); return;
            } else if (!producto.tiene_costos){
                this._snackBar.open(`EL PRODUCTO NO TIENE COSTO DEFINIDO`, 'e'); return;
            }
            // else if (!producto.costo_contraria && this.data.tipo == 1) {
            //     this._snackBar.open(`EL PRODUCTO NO TIENE COSTO EN LA BODEGA CONTRARIA`, 'e'); return;
            // }
            //Esto se necisia?
            // else{
            //     $scope.Pedido.limpiar_productos();

       /*




                    //mensaje a mostrar cuando el producto tiene asociado un estado invima
                    let estadoInvima = producto.getEstadoInvima();
                    let mensaje = `<div class='alert alert-danger' style='margin-bottom:0px;' role='alert'>\
                                    <div style='float: left;'><span class='glyphicon glyphicon-warning-sign' style='font-size: 5em;margin: 10px;' aria-hidden='true'></span></div>\
                                    <div>\
                                            <span> <strong>Producto:</strong> " + producto.getDescripcion() + " <br><strong> Estado: " + estadoInvima + "</strong></span>\
                                            <br><br>\
                                            <center><span>¿Desea seleccionar el producto?</span></center>\
                                        </div>\
                                    </div>`;


                    */





            if (producto.precio > 0) {

                if(producto.codigo_invima){
                    const dialogRef = this.dialog.open(ConfirmAgregarProductoCLiente, {
                        data: producto, width: '100%', maxWidth: '35vw', maxHeight: '42vh', height: '100%',
                    });
                    await dialogRef.afterClosed().subscribe(result => {
                        console.log('epa', result);
                        if(result){
                            if(!this.texto.isEmpty(this.data.numeroPedido))
                                this.gestionarPedidos(producto);
                            else
                                this.gestionarCotizaciones(producto);
                        }
                    });
                } else {
                    if(!this.texto.isEmpty(this.data.numeroPedido))
                        this.gestionarPedidos(producto);
                    else
                        this.gestionarCotizaciones(producto);
                }

                //Hay que dar el tipo producto
                /*
                if(producto.estado_invima !== null){

                } else {
                    if(!this.texto.isEmpty(this.data.numeroPedido))
                        this.gestionarPedidos(producto);
                    else
                */

                //}


            } else {
                this._snackBar.open("El precio de venta debe ser mayor a cero (0)", 'w');
            }
            /**/
        }
    }


    async validarViabilidadProducto(producto) {
        let obj = this.obtenerObjProducto(producto);
        let response = await this.srvc.get('validacionViabilidadProducto', obj);
        return response;
    }

    obtenerObjProducto(producto: any){
        let cliente:any = this.data.cliente;
        let valorTotalIva = (Number(producto.precio_producto) * Number(producto.iva)) / 100;
        //se comenta debido a que el valor se debe gardar sin iva
        //let precioVentaIva = Number(producto.precio_producto) + valorTotalIva;
        let precioVentaIva = Number(producto.precio)
        return {
            codigoProducto: producto.codigo_producto,
            contratoClienteId: cliente.contrato_cliente_id,
            cantidadSolicitada: producto.cantidad_solicitada,
            iva: parseInt(producto.iva),
            tipoIdTercero: cliente.tipo_id_tercero,
            swUnidadMedida: cliente.sw_unidad_medida,
            tipoPedido: this.data.tipo,
            tipoProductoId: producto.tipo_producto_id,
            terceroId: cliente.tercero_id,
            empresa: producto.empresa_id,
            centro: producto.centro_utilidad,
            bodega: producto.bodega,
            precioProducto: producto.precio_producto,
            precioVentaIva
        };
    }


    async gestionarCotizaciones(producto) {

        this.loading = true;

        if(!this.data.numeroCotizacion){
            //Crear Cotizacion y Agregar Productos
            let viabilidad = await this.validarViabilidadProducto(producto);
            if(this._snackBar.valError(viabilidad)) {this.loading = false; return;}
            this.data.tipoProductoId = producto.tipo_producto_id;
            let insercion = await this.insertarCaberceraCotizacion();
            if(this._snackBar.valError(insercion)) {this.loading = false; return;}
            if(!insercion.payload?.pedido_cliente_id_tmp){
                this._snackBar.open('Se presento un error al crear la cotización', 'e');
                this.loading = false;
                return false;
            }
            this.data.numeroCotizacion = insercion.payload?.pedido_cliente_id_tmp;
            let tipo = this.obtenerTipoProdcucto(this.data.tipoProductoId);
            this.tipoProducto = tipo;
            this._snackBar.open('Se creo la cotizacion correctamente');
            this.data.change = true;
        }

        if(this.data.numeroCotizacion){
            let detalle = await this.insertarDetalleCotizacion(producto);
            console.log('detalle *************************************', detalle);
            if(this._snackBar.valError(detalle)) {this.loading = false; return;}
            if(detalle.payload){
                this.busquedaProductos(this.busqueda);
                this._snackBar.open('Producto agregado correctamente');
            }

            this.data.change = true;
            //Que cuando termine actualice?
        }


        this.loading = false;


            /*
            console.log('Test 1_B');
            // Agregar Productos a la Cotizacion
            that.insertar_detalle_cotizacion(function (resultado) {
                console.log('Test 1_B1');
                if (resultado)
                    that.buscar_productos_clientes();
            });
            */

    }

    async gestionarPedidos(producto) {
        console.log('gestionar pedidos ')
    }


    async insertarCaberceraCotizacion(){
        let obj = {... this.data};
        delete obj.laboratorios;
        let insertar = await this.srvc.post('insertarCotizacion', obj);
        console.log('insertarCaberceraCotizacion **********************', insertar);
        return insertar;
    }


    async insertarDetalleCotizacion(producto) {
        let obj: any = this.obtenerObjProducto(producto);
        obj.numeroCotizacion = this.data.numeroCotizacion;
        let response = await this.srvc.post('insertarDetalleCotizacion', obj);
        return response;
    }

    habilitarSeleccionProducto(){
        let respuesta = true;
        if (this.data.numeroPedido > 0){
            if(this.permisos.modificarPedido)
                respuesta = false;
        }else((this.data.tipo == 0 && this.permisos.crearCotizacion) || (this.data.tipo == 1 && this.permisos.crearCotizacionMultiple))
            respuesta = false;
        return respuesta;
    };



}

@Component({
    selector: 'busqueda-avanzada-clientes',
    template: `
            <div class="dft_flex_nowrap dft_justify_center dft_align_center">
                <mat-toolbar>
                    <span style="margin-inline: auto;">¿Desea seleccionar el producto?</span>
                </mat-toolbar>
            </div>
            <div mat-dialog-content>

                <div class="container"  class='alert alert-danger'>
                <svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 24 24" fill="#a94442"><path d="M12 5.177l8.631 15.823h-17.262l8.631-15.823zm0-4.177l-12 22h24l-12-22zm-1 9h2v6h-2v-6zm1 9.75c-.689 0-1.25-.56-1.25-1.25s.561-1.25 1.25-1.25 1.25.56 1.25 1.25-.561 1.25-1.25 1.25z"/></svg>
                <br><span> <strong>Producto:</strong> {{ producto.descripcion_producto }} <br><strong> Estado: {{ producto.estado_invima }}</strong></span>
                </div>
            </div>
            <div mat-dialog-actions style="direction: rtl;">
                <button mat-button class="_bg_primary _color_white dft_mr_right_5" [mat-dialog-close]="true">Si</button>
                <button mat-button class="_bg_primary _color_white dft_mr_right_5" (click)="onNoClick()">No</button>
            </div>`,
})
export class ConfirmAgregarProductoCLiente {

    info:any = {};

    constructor(
    public dialogRef: MatDialogRef<ConfirmAgregarProductoCLiente>,
    @Inject(MAT_DIALOG_DATA) public producto: any,
    ) { }

    onNoClick(): void {
        this.dialogRef.close();
    }
}



@Component({
    selector: 'busqueda-avanzada-clientes',
    templateUrl: './busqueda-avanzada-clientes.html',
})
export class BusquedaAvanzadaClientes {

    info:any = {};

    constructor(
    public dialogRef: MatDialogRef<BusquedaAvanzadaClientes>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    ) {
        this.info = data.busqueda;
        console.log('this.info.laboratorio', this.info.laboratorio);
    }



    onNoClick(): void {
        this.dialogRef.close();
    }

    selLaboratorio($event){
        console.log('selLaboratorio ***************************************************', $event);
        this.info.laboratorio = $event;
    }
}
