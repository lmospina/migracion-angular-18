import { Component, Inject, OnInit } from '@angular/core';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service'
import ComunicacionesService from 'src/app/services/comunicaciones.service';
import { planillasDespachoService } from 'src/app/services/planillasDespacho/planillasDespacho.service'
import { MAT_DIALOG_DATA, MatDialogRef, MatDialog} from '@angular/material/dialog';
import { GestionarPlanillasComponent } from '../gestionar-planillas.component'
import { BuscarRemisiones } from './../buscarRemisiones/buscar-remisiones.component'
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
        {id: 1, descripcion: 'INSUMOS', value: 'I'},
        {id: 2, descripcion: 'MEDICAMENTOS', value: 'M'},
        {id: 3, descripcion: 'NUTRICION', value: 'N'},
    ]
    valueNumGuia: any = ''
    valueTipoGuia: any
    valueObservacion: any
    valueConductor: any
    valueNumPlaca: any
    filtroBusqueda: any = ''
    page = {limit: this.tabla.limit, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1}
    listaPlantillas: any
    loading: boolean = false
    paginaActual: number = 1
    columnas:any = {...this.tabla.columnas}
    opened_:  boolean
    listaDocPlantillaDespacho: any = []
    numeroPlantilla: any = 0
    estadoPlantilla: any = 1

    constructor(public dialogRef: MatDialogRef<GestionarPlanillasComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private comunicacionesService:ComunicacionesService,
        private pdService: planillasDespachoService,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public texto: Texto,
        public dialog: MatDialog,
    ) { }


    //---------------------------------Funciones---------------------------------//

    async ngOnInit(): Promise<void> {
        await this.plantillaEstado()
        this.subscribeOpenedMenu()
        this.inicializarTabla();
        await this.listarTransportadoras('')
        this.tabla.resizeTable(600);
    }

    async asignar(campo:string, $event){    
        this[campo] = $event
    }

    plantillaEstado(){
        if (this.data.estadoPlantilla == '0') {
            this.estadoPlantilla = 'ANULADA'
        }else if (this.data.estadoPlantilla == '1'){
            this.estadoPlantilla = 'ACTIVA'
        }else if (this.data.estadoPlantilla == '2'){
            this.estadoPlantilla = 'DESPACHADA'
        }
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
        let obj = {
            planillaId: this.numeroPlantilla,
            terminoBusquda: this.filtroBusqueda
        }

        await this.consultarDocumentosPlanillaDespacho(obj)
    }

    async modificarRemision(row){

    }

    async buscarRemisiones(){
        let valida = await this.validaButton(true)
        if (!valida) {
            let obj = {
                numero_guia: this.numeroPlantilla,
                transportador_id: this.valueTransportadora.id,
                nombre_conductor: this.valueConductor,
                observacion: this.valueObservacion,
                numero_guia_externo: this.valueNumGuia,
                numero_placa_externo: this.valueNumPlaca,
                tipo_planilla: this.valueTipoGuia.value,
            }

            const dialogRef = this.dialog.open(BuscarRemisiones,{
                data: obj,
                maxWidth: '95vw',
                maxHeight: '95vh',
                width: '100%',
                height: '100%',
                // animation: { to: 'top' },
                disableClose: true,
            })
          
            dialogRef.afterClosed().subscribe(async result => {
                console.log("dialogRef.afterClosed ------------------- ",result);
                if (Object.keys(result).length > 0) {
                    this.numeroPlantilla = result.idPlantilla
                }
            })
        }
    }
    
    validaButton(notifi: boolean):boolean{

        if (this.valueTipoGuia == undefined || this.valueTipoGuia == '') {
            if (notifi) {
                this._snackBar.open('Se debe seleccionar el tipo de guia', 'e')                
            }
            return true
        }else if (this.valueTransportadora == undefined || this.valueTransportadora == '') {
            if (notifi) {
                this._snackBar.open('Se debe seleccionar la transportadora', 'e')
            }
            return true
        }else if (this.valueObservacion == undefined || this.valueObservacion == '') {
            if (notifi) {
                this._snackBar.open('Se digitar una observacion', 'e')
            }
            return true
        }else if (this.valueNumPlaca == undefined || this.valueNumPlaca == '') {
            if (notifi) {
                this._snackBar.open('Se digitar el numero de placa', 'e')
            }
            return true
        }else if (this.valueConductor == undefined || this.valueConductor == '') {
            if (notifi) {
                this._snackBar.open('Se digitar el nombre del conductor', 'e')
            }
            return true
        }else{
            return false
        }
    }


    //-----------------------------------Tabla-----------------------------------//

    subscribeOpenedMenu(){
        this.comunicacionesService.opened_.subscribe(opened_ => {
          this.opened_ = opened_;
          this.tabla.resizeTable(600);
        })
    }
    
    inicializarTabla() {
    let width = 150;
    let columns:any = [
        {name: 'Cliente', prop: 'numero_guia', width: 300},
        {name: 'Documento', prop: 'tipo_planilla', width: 200},
        {name: 'Cant. Cajas', prop: 'total_cajas', width: 1},
        {name: 'Cant. Neveras', prop: 'total_neveras', width: 1},
        {name: 'Cant. Bolsas', prop: 'total_bolsas', width: 1},
        {name: 'Temp. Neveras', prop: 'nombre_transportadora', width: 1},
        {name: 'Opciones', width: 1},
        {name: '', width: 1},
    ];
    this.columnas.cols = columns;
    }


    //---------------------------------Servicios---------------------------------//

    async listarTransportadoras(obj){
        let result = await this.pdService.get('listarTransportadoras', {obj})
        if(this._snackBar.valError(result)) return []
        return this.listaTransportadoras = result.payload
    }

    async consultarDocumentosPlanillaDespacho(obj){
        let result = await this.pdService.get('consultarDocumentosPlanillaDespacho', obj)
        if(this._snackBar.valError(result)) return []
        return this.listaDocPlantillaDespacho = result.payload
    }
}