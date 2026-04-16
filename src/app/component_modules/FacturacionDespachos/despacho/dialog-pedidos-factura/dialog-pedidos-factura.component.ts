import { Component, OnInit, Inject } from '@angular/core';
import { FacturacionDespachosService } from '../../../../services/FacturacionDespachos/facturacion-despachos/facturacion-despachos.service';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import {MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA} from '@angular/material/legacy-dialog';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import Tabla from '../../../../helpers_g/tabla';

@Component({
  selector: 'app-dialog-pedidos-factura',
  templateUrl: './dialog-pedidos-factura.component.html',
  styleUrls: ['./dialog-pedidos-factura.component.scss']
})
export class DialogPedidosFacturaComponent implements OnInit {

    pedidos:Array<any> = [];
    columnas:any = {...this.tabla.columnas};

    constructor(
        public dialogRef: MatDialogRef<DialogPedidosFacturaComponent>,
        @Inject(MAT_DIALOG_DATA) public info: any,
        private srvc: FacturacionDespachosService,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
    ) { }

    ngOnInit(): void {
        this.listarFacturas();
        this.inicializarTabla();
        this.tabla.resizeTable(200);
    }

    /**
      * Descripcion: funcion encargada de settear los campos de la tabla
      * @returns {void}
    */
     inicializarTabla() {
        // let width = 150;
        let columns:any = [
            {name: '# Pedido', prop: 'pedido_cliente_id'},
            {name: 'Tipo Pedidos', prop: 'descripcion'},
        ];
        this.columnas.cols = columns;
        this.columnas.allColumns = columns;
    }

    /**
      * +Descripcion: obtiene el listado de pedidos mediante el llamado al api
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
     async listarFacturas() {
        this.srvc.csSrvc.showLoader();
        const listado = await this.srvc.get('obtenerPedidosClientes', this.info);
        this.srvc.csSrvc.hideLoader();
        if(this._snackBar.valError(listado)) {this.dialogRef.close(); return;}
        this.pedidos = listado.payload;
    }

}
