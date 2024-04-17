import { Component, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { Router } from "@angular/router";
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AsignarPedidosService } from '../../../../services/pedidos/asignar-pedidos/asignar-pedidos.service';
import Fecha from '../../../../helpers_g/fecha';
import { global } from '../../../../helpers_g/global';
import Texto from '../../../../helpers_g/texto';
import Tabla from '../../../../helpers_g/tabla';
import Form from '../../../../helpers_g/form';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { DialogConfirmarComponent } from '../../../../component_utilities/dialog-confirmar/dialog-confirmar.component';
import { AsignarPedidoComponent } from './../asignar-pedidos-clientes/asignar-pedido/asignar-pedido.component';

@Component({
  selector: 'app-asignar-pedidos-farmacias',
  templateUrl: './asignar-pedidos-farmacias.component.html',
  styleUrls: ['./asignar-pedidos-farmacias.component.scss']
})
export class AsignarPedidosFarmaciasComponent implements OnInit, AfterViewInit {


    pedidos:Array<any> = [];
    operarios:Array<any> = [];
    pedidosSeleccionados:any = {};
    loading:boolean = false;
    page = {...this.tabla.pagination};
    columnas:any = {...this.tabla.columnas};
    tiposUrgencia:Array<any> = [];
    empresas:Array<any> = JSON.parse(localStorage.getItem("farmacias"));
    estadosPedido:Array<any> = [
        {value: '', estado:"", descripcion:"Todos"},
        {value: 0, estado:"no_asignados", descripcion:"No Asignado"},
        {value: 1, estado:"asignados", descripcion:"Asignado"},
        {value: 2, estado:"auditados", descripcion:"Auditado"},
        {value: 3, estado:"en_zona_despacho", descripcion:"En zona de despacho"},
        {value: 4, estado:"despachado", descripcion:"Despachado"},
        {value: 5, estado:"despachado_pendientes", descripcion:"Despachado con pendientes"},
        {value: 6, estado:"separacion_finalizada", descripcion:"Separacion Finalizada"},
        {value: 7, estado:"en_auditoria", descripcion:"En Auditoría"},
        {value: 8, estado:"auditados_pdtes", descripcion:"Auditado con pendientes"},
        {value: 9, estado:"en_zona_despacho_pdtes", descripcion:"En zona de despacho con pendientes"},
        {value: 10, estado:"por_autorizar", descripcion:"Por Autorizar"},
        {value: 11, estado:"anulado", descripcion:"Anulado"}
    ];
    estadoSeleccionado:any = this.estadosPedido[0];
    tipoUrgencia:any;
    fechaInicial:string;
    fechaFinal:string;
    tiposBusqueda:Array<any> = [
        { text: "Pedido", value: 0, placeholder: "No. Pedido", numeroPedido: true},
        { text: "Bodega", value: 1, placeholder: "Bodega", descripcionBodega: true},
        { text: "Usuario", value: 2, placeholder: "Usuario", usuario: true}
    ];
    filtroBusqueda:string = '';
    farmacia:any = {};
    busquedaAnterior:string = '';
    tipoBusqueda:any = this.tiposBusqueda[0];
    pagina:number = 1;

    permisos:any = {
        asignarPedido: global.obtenerPermiso(this.service.modulo.opciones, 'sw_permiso_cambiar_estado_asignacion'),
    };
    @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;

    constructor(
        private service: AsignarPedidosService,
        public dialog: NgDialogAnimationService,
        public form: Form,
        public fecha: Fecha,
        public tabla: Tabla,
        public texto: Texto,
        private router: Router,
        private _snackBar: SnackBarService,) { }

        ngOnInit(): void {
            this.consultarTiposUrgencia();
            this.listarOperariosBodega();
            if(localStorage.getItem("farmacias")){
                let idx = null;
                this.empresas.forEach((item, ix) => {
                    if(item.descripcion == 'FARMACIAS DUANA')
                        idx = ix;
                });
                if(idx > 0)
                    this.farmacia = this.empresas[idx];

            }
            console.log('this.service.modulo.opciones', this.service.modulo.opciones);

        }

