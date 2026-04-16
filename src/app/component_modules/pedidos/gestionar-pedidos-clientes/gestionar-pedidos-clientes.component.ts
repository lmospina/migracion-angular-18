import { Component, OnInit, Inject,  ViewChild, ElementRef, AfterViewInit  } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { global } from '../../../helpers_g/global';
import Form from '../../../helpers_g/form';
import { Location } from '@angular/common';
import Fecha from '../../../helpers_g/fecha';
import Tabla from '../../../helpers_g/tabla';
import Texto from '../../../helpers_g/texto';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { GestionarPedidosClientesService } from '../../../services/pedidos/gestionar-pedidos-clientes/gestionar-pedidos-clientes.service';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import { ListarProductosClientesComponent } from './listar-productos-clientes/listar-productos-clientes.component';
import { DialogExcelUploadComponent } from '../../../component_utilities/dialog-excel-upload/dialog-excel-upload.component';
import { DialogConfirmarComponent } from '../../../component_utilities/dialog-confirmar/dialog-confirmar.component';
@Component({
    selector: 'app-gestionar-pedidos-clientes',
    templateUrl: './gestionar-pedidos-clientes.component.html',
    styleUrls: ['./gestionar-pedidos-clientes.component.scss']
})

export class GestionarPedidosClientesComponent implements OnInit, AfterViewInit {


    pedido: any = {
        tipo: undefined,
        numeroCotizacion: undefined,
        numeroPedido: undefined,
        vendedorSelecionado: {},
        cliente: {},
        sedeSeleccionada: {},
        tipoProductoId: '',
        esTemporal: false,
        observacionCartera: '',
        observacion: '',
        fechaCreacion: this.fecha.dateFrmt1(this.fecha.getFechaIncial()),
    }

    clientes: any[] = [];
    sedes: any[] = [];
    vendedores: any = [];
    laboratorios: any = [];
    detalle: any = [];
    config  = {ctrl: this};
    bloquear : boolean = false;
    cartera: boolean = false;
    visualizacion: boolean = false;
    modificacion: boolean = false;

    bods:any = this.tabla.bods;
    misColumnas:any = {...this.tabla.columnas};
    numeroCotizacion:any;


    permisos:any = {
        crearCotizacion: global.obtenerPermiso(this.service.modulo.opciones, 'sw_crear_cotizacion'),
        modificarEstado: global.obtenerPermiso(this.service.modulo.opciones, 'sw_modificar_estado_cotizacion'),
        visualizarCotizacion: global.obtenerPermiso(this.service.modulo.opciones, 'sw_visualizar_cotizacion'),
        cartera: global.obtenerPermiso(this.service.modulo.opciones, 'sw_observacion_cartera_cotizaciones'),
        PDFCotizacion: global.obtenerPermiso(this.service.modulo.opciones, 'sw_reporte_cotizaciones'),
        enviarEmailCotizacion: global.obtenerPermiso(this.service.modulo.opciones, 'sw_enviar_email_cotizaciones'),
        modificarCotizacion: global.obtenerPermiso(this.service.modulo.opciones, 'sw_modificar_cotizacion'),
        carteraPedidos: global.obtenerPermiso(this.service.modulo.opciones, 'sw_observacion_cartera_pedidos'),
        PDFPedido: global.obtenerPermiso(this.service.modulo.opciones, 'habilitar_generacion_reporte'),
        enviarEmailPedido: global.obtenerPermiso(this.service.modulo.opciones, 'sw_enviar_email_pedidos'),
        moficarPedido: global.obtenerPermiso(this.service.modulo.opciones, 'sw_modificar_pedido'),
    };


