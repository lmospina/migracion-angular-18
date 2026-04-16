import { Component, OnInit, Inject } from '@angular/core';
import { ListarPedidosFarmaciasService } from '../../../services/pedidos/listar-pedidos-farmacias/listar-pedidos-farmacias.service';
import Fecha from '../../../helpers_g/fecha';
import { global } from '../../../helpers_g/global';
import Texto from '../../../helpers_g/texto';
import Tabla from '../../../helpers_g/tabla';
import Form from '../../../helpers_g/form';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import { Router } from "@angular/router";
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import  { NgDialogAnimationService }  from '../../../services/dialog.service';
import { DialogConfirmarComponent } from '../../../component_utilities/dialog-confirmar/dialog-confirmar.component';

@Component({
  selector: 'app-listar-pedidos-farmacias',
  templateUrl: './listar-pedidos-farmacias.component.html',
  styleUrls: ['./listar-pedidos-farmacias.component.scss']
})
export class ListarPedidosFarmaciasComponent implements OnInit {

    pedidos:Array<any> = [];
    tiposUrgencia:Array<any> = [];
    tiposFiltro:Array<any> = [
        { text: "Pedido", value: 0, placeholder: "No. Pedido", numeroPedido: true},
        { text: "Bodega", value: 1, placeholder: "Bodega", descripcionBodega: true},
        { text: "Usuario", value: 2, placeholder: "Usuario", usuario: true}
    ];
    todasPrioridades: any = {urgencia_id: -1,descripcion: 'Todas las prioridades'};
    empresas:Array<any> = JSON.parse(localStorage.getItem("farmacias"));
    farmacia:any;
    empresa:any = JSON.parse(localStorage.getItem("data") || '{}');
    empresaPpal:any;
    tipoUrgencia:any = this.todasPrioridades;
    filtroBusqueda:string = '';
    filtro:any = this.tiposFiltro[0];
    loading:boolean = false;
    page = {limit: this.tabla.limit, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1}
    columnas:any = {...this.tabla.columnas};
    mostrarOpcionCrearPedidoMultipleFarmacia:boolean = false;


    permisos:any = {
        consultarPedido: global.obtenerPermiso(this.service.modulo.opciones, 'sw_consultar_pedido'),
        modificarPedido: global.obtenerPermiso(this.service.modulo.opciones, 'sw_modificar_pedido'),
        modificacionEspecial: global.obtenerPermiso(this.service.modulo.opciones, 'sw_modificacion_especial_pedidos'),
        anularPedido: global.obtenerPermiso(this.service.modulo.opciones, 'sw_anulacion_pedidos_farmacia'),
        consultarLogs: global.obtenerPermiso(this.service.modulo.opciones, 'sw_consultar_logs'),
        columnaEstados: global.obtenerPermiso(this.service.modulo.opciones, 'sw_ver_columna_estado_pedidos'),
        crearPedidos: global.obtenerPermiso(this.service.modulo.opciones, 'sw_crear_pedido'),
    };

    constructor(
        private service: ListarPedidosFarmaciasService,
        public dialog: NgDialogAnimationService,
        public form: Form,
        public fecha: Fecha,
        public tabla: Tabla,
        public texto: Texto,
        private router: Router,
        private _snackBar: SnackBarService,
    ) { }

    ngOnInit(): void {

        let bodegasPedido = JSON.parse(localStorage.getItem("bodegasPedidos"));
        this.empresaPpal = bodegasPedido?.length ? bodegasPedido[0] : null;
        console.log('bodegasPedido ***************' , this.empresaPpal);
        console.log('empresas ***************' , this.empresa);
        this.inicializarTabla();
        this.tabla.resizeTable(600);
        this.consultarTiposUrgencia();
        if(localStorage.getItem("farmacias")){
            let idx = null;
            this.empresas.forEach((item, ix) => {
                if(item.descripcion == 'FARMACIAS DUANA')
                    idx = ix;
            });
            if(idx > 0)
                this.farmacia = this.empresas[idx];

        }
        this.buscadorPedidos({which : 13});
    }


