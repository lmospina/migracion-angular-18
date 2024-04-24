import { Component, OnInit, Inject } from '@angular/core';
import { ListarPedidosClientesService } from '../../../services/pedidos/listar-pedidos-clientes/listar-pedidos-clientes.service';
import { Router } from "@angular/router";
import { global } from '../../../helpers_g/global';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import Fecha from '../../../helpers_g/fecha';
import Texto from '../../../helpers_g/texto';
import Tabla from '../../../helpers_g/tabla';
import Form from '../../../helpers_g/form';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import  { NgDialogAnimationService }  from '../../../services/dialog.service';
import { format  } from 'date-fns'
@Component({
    selector: 'app-listar-pedidos-clientes',
    templateUrl: './listar-pedidos-clientes.component.html',
    styleUrls: ['./listar-pedidos-clientes.component.scss']
  })


export class ListarPedidosClientesComponent implements OnInit {

  //------------------------ Filtro ------------------------
    loading:boolean = false;
    fechaInicial:string =  format(this.fecha.fechas['T'], this.fecha.format3);
    fechaFinal:string = format(this.fecha.fechas['A'], this.fecha.format3);
    tiposBusqueda:Array<any> = [
        { text: "Numero", value: 0, placeholder: "No. Pedido"},
        { text: "Cliente", value: 1, placeholder: "Cliente" },
        { text: "Vendedor", value: 2, placeholder: "Vendedor" }
    ];


    estados:Array<any> = [
        { descripcion: 'Todos', value: ''},
        { descripcion: 'Inactivo', value: 0, estado: true },
        { descripcion: 'Activo', value: 1, estado: true },
        { descripcion: 'Anulado', value: 2, estado: true },
        { descripcion: 'Entregado', value: 3, estado: true },
        { descripcion: 'Autorizar cartera', value: 4, estado: true },
        { descripcion: 'Denegado cartera', value: '5', estado: true, divide: true},
        { descripcion: 'No Asignado', value: 0, estado: false },
        { descripcion: 'Asignado', value: 1, estado: false },
        { descripcion: 'Auditado', value: 2, estado: false },
        { descripcion: 'En Zona Despacho', value: 3, estado: false },
        { descripcion: 'Despachado', value: 4, estado: false },
        { descripcion: 'Despachado con Pendientes', value: 5, estado: false },
        { descripcion: 'Separacion Finalizada', value: 6, estado: false },
        { descripcion: 'En Auditoria', value: 7, estado: false },
        { descripcion: 'Auditado con pdtes', value: 8, estado: false },
        { descripcion: 'En zona con pdtes', value: 9, estado: false },
        { descripcion: 'Por Autorizar' , value: 10, estado: false },
        { descripcion: 'Denegado', value: 11, estado: false },
    ];

    estado: any = this.estados[0];

    //------------------------ General ------------------------

    opcionesPedido:any[] = [
        { text: "Crear Individual", value: 0 },
        { text: "Crear Multiple", value: 1 }
    ];
    //model del input del flttro
    // filtroBusqueda:string = '278347';
    filtroBusqueda:string = '';
    tipoOpcion = null;
    tipoBusqueda:any = this.tiposBusqueda[0];
    listadoPedidos: any[] = [];

    page = {limit: this.tabla.limit, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1}
    colums:any = {...this.tabla.columnas};

    permisos:any = {
        anularPedido: global.obtenerPermiso(this.service.modulo.opciones, 'sw_anulacion_pedidos_clientes'),
        consultarLogs: global.obtenerPermiso(this.service.modulo.opciones, 'sw_consultar_logs'),
        crearCotizacion: global.obtenerPermiso(this.service.modulo.opciones, 'sw_crear_cotizacion'),
        anularPedidos: global.obtenerPermiso(this.service.modulo.opciones, 'sw_anulacion_pedidos_clientes'),
        crearPedido: global.obtenerPermiso(this.service.modulo.opciones, 'sw_crear_pedido'),
        visualizarPedido: global.obtenerPermiso(this.service.modulo.opciones, 'sw_visualizar_pedido'),
        PDFPedido: global.obtenerPermiso(this.service.modulo.opciones, 'habilitar_generacion_reporte'),
        enviarEmailPedido: global.obtenerPermiso(this.service.modulo.opciones, 'sw_enviar_email_pedidos'),
        moficarPedido: global.obtenerPermiso(this.service.modulo.opciones, 'sw_modificar_pedido'),
        cartera: global.obtenerPermiso(this.service.modulo.opciones, 'sw_observacion_cartera_pedidos'),
    };


