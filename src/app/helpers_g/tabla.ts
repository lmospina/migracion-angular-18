// import { ColumnMode } from '@swimlane/ngx-datatable';


// let estados_cotizaciones: string[] =  [
//     "buttonEstdos button_danger",
//     "buttonEstdos button_success",
//     "tibuttonEstdos button_danger",
//     "buttonEstdos button_info",
//     "buttonEstdos button_warning",
//     "btn btn-success btn-xs",
//     "buttonEstdos button_warning"
// ];

// let estados_pedidos: string[] =  [
//     "tibuttonEstdos button_danger",
//     "buttonEstdos button_warning",
//     "buttonEstdos button_success",
//     "buttonEstdos button_info",
//     "btn btn-success btn-xs",
//     "tibuttonEstdos button_danger",
//     "buttonEstdos button_warning",
//     "buttonEstdos button_success",
//     "buttonEstdos button_success",
//     "buttonEstdos button_info",
//     "buttonEstdos button_warning",
//     "buttonEstdos button_warning"
// ];


// export const Tabla = {
//     //Objeto predeterminado
//     ColumnMode: ColumnMode,
//     //Valor predetermibado
//     scrollH: false,
//     //Limite de la tabla
//     limit: 25,
//     //Valores por defecto de la tabla
//     administrarColumnas: { width_tabla : "100%", display_menu : "none" },
//     //Objeto incial para tabla
//     columnas: { cols: [], allColumns: [] },
//     //contiene  la lista de las clases de los estados de los cotizaciones, cada clase esta en la posición segun el "id" estado
//     estados_cotizaciones: estados_cotizaciones,
//     //contiene  la lista de las clases de los estados de los pedidos, cada clase esta en la posición segun el "id" estado
//     estados_pedidos: estados_pedidos,
//     // Por documentar
//     resizeTable(time: number) {
//         setTimeout(() => window.dispatchEvent(new Event('resize')), time);
//     },
//     /**
//         * +Descripcion: Devuelve la clase segun en indice que recibe
//         * @param {number} idx : indice del array
//         * @returns {string} la clase segun el indive
//     */
//     getDescripcionEstadoCotizacion(idx: number) {
//         return estados_cotizaciones[0];
//     },
// } as const;




import { ColumnMode, SortType  } from '@swimlane/ngx-datatable';
import { Injectable, NgZone } from '@angular/core';
import Texto from './texto';
import Fecha from './fecha';

@Injectable({
    providedIn: 'root'
})
export default class AppHelper {
    //contiene  la lista de las clases de los estados de los cotizaciones, cada clase esta en la posición segun el "id" estado
    public limit = 25;
    public estilosBoton = 'buttonEstdos _color_white ';

    public estadosCotizaciones: string[] =  [
        "buttonEstdos _color_white _bg_danger",
        "buttonEstdos _color_white _bg_primary",
        "buttonEstdos _color_white _bg_danger",
        "buttonEstdos _color_white _bg_info",
        "buttonEstdos _color_white _bg_warning",
        "buttonEstdos _color_white _bg_success btn-xs",
        "buttonEstdos _color_white _bg_warning"
    ];
    //contiene  la lista de las clases de los estados de los pedidos, cada clase esta en la posición segun el "id" estado
    public estadosPedidos: string[] =  this.obtenerClaesesEstadoPedido();
     //contiene  la lista de las clases de los estados de los pedidos farmacoa, cada clase esta en la posición segun el "id" estado
     public estadosPedidosFarmacia: string[] =  this.obtenerClaesesEstadoPedido();


    public estadosFormulas: string[] =  [
        "buttonEstdos _color_white _bg_danger",
        "buttonEstdos _color_white _bg_primary",
        "buttonEstdos _color_white _bg_danger",
        "buttonEstdos _color_white _bg_info",
        "buttonEstdos _color_white _bg_warning",
        "buttonEstdos _color_white _bg_success btn-xs",
        "buttonEstdos _color_white _bg_warning"
    ];

    public estadoDomicilios: string[]  = [
        "buttonEstdos _color_white _bg_success btn-xs",
        "buttonEstdos _color_white _bg_danger",
        "buttonEstdos _color_white _bg_info",
        "buttonEstdos _color_white _bg_warning",
        "buttonEstdos _color_white _bg_primary"
    ]

    public estadosLotesProxVencer: string[]  = [
        "buttonEstdos _color_white _bg_warning",
        "buttonEstdos _color_white _bg_danger",
        "buttonEstdos _color_white _bg_success btn-xs",
        "buttonEstdos _color_white _bg_info",
        "buttonEstdos _color_white _bg_primary",
    ]

    /**
    * Lista de tipos de productos disponibles en el sistema
    * Cada tipo incluye nombre para mostrar, clase CSS y código identificador
    */
    tiposProducto: Array<any> = [
        {name: 'Todos',class: '_bg_primary', id: '0'},
        {name: 'Normales',class: '_bg_success', id: '1', cod: 'N'},
        {name: 'Alto Costo',class: '_bg_danger', id: '2', cod: 'A'},
        {name: 'Controlados',class: '_bg_info', id: '3', cod: 'C'},
        {name: 'Insumos',class: '_bg_warning', id: '4', cod: 'I'},
        {name: 'Neveras',class: '_bg_secondary', id: '5', cod: 'Ne'},
        {name: 'Nutricional',class: '_bg_info', id: '8', cod: 'Nu'},
        {name: 'Gerencia',class: '_bg_info', id: '9', cod: 'Ge'},
    ];

