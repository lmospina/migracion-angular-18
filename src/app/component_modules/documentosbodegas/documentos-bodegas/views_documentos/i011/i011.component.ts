import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from "@angular/router";
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';
import Tabla from 'src/app/helpers_g/tabla';
import { I011Service } from 'src/app/services/bodegas/I011/i011.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';

@Component({
  selector: 'app-i011',
  templateUrl: './i011.component.html',
  styleUrls: ['./i011.component.scss']
})
export class I011Component implements OnInit {

    // -------------------------- Variables + Constructor -------------------------- \\

    config  = {ctrl: this}
    data: any
    doc_tmp_id: string 

    listaBodegas: any = []
    valueBodegas: any
    listaEmpresas: any = []
    valueEmpresas: any
    listaDocumento: any = []
    valueDocumento: any

    constructor(
        private router: Router,
        public tabla: Tabla,
        private _snackBar: SnackBarService,
        private  service: I011Service,
        public dialog: MatDialog,
    ) {this.data = this.router.getCurrentNavigation().extras.state}


    //---------------------------------Funciones---------------------------------//

    async ngOnInit(): Promise<void> {
        console.log("this.data in I008 >>> ", this.data);

        this.doc_tmp_id = (this.data.doc_tmp_id != null && this.data.doc_tmp_id != "") ? this.data.doc_tmp_id : this.doc_tmp_id;
    }

    asignar(campo:string, $event){
        this[campo] = $event;
        if (campo == 'valueDocumento') {
            this.listarDevoluciones()
        }
    }


    //-----------------------------------Tabla-----------------------------------//


    //---------------------------------Servicios---------------------------------//

    async listarBodegas(){
        let result = await this.service.get('listarBodegas', {})
        if(this._snackBar.valError(result)) return []
        return this.listaBodegas = result.payload
    }

    async listarEmpresas(){
        let result = await this.service.get('listarEmpresas', {})
        if(this._snackBar.valError(result)) return []
        return this.listaEmpresas = result.payload
    }

    async listarDevoluciones(){
        let obj = {
            bodega: this.valueBodegas.bodega,
            empresa: this.valueEmpresas.empresa_id
        }
        let result = await this.service.get('listarDevoluciones', obj)
        if(this._snackBar.valError(result)) return []
        return this.listaDocumento = result.payload
    }
}