    constructor(private service: ListarPedidosClientesService,
    // @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: NgDialogAnimationService,
    private router: Router,
    private _snackBar: SnackBarService,
    public form: Form,
    public fecha: Fecha,
    public tabla: Tabla) { }


    ngOnInit(): void {
        console.log('Tabla.administrarColumnas.width_tabla ---------------------------------->', this.tabla.administrarColumnas.width_tabla);
        this.initTable();
        this.tabla.resizeTable(600);
        this.buscadorPedidos({which : 13});
        console.log('global *************', this.service.modulo);
    }


    initTable() {
        let width = 150;
        let columns:any = [
            {name: 'Estado Actual', width: 140},
            {name: 'No. Pedido', prop: 'numero_pedido', width: 100},
            {name: 'Multiple', width: 450 , val: (data)=> (data.es_pedido_destino) ? data.es_pedido_destino : (data.es_pedido_final) ? data.es_pedido_final: (data.es_pedido_origen) ? data.es_pedido_origen : 'No Multiple'},
            {name: 'Factura', prop: 'factura_fiscal', width: 110},
            {name: 'Cliente', prop: 'nombre_cliente', width: 380},
            {name: 'Vendedor', prop: 'nombre_vendedor', width: 240},
            {name: 'Fecha', width: 180, prop: 'fecha_registro'},
            {name: 'Opciones', width: 100},
        ];
        this.colums.cols = columns;
        console.log('this.colums.cols', this.colums.cols);
    }

