import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DocumentosBodegaGeneradosService } from 'src/app/services/bodegas/documentos-bodega-generados/documentos-bodega-generados.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import Tabla from '../../../../helpers_g/tabla';



@Component({
    selector: 'app-documentos-bodega-generados',
    templateUrl: './documentos-bodega-generados.component.html',
    styleUrls: ['./documentos-bodega-generados.component.scss']
})
export class DocumentosBodegaGeneradosComponent implements OnInit {

    filtroTemporal_id = "";
    tipoDocumento: any = []
    listaTipoDocumento: any = [];
    listadoDocumentosGenerados: any[] = [];
    claseDocumento: any = [];
    listaClaseDocumentos = [
        { tipo: 'I', descripcion: " Ingreso " },
        { tipo: 'E', descripcion: " Egreso " },
        { tipo: 'T', descripcion: " Translado " }
    ];
    loading: boolean = false;
    colums: any = { ...this.tabla.columnas };
    data = JSON.parse(localStorage.getItem("data") || '{}');
    empresaId = this.data?.empresa_id;

    page = { limit: this.tabla.limit, count: this.tabla.limit * 2, offset: 0, pageSize: this.tabla.limit, number: 1 }

    constructor(
        private service: DocumentosBodegaGeneradosService,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        private cdr: ChangeDetectorRef
    ) { }

    /**
    * Metodo encargado se modificar las variables del componente
    * @param model nombre de la variable
    * @param event valor a asignar
    */
    asignar(model: string, event: any) {
        console.log(`asignar: \n model: ${model} \n event: ${event} `);
        this[model] = event;
    }

    async listarTiposDocumentosBodegaEmpresa() {
        var obj = {
            invTipoMovimiento: this.claseDocumento.tipo
        }

        // var tiposDocumentosBodegaEmpresa = await this.TemporalesDocumentosBodegasService.listarTiposDocumentosBodegaEmpresa(obj);
        // if (this._snackBar.valError(tiposDocumentosBodegaEmpresa)) return;
        // console.log("tiposDocumentosBodegaEmpresa >>> ", tiposDocumentosBodegaEmpresa.payload);
        // this.listaTipoDocumento = tiposDocumentosBodegaEmpresa.payload;

        let tiposDocumentosBodegaEmpresa = await this.service.get('listarTiposDocumentosBodegaEmpresa', obj);
        console.log("tiposDocumentosBodegaEmpresa >>>", tiposDocumentosBodegaEmpresa);
        if (this._snackBar.valError(tiposDocumentosBodegaEmpresa)) return;
        this.listaTipoDocumento = tiposDocumentosBodegaEmpresa.payload;
    }

    async listarDocumetosGenerados(termino_busquedaTmp) {
        this.loading = true;

        console.log("tipoDocumento >>>>  ", this.tipoDocumento);
        console.log("claseDocumento >>>>  ", this.claseDocumento);
        console.log("termino_busquedaTmp >>>>  ", termino_busquedaTmp);
        // console.log("termino_busquedaTmp 222222>>>>  ", termino_busquedaTmp['value']);

        var obj = {
            tipoDocGeneralId: this.tipoDocumento.tipo_doc_bodega_id,
            invTipoMovimiento: this.claseDocumento.tipo,
            numeroDocumento: termino_busquedaTmp,
            pagina: this.page.number,

        }

        console.log("OBJ >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> ", obj);



        let listado_documentos_generados = await this.service.get('listarDocumetosGenerados', obj);
        console.log("listado_documentos_temporales >>> ", listado_documentos_generados);
        this.loading = false;
        if (this._snackBar.valError(listado_documentos_generados)) return;
        this.listadoDocumentosGenerados = listado_documentos_generados.payload;
        this.cdr.detectChanges();
        this.inicializarTabla();
    }
    async generarPDfDocumentoBodega(row, tipoPdf) {
        console.log("aqui andamos generarPDfDocumentoBodega >>>> ", row);

        var tipoEngreso = {
            concepto_egreso_id: row.numero_doc_cliente,
            descripcion: ''
        }
        var obj = {
            empresa_id: row.empresa_id,
            prefijo: row.prefijo,
            numero: row.numero,
            tipo_id_tercero: row.tipo_id_tercero,
            tercero_id: row.tercero_id,
            tipoEngreso: JSON.stringify(tipoEngreso),
            tipo_doc_bodega_id: row.tipo_doc_bodega_id,
            numero_doc_cliente: row.numero_doc_cliente,
            prefijo_doc_cliente: row.prefijo_doc_cliente,
            tipo_pdf: tipoPdf
        }

        let documento_bodega_pdf = await this.service.post('generarPDfDocumentoBodega', obj);
        console.log("listado_documentos_temporales >>> ", documento_bodega_pdf);
        if (this._snackBar.valError(documento_bodega_pdf)) return;
        var response_html = documento_bodega_pdf.payload.namePdf.replace('.pdf', '.html')
        let namePdf = '../../../../assets/documents_generated/generals/' + response_html
        window.open(namePdf, '_blank')

    }

