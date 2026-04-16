import { Component, OnInit } from '@angular/core';
import { ListarPedidosFarmaciasService } from '../../../services/pedidos/listar-pedidos-farmacias/listar-pedidos-farmacias.service';
import Fecha from '../../../helpers_g/fecha';
import { global } from '../../../helpers_g/global';
import Texto from '../../../helpers_g/texto';
import Tabla from '../../../helpers_g/tabla';
import Form from '../../../helpers_g/form';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import { Router } from "@angular/router";
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { DialogConfirmarComponent } from '../../../component_utilities/dialog-confirmar/dialog-confirmar.component';

@Component({
  selector: 'app-listar-pedidos-temporales-farmacias',
  templateUrl: './listar-pedidos-temporales-farmacias.component.html',
  styleUrls: ['./listar-pedidos-temporales-farmacias.component.scss']
})
export class ListarPedidosTemporalesFarmaciasComponent implements OnInit {

    pedidos:Array<any> = [];
    tiposUrgencia:Array<any> = [];
    todasPrioridades: any = {urgencia_id: -1,descripcion: 'Todas las prioridades'};
    empresas:Array<any> = JSON.parse(localStorage.getItem("farmacias"));
    farmacia:any;
    empresa:any = JSON.parse(localStorage.getItem("data") || '{}');
    empresaPpal:any;
    tipoUrgencia:any = this.todasPrioridades;
    filtroBusqueda:string = '';
    loading:boolean = false;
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
        public dialog: MatDialog,
    ) { }

    ngOnInit(): void {

        let bodegasPedido = JSON.parse(localStorage.getItem("bodegasPedidos"));
        this.empresaPpal = bodegasPedido?.length ? bodegasPedido[0] : null;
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

        let width = 150;
        let columns:any = [
            {name: 'Estado Actual', width: 45},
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
            await this.listarPedidosTemporales();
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


    /**
        * +Descripcion: Funcion encargada de consultar la lista de cotizaciones
        * @param {type} estado
        * @returns {void}
    */
     async listarPedidosTemporales() {
        console.log('localStorage.getItem("data")', localStorage.getItem("data"));
        this.loading = true;
        const listado = await this.service.get('listarPedidosTemporales', {
            terminoBusqueda: this.filtroBusqueda,
            empresaIdSeleccionada: this.farmacia.empresa_id,
            urgenciaId: this.tipoUrgencia.urgencia_id,
            paginaActual: 1,
        });
        this.loading = false;
        if(this._snackBar.valError(listado)) return;
        this.pedidos = listado.payload;
        console.log('listarPedidosTemporales ', this.pedidos);
    }


    asignar(model: string, event: any) {
        this[model] = event;
    }

    modificarPedido(row){
        this.router.navigateByUrl(`/pedidos/${row.multiple == '1' ? 'crearPedidos': 'crearPedido'}`, { state: {
                temporal: true,
                farmaciaDestino: row.empresa_id,
                centroUtilidadDestino: row.centro_utilidad,
                bodegaDestino: row.bodega_id,
                nombreFarmacia: row.nombre_farmacia,
                nombreCentroUtilidad: row.nombre_centro_utilidad,
                nombreBodega: row.nombre_bodega
            }
        });
    }


    async onEliminarPedidoTemporal(row){
        const dialogRef = this.dialog.open(DialogConfirmarComponent, {
            data: {title: 'Desea eliminar el temporal?', mensaje: 'Esta seguro que desea eliminar el temporal?'},
        });

        dialogRef.afterClosed().subscribe(async result => {
            if(result === true){
                if(await this.eliminarTemporal(row)){
                    this._snackBar.open('Se elimino correctamente el temporal.');
                    await this.listarPedidosTemporales();
                }
            }
        })
    }

    async eliminarTemporal(row){
        let response = await this.service.post('eliminarPedidoTemporal', {
            farmaciaDestino: row.empresa_id,
            centroUtilidadDestino: row.centro_utilidad,
            bodegaDestino: row.bodega_id,
        });
        if(this._snackBar.valError(response)) return false;
        return true;
    }

}
