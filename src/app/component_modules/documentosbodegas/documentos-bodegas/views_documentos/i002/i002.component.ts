import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { I002Service } from '../../../../../services/bodegas/I002/i002.service'
import { Router } from "@angular/router";
import Texto from 'src/app/helpers_g/texto';
import Tabla from 'src/app/helpers_g/tabla';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';





@Component({
  selector: 'app-i002',
  templateUrl: './i002.component.html',
  styleUrls: ['./i002.component.scss']
})
export class I002Component implements OnInit {

    data = null;
    config  = {ctrl: this}
    
    listaProveedores = []
    valueListaProveedores: any
    tiposBusqueda = [{ viewValue: 'Normal', value: '1'},{ viewValue: 'Legalizacion Clientes', value: '2'},{ viewValue: 'Legalizacion Farmacia', value: '3'}]
    valueTipoIngreso: any
    tipoPedido: boolean = true;
    observacion: string
    listaClientes: any[] = [];
    valueCliente: any
    index: any = 0;
    tabs: any[] = [];
    listaOrdenCompraProveedor: any = []
    valueOrdenesCompra: any
    tablaProductos: any = {cols: [], allColumns: [] }

    constructor(
        private service: I002Service,
        private router: Router,
        public dialog: MatDialog,
        private texto: Texto,
        public tabla: Tabla,
        private _snackBar: SnackBarService,
    
    
    ) { this.data = this.router.getCurrentNavigation().extras.state; }

    async ngOnInit(): Promise<void>  {
        console.log(">>>>>>>>>>> --------------------------", this.data);

        this.valueTipoIngreso = '1'
        this.tabs.push({ index: 0, title: 'Productos Ingresados', tabKey: 'step1'});
        this.tabs.push({ index: 1, title: 'Pendientes X Autorizar', tabKey: 'step2' });

        this.inicializarTabla()
        this.tabla.resizeTable(200);
        
    }

    async listarProveedores(terminoBusqueda){
        const response = await this.service.get('listarProveedores', {terminoBusqueda});
        if(this._snackBar.valError(response)) return;
        return this.listaProveedores = response.payload;
    }

    async asignar(campo:string, $event){
        this[campo] = $event;
        if (campo == 'valueListaProveedores') {
            await this.listarOrdenCompraProveedor()
        }
    }

    async obtenerClientes(terminoBusqueda){
        let data = [];
        let response = await this.service.obtenerClientes({terminoBusqueda});
        if(this._snackBar.valError(response)) return [];
        response.payload.forEach((item) => {
            if ((item.tipo_id_tercero != 'AS' && item.tipo_id_tercero != 'CE' && item.tercero_id.length > 6) ||
            (item.tipo_id_tercero === 'AS' && item.tercero_id === '505') ||
            (item.tipo_id_tercero === 'CC' && item.tercero_id === '84') ||
            (item.tipo_id_tercero === 'AS' && item.tercero_id === '258') ||
            (item.tipo_id_tercero === 'NIT' && item.tercero_id === '17') ||
            (item.tipo_id_tercero === 'CC' && item.tercero_id === '1083') ||
            (item.tipo_id_tercero === 'CE' && item.tercero_id === '10365'))
                data.push(item);

        });
        this.listaClientes = data
        return data;
    }

    deshabilitar(item){
        return item.tipo_bloqueo_id != '1' || item.estado_contrato != '1';
    }

    tabChange(event) {
        const tab = this.tabs[event.index];
        this.index = event.index
    }

    async listarOrdenCompraProveedor(){
        let obj = {
            prefijo: this.data.prefijo,
            codigo_proveedor_id: this.valueListaProveedores.id,
            bloquearEstados: true
        }
        
        let response = await this.service.listarOrdenCompraProveedor(obj);
        if(this._snackBar.valError(response)) return [];
        this.listaOrdenCompraProveedor = response.payload
    }

    inicializarTabla() {
        let columns:any = [
            {name: 'Codigo Producto', prop: 'codigo_producto', width: 60},
            {name: 'Descripcion', prop: 'lote', width: 200},
            {name: 'Lote', prop: 'nombre', width: 80},
            {name: 'Fecha Vencimiento', prop: 'fecha_registro', width: 100},
            {name: 'Cantidad', prop: 'accion_id', width: 80},
            {name: 'Valor IVA', prop: 'cantidad_antes', width: 80},
            {name: '% Gravament', prop: 'actual', width: 80},
            {name: 'Valor Total', prop: 'fecha_vencimiento', width: 80},
            {name: 'Opcion', prop: 'fecha_vencimiento', width: 80}
        ];
        this.tablaProductos.cols = columns;
        this.tablaProductos.allColumns = columns;
    }
}