    @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;
    opened_: any;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private location: Location,
        public form: Form,
        public fecha: Fecha,
        public tabla: Tabla,
        public texto: Texto,
        public dialog: MatDialog,
        private service: GestionarPedidosClientesService,
        private _snackBar: SnackBarService
    ) { }

    ngOnInit(): void {
        this.route.data.subscribe((data) => {
            console.log('data *******************', data)
            this.pedido.tipo = data.tipo;
        });
        const state:any = this.location.getState();
        if(state.modificacion)
            this.modificacion = state.modificacion;
        if(state.cartera)
            this.cartera = state.cartera;
        if(state.visualizacion)
            this.visualizacion = state.visualizacion;
        if(!this.texto.isEmpty(state.numeroPedido)){
            // if(true){
            // this.cartera = true;
            // this.pedido.numeroPedido = 278831;
            this.pedido.numeroPedido = state.numeroPedido;
            this.consultarPedido();
            this.pedido.tipo = 0;
        } else if(!this.texto.isEmpty(state.numeroCotizacion)){
            this.pedido.numeroCotizacion = state.numeroCotizacion;
            this.consultarCotizacion();
        }
        console.log('A ver puesssssssssssssssssssssss **************', this.location.getState());

        if(this.esCreacion())
            this.listarVendedores();
        if(this.esCreacion(true))
            this.listarLaboratorios();
        this.inicializarTabla();
        this.tabla.resizeTable(600);
        this.subscribeOpenedMenu()

        //Quitar
        // if(this.esCreacion())
        //     this.asignar('cliente', null , 'pedido')
    }

    inicializarTabla() {
        let width = 90;
        let columns:any = [
            {name: 'Codigo', prop: 'codigo_producto', porcent: 8},
            {name: 'Descripción', prop: 'descripcion_producto', porcent: 34.4},
            {name: 'Bodega', porcent: 3},
            {name: 'Cantidad', porcent: 7.6},
        ]
        if(this.pedido.numeroPedido) columns.push({name: 'Cantidad Pend', porcent: 7.6})
        columns = [...columns,
            {name: 'I.V.A', porcent: 9.6, prop: 'nIva'},
            {name: 'Vlr. Unit', porcent: 9.6},
            {name: 'Subtotal', prop: 'subtotal', type: 'currency', porcent: 9.6},
            {name: 'Total', prop: 'total', type: 'currency', porcent: 9.6},
        ];

        if(this.esCreacion(true) && this.permisos.modificarCotizacion)
            columns.push({name: 'Opciones', porcent: 5})
        this.misColumnas.cols = columns;
        console.log('this.columnas.cols', this.misColumnas.cols);
    }

    ngAfterViewInit(): void {
        const item = this.my_table_.nativeElement;
        new ResizeObserver((entries) => {
            this.misColumnas.cols = this.tabla.responseTabla(this.misColumnas.cols, entries);
            console.log("this.columnas.cols >>>>> ", this.misColumnas.cols);

        }).observe(item);
     }

     subscribeOpenedMenu(){
        this.service.cService.opened_.subscribe(opened_ => {
          this.opened_ = opened_;
          this.tabla.resizeTable(600);
        })
    }

    //NOTA: no se encontro para que se usa btnSolicitarAutorizacionCartera por lo cual por el momento se usa
    validarCantidadInicialCantidadNueva(cantidadInicial,  cantidadFinal){
        var disabled = false;
        if (this.pedido.numeroPedido > 0) {
            if (cantidadFinal > cantidadInicial)
                disabled = true;
        }
        //$scope.datos_view.btnSolicitarAutorizacionCartera = disabled;

    }


    habilitarEliminacionProducto(){
        return (this.cartera || this.visualizacion || (this.pedido.numeroCotizacion > 0 && this.cartera && this.pedido.aprobadoCartera))
    };

    async obtenerClientes(terminoBusqueda){
        let data = [];
        let response = await this.service.obtenerClientes({terminoBusqueda});
        if(this._snackBar.valError(response)) return [];
        return this.form.validacionTercerosClientes(response.payload);
    }

    async obtenerSedes(terminoBusqueda){
        let data = [];
        let response = await this.service.obtenerClientes({terminoBusqueda});
        if(this._snackBar.valError(response)) return [];
        return response.payload;
    }

    async listarVendedores(){
        let response = await this.service.listarVendedores({});
        if(this._snackBar.valError(response)) return [];
        this.vendedores = response.payload;
        //Quitar
        // if(!this.cartera && !this.visualizacion)
        //     this.pedido.vendedorSelecionado = this.vendedores[0];
    }

    async listarLaboratorios(){
        let response = await this.service.listarLaboratorios({});
        if(this._snackBar.valError(response)) return [];
        response.payload.unshift({descripcion: 'Todos', laboratorio_id: ''});
        this.laboratorios = response.payload;
    }

    deshabilitar(item){
        return item.tipo_bloqueo_id != '1' || item.estado_contrato != '1';
    }

    asignar(campo:string, $event, padre = undefined){
        // if(campo == 'cliente' && $event == null){
        //     $event = {
        //         "tipo_id_tercero": "CC",
        //         "tercero_id": "1144192826",
        //         "direccion": "DG 26 E # 73- 11 MARROQUIN II",
        //         "telefono": "3218827482",
        //         "email": "yeison.mancilla.0294@gmail.com",
        //         "nombre_tercero": "YEISON STIVEN MANCILLA ORDOÑEZ",
        //         "descripcion": "CC 1144192826 - YEISON STIVEN MANCILLA ORDOÑEZ",
        //         "tipo_bloqueo_id": "1",
        //         "bloqueo": "ACTIVO",
        //         "contrato_cliente_id": 2250,
        //         "pais": "COLOMBIA",
        //         "departamento": "VALLE DEL CAUCA",
        //         "municipio": "CALI",
        //         "estado_contrato": "1",
        //         "contrato_vigente": false,
        //         "sw_tipo_producto": "0",
        //         "sw_unidad_medida": "0"
        //     };
        // }
        if(padre)
            this[padre][campo] = $event;
        else
            this[campo] = $event;
    }

    openDialog(): void {
        const dialogRef = this.dialog.open(ListarProductosClientesComponent, {
            data: {...this.pedido, laboratorios: this.laboratorios}, width: '100%', maxWidth: '95vw', maxHeight: '90vh', height: '100%',
        });

        dialogRef.afterClosed().subscribe(async result => {
            //se agrega ya que por alguna razon sobreecribe la tabla por lo cual se inicializa de nuevo
            this.inicializarTabla();
            console.log('ListarProductosClientesComponent ***********************************************', result);
            if(result.numeroCotizacion && !this.pedido.numeroCotizacion){
                this.pedido.numeroCotizacion = result.numeroCotizacion;
                this.pedido.tipoProductoId = result.tipoProductoId;
            }
            if(result.change){
                console.log('ListarProductosClientesComponent change *************************++', this.misColumnas);
                await this.consultarDetalleCotizacion();
            }


        });
    }

    async openUploadFile() {
        let columnas = ['codigo', 'cantidad'];
        const dialogRef = this.dialog.open(DialogExcelUploadComponent, {
            data: {ctrl: this, metodo: this.cargarPlanoProductos, columnas, title: 'Cargar productos cotización', descripcion: 'Solo se agregaran a la cotización los productos que son 100% validos.'} , disableClose: true
        });

        dialogRef.afterClosed().subscribe(async result => {
            console.log('DialogExcelUploadComponent *******************************', result);
            if(result.response.numeroCotizacion){
                this.pedido.numeroCotizacion =  result.response.numeroCotizacion;
                console.log('Obvio entro');
                await this.consultarDetalleCotizacion();
                if(result.response.invalidos.length){
                    // this._snackBar.open('El archivo se ha subido correctamente pero se han presentado errores', 'w');
                    const dialogRef = this.dialog.open(ErroresArchivoPlanoClientes, {
                        data: {invalidos: result.response.invalidos}
                    });
                    dialogRef.afterClosed().subscribe(async result => {});
                } else
                    this._snackBar.open('El archivo plano se ha subido correctamente sin errores.');

            }
        });
    }

    async cargarPlanoProductos(productos){
        // let productos = [
        //     {codigo: "2M004M001611183",cantidad: 1},
        //     {codigo: "2161M001611982",cantidad: 1}
        // ];
        //{codigo: "1124H0030001",cantidad: 15},
        let valores = this.actualizarValores();
        let response = await this.service.post('cargarPoductosPlano', {...this.pedido, productos, cantidadProductos: valores.items});
        if(this._snackBar.valError(response)) return {close: false};
        //Se presentan dos opciones como tengo acceso al this cargar el numeropedido y detalle esde aqui o devolverselo al dialog
        return response.payload;
    }

    obtenerObjetoModificacion(producto){
        console.log('producto', producto);
        let cliente:any = this.pedido.cliente;
        return {
            codigoProducto: producto.codigo_producto,
            contratoClienteId: cliente.contrato_cliente_id,
            cantidad: producto.cantidad,
            cantidadSolicitada: producto.cantidad_solicitada,
            swUnidadMedida: cliente.sw_unidad_medida,
            tipoPedido: this.pedido.tipo,
            tipoProductoId: this.pedido.tipoProductoId,
            empresa: producto.empresa_origen_producto,
            centro: producto.centro_utilidad_origen_producto,
            bodega: producto.bodega_origen_producto || producto.bodega_destino,
            precioProducto: producto.valor_venta,
            valorProducto: producto.valor_unitario,
            cantidadPendiente: 0,
            iva:  producto.iva
        };
    }

    async modificarProducto(producto){
        console.log('producto *******************', producto);
        let valor = parseFloat(producto.valor_unitario) != parseFloat(producto.valor_venta);
        if(producto.cantidad_pendiente > producto.cantidad_pendiente_despachar)
            this._snackBar.open('El valor de la cantidad pendiente es invalido', 'w')
        else if(valor || parseInt(producto.cantidad_solicitada) != parseInt(producto.cantidad) || parseInt(producto.cantidad_pendiente_despachar) != parseInt(producto.nueva_cantidad_pendiente)){

            let obj:any = this.obtenerObjetoModificacion(producto);
            obj.valor = valor;

            let response = await this.service.validarDisponibilidad(obj);
            if(this._snackBar.valError(response)) return;
            if(response.payload){
                const dialogRef = this.dialog.open(ConfirmModificarProductoCLiente, {
                    data: producto, width: '100%', maxWidth: '55vw', maxHeight: '50vh', height: '100%',
                });

                dialogRef.afterClosed().subscribe(async result => {
                    if(result){
                        if(this.pedido.numeroPedido > 0)
                            this.modificarDetallePedido(producto);
                        else
                            this.modificarDetalleCotizacion(producto);
                    }
                });
            }
        }
    }


    async eliminarProducto(producto){
        const dialogRef = this.dialog.open(ConfirmEliminarProductoCLiente, {
            data: producto, width: '100%', maxWidth: '55vw', maxHeight: '32vh', height: '100%',
        });

        dialogRef.afterClosed().subscribe(async result => {
            if(result){
                if(this.pedido.numeroPedido)
                    await this.eliminarProductoPedido(producto);
                else
                    await this.eliminarProductoCotizacion(producto);
            }

        });
    }


    async eliminarProductoCotizacion(producto){
        let obj = {
            codigoProducto: producto.codigo_producto,
            numeroCotizacion: this.pedido.numeroCotizacion,
            empresa: producto.empresa_origen_producto,
            centro: producto.centro_utilidad_origen_producto,
            bodega: producto.bodega_origen_producto,
        };
        let result = await this.service.eliminarProductoCotizacion(obj);
        if(this._snackBar.valError(result)) return;
        this._snackBar.open('El producto se ha eliminado correctamente.');
        await this.consultarDetalleCotizacion();
    }


    async eliminarProductoPedido(producto){
        console.log('yeison **********************', producto);
        let valores = this.actualizarValores();
        let obj:any = {
            codigoProducto: producto.codigo_producto,
            cantidadSolicita: producto.cantidad_solicitada,
            cantidadPendiente: producto.cantidad_pendiente,
            empresa: producto.empresa_origen_producto,
            centro: producto.centro_utilidad_origen_producto,
            bodega: producto.bodega_destino,
        };
        obj.total = valores.total;
        obj.items = valores.items;
        console.log('eliminarProductoPedido **********************', obj);
        let result = await this.service.put('eliminarProductoPedido', {...this.pedido, ...obj} , this.pedido.numeroPedido);
        if(this._snackBar.valError(result)) return;
        this._snackBar.open('El producto se ha eliminado correctamente.');
        await this.consultarDetallePedido();
    }


    async modificarDetalleCotizacion(producto){
        let obj:any = this.obtenerObjetoModificacion(producto);
        let valores = this.actualizarValores();
        obj.total = valores.total;
        obj.items = valores.items;
        obj.numeroCotizacion = this.pedido.numeroCotizacion;
        let mod = await this.service.modificarDetalleCotizacion(obj);
        if(this._snackBar.valError(mod)) return;
        this._snackBar.open('El producto se ha modificado correctamente.');
        await this.consultarDetalleCotizacion();

    }

    async modificarDetallePedido(producto){
        let valores = this.actualizarValores();
        let mod = await this.service.post('modificarDetallePedido', {...this.pedido, producto, total: valores.total, items: valores.items});
        console.log('mod ***********************************', mod)
        if(this._snackBar.valError(mod)) return;
        this._snackBar.open('El producto se ha modificado correctamente.');
        await this.consultarDetallePedido();
    }


    validacionBuscarProductos(){
        let disabled = false;
        // Validaciones Generales
        if (!this.pedido.cliente?.descripcion)
            disabled = true;
        if (!this.pedido.vendedorSelecionado?.descripcion)
            disabled = true;
        if (this.texto.isEmpty(this.pedido.observacion))
            disabled = true;
        if (this.pedido.cliente?.tercero_id === '805027743' && !this.pedido.sedeSeleccionada.descripcion)
            disabled = true;
        if (this.pedido.cliente?.tercero_id === '830080649' || this.pedido.cliente?.tercero_id === '830023202')
            disabled = true;
        if (this.cartera == true)
            disabled = true;
        // Validaciones para la cotizacion
        if (this.numeroCotizacion > 0) {
            if (this.pedido.swAprobadoCartera === '1')
                disabled = true;
        }

        // Solo visualizar
        if (this.visualizacion)
            disabled = true;

        // if($state.is("PedidoCliente")){
        //     disabled = true;
        // }

        return disabled;
    }


    async consultarDetalleCotizacion(){
        let response = await this.service.consultarDetalleCotizacion({numeroCotizacion: this.pedido.numeroCotizacion});
        if(this._snackBar.valError(response)) return [];

        console.log('response ************************', response);
        this.setDetalle(response.payload);
    }

    async consultarDetallePedido(){
        let response = await this.service.get('consultarDetallePedido', {numeroPedido: this.pedido.numeroPedido})
        if(this._snackBar.valError(response)) return [];
        console.log('response ************************', response);
        this.setDetalle(response.payload);
    }

    async consultarPedido(){
        //La razon para que haya uno para contizacion y consultar para pedido es lo que los datos no vienen igual
        //Y aunquese puede modificar, aunque se esta realizandod de nuevo y viedo que se puede mejorar , muchoos pm metodo y procesos son copiaaos por lo cual no le cambio esos nombre para no ir a afectar algo
        let response = await this.service.get('consultarPedido', {numeroPedido: this.pedido.numeroPedido})
        if(this._snackBar.valError(response)) return [];
        console.log('consultarCotizacion ************************', response);
        let pedido = response.payload;

        this.setDetalle(pedido.detalle);

        this.clientes = [{
            tipo_id_tercero: pedido.tipo_id_cliente,
            tercero_id: pedido.identificacion_cliente,
            telefono: pedido.telefono_cliente,
            direccion: pedido.direccion_cliente,
            nombre_tercero: pedido.nombre_cliente,
            descripcion: pedido.nombre_cliente,
            contrato_cliente_id: pedido.contrato_cliente_id,
            sw_unidad_medida: pedido.sw_unidad_medida,
        }];
        this.vendedores = [{
            tipo_id_vendedor: pedido.tipo_id_vendedor,
            vendedor_id: pedido.idetificacion_vendedor,
            descripcion: pedido.nombre_vendedor,
        }];
        if(pedido.sede_id){
            console.log('si entro a sede');
            this.sedes = [{
                tipo_id_tercero: pedido.tipo_id_sede,
                tercero_id: pedido.sede_id,
                descripcion: pedido.nombre_sede
            }];
            this.pedido.sedeSeleccionada = this.sedes[0];

        }
        this.pedido.cliente = this.clientes[0];
        console.log('this.pedido.cliente', this.pedido.cliente);
        this.pedido.vendedorSelecionado = this.vendedores[0];

        this.pedido.tipoProductoId = pedido.tipo_producto;
        this.pedido.contratoClienteId = pedido.contrato_cliente_id;
        this.pedido.numeroCot =  pedido.numero_cotizacion;
        this.pedido.observacionCartera = pedido.observacion_cartera || this.pedido.observacionCartera;
        this.pedido.observacion = pedido.observacion;
        this.pedido.observacionAnterior = pedido.observacion;
        this.pedido.fechaCreacion = this.fecha.dateFrmt1(new Date(pedido.fecha_registro));
        this.pedido.observacionAnterior = pedido.observacion;
        this.pedido.estadoPedido =  pedido.estado_actual_pedido;
        this.pedido.estado =  pedido.estado;


    }

    async consultarCotizacion(){
        let response = await this.service.consultarCotizacion({numeroCotizacion: this.pedido.numeroCotizacion});
        if(this._snackBar.valError(response)) return [];
        console.log('consultarCotizacion ************************', response);
        let cotizacion = response.payload;
        this.setDetalle(cotizacion.detalle);

        this.pedido.tipo = parseInt(cotizacion.estado_multiple_pedido);
        this.clientes = [{
            tipo_id_tercero: cotizacion.tipo_id_tercero,
            tercero_id: cotizacion.tercero_id,
            telefono: cotizacion.telefono,
            direccion: cotizacion.direccion,
            email: cotizacion.email,
            nombre_tercero: cotizacion.nombre_tercero,
            descripcion: cotizacion.descripcion,
            contrato_cliente_id: cotizacion.contrato_cliente_id,
            sw_unidad_medida: cotizacion.sw_unidad_medida,
        }];
        this.vendedores = [{
            tipo_id_vendedor: cotizacion.tipo_id_vendedor,
            vendedor_id: cotizacion.vendedor_id,
            descripcion: cotizacion.nombre_vendendor,
            telefono: cotizacion.telefono_vendedor
        }];
        if(cotizacion.sede_id){
            console.log('si entro a sede');
            this.sedes = [{
                tipo_id_tercero: cotizacion.tipo_id_sede,
                tercero_id: cotizacion.sede_id,
                descripcion: cotizacion.nombre_sede
            }];
            this.pedido.sedeSeleccionada = this.sedes[0];

        }
        this.pedido.cliente = this.clientes[0];
        this.pedido.vendedorSelecionado = this.vendedores[0];

        this.pedido.tipoProductoId = cotizacion.tipo_producto;
        this.pedido.swAprobadoCartera = cotizacion.sw_aprobado_cartera;
        this.pedido.observacionCartera = cotizacion.observacion_cartera || this.pedido.observacionCartera;
        this.pedido.observacion = cotizacion.observaciones;
        this.pedido.observacionAnterior = cotizacion.observaciones;
        this.pedido.fechaCreacion = this.fecha.dateFrmt1(new Date(cotizacion.fecha_registro));
        this.pedido.estado = cotizacion.estado;
    }


    actualizarValores(){
        let obj:any = {cantidad: 0, subtotal: 0, iva: 0, total: 0, items: 0}
        this.detalle.forEach((prod) => {
            obj.cantidad += parseInt(prod.cantidad_solicitada);
            obj.subtotal += parseFloat(prod.subtotal);
            obj.iva += parseFloat(prod.valor_iva);
            obj.total += parseFloat(prod.total);
            obj.items++;
        });
        return obj;
    }

    esCreacion(modificacion = false){
        if(modificacion)
            return !(this.cartera || this.visualizacion)
        else
            return !(this.cartera || this.modificacion || this.visualizacion)
    }


    async gestionCartera(aprobado, denegar){
        //Hace la consulta pero no la esta utilizando por eso se comenta
        //let response = await this.service.consultarPedidoMultipleCliente({numeroCotizacion: this.pedido.numeroCotizacion});
        //if(this._snackBar.valError(response)) return [];


        const dialogRef = this.dialog.open(DialogConfirmarComponent, { data: {title: `Desea generar ${aprobado == 1 ? 'Aprobar' : 'Denegar'} el pedido cliente?`, mensaje: `Esta seguro que desea ${aprobado == 1 ? 'Aprobar' : 'Denegar'} el pedido a ${this.pedido.cliente.descripcion}?`} });
        dialogRef.afterClosed().subscribe(async result => {
            console.log('result ===============>', typeof result);
            console.log('result ===============>', result);
            if(typeof result == 'boolean' && result === true)
                this.autorizarCotizacionCartera(aprobado, denegar);
        })

    }



    async autorizarCotizacionCartera(aprobado, denegar){
        console.log('aprobado **********************************', aprobado, aprobado === 4)
        console.log('denegar **********************************', denegar)
        //Se comenta ya que no se utiliza
        //let response = await this.service.consultarPedidoMultipleCliente({numeroCotizacion: this.pedido.numeroCotizacion});
        //if(this._snackBar.valError(response)) return [];
        if(aprobado === 4)
            await this.generarObservacionCartera(aprobado);
        else if(aprobado === 1){
            let sinPedido = await this.service.get('confirmacionExistenciaPedido', {numeroCotizacion: this.pedido.numeroCotizacion || this.pedido.numeroCot });
            console.log(sinPedido.payload,  this.pedido.numeroPedido > 0);

            if(this._snackBar.valError(sinPedido)) return;
            if(sinPedido.payload || (!sinPedido.payload && this.pedido.numeroPedido > 0))
                await this.generarPedidoCartera(aprobado, denegar);
            else{
                this._snackBar.open('La cotizacion ya fue aprobada', 'e');
                this.volver();
            }
        }

    }


    async generarObservacionCartera(aprobadoCartera) {
        console.log('observacionCarteta ***************************', aprobadoCartera, this.pedido.observacionCartera);
        let valores = this.actualizarValores();
        // Observacion cartera para cotizacion
        if(this.pedido.numeroCotizacion > 0) {

            let observacionCarteta = await this.service.observacionCarteraCotizacion({numeroCotizacion: this.pedido.numeroCotizacion, observacionCartera: this.pedido.observacionCartera, aprobadoCartera, total: valores.total, productos: valores.cantidad, tipoIdTercero: this.pedido.cliente.tipo_id_tercero, terceroId: this.pedido.cliente.tercero_id});
            console.log('observacionCarteta ***************************', observacionCarteta);
            if(this._snackBar.valError(observacionCarteta)) return;

            if(aprobadoCartera === 1)
                await this.generarPedidoCliente();
            else {
                this._snackBar.open('La cotizacion no fue aprobada', 'w');
                this.volver();
            }

        } else if (this.pedido.numeroPedido > 0) {
            let observacionCarteta = await this.service.post('observacionCarteraPedido', {numeroPedido: this.pedido.numeroPedido, observacionCartera: this.pedido.observacionCartera, aprobado: aprobadoCartera, total: valores.total, productos: valores.cantidad, tipoIdTercero: this.pedido.cliente.tipo_id_tercero, terceroId: this.pedido.cliente.tercero_id});
            if(this._snackBar.valError(observacionCarteta)) return;
            this._snackBar.open('Observacion cartera actualizada correctamente');
            this.volver();
        }

    }

    async generarPedidoCartera(aprobado, denegar){
        if(this.pedido.numeroPedido > 0)
            this.generarObservacionCartera(aprobado);
        else {
            let validacion = await this.service.get('validarDisponibilidadCotizacion', {numeroCotizacion: this.pedido.numeroCotizacion, contratoClienteId: this.pedido.cliente.contrato_cliente_id, tipoPedido: this.pedido.tipo,tipoProducto: this.pedido.tipoProductoId, swUnidadMedida: this.pedido.cliente.sw_unidad_medida});
            if(this._snackBar.valError(validacion)) return;
            console.log('this.pedido.tipo', this.pedido.tipo);
            if(validacion.payload == true){
                if(this.pedido.tipo === 1){
                    await this.generarPedidoMultipleCliente();
                } else if (this.pedido.tipo === 0)
                    this.generarObservacionCartera(aprobado)
            }
        }
    }

    async actualizarObservacion(){
        this.service.cService.showLoader();
        if(this.pedido.observacion != this.pedido.observacionAnterior){
            let observacion = this.service.post('actualizarCabeceraCotizacion', {observacion: this.pedido.observacion, numeroCotizacion: this.pedido.numeroCotizacion})
            if(this._snackBar.valError(observacion)) return;
        }
        this.service.cService.hideLoader();
        this._snackBar.open('Se actualizo correctamente la observación.');
    }

    async generarPedidoCliente(){
        if(this.pedido.tipo === 0){
            let generarPedido = await this.service.post('generarPedido', {numeroCotizacion: this.pedido.numeroCotizacion})
            if(this._snackBar.valError(generarPedido)) return;
            this._snackBar.open('Se ha registrdo el pedido correctamente.');
            this.volver();
        }
    }

    async generarPedidoMultipleCliente(){
        if(this.pedido.tipo === 1){
            let generarPedido = await this.service.post('generarPedidoMultiple', {numeroCotizacion: this.pedido.numeroCotizacion});
            if(this._snackBar.valError(generarPedido)) return;
            this._snackBar.open('Se ha registrdo el pedido correctamente.');
            this.volver();
        }
    }

    async eliminarCotizacion(){
        const dialogRef = this.dialog.open(DialogConfirmarComponent, { data: {title: `Confirmar eliminación cotización`, mensaje: `Desea generar eliminar la cotización ${this.pedido.numeroCotiacion}, del cliente ${this.pedido.cliente.nombre_tercero}?`} });
        dialogRef.afterClosed().subscribe(async result => {
            if(typeof result == 'boolean' && result === true){
                let response = await this.service.post('eliminarCotizacion', {numeroCotizacion: this.pedido.numeroCotizacion})
                if(this._snackBar.valError(response)) return;
                this._snackBar.open('Se ha registrdo el pedido correctamente.');
                this.volver();
            }
        })
    }



    volver(){
        this.router.navigate(['/pedidos/ListarPedidosClientes']);
    }

    setDetalle(detalle){
        detalle.map(row => {
            row.cantidad_pendiente_despachar = (row.cantidad_pendiente || 0) * 1;
            row.nIva = `${parseInt(row.iva)} %`;
        })
        this.detalle = detalle;
    }





}


