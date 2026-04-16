import { Component, OnInit, Input, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import Tabla from '../../../helpers_g/tabla';
import { Router } from "@angular/router";
import Form from '../../../helpers_g/form';
import { AutorizacionesProductosService } from '../../../services/autorizaciones/autorizaciones-productos/autorizaciones-productos.service';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import { global } from '../../../helpers_g/global';
import { AutorizacionesAjusteService } from 'src/app/services/autorizaciones/autorizaciones-ajuste/autorizaciones-ajuste.service';
import ComunicacionesService from 'src/app/services/comunicaciones.service';
import { DetallesDocumentoComponent } from './detallesDocumento/detalles-documento.component';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog';
import * as XLSX from 'xlsx';
@Component({
    selector: 'app-autorizaciones-ajuste',
    templateUrl: './autorizaciones-ajuste.component.html',
    styleUrls: ['./autorizaciones-ajuste.component.scss']
})
export class AutorizacionesAjusteComponent implements OnInit {

    opened_: boolean;
    pedidos: Array<any> = [];
    columnas: any = { ...this.tabla.columnas };
    filtroBusqueda: string = '';
    tipoPermisoUsuario: string = '';
    dataUsuario: any = JSON.parse(localStorage.getItem("data") || '{}');
    empresaSeleccionada: any = JSON.parse(localStorage.getItem("usuario") || '{}').rol;
    @Input() tipoPedido = "";
    fechaInicial = "";
    fechaFinal = "";
    docTemporal = "";
    usuario = "";
    informacionDocumento: any = []
    @ViewChild('my_table_1', { static: false, read: ElementRef }) my_table_1: ElementRef;

    constructor(
        private srvc: AutorizacionesAjusteService,
        private changeDetectorRef: ChangeDetectorRef,
        private comunicacionesService: ComunicacionesService,
        public tabla: Tabla,
        private router: Router,
        public form: Form,
        public dialog: MatDialog,
        private _snackBar: SnackBarService) { }


    ngAfterViewInit(): void {
        const item1 = this.my_table_1?.nativeElement;
        if (item1) {
            new ResizeObserver((entries) => {
                this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
            }).observe(item1);
        }

    }

    async ngOnInit() {
        this.obtenerTipoUsuario().then(tipo_permiso_usuario => {
            this.tipoPermisoUsuario = tipo_permiso_usuario;
            this.changeDetectorRef.detectChanges();
        });
        this.subscribeOpenedMenu()
        this.inicializarTabla();
        this.tabla.resizeTable(300);
    }

    /**
      * Descripcion: funcion encargada de settear los campos de la tabla
      * @returns {void}
    */
    inicializarTabla() {
        // let width = 150;
        let columns: any = [
            { name: '#TMP', prop: 'doc_tmp_id', width: 50 },
            { name: 'DESCRIPCION', prop: 'prefijo', width: 210 },
            { name: 'EMPRESA - CENTRO - BODEGA', prop: 'informacion_empresa', width: 350 },
            { name: 'USUARIO', prop: 'informacion_usuario', width: 170 },
            { name: 'FECHA', prop: 'fecha_registro', width: 120 },
            { name: 'OBSERVACIÓN', prop: 'observacion', width: 400 },
            { name: 'C. INT', prop: 'autorizado_CI', width: 30 },
            { name: 'J. BOD', prop: 'autorizado_JB', width: 30 },
            { name: 'AUT.', prop: '', width: 30 },
        ];

        this.columnas.cols = columns;
        this.columnas.allColumns = columns;
    }

    resizeTable(time: number) {
        setTimeout(() => window.dispatchEvent(new Event('resize')), time);
    }

    subscribeOpenedMenu() {
        this.comunicacionesService.opened_.subscribe(opened_ => {
            this.opened_ = opened_;
            this.tabla.resizeTable(600);
        })
    }

    /**
      * +Descripcion: funcion que es llamada al buscar pedidos ya sea mediante enter o click en el icono de buscar
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
    async buscadorPedidos(event: any) {
        if (this.form.enterOrNoButton(event.which)) await this.listarDocumentosPorAutorizar();
    }

    /**
      * +Descripcion: obtiene permiso y tipo de usuario para autorizar
      * @param {event} event
      * @returns {void}
    */
    async obtenerTipoUsuario() {

        let obj = {
            usuario: this.dataUsuario.usuario_id,
            empresa_id: this.dataUsuario.empresa_id,
            centro_utilidad: this.dataUsuario.centro_utilidad_id
        }

        let tipoUsuario = await this.srvc.get('obtenerPermisoAutorizacionAjuste', obj);

        let tipoPermisoUsuario = tipoUsuario.payload[0].tipo_usuario_descripcion
        return tipoPermisoUsuario
    }


    /**
      * +Descripcion: obtiene listado de documentos ajuste por autorizar
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
    async listarDocumentosPorAutorizar() {

        let obj = {
            fecha_inicio: this.fechaInicial,
            fecha_final: this.fechaFinal,
            doc_tmp_id: this.docTemporal,
            usuario: this.usuario
        }

        const listado = await this.srvc.get('obtenerDocumentosPorAutorizar', obj);
        if (this._snackBar.valError(listado)) return;
        this.pedidos = listado.payload;
        await this.ngAfterViewInit()
        this.tabla.resizeTable(300);
        await this.inicializarTabla();
    }

    /**
      * +Descripcion: Abre modal con los detalles del documento para autorizar
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
    async detallesDocumento(informacionDocumento) {
        console.log("INFORMACION DEL DOCUMENTO", informacionDocumento)

        let obj = {
            doc_tmp_id: informacionDocumento.doc_tmp_id,
            usuario_id: informacionDocumento.usuario_id
        }

        var productos = await this.srvc.get('consultarItemsDocumento', obj);

        informacionDocumento = { ...informacionDocumento, productos: productos.payload, permiso_autorizacion_ajuste: this.tipoPermisoUsuario }

        const dialogRef = this.dialog.open(DetallesDocumentoComponent, {
            maxWidth: 'none !important',
            width: '74%',
            disableClose: true,
            data: informacionDocumento,
        });
        dialogRef.afterClosed().subscribe(async result => {
            this.listarDocumentosPorAutorizar()
        })
    }

    async exportarExcel(informacionDocumento: any) {
        const obj = {
            doc_tmp_id: informacionDocumento.doc_tmp_id,
            usuario_id: informacionDocumento.usuario_id
        };

        const productos = await this.srvc.get('consultarItemsDocumento', obj);
        const data = productos?.payload || [];

        if (!Array.isArray(data) || data.length === 0) {
            console.warn('No hay datos para exportar');
            return;
        }

        const headerMapping: { [key: string]: string } = {
            codigo_producto: 'CODIGO',
            descripcion: 'DESCRIPCION',
            cantidad: 'CANTIDAD',
            lote: 'LOTE',
            fecha_vencimiento: 'FECHA_VENCIMIENTO',
        };

        const dataFormateada = data.map((item: any) => {
            const nuevo: any = {};
            Object.keys(headerMapping).forEach((key) => {
                nuevo[headerMapping[key]] = item[key];
            });
            return nuevo;
        });

        const worksheet = XLSX.utils.json_to_sheet(dataFormateada);
        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(workbook, worksheet, 'Productos');
        XLSX.writeFile(workbook, 'Productos.xlsx');
    }

    /**
      * +Descripcion: obtiene las fechas ingresadas para filtrar el listado de documentos de ajuste
      * @param {event} event
      * @returns {void}
    */
    obtenerFecha(type: String, event: any) {
        let fecha = event;
        this.fechaInicial = (type == 'I') ? fecha : this.fechaInicial;
        this.fechaFinal = (type == 'F') ? fecha : this.fechaFinal;
    }


}
