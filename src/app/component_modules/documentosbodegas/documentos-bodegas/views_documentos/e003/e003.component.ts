import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ListaDocumentosBodegasComponent } from '../../lista-documentos-bodegas/lista-documentos-bodegas.component';
import { Router } from "@angular/router";
// import { ActivatedRoute, Router } from ;
import { E003Service } from "../../../../../services/bodegas/E003/e003.service";
// import { ListarClientesDocumentosComponent } from '../listar-clientes-documentos/listar-clientes-documentos.component';
import { ListarProductosDocumentosComponent } from '../listar-productos-documentos/listar-productos-documentos.component';
import Texto from 'src/app/helpers_g/texto';
import Tabla from 'src/app/helpers_g/tabla';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';

@Component({
    selector: 'app-e003',
    templateUrl: './e003.component.html',
    styleUrls: ['./e003.component.scss']
})
export class E003Component implements OnInit {

    productosM: any = { cols: [], allColumns: [] }
    valueCoordinadorAuxiliar: string = '';
    valueControlInterno: string = '';
    fechaSelectivo: string = '';
    observaciones: string = '';
    productos: any;
    data = null;
    doc_tmp_id: string = "";
    listProductoAdd: any = [];
    observacion: "";
    config = { ctrl: this };
    listaProductosVisible: boolean = false;
    colums: any = { ...this.tabla.columnas };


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
        private E003Service: E003Service,
        private router: Router,
        public dialog: MatDialog,
        private texto: Texto,
        public tabla: Tabla,
        private _snackBar: SnackBarService,
    ) { this.data = this.router.getCurrentNavigation().extras.state; }

    /**
     * metodo obtenerEgresos - consulta la lista de engresos
     * metodo listarEgresos - organiza la lista de engresos
     */
    // async listarEgresos() {
    //     var obj = {};
    //     if (this.doc_tmp_id != null && this.doc_tmp_id != "") {
    //         obj['concepto_egreso_id'] = this.data.bodegatf;
    //     }
    //     const listar_Egresos = await this.E003Service.obtenerEgresos(obj);
    //     this.listaEgresos = await this.E003Service.listarEgresos(listar_Egresos);

    // }

    /**
     * metodo obtenerProductosSeleccioados - obtiene los productos guardados
     */
    async buscarlistProductoSeleccionados() {
        // var obj = { doc_tmp_id: this.doc_tmp_id }
        // let listar_Pedidos = await this.E003Service.get('listarProductosAdd', obj);
        // console.log("listar_Pedidos >>>> ", listar_Pedidos);
        // if (this._snackBar.valError(listar_Pedidos)) return;
        // this.listProductoAdd = listar_Pedidos.payload;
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
    btn_seleccionar_productos() {
        console.log("data >> ", this.data);

        this.data.observacion = this.observaciones;
        this.data.doc_tmp_id = this.doc_tmp_id;
        this.data.valueCoordinadorAuxiliar = this.valueCoordinadorAuxiliar;
        this.data.valueControlInterno = this.valueControlInterno
        this.data.fechaSelectivo = this.formatearFecha(this.fechaSelectivo)
        this.data['tipo_doc'] = 'E003';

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
            console.log("cuando cerramos este es el result >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> ", this.doc_tmp_id);
            if (this.doc_tmp_id != null && this.doc_tmp_id != "") {
                this.buscarlistProductoSeleccionados();
            }

        })
    }

    /**
     * metodo que elimina un porudto registrado en el documento
     * @param item producto que se quiere eliminar
     */
    async eliminarItem(item) {
        // console.log("item >> ", item);
        // var obj = {
        //   item_id: item.item_id,
        //   doc_tmp_id: this.doc_tmp_id
        // };
        // let eliminarItem = await this.E003Service.post('eliminarItem', obj);
        // this.buscarlistProductoSeleccionados();

    }

    async eliminarGetDocTemporal() {
        var obj = {
            doc_tmp_id: this.doc_tmp_id
        }

        let eliminar_documento = await this.E003Service.post('eliminarGetDocTemporal', obj);
        console.log("eliminar_documento >>>> ", eliminar_documento);
        if (this._snackBar.valError(eliminar_documento)) return;
        this.router.navigate(['/documentosbodegas/DocumentosBodegas']);

    }

    /**
     * metodo que indica que tipo de producto es el medicamento o insumo (normales, Normales, Alto Costo, Controlados, Insumos, Neveras, etc)
     * @param id tipo_producto_id del producto
     * @returns
     */
    obtenerTipoProdcucto(id) {
        return this.tiposProducto.find((item) => item.id == id);
    }

    esTemporal() {
        return (this.doc_tmp_id != null && this.doc_tmp_id != "") ? true : false;
    }

    disableBtnProducto() {

        if (this.valueCoordinadorAuxiliar == '' || this.valueControlInterno == '') {
            return true;
        }
        else {
            return false;
        }
    }

    async ngOnInit(): Promise<void> {
        console.log(">>>>>>>>>>> ", this.data);
        this.doc_tmp_id = (this.data.doc_tmp_id != null && this.data.doc_tmp_id != "") ? this.data.doc_tmp_id : this.doc_tmp_id;

        // await this.listarEgresos();
        this.inicializarTabla()
    }


    /********************** INICIA CODIGO TABLA **********************/
    inicializarTabla() {
        let width = 150;
        let columns: any = [
            { name: 'Codigo', prop: 'codigoProducto', porcent: 11.5, initialIndex: 0 },
            { name: 'Descripción', prop: 'descripcionProducto', porcent: 38, initialIndex: 1 },
            { name: 'Fecha vencimiento', prop: 'fechaVencimiento', porcent: 8, initialIndex: 2 },
            { name: 'Lote', prop: 'lote', porcent: 8, initialIndex: 3 },
            { name: 'Cantidad ajust.', prop: 'cantidadAjuste', porcent: 8, initialIndex: 4 },
            { name: 'Cantidad sist.', prop: 'cantidadSistema', porcent: 8, initialIndex: 5 },
            { name: 'DIF', prop: 'dif', porcent: 7, initialIndex: 6 },
            { name: 'Justificación', prop: 'justificacion', porcent: 10, initialIndex: 7 },
            { name: 'Eliminar', prop: 'eliminar', porcent: 5, initialIndex: 9 },
        ];
        this.colums.cols = columns;
    }


    administrarVisibilidad(administrarColumnas) {
        administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%") ? "calc(100% - 200px)" : "100%";
        administrarColumnas.display_menu = (administrarColumnas.display_menu == "none") ? "block" : "none";
        this.tabla.resizeTable(100);
    }
}
