import { Component, OnInit, Inject, AfterViewInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';  //Angular 15
//import {MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA} from '@angular/material/legacy-dialog';
import Tabla from './../../helpers_g/tabla';
import Form from './../../helpers_g/form';
import Texto from './../../helpers_g/texto';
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
        public texto: Texto,
        public form: Form,
        public dialog: MatDialog,
    ) {
        this.columnas.cols = info.cols;
    }

    ngOnInit(): void {
        this.tabla.resizeTable(200);
        if(this.info.tiposBusqueda?.length){
            this.info.campos.tipoBusqueda = this.info.tiposBusqueda[0];
        }
        this.tabla.resizeTable(200);
    }

    ngAfterViewInit(): void {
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
        await this.busqueda();

    }
    async busquedaEnter(event: any): Promise<void> {
        if (this.form.enterOrNoButton(event.which)) await this.busqueda();
    }

    async metodoEditar(row){
        await this.info.metodoEditar.apply(this.info.ctrl, [{...row, ...this.info.campos}]);
        await this.busqueda()
    }

    async metodoEliminar(row){
        await this.info.metodoEliminar.apply(this.info.ctrl, [{...row, ...this.info.campos}]);
        await this.busqueda()
    }

    validarEntrada(event: any, col: any): boolean {
        if (col.entero === true) {
            return this.texto.valNum(event, false);
        }
        if (col.decimal === true) {
            return this.texto.valNum(event, true);
        }
        return true;
    }


    async busqueda(): Promise<void> {
        let campos = {...this.info.campos};
        if(this.info.tiposBusqueda?.length){
            campos.tipoBusqueda = campos.tipoBusqueda.value;
        }
        let response: any = await this.info.metodo.apply(this.info.ctrl, [campos]);
        this.info.data = response;
    }


}
