import { Component, Inject, OnInit } from "@angular/core";
import { Router } from '@angular/router';
import Tabla from '../../../../../helpers_g/tabla';
import { CodificacionProductosService } from '../../../../../services/ordenescompra/codificacion-productos/codificacionProductos.service'
import { SnackBarService } from '../../../../../services/snackBar/snack-bar.service';
import  ComunicacionesService  from '../../../../../services/comunicaciones.service';
import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog';
import  { NgDialogAnimationService }  from '../../../../../services/dialog.service';
import { FormProductos } from '../form-productos/form-productos.component'
import { FormControl, FormGroup } from "@angular/forms";

@Component({
    selector: 'app-form-creacion',
    templateUrl: './form-creacion.component.html',
    styleUrls: ['./form-creacion.component.scss']
})

export class FormCreacion implements OnInit {

    validacionPermisos: any = JSON.parse(localStorage.getItem('usuario')).modulosJson.codificacion_productos.opciones

    constructor(private router: Router,
        public tabla: Tabla,
        private CPService: CodificacionProductosService,
        private _snackBar: SnackBarService,
        private comunicacionesService:ComunicacionesService,
        public dialog: MatDialog,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ){}

    async ngOnInit() {}

    grupo(obj){
        const dialogRef = this.dialog.open(crearGrupo, {
            data: obj,
            maxWidth: '80vw',
            maxHeight: '95vh',
            height: '100%',
            width: '100%',});
        dialogRef.afterClosed().subscribe(async result => { })
    }

    clase(obj){
        const dialogRef = this.dialog.open(crearClase, {
            data: obj,
            maxWidth: '80vw',
            maxHeight: '95vh',
            height: '100%',
            width: '100%',});
        dialogRef.afterClosed().subscribe(async result => { })
    }

    subclaseMolecula(obj){
        const dialogRef = this.dialog.open(crearSubclaseMolecula, {
            data: obj,
            maxWidth: '80vw',
            maxHeight: '95vh',
            height: '100%',
            width: '100%',});
        dialogRef.afterClosed().subscribe(async result => { })
    }

    subclaseInsumo(obj){
        const dialogRef = this.dialog.open(crearSubclaseInsumo, {
            data: obj,
            maxWidth: '80vw',
            maxHeight: '95vh',
            height: '100%',
            width: '100%',});
        dialogRef.afterClosed().subscribe(async result => { })
    }

    crearProducto(obj){
        let data = {
            obj: obj,
            estado: 0
        }
        const dialogRef = this.dialog.open(FormProductos, {
            data: data,
            maxWidth: '85vw',
            maxHeight: '85vh',
            height: '100%',
            width: '100%',});
        dialogRef.afterClosed().subscribe(async result => { })
    }

}


// ------------------------ GRUPO ------------------------

@Component({
    selector: 'app-form-creacion-grupo',
    templateUrl: './form-creacion-grupo.component.html',
    styleUrls: ['./form-creacion.component.scss']
})

export class crearGrupo implements OnInit {

    listaGrupos: any
    gruposColumns: any = {cols: [], allColumns: [] }
    codigoGrupo: any
    nombreGrupo: any
    tipoProducto: any
    productoSeleccionado: any
    validacionPermisos: any = JSON.parse(localStorage.getItem('usuario')).modulosJson.codificacion_productos.opciones

    codGrupo:any
    descrGrupo:any

    constructor(private router: Router,
        public tabla: Tabla,
        private CPService: CodificacionProductosService,
        private _snackBar: SnackBarService,
        private comunicacionesService:ComunicacionesService,
        public dialog: MatDialog,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ){}

    async ngOnInit() {
        this.buscar()
    }

    onRadioButtonChange(event) {
        this.productoSeleccionado = event.value
    }

