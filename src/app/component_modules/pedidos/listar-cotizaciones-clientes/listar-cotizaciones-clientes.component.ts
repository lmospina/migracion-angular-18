


import { Component, OnInit } from '@angular/core';
import { ListarCotizacionesClientesService } from '../../../services/pedidos/listar-cotizaciones-clientes/listar-cotizaciones-clientes.service';
import { ColumnMode } from '../../../../../node_modules/@swimlane/ngx-datatable/bundles/swimlane-ngx-datatable.umd';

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
        { text: "Numero", value: 0, placeholder: "No. Pedido" },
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



    ColumnName = {};


    tipoOpcionSeleccionada = "";
    placeholderBuscadores = "Buscar";
    columnas:any = this.tabla.columnas;


    filtros: [
        {nombre: "Numero", tipo_busqueda: 0},
        {nombre: "Cliente", tipo_busqueda: 1},
        {nombre: "Vendedor", tipo_busqueda: 2}
    ];


    emp: any = JSON.parse(localStorage.getItem('data') || '{}');



    ColumnMode = ColumnMode;
    editing = {};
    //rows = [{"name":"Ethel Price","gender":"female","company":"Johnson, Johnson and Partners, LLC CMP DDC","age":22},{"name":"Claudine Neal","gender":"female","company":"Sealoud","age":55},{"name":"Beryl Rice","gender":"female","company":"Velity","age":67},{"name":"Wilder Gonzales","gender":"male","company":"Geekko"},{"name":"Georgina Schultz","gender":"female","company":"Suretech"},{"name":"Carroll Buchanan","gender":"male","company":"Ecosys"},{"name":"Valarie Atkinson","gender":"female","company":"Hopeli"},{"name":"Schroeder Mathews","gender":"male","company":"Polarium"},{"name":"Lynda Mendoza","gender":"female","company":"Dogspa"},{"name":"Sarah Massey","gender":"female","company":"Bisba"},{"name":"Robles Boyle","gender":"male","company":"Comtract"},{"name":"Evans Hickman","gender":"male","company":"Parleynet"},{"name":"Dawson Barber","gender":"male","company":"Dymi"},{"name":"Bruce Strong","gender":"male","company":"Xyqag"},{"name":"Nellie Whitfield","gender":"female","company":"Exospace"},{"name":"Jackson Macias","gender":"male","company":"Aquamate"},{"name":"Pena Pena","gender":"male","company":"Quarx"},{"name":"Lelia Gates","gender":"female","company":"Proxsoft"},{"name":"Letitia Vasquez","gender":"female","company":"Slumberia"},{"name":"Trevino Moreno","gender":"male","company":"Conjurica"},{"name":"Barr Page","gender":"male","company":"Apex"},{"name":"Kirkland Merrill","gender":"male","company":"Utara"},{"name":"Blanche Conley","gender":"female","company":"Imkan"},{"name":"Atkins Dunlap","gender":"male","company":"Comveyor"},{"name":"Everett Foreman","gender":"male","company":"Maineland"},{"name":"Gould Randolph","gender":"male","company":"Intergeek"},{"name":"Kelli Leon","gender":"female","company":"Verbus"},{"name":"Freda Mason","gender":"female","company":"Accidency"},{"name":"Tucker Maxwell","gender":"male","company":"Lumbrex"},{"name":"Yvonne Parsons","gender":"female","company":"Zolar"},{"name":"Woods Key","gender":"male","company":"Bedder"},{"name":"Stephens Reilly","gender":"male","company":"Acusage"},{"name":"Mcfarland Sparks","gender":"male","company":"Comvey"},{"name":"Jocelyn Sawyer","gender":"female","company":"Fortean"},{"name":"Renee Barr","gender":"female","company":"Kiggle"},{"name":"Gaines Beck","gender":"male","company":"Sequitur"},{"name":"Luisa Farrell","gender":"female","company":"Cinesanct"},{"name":"Robyn Strickland","gender":"female","company":"Obones"},{"name":"Roseann Jarvis","gender":"female","company":"Aquazure"},{"name":"Johnston Park","gender":"male","company":"Netur"},{"name":"Wong Craft","gender":"male","company":"Opticall"},{"name":"Merritt Cole","gender":"male","company":"Techtrix"},{"name":"Dale Byrd","gender":"female","company":"Kneedles"},{"name":"Sara Delgado","gender":"female","company":"Netagy"},{"name":"Alisha Myers","gender":"female","company":"Intradisk"},{"name":"Felecia Smith","gender":"female","company":"Futurity"},{"name":"Neal Harvey","gender":"male","company":"Pyramax"},{"name":"Nola Miles","gender":"female","company":"Sonique"},{"name":"Herring Pierce","gender":"male","company":"Geeketron"},{"name":"Shelley Rodriquez","gender":"female","company":"Bostonic"},{"name":"Cora Chase","gender":"female","company":"Isonus"},{"name":"Mckay Santos","gender":"male","company":"Amtas"},{"name":"Hilda Crane","gender":"female","company":"Jumpstack"},{"name":"Jeanne Lindsay","gender":"female","company":"Genesynk"},{"name":"Frye Sharpe","gender":"male","company":"Eplode"},{"name":"Velma Fry","gender":"female","company":"Ronelon"},{"name":"Reyna Espinoza","gender":"female","company":"Prismatic"},{"name":"Spencer Sloan","gender":"male","company":"Comverges"},{"name":"Graham Marsh","gender":"male","company":"Medifax"},{"name":"Hale Boone","gender":"male","company":"Digial"},{"name":"Wiley Hubbard","gender":"male","company":"Zensus"},{"name":"Blackburn Drake","gender":"male","company":"Frenex"},{"name":"Franco Hunter","gender":"male","company":"Rockabye"},{"name":"Barnett Case","gender":"male","company":"Norali"},{"name":"Alexander Foley","gender":"male","company":"Geekosis"},{"name":"Lynette Stein","gender":"female","company":"Macronaut"},{"name":"Anthony Joyner","gender":"male","company":"Senmei"},{"name":"Garrett Brennan","gender":"male","company":"Bluegrain"},{"name":"Betsy Horton","gender":"female","company":"Zilla"},{"name":"Patton Small","gender":"male","company":"Genmex"},{"name":"Lakisha Huber","gender":"female","company":"Insource"},{"name":"Lindsay Avery","gender":"female","company":"Unq"},{"name":"Ayers Hood","gender":"male","company":"Accuprint"},{"name":"Torres Durham","gender":"male","company":"Uplinx"},{"name":"Vincent Hernandez","gender":"male","company":"Talendula"},{"name":"Baird Ryan","gender":"male","company":"Aquasseur"},{"name":"Georgia Mercer","gender":"female","company":"Skyplex"},{"name":"Francesca Elliott","gender":"female","company":"Nspire"},{"name":"Lyons Peters","gender":"male","company":"Quinex"},{"name":"Kristi Brewer","gender":"female","company":"Oronoko"},{"name":"Tonya Bray","gender":"female","company":"Insuron"},{"name":"Valenzuela Huff","gender":"male","company":"Applideck"},{"name":"Tiffany Anderson","gender":"female","company":"Zanymax"},{"name":"Jerri King","gender":"female","company":"Eventex"},{"name":"Rocha Meadows","gender":"male","company":"Goko"},{"name":"Marcy Green","gender":"female","company":"Pharmex"},{"name":"Kirk Cross","gender":"male","company":"Portico"},{"name":"Hattie Mullen","gender":"female","company":"Zilencio"},{"name":"Deann Bridges","gender":"female","company":"Equitox"},{"name":"Chaney Roach","gender":"male","company":"Qualitern"},{"name":"Consuelo Dickson","gender":"female","company":"Poshome"},{"name":"Billie Rowe","gender":"female","company":"Cemention"},{"name":"Bean Donovan","gender":"male","company":"Mantro"},{"name":"Lancaster Patel","gender":"male","company":"Krog"},{"name":"Rosa Dyer","gender":"female","company":"Netility"},{"name":"Christine Compton","gender":"female","company":"Bleeko"},{"name":"Milagros Finch","gender":"female","company":"Handshake"},{"name":"Ericka Alvarado","gender":"female","company":"Lyrichord"},{"name":"Sylvia Sosa","gender":"female","company":"Circum"},{"name":"Humphrey Curtis","gender":"male","company":"Corepan"}];
    rows = [{"name":"Ethel Price","gender":"female","company":"Johnson, Johnson and Partners, LLC CMP DDC","age":22},{"name":"Ethel Price","gender":"female","company":"Johnson, Johnson and Partners, LLC CMP DDC","age":22},{"name":"Ethel Price","gender":"female","company":"Johnson, Johnson and Partners, LLC CMP DDC","age":22},{"name":"Ethel Price","gender":"female","company":"Johnson, Johnson and Partners, LLC CMP DDC","age":22},{"name":"Ethel Price","gender":"female","company":"Johnson, Johnson and Partners, LLC CMP DDC","age":22},{"name":"Ethel Price","gender":"female","company":"Johnson, Johnson and Partners, LLC CMP DDC","age":22},{"name":"Ethel Price","gender":"female","company":"Johnson, Johnson and Partners, LLC CMP DDC","age":22},{"name":"Ethel Price","gender":"female","company":"Johnson, Johnson and Partners, LLC CMP DDC","age":22},{"name":"Ethel Price","gender":"female","company":"Johnson, Johnson and Partners, LLC CMP DDC","age":22},{"name":"Ethel Price","gender":"female","company":"Johnson, Johnson and Partners, LLC CMP DDC","age":22},{"name":"Ethel Price","gender":"female","company":"Johnson, Johnson and Partners, LLC CMP DDC","age":22},{"name":"Ethel Price","gender":"female","company":"Johnson, Johnson and Partners, LLC CMP DDC","age":22},{"name":"Ethel Price","gender":"female","company":"Johnson, Johnson and Partners, LLC CMP DDC","age":22},{"name":"Ethel Price","gender":"female","company":"Johnson, Johnson and Partners, LLC CMP DDC","age":22}];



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
            fechaFinal: '2022-12-29',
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

    toggle(col, columnsObj) {
        const isChecked = this.isChecked(col, columnsObj.columns);
        if (isChecked) {
        columnsObj.columns = columnsObj.columns.filter(c => {
            return c.name !== col.name;
        });
        } else {
        columnsObj.columns = [...columnsObj.columns, col];
        }
    }

  isChecked(col, columns) {
        return (
        columns.find(c => {
            return c.name === col.name;
        }) !== undefined
        )
    }


    updateValue(event, cell, rowIndex) {
        console.log('inline editing rowIndex', rowIndex);
        this.editing[rowIndex + '-' + cell] = false;
        this.rows[rowIndex][cell] = event.target.value;
        this.rows = [...this.rows];
        console.log('UPDATED!', this.rows[rowIndex][cell]);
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

