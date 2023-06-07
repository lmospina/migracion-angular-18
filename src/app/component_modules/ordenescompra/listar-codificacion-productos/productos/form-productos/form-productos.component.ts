import { Component, Inject, OnInit } from "@angular/core";
import { Router } from '@angular/router';
import Tabla from '../../../../../helpers_g/tabla';
import { CodificacionProductosService } from '../../../../../services/ordenescompra/codificacion-productos/codificacionProductos.service'
import { SnackBarService } from '../../../../../services/snackBar/snack-bar.service';
import  ComunicacionesService  from '../../../../../services/comunicaciones.service';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import  { NgDialogAnimationService }  from '../../../../../services/dialog.service';
import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import {STEPPER_GLOBAL_OPTIONS} from '@angular/cdk/stepper';
import { MatSelect } from "@angular/material/select";
import { MatStepper } from '@angular/material/stepper';


@Component({
    selector: 'app-form-productos',
    templateUrl: './form-productos.component.html',
    styleUrls: ['./form-productos.component.scss'],
    providers: [
        {
          provide: STEPPER_GLOBAL_OPTIONS,
          useValue: {showError: true},
        },
    ],
})

export class FormProductos implements OnInit {

    isLinear = false;
    firstFormGroup: FormGroup
    secondFormGroup: FormGroup
    thirdFormGroup: FormGroup
    grupoP: any
    claseP: any
    subClaseP: any
    listaPaises: any
    valuePaises: any
    item_evalucionVisual ={
        productoPos: {evaluacion_visual_id: 1, sw_cumple: false},
        codSisdis: {evaluacion_visual_id: 2, sw_cumple: false},
        manejoLuz: {evaluacion_visual_id: 3, sw_cumple: false},
        liquidoElectrolitos: {evaluacion_visual_id: 4, sw_cumple: false},
        usoControlado: {evaluacion_visual_id: 5, sw_cumple: false},
        antibiotico: {evaluacion_visual_id: 6, sw_cumple: false},
        refrigerado: {evaluacion_visual_id: 7, sw_cumple: false},
        alimentoParental: {evaluacion_visual_id: 8, sw_cumple: false},
        alimentoEnteral: {evaluacion_visual_id: 9, sw_cumple: false},
        farmacoVigilancia: {evaluacion_visual_id: 10, sw_cumple: false},
        nivelesAtencion: {evaluacion_visual_id: 11, niveles: {nivel1: false, nivel2: false, nivel3: false, nivel4: false}},
        generico: {evaluacion_visual_id: 12, sw_cumple: false},
        ventaDirecta: {evaluacion_visual_id: 13, sw_cumple: false},
        regulado: {evaluacion_visual_id: 14, sw_cumple: false},
        liquidosElectro: {evaluacion_visual_id: 15, sw_cumple: false},
    }
    listaFabricante: any
    valueFabricante: any
    listaPerfilTera: any
    valuePerfilTera: any
    listaGruposCP: any
    valueGruposCP: any
    listaClases: any
    valueClases: any
    listaSubclases: any
    valueSubClases: any
    listaEstadoInvima: any
    valueEstadoInvima: any
    listaConsecutivo: any = {consecutivo_id: ''}
    consecutivo: any = ''
    codProducto: any = ''
    fechaVenRInvima: any
    listaTitularRI: any
    valueTitularRI: any
    listaCodigoUNSCP: any
    valueCodigoUNSCP: any
    listaTiposRiesgos: any = [
        {id: 1, descripcion: 'N/A', dscrp: 'Caso medicamentos y otro tipos de productos'},
        {id: 2, descripcion: 'Clase I', dscrp: 'Son aquellos dispositivos medicos de bajo riesgo, sujetos a controles generales, no destinados para proteger o mantener la vida o para un uso de importancia especial en la prevencion del deterioro de la salud humana y que no representan un riesgo potencial no razonable de enfermedad o lesion.'},
        {id: 3, descripcion: 'Clase IIa', dscrp: 'Son los dispositivos medicos de riesgo moderado, sujetos a controles especiales en la fase de fabricacion para demostrar su seguridad y efectividad.'},
        {id: 4, descripcion: 'Clase Ilb', dscrp: 'Son los dispositivos medicos de riesgo alto, sujetos a controles especiales en el diseño y fabricacion para demostrar su seguridad y efectividad.'},
        {id: 5, descripcion: 'Clase III', dscrp: 'Son los dispositivos medicos de muy alto riesgo sujetos a controles especiales, destinados a proteger o mantener la vida o para un uso de importancia sustancial en la prevencion del deterioro de la salud humana, o si su uso presenta un riesgo potencial de enfermedad o lesion.'},
    ]
    valueTiposRiesgos: any
    listaTipoProducto: any
    valueTipoProducto: any
    listaCodAdminPres: any = [
        {id: 1, descripcion: 1},
        {id: 2, descripcion: 2},
        {id: 3, descripcion: 3},
        {id: 4, descripcion: 4}
    ]
    valueCodAdminPres: any
    listaTrtmientosEspc: any
    valueTrtmientosEspc: any
    nivelesAtencion = this._formBuilder.group({
        nivel1: false,
        nivel2: false,
        nivel3: false,
        nivel4: false,
    });
    nivelesUso = this._formBuilder.group({
        hospitalario: false,
        especial: false,
        general: false,
        control: false,
    });
    selectedViasAdmin: any[]
    viasAdministracion: any[]
    listaViasAdministracion: any[]

