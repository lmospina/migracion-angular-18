import { Component, Inject, OnInit } from "@angular/core";
import { Router } from '@angular/router';
import Tabla from '../../../../../helpers_g/tabla';
import { CodificacionProductosService } from '../../../../../services/ordenescompra/codificacion-productos/codificacionProductos.service'
import { SnackBarService } from '../../../../../services/snackBar/snack-bar.service';
import  ComunicacionesService  from '../../../../../services/comunicaciones.service';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import  { NgDialogAnimationService }  from '../../../../../services/dialog.service';
import { FormBuilder, FormControl, FormGroup, } from "@angular/forms";
import {STEPPER_GLOBAL_OPTIONS} from '@angular/cdk/stepper';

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
    listaPaises: any
    valuePaises: any
    iten_evalucionVisual ={
        productoPos: {evaluacion_visual_id: 1, sw_cumple: true},
        codSisdis: {evaluacion_visual_id: 2, sw_cumple: true},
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
    listaConsecutivo: any = {consecutivo_id: ''}
    consecutivo: any = ''
    codProducto: any = ''

    constructor(private router: Router,
        public tabla: Tabla,
        private CPService: CodificacionProductosService,
        private _snackBar: SnackBarService,
        private comunicacionesService:ComunicacionesService,
        public dialog: NgDialogAnimationService,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ){}

    async ngOnInit() {

        console.log("Esto es una prueba para ver que hay aqui ------------------ ", this.data);
        await this.listarPaises()
        await this.listarFabricante()
        await this.listarPerfilTerapeutico()
        await this.listarGrupos()

        if (this.data.estado == 1) {
            this.grupoP =  this.data.producto.grupo_id + " " + this.data.producto.grupo
            this.claseP = this.data.producto.clase_id + " " + this.data.producto.clase
            this.valuePaises = {id: this.data.producto.tipo_pais_id, descripcion: this.data.producto.pais}
            this.valueFabricante = {id: this.data.producto.clase_id, descripcion: this.data.producto.clase}
            this.valuePerfilTera = this.listaPerfilTera.filter(perfil => perfil.id == this.data.producto.cod_anatofarmacologico)
            console.log("this.valuePerfilTera ------------------------ ", this.valuePerfilTera);
            

            this.firstFormGroup = new FormGroup({
                grupo: new FormControl({value: this.data.producto.grupo_id + " " + this.data.producto.grupo, disabled: true }),
                clase: new FormControl({value: this.data.producto.clase_id + " " + this.data.producto.clase, disabled: true }),
                subclase: new FormControl({value: this.data.producto.subclase_id + " " + this.data.producto.subclase, disabled: true }),
                consecutivo: new FormControl({value: this.data.producto.producto_id, disabled: true }),
                codProducto: new FormControl({value: this.data.producto.codigo_producto, disabled: true }),
                descripcion: new FormControl({value: this.data.producto.descripcion, disabled: false }),
                descripcion_abrv: new FormControl({value: this.data.producto.descripcion, disabled: false }),
                dci: new FormControl({value: this.data.producto.subclase + " " + this.data.producto.presentacion, disabled: false }),
                codCum: new FormControl({value: this.data.producto.codigo_cum, disabled: false }),
                codBarras: new FormControl({value: this.data.producto.codigo_barras, disabled: false }),
                fabricante: new FormControl({value: this.data.producto.clase, disabled: false }),
                acuerdoPos: new FormControl({value: "!No Existe Codigo", disabled: true }),
                ripsNoPos: new FormControl({value: "0", disabled: false }),
                codIum: new FormControl({value: "000000000000000", disabled: false }),
                presentacion: new FormControl({value: this.data.producto.presentacion, disabled: false }),
                presentacionComercial: new FormControl({value: this.data.producto.presentacion_comercial, disabled: false }),
                perfilTerapeutico: new FormControl({value: "ALIMENTOS-0001", disabled: false }),
                codUNSPSC: new FormControl({value: "Productos de nutricion entral-33692300-0", disabled: false }),
                codMensaje: new FormControl({value: "0 Sin Mensaje", disabled: false }),
                codMinDefensa: new FormControl({value: "0", disabled: false }),
            })
        }else if (this.data.estado == 0) {
            this.grupoP = ''
            this.claseP = ''
            // this.valuePaises = {id: this.data.producto.tipo_pais_id, descripcion: this.data.producto.pais}
            // this.valueFabricante = {id: this.data.producto.clase_id, descripcion: this.data.producto.clase}
            // this.valuePerfilTera = this.listaPerfilTera.filter(perfil => perfil.id == this.data.producto.cod_anatofarmacologico)            
            

            this.firstFormGroup = new FormGroup({
                // grupo: new FormControl({value: '', disabled: true }),
                clase: new FormControl({value: '', disabled: true }),
                subclase: new FormControl({value: '', disabled: true }),
                consecutivo: new FormControl({value: this.listaConsecutivo.consecutivo_id, disabled: true }),
                codProducto: new FormControl({value: '', disabled: true }),
                descripcion: new FormControl({value: '', disabled: false }),
                descripcion_abrv: new FormControl({value: '', disabled: false }),
                dci: new FormControl({value: '', disabled: false }),
                codCum: new FormControl({value: '', disabled: false }),
                codBarras: new FormControl({value: '', disabled: false }),
                fabricante: new FormControl({value: '', disabled: false }),
                acuerdoPos: new FormControl({value: '', disabled: true }),
                ripsNoPos: new FormControl({value: '', disabled: false }),
                codIum: new FormControl({value: '', disabled: false }),
                presentacion: new FormControl({value: '', disabled: false }),
                presentacionComercial: new FormControl({value: '', disabled: false }),
                perfilTerapeutico: new FormControl({value: '', disabled: false }),
                codUNSPSC: new FormControl({value: '', disabled: false }),
                codMensaje: new FormControl({value: '', disabled: false }),
                codMinDefensa: new FormControl({value: '', disabled: false }),
            })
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

        console.log("Consecutivo ----------------- ", this.consecutivo, " ----------------------- ", this.listaConsecutivo);
        
    }
    

    async asignar(campo: string, $event: any) {
        this[campo] = $event;
        console.log("this[model] ----------------- ", this[campo], "-------------------- ",campo);

        if (campo == 'valueGruposCP') {
            await this.listarClases()
        }else if (campo == 'valueClases'){
            await this.listarSubClases()
        }else if (campo == 'valueSubClases'){
            await this.listarConsecutivo()
        }
        
    }

    evaluacion_Visual(index, valor){
        this.iten_evalucionVisual[index].sw_cumple = valor;    
        console.log("this.iten_evalucionVisual >> ", this.iten_evalucionVisual);
    }

    nextStep(){
        this.secondFormGroup = new FormGroup({
            grupo: new FormControl({value: this.valueGruposCP.descripcion, disabled: true }),
            clase: new FormControl({value: this.valueClases.descripcion, disabled: true }),
            subclase: new FormControl({value: this.valueSubClases.descripcion, disabled: true }),
            consecutivo: new FormControl({value: this.consecutivo, disabled: true }),
            codProducto: new FormControl({value: this.codProducto, disabled: true }),
            descripcion: new FormControl({value: '', disabled: false }),
            descripcion_abrv: new FormControl({value: '', disabled: false }),
            dci: new FormControl({value: '', disabled: false }),
            codCum: new FormControl({value: '', disabled: false }),
            codBarras: new FormControl({value: '', disabled: false }),
            fabricante: new FormControl({value: '', disabled: false }),
            acuerdoPos: new FormControl({value: '', disabled: true }),
            ripsNoPos: new FormControl({value: '', disabled: false }),
            codIum: new FormControl({value: '', disabled: false }),
            presentacion: new FormControl({value: '', disabled: false }),
            presentacionComercial: new FormControl({value: '', disabled: false }),
            perfilTerapeutico: new FormControl({value: '', disabled: false }),
            codUNSPSC: new FormControl({value: '', disabled: false }),
            codMensaje: new FormControl({value: '', disabled: false }),
            codMinDefensa: new FormControl({value: '', disabled: false }),
        })
    }

}