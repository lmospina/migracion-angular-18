import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import Form from '../../../../helpers_g/form';
import { ListarProductosClientesService } from '../../../../services/pedidos/gestionar-pedidos-clientes/listar-productos-clientes/listar-productos-clientes.service';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import Tabla from '../../../../helpers_g/tabla';
import Texto from '../../../../helpers_g/texto';

export interface DialogData {
    clienteSeleccionado: any;
    vendedorSelecionado: any;
    laboratorios: any;
    tipo: number;
    tipoProductoId: string;
    numeroCotizacion: number;
}


@Component({
  selector: 'app-listar-productos-clientes',
  templateUrl: './listar-productos-clientes.component.html',
  styleUrls: ['./listar-productos-clientes.component.scss']
})
export class ListarProductosClientesComponent implements OnInit {

    info: any = {
        texto: '',
    };
    tiposProducto: Array<any> = [
        {name: 'Todos',class: '_bg_primary', id: ''},
        {name: 'Normales',class: '_bg_success', id: '1', cod: 'N'},
        {name: 'Alto Costo',class: '_bg_danger', id: '2', cod: 'A'},
        {name: 'Controlados',class: '_bg_info', id: '3', cod: 'C'},
        {name: 'Insumos',class: '_bg_warning', id: '4', cod: 'I'},
        {name: 'Neveras',class: '_bg_secondary', id: '5', cod: 'Ne'},
        {name: 'Nutricional',class: '_bg_info', id: '8', cod: 'Nu'},
        {name: 'Gerencia',class: '_bg_info', id: '9', cod: 'Ge'},
    ];
    laboratorio: any = {};
    tipoProducto: any = this.tiposProducto[0];
    terminoBusqueda: string = 'EFAVIRENZ';
    convencion: boolean = false;
    busqAvanzada:any = {
        codigo: '',
        descripcion: '',
        molecula: 'COMPLEJO B',
        concentracion: '',
    }
    listaProductos:any[]  = [];
    columnas:any = this.tabla.columnas;

    tiposBusqueda:Array<any> = [
        { text: "Descripcion", value: 0, placeholder: "Descripcion" },
        { text: "Codigo", value: 2, placeholder: "Codigo Producto" },
        { text: "Molecula", value: 1, placeholder: "Molecula", divide: true },
        // { text: "Busqueda Avanzada", value: null, placeholder: "" }
    ];

    avanzada =  { text: "Busqueda Avanzada", value: null, placeholder: "" };

    bods:any = {DUA: '_bg_primary',COS: '_bg_success',BAR: '_bg_warning'}

    tipoBusqueda:any = this.tiposBusqueda[0];




    constructor(
        public dialogRef: MatDialogRef<ListarProductosClientesComponent>,
        @Inject(MAT_DIALOG_DATA) public data: DialogData,
        public service: ListarProductosClientesService,
        private _snackBar: SnackBarService,
        public form: Form,
        public tabla: Tabla,
        public texto: Texto,
        public dialog: MatDialog,
    ) {
        console.log('data ****************************************', data);
        console.log('window.tabId **********************************' )
        this.laboratorio = this.data.laboratorios[0];
    }

    ngOnInit(): void {
        this.inicializarTabla();
        this.tabla.resizeTable(600);
    }

    asignar(campo:string, $event){
        this[campo] = $event;
    }


    async buscarProductos(event: any) {
        console.log('buscarProductos *************************', this.data.clienteSeleccionado);
        if (this.form.enterOrNoButton(event.which)) {
            await this.busquedaProductos();
        }
    }

    async busquedaProductos(tipoBusqueda = 0) {
        this.service.cService.showLoader();
        this.listaProductos = [];
        let obj = this.obtenerObjeto(tipoBusqueda);
        let productosCLientes = await this.service.listarProductosClientes(obj);
        this.service.cService.hideLoader();
        if(this._snackBar.valError(productosCLientes)) {return;}
        this.listaProductos = productosCLientes.payload;
        if(this.listaProductos.length == 0)
            this._snackBar.open('No se encontraron productos', 'w');

    }