    constructor(private router: Router,
        public tabla: Tabla,
        private CPService: CodificacionProductosService,
        private _snackBar: SnackBarService,
        private comunicacionesService:ComunicacionesService,
        public dialog: NgDialogAnimationService,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private _formBuilder: FormBuilder
    ){}

    async ngOnInit() {

        // ESTADO 0 => CREAR, 1 => MODIFICAR

        console.log("Esto es una prueba para ver que hay aqui ------------------ ", this.data);
        await this.listarGrupos()
        await this.listarPaises()
        await this.listarFabricante()
        await this.listarTipoProducto()
        await this.listarTratamientosEspci()
        

        if (this.data.estado == 1) {
            this.grupoP =  this.data.producto.grupo_id + ' ' + this.data.producto.grupo
            this.claseP = this.data.producto.clase_id + ' ' + this.data.producto.clase
            this.subClaseP = this.data.producto.subclase_id + ' ' + this.data.producto.subclase
            this.valuePaises = {id: this.data.producto.tipo_pais_id, descripcion: this.data.producto.pais}
            this.valueFabricante = {id: this.data.producto.clase_id, descripcion: this.data.producto.clase}
            // this.valuePerfilTera = this.listaPerfilTera.filter(perfil => perfil.id == this.data.producto.cod_anatofarmacologico)
            console.log("this.valuePerfilTera ------------------------ ", this.valuePerfilTera);
            

            this.firstFormGroup = new FormGroup({
                grupo: new FormControl({value: this.data.producto.grupo_id + ' ' + this.data.producto.grupo, disabled: true, }),
                clase: new FormControl({value: this.data.producto.clase_id + ' ' + this.data.producto.clase, disabled: true }),
                subclase: new FormControl({value: this.data.producto.subclase_id + ' ' + this.data.producto.subclase, disabled: true }),
                consecutivo: new FormControl({value: this.data.producto.producto_id, disabled: true }),
                codProducto: new FormControl({value: this.data.producto.codigo_producto, disabled: false }),
                descripcion: new FormControl({value: this.data.producto.descripcion, disabled: false }),
                descripcion_abrv: new FormControl({value: this.data.producto.descripcion, disabled: false }),
                dci: new FormControl({value: this.data.producto.subclase + ' ' + this.data.producto.presentacion, disabled: false }),
                codBarras: new FormControl({value: this.data.producto.codigo_barras, disabled: false }),
                fabricante: new FormControl({value: this.data.producto.clase, disabled: false }),
                presentacion: new FormControl({value: this.data.producto.presentacion, disabled: false }),
                presentacionComercial: new FormControl({value: this.data.producto.presentacion_comercial, disabled: false }),
                codMensaje: new FormControl({value: '0 Sin Mensaje', disabled: false }),
                codMinDefensa: new FormControl({value: '0', disabled: false }),
                iva: new FormControl({value: '%', disabled: false }),
                cantBlister: new FormControl({value: '', disabled: false }),
                diasPrevVenci: new FormControl({value: '', disabled: false }),
            })
        }else if (this.data.estado == 0) {
            this.grupoP = ''
            this.claseP = ''

            this.firstFormGroup = new FormGroup({        
                grupo: new FormControl({value: '', disabled: true, }, Validators.required),        
                clase: new FormControl({value: '', disabled: true }, Validators.required),
                subclase: new FormControl({value: '', disabled: true }, Validators.required),
                consecutivo: new FormControl({value: this.listaConsecutivo.consecutivo_id, disabled: false }, Validators.required),
                codProducto: new FormControl({value: '', disabled: false }, Validators.required),
                descripcion: new FormControl({value: '', disabled: false }, Validators.required),
                descripcion_abrv: new FormControl({value: '', disabled: false }, Validators.required),
                dci: new FormControl({value: '', disabled: false }, Validators.required),
                codBarras: new FormControl({value: '', disabled: false }, Validators.required),
                fabricante: new FormControl({value: '', disabled: false }, Validators.required),
                presentacion: new FormControl({value: '', disabled: false }, Validators.required),
                presentacionComercial: new FormControl({value: '', disabled: false }, Validators.required),
                codMensaje: new FormControl({value: '', disabled: false }, Validators.required),
                codMinDefensa: new FormControl({value: '', disabled: false }, Validators.required),
                iva: new FormControl({value: '', disabled: false }, Validators.required),
                cantBlister: new FormControl({value: '', disabled: false }, Validators.required),
                diasPrevVenci: new FormControl({value: '', disabled: false }, Validators.required),
            })
        }

        
    }

