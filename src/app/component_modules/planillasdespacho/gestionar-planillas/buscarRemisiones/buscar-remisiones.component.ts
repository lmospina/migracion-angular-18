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
        { text: "Farmacias", value: 0, placeholder: "Farmacias" },
        { text: "Clientes", value: 1, placeholder: "Clientes" },
        { text: "Otras Empresas", value: 2, placeholder: "Otras Empresas" }
      ]
    valueSeleccion: any 
    checkLios: boolean = false
    listaDocumentosBodegas: any = []
    valueSeleccionadoDB: any
    listaClientesFarmacias: any = []
    valueSeleccionadoCF: any
    codLaboratorio: any
    multipleLiosDB: any = []
    listaClientes: any = []
    numPlantillaGenerada: any = 0
    valueObservacion:String = ''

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
        console.log("this.data ------------------------- ", this.data);
        this.numPlantillaGenerada = this.data.numero_guia
        this.valueSeleccion = this.listaSeleccion[0]
        this.subscribeOpenedMenu()
        this.inicializarTablaCF();
        this.inicializarTablaDB();
        await this.listarCentrosUtilidadbodega('')
        this.tabla.resizeTable(100);
    }

    closeDialog() {
        if (this.numPlantillaGenerada != undefined) {
            let obj = {
                idPlantilla: this.numPlantillaGenerada
            }
            this.dialogRef.close(obj);
        }else{
            this.dialogRef.close({});
        }
    }

    async asignar(campo:string, $event){
        this[campo] = $event
        if (campo == 'valueSeleccion') {
            if (this.valueSeleccion.value == 0) {
                this.listaDocumentosBodegas = []
                this.multipleLiosDB = []
                this.inicializarTablaDB();
                await this.listarCentrosUtilidadbodega('')
                this.tabla.resizeTable(100);
                return
            }else if (this.valueSeleccion.value == 1) {
                this.listaDocumentosBodegas = []
                this.multipleLiosDB = []
                this.inicializarTablaDB();
                await this.listarClientesCiudad('')
                this.tabla.resizeTable(100);
                return
            }else if(this.valueSeleccion.value == 2){
                this.listaDocumentosBodegas = []
                this.multipleLiosDB = []
                this.inicializarTablaDB();
                await this.listarDocumentosOtrasSalidas('')
                this.tabla.resizeTable(100);
                return
            }
        }else if(campo == 'check'){
            if ($event.check) {
              this.multipleLiosDB.push($event)
            }else{
                let index = this.multipleLiosDB.findIndex(obj => obj.id_aprobacion_planillas == $event.id_aprobacion_planillas)
                if (index !== -1) {
                    this.multipleLiosDB.splice(index, 1);
                }
            }
            console.log("this.multipleLiosDB --------------------- ", this.multipleLiosDB);            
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
            console.log("valueSeleccionadoCF -------------------------- ", this.valueSeleccionadoCF);
            
            if (this.valueSeleccion.value == 0) {
                this.multipleLiosDB = []
                await this.documentosDespachosPorFarmacia(row, '')
            }else if (this.valueSeleccion.value == 1) {
                this.multipleLiosDB = []
                await this.documentosDespachosPorCliente(row, '')
            }else if(this.valueSeleccion.value == 2){
                this.multipleLiosDB = []
                await this.listarNumeroPrefijoOtrasSalidas(row, '')
                if (row.descripcion == 'LO' || row.descripcion == 'PPP') { //cambiar por LO
                    this.multipleLiosDB = []
                    await this.listarCentrosUtilidadbodegaClientes('')
                }else if (row.descripcion == 'ETF') { //cambiar por ETF
                    this.multipleLiosDB = []
                    await this.listarFarmaciasTercerosBodegas('')
                }else{
                    this.multipleLiosDB = []
                    await this.listarFarmaciasTerceros('')
                }
            }
        }else{
            this.listaDocumentosBodegas = []
            this.multipleLiosDB = []
            this.valueSeleccionadoDB = undefined
            this.inicializarTablaDB();
            this.tabla.resizeTable(100)
        }
    } 

    async buscarClientesFarmacias(){
        if (this.valueSeleccion.value == 0) {
            await this.listarCentrosUtilidadbodega(this.filtroBusquedaCF)
            return
        }else if (this.valueSeleccion.value == 1) {
            await this.listarClientesCiudad(this.filtroBusquedaCF)
            return
        }else if(this.valueSeleccion.value == 2){
            await this.listarDocumentosOtrasSalidas(this.filtroBusquedaCF)
            return
        }
    }

    async buscarDocumentosBodegas(){
        this.valueSeleccionadoDB = undefined
        if (this.valueSeleccion.value == 0) {
            await this.documentosDespachosPorFarmacia(this.valueSeleccionadoCF, this.filtroBusquedaDB)
            return
        }else if (this.valueSeleccion.value == 1) {
            await this.documentosDespachosPorCliente(this.valueSeleccionadoCF, this.filtroBusquedaDB)
            return
        }else if(this.valueSeleccion.value == 2){
            await this.listarNumeroPrefijoOtrasSalidas(this.valueSeleccionadoCF, this.filtroBusquedaDB)
            return
        }
    }

    async adicionarDocBodega(row){
        this.valueSeleccionadoDB = row
        let obj = {
            prefijo: row.prefijo,
            numero: row.numero,
            esPlanillas: true
        }
        
        let result = await this.consultarCantidadCajaNevera(obj);
        if (row.cajas == result.totalCajas && row.nevera == result.totalNeveras && row.bolsa == result.totalBolsas) {
            
            row.cantidad_cajas = result.totalCajas
            row.cantidad_neveras = result.totalNeveras
            row.cantidad_bolsas = result.totalBolsas

            this.gestionarPlanillaDespacho(row)
        }else{
            this._snackBar.open('Las cantidades de cajas,bolsas y/o neveras NO coinciden con las cantidades auditadas; Nro cajas Auditadas: '+result.totalCajas+', Nro neveras Auditadas: '+result.totalNeveras+', Nro bolsas Auditadas: '+result.totalBolsas+'', 'w')
            return
        }
    }

    async gestionarPlanillaDespacho(obj){

        console.log("this.valueSeleccion ---------------- ", this.valueSeleccion);
        
        // if (this.data.numero_guia == 0) {
        if (this.numPlantillaGenerada == 0) {

            if (this.valueSeleccion.value == 2) {                
                if (obj.cliente) {
                    await this.generarPlanillaDespacho()
                    
                    await this.ingresarDocumentosPlantilla(obj)
                }else{
                    this._snackBar.open('Se debe seleccionar el cliente', 'e')
                    return
                }
            }else{
                await this.generarPlanillaDespacho()
                    
                await this.ingresarDocumentosPlantilla(obj)
            }


        }else {

            if (this.valueSeleccion.value == 2) {                
                if (obj.cliente) {
                    await this.ingresarDocumentosPlantilla(obj)
                }else{
                    this._snackBar.open('Se debe seleccionar el cliente', 'e')
                    return
                }
            }else{
                await this.ingresarDocumentosPlantilla(obj)
            }
        }
    }

    async modificarDocBodega(row){
        console.log("modificarDocBodega -------------------------------- ", row);        
    }

    validaRowTablaDB(row, valida, lios):boolean{
        if (lios) {
            return true
        }else{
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
        }
    }

    async documentosBodegasLios(){
        
        if (this.multipleLiosDB.length > 0) {            
            if (this.numPlantillaGenerada == 0) {
                await this.generarPlanillaDespacho()
                
                let obj = {
                    documentos: this.multipleLiosDB,
                    tipo: this.valueSeleccion.value,
                    numGuia: this.numPlantillaGenerada
                }

                const dialogRef = this.dialog.open(seleccionDocumentosLios,{
                    data: obj,
                    maxWidth: '33vw',
                    maxHeight: '85vh',
                    width: '100%',
                    height: '100%',
                    disableClose: true,
                })
          
                dialogRef.afterClosed().subscribe(async result => {
                    if (result) {
                        this.multipleLiosDB = []
                        this.dialogRef.close({idPlantilla: this.numPlantillaGenerada})
                    }else{
                        this.multipleLiosDB = []
                        await this.buscarDocumentosBodegas()
                    }
                })
            }else{
                let obj = {
                    documentos: this.multipleLiosDB,
                    tipo: this.valueSeleccion.value,
                    numGuia: this.numPlantillaGenerada
                }

                const dialogRef = this.dialog.open(seleccionDocumentosLios,{
                    data: obj,
                    maxWidth: '33vw',
                    maxHeight: '85vh',
                    width: '100%',
                    height: '100%',
                    disableClose: true,
                })
          
                dialogRef.afterClosed().subscribe(async result => {
                    if (result) {
                        this.multipleLiosDB = []
                        this.dialogRef.close({idPlantilla: result.numPlantillaGenerada})
                    }else{
                        this.multipleLiosDB = []
                        await this.buscarDocumentosBodegas()
                    }
                })
            }
        }else if (this.multipleLiosDB.length == 0){
            this._snackBar.open("Debe seleccionar por lo menos un documento para despachos en lios", 'w')
        }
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
        if (this.valueSeleccion.value == 2) {            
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
        let obj = {
          farmacia_id: row.empresa_id,
          centro_utilidad_id: row.centro_utilidad_id,
          termino_busqueda: terminoBusqueda,
          page: this.paginaActual,
          pageSize: this.page.limit
        }
    
        let result = await this.pdService.get('documentosDespachosPorFarmacia', obj)
        if(this._snackBar.valError(result)) return []
        return this.listaDocumentosBodegas = result.payload
    }

    async documentosDespachosPorCliente(row, terminoBusqueda){
        let obj = {
          tipo_id: row.tipo_id_tercero,
          tercero_id: row.tercero_id,
          termino_busqueda: terminoBusqueda,
          page: this.paginaActual,
          pageSize: this.page.limit
        }
    
        let result = await this.pdService.get('documentosDespachosPorCliente', obj)
        if(this._snackBar.valError(result)) return []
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

    //////// -------------------------------

    async generarPlanillaDespacho(){
        let obj = {
            transportador_id: this.data.transportador_id,
            nombre_conductor: this.data.nombre_conductor,
            observacion: this.data.observacion,
            numero_guia_externo: this.data.numero_guia_externo,
            numero_placa_externo: this.data.numero_placa_externo,
            tipo_planilla: this.data.tipo_planilla,
        }
        let result = await this.pdService.post('generarPlanillaDespacho', obj)
        if(this._snackBar.valError(result)) return []
        if (!result.error) {
            this._snackBar.open('Planilla despacho regitrada correctamente')
            this.numPlantillaGenerada = result.payload[0].id            
        }

        return result.payload
    }

    async ingresarDocumentosPlantilla(row){
        let obj = {
            planilla_id: this.numPlantillaGenerada,
            prefijo: row.prefijo,
            numero: row.numero,
            cantidad_cajas: row.cajas,
            cantidad_neveras: row.nevera,
            cantidad_bolsas: row.bolsa,
            temperatura_neveras: row.nevera > 0 ? '3.2' : '', //$scope.planilla.get_documento().get_temperatura_neveras(),
            observacion: this.valueObservacion,//$scope.planilla.get_documento().get_observacion(),
            tipo_id_tercero: '',
            tercero_id: '',
            empresa_cliente: '',
            centro_cliente: '',
            bodega_cliente: '',
            numero_pedido: row.numero_pedido,
            tipo: this.valueSeleccion.value
        }

        if (this.valueSeleccion.value == 2) {
            if (row.cliente) {
                obj.tipo_id_tercero = row.cliente.tipo_id_tercero != ''? row.cliente.tipo_id_tercero : ''
                obj.tercero_id = row.cliente.tercero_id != ''? row.cliente.tercero_id : ''
                obj.empresa_cliente = row.cliente.empresa_id
                obj.centro_cliente = row.cliente.centro_utilidad_id
                obj.bodega_cliente = row.cliente.bodega
            }else{
                this._snackBar.open('Se debe seleccionar el cliente', 'e')
                return
            }
        }


        let result = await this.pdService.post('ingresarDocumentosPlanillaDespacho', obj)
        if(this._snackBar.valError(result)) return []
        this._snackBar.open('Se ingreso documento correctamente')
        await this.buscarDocumentosBodegas()
        return result.payload
    }

    
}

@Component({
    selector: 'app-documentos-lios',
    template: `
        <div style="width: 100%;">
            <div style="text-align: center; padding-bottom: 5px;">
                <h1 style="margin-bottom:5px; display: inline;">Documentos seleccionados</h1>
                <button mat-icon-button class="close-button" mat-dialog-close>
                    <mat-icon class="close-icon" color="warn">close</mat-icon>
                </button>
                <hr class="style-gradient-blue" style="width: 100%; padding-bottom: 5px;"/>
            </div>
        </div>

        <div style="margin-top: 1%;">                
            <ngx-datatable [ngStyle]="{'width':tabla.administrarColumnas.width_tabla}"
                #my_table class="material striped"
                [columnMode]="tabla.ColumnMode.force"
                [headerHeight]="50"
                [footerHeight]="50"
                [rowHeight]="35"
                [scrollbarV]="true"
                [rows]="listaDocumentoLios"
                [loadingIndicator]="loadin"                    
            >
            <ngx-datatable-column *ngFor="let col of columnas.cols" class="dft_row_width" [name]="col.name" [width]="col.width">
                    <ng-template ngx-datatable-cell-template let-row="row" let-rowIndex="rowIndex" let-value="value">
                        <div *ngIf="(col.name == '')" style="position: absolute;">
                            <input class="inputCheckBoxTable" type="checkbox" disabled [checked]="true">
                        </div>
                        <div *ngIf="(col.name != '')">
                            {{row[col.prop]}}
                        </div>
                    </ng-template>
                </ngx-datatable-column>
            </ngx-datatable>
        </div>

        <mat-divider></mat-divider>

        <div style="margin-top: 10px;">
            <mat-form-field style="width: 100%;" class="dft_mr_right_5 dft_mr_left_5">
                <mat-label>Observacion para los documentos</mat-label>
                <textarea style="height: 80px;" matInput placeholder="Escriba una observacion" [(ngModel)]="valueObservacionLios" id="observacion" 
                    (ngModelChange)="asignar('valueObservacionLios', $event)" required></textarea>
            </mat-form-field>
        </div>

        <mat-divider></mat-divider>

        <div class="dft_flex dft_column dft_mr_top_10">
            <div style="width: 100%; display: flex; justify-content: center; text-align: center;" >
                <div style="width: 100%;">
                    <mat-form-field style="width: 22%;" class="dft_mr_right_5 dft_mr_left_5">
                        <mat-label>Cajas</mat-label>
                        <input #inputRef1 matInput placeholder="Cajas" [(ngModel)]="valueCajas" (keypress)="texto.onKeyPressAll($event)" (click)="inputRef1.select()"
                            (valueChange)="asignar('valueCajas', $event)">
                    </mat-form-field>
                    <mat-form-field style="width: 22%;" class="dft_mr_right_5 dft_mr_left_5">
                        <mat-label>Neveras</mat-label>
                        <input #inputRef2 matInput placeholder="Neveras" [(ngModel)]="valueNeveras" (keypress)="texto.onKeyPressAll($event)" (click)="inputRef2.select()"
                            (valueChange)="asignar('valueNeveras', $event)">
                    </mat-form-field>
                    <mat-form-field style="width: 22%;" class="dft_mr_right_5 dft_mr_left_5">
                        <mat-label>Bolsas</mat-label>
                        <input #inputRef3 matInput placeholder="Bolsas" [(ngModel)]="valueBolsas" (keypress)="texto.onKeyPressAll($event)" (click)="inputRef3.select()"
                            (valueChange)="asignar('valueBolsas', $event)">
                    </mat-form-field>
                    <mat-form-field style="width: 22%;" class="dft_mr_right_5 dft_mr_left_5">
                        <mat-label>Lios</mat-label>
                        <input #inputRef4 matInput placeholder="Lios" [(ngModel)]="valueLios" (keypress)="texto.onKeyPressAll($event)" (click)="inputRef4.select()"
                            (valueChange)="asignar('valueLios', $event)">
                    </mat-form-field>
                </div>
            </div>
        </div>

        <mat-divider></mat-divider>

        <div style="direction: rtl;">
            <button class="button_success dft_mr_top_15" mat-raised-button (click)="onIngresarLios()" style="margin-right: 10px;" [disabled]="valueObservacionLios == ''"
                [mat-dialog-close]>
                Guardar
                <mat-icon color="_bg_success">check</mat-icon>
            </button>

            <button class="btn_primary dft_mr_top_15" mat-raised-button [mat-dialog-close] style="margin-right: 10px;">
                Cerrar
                <mat-icon class="close-icon" color="warn">close</mat-icon>
            </button>
        </div>
    `,
    styleUrls: ['./documentos-lios.component.scss']
  })

export class seleccionDocumentosLios implements OnInit {

    //--------------------------Variables y Constructor--------------------------//

    loadin: boolean = false
    columnas: any = {...this.tabla.columnas}
    listaDocumentoLios: any = []
    valueObservacionLios: String = ''
    valueCajas: any = 0
    valueNeveras: any = 0
    valueBolsas: any = 0
    valueLios: any = 0
    opened_: boolean;

    constructor(public dialogRef: MatDialogRef<BuscarRemisiones>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private comunicacionesService:ComunicacionesService,
        private pdService: planillasDespachoService,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public texto: Texto,
        public dialog: NgDialogAnimationService,
    ) { }


    //---------------------------------Funciones---------------------------------//

    ngOnInit(): void {
        this.inicializarTabla()
        this.listaDocumentoLios = []
        this.listaDocumentoLios = this.data.documentos
        this.tabla.resizeTable(300)
    }

    async asignar(campo:string, $event){
        this[campo] = $event
    }

    validarLios():boolean{

        var cantidadCajas = parseInt(this.valueCajas)
        var cantidadLios = parseInt(this.valueLios)
        var cantidadNeveras = parseInt(this.valueNeveras)
        var cantidadBolsas = parseInt(this.valueBolsas)

        if (isNaN(cantidadCajas) || isNaN(cantidadLios) || isNaN(cantidadNeveras) || isNaN(cantidadBolsas) || cantidadLios === 0 || cantidadCajas < 0 || cantidadNeveras < 0
                || cantidadBolsas < 0 || (cantidadCajas === 0 && cantidadNeveras === 0 && cantidadBolsas === 0)) {
            return false;
        }else if (!isNaN(cantidadCajas) && !isNaN(cantidadLios) &&
                ((cantidadCajas > 0 && cantidadLios > cantidadCajas) || (cantidadNeveras > 0 && cantidadLios > cantidadNeveras) || (cantidadBolsas > 0 && cantidadLios > cantidadBolsas))){
            return false
        }

        return true
    }

    async onIngresarLios(){

        if (!this.validarLios()) {
            let totalCajas = 0;
            let totalNeveras = 0;
            let totalBolsas = 0;

            this.listaDocumentoLios.forEach(element => {
                totalCajas += parseInt(element.cantidad_cajas);
                totalNeveras += element.cantidad_neveras;
                totalBolsas += element.cantidad_bolsas;
            });

            let valores = [
                { nombre: 'Cajas', valor: totalCajas },
                { nombre: 'Neveras', valor: totalNeveras },
                { nombre: 'Bolsas', valor: totalBolsas }
            ];
            
            valores = valores.filter(val => val.valor > 0);

            // Encontrar el objeto con el valor mínimo entre los valores mayores a cero
            let minimo = valores.reduce((min, current) => {
                return (current.valor < min.valor) ? current : min;
            }, valores[0]);

            if (parseInt(this.valueLios) <= minimo.valor) {
                // console.log(`El valor actual de 'Líos' es ${valorLios} y es válido. El valor máximo permitido es ${minimo.valor}.`);
                this._snackBar.open('El número de cajas, neveras o bolsas es diferente al auditado.\n Nro cajas auditadas: '+totalCajas+'\n, Nro Neveras auditadas: '+totalNeveras+ ', Nro Bolsas auditadas: '+ totalBolsas, 'e')
                return
            } else {
                this._snackBar.open(`El valor actual de 'Líos' es ${this.valueLios}, que excede el máximo permitido de ${minimo.valor}. Debe ser igual o menor a ${minimo.valor}.`, 'e')
                return
            }

        }

        if (this.data.tipo == 4) {
            await this.modificarLio()
            // this.dialogRef.close(true)
        }else{
            await this.crearLio()
            // this.dialogRef.close(true)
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
            {name: '', width: 1},
            {name: 'Documento Bodega', prop: 'descripcion', width: 0},
        ];
        this.columnas.cols = columns;
    }


    //---------------------------------Servicios---------------------------------//

    async modificarLio(){
        this.pdService.comunicacionesService.showLoader()
        let obj = {
            documentos: this.listaDocumentoLios,
            totalCaja: this.valueCajas,
            cantidadLios: this.valueLios,
            cantidadNeveras: this.valueNeveras,
            cantidadBolsas: this.valueBolsas,
            numeroGuia: this.data.numGuia,
            observacion: this.valueObservacionLios,
            temperatura: parseInt(this.valueNeveras) > 0 ? '3.2' : '0'
        }

        let result = await this.pdService.post('modificarLioDocumento',obj)
        this.pdService.comunicacionesService.hideLoader()
        if(this._snackBar.valError(result)) return []
        return result.payload
    }

    async crearLio(){
        
        let totalCajas = 0;
        let totalNeveras = 0;
        let totalBolsas = 0;

        this.listaDocumentoLios.forEach(element => {
            totalCajas += parseInt(element.cantidad_cajas);
            totalNeveras += element.cantidad_neveras;
            totalBolsas += element.cantidad_bolsas;
        });
        
        if (totalCajas !== parseInt(this.valueCajas) || totalNeveras !== parseInt(this.valueNeveras) || totalBolsas !== parseInt(this.valueBolsas)) {
            this._snackBar.open('El número de cajas, neveras o bolsas es diferente al auditado.\n Nro cajas auditadas: '+totalCajas+'\n, Nro Neveras auditadas: '+totalNeveras+ ', Nro Bolsas auditadas: '+ totalBolsas, 'e')
            return
        }

        this.pdService.comunicacionesService.showLoader()
        let obj = {
            documentos: this.listaDocumentoLios,
            totalCaja: this.valueCajas,
            cantidadLios: this.valueLios,
            cantidadNeveras: this.valueNeveras,
            cantidadBolsas: this.valueBolsas,
            numeroGuia: this.data.numGuia,
            observacion: this.valueObservacionLios,
            temperatura: parseInt(this.valueNeveras) > 0 ? '3.2' : '0'
        }
        
        let result = await this.pdService.post('gestionarLios',obj)
        this.pdService.comunicacionesService.hideLoader()
        if(this._snackBar.valError(result)) return []
        this._snackBar.open('Se creo correctamente')
        return result.payload
    }

}