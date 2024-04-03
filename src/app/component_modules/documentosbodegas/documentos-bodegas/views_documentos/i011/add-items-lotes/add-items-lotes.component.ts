import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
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
    
    config = {ctrl: this}
    formularios: FormGroup[] = []

    constructor(
        public dialogRef: MatDialogRef<I011Component>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        public tabla: Tabla,
        public texto: Texto,
        private formBuilder: FormBuilder,
        private _snackBar: SnackBarService,
        private  service: I011Service,
        public dialog: MatDialog,
    ) {}

    //---------------------------------Funciones---------------------------------//

    async ngOnInit(): Promise<void> {
        console.log("AddItemsLotes ------------------------- ", this.data);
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

    async asignarForm(campo:string, $event, index){
        // this.formularios[index].value[campo] = $event
        this.formularios[index].get(campo).setValue($event)
        if(campo == 'fechaVencimiento'){
          this.formularios[index].get(campo).setValue($event)
        }
    }

    eliminarFormulario(): void {
        let index = this.formularios.length-1
        this.formularios.splice(index, 1)
    }

    adicionarProducto(){
        let cantidadTotal = 0
        let valoresNull = false;
        
        for (const obj of this.formularios) {
            if (obj.value.lote == null) {
                valoresNull = true;
                break; // Si encontramos un val null, no es necesario seguir buscando
            }else if (obj.value.fechaVencimiento == null) {
                valoresNull = true;
                break; // Si encontramos un val null, no es necesario seguir buscando
            }else if (obj.value.cantidad == null) {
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
                this._snackBar.open('la cantidad ingresada no puede superar la cantidad enviada', 'w')
            }else{
                this.formularios.forEach(async element => {
                    await this.agregarItem(this.data.row, element.value)
                    this.dialogRef.close()
                })
            }
        }
    }


    //-----------------------------------Tabla-----------------------------------//



    //---------------------------------Servicios---------------------------------//

    
    async agregarItem(producto, form){
        this.service.comunicacionesService.showLoader()
        let obj = {
            codigoProducto: producto.codigo_producto,
            cantidad: form.cantidad,
            item_id: producto.movimiento_id,
            novedadId: producto.novedad.novedad_devolucion_id,
            novedadAnexa: producto.novedadAnexa,
            numero_doc: this.data.numero_doc,
            empresa_envia: this.data.empresa_envia,
            lote: form.lote,
            fechaVencimiento: form.fechaVencimiento,
            total_costo: producto.total_costo,
            docTmpId: this.data.doc_tmp_id
        }
        let result = await this.service.post('agregarItem', obj)
        this.service.comunicacionesService.hideLoader()
        if (this._snackBar.valError(result)) return;
        this._snackBar.open(`producto agregado correctamente`);
    }
}