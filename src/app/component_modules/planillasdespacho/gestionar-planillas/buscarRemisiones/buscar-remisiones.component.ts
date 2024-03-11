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
    multipleDB: any = []
    listaClientes: any = []
    numPlantillaGenerada: any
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
                this.inicializarTablaDB();
                await this.listarCentrosUtilidadbodega('')
                this.tabla.resizeTable(100);
                return
            }else if (this.valueSeleccion.value == 1) {
                this.listaDocumentosBodegas = []
                this.inicializarTablaDB();
                await this.listarClientesCiudad('')
                this.tabla.resizeTable(100);
                return
            }else if(this.valueSeleccion.value == 2){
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
            console.log("valueSeleccionadoCF -------------------------- ", this.valueSeleccionadoCF);
            
            if (this.valueSeleccion.value == 0) {
                await this.documentosDespachosPorFarmacia(row, '')
            }else if (this.valueSeleccion.value == 1) {
                await this.documentosDespachosPorCliente(row, '')
            }else if(this.valueSeleccion.value == 2){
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
        console.log("adicionarDocBodega --------------------------- ", row);
        this.valueSeleccionadoDB = row
        let obj = {
            prefijo: row.prefijo,
            numero: row.numero,
            esPlanillas: true
        }
        
        let result = await this.consultarCantidadCajaNevera(obj)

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
        if (this.data.numero_guia == 0) {
            await this.generarPlanillaDespacho()
            
            await this.ingresarDocumentosPlantilla(obj)
        }
    }

    // that.gestionar_planilla_despacho = function (callback) {

    //     $scope.planilla.set_documento($scope.datos_view.documento_seleccionado);

    //     if ($scope.planilla.get_numero_guia() === 0) {

    //         that.generar_planilla_despacho(function (continuar) {

    //             if (continuar) {

    //                 that.ingresar_documentos_planilla(function (continuar) {

    //                     if (callback)
    //                         callback(continuar);
    //                 });
    //             } else {
    //                 if (callback)
    //                     callback(continuar);
    //             }
    //         });
    //     } else {
    //         that.ingresar_documentos_planilla(function (continuar) {
    //             if (callback)
    //                 callback(continuar);
    //         });
    //     }
    // };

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
            tipo: this.valueSeleccion.value
        }

        if (this.valueSeleccion.value == 2) {
            obj.tipo_id_tercero = row.cliente.tipo_id_tercero != ''? row.cliente.tipo_id_tercero : ''
            obj.tercero_id = row.cliente.tercero_id != ''? row.cliente.tercero_id : ''
            obj.empresa_cliente = row.cliente.empresa_id
            obj.centro_cliente = row.cliente.centro_utilidad_id
            obj.bodega_cliente = row.cliente.bodega
        }

        console.log("ingresarDocumentosPlantilla --------------------- ", obj);
        

        let result = await this.pdService.post('ingresarDocumentosPlanillaDespacho', obj)
        if(this._snackBar.valError(result)) return []
        return result.payload
    }

    
    // that.ingresar_documentos_planilla = function (callback) {

    //     var obj = {
    //         session: $scope.session,
    //         data: {
    //             planillas_despachos: {
    //                 planilla_id: $scope.planilla.get_numero_guia(),
    //                 empresa_id: $scope.planilla.get_documento().get_empresa_id(),
    //                 prefijo: $scope.planilla.get_documento().get_prefijo(),
    //                 numero: $scope.planilla.get_documento().get_numero(),
    //                 cantidad_cajas: $scope.planilla.get_documento().get_cantidad_cajas(),
    //                 cantidad_neveras: $scope.planilla.get_documento().get_cantidad_neveras(),
    //                 cantidad_bolsas: $scope.planilla.get_documento().get_cantidad_bolsas(),
    //                 temperatura_neveras: $scope.planilla.get_documento().get_cantidad_neveras() > 0 ? '3.2' : '', //$scope.planilla.get_documento().get_temperatura_neveras(),
    //                 observacion: $scope.planilla.get_documento().get_observacion(),
    //                 tipo_id_tercero: $scope.planilla.get_documento().get_tercero().tipo_id_tercero,
    //                 tercero_id: $scope.planilla.get_documento().get_tercero().tercero_id,
    //                 tipo: $scope.datos_view.opcion_predeterminada
    //             }
    //         }
    //     };

    //     if ($scope.datos_view.opcion_predeterminada === '2') {
    //         obj.data.planillas_despachos.empresa_cliente = $scope.planilla.get_documento().get_tercero().empresa_id;
    //         obj.data.planillas_despachos.centro_cliente = $scope.planilla.get_documento().get_tercero().centro_utilidad;
    //         obj.data.planillas_despachos.bodega_cliente = $scope.planilla.get_documento().get_tercero().codigo;
    //     }

    //     Request.realizarRequest(API.PLANILLAS.INGRESAR_DOCUMENTOS, "POST", obj, function (data) {

    //         AlertService.mostrarMensaje("warning", data.msj);

    //         if (data.status === 200) {
    //             $scope.planilla.set_documentos($scope.datos_view.documento_seleccionado);
    //             $scope.datos_view.documento_seleccionado = Documento.get();

    //             $scope.buscar_documentos_bodega($scope.datos_view.tercero_seleccionado);

    //             callback(true);
    //         } else {
    //             callback(false);
    //         }
    //     });

    // };

}