    inicializarTabla() {

        // {
        //     "urgencia_id": 4,
        //     "numero_pedido": 356462,
        //     "farmacia_id": "FD",
        //     "empresa_id": "FD",
        //     "centro_utilidad": "37",
        //     "bodega_id": "37",
        //     "nombre_farmacia": "FARMACIAS DUANA",
        //     "nombre_bodega": "CALARCA",
        //     "usuario_id": 3811,
        //     "nombre_usuario": "ALEJANDRO ALTAMIRANO",
        //     "estado_actual_pedido": "0",
        //     "descripcion_urgencia": "Stock en 0",
        //     "cant_productos": "1",
        //     "descripcion_estado_actual_pedido": "No Asignado",
        //     "estado_separacion": null,
        //     "fecha_registro": "31-08-2022",
        //     "nombre_centro_utilidad": "VITRINA CALARCA",
        //     "empresa_origen_id": "EC",
        //     "observacion": "STOCK_0 | CALARCA | P:INSUMO | PENDIENTE PEDIDO GENERAL STOCK CERO |",
        //     "descripcion_tipo_producto": "Insumos",
        //     "zona": "Eje Cafetero",
        //     "pedido_cliente": 0,
        //     "despacho_empresa_id": null,
        //     "despacho_prefijo": null,
        //     "despacho_numero": null,
        //     "tiene_despacho": false,
        //     "nombre_separador": null
        // }
        let width = 150;
        let columns:any = [
            {name: 'Estado Actual', width: 45},
            {name: 'PF - PC', width: 70},
            {name: 'Farmacia', prop: 'nombre_farmacia', width: 230},
            {name: 'Bodega', prop: 'nombre_bodega', width: 150},
            {name: 'Zona', prop: 'zona', width: 150},
            {name: 'Fecha', prop: 'fecha_registro', width: 100},
            {name: 'Urgencia', width: 200},
            {name: 'Opciones', width: 100},
        ];
        this.columnas.cols = columns;
    }

    /**
        * +Descripcion: funcion que es llamada al buscar pedido ya sea mediante enter o click en el icono de buscar
        * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
        * @returns {void}
    */
     async buscadorPedidos(event: any) {
        console.log('event ============================================', event );

        if (this.form.enterOrNoButton(event.which)) {
            await this.listarPedidos();
            this.inicializarTabla();
            this.tabla.resizeTable(600);
        }
    }

    async consultarTiposUrgencia(){
        let tiposUrgencia = await this.service.get('consultarTiposUrgencia', {});
        this.tiposUrgencia = [this.todasPrioridades, ...tiposUrgencia.payload];
    }

    async enviarCrearPedido(tipo){
        if(tipo == 0)
            this.router.navigate(['/pedidos/crearPedido']);
        else if(tipo == 1)
            this.router.navigate(['/pedidos/crearPedidos']);
    }

    async anularPedido(row){
        const dialogRef = this.dialog.open(DialogConfirmarComponent, {
            data: {title: 'Desea eliminar el pedido?', mensaje: 'Esta seguro que desea eliminar el pedido?'},
        });

        dialogRef.afterClosed().subscribe(async result => {
            if(result === true){
                await this.modificarEstadoPedidoValidacion(11, row.numero_pedido, 'despachos');
            }
        })

    }

    async modificarEstadoPedidoValidacion(estado, numPedido, validacion){
        let anulacion:any = await this.service.put('actualizarEstadoPedidoFarmacia', {estado, validacion}, numPedido)
        if(this._snackBar.valError(anulacion)) return;
        this._snackBar.open('El pedido No. ' + numPedido + 'fue Anulado correctamente');
        this.listarPedidos();
    }


    async listarLogs(row){
        console.log('row', row);
        let obj:any = {numeroPedido: row.numero_pedido, tipoPedido: '1'}
        let logs:any = await this.service.get('consultarLogs', obj);
        if(this._snackBar.valError(logs)) return;
        obj.logs = logs.payload;
        if(!obj.logs.length)
            this._snackBar.open('El pedido no tiene logs' , 'w');
        else {
            console.log('obj ===========================>', obj);
            this.dialog.open(ListarLogsPedidoFarmaciaComponent, {
                data: obj,
                // maxWidth: '60vw',
                // maxHeight: '1000vw',
                height: 'auto',
                width: '100%',
                panelClass:'icon-outside',
                animation: { to: 'bottom' }});
        }
    }