        ngAfterViewInit(): void {
            const item = this.my_table_.nativeElement;
            new ResizeObserver((entries) => {
                this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
            }).observe(item);
         }

        /**
          * Descripcion: funcion encargada de settear los campos de la tabla
          * @returns {void}
        */
        inicializarTabla() {
            // let width = 150;
            let columns:any = [
                {name: 'Sel', porcent: 2},
                {name: 'Estado Actual', porcent: 8},
                {name: 'Pedido', prop: 'numero_pedido', porcent: 4},
                {name: 'Separador', prop: 'nombre_separador', porcent: 17},
                {name: 'Tipo Productos', prop: 'descripcion_tipo_producto', porcent: 6},
                {name: 'Zona', prop: 'zona', porcent: 6},
                {name: 'Observacion', prop: 'observacion', width: 31},
                {name: 'Bodega', prop: 'nombre_bodega', porcent: 10},
                {name: 'Fecha', prop: 'fecha_registro', porcent: 5},
                {name: 'Urgencia', porcent: 8},
                {name: 'Opc', porcent: 3},
            ];
            this.columnas.cols = columns;
        }


        async cambiarPagina(event: any): Promise<void> {
            if (this.page.number > event.offset + 1) this.page.count -= this.page.limit
            else this.page.count += this.page.limit
            this.page.number = event.offset + 1;
            await this.listarPedidos();
        }

        /**
          * +Descripcion: funcion que hace llamado al api para obtener tipos de urgencia
          * @returns {void}
        */
        async consultarTiposUrgencia(){
           let tiposUrgencia = await this.service.get('consultarTiposUrgencia', {});
           console.log('tiposUrgencia', tiposUrgencia.payload);
           this.tiposUrgencia = tiposUrgencia.payload;
           this.listarPedidos();
        }

        /**
          * +Descripcion: funcion que hace llamado al api para obtener tipos de urgencia
          * @returns {void}
        */
         async listarOperariosBodega(){
            let operarios = await this.service.get('listarOperariosBodega', {estadoRegistro: '1'});
            this.operarios = operarios.payload;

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
            this.pagina = this.filtroBusqueda == this.busquedaAnterior ? this.pagina : 1;
            let filtro:any = {...this.tipoBusqueda};
            delete filtro.text;
            delete filtro.placeholder;
            delete filtro.value;
            this.loading = true;
            const listado = await this.service.get('listarPedidosFarmacias', {
                terminoBusqueda: this.filtroBusqueda,
                fechaInicial: this.fechaInicial,
                fechaFinal: this.fechaFinal,
                filtro: this.tipoBusqueda.text,
                empresaIdSeleccionada: this.farmacia?.empresa_id,
                urgenciaId: this.tipoUrgencia?.urgencia_id,
                paginaActual: this.page.number,
                estado: this.estadoSeleccionado.value,
                ...filtro
            });
            this.loading = false;
            if(this._snackBar.valError(listado)) return;
            this.pedidos = listado.payload;
            this.pedidosSeleccionados = {};
            await this.inicializarTabla();
            console.log('obtenerPedidos ', this.pedidos);
        }

        /**
          * +Descripcion: retaliza las valifaciones para saber si es posible la asginacón
          * @param {pedido} object : obj del pedido en listado de solcitudes
          * @returns {boolean} true en caso de no poderse y false en caso de que si
        */
        habilitarAsignacionPedidos(pedido){
            console.log('pedido.estado_actual_pedido', pedido.estado_actual_pedido);
            console.log('pedido.estado_separacion', pedido.estado_separacion);
            console.log('pedido.estado', pedido.estado);

            let disabled = true;
            if (pedido.estado_actual_pedido === '0')
                disabled = false;
            // if (pedido.estado_actual_pedido === '1')
            //     disabled = false;

            /*if (pedido.estado_actual_pedido === '5') {
                disabled = false;
            }

            if (pedido.estado_actual_pedido === '8') {
                disabled = false;
            }

            if (pedido.estado_actual_pedido === '9') {
                disabled = false;
            }*/
            if (pedido.estado_actual_pedido === '10')
                disabled = true;
            if (pedido.estado_separacion)
                disabled = true;
            if (pedido.estado === '2')
                disabled = true;
            return disabled;
        }

