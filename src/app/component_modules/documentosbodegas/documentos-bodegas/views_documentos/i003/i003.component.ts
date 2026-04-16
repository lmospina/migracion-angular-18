import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { format, isBefore, addMonths } from 'date-fns';
import { ListaDocumentosBodegasComponent } from '../../lista-documentos-bodegas/lista-documentos-bodegas.component';
import { Router } from "@angular/router";
// import { ActivatedRoute, Router } from ;
import { I003Service } from "../../../../../services/bodegas/I003/i003.service";
// import { ListarClientesDocumentosComponent } from '../listar-clientes-documentos/listar-clientes-documentos.component';
import { ListarProductosDocumentosComponent } from '../listar-productos-documentos/listar-productos-documentos.component';
import Tabla from 'src/app/helpers_g/tabla';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';

@Component({
    selector: 'app-i003',
    templateUrl: './i003.component.html',
    styleUrls: ['./i003.component.scss']
})
export class I003Component implements OnInit {

    productosM: any = { cols: [], allColumns: [] }
    valueCoordinadorAuxiliar: string = '';
    valueControlInterno: string = '';
    // fechaSelectivo: string = '';
    fechaSelectivo: Date;
    observaciones: string = '';
    productos: any;
    data = null;
    doc_tmp_id: string = "";
    listProductoAdd: any = [];
    observacion: "";
    config = { ctrl: this };
    colums: any = { ...this.tabla.columnas };
    disabledCampos: boolean = false;
    autorizaciones: any = [];


    tiposProducto: Array<any> = [
        { name: 'Todos', class: '_bg_primary', id: '0' },
        { name: 'Normales', class: '_bg_success', id: '1', cod: 'N' },
        { name: 'Alto Costo', class: '_bg_danger', id: '2', cod: 'A' },
        { name: 'Controlados', class: '_bg_info', id: '3', cod: 'C' },
        { name: 'Insumos', class: '_bg_warning', id: '4', cod: 'I' },
        { name: 'Neveras', class: '_bg_secondary', id: '5', cod: 'Ne' },
        { name: 'Nutricional', class: '_bg_info', id: '8', cod: 'Nu' },
        { name: 'Gerencia', class: '_bg_info', id: '9', cod: 'Ge' },
    ];

    constructor(
        private I003Service: I003Service,
        private router: Router,
        public dialog: MatDialog,
        public tabla: Tabla,
        private _snackBar: SnackBarService,
    ) { this.data = this.router.getCurrentNavigation().extras.state; }

    /**
     * metodo obtenerProductosSeleccioados - obtiene los productos guardados
     */
    async buscarlistProductoSeleccionados() {
        var obj = { doc_tmp_id: this.doc_tmp_id }
        let listar_Pedidos = await this.I003Service.getBodDoc('listarProductosAdd', obj);
        console.log("listar_Pedidos >>>> ", listar_Pedidos);
        if (this._snackBar.valError(listar_Pedidos)) return;

        this.listProductoAdd = listar_Pedidos.payload;

        this.listProductoAdd.forEach(item => {
            item.cantidad = parseFloat(item.cantidad);
            item.cantidad_disponible = parseFloat(item.cantidad_disponible);

            item.dif = Math.abs(item.cantidad_disponible - item.cantidad);
        });
        this.disabledCampos = true;
        this.verificarAutorizaciones()
        this.inicializarTabla();
    }



    /**
     * Metodo encargado de modificar las variables del componente
     * @param model nombre de la variable
     * @param event valor a asignar
     */
    asignar(model: string, event: any) {
        console.log(`asignar: \n model: ${model} \n event: ${event} `);

        this[model] = event;
    }

    /**
     * Metodo encargado de formatear la fecha antes de enviarla a la base de datos
     * @param dateString nombre de la variable
     */
    formatearFecha(dateString) {
        const date = new Date(dateString);

        let day: number | string = date.getDate();
        let month: number | string = date.getMonth() + 1; // Los meses van de 0 a 11
        const year: number = date.getFullYear();

        if (day < 10) day = '0' + day;
        if (month < 10) month = '0' + month;

        return `${day}-${month}-${year}`;
    }

