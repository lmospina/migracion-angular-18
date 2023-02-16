


import { Component, OnInit } from '@angular/core';
import { ListarCotizacionesClientesService } from '../../../services/pedidos/listar-cotizaciones-clientes/listar-cotizaciones-clientes.service';

import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import Fecha from '../../../helpers_g/fecha';
import Texto from '../../../helpers_g/texto';
import Tabla from '../../../helpers_g/tabla';
import Form from '../../../helpers_g/form';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';

import { Router } from "@angular/router";



@Component({
    selector: 'app-listar-cotizaciones-clientes',
    templateUrl: './listar-cotizaciones-clientes.component.html',
    styleUrls: ['./listar-cotizaciones-clientes.component.scss']
  })
export class ListarCotizacionesClientesComponent implements OnInit {


    //------------------------ Filtro ------------------------
    fechaInicial:string = "";
    fechaFinal:string = "";
    tiposBusqueda:Array<any> = [
        { text: "Numero", value: 0, placeholder: "No. Cotizacion" },
        { text: "Cliente", value: 1, placeholder: "Cliente" },
        { text: "Vendedor", value: 2, placeholder: "Vendedor" }
    ];

    //------------------------ General ------------------------

    opcionesPedido:any[] = [
        { text: "Crear Individual", value: 0 },
        { text: "Crear Multiple", value: 1 }
    ];
    //model del input del flttro
    filtroBusqueda:string = '';
    tipoOpcion = null;
    tipoBusqueda:any = this.tiposBusqueda[0];
    listadoCotizaciones: any[] = [];


    columnas:any = this.tabla.columnas;


    constructor(private listarCotizacionesClientesService: ListarCotizacionesClientesService,
    // @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    private router: Router,
    private _snackBar: SnackBarService,
    public form: Form,
    public fecha: Fecha,
    public tabla: Tabla) { }


    ngOnInit(): void {
        console.log('Tabla.administrarColumnas.width_tabla ---------------------------------->', this.tabla.administrarColumnas.width_tabla);
        this.inicializarTabla();
        this.tabla.resizeTable(600);
        this.buscadorCotizaciones({which : 13});
    }

    obtenerOpcionSelect(event) {
        console.log('ENTRO', new Date() , this.tipoOpcion);
        console.log('private route:ActivatedRoute');
        if (event.value === 0) {
            this.router.navigate(['/pedidos/#/CrearCotizacion']);
        } if (event.value === 1) {
            this.router.navigate(['/pedidos/#/CrearCotizaciones']);
        }
    }

    asignar(model: string, event: any) {
        this[model] = event;
    }

    /**
        * +Descripcion: funcion que es llamada al buscar cotizaciones ya sea mediante enter o click en el icono de buscar
        * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
        * @returns {void}
    */
    async buscadorCotizaciones(event: any) {
        console.log('event ============================================', event );

        if (this.form.enterOrNoButton(event.which)) {
            await this.listarCotizaciones();
            this.inicializarTabla();
            this.tabla.resizeTable(600);
        }
    }


    /**
        * +Descripcion: Funcion encargada de consultar la lista de cotizaciones
        * @param {type} estado
        * @returns {void}
    */
    async listarCotizaciones() {
        console.log('localStorage.getItem("data")', localStorage.getItem("data"));
        let obj = {
            emp: '',
            fechaInicial: '2022-9-1',
            //fechaInicial: this.fechaInicial,
            //fechaFinal: this.fechaFinal,
            fechaFinal: '2023-12-29',
            tipoBusqueda: this.tipoBusqueda.value,
            terminoBusqueda: this.filtroBusqueda,
            empresaId: JSON.parse(localStorage.getItem("data") || '{}').empresa_id,
            bodegaId: JSON.parse(localStorage.getItem("data") || '{}').bodega_id
        };
        const listado = await this.listarCotizacionesClientesService.obtenerCotizaciones(obj);

        if(this._snackBar.valError(listado)) return;
        this.listadoCotizaciones = listado.payload;
        console.log('listadoCotizaciones ', this.listadoCotizaciones);


    }



    administrarVisibilidad(administrarColumnas) {
        administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%") ? "calc(100% - 200px)" : "100%";
        administrarColumnas.display_menu = (administrarColumnas.display_menu == "none") ? "block" : "none";
        this.tabla.resizeTable(100);
    }




    async obtenerOpciones($event, obj, rowIndex) {

    }

  inicializarTabla() {
        let width = 150;
        let columns:any = [
            {name: 'Estado Actual', width: 90},
            {name: 'No. Cotización', prop: 'numero_cotizacion', width: 100},
            {name: 'Multiple', width: 450 , val: (row)=> (row.es_pedido_destino) ? row.es_pedido_destino : (row.es_pedido_final) ? row.es_pedido_final : (row.es_pedido_origen) ? row.es_pedido_origen : 'No Multiple'},
            {name: 'No. Pedido', prop: 'numero_pedido', width: 100},
            {name: 'Cliente', prop: 'nombre_tercero', width: 380},
            {name: 'Vendedor', prop: 'nombre_vendendor', width: 250},
            {name: 'Fecha', width: 200, val: (row) => this.fecha.frmt2(row.fecha_registro) },
            {name: 'Opciones', width: 100},
        ];
        this.columnas.cols = columns;
    //}
  }

}

