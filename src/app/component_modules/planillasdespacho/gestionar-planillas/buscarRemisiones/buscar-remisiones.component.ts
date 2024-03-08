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
    listaClientes: any = []
    // listaCajasNeverasBolsas: any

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
                this.listaDocumentosBodegas = []
                this.inicializarTablaDB();
                await this.listarCentrosUtilidadbodega('')
                this.tabla.resizeTable(100);
                return
            }else if (this.valueSeleccion.value == 2) {
                this.listaDocumentosBodegas = []
                this.inicializarTablaDB();
                await this.listarClientesCiudad('')
                this.tabla.resizeTable(100);
                return
            }else if(this.valueSeleccion.value == 3){
                this.listaDocumentosBodegas = []
                this.inicializarTablaDB();
                await this.listarDocumentosOtrasSalidas('')
                this.tabla.resizeTable(100);
                return
            }
        }else if(campo == 'check'){
            if ($event.check) {
              this.multipleDB.push($event)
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

    async asignarTabla(tabla, campo, index, $event){
        this[tabla][index][campo] = $event

        if (tabla == 'listaDocumentosBodegas') {
            if ($event.empresa_id == null) {
                this[tabla][index][campo] = undefined
            }
        }
    }

    async seleccionCheckBoxCF(index, $event, row){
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
                await this.documentosDespachosPorCliente(row, '')
            }else if(this.valueSeleccion.value == 3){
                await this.listarNumeroPrefijoOtrasSalidas(row, '')
                if (row.descripcion == 'PRB') { //cambiar por LO
                    await this.listarCentrosUtilidadbodegaClientes('')
                }else if (row.descripcion == 'PPP') { //cambiar por ETF
                    await this.listarFarmaciasTercerosBodegas('')
                }else{
                    await this.listarFarmaciasTerceros('')
                }
            }
        }else{
            this.listaDocumentosBodegas = []
            this.inicializarTablaDB();
            this.tabla.resizeTable(100)
        }
    } 

    async buscarClientesFarmacias(){
        if (this.valueSeleccion.value == 1) {
            await this.listarCentrosUtilidadbodega(this.filtroBusquedaCF)
            return
        }else if (this.valueSeleccion.value == 2) {
            await this.listarClientesCiudad(this.filtroBusquedaCF)
            return
        }else if(this.valueSeleccion.value == 3){
            await this.listarDocumentosOtrasSalidas(this.filtroBusquedaCF)
            return
        }
    }

    async buscarDocumentosBodegas(){

    }

    async adicionarDocBodega(row){
        
        console.log("adicionarDocBodega rweo ...----------------------- ", row);
        let obj = {
            prefijo: row.prefijo,
            numero: row.numero,
            esPlanillas: true
        }
        
        let result = await this.consultarCantidadCajaNevera(obj)
        console.log("consultarCantidadCajaNevera rweo ...----------------------- ", result);

        if (row.cajas == result.totalCajas && row.nevera == result.totalNeveras && row.bolsa == result.totalBolsas) {
            console.log("pasa -----------  para insertar  ---------------- ");
            
        }else{
            this._snackBar.open('Las cantidades de cajas,bolsas y/o neveras NO coinciden con las cantidades auditadas; Nro cajas Auditadas: '+result.totalCajas+', Nro neveras Auditadas: '+result.totalNeveras+', Nro bolsas Auditadas: '+result.totalBolsas+'', 'w')
            return
        }
    }

    async modificarDocBodega(row){

    }

    validaRowTablaDB(row, valida):boolean{
        if (valida = 1) {
            if (row.cajas > 0 || row.nevera > 0 || row.bolsa > 0) {
                return false
            }else{
                return true
            }
        }else{
            if (row.cliente != undefined) {
                if (row.cajas > 0 || row.nevera > 0 || row.bolsa > 0) {
                    return false
                }else{
                    return true
                }
            }else{
                return true
            }
        }
        return true
    }
    // dato a a validar cantidad_cajas cantidad_bolsas cantidad_neveras
    // Las cantidades de cajas,bolsas y/o neveras NO coinciden con las cantidades auditadas; Nro cajas Auditadas: 0, Nro neveras Auditadas: 0, Nro bolsas Auditadas: 5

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
                {name: 'Grupo', prop: 'id', width: 1},
                {name: 'Doc Bodega', prop: 'descripcion', width: 100},
                {name: 'Cliente', width: 180},
                {name: 'Cajas', prop: 'cajas', width: 1},
                {name: 'Neveras', prop: 'nevera', width: 1},
                {name: 'Bolsas', prop: 'bolsa', width: 1},
                {name: 'Opciones', width: 1},
            ];
        }else{
            columns = [
                {name: '', width: 1},
                {name: 'Grupo', prop: 'id_aprobacion_planillas', width: 1},
                {name: 'Doc Bodega', prop: 'descripcion', width: 0},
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
        return this.listaDocumentosBodegas = result.payload
    }

    async documentosDespachosPorCliente(row, terminoBusqueda){
        this.loadingDB = true
        let obj = {
          tipo_id: row.tipo_id_tercero,
          tercero_id: row.tercero_id,
          termino_busqueda: terminoBusqueda,
          page: this.paginaActual,
          pageSize: this.page.limit
        }
    
        let result = await this.pdService.get('documentosDespachosPorCliente', obj)
        if(this._snackBar.valError(result)) return []
        this.loadingDB = false
        return this.listaDocumentosBodegas = result.payload
    }

    async listarNumeroPrefijoOtrasSalidas(row, terminoBusqueda){
        this.loadingDB = true
        let obj = {
          prefijo: row.descripcion,
          terminoBusqueda: terminoBusqueda,
          page: this.paginaActual,
          pageSize: this.page.limit
        }
    
        let result = await this.pdService.get('listarNumeroPrefijoOtrasSalidas', obj)
        if(this._snackBar.valError(result)) return []
        if (result.payload.length > 0) {
            result.payload.forEach(element => {
                element.cajas = 0
                element.nevera = 0
                element.bolsa = 0
                element.id = 0
                element.descripcion = element.prefijo+'-'+element.numero
                element.observacion = ''
                element.cliente = undefined
            });
        }        
        this.loadingDB = false
        return this.listaDocumentosBodegas = result.payload
    }
    
    //// --------------- ///////////////
    
    async listarFarmaciasTerceros(terminoBusqueda){
        let result = await this.pdService.get('listarFarmaciasTerceros', {terminoBusqueda: terminoBusqueda})
        if(this._snackBar.valError(result)) return []
        result.payload.unshift({descripcion: '----------', empresa_id: null})
        return this.listaClientes = result.payload
    }
    
    async listarCentrosUtilidadbodegaClientes(terminoBusqueda){
        let result = await this.pdService.get('listarCentrosUtilidadbodegaClientes', {terminoBusqueda: terminoBusqueda})
        if(this._snackBar.valError(result)) return []
        result.payload.unshift({descripcion: '----------', empresa_id: null})
        return this.listaClientes = result.payload
    }
    
    async listarFarmaciasTercerosBodegas(terminoBusqueda){
        let result = await this.pdService.get('listarFarmaciasTercerosBodegas', {terminoBusqueda: terminoBusqueda})
        if(this._snackBar.valError(result)) return []
        result.payload.unshift({descripcion: '----------', empresa_id: null})
        return this.listaClientes = result.payload
    }

    ////////-----------------------------

    async consultarCantidadCajaNevera(obj){
        let result = await this.pdService.get('consultarCantidadCajaNevera', obj)
        if(this._snackBar.valError(result)) return []
        return result.payload
    }

}