    /**
     * abre el modal para gestionar la busqueda y seleccion del producto
     */
    async btn_seleccionar_productos() {

        if (this.doc_tmp_id != null && this.doc_tmp_id != "") {
            this.verificarAutorizaciones()
        }
        var autorizadoCI = this.autorizaciones.usuario_control_interno
        var autorizadoJB = this.autorizaciones.usuario_jefe_bodega

        this.data.observacion = this.observaciones;
        this.data.doc_tmp_id = this.doc_tmp_id;
        this.data.valueCoordinadorAuxiliar = this.valueCoordinadorAuxiliar.toUpperCase();
        this.data.valueControlInterno = this.valueControlInterno.toUpperCase()
        this.data.fechaSelectivo = this.formatearFecha(this.fechaSelectivo)
        this.data['tipo_doc'] = 'I003';
        this.data['autorizaciones'] = this.autorizaciones

        if (autorizadoCI != null && autorizadoJB != null) {
            //Autorizado por ambas partes
            this._snackBar.open("El documento fue autorizado con los ítems que se encuentran en el temporal, no es posible incluir más.", "e")
        } else {
            const dialogRef = this.dialog.open(ListarProductosDocumentosComponent, {
                maxWidth: 'none !important',
                width: '90%',
                disableClose: true,
                data: this.data,
            });
            dialogRef.afterClosed().subscribe(async result => {

                if (result != null && result != undefined) {
                    this.doc_tmp_id = "";
                    this.doc_tmp_id = result;
                }
                if (this.doc_tmp_id != null && this.doc_tmp_id != "") {
                    this.buscarlistProductoSeleccionados();
                    this.disabledCampos = !this.disabledCampos
                }

            })
        }

    }

    async verificarAutorizaciones() {
        var obj = {
            doc_tmp_id: this.doc_tmp_id
        }

        let esAutorizado = await this.I003Service.get('verificarAutorizacion', obj);
        this.autorizaciones = esAutorizado.payload[0]
        this.data = {
            ...this.data,
            autorizaciones: this.autorizaciones
        };
    }
    /**
     * metodo que elimina un producto registrado en el documento
     * @param item producto que se quiere eliminar
     */
    async eliminarItem(item) {

        this.verificarAutorizaciones()
        var obj = {
            doc_tmp_id: this.doc_tmp_id
        }
        let autorizadoCI = this.autorizaciones.usuario_control_interno

        if (autorizadoCI != null) {
            let eliminarAutorizacionCI = await this.I003Service.put('eliminarAutorizacionCI', obj, this.doc_tmp_id);
            if (eliminarAutorizacionCI.payload) {
                this._snackBar.open("Se ha eliminado la autorización por control interno para este documento", "w")
            } else return
        }
        var objEliminar = {
            item_id: item.item_id,
            doc_tmp_id: this.doc_tmp_id
        };
        let eliminarItem = await this.I003Service.post('eliminarItem', objEliminar);
        this.buscarlistProductoSeleccionados();
    }

    /**
     * metodo que elimina un documento temporal
     */
    async eliminarGetDocTemporal() {
        var obj = {
            doc_tmp_id: this.doc_tmp_id
        }

        let eliminar_documento = await this.I003Service.post('eliminarGetDocTemporal', obj);
        console.log("eliminar_documento >>>> ", eliminar_documento);
        if (this._snackBar.valError(eliminar_documento)) return;
        this.router.navigate(['/documentosbodegas/DocumentosBodegas']);

    }

    async crearDocumento() {
        // console.log(this.data)
        // console.log(this.listProductoAdd)

        this.I003Service.comunicacionesService.showLoader();
        var obj = {
            doc_tmp_id: this.doc_tmp_id,
            bodegas_doc_id: this.data.bodegas_doc_id,
        };

        const documentoCreado = await this.I003Service.crearDocumento(obj);

        if (documentoCreado.error == true) {

            this._snackBar.open(documentoCreado.payload, 'e');
        } else {
            this._snackBar.open(`El documento  ${this.doc_tmp_id} se guardo correctamente`);
            console.log("tenemos el documentoCreado >>> ", documentoCreado);

            var tipoEngreso = {
                concepto_egreso_id: '',
                descripcion: ''
            }

            const pdf = await this.I003Service.generarPDfDocumentoBodega({
                empresa_id: documentoCreado.payload.empresaId,
                prefijo: documentoCreado.payload.prefijoDocumento,
                numero: documentoCreado.payload.numeracionDocumento,
                tipo_doc_bodega_id: 'I003',
                nombreUsuario: documentoCreado.payload.nombreUsuario,
                tipo_id_tercero: '',
                tercero_id: '',
                tipoEngreso: JSON.stringify(tipoEngreso),
                numero_doc_cliente: '',
                prefijo_doc_cliente: '',
                tipo_pdf: 'GENERAL'
            });

            if (this._snackBar.valError(pdf)) {
                this.I003Service.comunicacionesService.hideLoader();
                return;
            }
            var response_html = pdf.payload.namePdf.replace('.pdf', '.html')
            let namePdf = '../../../../assets/documents_generated/generals/' + response_html
            window.open(namePdf, '_blank')

        }
        this.I003Service.comunicacionesService.hideLoader();
        this.router.navigate(['/documentosbodegas/DocumentosBodegas']);
    }