    estadoPedido: Array<any> = this.texto.estadosPedido;

    estadoOrdenCompra: Array<any> = [
        {class: '_bg_warning', id: '0', cod: 'Recibida'},
        {class: '_bg_success', id: '1', cod: 'Activa'},
        {class: '_bg_danger', id: '2', cod: 'Anulada'},
        {class: '_bg_warning', id: '3', cod: 'Recibida Bod.'},
        {class: '_bg_warning', id: '4', cod: 'Verificada Bod.'},
        {class: '_bg_danger', id: '5', cod: 'Bloqueada'},
        {class: '_bg_warning', id: '6', cod: 'Verificada con Pdte'},
    ];

    public pagination: any = {limit: this.limit, count: this.limit*2, offset: 0, pageSize: this.limit, number: 1}

    public bods: any =  {DUA: '_bg_primary',COS: '_bg_success',BAR: '_bg_warning'};

     //Objeto predeterminado
     public ColumnMode =  ColumnMode;
     public SortType = SortType
     //Valor predetermibado
     public scrollH = false;
     //Limite de la tabla
    //  public limit = 25;
     //Valores por defecto de la tabla
     public administrarColumnas = { width_tabla : "100%", display_menu : "none" };
     //Objeto incial para tabla
     public columnas:any = { cols: [], allColumns: [] };

     constructor(public texto: Texto, public fecha: Fecha, private zone: NgZone){}

     // Por documentar
     public resizeTable(time: number) {
         setTimeout(() => window.dispatchEvent(new Event('resize')), time);
     }
     /**
         * +Descripcion: Devuelve la clase segun en indice que recibe
         * @param {number} idx : indice del array
         * @returns {string} la clase segun el indive
     */
    public getDescripcionEstadoCotizacion(idx: number) {
         return this.estadosCotizaciones[idx];
    }

    /**
         * +Descripcion: Devuelve la clase segun en indice que recibe
         * @param {number} idx : indice del array
         * @returns {string} la clase segun el indive
     */
     public getDescripcionEstadoPedidoFarmacia(idx: number) {
        return this.estadosPedidosFarmacia[idx];
   }

    /**
         * +Descripcion: Devuelve la clase segun en indice que recibe
         * @param {number} idx : indice del array
         * @returns {string} la clase segun el indive
     */
    public getDescripcionEstadoPedido(idx: number) {
        return this.estadosPedidos[idx];
    }


    /**
        * +Descripcion: Funcion que veridica si el event.wich es 1=nobutton o 13 enter
        * @param {number} which : recibe en event.which
        * @returns {boolean} en caso de ser los wich validados true de resto false
    */
    //IMPORTANTE::::::
    //IMPORTANTE::::::
    // En caso de cambio esta funcion tambien esta declarada en Texto y Form
    //IMPORTANTE::::::
    //IMPORTANTE::::::
    public enterOrNoButton(which: number) {
        return which === 13 || which === 1;
    };


    public obtenerClaesesEstadoPedido() {
        return this.texto.estadosPedidoGeneral.map((item) => `${this.estilosBoton} ${item.class}`);
    }

    /**
         * +Descripcion: Devuelve la clase segun en indice que recibe
         * @param {number} idx : indice del array
         * @returns {string} la clase segun el indice
     */
     public getDescripcionEstadoFormulas(idx: number) {
        return this.estadosFormulas[idx];
   }

   public getEstadosLotesProxVencer(idx: number) {
        return this.estadosLotesProxVencer[idx];
   }

   public getEstadoDomicilios(idx: number) {
        return this.estadoDomicilios[idx];
   }



    public obtenerValor(value: any, type?: string) {
        let response = value;
        if(type == 'currency')
            response = this.texto.price(value);
        else if(type == 'date')
            response = this.fecha.frmt1(value);
        else if(type == 'date2')
            response = this.fecha.frmt2(value);
        else if(type == 'number')
            response = parseFloat(value);
        return response;
    }

    public obtenerClase(type?: string) {
        let clase = '';
        if(type == 'currency' || type == 'number' || type == 'numbers')
            clase = 'div_right';
        if(type == 'center')
            clase = 'div_center';
        return clase;
    }

    /**
     * metodo que indica que tipo de producto es el medicamento o insumo (normales, Normales, Alto Costo, Controlados, Insumos, Neveras, etc)
     * @param id tipo_producto_id del producto
     * @returns
     */
    public obtenerTipoProdcucto(id) {
        return this.tiposProducto.find((item) => item.id == id);
    }

    /**
     * metodo que indica el estado del pedido en Duana
     * Estado del Pedido (1) activo (0) Inactivo (2) Anulado (3) Entregado (5)Denegado por Cartera
     * @param id estado_pedido_duana
     * @returns
     */
    public obtenerEstadoPedido(id) {
        return this.estadoPedido.find((item) => `${item.value}` == id);
    }

    /**
     * metodo que indica el estado del pedido en farmacia
     * @param id estado_pedido_duana
     * @returns
     */
    public obtenerEstadoCompra(id) {
        return this.estadoOrdenCompra.find((item) => item.id == id);
    }


    public responseTabla(columnas, entries )
    {
        var table_with = 0;
          this.zone.run(() => {
            for (let entry of entries) {
            //   console.log('Elemento redimensionado:', entry.target);
            table_with= entry.contentRect.width;
            }
            columnas.forEach(col => {
                col['width']=col['porcent']*table_with/100
            });
          });
        return columnas;
    }



}
