import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import Form from '../../../../helpers_g/form';

export interface DialogData {
    clienteSeleccionado: any;
    vendedorSelecionado: any;
    laboratorios: any;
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
        {name: 'Todos',class: '_bg_primary', id: null},
        {name: 'Normales',class: '_bg_success', id: '1'},
        {name: 'Alto Costo',class: '_bg_danger', id: '2'},
        {name: 'Controlados',class: '_bg_info', id: '3'},
        {name: 'Insumos',class: '_bg_warning', id: '4'},
        {name: 'Neveras',class: '_bg_secondary', id: '5'},
        {name: 'Nutricional',class: '_bg_info', id: '8'},
        {name: 'Gerencia',class: '_bg_info', id: '9'},
    ];
    laboratorio: any = {};
    tipoProducto: any = this.tiposProducto[0];
    convencion: boolean = false;
    terminoBusqueda:string = '';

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
        public form: Form,
    ) {
        console.log('data ****************************************', data);
    }

    ngOnInit(): void {

    }

    asignar(campo:string, $event){
        this[campo] = $event;
    }


    async buscarProductos(event: any) {
        console.log('event ============================================', event );

        if (this.form.enterOrNoButton(event.which)) {
            //await this.listarCotizaciones();
            //this.inicializarTabla();
            //this.tabla.resizeTable(600);
        }
    }

    obtenerTipoBusqueda($event): void {
        if($event.value != null)
            this.tipoBusqueda = $event;
        else{
            console.log('Nos juimoes');
        }

    }


    onNoClick(): void {
        console.log('Epaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa');
        this.dialogRef.close();
    }

}
