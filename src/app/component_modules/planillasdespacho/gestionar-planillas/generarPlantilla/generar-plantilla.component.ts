import { Component, Inject, OnInit } from '@angular/core';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service'
import ComunicacionesService from 'src/app/services/comunicaciones.service';
import { planillasDespachoService } from 'src/app/services/planillasDespacho/planillasDespacho.service'
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { GestionarPlanillasComponent } from '../gestionar-planillas.component'
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import Tabla from '../../../../helpers_g/tabla';
import Texto from '../../../../helpers_g/texto';

@Component({
  selector: 'app-generar-plantilla',
  templateUrl: './generar-plantilla.component.html',
  styleUrls: ['../gestionar-planillas.component.scss']
})
export class GenerarPlantilla implements OnInit {

    //--------------------------Variables y Constructor--------------------------//

    config = {ctrl: this}
    listaTransportadoras: any = []
    valueTransportadora: any
    listaTipoGuia: any = [
        {id: 1, descripcion: 'INSUMOS'},
        {id: 2, descripcion: 'MEDICAMENTOS'},
        {id: 3, descripcion: 'NUTRICION'},
    ]
    valueTipoGuia: any
    valueObservacion: any
    valueConductor: any
    valueNumPlaca: any
    filtroBusqueda: any
    page = {limit: this.tabla.limit, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1}
    listaPlantillas: any
    loading: boolean = false
    paginaActual: number = 1
    columnas:any = {...this.tabla.columnas}
    listaPlantillaGenerar: any = []

    constructor(public dialogRef: MatDialogRef<GestionarPlanillasComponent>,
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
    // this.subscribeOpenedMenu()
    // this.inicializarTabla();
    await this.listarTransportadoras('')
    this.tabla.resizeTable(600);
    }

    async asignar(campo:string, $event){    
        this[campo] = $event
    }

    async cambiarPagina(event: any): Promise<void> {
        if (this.paginaActual > event.offset + 1) {
            this.page.count -= this.page.limit
        }else{
            this.page.count += this.page.limit
        }
        this.paginaActual = event.offset + 1;
        await this.buscarProductos();
    }

    async buscarProductos(){

    }

    async modificarRemision(row){
        
    }


    //-----------------------------------Tabla-----------------------------------//


    //---------------------------------Servicios---------------------------------//

    async listarTransportadoras(obj){
        let result = await this.pdService.get('listarTransportadoras', {obj})
        if(this._snackBar.valError(result)) return []
        return this.listaTransportadoras = result.payload
    }
}