    obtenerObjeto(tipoBusqueda){
        let tipoProducto = this.tipoProducto.id;
        console.log('this.busqAvanzada.laboratorio', this.busqAvanzada.laboratorio);
        console.log('this.laboratorio.laboratorio', this.laboratorio);
        console.log('this.data.clienteSeleccionado', this.data.clienteSeleccionado);
        return {
            pagina: 1,
            tipoProducto,
            tipoBusqueda,
            tipoPedido: this.data.tipo,
            contratoClienteId: this.data.clienteSeleccionado.contrato_cliente_id,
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

    obtenerTipoProdcucto(id){
        return this.tiposProducto.find((item) => item.id == id);
    }


    onNoClick(): void {
        console.log('Epaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa');
        this.dialogRef.close();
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



    async solicitarProducto(producto: any) {

        //estadoInvima !== null Antes de entrar aqui debe hacer la validacion del codigo invima
        let tipo_producto = this.tiposProducto.find(item => item.id == producto.tipo_producto_id);
        console.log('producto', producto);
        console.log('this.data.tipo', this.data.tipo);
        if (this.texto.isEmpty(this.data.tipo)) {
            this._snackBar.open('Error al obtener el tipo cotizacion, por favor vuelve a intentar.', 'w');
            return false;
        }else{

            console.log(producto);
            if (parseInt(producto.cantidad_solicitada) > parseInt(producto.cantidad_disponible)) {
                this._snackBar.open("LA CANTIDAD INGRESADA " + producto.cantidad_solicitada + " ES MAYOR A LA DISPONIBLE " + producto.cantidad_disponible , 'w');
            }else if(parseInt(producto.cantidad_solicitada) === 0){
                this._snackBar.open("La cantidad solicitada debe ser mayor a cero (0)", 'w');
            }else if(producto.sw_regulado == '1' && parseFloat(producto.precio_regulado) <= 1){
                this._snackBar.open("Esta marcado como regulado pero no tiene precio regulado", 'w');
            }else if(producto.sw_regulado != '1' && parseFloat(producto.precio_regulado) > 0){
                this._snackBar.open("Tiene precio regulado pero no esta marcado como regulado", 'w');
            }else if(parseFloat(producto.precio_regulado) > 0 && parseFloat(producto.precio) > parseFloat(producto.precio_regulado)){
                this._snackBar.open("El preio producto supera el regulado", 'w');;
            }else if(!tipo_producto?.cod){
                this._snackBar.open("No se pudo identificar el tipo de producto del producto", 'w');;
            }
            /*
            else{
                $scope.Pedido.limpiar_productos();



                const dialogRef = this.dialog.open(ConfirmAgregarProductoCLiente, {
                    data: producto, width: '100%', maxWidth: '35vw', maxHeight: '42vh', height: '100%',
                });
                    console.log('Lo  voy a abir ******************')
                    await dialogRef.afterClosed().subscribe(result => {
                        console.log('este es el resultado ******************', result)
                    });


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

                //Hay que dar el tipo producto




                /*
                if ($scope.Pedido.get_numero_pedido() > 0) {

                //OJO VOLVER A PONER
                    if (producto.get_cantidad_solicitada() > producto.get_cantidad_disponible() || producto.get_cantidad_disponible() === 0) {
                        AlertService.mostrarVentanaAlerta("Mensaje del sistema", "No hay disponibilidad suficiente para el producto");
                    } else {
                    //valida si el producto tiene asociado estado invima y muestra alerta {aceptar | cancelar}
                        if (estadoInvima !== null) {
                            AlertService.mostrarVentanaAlerta("Mensaje del sistema", mensaje, function (respuesta) {
                                if (respuesta) {
                                    that.gestionar_pedidos();
                                }
                            });
                        } else {
                            that.gestionar_pedidos();
                        }
                    }
                } else {
                */
                //valida si el producto tiene asociado estado invima y muestra alerta {aceptar | cancelar}

                    this.gestionarCotizaciones(producto);

                //}


            } else {
                this._snackBar.open("El precio de venta debe ser mayor a cero (0)", 'w');
            }
            /**/
        }
    }


    async validarViabilidadProducto(producto) {
        let obj = this.obtenerObjProducto(producto);
        let response = await this.service.validacionViabilidadProducto(obj);
        console.log('response *****************************', response);
        if(this._snackBar.valError(response)) return;
        return response;
    }

    obtenerObjProducto(producto: any){
        let cliente:any = this.data.clienteSeleccionado;
        let valorTotalIva = (Number(producto.precio_producto) * Number(producto.iva)) / 100;
        let precioVentaIva = Number(producto.precio_producto) + valorTotalIva;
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



        if(!this.data.numeroCotizacion){
            //Crear Cotizacion y Agregar Productos
            let viabilidad = await this.validarViabilidadProducto(producto);
            if(this._snackBar.valError(viabilidad)) return;
            this.data.tipoProductoId = producto.tipo_producto_id;
            let insercion = await this.insertarCaberceraCotizacion();
            if(this._snackBar.valError(insercion)) return;
            if(!insercion.payload?.pedido_cliente_id_tmp){
                this._snackBar.open('Se presento un error al crear la cotización', 'e');
                return false;
            }
            this.data.numeroCotizacion = insercion.payload?.pedido_cliente_id_tmp;
            console.log('insercion ****************************', insercion);
            console.log('epa' , this.data.numeroCotizacion);

        }

        if(this.data.numeroCotizacion){
            console.log('Ya tengo todo');
        }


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


    async insertarCaberceraCotizacion(){
        let obj = {... this.data};
        delete obj.laboratorios;
        let insertar = await this.service.insertarCaberceraCotizacion(obj);
        console.log('insertarCaberceraCotizacion **********************', insertar);
        return insertar;
    }

    async insertarDetalleCotizacion(){
        let obj = {... this.data};
        delete obj.laboratorios;
        let insertar = await this.service.insertarCaberceraCotizacion(obj);
        console.log('insertarCaberceraCotizacion **********************', insertar);
        return insertar;
    }

    inicializarTabla() {
        let width = 90;
        this.columnas.cols = [
            {name: 'Código', width: 150},
            {name: 'Nombre', prop: 'descripcion_producto', width: 500},
            {name: 'Bods', width: 20},
            {name: 'Cum', prop: 'codigo_cum', width: 50},
            {name: '#Cod.invima/F.Ven', width: 150, val: (row) => `${row.codigo_invima} / ${row.vencimiento_codigo_invima}` },
            {name: '$ Regulado', width: 89},
            {name: '$ Venta', width: 50},
            {name: 'Iva', width: 50, val: (row) => `${parseInt(row.iva)} %`,  type: 'number'},
            {name: 'Stock', prop: 'existencia', width: 30, type: 'number'},
            {name: 'Dispo.', prop: 'cantidad_disponible', width: 30,  type: 'number'},
            {name: 'Cantidad', width: 50},
            {name: 'Opcion', width: 50},

        ];
    //}
    }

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
                <button mat-button class="_bg_primary _color_white dft_mr_right_5">Subir</button>
                <button mat-button class="_bg_primary _color_white dft_mr_right_5">Cancelar</button>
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
