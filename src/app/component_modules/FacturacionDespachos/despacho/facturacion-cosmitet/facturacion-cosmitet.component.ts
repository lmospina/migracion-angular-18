import { Component, OnInit } from '@angular/core';
import Tabla from '../../../../helpers_g/tabla';
import Form from '../../../../helpers_g/form';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import { FacturacionDespachosService } from '../../../../services/FacturacionDespachos/facturacion-despachos/facturacion-despachos.service';

@Component({
  selector: 'app-facturacion-cosmitet',
  templateUrl: './facturacion-cosmitet.component.html',
  styleUrls: ['./facturacion-cosmitet.component.scss']
})
export class FacturacionCosmitetComponent implements OnInit {

    tipoPagoFactura:string = '';
    fechaInicial:string = "";
    fechaFinal:string = "";

    constructor(
        private srvc: FacturacionDespachosService,
        public dialog: NgDialogAnimationService,
        public tabla: Tabla,
        public form: Form,
        private _snackBar: SnackBarService
    ) { }

    ngOnInit(): void {
    }




    asignar(model: string, event: any) {
        this[model] = event;
    }

}