    async listarGrupos(){
        let obj = {
            grupoId: this.codGrupo,
            descripcion: this.descrGrupo
        }

        const response = await this.CPService.get('listarGruposClasificacion', obj)
        if(this._snackBar.valError(response)) return;
        this.listaGrupos = response.payload
    }

    async buscar(){
        this.listarGrupos()
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

    inicializarTabla() {
        let columns:any = [
            {name: 'CODIGO', prop: 'grupo_id', width: 50},
            {name: 'NOMBRE DEL GRUPO', prop: 'descripcion', width: 300},
            {name: 'MEDICAMENTOS', prop: 'sw_medicamento', width: 100},
            // {name: 'ASIGNAR CLASES', width: 70},
            {name: 'MOD', width: 50},
            {name: 'SUPR', prop: 'estado', width: 50},
        ];
        this.gruposColumns.cols = columns;
        this.gruposColumns.allColumns = columns;
    }

    async crear(){
        if (this.codigoGrupo == '' || this.codigoGrupo == undefined) {
            this._snackBar.open('El campo codigo del grupo es obligatorio','e')
        }else{
            if (this.nombreGrupo == '' || this.nombreGrupo == undefined) {
                this._snackBar.open('El campo nombre del grupo es obligatorio','e')
            }else{
                if (this.productoSeleccionado == '' || this.productoSeleccionado == undefined) {
                    this._snackBar.open('la seleccion del tipo es obligatoria','e')
                }else{
                    let obj = {
                        grupoId: this.codigoGrupo.toUpperCase(),
                        descripcion: this.nombreGrupo.toUpperCase(),
                        tipoProducto: this.productoSeleccionado
                    }

                    const response = await this.CPService.get('validaGrupo', obj)
                    if(this._snackBar.valError(response)) return;
                    if (response.error == false) {
                        const response = await this.CPService.post('insertGrupo', obj)
                        console.log("pruebas -------------------- ", response);
                        if(this._snackBar.valError(response)) return;
                        if (response.error == false) {
                            this._snackBar.open('Se creo el grupo correctamentemente', 's')
                            this.codigoGrupo = null
                            this.nombreGrupo = null
                        }
                    }
                    

                }
            }
        }
    }

    async opciones(opc, obj){
        if (opc == 1){
            const dialogRef = this.dialog.open(opcionesGrupo, {
                data: obj,
                maxWidth: '30vw',
                maxHeight: '50vh',
                height: '100%',
                width: '100%',});
            dialogRef.afterClosed().subscribe(async result => { 
                this.buscar()
            })            
        }else if (opc == 2){
            this.eliminar(obj)
        }
    }

    async eliminar(obj){        
        const response = await this.CPService.post('eliminarGrupo', obj)
        if(this._snackBar.valError(response)) return;
        if (response.error == false) {
            this._snackBar.open('Se elimino correctamente el grupo', 's')
            this.codGrupo = ''
            this.descrGrupo = ''
            this.buscar()
        }
    }
}


// ------------------------ CLASE ------------------------

@Component({
    selector: 'app-form-creacion-clase',
    templateUrl: './form-creacion-clase.component.html',
    styleUrls: ['./form-creacion.component.scss']
})

export class crearClase implements OnInit {

    listaPaises: any
    valuePaises: any
    valueLaboratorios: any
    listaLaboratorios: any
    claseLaboratorio: any = {cols: [], allColumns: [] }
    validacionPermisos: any = JSON.parse(localStorage.getItem('usuario')).modulosJson.codificacion_productos.opciones

    codLaboratorio: any
    nombreLaboratorio: any
    direccionLaboratorio: any
    telefonoLaboratorio: any

    nombreLabB: any
    codigoLabB: any

    validacionFabricante: any

    constructor(private router: Router,
        public tabla: Tabla,
        private CPService: CodificacionProductosService,
        private _snackBar: SnackBarService,
        private comunicacionesService:ComunicacionesService,
        public dialog: MatDialog,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ){}