@Component({
    selector: 'modificar-producto',
    template: `
            <div class="dft_flex_nowrap dft_justify_center dft_align_center">
                <mat-toolbar>
                    <span style="margin-inline: auto;">Desea modificar el producto?</span>
                </mat-toolbar>
            </div>
            <div mat-dialog-content>
                <h4>Codigo.</h4>\
                <h5> {{ producto.codigo_producto }}</h5>
                <h4>Descripcion.</h4>
                <h5> {{ producto.descripcion_producto }} </h5>
                <h4>Cantidad.</h4>
                <h5> {{ producto.cantidad }} </h5>
                <h4>Cantidad Modificada</h4>\
                <h5> {{ producto.cantidad_solicitada }} </h5>
                <h4>Valor.</h4>
                <h5> {{ producto.valor_unitario | currency}} </h5>
                <h4>Cantidad Modificada</h4>\
                <h5> {{ producto.valor_venta | currency}} </h5>

            </div>
            <div mat-dialog-actions style="direction: rtl;">
                <button mat-button class="_bg_primary _color_white dft_mr_right_5" [mat-dialog-close]="true">Si</button>
                <button mat-button class="_bg_primary _color_white dft_mr_right_5" (click)="onNoClick()">No</button>
            </div>`,
})
export class ConfirmModificarProductoCLiente {