        /**
          * +Descripcion: retaliza las validaciones para saber si se desabilitan las opciones
          * @param {pedido} object : obj del pedido en listado de solcitudes
          * @returns {boolean} true en caso de no poderse y false en caso de que si
        */
        habilitarOpciones(pedido) {
            let disabled = true;
            if (pedido.estado_actual_pedido === '1' || pedido.estado_actual_pedido === '8')
                disabled = false;
            if (pedido.estado_separacion)
                disabled = true;
            if (pedido.estado === '2')
                disabled = true;
            if(!this.permisos.asignarPedido){
                disabled = true;
            }
            return disabled;
        };

        // buscarSeleccion(pedido){
        //     for (var i in this.pedidosSeleccionados) {
        //         var _pedido = this.pedidosSeleccionados[i];
        //         if (_pedido.numero_pedido === pedido.numero_pedido) {

        //             // row.selected = true;
        //             return true;
        //         }
        //     }
        //     // row.selected = false;
        //     return false;
        // }

        /**
          * +Descripcion: Al dar click en el checkbox valida si esta checked para saber si debe agregarlo a objeto
          * Se dicide hacerlo mediante un array ya que se puede verificar rapidamente si existe y no es necesario estar haciendo iteraciones
          * En el anterior tambien se usaba la funcin buscarSeleccion, pero en esta no lo considere necesario
          * @param {event} event : el evento para poder identificar si esta checked
          * @param {row} object : obj del pedido en listado de solcitudes
          * @returns {void}
        */
        onPedidoSeleccionado(event, row){
            let checked = event.target.checked;
            let numeroPedido = this.pedidosSeleccionados[row.numero_pedido]?.numero_pedido;
            if(checked && !numeroPedido)
                this.pedidosSeleccionados[row.numero_pedido] = row;
            else if(!checked)
                delete this.pedidosSeleccionados[row.numero_pedido];
        }

        /**
          * +Descripcion: Valida que se hayan seleccionado pedido para habilitar el boton de Asignar
          * Ya que se decicidio hacerlo con un objecto , mediante el keys se sabe el numero  de propiedades
          * @returns {boolean} true en caso de no poderse y false en caso de que si
        */
        habilidarAsignar(){
            return !(Object.keys(this.pedidosSeleccionados).length > 0);
        }

        /**
          * Descripcion: Abre el modal con el cual se va a hacer la asignaicón
          * @returns {void}
        */
        abrirModalAsignar(){
            let dialogRef =  this.dialog.open(AsignarPedidoComponent, {
                data: {
                    pedidosSeleccionados: Object.values(this.pedidosSeleccionados),
                    operarios: this.operarios,
                    farmacias: true
                },
                height: 'auto',
                width: '60%',
                panelClass:'icon-outside',
                animation: { to: 'bottom' }
            });
            dialogRef.afterClosed().subscribe(async result => {
                if(result == true)
                    await this.listarPedidos();

            })
        }

        /**
          * +Descripcion: Dialog para confirmar la eliminación del producto
          * @returns {row} obj objeto del pedido en listado de solcitudes
        */
        confirmarDesasignarProducto(row){
            const dialogRef = this.dialog.open(DialogConfirmarComponent, { data: {title: `Desea desasignar el producto?`, mensaje: `Esta seguro que desea desasignar el producto ${row.numero_pedido}`}, });
            dialogRef.afterClosed().subscribe(async result => {
                if(result === true)
                    this.desasignarProducto(row);
            })
        }

        /**
          * +Descripcion: Hace la petición para desasignar el pedido
          * @returns {row} obj objeto del pedido en listado de solcitudes
        */
        async desasignarProducto(row){
            let response = await this.service.post('eliminarResponsablesPedidoFarmacia', { numeroPedido: row.numero_pedido });
            console.log('response :::::::::::::::::::::::::::', response);
            if(this._snackBar.valError(response)) return false;
            this._snackBar.open('El pedido fue desasignado correctamente.')
            await this.listarPedidos();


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
