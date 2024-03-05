import { Component, Inject, OnInit } from '@angular/core';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service'
import ComunicacionesService from 'src/app/services/comunicaciones.service';
import { planillasDespachoService } from 'src/app/services/planillasDespacho/planillasDespacho.service'
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { GenerarPlantilla } from '../generarPlantilla/generar-plantilla.component'
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import Tabla from '../../../../helpers_g/tabla';
import Texto from '../../../../helpers_g/texto';

@Component({
  selector: 'app-buscar-remisiones',
  templateUrl: './buscar-remisiones.component.html',
  styleUrls: ['../gestionar-planillas.component.scss']
})
export class BuscarRemisiones implements OnInit {

    //--------------------------Variables y Constructor--------------------------//

    config = {ctrl: this}
    page = {limit: this.tabla.limit, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1}
    paginaActual: number = 1
    columnasCF: any = {...this.tabla.columnas}
    columnasDB: any = {...this.tabla.columnas}
    opened_:  boolean
    loading: boolean = false
    filtroBusquedaCF: any = ''
    filtroBusquedaDB: any = ''
    listaSeleccion: Array<any> = [
        { text: "Farmacias", value: 1, placeholder: "Farmacias" },
        { text: "Clientes", value: 2, placeholder: "Clientes" },
        { text: "Otras Empresas", value: 3, placeholder: "Otras Empresas" }
      ]
    valueSeleccion: any 
    checkLios: boolean = false
    listaDocumentosBodegas: any = []
    listaClientesFarmacias: any = []
    codLaboratorio: any;

    constructor(public dialogRef: MatDialogRef<GenerarPlantilla>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private comunicacionesService:ComunicacionesService,
        private pdService: planillasDespachoService,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public texto: Texto,
        public dialog: NgDialogAnimationService,
    ) { }


    //---------------------------------Funciones---------------------------------//

    async ngOnInit(): Promise<void> {
        console.log("Ingresa en BuscarRemisiones ----------------- ");
        this.valueSeleccion = this.listaSeleccion[0]
        this.subscribeOpenedMenu()
        this.inicializarTablaCF();
        this.inicializarTablaDB();
        this.tabla.resizeTable(10);
    }

    async asignar(campo:string, $event){    
        this[campo] = $event
    }

    // async cambiarPagina(event: any): Promise<void> {
    //     if (this.paginaActual > event.offset + 1) {
    //         this.page.count -= this.page.limit
    //     }else{
    //         this.page.count += this.page.limit
    //     }
    //     this.paginaActual = event.offset + 1;
    //     await this.buscarProductos();
    // }

    async buscarClientesFarmacias(){

    }

    async buscarDocumentosBodegas(){

    }

    async adicionarDocBodega(row){

    }

    //-----------------------------------Tabla-----------------------------------//

    subscribeOpenedMenu(){
        this.comunicacionesService.opened_.subscribe(opened_ => {
          this.opened_ = opened_;
          this.tabla.resizeTable(600);
        })
    }
    
    inicializarTablaCF() {
        let width = 150;
        let columns:any = [
            {name: 'Nombre', prop: 'numero_guia', width: 600},
            {name: 'Opciones', width: 1},
        ];
        this.columnasCF.cols = columns;
    }

    inicializarTablaDB() {
        let width = 150
        let columns: any = []      
        if (this.valueSeleccion.value == 3) {            
            columns = [
                {name: '', width: 1},
                {name: 'Grupo', prop: 'numero_guia', width: 1},
                {name: 'Doc Bodega', prop: 'tipo_planilla', width: 1},
                {name: 'Cliente', prop: 'total_cajas', width: 1},
                {name: 'Cajas', prop: 'total_neveras', width: 1},
                {name: 'Neveras', prop: 'nombre_transportadora', width: 1},
                {name: 'Bolsas', prop: 'total_bolsas', width: 1},
                {name: 'Opciones', width: 1},
            ];
        }else{
            columns = [
                {name: '', width: 1},
                {name: 'Grupo', prop: 'numero_guia', width: 1},
                {name: 'Doc Bodega', prop: 'tipo_planilla', width: 1},
                // {name: 'Cliente', prop: 'total_cajas', width: 1},
                {name: 'Cajas', prop: 'total_neveras', width: 1},
                {name: 'Neveras', prop: 'nombre_transportadora', width: 1},
                {name: 'Bolsas', prop: 'total_bolsas', width: 1},
                {name: 'Opciones', width: 1},
            ];
        }
        this.columnasDB.cols = columns;
    }


    //---------------------------------Servicios---------------------------------//


}