    /**
        * +Descripcion: Funcion encargada de consultar la lista de cotizaciones
        * @param {type} estado
        * @returns {void}
    */
     async listarPedidos() {
        console.log('localStorage.getItem("data")', localStorage.getItem("data"));
        if(!this.farmacia)
            this._snackBar.open('Debe seleccionar una farmacia')
        else {
            let filtro = {...this.filtro};
            delete filtro.text;
            delete filtro.placeholder;
            delete filtro.value;
            this.loading = true;
            const listado = await this.service.get('listarPedidos', {
                terminoBusqueda: this.filtroBusqueda,
                filtro: this.filtro?.text,
                empresaIdSeleccionada: this.farmacia?.empresa_id,
                urgenciaId: this.tipoUrgencia?.urgencia_id,
                paginaActual: this.page.number,
                ...filtro
            });
            this.loading = false;
            if(this._snackBar.valError(listado)) return;
            this.pedidos = listado.payload;
            console.log('listarPedidos ', this.pedidos);
        }
    }


    asignar(model: string, event: any) {
        this[model] = event;
    }

    async imprimirPlanilla(row){
        let reporte = await this.service.get('reportePlanillaDespachoPedido', {numero: row.despacho_numero, prefijo: row.despacho_prefijo});
        console.log('reporte.payload', reporte.payload);
        if(this._snackBar.valError(reporte)) return;
        let namePdf = '../../../../assets/documents_generated/generals/'+reporte.payload.namePdf
        window.open(namePdf, '_blank')
    }


    async imprimirDespacho(row){
        let reporte = await this.service.get('imprimirDocumentoDespacho', {numero: row.despacho_numero, prefijo: row.despacho_prefijo});
        console.log('reporte.payload', reporte.payload);
        if(this._snackBar.valError(reporte)) return;
        var response_html = reporte.payload.namePdf.replace('.pdf', '.html')
        let namePdf = '../../../../assets/documents_generated/generals/'+response_html
        window.open(namePdf, '_blank')
    }


    verPedido(pedido){
        this.router.navigateByUrl(`/pedidos/${pedido.pedido_cliente ? 'crearPedidos': 'crearPedido'}`, { state: {numeroPedido: pedido.numero_pedido} });
    }

    modificarPedido(pedido, modificacionEspecial = false){
        console.log('modificarPedido', pedido);
        this.router.navigateByUrl(`/pedidos/${pedido.pedido_cliente ? 'crearPedidos': 'crearPedido'}`, { state: {numeroPedido: pedido.numero_pedido, modificacion: !modificacionEspecial, modificacionEspecial} });
    }


    // $scope.mostrarAlertaProducto = function(data) {
    //     var mensaje="";
    //      if(data.enFarmaciaSeleccionada===false)
    //          mensaje=" - El producto no esta insertado en la bodega Actual<br>";
    //      if(parseFloat(data.getCosto()) <= 0)
    //          mensaje+=" - El producto tiene costo en cero";


    //  };

    async cambiarPagina(event: any): Promise<void> {
        if (this.page.number > event.offset + 1) this.page.count -= this.page.limit
        else this.page.count += this.page.limit
        this.page.number = event.offset + 1;
        await this.listarPedidos();
    }


}


@Component({
    selector: 'lista-logs-pedido-farmacia',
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
                  @for (col of columsFacturas.cols; track col) {
                    <ngx-datatable-column class="dft_row_width" [name]="col.name" [width]="col.width">
                      <ng-template ngx-datatable-cell-template let-row="row" let-rowIndex="rowIndex" let-value="value">
                        <span>  {{ col.val ? col.val(row) : row[col.prop] }}  </span>
                      </ng-template>
                    </ngx-datatable-column>
                  }
                </ngx-datatable>
              </div>
              <div mat-dialog-actions style="direction: rtl;">
                <button mat-button class="_bg_primary _color_white dft_mr_right_5" mat-dialog-close>Cerrar</button>
              </div>`,
})
export class ListarLogsPedidoFarmaciaComponent {

    columsFacturas:any = {cols: [], allColumns: [] };
    constructor(
        public dialogRef: MatDialogRef<ListarLogsPedidoFarmaciaComponent>,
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
