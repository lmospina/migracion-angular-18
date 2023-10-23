import { Component, OnInit } from '@angular/core';
import { ListarPedidosFarmaciasService } from '../../../services/pedidos/listar-pedidos-farmacias/listar-pedidos-farmacias.service';
import Fecha from '../../../helpers_g/fecha';
import { global } from '../../../helpers_g/global';
import Texto from '../../../helpers_g/texto';
import Tabla from '../../../helpers_g/tabla';
import Form from '../../../helpers_g/form';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import { Router } from "@angular/router";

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
            this.router.navigate(['/pedidos/#/crearPedido']);
        else if(tipo == 1)
            this.router.navigate(['/pedidos/#/crearPedidos']);
    }


    /**
        * +Descripcion: Funcion encargada de consultar la lista de cotizaciones
        * @param {type} estado
        * @returns {void}
    */
     async listarPedidos() {
        console.log('localStorage.getItem("data")', localStorage.getItem("data"));
        let filtro = {...this.filtro};
        delete filtro.text;
        delete filtro.placeholder;
        delete filtro.value;
        const listado = await this.service.get('listarPedidos', {
            terminoBusqueda: this.filtroBusqueda,
            filtro: this.filtro.text,
            empresaIdSeleccionada: this.farmacia.empresa_id,
            urgenciaId: this.tipoUrgencia.urgencia_id,
            paginaActual: 1,
            ...filtro
        });
        if(this._snackBar.valError(listado)) return;
        this.pedidos = listado.payload;
        console.log('listarPedidos ', this.pedidos);


    }


    asignar(model: string, event: any) {
        this[model] = event;
    }

    verPedido(pedido){
        this.router.navigateByUrl(`/pedidos/%23/${pedido.pedido_cliente ? 'crearPedidos': 'crearPedido'}`, { state: {numeroPedido: pedido.numero_pedido} });
    }

    modificarPedido(pedido){
        console.log('modificarPedido', pedido);
        this.router.navigateByUrl(`/pedidos/%23/${pedido.pedido_cliente ? 'crearPedidos': 'crearPedido'}`, { state: {numeroPedido: pedido.numero_pedido, modificacion: true} });
    }


    // $scope.mostrarAlertaProducto = function(data) {
    //     var mensaje="";
    //      if(data.enFarmaciaSeleccionada===false)
    //          mensaje=" - El producto no esta insertado en la bodega Actual<br>";
    //      if(parseFloat(data.getCosto()) <= 0)
    //          mensaje+=" - El producto tiene costo en cero";


    //  };


}
