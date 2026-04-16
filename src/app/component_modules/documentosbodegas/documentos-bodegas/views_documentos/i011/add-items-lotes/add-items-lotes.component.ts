import { Component, Inject, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef } from '@angular/material/legacy-dialog';
import { Router } from "@angular/router";
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';
import Tabla from 'src/app/helpers_g/tabla';
import Texto from 'src/app/helpers_g/texto';
import { I011Service } from 'src/app/services/bodegas/I011/i011.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { I011Component } from '../i011.component'
import { FormBuilder, FormGroup } from '@angular/forms';
import { element } from 'protractor';


@Component({
    selector: 'app-add-items-lotes',
    templateUrl: './add-items-lotes.component.html',
    styleUrls: ['../i011.component.scss']
})
export class AddItemsLotes implements OnInit {

    // -------------------------- Variables + Constructor -------------------------- \\

    config = { ctrl: this }
    formularios: FormGroup[] = []
    doc_tmp_id: any = 0

    constructor(
        public dialogRef: MatDialogRef<I011Component>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        public tabla: Tabla,
        public texto: Texto,
        private formBuilder: FormBuilder,
        private _snackBar: SnackBarService,
        private service: I011Service,
        public dialog: MatDialog,
    ) { }

    //---------------------------------Funciones---------------------------------//

    async ngOnInit(): Promise<void> {
        console.log("AddItemsLotes ------------------------- ", this.data);
        this.data.doc_tmp_id != 0 ? this.doc_tmp_id = this.data.doc_tmp_id : this.doc_tmp_id = this.doc_tmp_id
        this.agregarFormulario()
    }

    agregarFormulario(): void {
        const formulario = this.formBuilder.group({
            lote: [null],
            fechaVencimiento: [null],
            cantidad: [null],
        })
        this.formularios.push(formulario)
    }

    async asignarForm(campo: string, $event, index) {
        // this.formularios[index].value[campo] = $event
        this.formularios[index].get(campo).setValue($event)
        if (campo == 'fechaVencimiento') {
            this.formularios[index].get(campo).setValue($event)
        }
    }

    eliminarFormulario(): void {
        let index = this.formularios.length - 1
        this.formularios.splice(index, 1)
    }

    async adicionarProducto() {
        let cantidadTotal = 0
        let valoresNull = false;

        for (const obj of this.formularios) {
            if (obj.value.lote == null) {
                valoresNull = true;
                break; // Si encontramos un val null, no es necesario seguir buscando
            } else if (obj.value.fechaVencimiento == null) {
                valoresNull = true;
                break; // Si encontramos un val null, no es necesario seguir buscando
            } else if (obj.value.cantidad == null) {
                valoresNull = true;
                break; // Si encontramos un val null, no es necesario seguir buscando
            }
        }

        if (valoresNull) {
            this._snackBar.open('Todos los campos se deben diligenciar para poder continuar', 'e')
        } else {
            this.formularios.forEach(element => {
                cantidadTotal += parseInt(element.value.cantidad)
            });

            if (cantidadTotal > this.data.row.cantidad) {
                this._snackBar.open('la cantidad ingresada no puede superar la cantidad enviada', 'w');
                return;
            }

            if (this.data.doc_tmp_id == 0) {
                let respuesta = await this.newDocTemporal()
                this.doc_tmp_id = respuesta
            }
            for (const element of this.formularios) {
                await this.agregarItem(this.data.row, element.value);
            }
            this.dialogRef.close({ doc_tmp_id: this.doc_tmp_id })

        }
    }


    //-----------------------------------Tabla-----------------------------------//



    //---------------------------------Servicios---------------------------------//

    async newDocTemporal() {
        this.service.comunicacionesService.showLoader()
        let obj = {
            bodega_doc_id: this.data.bodega_doc_id,
            numero_doc: this.data.numero_doc,
            empresa_envia: this.data.empresa_envia,
            abreviatura: this.data.abreviatura,
            observacion: this.data.observacion
        }
        let result = await this.service.post('newDocTemporal', obj)
        this.service.comunicacionesService.hideLoader()
        if (this._snackBar.valError(result)) return;
        this._snackBar.open(`Temporal guardado correctamente`);
        return result.payload.doc_tmp_id
    }

    async agregarItem(producto, form) {
        this.service.comunicacionesService.showLoader()
        let obj = {
            codigoProducto: producto.codigo_producto,
            cantidad: form.cantidad,
            item_id: producto.movimiento_id,
            novedadId: producto.novedad,
            novedadAnexa: producto.novedadAnexa,
            numero_doc: this.data.numero_doc,
            empresa_envia: this.data.empresa_envia,
            lote: form.lote,
            fechaVencimiento: form.fechaVencimiento,
            total_costo: producto.total_costo,
            docTmpId: this.doc_tmp_id
        }
        let result = await this.service.post('agregarItem', obj)
        this.service.comunicacionesService.hideLoader()
        if (this._snackBar.valError(result)) return;
        this._snackBar.open(`producto agregado correctamente`);
    }
}