    /**
     * metodo que indica si el documento es temporal
     */
    esTemporal() {
        return (this.doc_tmp_id != null && this.doc_tmp_id != "") ? true : false;
    }

    /**
     * metodo que habilita o deshabilita el boton de buscar productos
     */
    disableBtnProducto() {
        if (this.valueCoordinadorAuxiliar == '' || this.valueControlInterno == '' || this.fechaSelectivo == null) {
            return true;
        }
        else {
            return false;
        }
        // return false;
    }

    disableBtnCrearDoc() {
        var autorizadoCI = this.autorizaciones.usuario_control_interno
        var autorizadoJB = this.autorizaciones.usuario_jefe_bodega

        if (autorizadoCI != null && autorizadoJB != null) {
            return false;
        } else {
            return true;
        }
    }

    /**
     * Método ngOnInit de ciclo de vida de Angular, ejecutado al inicializar el componente.
     */
    async ngOnInit(): Promise<void> {
        console.log(">>>>>>>>>>> ", this.data);
        this.doc_tmp_id = (this.data.doc_tmp_id != null && this.data.doc_tmp_id != "") ? this.data.doc_tmp_id : this.doc_tmp_id;

        if (this.doc_tmp_id != null && this.doc_tmp_id != "") {
            console.log(this.data)
            this.buscarlistProductoSeleccionados();
            this.observaciones = this.data.observacion;
            this.valueCoordinadorAuxiliar = this.data.coordinador_auxiliar;
            this.valueControlInterno = this.data.control_interno
            this.fechaSelectivo = this.inicializarFecha(this.data.fecha_selectivo)
            this.disabledCampos = true
            this.verificarAutorizaciones()
        }

        this.inicializarTabla()
    }


    /********************** INICIA CODIGO TABLA **********************/
    inicializarTabla() {
        let columns: any = [
            { name: 'Codigo', prop: 'codigo_producto', width: 220 },
            { name: 'Descripcion', prop: 'descripcion', width: 460 },
            { name: 'Fecha vencimiento', prop: 'fecha_vencimiento', width: 220 },
            { name: 'Lote', prop: 'lote', width: 150 },
            { name: 'Cantidad ajust.', prop: 'cantidad', width: 190 },
            { name: 'Cantidad sist.', prop: 'cantidad_disponible', width: 190 },
            { name: 'DIF', prop: 'dif', width: 140 },
            { name: 'Justificacion', prop: 'justificacion', width: 300 },
            { name: 'Eliminar', prop: 'eliminar', width: 140 },
        ];
        this.colums.cols = columns;
    }

    /**
     * Determina la clase CSS a aplicar en función de la fecha de vencimiento proporcionada.
     * @param {string} fecha - La fecha de vencimiento en formato de cadena.
     * @returns {string} - La clase CSS a aplicar:
     *                     - 'vencido' si la fecha de vencimiento es anterior a la fecha actual.
     *                     - 'proximo-vencerse' si la fecha de vencimiento es dentro de los próximos 18 meses.
     *                     - '' (cadena vacía) si la fecha de vencimiento es posterior a los próximos 18 meses.
     */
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

    /**
     * Ajusta la fecha a formato Date para que pueda ser ingresada al DatePicker
     * @param {string} fecha - Fecha en formato de cadena.
     * @returns {Date} - Fecha en formato Date
     */
    inicializarFecha(fecha: string) {
        const partes = fecha.split('-');
        const dia = parseInt(partes[0], 10);
        const mes = parseInt(partes[1], 10) - 1; // Los meses en TS son base 0 (0 = Enero, 1 = Febrero, etc.)
        const año = parseInt(partes[2], 10);
        return new Date(año, mes, dia);
    }
}
