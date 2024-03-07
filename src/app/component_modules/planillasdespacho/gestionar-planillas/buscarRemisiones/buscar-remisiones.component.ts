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
  styleUrls: ['./buscar-remisiones.component.scss']
})
export class BuscarRemisiones implements OnInit {

    //--------------------------Variables y Constructor--------------------------//

    config = {ctrl: this}
    page = {limit: this.tabla.limit, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1}
    paginaActual: number = 1
    columnasCF: any = {...this.tabla.columnas}
    columnasDB: any = {...this.tabla.columnas}
    opened_:  boolean
    loadingCF: boolean = false
    loadingDB: boolean = false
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
    valueSeleccionadoCF: any
    codLaboratorio: any
    multipleDB: any = []    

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
        await this.listarCentrosUtilidadbodega('')
        this.tabla.resizeTable(100);
    }

    async asignar(campo:string, $event){
        this[campo] = $event
        
        
        if (campo == 'valueSeleccion') {
            if (this.valueSeleccion.value == 1) {
                await this.listarCentrosUtilidadbodega('')
                this.tabla.resizeTable(100);
                return
            }else if (this.valueSeleccion.value == 2) {
                await this.listarClientesCiudad('')
                this.tabla.resizeTable(100);
                return
            }else if(this.valueSeleccion.value == 3){
                await this.listarDocumentosOtrasSalidas('')
                this.tabla.resizeTable(100);
                return
            }
        }else if(campo == 'check'){
            if ($event.check) {
              this.multipleDB.push($event)
            //   if (this.seleccionMultiple == 'Cajas') {
            //     this.multiplesDespachos[0].cajas = this.cantidadMultiple
            //   }else if (this.seleccionMultiple == 'Neveras'){
            //     this.multiplesDespachos[0].nevera = this.cantidadMultiple
            //   }else if (this.seleccionMultiple == 'Bolsas'){
            //     this.multiplesDespachos[0].bolsa = this.cantidadMultiple
            //   }
            }else{
                let index = this.multipleDB.findIndex(obj => obj.id_aprobacion_planillas == $event.id_aprobacion_planillas)
                if (index !== -1) {
                    this.multipleDB.splice(index, 1);
                }
            }
        }else if (campo == 'checkLios'){
            console.log("checkLios -------------- ", $event);
            this[campo] = $event.srcElement.checked
        }
    }

    async seleccionCheckBoxCF(index, $event, row){
        console.log("seleccionCheckBoxCF --------------------------------------- ", row);
        this.valueSeleccionadoCF = undefined

        this.listaClientesFarmacias.forEach(element => {
            element.check = false
        });

        this.listaClientesFarmacias[index].check = $event.srcElement.checked

        if ($event.srcElement.checked) {
            this.valueSeleccionadoCF = row
            if (this.valueSeleccion.value == 1) {
                await this.documentosDespachosPorFarmacia(row, '')
            }else if (this.valueSeleccion.value == 2) {

            }else if(this.valueSeleccion.value == 3){
                
            }
        }
    } 

    async buscarClientesFarmacias(){
        if (this.valueSeleccion.value == 1) {
            await this.listarCentrosUtilidadbodega(this.filtroBusquedaCF)
            // this.tabla.resizeTable(100);
            return
        }else if (this.valueSeleccion.value == 2) {
            await this.listarClientesCiudad(this.filtroBusquedaCF)
            // this.tabla.resizeTable(100);
            return
        }else if(this.valueSeleccion.value == 3){
            await this.listarDocumentosOtrasSalidas(this.filtroBusquedaCF)
            // this.tabla.resizeTable(100);
            return
        }
    }

    async buscarDocumentosBodegas(){

    }

    async adicionarDocBodega(row){

    }

    async modificarDocBodega(row){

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
            {name: 'Nombre', prop: 'descripcion', width: 600},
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
                {name: 'Grupo', prop: 'id_aprobacion_planillas', width: 1},
                {name: 'Doc Bodega', prop: 'descripcion', width: 200},
                {name: 'Cliente', prop: 'cajas', width: 1},
                {name: 'Cajas', prop: 'total_neveras', width: 1},
                {name: 'Neveras', prop: 'nombre_transportadora', width: 1},
                {name: 'Bolsas', prop: 'total_bolsas', width: 1},
                {name: 'Opciones', width: 1},
            ];
        }else{
            columns = [
                {name: '', width: 1},
                {name: 'Grupo', prop: 'id_aprobacion_planillas', width: 1},
                {name: 'Doc Bodega', prop: 'descripcion', width: 0},
                // {name: 'Cliente', prop: 'total_cajas', width: 1},
                {name: 'Cajas', prop: 'cajas', width: 1},
                {name: 'Neveras', prop: 'nevera', width: 1},
                {name: 'Bolsas', prop: 'bolsa', width: 1},
                {name: 'Opciones', width: 1},
            ];
        }
        this.columnasDB.cols = columns;
    }


    //---------------------------------Servicios---------------------------------//

    async listarCentrosUtilidadbodega(terminoBusqueda){
        this.loadingCF = true
        let result = await this.pdService.get('listarCentrosUtilidadbodega', {terminoBusqueda: terminoBusqueda})
        if(this._snackBar.valError(result)) return []
        this.loadingCF = false
        return this.listaClientesFarmacias = result.payload
    }
    
    async listarClientesCiudad(terminoBusqueda){
        this.loadingCF = true
        let obj = {
            ciudadId: '001',
            paisId: 'CO',
            departamento_id: '76',
            estado: '1',
            terminoBusqueda: terminoBusqueda
        }
        let result = await this.pdService.get('listarClientesCiudad', obj)
        if(this._snackBar.valError(result)) return []
        this.loadingCF = false
        return this.listaClientesFarmacias = result.payload
    }
    
    async listarDocumentosOtrasSalidas(terminoBusqueda){
        this.loadingCF = true
        let result = await this.pdService.get('listarDocumentosOtrasSalidas', {terminoBusqueda: terminoBusqueda})
        if(this._snackBar.valError(result)) return []
        this.loadingCF = false
        return this.listaClientesFarmacias = result.payload
    }

    ///////--------------------

    async documentosDespachosPorFarmacia(row, terminoBusqueda){
        this.loadingDB = true
        let obj = {
          farmacia_id: row.empresa_id,
          centro_utilidad_id: row.centro_utilidad_id,
          termino_busqueda: terminoBusqueda,
          page: this.paginaActual,
          pageSize: this.page.limit
        }
    
        let result = await this.pdService.get('documentosDespachosPorFarmacia', obj)
        if(this._snackBar.valError(result)) return []
        this.loadingDB = false        
        console.log("result.payload ------------------- ", result.payload);        
        return this.listaDocumentosBodegas = result.payload
    }
    
}