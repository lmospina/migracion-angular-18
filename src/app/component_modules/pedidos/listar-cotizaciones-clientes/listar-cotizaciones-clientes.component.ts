


import { Component, OnInit, ViewChild, ElementRef, AfterViewInit   } from '@angular/core';
// import { ListarCotizacionesClientesService } from '../../../services/pedidos/listar-cotizaciones-clientes/listar-cotizaciones-clientes.service';
import { BaseApiService } from '../../../services/base-api.service'
import { global } from '../../../helpers_g/global';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog';
import Fecha from '../../../helpers_g/fecha';
import Texto from '../../../helpers_g/texto';
import Tabla from '../../../helpers_g/tabla';
import Form from '../../../helpers_g/form';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import { format  } from 'date-fns'
import { Router } from "@angular/router";
import { RowHeightCache } from '@swimlane/ngx-datatable';



@Component({
    selector: 'app-listar-cotizaciones-clientes',
    templateUrl: './listar-cotizaciones-clientes.component.html',
    styleUrls: ['./listar-cotizaciones-clientes.component.scss']
  })
  export class ListarCotizacionesClientesComponent implements OnInit, AfterViewInit {


    //------------------------ Filtro ------------------------
    loading:boolean = false;
    fechaInicial:string =  format(this.fecha.fechas['T'], this.fecha.format3);
    fechaFinal:string = format(this.fecha.fechas['A'], this.fecha.format3);
    tiposBusqueda:Array<any> = [
        { text: "Numero", value: 0, placeholder: "No. Cotizacion" },
        { text: "Cliente", value: 1, placeholder: "Cliente" },
        { text: "Vendedor", value: 2, placeholder: "Vendedor" }
    ];

    //------------------------ General ------------------------

    opcionesPedido:any[] = [
        { text: "Crear Individual", value: 0 },
        { text: "Crear Multiple", value: 1 }
    ];
    //model del input del flttro
    filtroBusqueda:string = '';
    tipoOpcion = null;
    tipoBusqueda:any = this.tiposBusqueda[0];
    listadoCotizaciones: any[] = [];


    estados:Array<any> = [
        { descripcion: 'Todos', value: ''},
        { descripcion: 'Autorizar Cartera', value: 6},
        { descripcion: 'Inactivo', value: 0},
        { descripcion: 'Activo', value: 1},
        { descripcion: 'Anulado', value: 2},
        { descripcion: 'Aprobado Cartera', value: 3},
        { descripcion: 'No Autorizado por Cartera', value: 4},
        { descripcion: 'Tiene un Pedido', value: 5},
    ];


    page = {limit: this.tabla.limit, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1}
    columnas:any = {...this.tabla.columnas};
    estado: any = this.estados[0];
    permisos:any = {
        crearCotizacion: global.obtenerPermiso(this.service.modulo.opciones, 'sw_crear_cotizacion'),
        modificarEstado: global.obtenerPermiso(this.service.modulo.opciones, 'sw_modificar_estado_cotizacion'),
        visualizarCotizacion: global.obtenerPermiso(this.service.modulo.opciones, 'sw_visualizar_cotizacion'),
        modificarCotizacion: global.obtenerPermiso(this.service.modulo.opciones, 'sw_modificar_cotizacion'),
        cartera: global.obtenerPermiso(this.service.modulo.opciones, 'sw_observacion_cartera_cotizaciones'),
        PDFCotizacion: global.obtenerPermiso(this.service.modulo.opciones, 'sw_reporte_cotizaciones'),
        enviarEmailCotizacion: global.obtenerPermiso(this.service.modulo.opciones, 'sw_enviar_email_cotizaciones'),
        crearPedido: global.obtenerPermiso(this.service.modulo.opciones, 'sw_crear_pedido'),


    };
    @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;
    opened_: any;

    // constructor(private service: ListarCotizacionesClientesService,
    constructor(private service: BaseApiService,
    // @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    private router: Router,
    private _snackBar: SnackBarService,
    public form: Form,
    public fecha: Fecha,
    public tabla: Tabla,
    public texto: Texto) {
        this.service.setRouteKey('getionarPedidosClientes');
     }


    ngOnInit(): void {
        // console.log('Tabla.administrarColumnas.width_tabla ---------------------------------->', this.tabla.administrarColumnas.width_tabla);
        this.inicializarTabla();
        this.tabla.resizeTable(600);
        this.buscadorCotizaciones({which : 13});
        // console.log('global *************', this.service.modulo);
        // console.log('this.permisos', this.permisos)
        this.subscribeOpenedMenu()

        let bodegasPedidos = JSON.parse(localStorage.getItem('bodegasPedidos')  || '[]');

        let enBodegasPedidos = true;
        if((bodegasPedidos || []).length){
            enBodegasPedidos = bodegasPedidos.map((item) => item.empresa_id).includes(this.service.emp.empresa_id);
        }
        if(!enBodegasPedidos)
            this.opcionesPedido.pop();



    }

    ngAfterViewInit(): void {
        const item = this.my_table_.nativeElement;
        new ResizeObserver((entries) => {
            this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
        }).observe(item);
     }
    obtenerOpcionSelect(event) {
        // console.log('ENTRO', new Date() , this.tipoOpcion);
        // console.log('private route:ActivatedRoute');
        if(!this.permisos.crearCotizacion)
            this._snackBar.open('No tiene permiso para crear cotizacioness', 'e');
        else if(!this.permisos.crearPedido)
            this._snackBar.open('No tiene permiso para crear pedidos', 'e');
        else {
            if (event.value === 0) {
                this.router.navigate(['/pedidos/Cotizacion']);
            } if (event.value === 1) {
                this.router.navigate(['/pedidos/Cotizaciones']);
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
    async buscadorCotizaciones(event: any) {
        // console.log('event ============================================', event );

        if (this.form.enterOrNoButton(event.which)) {
            await this.listarCotizaciones();
            this.inicializarTabla();
            this.tabla.resizeTable(600);
        }
    }


    /**
        * +Descripcion: Funcion encargada de consultar la lista de cotizaciones
        * @param {type} estado
        * @returns {void}
    */
    async listarCotizaciones() {

        let obj = {
            emp: '',
            fechaInicial: this.fechaInicial,
            fechaFinal: this.fechaFinal,
            tipoBusqueda: this.tipoBusqueda.value,
            terminoBusqueda: this.filtroBusqueda,
            estado: this.estado.value,
            pagina: this.page.number
        };
        this.loading = true;
        const listado = await this.service.get('listarCotizaciones', obj);
        this.loading = false;
        if(this._snackBar.valError(listado)) return;
        this.listadoCotizaciones = listado.payload;
        if(this.listadoCotizaciones.length){
            this.listadoCotizaciones = this.listadoCotizaciones.map(row => {
                row.nMultiple = (row.es_pedido_destino) ? row.es_pedido_destino : (row.es_pedido_final) ? row.es_pedido_final : (row.es_pedido_origen) ? row.es_pedido_origen : (row.estado_multiple_pedido  == '1' ? 'Multiple' : 'No Multiple');
                row.nFecha = this.fecha.frmt2(row.fecha_registro);
                return row;
            })
        }
        // this.validarLimit(this.listadoCotizaciones.length)
        // console.log('listadoCotizaciones ', this.listadoCotizaciones);


    }



    administrarVisibilidad(administrarColumnas) {
        administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%") ? "calc(100% - 200px)" : "100%";
        administrarColumnas.display_menu = (administrarColumnas.display_menu == "none") ? "block" : "none";
        this.tabla.resizeTable(100);
    }




    async obtenerOpciones($event, obj, rowIndex) {

    }

    async activarCotizacion(cotizacion){
        // console.log('console.log', cotizacion)
        this.service.csSrvc.showLoader();
        let cambio = await this.service.post('modificarEstadoCotizacion', {numeroCotizacion: cotizacion.numero_cotizacion, estado: '1', tipoIdTercero: cotizacion.tipo_id_tercero, terceroId: cotizacion.tercero_id, tipoProducto: cotizacion.tipo_producto, tipoPedido: cotizacion.estado_multiple_pedido, estadoActual: cotizacion.estado || ''});
        this.service.csSrvc.hideLoader();
        if(this._snackBar.valError(cambio)) return;
        this._snackBar.open(cambio.payload);
        this.listarCotizaciones();

    }

    async solicitarAutorizacion(cotizacion){
        // console.log('cotizacion ******************************', cotizacion);
        if (cotizacion.estado === '6' || cotizacion.estado === '3' || cotizacion.estado === '5')
        this._snackBar.open('Accion no permitida','w');
         else
            this.cambiarEstadoCotizacionAutorizacion(cotizacion);
    }


    async generarObservacionCartera(cotizacion){
        if(cotizacion.numero_pedido > 0)
            this._snackBar.open('La cotizacion ya finalizo su proceso', 'e');
        else if(cotizacion.numero_pedido > 0)
            this._snackBar.open('Debe enviar la solicitud a cartera', 'e');
        else {
            //En el dusoft viejo consultaba el
            // const estado = this.service.consultarEstadoCotizacion({numeroCotizacion: cotizacion.numero_cotizacion});
            // if(this._snackBar.valError(estado)) return;
            // console.log('Yeison', estado);
            //this.router.navigate([`/pedidos/#/${cotizacion.estado_multiple_pedido == '1' ? 'Cotizaciones': 'Cotizacion'}`, {numeroCotizacion: cotizacion.numero_cotizacion, cartera: true}]);
            this.router.navigateByUrl(`/pedidos/${cotizacion.estado_multiple_pedido == '1' ? 'Cotizaciones': 'Cotizacion'}`, { state: {numeroCotizacion: cotizacion.numero_cotizacion, cartera: true} });

        }
    }


    async visualizarCotizacion(cotizacion){
        // Visualizar cotizacion
        // if (cotizacion.numero_pedido > 0) {

        // }

        // Visualizar pedido
        if (cotizacion.numero_cotizacion > 0) {
            this.router.navigateByUrl(`/pedidos/${cotizacion.estado_multiple_pedido == '1' ? 'Cotizaciones': 'Cotizacion'}`, { state: {numeroCotizacion: cotizacion.numero_cotizacion, visualizacion: true} });
        }
    }

    async modificarCotizacionCliente(cotizacion){
        this.router.navigateByUrl(`/pedidos/${cotizacion.estado_multiple_pedido == '1' ? 'Cotizaciones': 'Cotizacion'}`, { state: {numeroCotizacion: cotizacion.numero_cotizacion, modificacion: true} });
    }




    async cambiarEstadoCotizacionAutorizacion(cotizacion){
        let validcion = await this.service.get('validarDetalleCotizacion', {numeroCotizacion:cotizacion.numero_cotizacion, tipoIdTercero: cotizacion.tipo_id_tercero, terceroId: cotizacion.tercero_id, tipoProducto: cotizacion.tipo_producto, tipoPedido: cotizacion.estado_multiple_pedido});
        // console.log('Vamonos', validcion);
        if(this._snackBar.valError(validcion)) return;
        if(validcion.payload){
            await this.service.post('solicitarAutorizacion', {numeroCotizacion:cotizacion.numero_cotizacion, estado: '6'}, {loader: true});
            this._snackBar.open('Cotización enviada a autorización');
            this.listarCotizaciones();
        }
    }

    async generarPdfCotizacion(producto) {
        let pdf:any = await this.service.post('generarPdfCotizacion', {numeroCotizacion: producto.numero_cotizacion});
        if(this._snackBar.valError(pdf)) return;
        let namePdf = '../../../../assets/documents_generated/generals/'+pdf.payload.namePdf
        window.open(namePdf, '_blank')

    }

    subscribeOpenedMenu(){
        this.service.csSrvc.opened_.subscribe(opened_ => {
          this.opened_ = opened_;
          this.tabla.resizeTable(600);
        })
    }


    inicializarTabla() {
        let width = 150;
        let columns:any = [
            {name: 'Estado Actual', prop: 'descripcion_estado',porcent: 8, mostrar: false},
            {name: 'Cotización', prop: 'numero_cotizacion', porcent: 5},
            {name: 'Multiple', porcent: 31.3 ,  prop: 'nMultiple'},
            {name: 'Pedido', prop: 'numero_pedido', porcent: 5},
            {name: 'Cliente', prop: 'nombre_tercero', porcent: 23.3},
            {name: 'Vendedor', prop: 'nombre_vendendor', porcent: 15.3},
            {name: 'Fecha', porcent: 9, prop: 'nFecha'},
            {name: 'Opc', porcent: 3},
        ];

        this.columnas.cols = columns;
    }

    async cambiarPagina(event: any): Promise<void> {
        if (this.page.number > event.offset + 1) this.page.count -= this.page.limit
        else this.page.count += this.page.limit
        this.page.number = event.offset + 1;
        await this.listarCotizaciones();
    }

    // validarLimit(tamano){
    //     if(tamano < this.page.limit){
    //         console.log('enotrrrrtrtr');
    //         this.page.count -= tamano;
    //     }
    // }

}

