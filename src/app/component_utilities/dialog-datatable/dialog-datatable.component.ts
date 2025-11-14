import { Component, OnInit, Inject } from '@angular/core';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';
import Tabla from './../../helpers_g/tabla';

@Component({
  selector: 'app-dialog-datatable',
  templateUrl: './dialog-datatable.component.html',
  styleUrls: ['./dialog-datatable.component.scss']
})
export class DialogDatatableComponent implements OnInit {
    limit = 15;
    page = {limit: this.limit, count: this.limit*2, offset: 0, pageSize: this.limit, number: 1}
    columnas:any = {...this.tabla.columnas};

    constructor(
        public dialogRef: MatDialogRef<DialogDatatableComponent>,
        @Inject(MAT_DIALOG_DATA) public info: any,
        public tabla: Tabla,
        public dialog: MatDialog,
    ) {
        this.columnas.cols = info.cols;
    }

    ngOnInit(): void {
        this.tabla.resizeTable(200);
    }


    //Cierra ventana sin hacer ningun cambio
    async cancelClick() {
        this.dialogRef.close();
    }

    async cambiarPagina(event: any): Promise<void> {
        if (this.page.number > event.offset + 1) this.page.count -= this.page.limit
        else this.page.count += this.page.limit
        this.page.number = event.offset + 1;
        this.info.campos.pagina = this.page.number;
        let response: any = await this.info.metodo.apply(this.info.ctrl, [this.info.campos]);
        this.info.data = response;
    }


}
