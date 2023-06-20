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
    producto: any //Esta variable es para guardar los datos del producto seleccionado
    grupoP: any
    claseP: any
    subClaseP: any
    listaPaises: any
    valuePaises: any
    item_evalucionVisual ={
        productoPos: {evaluacion_visual_id: 1, sw_cumple: false, value: ''},
        codSisdis: {evaluacion_visual_id: 2, sw_cumple: false, value: ''},
        manejoLuz: {evaluacion_visual_id: 3, sw_cumple: false, value: ''},
        liquidoElectrolitos: {evaluacion_visual_id: 4, sw_cumple: false, value: ''},
        usoControlado: {evaluacion_visual_id: 5, sw_cumple: false, value: ''},
        antibiotico: {evaluacion_visual_id: 6, sw_cumple: false, value: ''},
        refrigerado: {evaluacion_visual_id: 7, sw_cumple: false, value: ''},
        alimentoParental: {evaluacion_visual_id: 8, sw_cumple: false, value: ''},
        alimentoEnteral: {evaluacion_visual_id: 9, sw_cumple: false, value: ''},
        farmacoVigilancia: {evaluacion_visual_id: 10, sw_cumple: false, value: ''},
        nivelesAtencion: {evaluacion_visual_id: 11, niveles: {nivel1: false, value1: '', nivel2: false, value2: '', nivel3: false, value3: '', nivel4: false, value4: ''}},
        generico: {evaluacion_visual_id: 12, sw_cumple: false, value: ''},
        ventaDirecta: {evaluacion_visual_id: 13, sw_cumple: false, value: ''},
        regulado: {evaluacion_visual_id: 14, sw_cumple: false, value: ''},
        liquidosElectro: {evaluacion_visual_id: 15, sw_cumple: false, value: ''},
    }
    item_evaluacionNvlAtencion = {
        nivel1: {evaluacion_visual_id: 1, sw_cumple: false, value: ''},
        nivel2: {evaluacion_visual_id: 2, sw_cumple: false, value: ''},
        nivel3: {evaluacion_visual_id: 3, sw_cumple: false, value: ''},
        nivel4: {evaluacion_visual_id: 4, sw_cumple: false, value: ''}
    }
    item_evaluacionNvlUso = {
        Hospitalario: {evaluacion_visual_id: 1, sw_cumple: false, value: ''},
        Especialid: {evaluacion_visual_id: 2, sw_cumple: false, value: ''},
        Generales: {evaluacion_visual_id: 3, sw_cumple: false, value: ''},
        Control: {evaluacion_visual_id: 4, sw_cumple: false, value: ''}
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
    listaCodigoUNSCP: any[] = [];
    valueCodigoUNSCP: any
    listaTiposRiesg: any
    valueTiposRiesgos: any = {dscp: ''}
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
    selectedViasAdmin: any[]
    viasAdministracion: any[]
    listaViasAdministracion: any[]
    descripFarmacoVig: any
    nivelesAtencion: any
    nivelesUso: any
    config  = {ctrl: this};

    constructor(private router: Router,
        public tabla: Tabla,
        private CPService: CodificacionProductosService,
        private _snackBar: SnackBarService,
        private comunicacionesService:ComunicacionesService,
        public dialog: NgDialogAnimationService,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private _formBuilder: FormBuilder,
    ){}

    async ngOnInit() {

        // ESTADO 0 => CREAR, 1 => MODIFICAR
        await this.listarGrupos()
        await this.listarPaises()
        await this.listarFabricante()
        await this.listarTipoProducto()
        await this.listarTratamientosEspci()        

        if (this.data.estado == 1) {
            this.producto = this.data.producto
            this.nivelesAtencion = this.producto.nivelesAtencion
            this.nivelesUso = this.producto.nivelesUso
            this.grupoP =  this.producto.grupo_id + ' ' + this.producto.grupo
            this.claseP = this.producto.clase_id + ' ' + this.producto.clase
            this.subClaseP = this.producto.subclase_id + ' ' + this.producto.subclase
            this.valuePaises = {id: this.producto.tipo_pais_id, descripcion: this.producto.pais}
            this.valueFabricante = {id: this.producto.clase_id, descripcion: this.producto.clase}
            this.valueTipoProducto = this.listaTipoProducto.filter(tipoP => tipoP.id == this.producto.tipo_producto_id)[0]
            this.valueCodAdminPres = this.listaCodAdminPres.filter(codAdm => codAdm.id == this.producto.cod_adm_presenta)[0]
            this.valueTrtmientosEspc = this.listaTrtmientosEspc.filter(trataEspc => trataEspc.id == this.producto.tratamiento_id)[0]            
            this.descripFarmacoVig = this.producto.medicamentos[0].descripcion_alerta
            // this.item_evalucionVisual.productoPos.sw_cumple = this.producto.prod_pos == 1 ? true : false
            
            this.validaNivelAtencion()
            this.validaNivelUso()

            this.firstFormGroup = new FormGroup({
                grupo: new FormControl({value: this.producto.grupo_id + ' ' + this.producto.grupo, disabled: false, }),
                clase: new FormControl({value: this.producto.clase_id + ' ' + this.producto.clase, disabled: false }),
                subclase: new FormControl({value: this.producto.subclase_id + ' ' + this.producto.subclase, disabled: false }),
                consecutivo: new FormControl({value: this.producto.producto_id, disabled: true }),
                codProducto: new FormControl({value: this.producto.codigo_producto, disabled: false }),
                descripcion: new FormControl({value: this.producto.descripcion, disabled: false }),
                descripcion_abrv: new FormControl({value: this.producto.descripcion, disabled: false }),
                dci: new FormControl({value: this.producto.subclase + ' ' + this.producto.presentacion, disabled: false }),
                codBarras: new FormControl({value: this.producto.codigo_barras, disabled: false }),
                fabricante: new FormControl({value: this.producto.clase, disabled: false }),
                presentacion: new FormControl({value: this.producto.presentacion, disabled: false }),
                presentacionComercial: new FormControl({value: this.producto.presentacion_comercial, disabled: false }),
                codMensaje: new FormControl({value: this.producto.mensaje_id, disabled: false }),
                codMinDefensa: new FormControl({value: this.producto.codigo_mindefensa, disabled: false }),
                iva: new FormControl({value: this.producto.iva, disabled: false }),
                cantBlister: new FormControl({value: this.producto.cantidad_blister, disabled: false }),
                diasPrevVenci: new FormControl({value: this.producto.medicamentos[0].dias_previos_vencimiento, disabled: false }),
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
        await this.listaTiposRiesgos()
        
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
                precioReg: new FormControl({value: '', disabled: false })
                // codUNSPSC: new FormControl({value: '', disabled: false }),
            })
        }else if (this.data.estado == 1) {
            this.valueTiposRiesgos = this.listaTiposRiesg.filter(riesgo => riesgo.id == this.producto.tipo_riesgo_id)[0]
            this.valueTitularRI = this.listaTitularRI.filter(regInvima => regInvima.id == this.producto.titular_reginvima_id)[0]
            this.valueEstadoInvima = this.listaEstadoInvima.filter(estadoInvma => estadoInvma.id == this.producto.estado_invima)[0]
            this.valuePerfilTera = this.listaPerfilTera.filter(perfilTera => perfilTera.id == this.producto.cod_anatofarmacologico)[0]
            this.valueCodigoUNSCP = {id: this.producto.descripcion_unspsc.id, descripcion: this.producto.descripcion_unspsc.descripcion}
            
            this.producto.medicamentos[0].sw_farmacovigilancia == '1' ? this.item_evalucionVisual.farmacoVigilancia.sw_cumple = true : this.item_evalucionVisual.farmacoVigilancia.sw_cumple = false

            this.secondFormGroup = new FormGroup({
                grupo: new FormControl({value: this.grupoP, disabled: true }),
                clase: new FormControl({value: this.claseP, disabled: true }),
                subclase: new FormControl({value: this.subClaseP, disabled: true }),
                consecutivo: new FormControl({value: this.producto.producto_id, disabled: true }),
                codProducto: new FormControl({value: this.producto.codigo_producto, disabled: true }),
                descripcion: new FormControl({value: this.firstFormGroup.value.descripcion, disabled: true }),
                presentacionComercial: new FormControl({value: this.producto.presentacion_comercial, disabled: false }),
                principioActivo: new FormControl({value: this.producto.subclase_id+' - '+this.producto.subclase, disabled: false }),
                concentracion: new FormControl({value: this.producto.medicamentos[0].concentracion_forma_farmacologica, disabled: false }),
                codConcentracion: new FormControl({value: this.producto.medicamentos[0].cod_concentracion, disabled: false }),
                acuerdoPos: new FormControl({value: '0', disabled: !this.validacionPos()}),
                ripsNoPos: new FormControl({value: '0', disabled: this.validacionPos()}),
                codIum: new FormControl({value: this.producto.codigo_alterno, disabled: false }),
                codSISDIS: new FormControl({value: this.producto.codigo_sisdis, disabled: false }),
                regInvima: new FormControl({value: this.producto.codigo_invima, disabled: false }),
                codFofo: new FormControl({value: this.producto.codigo_fofo, disabled: false }),
                codCum: new FormControl({value: this.producto.codigo_cum, disabled: false }),
                perfilTerapeutico: new FormControl({value: '', disabled: false }),
                precioReg: new FormControl({value: '', disabled: false })
                // codUNSPSC: new FormControl({value: '', disabled: false }),
            })
        }
        
    }

    validacionPos(){
        this.item_evalucionVisual.productoPos.sw_cumple = this.producto.prod_pos == 1 ? true : false
        return this.item_evalucionVisual.productoPos.sw_cumple
    }

    validaNivelAtencion(){
        for (let index = 0; index < this.nivelesAtencion.length; index++) {
            const element = this.nivelesAtencion[index];
            this.item_evaluacionNvlAtencion['nivel'+element.nivel].value = element.nivel
            this.item_evaluacionNvlAtencion['nivel'+element.nivel].value == element.nivel ? this.item_evaluacionNvlAtencion['nivel'+element.nivel].sw_cumple = true : this.item_evaluacionNvlAtencion['nivel'+element.nivel].sw_cumple = false
        }
    }

    validaNivelUso(){
        for (let index = 0; index < this.nivelesUso.length; index++) {
            const element = this.nivelesUso[index];
            this.item_evaluacionNvlUso[element.descripcion].value = element.nivel_de_uso_id
            this.item_evaluacionNvlUso[element.descripcion].value == element.nivel_de_uso_id ? this.item_evaluacionNvlUso[element.descripcion].sw_cumple = true : this.item_evaluacionNvlUso[element.descripcion].sw_cumple = false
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

    async listaTiposRiesgos(){
        const response = await this.CPService.get('listaTiposRiesgos', {})
        if(this._snackBar.valError(response)) return;
        this.listaTiposRiesg = response.payload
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
    
    async listarCUNSCP(terminoBusqueda){ //Lista codificacion bienes y servicios
        const response = await this.CPService.get('listarCUNSCP', {terminoBusqueda})
        if(this._snackBar.valError(response)) return;
        this.listaCodigoUNSCP = response.payload
        return this.listaCodigoUNSCP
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

    evaluacion_Visual(index, valor, value){        
        if (index == 'nivelesAtencion') {
            this.item_evaluacionNvlAtencion[valor].sw_cumple = this.item_evaluacionNvlAtencion[valor].sw_cumple == false ? true : false
            this.item_evaluacionNvlAtencion[valor].value = value
        }else if(index == 'nivelesUso'){
            this.item_evaluacionNvlUso[valor].sw_cumple = this.item_evaluacionNvlUso[valor].sw_cumple == false ? true : false
            this.item_evaluacionNvlUso[valor].value = value
        }else {
            this.item_evalucionVisual[index].sw_cumple = valor;
            this.item_evalucionVisual[index].value = value;            
        }
    }

    finalizarStep(){
        console.log("esto es una prueba ---------------- ");        
    }

}