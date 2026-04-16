import { Component, OnInit, Inject, ViewChild, QueryList, ContentChildren, ChangeDetectorRef, ElementRef } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { ColumnMode, DataTableColumnDirective } from '@swimlane/ngx-datatable';
import Texto from 'src/app/helpers_g/texto';
import { ListarClientesDocumentosService } from 'src/app/services/bodegas/ListarClientesDocumentos/listar-clientes-documentos.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import Tabla from 'src/app/helpers_g/tabla';
import { differenceInDays, format } from 'date-fns';
import { E003Service } from 'src/app/services/bodegas/E003/e003.service';
import { I003Service } from 'src/app/services/bodegas/I003/i003.service';
import { AutorizacionesAjusteService } from 'src/app/services/autorizaciones/autorizaciones-ajuste/autorizaciones-ajuste.service';

@Component({
    selector: 'detalles-documento',
    templateUrl: './detalles-documento.component.html',
    styleUrls: ['./detalles-documento.component.scss']
})
export class DetallesDocumentoComponent implements OnInit {

    columnas: any = { ...this.tabla.columnas };
    listaProductos: any = [];
    coordinadorAuxiliar: string = '';
    controlInterno: string = '';
    usuario: string = '';
    fechaDelTemporal: string = '';
    observaciones: string = '';
    localizacion: string = '';
    observacion: "";
    autorizacion:Array<any> = [
        { text: "Autorizado", value: true },
        { text: "No Autorizado", value: false }
    ];
    colums: any = { ...this.tabla.columnas };
    autorizadoCI: boolean = false;
    autorizadoJF: boolean = false;
    tipo_usuario: string = "";
    opcionSeleccionadaCI: any = null;
    opcionSeleccionadaJF: any = null;

    constructor(
        private dialogRef: MatDialogRef<DetallesDocumentoComponent>,
        private changeDetectorRef: ChangeDetectorRef,
        private srvc: AutorizacionesAjusteService,
        public dialog: MatDialog,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private texto: Texto,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
    ) { }
    // ----------------------------------------------------------------------------------------------------------
    // --------------------------------------  METODO DE LISTA EXPANDIBLE  --------------------------------------
    // ----------------------------------------------------------------------------------------------------------
    @ContentChildren(DataTableColumnDirective) columnDirectives: QueryList<DataTableColumnDirective>;
    @ViewChild('my_table_1', { static: false, read: ElementRef }) my_table_1: ElementRef;

    /**
     * cierra el modal y retorna el di del temporal
     */
    onClose() {

    }

    ngOnInit(): void {
        this.observaciones = this.data.observacion
        this.coordinadorAuxiliar = this.data.coordinador_auxiliar
        this.controlInterno = this.data.control_interno
        this.usuario = this.data.usuario_id
        this.fechaDelTemporal = this.data.fecha_registro
        this.localizacion = this.data.informacion_empresa
        this.listaProductos = this.data.productos
        this.tipo_usuario = this.data.permiso_autorizacion_ajuste
        this.autorizadoCI = this.data.autorizado_ci
        this.autorizadoJF = this.data.autorizado_jb

        this.opcionSeleccionadaCI = this.autorizadoCI? this.autorizacion[0] : this.autorizacion[1]
        this.opcionSeleccionadaJF = this.autorizadoJF? this.autorizacion[0] : this.autorizacion[1]
        this.ngAfterViewInit()
        this.tabla.resizeTable(300);
        this.inicializarTabla();
    }

    ngAfterViewInit(): void {
        const item1 = this.my_table_1?.nativeElement;
        if (item1) {
            new ResizeObserver((entries) => {
                this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
            }).observe(item1);
        }

    }

    getFechaVencimientoClass(fecha: string) {
        const fechaActual = new Date();
        const fechaVencimiento = new Date(fecha);
        const proximos18Meses = new Date();
        proximos18Meses.setMonth(proximos18Meses.getMonth() + 18);

        if (fechaVencimiento < fechaActual) {
            return 'vencido';
        } else if (fechaVencimiento >= fechaActual && fechaVencimiento <= proximos18Meses) {
            return 'proximo-vencerse';
        } else {
            return '';
        }
    }

    formatearFecha(dateString) {
        const date = new Date(dateString);

        let day: number | string = date.getDate();
        let month: number | string = date.getMonth() + 1; // Los meses van de 0 a 11
        const year: number = date.getFullYear();

        if (day < 10) day = '0' + day;
        if (month < 10) month = '0' + month;

        return `${day}-${month}-${year}`;
    }

    async asignar(event: any, tipoAutorizacion) {
        let obj = {tipo_usuario: this.tipo_usuario,
            doc_tmp_id: this.data.doc_tmp_id,
            doc_usuario_id: this.usuario
        }

        if (event.value){
            let response = await this.srvc.post('autorizarDocumento', obj);
            if(this._snackBar.valError(response)){
                if(tipoAutorizacion == "autorizadoJF")this.opcionSeleccionadaJF = this.autorizacion[1]

                if(tipoAutorizacion == "autorizadoCI")this.opcionSeleccionadaCI = this.autorizacion[1]
            }else{
                this[tipoAutorizacion] = true
                this._snackBar.open("Documento autorizado con éxito")
            }
            this.changeDetectorRef.detectChanges()
        }

    }

    inicializarTabla() {
        let columns: any = [
            { name: 'Codigo', prop: 'codigo_producto', width: 170 },
            { name: 'Descripcion', prop: 'descripcion', width: 580 },
            { name: 'Cantidad', prop: 'cantidad', width: 150 },
            { name: 'Lote', prop: 'lote', width: 140 },
            { name: 'Fecha vencimiento', prop: 'fecha_vencimiento', width: 150 }
        ];
        this.colums.cols = columns;
    }


}


