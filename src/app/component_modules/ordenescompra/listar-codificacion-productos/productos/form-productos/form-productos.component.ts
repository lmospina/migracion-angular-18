import { Component, Inject, OnInit } from "@angular/core";
import { Router } from '@angular/router';
import Tabla from '../../../../../helpers_g/tabla';
import { CodificacionProductosService } from '../../../../../services/ordenescompra/codificacion-productos/codificacionProductos.service'
import { SnackBarService } from '../../../../../services/snackBar/snack-bar.service';
import  ComunicacionesService  from '../../../../../services/comunicaciones.service';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import  { NgDialogAnimationService }  from '../../../../../services/dialog.service';
import { FormBuilder, FormControl, FormGroup, } from "@angular/forms";


@Component({
    selector: 'app-form-productos',
    templateUrl: './form-productos.component.html',
    styleUrls: ['./form-productos.component.scss']
})

export class FormProductos implements OnInit {

    firstFormGroup: FormGroup
    secondFormGroup: FormGroup
    thirdFormGroup: FormGroup
    grupoP: any
    claseP: any
    listaPaises: any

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

        this.grupoP =  this.data.producto.grupo_id + " " + this.data.producto.grupo
        this.claseP = this.data.producto.clase_id + " " + this.data.producto.clase 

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
            
        })
    }

    async listarPaises(){
        const response = await this.CPService.get('listarPaises', {codigo_producto: this.data})
        if(this._snackBar.valError(response)) return;
        this.listaPaises = response.payload 
        console.log("this.listaPaises ----------------- ", this.listaPaises);        
    }

    asignar(model: string, event: any) {
        this[model] = event;
    }

}