    obtenerOpcionSelect(event) {
        console.log('ENTRO', new Date() , this.tipoOpcion);
        console.log('private route:ActivatedRoute');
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
    async buscadorPedidos(event: any) {
      console.log('event ============================================', event );

      if (this.form.enterOrNoButton(event.which)) {
          await this.listarPedidos();
          //this.tabla.resizeTable(600);
      }
    }


    async generarObservacionCartera(pedido){
        this.router.navigateByUrl(`/pedidos/CarteraPedido`, { state: {numeroPedido: pedido.numero_pedido, cartera: true} });
    }

    async visualizarPedido(pedido){
        if (pedido.numero_pedido > 0) {
            this.router.navigateByUrl(`/pedidos/VisualizarPedido`, { state: {numeroPedido: pedido.numero_pedido, visualizacion: true} });
        }
    }

    /**
      * +Descripcion: Funcion encargada de consultar la lista de cotizaciones
      * @param {type} estado
      * @returns {void}
    */
    async listarPedidos() {
        console.log('localStorage.getItem("data")', localStorage.getItem("data"));
        let obj = {
            emp: '',
            fechaInicial: this.fechaInicial,
            fechaFinal: this.fechaFinal,
            tipoBusqueda: this.tipoBusqueda.value,
            terminoBusqueda: this.filtroBusqueda,
            estado: this.estado.value >= 0 && this.estado.estado == true ? this.estado.value : '',
            estado_pedido: this.estado.value >= 0 && this.estado.estado == false ? this.estado.value : '',
            empresaId: JSON.parse(localStorage.getItem("data") || '{}').empresa_id,
            bodegaId: JSON.parse(localStorage.getItem("data") || '{}').bodega_id,
            pagina: this.page.number
        };
        this.loading = true;
        const listado = await this.service.obtenerPedidos(obj);
        this.loading = false;
        if(this._snackBar.valError(listado)) return;
        this.listadoPedidos = listado.payload;
        await this.initTable();
        console.log('obtenerPedidos ', this.listadoPedidos);


    }


    async generarPdfPedido(producto) {
        let pdf:any = await this.service.post('generarPdfPedido', {numeroPedido: producto.numero_pedido});
        if(this._snackBar.valError(pdf)) return;
        let namePdf = '../../../../assets/documents_generated/generals/'+pdf.payload.namePdf
        window.open(namePdf, '_blank')
    }



    administrarVisibilidad(administrarColumnas) {
        administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%") ? "calc(100% - 200px)" : "100%";
        administrarColumnas.display_menu = (administrarColumnas.display_menu == "none") ? "block" : "none";
        this.tabla.resizeTable(100);
    }




    async obtenerOpciones($event, obj, rowIndex) {

    }

    async imprimirPlanilla(row){
        let reporte = await this.service.get('reportePlanillaDespachoPedido', {numero: row.despacho_numero, prefijo: row.despacho_prefijo});
        console.log('reporte.payload', reporte.payload);
        if(this._snackBar.valError(reporte)) return;
        let namePdf = '../../../../assets/documents_generated/generals/'+reporte.payload.namePdf
        window.open(namePdf, '_blank')
    }


    async anularPedido(data){
        await this.modificarEstadoPedidoValidacion(2, data.numero_pedido, 'despachos');
    }

    async modificarEstadoPedidoValidacion(estado, numPedido, validacion){
        let anulacion:any = this.service.put('actualizarEstadoPedidoValidacion', {estado, validacion}, numPedido)
        console.log('reporte.payload', anulacion.payload);
        if(this._snackBar.valError(anulacion)) return;
        this._snackBar.open('El pedido No. ' + numPedido + 'fue Anulado correctamente');
        this.listarPedidos();
        // if (data.status === 200) {
        //     that.buscar_pedidos('', '');
        //     AlertService.mostrarVentanaAlerta("Mensaje del sistema", "El pedido No. " + parametros.numeroPedido + "fue Anulado correctamente");
        //     return;
        // } else if('msj' in data){
        //     AlertService.mostrarVentanaAlerta("Mensaje del sistema", "No se anulo el pedido No. " + parametros.numeroPedido + ", ya que tiene despachos");
        //     return;
        // } else {
        //     AlertService.mostrarVentanaAlerta("Mensaje del sistema", "Se presento un error al anular pedido No. " + parametros.numeroPedido + " por favor intente de nuevo");
        //     return;
        // }
    }




    async listarFacturas(row){
        let obj:any = {numeroPedido: row.numero_pedido}
        let facturas:any = await this.service.get('listarFacturasPedido', obj);
        if(this._snackBar.valError(facturas)) return;
        obj.facturas = facturas.payload;
        console.log('obj ===========================>', obj);
        const dialogRef = this.dialog.open(ListarFacturasPedidoComponent, {
            data: obj,
            maxWidth: '60vw',
            maxHeight: '60vh',
            height: 'auto',
            width: '100%',
            panelClass:'icon-outside',
            animation: { to: 'bottom' }});
    }


    async listarLogs(row){
        console.log('row', row);
        let obj:any = {numeroPedido: row.numero_pedido, tipoPedido: row.tipo_pedido}
        let facturas:any = await this.service.get('consultarLogs', obj);
        if(this._snackBar.valError(facturas)) return;
        obj.logs = facturas.payload;
        if(!obj.logs.length)
            this._snackBar.open('El pedido no tiene logs' , 'w');
        else {
            console.log('obj ===========================>', obj);
            this.dialog.open(ListarLogsPedidoComponent, {
                data: obj,
                // maxWidth: '60vw',
                // maxHeight: '1000vw',
                height: 'auto',
                width: '100%',
                panelClass:'icon-outside',
                animation: { to: 'bottom' }});
        }
    }


    async modificarCotizacionCliente(pedido){
        this.router.navigateByUrl(`/pedidos/ModificarPedido`, { state: {numeroCotizacion: pedido.numero_cotizacion, numeroPedido: pedido.numero_pedido , modificacion: true} });
    }


    async imprimirDespacho(row){
        let reporte = await this.service.get('imprimirDocumentoDespacho', {numero: row.despacho_numero, prefijo: row.despacho_prefijo});
        console.log('reporte.payload', reporte.payload);
        if(this._snackBar.valError(reporte)) return;
        var response_html = reporte.payload.namePdf.replace('.pdf', '.html')
        let namePdf = '../../../../assets/documents_generated/generals/'+response_html
        window.open(namePdf, '_blank')
    }

    async cambiarPagina(event: any): Promise<void> {
        if (this.page.number > event.offset + 1) this.page.count -= this.page.limit
        else this.page.count += this.page.limit
        this.page.number = event.offset + 1;
        await this.listarPedidos();
    }




}



@Component({
    selector: 'lista-facturas-pedido',
    template: `
            <div class="dft_flex_nowrap dft_justify_center dft_align_center">
                <mat-toolbar>
                    <span style="margin-inline: auto;">Listado Facturas</span>
                </mat-toolbar>
            </div>
            <div mat-dialog-content>
            <div >
    <ngx-datatable [ngStyle]="{'width':tabla.administrarColumnas.width_tabla}"
        #listado_facturas class="material striped"
        [rows]="data.facturas"
        [headerHeight]="50"
        [columnMode]="tabla.ColumnMode.force"
        [rowHeight]="35"
        [limit]="10"
        [footerHeight]="50"
        [scrollbarH]="tabla.scrollH"
    >
        <ngx-datatable-column *ngFor="let col of columsFacturas.cols" class="dft_row_width" [name]="col.name" [width]="col.width">
            <ng-template ngx-datatable-cell-template let-row="row" let-rowIndex="rowIndex" let-value="value">
                <span>  {{ col.val ? col.val(row) : row[col.prop] }}  </span>
            </ng-template>
        </ngx-datatable-column>
    </ngx-datatable>
</div>
            <div mat-dialog-actions style="direction: rtl;">
                <button mat-button class="_bg_primary _color_white dft_mr_right_5" mat-dialog-close>Cerrar</button>
            </div>`,
})
export class ListarFacturasPedidoComponent {

