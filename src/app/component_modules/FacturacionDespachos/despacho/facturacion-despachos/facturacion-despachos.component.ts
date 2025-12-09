import { Component, OnInit } from '@angular/core';
import Tabla from '../../../../helpers_g/tabla';
import Form from '../../../../helpers_g/form';
import { Router } from "@angular/router";
import { global } from '../../../../helpers_g/global';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import { FacturacionDespachosService } from '../../../../services/FacturacionDespachos/facturacion-despachos/facturacion-despachos.service';


@Component({
  selector: 'app-facturacion-despachos',
  templateUrl: './facturacion-despachos.component.html',
  styleUrls: ['./facturacion-despachos.component.scss']
})
export class FacturacionDespachosComponent implements OnInit {

    columnas:any = {...this.tabla.columnas};
    clientes:Array<any> = [];
    filtroBusqueda:string = '';
    loading:boolean = false;
    tiposBusqueda:Array<any> = [
        { text: "Todos", tipo:'Todos'},
        { text: "Nombres", tipo:'Nombres', divide:true},
    ];
    tipoBusqueda:any = this.tiposBusqueda[0];
    page = {limit: this.tabla.limit, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1}

    constructor(
        private srvc: FacturacionDespachosService,
        public dialog: NgDialogAnimationService,
        public tabla: Tabla,
        public form: Form,
        private router: Router,
        private _snackBar: SnackBarService) { }

    ngOnInit(): void {
        this.getTiposIdTerceros();
        // let tiposTerceros = this.srvc.modulo.variables.find(el => el.nombre == 'Tipos Identificación')?.valor || [];
        // this.tiposBusqueda = [...this.tiposBusqueda, ...tiposTerceros]
    }

    async getTiposIdTerceros(){
        let tiposIdTerceros = await this.srvc.getTiposIdTerceros();
        this.tiposBusqueda = [...this.tiposBusqueda, ...tiposIdTerceros];
    }


   /**
      * Descripcion: funcion encargada de settear los campos de la tabla
      * @returns {void}
    */
    inicializarTabla() {
        // let width = 150;
        let columns:any = [
            {name: 'Identificacion', width: 50, val: (data) => data.tipo_id_tercero + '-' + data.tercero_id},
            {name: 'Cliente', prop: 'nombre_tercero', width: 380},
            {name: 'Ubicación', width: 100, val: (data) => data.pais + '-' + data.departamento + '-' + data.municipio},
            {name: 'Dirección', prop: 'direccion', width: 160},
            {name: 'Telefono', prop: 'telefono', width: 40},
            {name: 'Opc', width: 40}
        ];
        this.columnas.cols = columns;
        this.columnas.allColumns = columns;
    }


    /**
      * +Descripcion: funcion que es llamada al buscar pedidos ya sea mediante enter o click en el icono de buscar
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
    async buscadorClientes(event: any) {
        if (this.form.enterOrNoButton(event.which)) await this.listarClientes();
    }

    /**
      * +Descripcion: obtiene el listado de pedidos mediante el llamado al api
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
     async listarClientes() {
        if(this.filtroBusqueda.length > 2){
            this.loading = true;
            const listado = await this.srvc.get('listarClientes', { terminoBusqueda: this.filtroBusqueda, pagina: this.page.number, tipo: this.tipoBusqueda?.tipo || 'TipoTercero', tipoTercero: this.tipoBusqueda?.id});
            this.loading = false;
            if(this._snackBar.valError(listado)) return;
            this.clientes = listado.payload;
            await this.inicializarTabla();
        }
    }


    // async listarTiposTerceros() {
    //     const listado = await this.srvc.get('listarTiposTerceros', {});
    //     if(this._snackBar.valError(listado)) return;
    //     this.tiposBusqueda = [...this.tiposBusqueda, ...listado.payload];

    // }


    async cambiarPagina(event: any): Promise<void> {
        if (this.page.number > event.offset + 1) this.page.count -= this.page.limit
        else this.page.count += this.page.limit
        this.page.number = event.offset + 1;
        await this.listarClientes();
    }

    async facturar(cliente){
        let pedidos = await this.listarPedidosClientes(cliente);
        if(pedidos.length) this.router.navigateByUrl(`/FacturacionDespachos/Facturar`, { state: {cliente, pedidos} });
        else this._snackBar.open('El cliente no cuenta con pedidos pendientes por facturar', 'w')
    }


    async listarPedidosClientes(cliente) {
        const listado = await this.srvc.get('listarPedidosClientes', {pedidoClienteId: '', terceroId: cliente.tercero_id, tipoIdTercero: cliente.tipo_id_tercero, pedidoMultipleFarmacia: '0', estadoProcesoPedido: '0', pagina: 1});
        if(this._snackBar.valError(listado)) return;
        return listado.payload;

    }

}
