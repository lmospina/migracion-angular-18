import { Component, Inject, OnInit } from '@angular/core';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service'
// import ComunicacionesService from 'src/app/services/comunicaciones.service';
import { planillasDespachoService } from 'src/app/services/planillasDespacho/planillasDespacho.service'
import { MAT_DIALOG_DATA, MatDialogRef, MatDialog} from '@angular/material/dialog';
import { GestionarPlanillasComponent } from '../gestionar-planillas.component'
import { BuscarRemisiones } from './../buscarRemisiones/buscar-remisiones.component'
import Tabla from '../../../../helpers_g/tabla';
import Texto from '../../../../helpers_g/texto';
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';
import { modificarRemision } from '../modificarRemision/modificar-remision.component'

@Component({
  selector: 'app-generar-plantilla',
  templateUrl: './generar-plantilla.component.html',
  styleUrls: ['../gestionar-planillas.component.scss']
})
export class GenerarPlantilla implements OnInit {

    //--------------------------Variables y Constructor--------------------------//
    ESTADO_DEPACHADA: string = '2';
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
    fechaPlantilla: String = ''
    listaDocEliminar: any = []
    totalCajas: number = 0
    totalNeveras: number = 0
    totalBolsas: number = 0

    constructor(public dialogRef: MatDialogRef<GestionarPlanillasComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        // private comunicacionesService:ComunicacionesService,
        private pdService: planillasDespachoService,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public texto: Texto,
        public dialog: MatDialog,
    ) { }


    //---------------------------------Funciones---------------------------------//

    async ngOnInit(): Promise<void> {
        this.numeroPlantilla = this.data.guiaId
        console.log('this.data :::::::::::::::::::::', this.data);
        
        await this.listarTransportadoras('')
        await this.plantillaEstado()
        
        if (this.data.modificar) {
            this.valueTransportadora = this.listaTransportadoras.find(item => item.id == this.data.row.transportadora_id)
            this.valueTipoGuia = this.listaTipoGuia.find(item => item.descripcion == this.data.row.tipo_planilla)
            this.valueObservacion = this.data.row.observacion
            this.valueConductor = this.data.row.nombre_conductor
            this.valueNumPlaca = this.data.row.numero_placa_externo
            if (this.data.estadoPlantilla == '2') {
                this.fechaPlantilla = this.data.row.fecha_despacho                
            }else if (this.data.estadoPlantilla == '1'){
                this.fechaPlantilla = this.data.fechaFinal
            }
        }else {
            this.fechaPlantilla = this.data.fechaFinal            
        }
        this.subscribeOpenedMenu()
        this.inicializarTabla();
        this.buscarProductos()
        this.tabla.resizeTable(600);
    }

    async asignar(campo:string, $event){
        this[campo] = $event
        if(campo == 'check'){
            if ($event.check) {
              this.listaDocEliminar.push($event)
            }else{
                let index = this.listaDocEliminar.findIndex(obj => obj.id_aprobacion_planillas == $event.id_aprobacion_planillas)
                if (index !== -1) {
                    this.listaDocEliminar.splice(index, 1);
                }
            }
        }else if(campo == 'valueTransportadora'){
            if ($event.placa) {
                this.valueNumPlaca = $event.placa
            }else{
                this.valueNumPlaca = undefined
            }
        }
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
            terminoBusquda: this.filtroBusqueda,
            page: this.paginaActual,
            pageSize: this.page.limit
        }