    async nextStep(){
        await this.listarPerfilTerapeutico()
        await this.listarEstadoInvima()
        await this.listarTitularInvima()
        await this.listarViasAdministracion()
        await this.listarCUNSCP()

        console.log("nextStep ------------------------- ", this.valueGruposCP);        
        
        if (this.data.estado == 0) {
            this.secondFormGroup = new FormGroup({
                grupo: new FormControl({value: this.valueGruposCP != undefined ? this.valueGruposCP.descripcion : '', disabled: true }),
                clase: new FormControl({value: this.valueClases != undefined ? this.valueClases.descripcion : '', disabled: true }),
                subclase: new FormControl({value: this.valueSubClases != undefined ? this.valueSubClases.descripcion : '', disabled: true }),
                consecutivo: new FormControl({value: this.consecutivo, disabled: true }),
                codProducto: new FormControl({value: this.codProducto, disabled: true }),
                descripcion: new FormControl({value: '', disabled: true }),
                presentacionComercial: new FormControl({value: '', disabled: false }),
                principioActivo: new FormControl({value: '', disabled: false }),
                concentracion: new FormControl({value: '', disabled: false }),
                codConcentracion: new FormControl({value: '', disabled: false }),
                acuerdoPos: new FormControl({value: '', disabled: false }),
                ripsNoPos: new FormControl({value: '', disabled: false }),
                codIum: new FormControl({value: '', disabled: false }),
                codSISDIS: new FormControl({value: '', disabled: false }),
                regInvima: new FormControl({value: '', disabled: false }),
                codFofo: new FormControl({value: '', disabled: false }),
                descripcion_abrv: new FormControl({value: '', disabled: false }),
                codCum: new FormControl({value: '', disabled: false }),
                perfilTerapeutico: new FormControl({value: '', disabled: false }),
                // codUNSPSC: new FormControl({value: '', disabled: false }),
            })
        }else if (this.data.estado == 1) {
            this.secondFormGroup = new FormGroup({
                grupo: new FormControl({value: this.grupoP, disabled: true }),
                clase: new FormControl({value: this.claseP, disabled: true }),
                subclase: new FormControl({value: this.subClaseP, disabled: true }),
                consecutivo: new FormControl({value: this.consecutivo, disabled: true }),
                codProducto: new FormControl({value: this.codProducto, disabled: true }),
                descripcion: new FormControl({value: '', disabled: true }),
                presentacionComercial: new FormControl({value: '', disabled: false }),
                principioActivo: new FormControl({value: '', disabled: false }),
                concentracion: new FormControl({value: '', disabled: false }),
                codConcentracion: new FormControl({value: '', disabled: false }),
                acuerdoPos: new FormControl({value: '', disabled: false }),
                ripsNoPos: new FormControl({value: '', disabled: false }),
                codIum: new FormControl({value: '', disabled: false }),
                codSISDIS: new FormControl({value: '', disabled: false }),
                regInvima: new FormControl({value: '', disabled: false }),
                codFofo: new FormControl({value: '', disabled: false }),
                codCum: new FormControl({value: '', disabled: false }),
                perfilTerapeutico: new FormControl({value: '', disabled: false }),
                // codUNSPSC: new FormControl({value: '', disabled: false }),
            })
        }
        
    }

    selectAll(select: MatSelect, values, array) {
        select.value = values;
        array = values;
        console.log(this.selectedViasAdmin); // selectedYears is still undefined
    }
    
    deselectAll(select: MatSelect) {
        this.selectedViasAdmin = [];
        select.value = [];
    }

