import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import Form from '../../../../helpers_g/form';
import { ListarProductosClientesService } from '../../../../services/pedidos/gestionar-pedidos-clientes/listar-productos-clientes/listar-productos-clientes.service';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import Tabla from '../../../../helpers_g/tabla';

export interface DialogData {
    clienteSeleccionado: any;
    vendedorSelecionado: any;
    laboratorios: any;
    tipo: number;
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
    terminoBusqueda: string = 'Levotiroxina';
    convencion: boolean = false;
    codigo: string = '';
    descripcion: string = '';
    molecula: string = '';
    concentracion: string = '';
    listaProductos:any[]  = [];
    columnas:any = this.tabla.columnas;

    tiposBusqueda:Array<any> = [
        { text: "Descripcion", value: 0, placeholder: "Descripcion" },
        { text: "Codigo", value: 2, placeholder: "Codigo Producto" },
        { text: "Molecula", value: 1, placeholder: "Molecula", divide: true },
        { text: "Busqueda Avanzada", value: null, placeholder: "" }
    ];
    tipoBusqueda:any = this.tiposBusqueda[0];




    constructor(
        public dialogRef: MatDialogRef<ListarProductosClientesComponent>,
        @Inject(MAT_DIALOG_DATA) public data: DialogData,
        public service: ListarProductosClientesService,
        private _snackBar: SnackBarService,
        public form: Form,
        public tabla: Tabla,
    ) {
        console.log('data ****************************************', data);
        this.laboratorio = this.data.laboratorios[0];
    }

    ngOnInit(): void {
        this.inicializarTabla();
    }

    asignar(campo:string, $event){
        this[campo] = $event;
    }


    async buscarProductos(event: any, tipoBusqueda = 0) {
        console.log('buscarProductos *************************', this.data.clienteSeleccionado);
        let tipoProducto = this.tipoProducto.id;
        let obj = {
            pagina: 1,
            tipoProducto,
            tipoBusqueda,
            tipoPedido: this.data.tipo,
            contratoClienteId: this.data.clienteSeleccionado.contrato_cliente_id,
            terminoBusqueda: this.terminoBusqueda,
            tipoFiltro: this.tipoBusqueda.value,
            codigo: this.codigo,
            laboratorioId: this.laboratorio.laboratorio_id,
            descripcion: this.descripcion,
            molecula: this.molecula,
            concentracion: this.concentracion,
        };
        if (this.form.enterOrNoButton(event.which)) {
            let productosCLientes = await this.service.listarProductosClientes(obj);
            if(this._snackBar.valError(productosCLientes)) return;
            this.listaProductos = productosCLientes.payload;
        }
    }

    obtenerTipoBusqueda($event): void {
        if($event.value != null)
            this.tipoBusqueda = $event;
        else{
            console.log('Nos juimoes');
        }

    }

    obtenerTipoProdcucto(id){
        return this.tiposProducto.find((item) => item.id == id);
    }


    onNoClick(): void {
        console.log('Epaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa');
        this.dialogRef.close();
    }

    inicializarTabla() {
        let width = 90;
        this.columnas.cols = [
            {name: 'Código', width: 200},
            {name: 'No. Cotización', prop: 'numero_cotizacion', width: 100},
            {name: 'Multiple', width: 450 , val: (row)=> (row.es_pedido_destino) ? row.es_pedido_destino : (row.es_pedido_final) ? row.es_pedido_final : (row.es_pedido_origen) ? row.es_pedido_origen : 'No Multiple'},
            {name: 'No. Pedido', prop: 'numero_pedido', width: 100},
            {name: 'Cliente', prop: 'nombre_tercero', width: 380},
            {name: 'Vendedor', prop: 'nombre_vendendor', width: 250},
            {name: 'Opciones', width: 100},
        ];
    //}
    }

}