        await this.consultarDocumentosPlanillaDespacho(obj)
    }

    async modificarRemision(row){
        const dialogRef = this.dialog.open(modificarRemision,{
            data: row,
            maxWidth: '80vw',
            maxHeight: '30vh',
            width: '100%',
            height: '100%',
            disableClose: true,
        })
    
        dialogRef.afterClosed().subscribe(async result => {
            this.buscarProductos()
        })
    }

    async buscarRemisiones(){
        let valida = await this.validaButton(true)
        if (!valida) {
            let obj = {
                numero_guia: this.numeroPlantilla,
                transportador_id: this.valueTransportadora.id,
                nombre_conductor: this.valueConductor?.toUpperCase(),
                observacion: this.valueObservacion,
                numero_guia_externo: this.valueNumGuia,
                numero_placa_externo: this.valueNumPlaca?.toUpperCase(),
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
                console.log("result buscarRemisiones ------------------------ ", result);
                
                if (Object.keys(result).length > 0) {
                    this.numeroPlantilla = result.idPlantilla
                    this.buscarProductos()
                }else{
                    this.buscarProductos()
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


    eliminarDocumento(mensaje: string, url: string){
        console.log('this.listaDocPlantillaDespacho ::::::::', this.listaDocPlantillaDespacho);
        
        const dialogRef = this.dialog.open(DialogConfirmarComponent, {
            data: {title: 'Mensaje del Sistema', mensaje: mensaje +  ' : ' + this.listaDocPlantillaDespacho.filter(item => item.check === true).map(item => item.prefijo + '-' + item.numero).join(', ')},
        });

        dialogRef.afterClosed().subscribe(async result => {
            if(result === true){
                await this.eliminarDocumentoPlanilla(url)
            }
        })
    }

    async eliminarDocumentoPlanilla(url: string){
        this.pdService.comunicacionesService.showLoader()
        let obj = {
            planilla_id: this.numeroPlantilla,
            documentos: this.listaDocPlantillaDespacho.filter(item => item.check === true)
        }
        let result = await this.pdService.post(url, obj)
        this.pdService.comunicacionesService.hideLoader()
        await this.buscarProductos()
        if(this._snackBar.valError(result)) return []
        this._snackBar.open('Documentos eliminados Correctamente', 's')
    }

    async generarReporte(){
        await this.reportePlanillaDespacho()
    }
    
    async despachar(){
        const dialogRef = this.dialog.open(DialogConfirmarComponent, {
            data: {title: 'Mensaje del Sistema', mensaje: '¿Desea despachar la Guía No '+ this.numeroPlantilla + ' ?'},
        });

        dialogRef.afterClosed().subscribe(async result => {
            if(result === true){
                await this.despacharPlanilla()
                // this.dialogRef.close()
            }
        })
    }

    //-----------------------------------Tabla-----------------------------------//

    subscribeOpenedMenu(){
        this.pdService.comunicacionesService.opened_.subscribe(opened_ => {
          this.opened_ = opened_;
          this.tabla.resizeTable(600);
        })
    }
    
    inicializarTabla() {
        let width = 150;
        let columns:any = []

        if (this.listaDocPlantillaDespacho.length > 0) {
            if (this.listaDocPlantillaDespacho[0].descripcion_destinoc != null && this.listaDocPlantillaDespacho[0].descripcion_destinoc != '') {
                console.log("entra aqui descripcion_destinoc ---------------- ");
                // documento.set_tercero(data.descripcion_destinoc);
                columns = [
                    {name: 'Cliente', prop: 'descripcion_destinoc', width: 300},
                    {name: 'Documento', prop: 'descripcion', width: 200},
                    {name: 'Cant. Cajas', prop: 'cantidad_cajas', width: 1},
                    {name: 'Cant. Neveras', prop: 'cantidad_neveras', width: 1},
                    {name: 'Cant. Bolsas', prop: 'cantidad_bolsas', width: 1},
                    {name: 'Temp. Neveras', prop: 'temperatura_neveras', width: 1},
                    {name: 'Opciones', width: 1},
                    {name: '', width: 1},
                ];
            }else{
                // documento.set_tercero(data.descripcion_destino);
                console.log("entra aqui descripcion_destino else ---------------- ");
                columns = [
                    {name: 'Cliente', prop: 'descripcion_destino', width: 300},
                    {name: 'Documento', prop: 'descripcion', width: 200},
                    {name: 'Cant. Cajas', prop: 'cantidad_cajas', width: 1},
                    {name: 'Cant. Neveras', prop: 'cantidad_neveras', width: 1},
                    {name: 'Cant. Bolsas', prop: 'cantidad_bolsas', width: 1},
                    {name: 'Temp. Neveras', prop: 'temperatura_neveras', width: 1},
                    {name: 'Opciones', width: 1},
                    {name: '', width: 1},
                ];
            }            
        }
        else{
            console.log("entra aqui descripcion_destino else else ---------------- ");
            columns = [
                {name: 'Cliente', prop: 'descripcion_destino', width: 300},
                {name: 'Documento', prop: 'descripcion', width: 200},
                {name: 'Cant. Cajas', prop: 'cantidad_cajas', width: 1},
                {name: 'Cant. Neveras', prop: 'cantidad_neveras', width: 1},
                {name: 'Cant. Bolsas', prop: 'cantidad_bolsas', width: 1},
                {name: 'Temp. Neveras', prop: 'temperatura_neveras', width: 1},
                {name: 'Opciones', width: 1},
                {name: '', width: 1},
            ];
        }

        this.columnas.cols = columns;
    }


    //---------------------------------Servicios---------------------------------//

    async listarTransportadoras(obj){
        let result = await this.pdService.get('listarTransportadoras', {obj})
        if(this._snackBar.valError(result)) return []
        result.payload.forEach(element => {
            if (element.placa == null || element.placa == '') {
            }else{
                element.descripcion += ' ('+element.placa+')'
            }
        })
        return this.listaTransportadoras = result.payload
    }

    async consultarDocumentosPlanillaDespacho(obj){
        this.totalCajas = 0;
        this.totalNeveras = 0;
        this.totalBolsas = 0;
        this.loading = true;
        let result = await this.pdService.get('consultarDocumentosPlanillaDespacho', obj)
        this.loading = false;
        if(this._snackBar.valError(result)) return []
        if (result.payload.length > 0) {
            result.payload.forEach(element => {
                element.descripcion = element.prefijo + '-' + element.numero + ' ( No. Pedido ' + element.numero_pedido + ' )'
                element.check = false
                this.totalCajas += element.cantidad_cajas
                this.totalNeveras += element.cantidad_neveras
                this.totalBolsas += element.cantidad_bolsas

                if (element.descripcion_destinoc === '' || element.descripcion_destinoc === null || element.descripcion_destinoc === undefined) {
                    element.descripcion_destinoc = element.descripcion_destino
                    element.direccion_destinoc = element.direccion_destino 
                }
            });

        }
        this.listaDocPlantillaDespacho = result.payload
        this.inicializarTabla()
        this.tabla.resizeTable(600);
        return this.listaDocPlantillaDespacho
    }


    async reportePlanillaDespacho(){
        this.pdService.comunicacionesService.showLoader();
        let result = await this.pdService.post('reportePlanillaDespacho', {planilla_id: this.numeroPlantilla})
        this.pdService.comunicacionesService.hideLoader();
        if(this._snackBar.valError(result)) return []
        // var response_pdf = result.payload.namePdf.replace('.pdf', '.pdf')
        let namePdf = '../../../../assets/documents_generated/generals/' + result.payload.namePdf
        window.open(namePdf, '_blank')
    }

    async despacharPlanilla(){

        if (this.listaDocPlantillaDespacho.length <= 0) {
            this._snackBar.open('No se puede despachar si no se a seleccionado ningun documento', 'e')
            return
        }else{
            this.pdService.comunicacionesService.showLoader();
            let result = await this.pdService.post('despacharPlanilla', {planilla_id: this.numeroPlantilla, transportador_id: this.valueTransportadora.id})
            this.pdService.comunicacionesService.hideLoader();
            if(this._snackBar.valError(result)) return []
            this._snackBar.open('Planilla despachada correctamente')
        }

    }

    async modificarPlanilla(){
        this.pdService.comunicacionesService.showLoader();
        let obj = {
            transportador_id: this.valueTransportadora.id,
            nombre_conductor: this.valueConductor?.toUpperCase(),
            observacion: this.valueObservacion,
            numero_guia_externo: this.valueNumGuia,
            numero_placa_externo: this.valueNumPlaca?.toUpperCase(),
            tipo_planilla: this.valueTipoGuia.value,
            numeroPlanilla: this.numeroPlantilla
        }
        let result = await this.pdService.post('modificarPlanilla', obj)
        this.pdService.comunicacionesService.hideLoader();
        if(this._snackBar.valError(result)) return []
        this._snackBar.open('Planilla Actualizada correctamente')
    }

    inhabilitarCampos(){
        return this.data.modificar && this.data.estadoPlantilla == this.ESTADO_DEPACHADA;
    }

    // var parametros = {
    //     //        pais_id: args.planillas_despachos.pais_id,
    //     //        departamento_id: args.planillas_despachos.departamento_id,
    //     //        ciudad_id: args.planillas_despachos.ciudad_id,
    //             transportador_id: args.planillas_despachos.transportador_id,
    //             nombre_conductor: args.planillas_despachos.nombre_conductor,
    //             observacion: args.planillas_despachos.observacion,
    //             numero_guia_externo: args.planillas_despachos.numero_guia_externo,
    //             numero_placa_externo: args.planillas_despachos.numero_placa_externo,
    //             tipo_planilla: args.planillas_despachos.tipo_planilla,
    //             numeroPlanilla: args.planillas_despachos.numeroPlanilla,
    //             usuario_id: req.session.user.usuario_id
    // };
}