    equals(objOne, objTwo) {
        if (typeof objOne !== 'undefined' && typeof objTwo !== 'undefined') {
          return objOne.id === objTwo.id;
        }
    }

    async listarPaises(){
        const response = await this.CPService.get('listarPaises', {})
        if(this._snackBar.valError(response)) return;
        this.listaPaises = response.payload
    }

    async listarFabricante(){
        const response = await this.CPService.get('listarFabricante', {})
        if(this._snackBar.valError(response)) return;
        this.listaFabricante = response.payload
    }

    async listarPerfilTerapeutico(){
        const response = await this.CPService.get('listarPerfilTerapeutico', {})
        if(this._snackBar.valError(response)) return;
        this.listaPerfilTera = response.payload
    }

    async listarEstadoInvima(){
        const response = await this.CPService.get('listarEstadoInvima', {})
        if(this._snackBar.valError(response)) return;
        this.listaEstadoInvima = response.payload
    }
    
    async listarTitularInvima(){
        const response = await this.CPService.get('listarTitularInvima', {})
        if(this._snackBar.valError(response)) return;
        this.listaTitularRI = response.payload
    }
    
    async listarTipoProducto(){
        const response = await this.CPService.get('listarTipoProducto', {})
        if(this._snackBar.valError(response)) return;
        this.listaTipoProducto = response.payload
    }
    
    async listarTratamientosEspci(){
        const response = await this.CPService.get('listarTratamientosEspci', {})
        if(this._snackBar.valError(response)) return;
        this.listaTrtmientosEspc = response.payload
    }
    
    async listarCUNSCP(){ //Lista codificacion bienes y servicios
        const response = await this.CPService.get('listarCUNSCP', {})
        if(this._snackBar.valError(response)) return;
        this.listaCodigoUNSCP = response.payload
    }
    
    
    async listarViasAdministracion(){
        let obj = {
            codProducto: this.codProducto
        }
        
        const response = await this.CPService.get('listarViasAdministracion', obj)
        if(this._snackBar.valError(response)) return;
        this.viasAdministracion = response.payload
    }

    async listarGrupos(){
        const response = await this.CPService.get('listarGrupos', {})
        if(this._snackBar.valError(response)) return;
        this.listaGruposCP = response.payload
    }
    
    async listarClases(){
        const response = await this.CPService.get('listarClases', this.valueGruposCP)
        if(this._snackBar.valError(response)) return;
        this.listaClases = response.payload        
    }

    async listarSubClases(){
        let obj = {
            grupo_id: this.valueGruposCP.grupo_id,
            clase_id: this.valueClases.clase_id
        }

        const response = await this.CPService.get('listarSubClases', obj)
        if(this._snackBar.valError(response)) return;
        this.listaSubclases = response.payload
    }

    async listarConsecutivo(){
        let obj = {
            grupoId: this.valueGruposCP.grupo_id,
            claseId: this.valueClases.clase_id,
            subClaseId: this.valueSubClases.subclase_id
        }

        const response = await this.CPService.get('listarConsecutivoProducto', obj)
        if(this._snackBar.valError(response)) return;
        this.listaConsecutivo = response.payload
        this.consecutivo = this.listaConsecutivo[0].consecutivo_id        
        this.codProducto = this.valueGruposCP.grupo_id + this.valueClases.clase_id + this.valueSubClases.subclase_id + this.consecutivo
    }
        
    async asignar(campo:string, $event){
        this[campo] = $event;        
        if (campo == 'valueGruposCP') {
            await this.listarClases()
        }else if (campo == 'valueClases'){
            await this.listarSubClases()
        }else if (campo == 'valueSubClases'){
            await this.listarConsecutivo()
        }
    }

    evaluacion_Visual(index, valor){
        
        if (index == 'nivelesAtencion') {
            this.item_evalucionVisual[index].niveles.nivel1 = false
            this.item_evalucionVisual[index].niveles.nivel2 = false
            this.item_evalucionVisual[index].niveles.nivel3 = false
            this.item_evalucionVisual[index].niveles.nivel4 = false

            this.item_evalucionVisual[index].niveles[valor] = this.item_evalucionVisual[index].niveles[valor] == false ? true : false
            console.log("esto es una prueba de la seleccion ------------------------- ", this.item_evalucionVisual.nivelesAtencion.niveles);        
        }else {
            this.item_evalucionVisual[index].sw_cumple = valor;    
            console.log("this.item_evalucionVisual >>------------------ ", this.item_evalucionVisual.codSisdis.sw_cumple);
        }
    }

    

    finalizarStep(){
        console.log("esto es una prueba ---------------- ");
        
    }

}