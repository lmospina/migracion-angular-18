import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

export interface DialogData {
    clienteSeleccionado: any;
    vendedorSelecionado: any;
}


@Component({
  selector: 'app-listar-productos-clientes',
  templateUrl: './listar-productos-clientes.component.html',
  styleUrls: ['./listar-productos-clientes.component.scss']
})
export class ListarProductosClientesComponent implements OnInit {

    info: any = {
        texto: ''
    };

    constructor(
        public dialogRef: MatDialogRef<ListarProductosClientesComponent>,
        @Inject(MAT_DIALOG_DATA) public data: DialogData,
    ) {
        console.log('data ****************************************', data);
    }

    ngOnInit(): void {

    }

    onNoClick(): void {
        console.log('Epaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa');
        this.dialogRef.close();
    }

}
