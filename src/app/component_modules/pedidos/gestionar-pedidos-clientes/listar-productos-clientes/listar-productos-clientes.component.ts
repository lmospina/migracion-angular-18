import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import Form from '../../../../helpers_g/form';
import { ListarProductosClientesService } from '../../../../services/pedidos/gestionar-pedidos-clientes/listar-productos-clientes/listar-productos-clientes.service';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import Tabla from '../../../../helpers_g/tabla';
import Texto from '../../../../helpers_g/texto';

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
    terminoBusqueda: string = 'EFAVIRENZ';
    convencion: boolean = false;
    busqAvanzada:any = {
        codigo: '',
        descripcion: '',
        molecula: 'COMPLEJO B',
        concentracion: '',
    }
    listaProductos:any[]  = [];
    columnas:any = this.tabla.columnas;

    tiposBusqueda:Array<any> = [
        { text: "Descripcion", value: 0, placeholder: "Descripcion" },
        { text: "Codigo", value: 2, placeholder: "Codigo Producto" },
        { text: "Molecula", value: 1, placeholder: "Molecula", divide: true },
        // { text: "Busqueda Avanzada", value: null, placeholder: "" }
    ];

    avanzada =  { text: "Busqueda Avanzada", value: null, placeholder: "" };

    bods:any = {DUA: '_bg_primary',COS: '_bg_success',BAR: '_bg_warning'}

    tipoBusqueda:any = this.tiposBusqueda[0];




    constructor(
        public dialogRef: MatDialogRef<ListarProductosClientesComponent>,
        @Inject(MAT_DIALOG_DATA) public data: DialogData,
        public service: ListarProductosClientesService,
        private _snackBar: SnackBarService,
        public form: Form,
        public tabla: Tabla,
        public texto: Texto,
        public dialog: MatDialog,
    ) {
        console.log('data ****************************************', data);
        this.laboratorio = this.data.laboratorios[0];
    }

    ngOnInit(): void {
        this.inicializarTabla();
        this.tabla.resizeTable(600);
    }

    asignar(campo:string, $event){
        this[campo] = $event;
    }


    async buscarProductos(event: any) {
        console.log('buscarProductos *************************', this.data.clienteSeleccionado);
        if (this.form.enterOrNoButton(event.which)) {
            await this.busquedaProductos();
        }
    }

    async busquedaProductos(tipoBusqueda = 0) {
        this.service.cService.showLoader();
        this.listaProductos = [];
        let obj = this.obtenerObjeto(tipoBusqueda);
        let productosCLientes = await this.service.listarProductosClientes(obj);
        this.service.cService.hideLoader();
        if(this._snackBar.valError(productosCLientes)) {return;}
        this.listaProductos = productosCLientes.payload;
        if(this.listaProductos.length == 0)
            this._snackBar.open('No se encontraron productos', 'w');

    }



    obtenerObjeto(tipoBusqueda){
        let tipoProducto = this.tipoProducto.id;
        console.log('this.busqAvanzada.laboratorio', this.busqAvanzada.laboratorio);
        console.log('this.laboratorio.laboratorio', this.laboratorio);
        console.log('this.data.clienteSeleccionado', this.data.clienteSeleccionado);
        return {
            pagina: 1,
            tipoProducto,
            tipoBusqueda,
            tipoPedido: this.data.tipo,
            contratoClienteId: this.data.clienteSeleccionado.contrato_cliente_id,
            terminoBusqueda: this.terminoBusqueda,
            tipoFiltro: this.tipoBusqueda.value,
            laboratorioId: tipoBusqueda == 1 ? (this.busqAvanzada.laboratorio?.laboratorio_id || '')  : this.laboratorio.laboratorio_id,
            codigo: tipoBusqueda == 1 ? this.busqAvanzada.codigo : '',
            descripcion: tipoBusqueda == 1 ? this.busqAvanzada.descripcion : '',
            molecula: tipoBusqueda == 1 ? this.busqAvanzada.molecula : '',
            concentracion: tipoBusqueda == 1 ? this.busqAvanzada.concentracion : '',
            convencion: Number(this.convencion),
        };
    }

    busquedaAvanzada(): void {
        this.tipoBusqueda = this.avanzada;
        let obj:any = {laboratorios: this.data.laboratorios, busqueda: this.busqAvanzada};
        const dialogRef = this.dialog.open(BusquedaAvanzadaClientes, {
            data: obj, width: '100%', maxWidth: '35vw', maxHeight: '35vh', height: '100%',
        });

        dialogRef.afterClosed().subscribe(result => {
            this.tipoBusqueda = this.tiposBusqueda[0];
            console.log('estoy pasando', result);
            if(result && typeof result == 'object'){
                console.log('vamos bien omeeeeeeeeeeeeeeeeeeeeee', result);
                this.busqAvanzada = result;
                this.busquedaProductos(1);
            }
        });
    }

    obtenerTipoProdcucto(id){
        return this.tiposProducto.find((item) => item.id == id);
    }


    onNoClick(): void {
        console.log('Epaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa');
        this.dialogRef.close();
    }




    validarNumeroProductos () {

        //if (get_productos().length >= 60)
        //    return true;
        return false;

    };

    validaExistenciaCodigo(data) {
        let emp: any = JSON.parse(localStorage.getItem('data') || '{}');
        if (data.bodega !== emp.bodega_id && data.existe_producto_bodega_actual === 0) {
            data.cantidad_solicitada = "NE";//no existe en bodega
            return false;
        } else
            return true;
    };

    inicializarTabla() {
        let width = 90;
        this.columnas.cols = [
            {name: 'Código', width: 150},
            {name: 'Nombre', prop: 'descripcion_producto', width: 500},
            {name: 'Bods', width: 20},
            {name: 'Cum', prop: 'codigo_cum', width: 50},
            {name: '#Cod.invima/F.Ven', width: 150, val: (row) => `${row.codigo_invima} / ${row.vencimiento_codigo_invima}` },
            {name: '$ Regulado', width: 89},
            {name: '$ Venta', width: 50},
            {name: 'Iva', width: 50, prop: 'iva', type: 'currency'},
            {name: 'Stock', prop: 'existencia', width: 30, type: 'number'},
            {name: 'Dispo.', prop: 'cantidad_disponible', width: 30,  type: 'number'},
            {name: 'Cantidad', width: 50},
            {name: 'Opcion', width: 50},

        ];
    //}
    }

}





@Component({
    selector: 'busqueda-avanzada-clientes',
    templateUrl: './busqueda-avanzada-clientes.html',
})
export class BusquedaAvanzadaClientes {

    info:any = {};

    constructor(
    public dialogRef: MatDialogRef<BusquedaAvanzadaClientes>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    ) {
        this.info = data.busqueda;
        console.log('this.info.laboratorio', this.info.laboratorio);
    }



    onNoClick(): void {
        this.dialogRef.close();
    }

    selLaboratorio($event){
        console.log('selLaboratorio ***************************************************', $event);
        this.info.laboratorio = $event;
    }
}