    async crearHtmlAutorizacion(row) {
        console.log("aqui andamos crearHtmlAutorizacion >>>> ", row);

        var nombreUsuario = JSON.parse(localStorage.getItem('data') || '{}').nombreUsuario;

        var obj = {
            empresa_id: row.empresa_id,
            prefijo: row.prefijo,
            numero: row.numero,
            nombreUsuario: nombreUsuario
        }


        let autorizacion_bodega_pdf = await this.service.get('crearHtmlAutorizacion', obj);
        console.log("autorizacion_bodega_pdf >>> ", autorizacion_bodega_pdf);
        if (this._snackBar.valError(autorizacion_bodega_pdf)) return;
        var response_html = autorizacion_bodega_pdf.payload.namePdf.replace('.pdf', '.html')
        let namePdf = '../../../../assets/documents_generated/generals/' + response_html
        window.open(namePdf, '_blank')

    }
    ocultarAutorizacion(row) {

        var mostrar = true;
        if (
            row.tipo_doc_bodega_id == 'I011' ||
            row.tipo_doc_bodega_id == 'E009' ||
            row.tipo_doc_bodega_id == 'I012' ||
            row.tipo_doc_bodega_id == 'E017' ||
            row.tipo_doc_bodega_id == 'I015' ||
            row.tipo_doc_bodega_id == 'E007' ||
            row.tipo_doc_bodega_id == 'I007' ||
            row.tipo_doc_bodega_id == 'I008'
        ) {
            mostrar = false;
        }
        return mostrar;
    }
    ocultarTorre(row) {
        // console.log("row >>> ", row);


        var mostrar = false;
        if (row.tipo_doc_bodega_id == 'I011') {
            mostrar = true;
        }
        return mostrar;
    }

    async imprimirTorre(documento, torre) {

        var nombreUsuario = JSON.parse(localStorage.getItem('data') || '{}').nombreUsuario;

        console.log("veamos las documento >>> ", documento);
        console.log("veamos las torres >>> ", torre);

        var obj = {
            prefijo: documento.prefijo,
            numero: documento.numero,
            prefijoFactura: documento.prefijo_doc_cliente,
            numeroFactura: documento.numero_doc_cliente,
            torre: torre.torre,
            nombreUsuario: nombreUsuario
        }

        let imprimirTorre = await this.service.get('imprimirTorre', obj);

        if (this._snackBar.valError(imprimirTorre)) return;
        var response_html = imprimirTorre.payload.namePdf.replace('.pdf', '.html')
        let namePdf = '../../../../assets/documents_generated/generals/' + response_html
        window.open(namePdf, '_blank')

    }
    ngOnInit(): void {
        this.tabla.resizeTable(600);
    }

    /********************** INICIA CODIGO TABLA **********************/
    inicializarTabla() {
        let width = 150;
        let columns: any = [
            { name: 'Tipo de Documento', prop: 'tipo_movimiento', width: 70 },
            { name: 'Doc Bod ID', prop: 'tipo_doc_bodega_id', width: 100 },
            { name: 'Doc ID', prop: 'documento_id', width: 100 },
            { name: 'Numero', prop: 'numero_doc', width: 140 },
            { name: 'Descripción', prop: 'descripcion', width: 215 },
            { name: 'observacion', prop: 'observacion', width: 215 },
            { name: 'fecha', prop: 'fecha_registro', width: 140 },
            { name: 'Acciones', prop: '', width: 140 },
            { name: 'Autoriacion', prop: '', width: 140 },

        ];
        this.colums.cols = columns;
        console.log('this.colums.cols', this.colums.cols);
    }

    async cambiarPagina(event: any): Promise<void> {
        if (this.page.number > event.offset + 1) this.page.count -= this.page.limit
        else this.page.count += this.page.limit
        this.page.number = event.offset + 1;
        await this.listarDocumetosGenerados(this.filtroTemporal_id)
    }

}