    async ngOnInit() {
        this.listarPaises()
        await this.listarLaboratoriosClase()
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

    async listarPaises(){
        const response = await this.CPService.get('listarPaises', {})
        if(this._snackBar.valError(response)) return;
        this.listaPaises = response.payload
    }

    asignar(model: string, event: any) {
        this[model] = event;
    }

    async listarLaboratoriosClase(){
        let obj = {
            laboratorioId: this.codigoLabB,
            descripcion: this.nombreLabB
        }

        const response = await this.CPService.get('listarLaboratoriosClase', obj)
        if(this._snackBar.valError(response)) return;
        this.listaLaboratorios = response.payload
    }

    inicializarTabla() {
        let columns:any = [
            {name: 'ID', prop: 'laboratorio_id', width: 50},
            {name: 'LABORATORIO', prop: 'descripcion', width: 300},
            {name: 'DIRECCION', prop: 'direccion', width: 150},
            {name: 'TELEFONO', prop: 'telefono', width: 70},
            {name: 'PAIS', prop: 'pais', width: 100},
            {name: 'OP', prop: 'estado', width: 50},
            {name: 'MOD', width: 50},
            {name: 'FABR', width: 50},
        ];
        this.claseLaboratorio.cols = columns;
        this.claseLaboratorio.allColumns = columns;
    }

    async buscar(){
        this.listarLaboratoriosClase()
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

    async crear(){
        if (this.codLaboratorio == '' || this.codLaboratorio == undefined) {
            this._snackBar.open('El campo codigo laboratorio es obligatorio', 'e')
        }else{
            if (this.nombreLaboratorio == '' || this.nombreLaboratorio == undefined) {
                this._snackBar.open('El campo nombre laboratorio es obligatorio', 'e')
            }else{
                if (this.direccionLaboratorio == '' || this.direccionLaboratorio == undefined) {
                    this._snackBar.open('El campo direccion laboratorio es obligatorio', 'e')
                }else{
                    if (this.telefonoLaboratorio == '' || this.telefonoLaboratorio == undefined) {
                        this._snackBar.open('El campo telefono laboratorio es obligatorio', 'e')
                    }else{
                        if (this.valuePaises == '' || this.valuePaises == undefined) {
                            this._snackBar.open('El campo pais es obligatorio', 'e')
                        }else{                            
                            let obj = {
                                laboratorioId: this.codLaboratorio.toUpperCase(),
                                descripcion: this.nombreLaboratorio.toUpperCase(),
                                direccion: this.direccionLaboratorio.toUpperCase(),
                                telefono: this.telefonoLaboratorio,
                                paisId: this.valuePaises.id,
                                estado: 1
                            }

                            const response = await this.CPService.get('validaLaboratorio', obj)
                            if(this._snackBar.valError(response)) return;
                            if (response.error == false) {
                                const response = await this.CPService.post('insertLaboratorio', obj)
                                if(this._snackBar.valError(response)) return;
                                if (response.error == false) {
                                    this._snackBar.open('Se creo el Laboratorio correctamentemente', 's')
                                    this.codLaboratorio = null
                                    this.nombreLaboratorio = null
                                    this.direccionLaboratorio = null
                                    this.telefonoLaboratorio = null
                                    this.valuePaises = null
                                }        
                            }
                            
                        }
                    }
                }
            }
        }
    }

    async opciones(opc, obj){
        if (opc == 1) {
            let estado
            if (obj.estado == '0') {
                estado = '1'
            }else if (obj.estado == '1'){
                estado = '0'
            }
            this.updateEstado(obj, estado)
        }else if (opc == 2){
            const dialogRef = this.dialog.open(opcionesClase, {
                data: {obj, opc},
                maxWidth: '40vw',
                maxHeight: '50vh',
                height: '100%',
                width: '100%',});
            dialogRef.afterClosed().subscribe(async result => { 
                this.buscar()
            })
        }else if (opc == 3){
            await this.validarFabricante(obj, opc)
        }
    }

    async updateEstado(obj, estado){
        let obj1 = {
            codigoId: obj.laboratorio_id,
            estado: estado
        }

        const response = await this.CPService.post('actualizaEstadoLaboratorio', obj1)
        if(this._snackBar.valError(response)) return;
        if (response.error == false) {
            this._snackBar.open('Se actualizo el estado del laboratorio correctamentemente', 's')
            this.buscar()
        }
    }

    async validarFabricante(obj: any, opc: any){
        const response = await this.CPService.get('validarFabricante',{nombreLab: obj.descripcion})
        if(this._snackBar.valError(response)) return;
        console.log("------------------ ", response);
        
        const dialogRef = this.dialog.open(opcionesClase, {
            data: {obj, opc,},
            maxWidth: '40vw',
            maxHeight: '50vh',
            height: '100%',
            width: '100%',});
        dialogRef.afterClosed().subscribe(async result => { 
            this.buscar()
        })
    }
}


// ------------------------ SUBCLASE MOLECULA ------------------------

@Component({
    selector: 'app-form-creacion-subclase',
    templateUrl: './form-creacion-subclase.component.html',
    styleUrls: ['./form-creacion.component.scss']
})

export class crearSubclaseMolecula implements OnInit {

    codigoMolecula: any
    nombreMolecula: any

    nombreMol: any
    codigoMol: any
    listaSubclaseMolecula: any
    subClaseMolecula: any = {cols: [], allColumns: [] }
    validacionPermisos: any = JSON.parse(localStorage.getItem('usuario')).modulosJson.codificacion_productos.opciones

    constructor(private router: Router,
        public tabla: Tabla,
        private CPService: CodificacionProductosService,
        private _snackBar: SnackBarService,
        private comunicacionesService:ComunicacionesService,
        public dialog: MatDialog,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ){}

    async ngOnInit() {
        await this.listarMoleculaSubClase()
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

    asignar(model: string, event: any) {
        this[model] = event;
    }

    async listarMoleculaSubClase(){        
        let obj = {
            moleculaId: this.codigoMol,
            descripcion: this.nombreMol
        }        
        const response = await this.CPService.get('listarMoleculaSubclase', obj)
        if(this._snackBar.valError(response)) return;
        this.listaSubclaseMolecula = response.payload
    }

    inicializarTabla() {
        let columns:any = [
            {name: 'CODIGO', prop: 'molecula_id', width: 50},
            {name: 'NOMBRE', prop: 'descripcion', width: 300},
            {name: 'MOD', width: 50},
            {name: 'OP', prop: 'estado', width: 50}
        ];
        this.subClaseMolecula.cols = columns;
        this.subClaseMolecula.allColumns = columns;
    }

    async buscar(){
        this.listarMoleculaSubClase()
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

    async opciones(opc, obj){
        if (opc == 1) {
            const dialogRef = this.dialog.open(opcionesSubclaseMol, {
                data: obj,
                maxWidth: '30vw',
                maxHeight: '40vh',
                height: '100%',
                width: '100%',});
            dialogRef.afterClosed().subscribe(async result => { 
                this.buscar()
            })            
        }else if (opc == 2){
            let estado
            if (obj.estado == '0') {
                estado = '1'
            }else if (obj.estado == '1'){
                estado = '0'
            }
            this.updateEstado(obj, estado)
        }
    }

    async crear(){
        if (this.codigoMolecula == '' || this.codigoMolecula == undefined) {
            this._snackBar.open('El campo codigo molecula es obligatorio' , 'e')
        }else{
            if (this.nombreMolecula == '' || this.nombreMolecula == undefined) {
                this._snackBar.open('El campo descripcion molecula es obligatorio', 'e')
            }else{
                let obj = {
                    moleculaId: this.codigoMolecula.toUpperCase(),
                    descripcion: this.nombreMolecula.toUpperCase()
                }

                const response = await this.CPService.get('validaSubClaseMolecula', obj)
                if(this._snackBar.valError(response)) return;
                if (response.error == false) {
                    const response = await this.CPService.post('insertSubclaseMolecula', obj)
                    if(this._snackBar.valError(response)) return;
                    console.log("response ----------------- ", response);
                    
                    if (response.error == false) {                        
                        this._snackBar.open('Se creo la molecula correctamentemente', 's')
                        this.codigoMolecula = null
                        this.nombreMolecula = null                        
                    }
                }
        
            }
        }
    }

    async updateEstado(obj, estado){
        let obj1 = {
            codigoId: obj.molecula_id,
            tipoDato: '1',
            estado: estado
        }

        const response = await this.CPService.post('actualizaEstadoSubclase', obj1)
        if(this._snackBar.valError(response)) return;
        if (response.error == false) {
            this._snackBar.open('Se actualizo el estado de la molecula correctamentemente', 's')
            this.buscar()
        }
    }
}


// ------------------------ SUBCLASE INSUMOS ------------------------

@Component({
    selector: 'app-form-creacion-insumo',
    templateUrl: './form-creacion-insumo.component.html',
    styleUrls: ['./form-creacion.component.scss']
})

export class crearSubclaseInsumo implements OnInit {

    codigoInsumo: any
    nombreInsumo: any

    nombreInsu: any
    codigoInsu: any
    listaSubclaseInsumo: any
    subClaseInsumo: any = {cols: [], allColumns: [] }
    validacionPermisos: any = JSON.parse(localStorage.getItem('usuario')).modulosJson.codificacion_productos.opciones

    constructor(private router: Router,
        public tabla: Tabla,
        private CPService: CodificacionProductosService,
        private _snackBar: SnackBarService,
        private comunicacionesService:ComunicacionesService,
        public dialog: MatDialog,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ){}

    async ngOnInit() {
        await this.listarInsumoSubClase()
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

    asignar(model: string, event: any) {
        this[model] = event;
    }

    async listarInsumoSubClase(){
                        
                let obj = {
                    insumoId: this.codigoInsu,
                    descripcion: this.nombreInsu
                }
        
                const response = await this.CPService.get('listarInsumosSubclase', obj)
                if(this._snackBar.valError(response)) return;
                this.listaSubclaseInsumo = response.payload
            
        
    }

    inicializarTabla() {
        let columns:any = [
            {name: 'CODIGO', prop: 'molecula_id', width: 50},
            {name: 'NOMBRE', prop: 'descripcion', width: 300},
            {name: 'CONCENTRACION', prop: 'concentracion', width: 150},
            {name: 'U. MEDIDA', prop: 'unidad_medida_medicamento_id', width: 150},
            {name: 'MOD', width: 50},
            {name: 'OP', prop: 'estado', width: 50}
        ];
        this.subClaseInsumo.cols = columns;
        this.subClaseInsumo.allColumns = columns;
    }

    async buscar(){
        this.listarInsumoSubClase()
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

    async opciones(opc, obj){
        if (opc == 1) {
            const dialogRef = this.dialog.open(opcionesSubclaseIns, {
                data: obj,
                maxWidth: '30vw',
                maxHeight: '40vh',
                height: '100%',
                width: '100%',});
            dialogRef.afterClosed().subscribe(async result => { 
                this.buscar()
            })            
        }else if (opc == 2){
            let estado
            if (obj.estado == '0') {
                estado = '1'
            }else if (obj.estado == '1'){
                estado = '0'
            }
            this.updateEstado(obj, estado)
        }
    }

    async crear(){
        if (this.codigoInsumo == '' || this.codigoInsumo == undefined) {
            this._snackBar.open('El campo codigo insumo es obligatorio', 'e')
        }else{
            if (this.nombreInsumo == '' || this.nombreInsumo == undefined) {
                this._snackBar.open('El campo descripcion insumo es obligatorio', 'e')
            }else{
                let obj = {
                    moleculaId: this.codigoInsumo.toUpperCase(),
                    descripcion: this.nombreInsumo.toUpperCase()
                }

                const response = await this.CPService.get('validaSubClaseMolecula', obj)
                if(this._snackBar.valError(response)) return;
                if (response.error == false) {                    
                    const response = await this.CPService.post('insertSubclaseInsumo', obj)
                    if(this._snackBar.valError(response)) return;
                    if (response.error == false) {
                        this._snackBar.open('Se creo el insumo correctamentemente', 's')
                        this.codigoInsumo = null
                        this.nombreInsumo = null
                    }
                }
        
            }
        }
    }

    async updateEstado(obj, estado){
        let obj1 = {
            codigoId: obj.molecula_id,
            tipoDato: '0',
            estado: estado
        }

        const response = await this.CPService.post('actualizaEstadoSubclase', obj1)
        if(this._snackBar.valError(response)) return;
        if (response.error == false) {
            this._snackBar.open('Se actualizo el estado del insumo correctamentemente', 's')
            this.buscar()
        }
    }
    
}



// ------------------------------------------------------


@Component({
    selector: 'app-form-opciones-clase',
    templateUrl: './form-opciones-clase.component.html',
    styleUrls: ['./form-creacion.component.scss']
})

export class opcionesClase implements OnInit {

    firstFormGroup: FormGroup
    listaPaises: any
    valuePaises: any
    listaIdFabricante: any
    valueIdFabricante: any

    validacionPermisos: any = JSON.parse(localStorage.getItem('usuario')).modulosJson.codificacion_productos.opciones

    constructor(private router: Router,
        public tabla: Tabla,
        private CPService: CodificacionProductosService,
        private _snackBar: SnackBarService,
        private comunicacionesService:ComunicacionesService,
        public dialog: MatDialogRef<opcionesClase>,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ){}

    async ngOnInit() {
        console.log("this.data ---------------------- " ,this.data.opc);

        await this.listarPaises()        
        this.valuePaises = {id: this.data.obj.tipo_pais_id, descripcion: this.data.obj.pais}

        if (this.data.opc == 2) {
    
            this.firstFormGroup = new FormGroup({
                codLab: new FormControl({value: this.data.obj.laboratorio_id, disabled: true }),
                nombreLab: new FormControl({value: this.data.obj.descripcion, disabled: !this.validacionPermisos.sw_crear_modificar_codificacion_productos }),
                direccion: new FormControl({value: this.data.obj.direccion, disabled: !this.validacionPermisos.sw_crear_modificar_codificacion_productos }),
                telefono: new FormControl({value: this.data.obj.telefono, disabled: !this.validacionPermisos.sw_crear_modificar_codificacion_productos })
            })
            
        }else if (this.data.opc == 3) {
            await this.listarIdFabricante()

            this.firstFormGroup = new FormGroup({
                codFab: new FormControl({value: this.listaIdFabricante[0].id, disabled: true }),
                nombreFab: new FormControl({value: this.data.obj.descripcion, disabled: !this.validacionPermisos.sw_crear_modificar_codificacion_productos }),
                regInvima: new FormControl({value: '', disabled: !this.validacionPermisos.sw_crear_modificar_codificacion_productos })
            })
        }
    }

    asignar(model: string, event: any) {
        this[model] = event;
    }

    async listarPaises(){
        const response = await this.CPService.get('listarPaises', {})
        if(this._snackBar.valError(response)) return;
        this.listaPaises = response.payload
    }

    async listarIdFabricante(){
        const response = await this.CPService.get('listarIdFabricante', {})
        if(this._snackBar.valError(response)) return;
        this.listaIdFabricante = response.payload
    }

    async updateAndInsert(){

        if (this.data.opc == 2) {            
            if (this.firstFormGroup.value.nombreLab == '') {
                this._snackBar.open('El campo Nombre Laboratorio no puede quedar vacio', 'e')
            }else if (this.firstFormGroup.value.direccion == '') {
                this._snackBar.open('El campo Nombre Direccion no puede quedar vacio', 'e')
            }else if (this.firstFormGroup.value.telefono == '') {
                this._snackBar.open('El campo Nombre Telefono no puede quedar vacio', 'e')
            }else{
                let obj = {
                    laboratorioId: this.data.obj.laboratorio_id,
                    descripcion: this.firstFormGroup.value.nombreLab.toUpperCase(),
                    direccion: this.firstFormGroup.value.direccion.toUpperCase(),
                    telefono: this.firstFormGroup.value.telefono.toUpperCase(),
                    paisId: this.valuePaises.id
                }
                
                const response = await this.CPService.post('actualizaClaseLaboratorio', obj)
                if(this._snackBar.valError(response)) return;
                if (response.error == false) {
                    this._snackBar.open('Se actualizo correctamente el Laboratorio', 's')
                    this.dialog.close();
                }
            }

        }else if (this.data.opc == 3){
            let obj = {
                fabricanteId: this.listaIdFabricante[0].id,
                descripcion: this.firstFormGroup.value.nombreFab.toUpperCase(),
                regInvima: this.firstFormGroup.value.regInvima.toUpperCase(),
                paisId: this.valuePaises.id              
            }
            const response = await this.CPService.post('insertFabricante', obj)
            if(this._snackBar.valError(response)) return;
            if (response.error == false) {
                this._snackBar.open('Se agrego el fabricante correctamentemente', 's')
            }
        }
    }

    validarCamposRequeridos() {

        if (this.validacionPermisos.sw_crear_modificar_codificacion_productos) {
            if (this.data.opc == 3) {
                if (this.firstFormGroup?.value.regInvima.trim() === '') {
                    return false;
                }  
            }                      
            return true;
        }
        return true;
    }


    actualizarEstadoBoton() {
        return !this.validarCamposRequeridos();
    }
    
}


// ------------------------------------------------------


@Component({
    selector: 'app-form-opciones-subclase-mol',
    templateUrl: './form-opciones-subclase-mol.component.html',
    styleUrls: ['./form-creacion.component.scss']
})

export class opcionesSubclaseMol implements OnInit {

    firstFormGroup: FormGroup
    secondFormGroup: FormGroup
    thirdFormGroup: FormGroup

    validacionPermisos: any = JSON.parse(localStorage.getItem('usuario')).modulosJson.codificacion_productos.opciones

    constructor(private router: Router,
        public tabla: Tabla,
        private CPService: CodificacionProductosService,
        private _snackBar: SnackBarService,
        private comunicacionesService:ComunicacionesService,
        public dialog: MatDialogRef<opcionesSubclaseMol>,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ){}

    async ngOnInit() {
        this.firstFormGroup = new FormGroup({
            codMol: new FormControl({value: this.data.molecula_id, disabled: true }),
            nombreMol: new FormControl({value: this.data.descripcion, disabled: !this.validacionPermisos.sw_crear_modificar_codificacion_productos })
        })
    }

    asignar(model: string, event: any) {
        this[model] = event;
    }

    async update(){

        if (this.firstFormGroup.value.nombreMol == '') {
            this._snackBar.open('El campo Nombre de molecula no puede quedar vacio', 'e')
        }else{
            let obj = {
                moleculaId: this.data.molecula_id,
                descripcion: this.firstFormGroup.value.nombreMol.toUpperCase(),
                moleculaIdOld: this.data.molecula_id
            }

            const response = await this.CPService.post('actualizaSubcalseMolecula', obj)
            if(this._snackBar.valError(response)) return;
            if (response.error == false) {
                this._snackBar.open('Se actualizo correctamente Molecula', 's')
                this.dialog.close();
            }
        }
    }
}


// ------------------------------------------------------


@Component({
    selector: 'app-form-opciones-grupo',
    templateUrl: './form-opciones-grupo.component.html',
    styleUrls: ['./form-creacion.component.scss']
})

export class opcionesGrupo implements OnInit {

    firstFormGroup: FormGroup
    tipoProducto: any

    validacionPermisos: any = JSON.parse(localStorage.getItem('usuario')).modulosJson.codificacion_productos.opciones

    constructor(private router: Router,
        public tabla: Tabla,
        private CPService: CodificacionProductosService,
        private _snackBar: SnackBarService,
        private comunicacionesService:ComunicacionesService,
        public dialog: MatDialogRef<opcionesGrupo>,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ){}

    async ngOnInit() {

        console.log("this.data------------------------------- ", this.data)

        this.tipoProducto = {value: this.data.sw_medicamento}

        this.firstFormGroup = new FormGroup({
            codGrupo: new FormControl({value: this.data.grupo_id, disabled: true }),
            nombreGrupo: new FormControl({value: this.data.descripcion, disabled: !this.validacionPermisos.sw_crear_modificar_codificacion_productos }),
            select: new FormControl({value: this.data.descripcion, disabled: !this.validacionPermisos.sw_crear_modificar_codificacion_productos }),
        })
    }

    asignar(model: string, event: any) {
        this[model] = event;
    }

    async update(){
        
        if (this.firstFormGroup.value.nombreGrupo == '') {
            this._snackBar.open('El campo Nombre de grupo no puede quedar vacio', 'e')
        }else{
            let obj = {
                grupoId: this.data.grupo_id,
                descripcion: this.firstFormGroup.value.nombreGrupo.toUpperCase(),
            }
            

            const response = await this.CPService.post('actualizaGrupo', obj)
            if(this._snackBar.valError(response)) return;
            if (response.error == false) {
                this._snackBar.open('Se actualizo correctamente el grupo', 's')
                this.dialog.close();
            }
        }
    }

    

}


// ------------------------------------------------------


@Component({
    selector: 'app-form-opciones-subclase-insu',
    templateUrl: './form-opciones-subclase-insu.component.html',
    styleUrls: ['./form-creacion.component.scss']
})

export class opcionesSubclaseIns implements OnInit {

    firstFormGroup: FormGroup
    secondFormGroup: FormGroup
    thirdFormGroup: FormGroup

    validacionPermisos: any = JSON.parse(localStorage.getItem('usuario')).modulosJson.codificacion_productos.opciones

    constructor(private router: Router,
        public tabla: Tabla,
        private CPService: CodificacionProductosService,
        private _snackBar: SnackBarService,
        private comunicacionesService:ComunicacionesService,
        public dialog: MatDialogRef<opcionesSubclaseIns>,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ){}

    async ngOnInit() {

        console.log("this.data------------------------------- ", this.data)

        this.firstFormGroup = new FormGroup({
            codInsu: new FormControl({value: this.data.molecula_id, disabled: true }),
            nombreInsu: new FormControl({value: this.data.descripcion, disabled: !this.validacionPermisos.sw_crear_modificar_codificacion_productos })
        })
    }

    asignar(model: string, event: any) {
        this[model] = event;
    }

    async update(){
        if (this.firstFormGroup.value.nombreInsu == '') {
            this._snackBar.open('El campo Nombre tipo de insumo no puede quedar vacio', 'e')
        }else{
            let obj = {
                insumoId: this.data.molecula_id,
                descripcion: this.firstFormGroup.value.nombreInsu.toUpperCase(),
                insumoIdOld: this.data.molecula_id
            }
            

            const response = await this.CPService.post('actualizaSubcalseInsumos', obj)
            if(this._snackBar.valError(response)) return;
            if (response.error == false) {
                this._snackBar.open('Se actualizo correctamente subclase Insumo', 's')
                this.dialog.close();
            }
        }
    }
}