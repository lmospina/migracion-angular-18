import { Component, Inject, OnInit, ViewChild } from "@angular/core";
import { Router } from '@angular/router';
import Tabla from '../../../../../helpers_g/tabla';
import { CodificacionProductosService } from '../../../../../services/ordenescompra/codificacion-productos/codificacionProductos.service'
import { SnackBarService } from '../../../../../services/snackBar/snack-bar.service';
import  ComunicacionesService  from '../../../../../services/comunicaciones.service';
import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog';
import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import {STEPPER_GLOBAL_OPTIONS} from '@angular/cdk/stepper';
import { MatLegacySelect as MatSelect } from "@angular/material/legacy-select";
import { MatStepper } from "@angular/material/stepper";
import { timer } from "rxjs";
import { format } from 'date-fns';
import { DialogConfirmarComponent } from "src/app/component_utilities/dialog-confirmar/dialog-confirmar.component";

// Interfaz para describir la estructura del objeto
interface EvaluacionItem {
    evaluacion_visual_id: string;
    sw_cumple: boolean;
    value: string;
}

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

    @ViewChild('stepper') stepper: MatStepper;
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
        productoPos: {evaluacion_visual_id: 1, sw_cumple: false, value: null},
        codSisdis: {evaluacion_visual_id: 2, sw_cumple: false, value: null},
        manejoLuz: {evaluacion_visual_id: 3, sw_cumple: false, value: ''},
        liquidoElectrolitos: {evaluacion_visual_id: 4, sw_cumple: false, value: null},
        usoControlado: {evaluacion_visual_id: 5, sw_cumple: false, value: ''},
        antibiotico: {evaluacion_visual_id: 6, sw_cumple: false, value: ''},
        refrigerado: {evaluacion_visual_id: 7, sw_cumple: false, value: ''},
        alimentoParental: {evaluacion_visual_id: 8, sw_cumple: false, value: ''},
        alimentoEnteral: {evaluacion_visual_id: 9, sw_cumple: false, value: ''},
        farmacoVigilancia: {evaluacion_visual_id: 10, sw_cumple: false, value: ''},
        generico: {evaluacion_visual_id: 12, sw_cumple: false, value: null},
        ventaDirecta: {evaluacion_visual_id: 13, sw_cumple: false, value: null},
        regulado: {evaluacion_visual_id: 14, sw_cumple: false, value: null}
    }
    item_evaluacionNvlAtencion = {
        nivel1: {evaluacion_visual_id: '1', sw_cumple: false, value: ''},
        nivel2: {evaluacion_visual_id: '2', sw_cumple: false, value: ''},
        nivel3: {evaluacion_visual_id: '3', sw_cumple: false, value: ''},
        nivel4: {evaluacion_visual_id: '4', sw_cumple: false, value: ''}
    }
    item_evaluacionNvlUso = {
        Hospitalario: {evaluacion_visual_id: '01', sw_cumple: false, value: ''},
        Especialid: {evaluacion_visual_id: '02', sw_cumple: false, value: ''},
        Generales: {evaluacion_visual_id: '03', sw_cumple: false, value: ''},
        Control: {evaluacion_visual_id: '04', sw_cumple: false, value: ''}
    }
    listaFabricante: any
    valueFabricante: any
    listaPerfilTera: any
    valuePerfilTera: any
    listaGruposCP: any
    valueGruposCP: any = {grupo_id: ''}
    listaClases: any
    valueClases: any
    listaSubclases: any
    valueSubClases: any
    listaEstadoInvima: any
    valueEstadoInvima: any = {id: null}
    listaConsecutivo: any = {consecutivo_id: ''}
    consecutivo: any = ''
    codProducto: any = ''
    fechaVenRInvima: any = ''
    listaTitularRI: any
    valueTitularRI: any
    listaCodigoUNSCP: any[] = [];
    valueCodigoUNSCP: any
    listaTiposRiesg: any
    valueTiposRiesgos: any = {dscp: ''}
    listaTipoProducto: any
    valueTipoProducto: any
    listaCodAdminPres: any = [
        {id: 0, descripcion: ''},
        {id: 1, descripcion: 1},
        {id: 2, descripcion: 2},
        {id: 3, descripcion: 3},
        {id: 4, descripcion: 4}
    ]
    valueCodAdminPres: any = {id: ''}
    listaCodConcentracion: any = [
        {id: '0', descripcion: '--Seleccionar--'},
        {id: '1', descripcion: '1'},
        {id: '2', descripcion: '2'},
        {id: '3', descripcion: '3'},
        {id: '4', descripcion: '4'}
    ]
    valueCodConcentracion: any = {id: '0'}
    listaTrtmientosEspc: any
    valueTrtmientosEspc: any
    selectedViasAdmin: any[]
    viasAdministracion: any[]
    listaViasAdministracion: any[]
    descripFarmacoVig: any
    nivelesAtencion: any
    nivelesUso: any
    config  = {ctrl: this}
    listaUnidadMedida: any
    valueUnidadMedida: any
    listaPresentacionComerc: any
    valuePresentacionComerc: any
    codIumLengths = [8, 12, 15]
    listaPrincipioActivo: any
    valuePrincipioActivo: any
    currentStep = false
    ivaValue: string = '';
    validaClaseSubclase: any
    validaFecha = false
    fechaActual: Date = new Date();
    validacionPermisos: any = JSON.parse(localStorage.getItem('usuario')).modulosJson.codificacion_productos.opciones

    constructor(
        public tabla: Tabla,
        private CPService: CodificacionProductosService,
        private _snackBar: SnackBarService,        
        public dialog: MatDialog,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ){}

    async ngOnInit() {

        console.log("this.data ---------------------------------- ", this.validacionPermisos);
        

        this.currentStep = false
        // ESTADO 0 => CREAR, 1 => MODIFICAR
        await this.listarGrupos()
        await this.listarPaises()
        await this.listarFabricante()
        await this.listarTipoProducto()
        await this.listarTratamientosEspci() 
        await this.listarUnidadMedida()
        await this.listarPresentacionComerc()
        await this.listarEstadoInvima()
        await this.listarTitularInvima()
        await this.listaTiposRiesgos()
        await this.listarPerfilTerapeutico()

        if (this.data.estado == 1 && this.data.producto.sw_medicamento == '1') {
            this.producto = this.data.producto
            this.nivelesAtencion = this.producto.nivelesAtencion
            this.nivelesUso = this.producto.nivelesUso
            this.valueGruposCP = this.listaGruposCP.filter(grupo => grupo.grupo_id == this.producto.grupo_id)[0]
            await this.listarClases()
            this.valueClases = this.listaClases.filter(clase => clase.clase_id == this.producto.clase_id)[0]
            await this.listarSubClases()
            this.valueSubClases = this.listaSubclases.filter(subclase => subclase.subclase_id == this.producto.subclase_id)[0]
            this.valuePaises = {id: this.producto.tipo_pais_id, descripcion: this.producto.pais}
            this.valueFabricante = this.listaFabricante.filter(fabricante => fabricante.id == this.producto.fabricante_id)[0]
            this.valueTipoProducto = this.listaTipoProducto.filter(tipoP => tipoP.id == this.producto.tipo_producto_id)[0]
            this.valueCodAdminPres = this.listaCodAdminPres.filter(codAdm => codAdm.id == this.producto.cod_adm_presenta)[0]
            this.valueTrtmientosEspc = this.listaTrtmientosEspc.filter(trataEspc => trataEspc.id == this.producto.tratamiento_id)[0]            
            this.descripFarmacoVig = this.producto.medicamentos[0]?.descripcion_alerta
            this.valueUnidadMedida = this.listaUnidadMedida.filter(unidaMed => unidaMed.id == this.producto.unidad_id)[0]
            this.valuePresentacionComerc = this.listaPresentacionComerc.filter(comercId => comercId.codigo == this.producto.presentacioncomercial_id)[0]
            this.consecutivo = this.producto.producto_id
            this.codProducto = this.producto.codigo_producto

            this.evaluacion_Visual('generico',this.producto.sw_generico == '1',this.producto.sw_generico)
            this.evaluacion_Visual('ventaDirecta',this.producto.sw_venta_directa == '1',this.producto.sw_venta_directa)
            this.evaluacion_Visual('liquidoElectrolitos',this.producto.medicamentos[0]?.sw_liquidos_electrolitos == '1',this.producto.medicamentos[0]?.sw_liquidos_electrolitos)
            this.evaluacion_Visual('alimentoEnteral',this.producto.medicamentos[0]?.sw_alimento_enteral == '1',this.producto.medicamentos[0]?.sw_alimento_enteral)
            
            this.validaNivelAtencion()
            this.validaNivelUso()

            this.firstFormGroup = new FormGroup({
                consecutivo: new FormControl({value: this.producto.producto_id, disabled: true }, Validators.required),
                codProducto: new FormControl({value: this.producto.codigo_producto, disabled: true }, Validators.required),
                descripcion: new FormControl({value: this.producto.descripcion, disabled: !this.validacionPermisos.sw_crear_productos_compras_codificacion_productos }, Validators.required),
                descripcion_abrv: new FormControl({value: this.producto.descripcion_abreviada, disabled: !this.validacionPermisos.sw_crear_productos_compras_codificacion_productos }, Validators.required),
                dci: new FormControl({value: this.producto.dci_id, disabled: !this.validacionPermisos.sw_crear_productos_compras_codificacion_productos }, Validators.required),
                codBarras: new FormControl({value: this.producto.codigo_barras, disabled: !this.validacionPermisos.sw_crear_productos_compras_codificacion_productos }),
                presentacionPor: new FormControl({value: this.producto.contenido_unidad_venta?.trim().toUpperCase(), disabled: !this.validacionPermisos.sw_crear_productos_compras_codificacion_productos }, Validators.required),
                comercialPor: new FormControl({value: this.producto.cantidad?.trim().toUpperCase(), disabled: !this.validacionPermisos.sw_crear_productos_compras_codificacion_productos }, Validators.required),
                codMensaje: new FormControl({value: this.producto.mensaje_id, disabled: !this.validacionPermisos.sw_crear_productos_compras_codificacion_productos }, Validators.required),
                codMinDefensa: new FormControl({value: this.producto.codigo_mindefensa, disabled: !this.validacionPermisos.sw_crear_productos_compras_codificacion_productos }),
                iva: new FormControl({value: this.producto.iva, disabled: !this.validacionPermisos.sw_crear_productos_compras_codificacion_productos }),
                cantBlister: new FormControl({value: this.producto.cantidad_blister?.trim(), disabled: !this.validacionPermisos.sw_crear_productos_compras_codificacion_productos }, Validators.required),
                diasPrevVenci: new FormControl({value: this.producto.medicamentos[0]?.dias_previos_vencimiento, disabled: !this.validacionPermisos.sw_crear_productos_compras_codificacion_productos }),
            })
        }else if (this.data.estado == 0) {

            this.firstFormGroup = new FormGroup({      
                consecutivo: new FormControl({value: this.listaConsecutivo.consecutivo_id, disabled: true }, Validators.required),
                codProducto: new FormControl({value: '', disabled: true }, Validators.required),
                descripcion: new FormControl({value: '', disabled: false }, Validators.required),
                descripcion_abrv: new FormControl({value: '', disabled: false }, Validators.required),
                dci: new FormControl({value: '', disabled: false }, Validators.required),
                codBarras: new FormControl({value: '', disabled: false }),
                presentacionPor: new FormControl({value: '', disabled: false }, Validators.required),
                comercialPor: new FormControl({value: '', disabled: false }, Validators.required),
                codMensaje: new FormControl({value: '', disabled: false }, Validators.required),
                codMinDefensa: new FormControl({value: '', disabled: false }),
                iva: new FormControl({value: null, disabled: false }),
                cantBlister: new FormControl({value: '', disabled: false }, Validators.required),
                diasPrevVenci: new FormControl({value: null, disabled: false }),
                codCum: new FormControl({value: '', disabled: false }),
                codFofo: new FormControl({value: '', disabled: false }),
                regInvima: new FormControl({value: '', disabled: false }),
                acuerdoPos: new FormControl({value: '', disabled: false }),
                ripsNoPos: new FormControl({value: null, disabled: false }),
                codSISDIS: new FormControl({value: '', disabled: false }),
                codIum: new FormControl({value: '', disabled: false }),
            })

        }else if (this.data.estado == 1 && this.data.producto.sw_medicamento == '0'){

            this.producto = this.data.producto
            this.nivelesAtencion = this.producto.nivelesAtencion
            this.nivelesUso = this.producto.nivelesUso
            this.valueGruposCP = this.listaGruposCP.filter(grupo => grupo.grupo_id == this.producto.grupo_id)[0]
            await this.listarClases()
            this.valueClases = this.listaClases.filter(clase => clase.clase_id == this.producto.clase_id)[0]
            await this.listarSubClases()
            this.valueSubClases = this.listaSubclases.filter(subclase => subclase.subclase_id == this.producto.subclase_id)[0]
            this.valuePaises = {id: this.producto.tipo_pais_id, descripcion: this.producto.pais}
            this.valueFabricante = this.listaFabricante.filter(fabricante => fabricante.id == this.producto.fabricante_id)[0]
            this.valueTipoProducto = this.listaTipoProducto.filter(tipoP => tipoP.id == this.producto.tipo_producto_id)[0]
            this.valueCodAdminPres = this.listaCodAdminPres.filter(codAdm => codAdm.id == this.producto.cod_adm_presenta)[0]
            this.valueTrtmientosEspc = this.listaTrtmientosEspc.filter(trataEspc => trataEspc.id == this.producto.tratamiento_id)[0]
            this.valueUnidadMedida = this.listaUnidadMedida.filter(unidaMed => unidaMed.id == this.producto.unidad_id)[0]
            this.valuePresentacionComerc = this.listaPresentacionComerc.filter(comercId => comercId.codigo == this.producto.presentacioncomercial_id)[0]
            this.valueTiposRiesgos = this.listaTiposRiesg.filter(riesgo => riesgo.id == this.producto.tipo_riesgo_id)[0]
            this.valueTitularRI = this.listaTitularRI.filter(regInvima => regInvima.id == this.producto.titular_reginvima_id)[0]            
            this.valueEstadoInvima = this.listaEstadoInvima.filter(estadoInvma => estadoInvma.id == this.producto.estado_invima)[0]
            this.fechaVenRInvima = this.producto.vencimiento_codigo_invima
            // this.fechaVenRInvima = this.producto.fecha_vencimiento_invima
            this.valuePerfilTera = this.listaPerfilTera.filter(perfilTera => perfilTera.id == this.producto.cod_anatofarmacologico)[0]
            this.evaluacion_Visual('codSisdis',this.producto.sw_sisdis == '1',this.producto.sw_sisdis)
            this.evaluacion_Visual('generico',this.producto.sw_generico == '1',this.producto.sw_generico)
            this.evaluacion_Visual('ventaDirecta',this.producto.sw_venta_directa == '1',this.producto.sw_venta_directa)
            this.evaluacion_Visual('productoPos',this.producto.prod_pos == '1',this.producto.prod_pos)
            this.evaluacion_Visual('regulado',this.producto.sw_regulado == '1',this.producto.sw_regulado)

            if (this.producto.descripcion_unspsc) {

                this.listaCodigoUNSCP = [{
                    id: this.producto.descripcion_unspsc.id, 
                    descripcion: this.producto.descripcion_unspsc.descripcion
                }]

                this.valueCodigoUNSCP = this.listaCodigoUNSCP[0]
            }else{
                this.listaCodigoUNSCP = [{
                    id: '', 
                    descripcion: ''
                }]

                this.valueCodigoUNSCP = this.listaCodigoUNSCP[0]
            }

            this.firstFormGroup = new FormGroup({
                consecutivo: new FormControl({value: this.producto.producto_id, disabled: true }),
                codProducto: new FormControl({value: this.producto.codigo_producto, disabled: true }),
                descripcion: new FormControl({value: this.producto.descripcion, disabled: false }),
                descripcion_abrv: new FormControl({value: this.producto.descripcion_abreviada, disabled: false }),
                dci: new FormControl({value: this.producto.dci_id, disabled: false }),
                codBarras: new FormControl({value: this.producto.codigo_barras, disabled: false }),
                fabricante: new FormControl({value: this.producto.clase, disabled: false }),
                presentacion: new FormControl({value: this.producto.presentacion, disabled: false }),
                presentacionPor: new FormControl({value: this.producto.contenido_unidad_venta?.trim().toUpperCase(), disabled: false }),
                presentacionComercial: new FormControl({value: this.producto.presentacion_comercial, disabled: false }),
                comercialPor: new FormControl({value: this.producto.cantidad?.trim().toUpperCase(), disabled: false }),
                codMensaje: new FormControl({value: this.producto.mensaje_id, disabled: false }),
                codMinDefensa: new FormControl({value: this.producto.codigo_mindefensa, disabled: false }),
                iva: new FormControl({value: this.producto.iva, disabled: false }),
                cantBlister: new FormControl({value: this.producto.cantidad_blister?.trim(), disabled: false }),
                diasPrevVenci: new FormControl({value: null, disabled: false }),
                codFofo: new FormControl({value: this.producto.codigo_fofo, disabled: false }),
                codCum: new FormControl({value: this.producto.codigo_cum, disabled: false }),
                codIum: new FormControl({value: this.producto.codigo_alterno, disabled: false }),
                codSISDIS: new FormControl({value: this.producto.codigo_sisdis, disabled: false }),
                regInvima: new FormControl({value: this.producto.codigo_invima, disabled: false }),
                acuerdoPos: new FormControl({value: this.producto.cod_acuerdo228_id, disabled: false }),
                ripsNoPos: new FormControl({value: this.producto.rips_no_pos, disabled: false }),
            })
        }
    }

    async nextStep(stepper: MatStepper){

        if (this.firstFormGroup.value.iva === '') {
            this.firstFormGroup.value.iva = null
        }

        if (this.firstFormGroup.value.ripsNoPos === '') {
            this.firstFormGroup.value.ripsNoPos = null
        }
        
        if (this.valueGruposCP.sw_medicamento == '0' && this.data.estado == 0) {
            

            if (this.firstFormGroup.value.cantBlister == '' || this.firstFormGroup.value.cantBlister == null || this.firstFormGroup.value.cantBlister == undefined) {
                this._snackBar.open("Campo cantidad blister es obligatorio", 'e')
            }else if (this.firstFormGroup.value.codFofo == '' || this.firstFormGroup.value.codFofo == null || this.firstFormGroup.value.codFofo == undefined) {
                this._snackBar.open("Campo codigo fofo es obligatorio", 'e')
            }else if (this.firstFormGroup.value.codMensaje == '' || this.firstFormGroup.value.codMensaje == null || this.firstFormGroup.value.codMensaje == undefined){
                this._snackBar.open("Campo expediente sanitario es obligatorio", 'e')
            }else if (this.firstFormGroup.value.iva == null || this.firstFormGroup.value.iva == undefined) {
                this._snackBar.open("Campo Iva es obligatorio", 'e')
            }else if (this.firstFormGroup.value.descripcion == '' || this.firstFormGroup.value.descripcion == null || this.firstFormGroup.value.descripcion == undefined){
                this._snackBar.open("Campo descripcion es obligatorio", 'e')
            }else if (this.firstFormGroup.value.descripcion_abrv == '' || this.firstFormGroup.value.descripcion_abrv == null || this.firstFormGroup.value.descripcion_abrv == undefined) {
                this._snackBar.open("Campo descripcion abreviada es obligatorio", 'e')
            }else if (this.firstFormGroup.value.dci == '' || this.firstFormGroup.value.dci == null || this.firstFormGroup.value.dci == undefined) {
                this._snackBar.open("Campo Denominacion Comun Internacional (DCI) es obligatorio", 'e')
            }else if (this.firstFormGroup.value.presentacionPor == '' || this.firstFormGroup.value.presentacionPor == null || this.firstFormGroup.value.presentacionPor == undefined) {
                this._snackBar.open("Campo cantidad unidad de medida es obligatorio", 'e')
            }else if (this.firstFormGroup.value.comercialPor == '' || this.firstFormGroup.value.comercialPor == null || this.firstFormGroup.value.comercialPor == undefined) {
                this._snackBar.open("Campo cantidad presentacion comercial es obligatorio", 'e')
            }else if (this.firstFormGroup.value.codCum == '' || this.firstFormGroup.value.codCum == null || this.firstFormGroup.value.codCum == undefined) {
                this._snackBar.open("Campo codigo cum es obligatorio", 'e')
            }else if (this.valueTrtmientosEspc == '' || this.valueTrtmientosEspc == undefined) {
                this._snackBar.open("Campo Tratamientos especiales es obligatorio", 'e')
            }else if (this.valuePaises == '' || this.valuePaises == undefined) {
                this._snackBar.open("Campo pais de fabricacion es obligatorio", 'e')
            }else if (this.valuePaises == '' || this.valuePaises == undefined) {
                this._snackBar.open("Campo pais de fabricacion es obligatorio", 'e')
            }else if (this.valueTipoProducto == '' || this.valueTipoProducto == undefined) {
                this._snackBar.open("Campo tipo producto es obligatorio", 'e')
            }else if (this.valueFabricante == '' || this.valueFabricante == undefined) {
                this._snackBar.open("Campo fabricante es obligatorio", 'e')
            }else if (this.valuePerfilTera == '' || this.valuePerfilTera == undefined) {
                this._snackBar.open("Campo perfil terapeutico es obligatorio", 'e')
            }else if (await this.validaCUNSCP(this.valuePerfilTera.codificacion_dian)){
                this._snackBar.open("Campo codigo UNSPSC es obligatorio", 'e')
            }else if (this.valueTitularRI == '' || this.valueTitularRI == undefined) {
                this._snackBar.open("Campo titular registro invima es obligatorio", 'e')
            }else if (this.valueTiposRiesgos == '' || this.valueTiposRiesgos == undefined || this.valueTiposRiesgos.dscp == '') {
                this._snackBar.open("Campo tipos de riesgos es obligatorio", 'e')
            }else if (this.item_evalucionVisual.codSisdis.value == null || this.item_evalucionVisual.codSisdis.value == undefined){
                this._snackBar.open("Seleccion de campo maneja codigo sisdis es obligatorio", 'e')
            }else if (this.item_evalucionVisual.codSisdis.sw_cumple == false && !this.validateCodIumLength()) {
                this._snackBar.open("El codigo Ium debe ser de 8, 12 o 15 caracteres", 'e')
            }else if (this.item_evalucionVisual.codSisdis.sw_cumple == true && this.firstFormGroup.value.codSISDIS.trim() === '') {
                this._snackBar.open("El codigo SISDIS es obligatorio", 'e')
            }else if (this.item_evalucionVisual.productoPos.value == null || this.item_evalucionVisual.productoPos.value == undefined){
                this._snackBar.open("Seleccion de campo producto pos es obligatorio", 'e')
            }else if (this.item_evalucionVisual.productoPos.sw_cumple === false && this.firstFormGroup.value.ripsNoPos === null) {
                this._snackBar.open("Rip no pos es obligatorio", 'e')
            }else if (this.item_evalucionVisual.productoPos.sw_cumple === true && this.firstFormGroup.value.acuerdoPos.trim() === '') {
                this._snackBar.open("Acuerdo pos es obligatorio", 'e')
            }else if (this.item_evalucionVisual.regulado.value == null || this.item_evalucionVisual.regulado.value == undefined) {
                this._snackBar.open("Seleccion de campo regulado es obligatorio", 'e')
            }else if (this.item_evalucionVisual.generico.value == null || this.item_evalucionVisual.generico.value == undefined) {
                this._snackBar.open("Seleccion de campo generico es obligatorio", 'e')
            }else if (this.item_evalucionVisual.ventaDirecta.value == null || this.item_evalucionVisual.ventaDirecta.value == undefined) {
                this._snackBar.open("Seleccion de campo venta directa es obligatorio", 'e')
            }else if (this.valueCodAdminPres?.id == 0 || this.valueCodAdminPres == undefined) {
                this._snackBar.open("Seleccion de campo codigo administracion presentacion es obligatorio", 'e')
            }else if (this.firstFormGroup.value.regInvima == '' || this.firstFormGroup.value.regInvima == null || this.firstFormGroup.value.regInvima == undefined){
                this._snackBar.open("Campo registro invima es obligatorio", 'e')
            }else if (this.valueEstadoInvima?.id == null || this.valueEstadoInvima == undefined || this.valueEstadoInvima?.id == '' || this.valueEstadoInvima == null ){
                this._snackBar.open("Campo estado invima es obligatorio", 'e')
            }else if (this.fechaVenRInvima == format(this.fechaActual, 'yyyy-M-dd') && this.validaFecha  == false) {
                const dialogRef = this.dialog.open(DialogConfirmarComponent, {
                    data: {title: 'Mensaje Informativo', mensaje: 'Realice el cambio de la Fecha de Vencimiento R. Invima, si es posible.', _quitarBotones: true},
                });
    
                dialogRef.afterClosed().subscribe(async result => {
                    this.validaFecha = true
                })
            }else {
                this.crearProductoInsumo()
            }
        }else if (this.valueGruposCP.sw_medicamento == '0' && this.data.estado == 1){ 
            
            if (this.firstFormGroup.value.cantBlister == '' || this.firstFormGroup.value.cantBlister == null || this.firstFormGroup.value.cantBlister == undefined) {
                this._snackBar.open("Campo cantidad blister es obligatorio", 'e')
            }else if (this.firstFormGroup.value.codFofo == '' || this.firstFormGroup.value.codFofo == null || this.firstFormGroup.value.codFofo == undefined) {
                this._snackBar.open("Campo codigo fofo es obligatorio", 'e')
            }else if (this.firstFormGroup.value.codMensaje == '' || this.firstFormGroup.value.codMensaje == null || this.firstFormGroup.value.codMensaje == undefined){
                this._snackBar.open("Campo expediente sanitario es obligatorio", 'e')
            }else if (this.firstFormGroup.value.iva == null || this.firstFormGroup.value.iva == undefined) {
                this._snackBar.open("Campo Iva es obligatorio", 'e')
            }else if (this.firstFormGroup.value.descripcion == '' || this.firstFormGroup.value.descripcion == null || this.firstFormGroup.value.descripcion == undefined){
                this._snackBar.open("Campo descripcion es obligatorio", 'e')
            }else if (this.firstFormGroup.value.descripcion_abrv == '' || this.firstFormGroup.value.descripcion_abrv == null || this.firstFormGroup.value.descripcion_abrv == undefined) {
                this._snackBar.open("Campo descripcion abreviada es obligatorio", 'e')
            }else if (this.firstFormGroup.value.dci == '' || this.firstFormGroup.value.dci == null || this.firstFormGroup.value.dci == undefined) {
                this._snackBar.open("Campo Denominacion Comun Internacional (DCI) es obligatorio", 'e')
            }else if (this.firstFormGroup.value.presentacionPor == '' || this.firstFormGroup.value.presentacionPor == null || this.firstFormGroup.value.presentacionPor == undefined) {
                this._snackBar.open("Campo cantidad unidad de medida es obligatorio", 'e')
            }else if (this.firstFormGroup.value.comercialPor == '' || this.firstFormGroup.value.comercialPor == null || this.firstFormGroup.value.comercialPor == undefined) {
                this._snackBar.open("Campo cantidad presentacion comercial es obligatorio", 'e')
            }else if (this.firstFormGroup.value.codCum == '' || this.firstFormGroup.value.codCum == null || this.firstFormGroup.value.codCum == undefined) {
                this._snackBar.open("Campo codigo cum es obligatorio", 'e')
            }else if (this.valueTrtmientosEspc == '' || this.valueTrtmientosEspc == undefined) {
                this._snackBar.open("Campo Tratamientos especiales es obligatorio", 'e')
            }else if (this.valuePaises == '' || this.valuePaises == undefined) {
                this._snackBar.open("Campo pais de fabricacion es obligatorio", 'e')
            }else if (this.valuePaises == '' || this.valuePaises == undefined) {
                this._snackBar.open("Campo pais de fabricacion es obligatorio", 'e')
            }else if (this.valueTipoProducto == '' || this.valueTipoProducto == undefined) {
                this._snackBar.open("Campo tipo producto es obligatorio", 'e')
            }else if (this.valueFabricante == '' || this.valueFabricante == undefined) {
                this._snackBar.open("Campo fabricante es obligatorio", 'e')
            }else if (this.valuePerfilTera == '' || this.valuePerfilTera == undefined) {
                this._snackBar.open("Campo perfil terapeutico es obligatorio", 'e')
            }else if (await this.validaCUNSCP(this.valuePerfilTera.codificacion_dian)){
                this._snackBar.open("Campo codigo UNSPSC es obligatorio", 'e')
            }else if (this.valueTitularRI == '' || this.valueTitularRI == undefined) {
                this._snackBar.open("Campo titular registro invima es obligatorio", 'e')
            }else if (this.valueTiposRiesgos == '' || this.valueTiposRiesgos == undefined || this.valueTiposRiesgos.dscp == '') {
                this._snackBar.open("Campo tipos de riesgos es obligatorio", 'e')
            }else if (this.item_evalucionVisual.codSisdis.value == null || this.item_evalucionVisual.codSisdis.value == undefined){
                this._snackBar.open("Seleccion de campo maneja codigo sisdis es obligatorio", 'e')
            }else if (this.item_evalucionVisual.codSisdis.sw_cumple == false && !this.validateCodIumLength()) {
                this._snackBar.open("El codigo Ium debe ser de 8, 12 o 15 caracteres", 'e')
            }else if (this.item_evalucionVisual.codSisdis.sw_cumple == true && this.firstFormGroup.value.codSISDIS.trim() === '') {
                this._snackBar.open("El codigo SISDIS es obligatorio", 'e')
            }else if (this.item_evalucionVisual.productoPos.value == null || this.item_evalucionVisual.productoPos.value == undefined){
                this._snackBar.open("Seleccion de campo producto pos es obligatorio", 'e')
            }else if (this.item_evalucionVisual.productoPos.sw_cumple === false && this.firstFormGroup.value.ripsNoPos === null) {
                this._snackBar.open("Rip no pos es obligatorio", 'e')
            }else if (this.item_evalucionVisual.productoPos.sw_cumple === true && this.firstFormGroup.value.acuerdoPos.trim() === '') {
                this._snackBar.open("Acuerdo pos es obligatorio", 'e')
            }else if (this.item_evalucionVisual.regulado.value == null || this.item_evalucionVisual.regulado.value == undefined) {
                this._snackBar.open("Seleccion de campo regulado es obligatorio", 'e')
            }else if (this.item_evalucionVisual.generico.value == null || this.item_evalucionVisual.generico.value == undefined) {
                this._snackBar.open("Seleccion de campo generico es obligatorio", 'e')
            }else if (this.item_evalucionVisual.ventaDirecta.value == null || this.item_evalucionVisual.ventaDirecta.value == undefined) {
                this._snackBar.open("Seleccion de campo venta directa es obligatorio", 'e')
            }else if (this.valueCodAdminPres?.id == 0 || this.valueCodAdminPres == undefined) {
                this._snackBar.open("Seleccion de campo codigo administracion presentacion es obligatorio", 'e')
            }else if (this.firstFormGroup.value.regInvima == '' || this.firstFormGroup.value.regInvima == null || this.firstFormGroup.value.regInvima == undefined){
                this._snackBar.open("Campo registro invima es obligatorio", 'e')
            }else if (this.valueEstadoInvima?.id == null || this.valueEstadoInvima == undefined || this.valueEstadoInvima?.id == '' || this.valueEstadoInvima == null){
                this._snackBar.open("Campo estado invima es obligatorio", 'e')
            }else if (this.fechaVenRInvima == format(this.fechaActual, 'yyyy-M-dd') && this.validaFecha  == false) {
                const dialogRef = this.dialog.open(DialogConfirmarComponent, {
                    data: {title: 'Mensaje Informativo', mensaje: 'Realice el cambio de la Fecha de Vencimiento R. Invima, si es posible.', _quitarBotones: true},
                });
    
                dialogRef.afterClosed().subscribe(async result => {
                    this.validaFecha = true
                })
            }else {
                this.actualizaProductoInsumo()
            }
        }else if (this.valueGruposCP.sw_medicamento == '1'){

            if (this.firstFormGroup.value.cantBlister == '' || this.firstFormGroup.value.cantBlister == null || this.firstFormGroup.value.cantBlister == undefined) {
                this._snackBar.open("Campo cantidad blister es obligatorio", 'e')
            }else if (this.firstFormGroup.value.codMensaje == '' || this.firstFormGroup.value.codMensaje == null || this.firstFormGroup.value.codMensaje == undefined){
                this._snackBar.open("Campo expediente sanitario es obligatorio", 'e')
            }else if (this.firstFormGroup.value.descripcion == '' || this.firstFormGroup.value.descripcion == null || this.firstFormGroup.value.descripcion == undefined){
                this._snackBar.open("Campo descripcion es obligatorio", 'e')
            }else if (this.firstFormGroup.value.descripcion_abrv == '' || this.firstFormGroup.value.descripcion_abrv == null || this.firstFormGroup.value.descripcion_abrv == undefined) {
                this._snackBar.open("Campo descripcion abreviada es obligatorio", 'e')
            }else if (this.firstFormGroup.value.dci == '' || this.firstFormGroup.value.dci == null || this.firstFormGroup.value.dci == undefined) {
                this._snackBar.open("Campo Denominacion Comun Internacional (DCI) es obligatorio", 'e')
            }else if (this.firstFormGroup.value.presentacionPor == '' || this.firstFormGroup.value.presentacionPor == null || this.firstFormGroup.value.presentacionPor == undefined) {
                this._snackBar.open("Campo cantidad unidad de medida es obligatorio", 'e')
            }else if (this.firstFormGroup.value.comercialPor == '' || this.firstFormGroup.value.comercialPor == null || this.firstFormGroup.value.comercialPor == undefined) {
                this._snackBar.open("Campo cantidad presentacion comercial es obligatorio", 'e')
            }else if (this.valueTrtmientosEspc == '' || this.valueTrtmientosEspc == undefined) {
                this._snackBar.open("Campo Tratamientos especiales es obligatorio", 'e')
            }else if (this.valuePaises == '' || this.valuePaises == undefined) {
                this._snackBar.open("Campo pais de fabricacion es obligatorio", 'e')
            }else if (this.valuePaises == '' || this.valuePaises == undefined) {
                this._snackBar.open("Campo pais de fabricacion es obligatorio", 'e')
            }else if (this.valueTipoProducto == '' || this.valueTipoProducto == undefined) {
                this._snackBar.open("Campo tipo producto es obligatorio", 'e')
            }else if (this.valueFabricante == '' || this.valueFabricante == undefined) {
                this._snackBar.open("Campo fabricante es obligatorio", 'e')
            }else if (this.firstFormGroup.value.diasPrevVenci <= 0 || this.firstFormGroup.value.diasPrevVenci == null || this.firstFormGroup.value.diasPrevVenci == undefined) {
                this._snackBar.open("Campo dias previos al vencimiento debe ser mayor a 0 y es obligatorio ", 'e')
            }else if (this.firstFormGroup.value.iva == null || this.firstFormGroup.value.iva == undefined) {
                this._snackBar.open("Campo Iva es obligatorio", 'e')
            }else if (this.item_evalucionVisual.generico.value == null || this.item_evalucionVisual.generico.value == undefined) {
                this._snackBar.open("Seleccion de campo generico es obligatorio", 'e')
            }else if (this.item_evalucionVisual.ventaDirecta.value == null || this.item_evalucionVisual.ventaDirecta.value == undefined) {
                this._snackBar.open("Seleccion de campo venta directa es obligatorio", 'e')
            }else if (this.item_evalucionVisual.liquidoElectrolitos.value == null || this.item_evalucionVisual.liquidoElectrolitos.value == undefined) {
                this._snackBar.open("Seleccion de campo liquidos electrolitos es obligatorio", 'e')
            }else if (this.item_evalucionVisual.alimentoEnteral.value == null || this.item_evalucionVisual.alimentoEnteral.value == '') {
                this._snackBar.open("Seleccion de campo alimento enteral es obligatorio", 'e')
            }else if (this.valueCodAdminPres?.id == 0 || this.valueCodAdminPres == undefined) {
                this._snackBar.open("Seleccion de campo codigo administracion presentacion es obligatorio", 'e')
            }else{

                let consecutivoValida

                if (this.producto && this.producto.producto_id) {            
                    consecutivoValida = this.producto.producto_id;
                } else {        
                    consecutivoValida = this.consecutivo;
                }        

                let obj2 = {
                    consecutivo: consecutivoValida,
                    grupoId: this.valueGruposCP.grupo_id,
                    claseId: this.valueClases.clase_id,
                    subclaseId: this.valueSubClases.subclase_id
                }

                    
                if (this.producto?.clase_id != this.valueClases?.clase_id) {
                    await this.validaClaseSub(obj2)
                    if (this.validaClaseSubclase.length > 0) {
                        this._snackBar.open('grupo, clase, subclase y consecutivo no se pueden asignar a este codigo producto', 'e')
                    }else{
                        await this.listarViasAdministracion()   
                        await this.listarPrincipiosActivos()     
                        
                        if (this.data.estado == 0) {
            
                            this.crearProductoMedicamento()
        
                        }else if (this.data.estado == 1) {
        
                            this.currentStep = true

                            console.log("this.firstFormGroup.value ------------------ ", this.firstFormGroup.value);
                            
        
                            timer(600).subscribe(async () => {
                                
                                this.stepper.next();
                                if (this.producto && this.listaTiposRiesg) {
                                    const tipoRiesgo = this.listaTiposRiesg.filter(riesgo => riesgo.id == this.producto.tipo_riesgo_id)[0]
                                    this.valueTiposRiesgos = tipoRiesgo || null;
                                } else {
                                    this.valueTiposRiesgos = null
                                }
                                this.valueTitularRI = this.listaTitularRI.filter(regInvima => regInvima.id == this.producto.titular_reginvima_id)[0]
                                this.valueEstadoInvima = this.listaEstadoInvima.filter(estadoInvma => estadoInvma.id == this.producto.estado_invima)[0]
                                this.valuePerfilTera = this.listaPerfilTera.filter(perfilTera => perfilTera.id == this.producto.cod_anatofarmacologico)[0]
                                
                                if (this.producto.descripcion_unspsc) {

                                    this.listaCodigoUNSCP = [{
                                        id: this.producto.descripcion_unspsc.id, 
                                        descripcion: this.producto.descripcion_unspsc.descripcion
                                    }]
    
                                    this.valueCodigoUNSCP = this.listaCodigoUNSCP[0]
                                }else{
                                    this.listaCodigoUNSCP = [{
                                        id: '', 
                                        descripcion: ''
                                    }]
                    
                                    this.valueCodigoUNSCP = this.listaCodigoUNSCP[0]
                                }
                                
                                this.selectedViasAdmin = this.producto.viasAdministracion
                                // this.valuePrincipioActivo = this.listaPrincipioActivo.filter(priActivo => priActivo.cod_principio_activo == this.producto.medicamentos[0].cod_principio_activo)[0]                                
                                this.valuePrincipioActivo = this.listaPrincipioActivo.filter(priActivo => priActivo.cod_principio_activo == this.valueSubClases.subclase_id)[0]
                                // this.valueCodConcentracion = this.listaCodConcentracion.filter(codigoConc => codigoConc.id == this.producto.medicamentos[0].cod_concentracion)[0]
                                this.valueCodConcentracion = this.listaCodConcentracion.filter(codigoConc => codigoConc.id == this.valueCodAdminPres.id)[0]

                                this.producto.medicamentos[0].sw_farmacovigilancia == '1' ? this.item_evalucionVisual.farmacoVigilancia.sw_cumple = true : this.item_evalucionVisual.farmacoVigilancia.sw_cumple = false
                                this.fechaVenRInvima = this.producto.vencimiento_codigo_invima
                                // this.fechaVenRInvima = this.producto.fecha_vencimiento_invima

                                this.evaluacion_Visual('codSisdis',this.producto.sw_sisdis == '1',this.producto.sw_sisdis)
                                this.evaluacion_Visual('productoPos',this.producto.prod_pos == '1',this.producto.prod_pos)
                                this.evaluacion_Visual('regulado',this.producto.sw_regulado == '1',this.producto.sw_regulado)
                                this.evaluacion_Visual('manejoLuz',this.producto.medicamentos[0].sw_fotosensible == '1',this.producto.medicamentos[0].sw_fotosensible)
                                this.evaluacion_Visual('usoControlado',this.producto.medicamentos[0].sw_uso_controlado == '1',this.producto.medicamentos[0].sw_uso_controlado)
                                this.evaluacion_Visual('antibiotico',this.producto.medicamentos[0].sw_antibiotico == '1',this.producto.medicamentos[0].sw_antibiotico)
                                this.evaluacion_Visual('refrigerado',this.producto.medicamentos[0].sw_refrigerado == '1',this.producto.medicamentos[0].sw_refrigerado)
                                this.evaluacion_Visual('alimentoParental',this.producto.medicamentos[0].sw_refrigerado == '1',this.producto.medicamentos[0].sw_refrigerado)
                                this.evaluacion_Visual('farmacoVigilancia',this.producto.medicamentos[0].sw_farmacovigilancia == '1',this.producto.medicamentos[0].sw_farmacovigilancia)
                                
                                this.secondFormGroup = new FormGroup({
                                    grupo: new FormControl({value: this.valueGruposCP.descripcion, disabled: true }),
                                    clase: new FormControl({value: this.valueClases.descripcion, disabled: true }),
                                    subclase: new FormControl({value: this.valueSubClases.descripcion, disabled: true }),
                                    // consecutivo: new FormControl({value: this.producto.producto_id, disabled: true }),
                                    // codProducto: new FormControl({value: this.producto.codigo_producto, disabled: true }),
                                    consecutivo: new FormControl({value: this.firstFormGroup.value.consecutivo, disabled: true }),
                                    codProducto: new FormControl({value: this.firstFormGroup.value.codProducto, disabled: true }),
                                    descripcion: new FormControl({value: this.firstFormGroup.value.descripcion, disabled: true }),
                                    concentracion: new FormControl({value: this.firstFormGroup.value.presentacionPor, disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos }),
                                    codConcentracion: new FormControl({value: this.producto.medicamentos[0].cod_concentracion, disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos }),
                                    codCum: new FormControl({value: this.producto.codigo_cum?.toUpperCase(), disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos }),
                                    perfilTerapeutico: new FormControl({value: '', disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos }),
                                    regInvima: new FormControl({value: this.producto.codigo_invima, disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos }),
                                    codSISDIS: new FormControl({value: this.producto.codigo_sisdis ?? '', disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos }),
                                    codIum: new FormControl({value: this.producto.codigo_alterno, disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos }),
                                    codFofo: new FormControl({value: this.producto.codigo_fofo?.toUpperCase(), disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos }),
                                    acuerdoPos: new FormControl({value: this.producto.cod_acuerdo228_id ?? '', disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos}),
                                    ripsNoPos: new FormControl({value: this.producto.rips_no_pos, disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos}),
                                    precioReg: new FormControl({value: '', disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos })
                                })
                            });
                        }
                    }
                }else if (this.producto?.subclase_id != this.valueSubClases?.subclase_id) {
                    await this.validaClaseSub(obj2)
                    if (this.validaClaseSubclase.length > 0) {
                        this._snackBar.open('grupo, clase, subclase y consecutivo no se pueden asignar a este codigo producto', 'e')
                    }else{
                        await this.listarViasAdministracion()   
                        await this.listarPrincipiosActivos()     
                        
                        if (this.data.estado == 0) {
            
                            this.crearProductoMedicamento()
        
                        }else if (this.data.estado == 1) {
        
                            this.currentStep = true
        
                            timer(600).subscribe(async () => {
                                
                                this.stepper.next();
                                if (this.producto && this.listaTiposRiesg) {
                                    const tipoRiesgo = this.listaTiposRiesg.filter(riesgo => riesgo.id == this.producto.tipo_riesgo_id)[0]
                                    this.valueTiposRiesgos = tipoRiesgo || null;
                                } else {
                                    this.valueTiposRiesgos = null
                                }
                                this.valueTitularRI = this.listaTitularRI.filter(regInvima => regInvima.id == this.producto.titular_reginvima_id)[0]
                                this.valueEstadoInvima = this.listaEstadoInvima.filter(estadoInvma => estadoInvma.id == this.producto.estado_invima)[0]
                                this.valuePerfilTera = this.listaPerfilTera.filter(perfilTera => perfilTera.id == this.producto.cod_anatofarmacologico)[0]

                                if (this.producto.descripcion_unspsc) {

                                    this.listaCodigoUNSCP = [{
                                        id: this.producto.descripcion_unspsc.id, 
                                        descripcion: this.producto.descripcion_unspsc.descripcion
                                    }]
    
                                    this.valueCodigoUNSCP = this.listaCodigoUNSCP[0]
                                }
                                
                                this.selectedViasAdmin = this.producto.viasAdministracion
                                this.valuePrincipioActivo = this.listaPrincipioActivo.filter(priActivo => priActivo.cod_principio_activo == this.valueSubClases.subclase_id)[0]
                                // this.valueCodConcentracion = this.listaCodConcentracion.filter(codigoConc => codigoConc.id == this.producto.medicamentos[0].cod_concentracion)[0]
                                this.valueCodConcentracion = this.listaCodConcentracion.filter(codigoConc => codigoConc.id == this.valueCodAdminPres.id)[0]

                                this.producto.medicamentos[0].sw_farmacovigilancia == '1' ? this.item_evalucionVisual.farmacoVigilancia.sw_cumple = true : this.item_evalucionVisual.farmacoVigilancia.sw_cumple = false
                                this.fechaVenRInvima = this.producto.vencimiento_codigo_invima
                                // this.fechaVenRInvima = this.producto.fecha_vencimiento_invima

                                this.evaluacion_Visual('codSisdis',this.producto.sw_sisdis == '1',this.producto.sw_sisdis)
                                this.evaluacion_Visual('productoPos',this.producto.prod_pos == '1',this.producto.prod_pos)
                                this.evaluacion_Visual('regulado',this.producto.sw_regulado == '1',this.producto.sw_regulado)
                                this.evaluacion_Visual('manejoLuz',this.producto.medicamentos[0].sw_fotosensible == '1',this.producto.medicamentos[0].sw_fotosensible)
                                this.evaluacion_Visual('usoControlado',this.producto.medicamentos[0].sw_uso_controlado == '1',this.producto.medicamentos[0].sw_uso_controlado)
                                this.evaluacion_Visual('antibiotico',this.producto.medicamentos[0].sw_antibiotico == '1',this.producto.medicamentos[0].sw_antibiotico)
                                this.evaluacion_Visual('refrigerado',this.producto.medicamentos[0].sw_refrigerado == '1',this.producto.medicamentos[0].sw_refrigerado)
                                this.evaluacion_Visual('alimentoParental',this.producto.medicamentos[0].sw_refrigerado == '1',this.producto.medicamentos[0].sw_refrigerado)
                                this.evaluacion_Visual('farmacoVigilancia',this.producto.medicamentos[0].sw_farmacovigilancia == '1',this.producto.medicamentos[0].sw_farmacovigilancia)
                                
                                this.secondFormGroup = new FormGroup({
                                    grupo: new FormControl({value: this.valueGruposCP.descripcion, disabled: true }),
                                    clase: new FormControl({value: this.valueClases.descripcion, disabled: true }),
                                    subclase: new FormControl({value: this.valueSubClases.descripcion, disabled: true }),
                                    // consecutivo: new FormControl({value: this.producto.producto_id, disabled: true }),
                                    // codProducto: new FormControl({value: this.producto.codigo_producto, disabled: true }),
                                    consecutivo: new FormControl({value: this.firstFormGroup.value.consecutivo, disabled: true }),
                                    codProducto: new FormControl({value: this.firstFormGroup.value.codProducto, disabled: true }),
                                    descripcion: new FormControl({value: this.firstFormGroup.value.descripcion, disabled: true }),
                                    concentracion: new FormControl({value: this.firstFormGroup.value.presentacionPor, disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos }),
                                    codConcentracion: new FormControl({value: this.producto.medicamentos[0].cod_concentracion, disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos }),
                                    codCum: new FormControl({value: this.producto.codigo_cum?.toUpperCase(), disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos }),
                                    perfilTerapeutico: new FormControl({value: '', disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos }),
                                    regInvima: new FormControl({value: this.producto.codigo_invima, disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos }),
                                    codSISDIS: new FormControl({value: this.producto.codigo_sisdis ?? '', disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos }),
                                    codIum: new FormControl({value: this.producto.codigo_alterno, disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos }),
                                    codFofo: new FormControl({value: this.producto.codigo_fofo?.toUpperCase(), disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos }),
                                    acuerdoPos: new FormControl({value: this.producto.cod_acuerdo228_id ?? '', disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos}),
                                    ripsNoPos: new FormControl({value: this.producto.rips_no_pos, disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos}),
                                    precioReg: new FormControl({value: '', disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos })
                                })
                            });
                        }
                    }   
                }else{            

                    await this.listarViasAdministracion()   
                    await this.listarPrincipiosActivos()     
                    
                    if (this.data.estado == 0) {
        
                        this.crearProductoMedicamento()
    
                    }else if (this.data.estado == 1) {
    
                        this.currentStep = true

                        console.log("this.firstFormGroup.value ------------------ ", this.firstFormGroup.value);
    
                        timer(600).subscribe(async () => {
                            
                            this.stepper.next();
                            if (this.producto && this.listaTiposRiesg) {
                                const tipoRiesgo = this.listaTiposRiesg.filter(riesgo => riesgo.id == this.producto.tipo_riesgo_id)[0]
                                this.valueTiposRiesgos = tipoRiesgo || null;
                            } else {
                                this.valueTiposRiesgos = null
                            }
                            this.valueTitularRI = this.listaTitularRI.filter(regInvima => regInvima.id == this.producto.titular_reginvima_id)[0]
                            this.valueEstadoInvima = this.listaEstadoInvima.filter(estadoInvma => estadoInvma.id == this.producto.estado_invima)[0]
                            this.valuePerfilTera = this.listaPerfilTera.filter(perfilTera => perfilTera.id == this.producto.cod_anatofarmacologico)[0]

                            if (this.producto.descripcion_unspsc) {

                                this.listaCodigoUNSCP = [{
                                    id: this.producto.descripcion_unspsc.id, 
                                    descripcion: this.producto.descripcion_unspsc.descripcion
                                }]

                                this.valueCodigoUNSCP = this.listaCodigoUNSCP[0]
                            }
                            
                            this.selectedViasAdmin = this.producto.viasAdministracion
                            this.valuePrincipioActivo = this.listaPrincipioActivo.filter(priActivo => priActivo.cod_principio_activo == this.valueSubClases.subclase_id)[0]
                            // this.valueCodConcentracion = this.listaCodConcentracion.filter(codigoConc => codigoConc.id == this.producto.medicamentos[0].cod_concentracion)[0]
                            this.valueCodConcentracion = this.listaCodConcentracion.filter(codigoConc => codigoConc.id == this.valueCodAdminPres.id)[0]

                            this.producto.medicamentos[0].sw_farmacovigilancia == '1' ? this.item_evalucionVisual.farmacoVigilancia.sw_cumple = true : this.item_evalucionVisual.farmacoVigilancia.sw_cumple = false
                            this.fechaVenRInvima = this.producto.vencimiento_codigo_invima
                            // this.fechaVenRInvima = this.producto.fecha_vencimiento_invima

                            this.evaluacion_Visual('codSisdis',this.producto.sw_sisdis == '1',this.producto.sw_sisdis)
                            this.evaluacion_Visual('productoPos',this.producto.prod_pos == '1',this.producto.prod_pos)
                            this.evaluacion_Visual('regulado',this.producto.sw_regulado == '1',this.producto.sw_regulado)
                            this.evaluacion_Visual('manejoLuz',this.producto.medicamentos[0].sw_fotosensible == '1',this.producto.medicamentos[0].sw_fotosensible)
                            this.evaluacion_Visual('usoControlado',this.producto.medicamentos[0].sw_uso_controlado == '1',this.producto.medicamentos[0].sw_uso_controlado)
                            this.evaluacion_Visual('antibiotico',this.producto.medicamentos[0].sw_antibiotico == '1',this.producto.medicamentos[0].sw_antibiotico)
                            this.evaluacion_Visual('refrigerado',this.producto.medicamentos[0].sw_refrigerado == '1',this.producto.medicamentos[0].sw_refrigerado)
                            this.evaluacion_Visual('alimentoParental',this.producto.medicamentos[0].sw_refrigerado == '1',this.producto.medicamentos[0].sw_refrigerado)
                            this.evaluacion_Visual('farmacoVigilancia',this.producto.medicamentos[0].sw_farmacovigilancia == '1',this.producto.medicamentos[0].sw_farmacovigilancia)
                            
                            this.secondFormGroup = new FormGroup({
                                grupo: new FormControl({value: this.valueGruposCP.descripcion, disabled: true }),
                                clase: new FormControl({value: this.valueClases.descripcion, disabled: true }),
                                subclase: new FormControl({value: this.valueSubClases.descripcion, disabled: true }),
                                // consecutivo: new FormControl({value: this.producto.producto_id, disabled: true }),
                                // codProducto: new FormControl({value: this.producto.codigo_producto, disabled: true }),
                                consecutivo: new FormControl({value: this.firstFormGroup.value.consecutivo, disabled: true }),
                                codProducto: new FormControl({value: this.firstFormGroup.value.codProducto, disabled: true }),
                                descripcion: new FormControl({value: this.firstFormGroup.value.descripcion.toUpperCase(), disabled: true }),
                                concentracion: new FormControl({value: this.firstFormGroup.value.presentacionPor, disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos }),
                                codConcentracion: new FormControl({value: this.producto.medicamentos[0].cod_concentracion, disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos }),
                                codCum: new FormControl({value: this.producto.codigo_cum?.toUpperCase(), disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos }),
                                perfilTerapeutico: new FormControl({value: '', disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos }),
                                regInvima: new FormControl({value: this.producto.codigo_invima, disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos }),
                                codSISDIS: new FormControl({value: this.producto.codigo_sisdis ?? '', disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos }),
                                codIum: new FormControl({value: this.producto.codigo_alterno, disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos }),
                                codFofo: new FormControl({value: this.producto.codigo_fofo?.toUpperCase(), disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos }),
                                acuerdoPos: new FormControl({value: this.producto.cod_acuerdo228_id ?? '', disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos}),
                                ripsNoPos: new FormControl({value: this.producto.rips_no_pos, disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos}),
                                precioReg: new FormControl({value: '', disabled: !this.validacionPermisos.sw_crear_productos_gt_codificacion_productos })
                            })
                        });
                    }
                } 
            }
        }
    }

    async crearProductoInsumo(){
        let obj = {
            grupoId: this.valueGruposCP.grupo_id,
            grupoDescr: this.valueGruposCP.dscrpcion,
            claseId: this.valueClases.clase_id,
            claseDescr: this.valueClases.dsc,
            subClaseId: this.valueSubClases.subclase_id,
            subClaseDescr: this.valueSubClases.dsc,
            consecutivo: this.consecutivo,
            codProducto: this.codProducto,
            descripcion: this.firstFormGroup.value.descripcion.toUpperCase(),
            descripcionAbrv: this.firstFormGroup.value.descripcion_abrv.toUpperCase(),
            dci: this.firstFormGroup.value.dci,
            codCum: this.firstFormGroup.value.codCum?.toUpperCase(),
            codBarras: this.firstFormGroup.value.codBarras.toUpperCase(),
            fabricanteId: this.valueFabricante?.id,
            paisId: this.valuePaises?.id,
            productoPos: this.item_evalucionVisual.productoPos.value,
            acuerdoPos: this.firstFormGroup.value.acuerdoPos,
            ripsNoPos: this.firstFormGroup.value.ripsNoPos,
            codSisdis: this.item_evalucionVisual.codSisdis.value,
            codIum: this.firstFormGroup.value.codIum,
            codigoSISDIS: this.firstFormGroup.value.codSISDIS,
            unidadMedidaId: this.valueUnidadMedida?.id,
            cantidadUnidMed: this.firstFormGroup.value.presentacionPor.toUpperCase(),
            presentacionComerId: this.valuePresentacionComerc.codigo,
            cantidadComerc: this.firstFormGroup.value.comercialPor.trim().toUpperCase(),
            perfilTeraId: this.valuePerfilTera?.id,
            codUnspscId: this.valueCodigoUNSCP?.id,
            codMensaje: this.firstFormGroup.value.codMensaje.toUpperCase(),
            codMinDefensa: this.firstFormGroup.value.codMinDefensa,
            codRegInvima: this.firstFormGroup.value.regInvima,
            estadoInvimaId: this.valueEstadoInvima?.id,
            fechaRegInvima: this.fechaVenRInvima,
            titularRegInvimaId: this.valueTitularRI.id,
            iva: this.firstFormGroup.value.iva,            
            generico: this.item_evalucionVisual.generico.value !== null && this.item_evalucionVisual.generico.value !== 0 ? this.item_evalucionVisual.generico.value : 0,
            ventaDirecta: this.item_evalucionVisual.ventaDirecta.value !== null && this.item_evalucionVisual.ventaDirecta.value !== 0 ? this.item_evalucionVisual.ventaDirecta.value : 0,
            tipoProductoId: this.valueTipoProducto?.id,
            codAdminPresenId: this.valueCodAdminPres.id,
            tratamientoEspecId: this.valueTrtmientosEspc?.id,
            regulado: this.item_evalucionVisual.regulado.value,
            precioRegulado: this.firstFormGroup.value.precioReg,
            tipoRiesgoId: this.valueTiposRiesgos?.id,
            cantidadBlister: this.firstFormGroup.value.cantBlister.trim(),
            codFofo: this.firstFormGroup.value.codFofo.trim().toUpperCase(),
            swTipoEmpresa: JSON.parse(localStorage.getItem('data')).sw_tipo_empresa
        }
        
        let validaObj = {
            codigoProducto: this.codProducto
        }
        const validaCodProducto = await this.CPService.get('listaProductosCreadosBuscados', validaObj)
        
        if (validaCodProducto.error == false) {
            if (validaCodProducto.payload.length > 0) {
                this._snackBar.open('Ya se encuentra un producto creado con este codigo: '+this.codProducto, 'e')
            }else{
                const response = await this.CPService.post('insertInsumo', obj)
                if(this._snackBar.valError(response)) return;
                if (!response.error) {
                    this._snackBar.open('Se Inserto correctamente', 's')
                    this.dialog.closeAll();
                }
            }
        }else{
            const response = await this.CPService.post('insertInsumo', obj)
                if(this._snackBar.valError(response)) return;
                if (!response.error) {
                    this._snackBar.open('Se Inserto correctamente', 's')
                    this.dialog.closeAll();
                }
        }

    }


    async actualizaProductoInsumo(){
        let obj = {
            grupoId: this.valueGruposCP.grupo_id,
            grupoDescr: this.valueGruposCP.dscrpcion,
            claseId: this.valueClases.clase_id,
            claseDescr: this.valueClases.dsc,
            subClaseId: this.valueSubClases.subclase_id,
            subClaseDescr: this.valueSubClases.dsc,
            // consecutivo: this.firstFormGroup.value.consecutivo,
            consecutivo: this.producto.producto_id,
            // codProducto: this.firstFormGroup.value.codProducto,
            codProducto: this.producto.codigo_producto,
            descripcion: this.firstFormGroup.value.descripcion.toUpperCase(),
            descripcionAbrv: this.firstFormGroup.value.descripcion_abrv.toUpperCase(),
            dci: this.firstFormGroup.value.dci,
            codCum: this.firstFormGroup.value.codCum.toUpperCase(),
            codBarras: this.firstFormGroup.value.codBarras.toUpperCase(),
            fabricanteId: this.valueFabricante?.id,
            paisId: this.valuePaises.id,
            productoPos: this.item_evalucionVisual.productoPos.value ?? '0',
            acuerdoPos: this.firstFormGroup.value.acuerdoPos,
            ripsNoPos: this.firstFormGroup.value.ripsNoPos,
            codSisdis: this.item_evalucionVisual.codSisdis.value ?? '0',
            codIum: this.firstFormGroup.value.codIum,
            codigoSISDIS: this.firstFormGroup.value.codSISDIS,
            unidadMedidaId: this.valueUnidadMedida.id,
            cantidadUnidMed: this.firstFormGroup.value.presentacionPor.toUpperCase(),
            presentacionComerId: this.valuePresentacionComerc.codigo,
            cantidadComerc: this.firstFormGroup.value.comercialPor.trim().toUpperCase(),
            perfilTeraId: this.valuePerfilTera.id,
            codUnspscId: this.valueCodigoUNSCP.id,
            codMensaje: this.firstFormGroup.value.codMensaje.toUpperCase(),
            codMinDefensa: this.firstFormGroup.value.codMinDefensa,
            codRegInvima: this.firstFormGroup.value.regInvima,
            estadoInvimaId: this.valueEstadoInvima?.id || null,
            fechaRegInvima: this.fechaVenRInvima,
            titularRegInvimaId: this.valueTitularRI.id,
            iva: this.firstFormGroup.value.iva,
            generico: this.item_evalucionVisual.generico.value !== null && this.item_evalucionVisual.generico.value !== 0 ? this.item_evalucionVisual.generico.value : 0,
            ventaDirecta: this.item_evalucionVisual.ventaDirecta.value !== null && this.item_evalucionVisual.ventaDirecta.value !== 0 ? this.item_evalucionVisual.ventaDirecta.value : 0,
            tipoProductoId: this.valueTipoProducto.id,
            codAdminPresenId: this.valueCodAdminPres.id,
            tratamientoEspecId: this.valueTrtmientosEspc?.id,
            regulado: this.item_evalucionVisual.regulado.value,
            precioRegulado: this.firstFormGroup.value.precioReg,
            tipoRiesgoId: this.valueTiposRiesgos.id,
            cantidadBlister: this.firstFormGroup.value.cantBlister.trim(),
            codFofo: this.firstFormGroup.value.codFofo.trim().toUpperCase(),
            swTipoEmpresa: JSON.parse(localStorage.getItem('data')).sw_tipo_empresa,            
            codProductoOld: this.producto.codigo_producto,
            codconsecutivoOld: this.producto.producto_id,
            claseIdOld: this.producto.clase_id,
            subClaseIdOld: this.producto.subclase_id,
            codConcentracion: this.valueCodAdminPres.id
        }

        const response = await this.CPService.post('actualizaInsumo', obj)
        if(this._snackBar.valError(response)) return;
        if (!response.error) {
            this._snackBar.open('Se Actualizo correctamente el producto', 's')
            this.dialog.closeAll();
        }
    }

    async crearProductoMedicamento(){
        let obj = {
            grupoId: this.valueGruposCP.grupo_id,
            grupoDescr: this.valueGruposCP.dscrpcion,
            claseId: this.valueClases.clase_id,
            claseDescr: this.valueClases.dsc,
            subClaseId: this.valueSubClases.subclase_id,
            subClaseDescr: this.valueSubClases.dsc,
            consecutivo: this.consecutivo,
            codProducto: this.codProducto,
            descripcion: this.firstFormGroup.value.descripcion.toUpperCase(),
            descripcionAbrv: this.firstFormGroup.value.descripcion_abrv.toUpperCase(),
            dci: this.firstFormGroup.value.dci,
            codBarras: this.firstFormGroup.value.codBarras.toUpperCase(),
            fabricanteId: this.valueFabricante?.id,
            paisId: this.valuePaises?.id,
            unidadMedidaId: this.valueUnidadMedida?.id,
            cantidadUnidMed: this.firstFormGroup.value.presentacionPor.toUpperCase(),
            presentacionComerId: this.valuePresentacionComerc?.codigo,
            cantidadComerc: this.firstFormGroup.value.comercialPor.trim().toUpperCase(),
            codMensaje: this.firstFormGroup.value.codMensaje.toUpperCase(),
            codMinDefensa: this.firstFormGroup.value.codMinDefensa,
            iva: this.firstFormGroup.value.iva,
            cantidadBlister: this.firstFormGroup.value.cantBlister.trim(),
            diasVencimiento: this.firstFormGroup.value.diasPrevVenci,
            tipoProductoId: this.valueTipoProducto?.id,
            codAdminPresenId: this.valueCodAdminPres?.id,
            tratamientoEspecId: this.valueTrtmientosEspc?.id,
            generico: this.item_evalucionVisual.generico.value !== null && this.item_evalucionVisual.generico.value !== 0 ? this.item_evalucionVisual.generico.value : 0,
            ventaDirecta: this.item_evalucionVisual.ventaDirecta.value !== null && this.item_evalucionVisual.ventaDirecta.value !== 0 ? this.item_evalucionVisual.ventaDirecta.value : 0,
            electrolitos: this.item_evalucionVisual.liquidoElectrolitos.value !== null && this.item_evalucionVisual.liquidoElectrolitos.value !== 0 ? this.item_evalucionVisual.liquidoElectrolitos.value : 0,
            alimentoEteral: this.item_evalucionVisual.alimentoEnteral.value !== null && this.item_evalucionVisual.alimentoEnteral.value !== '' ? this.item_evalucionVisual.alimentoEnteral.value : 0, 
            codAnatoFarmacologico: '0000',
            codPrincipioActivo: this.valueSubClases.subclase_id,
            codFormaFarmacologica: 'XXXX',
            descpAlerta: '',
            farmacoVigilancia: '',
            swManejoLuz: '',
            productoPos: '',
            codCum: '',
            swUsoControlado: '',
            swAntibiotico: '',
            swRefrigerado: '',
            swAlimentoParental: '',
            codConcentracion: '',
            concentracion: this.firstFormGroup.value.presentacionPor,
            swTipoEmpresa: JSON.parse(localStorage.getItem('data')).sw_tipo_empresa
        }

        let validaObj = {
            codigoProducto: this.codProducto
        }

        const validaCodProducto = await this.CPService.get('listaProductosCreadosBuscados', validaObj)

        if (validaCodProducto.error == false) {
            if (validaCodProducto.payload.length > 0) {
                this._snackBar.open('Ya se encuentra un producto creado con este codigo: '+this.codProducto, 'e')
            }else{
                const response = await this.CPService.post('insertMedicamento', obj)
                if(this._snackBar.valError(response)) return;
                if (!response.error) {
                    this._snackBar.open('Se Inserto correctamente', 's')
                    this.dialog.closeAll();
                }
            }
        }else{
            const response = await this.CPService.post('insertMedicamento', obj)
            if(this._snackBar.valError(response)) return;
            if (!response.error) {
                this._snackBar.open('Se Inserto correctamente', 's')
                this.dialog.closeAll();
            }
        }


    }

    async actualizarProductoMedicamento(){
        let obj = {
            grupoId: this.valueGruposCP.grupo_id,
            grupoDescr: this.valueGruposCP.dscrpcion,
            claseId: this.valueClases.clase_id,
            claseDescr: this.valueClases.dsc,
            subClaseId: this.valueSubClases.subclase_id,
            subClaseDescr: this.valueSubClases.dsc,
            // consecutivo: this.firstFormGroup.value.consecutivo,
            consecutivo: this.producto.producto_id,
            // codProducto: this.firstFormGroup.value.codProducto,
            codProducto: this.producto.codigo_producto,
            descripcion: this.firstFormGroup.value.descripcion.toUpperCase(),
            descripcionAbrv: this.firstFormGroup.value.descripcion_abrv.toUpperCase(),
            dci: this.firstFormGroup.value.dci,
            codBarras: this.firstFormGroup.value.codBarras.toUpperCase(),
            fabricanteId: this.valueFabricante?.id,
            paisId: this.valuePaises?.id,
            unidadMedidaId: this.valueUnidadMedida?.id,
            cantidadUnidMed: this.firstFormGroup.value.presentacionPor.toUpperCase(),
            presentacionComerId: this.valuePresentacionComerc.codigo,
            cantidadComerc: this.firstFormGroup.value.comercialPor.trim().toUpperCase(),
            codMensaje: this.firstFormGroup.value.codMensaje.toUpperCase(),
            codMinDefensa: this.firstFormGroup.value.codMinDefensa,
            iva: this.firstFormGroup.value.iva,
            cantidadBlister: this.firstFormGroup.value.cantBlister.trim(),
            diasVencimiento: this.firstFormGroup.value.diasPrevVenci,
            tipoProductoId: this.valueTipoProducto?.id,
            codAdminPresenId: this.valueCodAdminPres?.id,
            tratamientoEspecId: this.valueTrtmientosEspc?.id,
            generico: this.item_evalucionVisual.generico.value !== null && this.item_evalucionVisual.generico.value !== 0 ? this.item_evalucionVisual.generico.value : 0,
            ventaDirecta: this.item_evalucionVisual.ventaDirecta.value !== null && this.item_evalucionVisual.ventaDirecta.value !== 0 ? this.item_evalucionVisual.ventaDirecta.value : 0,
            electrolitos: this.item_evalucionVisual.liquidoElectrolitos.value !== null && this.item_evalucionVisual.liquidoElectrolitos.value !== 0 ? this.item_evalucionVisual.liquidoElectrolitos.value : 0,
            alimentoEteral: this.item_evalucionVisual.alimentoEnteral.value !== null && this.item_evalucionVisual.alimentoEnteral.value !== '' ? this.item_evalucionVisual.alimentoEnteral.value : 0, 

            // Segunda parte de envio de formulario
            codPrincipioActivo: this.valuePrincipioActivo.cod_principio_activo,
            concentracion: this.firstFormGroup.value.presentacionPor,
            codConcentracion: this.valueCodConcentracion?.id,
            codCum: this.secondFormGroup.value.codCum.toUpperCase(),
            codAnatoFarmacologico: this.valuePerfilTera?.id,
            perfilTeraId: this.valuePerfilTera?.id,
            codUnspscId: this.valueCodigoUNSCP?.id,
            codRegInvima: this.secondFormGroup.value.regInvima.toUpperCase(),
            estadoInvimaId: this.valueEstadoInvima?.id,
            tipoRiesgoId: this.valueTiposRiesgos?.id,
            // fechaRegInvima: this.fechaVenRInvima,
            fechaRegInvima: this.fechaVenRInvima === null || this.fechaVenRInvima === undefined ? this.fechaActual : this.fechaVenRInvima,
            titularRegInvimaId: this.valueTitularRI?.id,
            codSisdis: this.item_evalucionVisual.codSisdis.value ?? '0',
            codIum: this.secondFormGroup.value.codIum?.toUpperCase(),
            codigoSISDIS: this.secondFormGroup.value.codSISDIS.toUpperCase(),
            productoPos: this.item_evalucionVisual.productoPos.value ?? '0',
            acuerdoPos: this.secondFormGroup.value.acuerdoPos ?? '',
            ripsNoPos: this.secondFormGroup.value.ripsNoPos ?? '',
            swManejoLuz: this.item_evalucionVisual.manejoLuz.value !== null && this.item_evalucionVisual.manejoLuz.value !== '' ? this.item_evalucionVisual.manejoLuz.value : '0',
            swUsoControlado: this.item_evalucionVisual.usoControlado.value !== null && this.item_evalucionVisual.usoControlado.value !== '' && this.item_evalucionVisual.usoControlado.value !== "" ? this.item_evalucionVisual.usoControlado.value : '0',
            swAntibiotico: this.item_evalucionVisual.antibiotico.value !== null && this.item_evalucionVisual.antibiotico.value !== '' && this.item_evalucionVisual.antibiotico.value !== "" ? this.item_evalucionVisual.antibiotico.value : '0',
            swRefrigerado: this.item_evalucionVisual.refrigerado.value !== null && this.item_evalucionVisual.refrigerado.value !== '' ? this.item_evalucionVisual.refrigerado.value : '0',
            swAlimentoParental: this.item_evalucionVisual.alimentoParental.value !== null && this.item_evalucionVisual.alimentoParental.value !== '' ? this.item_evalucionVisual.alimentoParental.value : '0',
            farmacoVigilancia: this.item_evalucionVisual.farmacoVigilancia.value !== null && this.item_evalucionVisual.farmacoVigilancia.value !== '' ? this.item_evalucionVisual.farmacoVigilancia.value : '0',
            descpAlerta: this.descripFarmacoVig,
            nivelesAtencion: this.item_evaluacionNvlAtencion,
            nivelesUso: this.item_evaluacionNvlUso,
            regulado: this.item_evalucionVisual.regulado.value,
            viasAdministracion: this.selectedViasAdmin,
            codFofo: this.secondFormGroup.value.codFofo.trim().toUpperCase(),
            codProductoOld: this.producto.codigo_producto,
            codconsecutivoOld: this.producto.producto_id,
            claseIdOld: this.producto.clase_id,
            subClaseIdOld: this.producto.subclase_id,
            swTipoEmpresa: JSON.parse(localStorage.getItem('data')).sw_tipo_empresa
        }

        console.log("actualizarProductoMedicamento --------------------- ", obj, " \nfechaRegInvima ---------- ", this.fechaVenRInvima);
        
        
        const response = await this.CPService.post('actualizaMedicamento', obj)
        // if(this._snackBar.valError(response)) return;
        if (response.error) this._snackBar.open(response.payload, 'e')
        if (!response.error) {
            this._snackBar.open('Se Actualizo correctamente', 's')
            this.dialog.closeAll();
        }
        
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

    onKeyPress(event: KeyboardEvent) {
        const inputChar = String.fromCharCode(event.keyCode);
        const pattern = /^[0-9]*$/;
        const newValue = this.ivaValue + inputChar;
    
        if (!pattern.test(inputChar) || newValue.length > 2) {
          event.preventDefault();
        }
    }

    onKeyPressAll(event: KeyboardEvent) {
        const inputChar = String.fromCharCode(event.keyCode);
        const pattern = /^[0-9]*$/;
    
        if (!pattern.test(inputChar)) {
          event.preventDefault();
        }
    }

    selectAll(select: MatSelect, values, array) {
        select.value = values;
        array = values;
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

    async listarUnidadMedida(){
        const response = await this.CPService.get('listarUnidadMedida', {})
        if(this._snackBar.valError(response)) return;
        this.listaUnidadMedida = response.payload
    }

    async listarPresentacionComerc(){
        const response = await this.CPService.get('listarPresentacionComerc', {})
        if(this._snackBar.valError(response)) return;
        this.listaPresentacionComerc = response.payload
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
    
    async listarPrincipiosActivos(){
        const response = await this.CPService.get('listarPrincipiosActivos', {})
        if(this._snackBar.valError(response)) return;
        this.listaPrincipioActivo = response.payload
    }
    
    async listarTratamientosEspci(){
        const response = await this.CPService.get('listarTratamientosEspci', {})
        if(this._snackBar.valError(response)) return;        
        response.payload.unshift({descripcion: '-- NO SE USA EN TRATAMIENTOS ESPECIALES --', id: null});
        this.listaTrtmientosEspc = response.payload
    }
    
    async listarCUNSCP(terminoBusqueda){
        const response = await this.CPService.get('listarCUNSCP', {terminoBusqueda})
        if(this._snackBar.valError(response)) return;
        this.listaCodigoUNSCP = response.payload        

        if (this.listaCodigoUNSCP.length > 0) {
            if (terminoBusqueda.includes("-")) {
                this.valueCodigoUNSCP = {
                    id: this.listaCodigoUNSCP[0].id,
                    descripcion: this.listaCodigoUNSCP[0].descripcion
                }
                return this.listaCodigoUNSCP[0]
            } else {
                return this.listaCodigoUNSCP
            }
        }else{
            this.valueCodigoUNSCP = {
                id: '',
                descripcion: ''
            }

            return this.listaCodigoUNSCP.push(this.valueCodigoUNSCP)
        }

    }

    async validaCUNSCP(terminoBusqueda){
        const response = await this.CPService.get('listarCUNSCP', {terminoBusqueda})
        if(this._snackBar.valError(response)) return;
        if (response.payload.length <= 0) {
            // if (this.valueCodigoUNSCP?.id == '') {
            //     return false
            // }else{
            //     return false
            // }
            return false
        }else{
            if (this.valueCodigoUNSCP?.id == '') {
                return true
            }else{
                return false
            }
        }        
    }
    
    async listarViasAdministracion(){
        let obj = {
            codProducto: this.codProducto
        }
        
        const response = await this.CPService.get('listarViasAdministracion', obj)
        if(this._snackBar.valError(response)) return;
        this.viasAdministracion = response.payload
    }

    async validaClaseSub(obj){
        const response = await this.CPService.get('validaClaseSub',obj)
        if(this._snackBar.valError(response)) return;
        this.validaClaseSubclase = response.payload
    }

    async listarGrupos(){
        const response = await this.CPService.get('listarGrupos', {})
        if(this._snackBar.valError(response)) return;
        this.listaGruposCP = response.payload
    }
    
    async listarClases(){

        let obj = {
            grupo_id: this.valueGruposCP.grupo_id,
            data: this.data.estado
        }

        const response = await this.CPService.get('listarClases', obj)
        if(this._snackBar.valError(response)) return;
        console.log("listarClases --------------------- ", response);
        
        this.listaClases = response.payload        
    }

    async listarSubClases(){
        console.log("que llega aqui ", this.valueClases);
        
        let obj = {
            grupo_id: this.valueGruposCP.grupo_id,
            clase_id: this.valueClases.clase_id,
            swMedicamento: this.valueGruposCP.sw_medicamento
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
        
        let consecutivoValida

        if (this.producto && this.producto.producto_id) {            
            consecutivoValida = this.producto.producto_id;
        } else {        
            consecutivoValida = this.consecutivo;
        }        

        let obj2 = {
            // consecutivo: this.producto.producto_id,
            consecutivo: consecutivoValida,
            grupoId: this.valueGruposCP.grupo_id,
            claseId: this.valueClases.clase_id,
            subclaseId: this.valueSubClases.subclase_id
        }

        await this.validaClaseSub(obj2)

        if (this.data.estado == 0) {
            let validaObj = {
                codigoProducto: this.codProducto
            }
            const validaCodProducto = await this.CPService.get('listaProductosCreadosBuscados', validaObj)
            if (!validaCodProducto.error) {
                if (validaCodProducto.payload.length > 0) {
                    this._snackBar.open('Ya se encuentra un producto creado con este codigo: '+this.codProducto, 'e')
                }            
            }            
        }

    }
        
    async asignar(campo:string, $event){

        
        
        this[campo] = $event;        
        console.log("campo -------------------- ", campo, " \n -------------------- ", this.valueSubClases);
        if (campo == 'valueGruposCP') {
            await this.listarClases()
        }else if (campo == 'valueClases'){
            await this.listarSubClases()
        }else if (campo == 'valueSubClases'){
            await this.listarConsecutivo()
        }else if(campo == 'valuePerfilTera'){
            await this.listarCUNSCP($event.codificacion_dian)
        }

        if (campo === 'valueClases' && this.valueSubClases !== undefined) {
            console.log('Mensaje de log: La condición se cumple. Campo es "valueClases" y valueSubClases no es undefined.');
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
            
            let variable = index.trim()
            this.item_evalucionVisual[variable].sw_cumple = valor;
            this.item_evalucionVisual[variable].value = value;
        }
    }

    validateCodIumLength() {

        const codIum = this.firstFormGroup.get('codIum');
        const value = codIum?.value || '';
        const isValidLength = this.codIumLengths.some(length => value.length === length);
      
        if (!isValidLength) {
          codIum?.setErrors({ invalidLength: true });
          return false
        } else {
          codIum?.setErrors(null);
          return true
        }
    }

    validateCodIumLengthSecond() {
        const codIum = this.secondFormGroup.get('codIum');
        const value = codIum?.value || '';
        const isValidLength = this.codIumLengths.some(length => value.length === length);
      
        if (!isValidLength) {
          codIum?.setErrors({ invalidLength: true });
          return false
        } else {
          codIum?.setErrors(null);
          return true
        }
    }
      

    async finalizarStep(){

        // if (!this.validacionPermisos.sw_crear_productos_gt_codificacion_productos) {
        //     this._snackBar.open('Primero se debe diligenciar ')
        // }

        if (this.secondFormGroup.value.ripsNoPos === '') {
            this.secondFormGroup.value.ripsNoPos = null
        }

        if (this.secondFormGroup.value.codFofo == '' || this.secondFormGroup.value.codFofo == null || this.secondFormGroup.value.codFofo == undefined) {
            this._snackBar.open("Campo codigo fofo es obligatorio", 'e')
        }else if (this.valuePerfilTera == '' || this.valuePerfilTera == undefined){
            this._snackBar.open("Campo perfil terapeutico es obligatorio", 'e')
        }else if (await this.validaCUNSCP(this.valuePerfilTera.codificacion_dian)){
            this._snackBar.open("Campo codigo UNSPSC es obligatorio", 'e')
        }else if (this.secondFormGroup.value.codCum == '' || this.secondFormGroup.value.codCum == null || this.secondFormGroup.value.codCum == undefined){
            this._snackBar.open("Campo codigo cum es obligatorio", 'e')
        }else if (this.secondFormGroup.value.regInvima == '' || this.secondFormGroup.value.regInvima == null || this.secondFormGroup.value.regInvima == undefined){
            this._snackBar.open("Campo registro invima es obligatorio", 'e')
        }else if (this.valueTitularRI == '' || this.valueTitularRI == undefined){
            this._snackBar.open("Campo titular registro invima es obligatorio", 'e')
        }else if (this.valueEstadoInvima == null || this.valueEstadoInvima == undefined || this.valueEstadoInvima?.id == '' || this.valueEstadoInvima?.id == null){
            this._snackBar.open("Campo estado invima es obligatorio", 'e')
        }else if (this.selectedViasAdmin.length <= 0){
            this._snackBar.open("Debe seleccionar la via de administracion", 'e')
        }else if (this.valueTiposRiesgos == '' || this.valueTiposRiesgos == undefined || this.valueTiposRiesgos.dscp == '') {
            this._snackBar.open("Campo tipos de riesgos es obligatorio", 'e')
        }else if (this.valueCodConcentracion == '' || this.valueCodConcentracion == undefined) {
            this._snackBar.open("Campo codigo concentracion es obligatorio", 'e')
        }else if (!this.validarObjeto(this.item_evaluacionNvlAtencion, 'Nivel atencion')) {
        }else if (!this.validarObjeto(this.item_evaluacionNvlUso, 'Nivel uso')) {
        }else if (this.item_evalucionVisual.codSisdis.value == null || this.item_evalucionVisual.codSisdis.value == undefined){
            this._snackBar.open("Seleccion de campo maneja codigo sisdis es obligatorio", 'e')
        }else if (this.item_evalucionVisual.codSisdis.sw_cumple == false && !this.validateCodIumLengthSecond()) {
            this._snackBar.open("El codigo Ium debe ser de 8, 12 o 15 caracteres", 'e')
        }else if (this.item_evalucionVisual.codSisdis.sw_cumple == true && this.secondFormGroup.value.codSISDIS.trim() === '') {
            this._snackBar.open("El codigo SISDIS es obligatorio", 'e')
        }else if (this.item_evalucionVisual.productoPos.value == null || this.item_evalucionVisual.productoPos.value == undefined){
            this._snackBar.open("Seleccion de campo producto pos es obligatorio", 'e')
        }else if (this.item_evalucionVisual.productoPos.sw_cumple === false && this.secondFormGroup.value.ripsNoPos === null) {
            this._snackBar.open("Rip no pos es obligatorio", 'e')
        }else if (this.item_evalucionVisual.productoPos.sw_cumple === true && this.secondFormGroup.value.acuerdoPos.trim() === '') {
            this._snackBar.open("Acuerdo pos es obligatorio", 'e')
        }else if (this.item_evalucionVisual.manejoLuz.value == '' || this.item_evalucionVisual.manejoLuz.value == undefined) {
            this._snackBar.open("Seleccion de campo manejo de luz es obligatorio", 'e')
        }else if (this.item_evalucionVisual.usoControlado.value == ' ' || this.item_evalucionVisual.usoControlado.value == undefined) {
            this._snackBar.open("Seleccion de campo uso controlado es obligatorio", 'e')
        }else if (this.item_evalucionVisual.antibiotico.value == ' ' || this.item_evalucionVisual.antibiotico.value == undefined) {
            this._snackBar.open("Seleccion de campo *S1* Antibiotico es obligatorio", 'e')
        }else if (this.item_evalucionVisual.refrigerado.value == '' || this.item_evalucionVisual.refrigerado.value == undefined) {
            this._snackBar.open("Seleccion de campo Refrigerado es obligatorio", 'e')
        }else if (this.item_evalucionVisual.alimentoParental.value == '' || this.item_evalucionVisual.alimentoParental.value == undefined) {
            this._snackBar.open("Seleccion de campo Alimento Parenteral es obligatorio", 'e')
        }else if (this.item_evalucionVisual.farmacoVigilancia.value == '' || this.item_evalucionVisual.farmacoVigilancia.value == undefined) {
            this._snackBar.open("Seleccion de campo Farmacovigilancia es obligatorio", 'e')
        }else if (this.item_evalucionVisual.regulado.value == null || this.item_evalucionVisual.regulado.value == undefined) {
            this._snackBar.open("Seleccion de campo regulado es obligatorio", 'e')
        }else if (this.fechaVenRInvima == format(this.fechaActual, 'yyyy-M-d') && this.validaFecha  == false) {
            const dialogRef = this.dialog.open(DialogConfirmarComponent, {
                data: {title: 'Mensaje Informativo', mensaje: 'Realice el cambio de la Fecha de Vencimiento R. Invima, si es posible.', _quitarBotones: true},
            });

            dialogRef.afterClosed().subscribe(async result => {
                this.validaFecha = true
            })
        }else{
            console.log("format(this.fechaActual, 'yyyy-M-dd') ---------------------- ", format(this.fechaActual, 'yyyy-M-d'), "\n fecha -------------- ", this.fechaVenRInvima);
            
            this.actualizarProductoMedicamento()
        }
    }

    validarObjeto(obj, nombre) {
        let cumpleTrue = false;
        let cumpleFalse = false;

        for (const key in obj) {
            if (obj.hasOwnProperty(key)) {
            if (obj[key].sw_cumple === true) {
                cumpleTrue = true;
            } else {
                cumpleFalse = true;
            }
            }
        }

        if (!cumpleTrue) {
            this._snackBar.open('Se debe seleccionar minimo un '+nombre, 'e')
            return false;
        }

        return true; // El objeto es válido
    }
}