    columsFacturas:any = {cols: [], allColumns: [] };
    constructor(
        public dialogRef: MatDialogRef<ListarFacturasPedidoComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        public tabla: Tabla,
        public texto: Texto,
    ) {
        let columns:any = [
            {name: 'No. Pedido', prop: 'pedido_cliente_id', width: 100},
            {name: 'No. Factura', val: (row) => row.prefijo + ' ' + row.factura_fiscal, width: 100},
            {name: 'F. Factura', prop: 'fecha_registro', width: 100},
            {name: 'V. Total', val: (row) => '$ ' + this.texto.price(row.valor_total), width: 100},
        ];
        this.columsFacturas.cols = columns;
    }

    onNoClick(): void {
        this.dialogRef.close();
    }
}






@Component({
    selector: 'lista-logs-pedido',
    template: `
            <div class="dft_flex_nowrap dft_justify_center dft_align_center">
                <mat-toolbar>
                    <span style="margin-inline: auto;">Logs registrados para el pedido : {{ data.numeroPedido }}</span>
                </mat-toolbar>
            </div>
            <div mat-dialog-content>
            <div >
    <ngx-datatable [ngStyle]="{'width':tabla.administrarColumnas.width_tabla}"
        #listado_facturas class="material striped"
        [rows]="data.logs"
        [headerHeight]="50"
        [columnMode]="tabla.ColumnMode.force"
        [rowHeight]="35"
        [limit]="10"
        [footerHeight]="50"
        [scrollbarH]="tabla.scrollH"
    >
        <ngx-datatable-column *ngFor="let col of columsFacturas.cols" class="dft_row_width" [name]="col.name" [width]="col.width">
            <ng-template ngx-datatable-cell-template let-row="row" let-rowIndex="rowIndex" let-value="value">
                <span>  {{ col.val ? col.val(row) : row[col.prop] }}  </span>
            </ng-template>
        </ngx-datatable-column>
    </ngx-datatable>
</div>
            <div mat-dialog-actions style="direction: rtl;">
                <button mat-button class="_bg_primary _color_white dft_mr_right_5" mat-dialog-close>Cerrar</button>
            </div>`,
})
export class ListarLogsPedidoComponent {

    columsFacturas:any = {cols: [], allColumns: [] };
    constructor(
        public dialogRef: MatDialogRef<ListarLogsPedidoComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        public tabla: Tabla,
        public texto: Texto,
    ) {

        // {
        //     "id": 36236,
        //     "usuario_responsable": 1357,
        //     "fecha": "2020-10-08T14:03:54.000Z",
        //     "accion": "1",
        //     "tipo_pedido": "1",
        //     "pedido": 278347,
        //     "empresa_id": "03",
        //     "codigo_producto": "1358P0863844                  ",
        //     "cantidad_solicitada": 0,
        //     "cantidad_actual": 0,
        //     "nombre": "PEREZ ROCHA NANCY",
        //     "descripcion_producto": "NEULASTIM ON-BODY  6mg/0.6ml SOLUCION INYECTABLE | CAJA X 1. AMGEN",
        //     "descripcion_accion": "Eliminado",
        //     "fecha_registro": "2020-10-08 09:03:54 AM"
        // }
        let columns:any = [
            {prop: 'codigo_producto', name: 'Codigo', width:'100'},
            {prop: 'descripcion_producto', name: 'Nombre'},
            {prop: 'cantidad_solicitada', name: 'Solicitado', width:'100'},
            {prop: 'cantidad_actual', name: 'Modificado', width:'100'},
            {prop: 'descripcion_accion', name: 'Acción', width:'200'},
            {prop: 'nombre', name: 'Usuario', width:'200'},
            {prop: 'fecha_registro', name: 'Fecha', width:'200'}
        ];
        this.columsFacturas.cols = columns;
    }

    onNoClick(): void {
        this.dialogRef.close();
    }
}


