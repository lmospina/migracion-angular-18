import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import Fecha from '../../../../helpers_g/fecha';
import { global } from '../../../../helpers_g/global';
import Texto from '../../../../helpers_g/texto';
import Tabla from '../../../../helpers_g/tabla';
import Form from '../../../../helpers_g/form';
import { AsignarPedidosService } from '../../../../services/pedidos/asignar-pedidos/asignar-pedidos.service';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { NgZone } from '@angular/core';
import { DatatableComponent } from '@swimlane/ngx-datatable';

@Component({
  selector: 'app-indicador-pedidos',
  templateUrl: './indicador-pedidos.component.html',
  styleUrls: ['./indicador-pedidos.component.scss']
})
export class IndicadorPedidosComponent implements OnInit {


    pedidos:Array<any> = [];
    page = {...this.tabla.pagination};
    columnas:any = {...this.tabla.columnas};
    empresas:Array<any> = JSON.parse(localStorage.getItem("farmacias"));
    estadosPedido:Array<any> = [
        {estado:"", descripcion:"Todos"},
        {estado:"no_asignados", descripcion:"No Asignado"},
        {estado:"asignados", descripcion:"Asignado"},
        {estado:"por_autorizar", descripcion:"Por Autorizar"},
        {estado:"separacion_finalizada", descripcion:"Separacion Finalizada"},
        {estado:"en_auditoria", descripcion:"En Auditoría"},
        {estado:"auditados", descripcion:"Auditado"},
        {estado:"auditados_pdtes", descripcion:"Auditado con pendientes"},
        {estado:"en_zona_despacho", descripcion:"En zona de despacho"},
        {estado:"en_zona_despacho_pdtes", descripcion:"En zona de despacho con pendientes"},
        {estado:"despachado", descripcion:"Despachado"},
        {estado:"despachado_pendientes", descripcion:"Despachado con pendientes"},
        {estado:"anulado", descripcion:"Anulado"}
    ];
    estadosSeleccionados:Array<any> = [];
    fechaInicial:string;
    fechaFinal:string;
    tiposBusqueda:Array<any> = [
        { text: "Separador", value: 0, placeholder: "Separador"},
        { text: "Zona", value: 1, placeholder: "Zona"},
    ];
    filtroBusqueda:string = '';
    empresasSeleccionadas:Array<any> = [];

    tipoBusqueda:any = this.tiposBusqueda[0];
    pagina:number = 1;
    // @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;
    @ViewChild('my_table_') my_table_: DatatableComponent;

    constructor(
        private service: AsignarPedidosService,
        public dialog: NgDialogAnimationService,
        public form: Form,
        public fecha: Fecha,
        public tabla: Tabla,
        public texto: Texto,
        private _snackBar: SnackBarService,
        private zone: NgZone) { }


    ngOnInit(): void {

    }

    ngAfterViewInit() {
      this.zone.runOutsideAngular(() => {
        window.addEventListener('resize', () => {
          this.zone.run(() => {
            this.my_table_.recalculate();
          });
        });
      });
    }

    /**
      * Descripcion: funcion encargada de settear los campos de la tabla
      * @returns {void}
    */
    inicializarTabla() {
        // let width = 150;
        let columns:any = [
            {name: 'Separador', prop: 'separador', width: 350},
            {name: 'Estado Actual', width: 100},
            {name: 'Urgencia', prop: 'urgencia', width: 50},
            {name: 'Pedido', prop: 'numero_pedido', width: 50},
            {name: 'bodega', prop: 'Bodega', width: 100},
            {name: '# Productos', prop: 'numero_producto', width: 40},
            {name: '# Unidades', prop: 'unidades_x_producto', width: 40},
            {name: 'Fecha', prop: 'fecha_registro', width: 150},
            {name: 'Fecha Asignacion', prop: 'fecha_asignacion', width: 150},
            {name: 'Zona', prop: 'zona', width: 100},
            {name: 'Pendiente', prop: 'pendiente' , width: 40},
        ];
        this.columnas.cols = columns;
    }

    async cambiarPagina(event: any): Promise<void> {
      if (this.pagina > event.offset + 1) {
        this.page.count -= this.page.limit
      }else{
        this.page.count += this.page.limit
      }
      this.pagina = event.offset + 1
        await this.listarPedidos();
    }

    /**
      * +Descripcion: funcion que es llamada al buscar pedidos ya sea mediante enter o click en el icono de buscar
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
    async buscadorPedidos(event: any) {
        console.log('event ============================================', event );
        if (this.form.enterOrNoButton(event.which)) {
            await this.listarPedidos();

        }
    }


    /**
      * +Descripcion: obtiene el listado de pedidos mediante el llamado al api
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
     async listarPedidos() {
        console.log('this.estadosSeleccionados :::::::::::::::', this.estadosSeleccionados, this.estadosSeleccionados.map(item => item.descripcion));
        this.service.comunicacionesService.showLoader();
        const listado = await this.service.get('listaIndicadoresPedidos', {
            terminoBusqueda: this.filtroBusqueda,
            estados: this.estadosSeleccionados.map(item => item.descripcion).join(','),
            empresas: this.empresasSeleccionadas.map(item => item.empresa_id).join(','),
            fechaInicial: this.fechaInicial,
            fechaFinal: this.fechaFinal,
            filtro: this.tipoBusqueda?.text,
            page: this.pagina,
            pageSize: this.page.limit,
        });
        this.service.comunicacionesService.hideLoader();
        if(this._snackBar.valError(listado)) return;
        this.pedidos = listado.payload;
        await this.inicializarTabla();
        await this.ngAfterViewInit()
        console.log('obtenerPedidos ', this.pedidos);
    }




    /**
      * +Descripcion: asgina un valor a una variable de la clase, (usualmente se usa en onchange para campos difrerentes a inputs)
      * @param {campo} string : nombre de la variable a la cual se le va a asignar el valor
      * @param {event} event : el evento para poder obtener el valor
      * @param {padre} string : en caso de que le variable este dentro de un objecto en este cmapo se envia el nombre del objeto
      * @returns {void}
    */
     asignar(campo:string, $event, padre = undefined){
        if(padre){
          this[padre][campo] = $event;
        }else {
          this[campo] = $event;
        }
    }




}