    info:any = {};

    constructor(
    public dialogRef: MatDialogRef<ConfirmModificarProductoCLiente>,
    @Inject(MAT_DIALOG_DATA) public producto: any,
    ) { }

    onNoClick(): void {
        this.dialogRef.close();
    }
}



@Component({
    selector: 'elimianar-producto-cotizacion',
    template: `
            <div class="dft_flex_nowrap dft_justify_center dft_align_center">
                <mat-toolbar>
                    <span style="margin-inline: auto;">Desea eliminar el producto?</span>
                </mat-toolbar>
            </div>
            <div mat-dialog-content>
                <h4>Codigo.</h4>\
                <h5> {{ producto.codigo_producto }}</h5>
                <h4>Descripcion.</h4>
                <h5> {{ producto.descripcion_producto }} </h5>
            </div>
            <div mat-dialog-actions style="direction: rtl;">
                <button mat-button class="_bg_primary _color_white dft_mr_right_5" [mat-dialog-close]="true">Si</button>
                <button mat-button class="_bg_primary _color_white dft_mr_right_5" (click)="onNoClick()">No</button>
            </div>`,
})
export class ConfirmEliminarProductoCLiente {

    info:any = {};

    constructor(
    public dialogRef: MatDialogRef<ConfirmEliminarProductoCLiente>,
    @Inject(MAT_DIALOG_DATA) public producto: any,
    ) { }

    onNoClick(): void {
        this.dialogRef.close();
    }
}


@Component({
    selector: 'errores-archivo-plano-clientes',
    template: `
            <div class="dft_flex_nowrap dft_justify_center dft_align_center">
              <mat-toolbar>
                <span style="margin-inline: auto;">Productos con error</span>
              </mat-toolbar>
            </div>
            <div mat-dialog-content>
              <mat-list role="list">
                @for (item of this.data.invalidos; track item) {
                  <mat-list-item role="listitem">{{ item.codigo_producto || item.codigoProducto }} - {{ item.mensajeError }}</mat-list-item>
                }
              </mat-list>
            </div>
            <div mat-dialog-actions style="direction: rtl;">
              <button mat-button class="_bg_primary _color_white dft_mr_right_5" [mat-dialog-close]="false">Cerrar</button>
            </div>`,
})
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


