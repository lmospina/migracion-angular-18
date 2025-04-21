import { Component, OnInit, Inject, ViewChild, QueryList, ContentChildren } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ColumnMode, DataTableColumnDirective } from '@swimlane/ngx-datatable';
import { FormulacionExternaService } from 'src/app/services/formulacionExterna/formulacion-externa.service';
import Tabla from 'src/app/helpers_g/tabla';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { NgDialogAnimationService } from 'src/app/services/dialog.service';
import { LotesMedicamentosFormuladosExternaComponent } from '../../lotes-medicamentos-formulados-externa/lotes-medicamentos-formulados-externa.component';
// import Texto from 'src/app/helpers_g/texto';
// import { ListarClientesDocumentosService } from 'src/app/services/bodegas/ListarClientesDocumentos/listar-clientes-documentos.service';
// import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
// import { E007Component } from '../e007/e007.component';
// import { ListarSeleccionarLoteDocumentosComponent } from '../listar-seleccionar-lote-documentos/listar-seleccionar-lote-documentos.component';
// import { differenceInDays, format } from 'date-fns';
// import { E003Service } from 'src/app/services/bodegas/E003/e003.service';
// import { I003Service } from 'src/app/services/bodegas/I003/i003.service';

@Component({
    selector: 'app-añadirMedicamentos',
    templateUrl: './añadirMedicamentos.component.html',
    styleUrls: ['./añadirMedicamentos.component.scss']
})
export class AñadirMedicamentosComponent implements OnInit {

    termino_busqueda: string = "";
    listaTipoBusqueda = [
        { descripcion: 'Descripción', id: 0 },
        { descripcion: 'Principio Activo', id: 1 }
    ];

    tipoBusquedaSeleccionado = this.listaTipoBusqueda[0];

    listaMedicamentos: any = [];
    dataUsuario: any = JSON.parse(localStorage.getItem("data") || '{}');
    loading: boolean = false;
    mostrarTablaLotes: boolean = false;

    lotesDeProductos: any = [];
    esUsuarioFarmaciaApoyo: boolean = false;

    constructor(
        private service: FormulacionExternaService,
        private dialogRef: MatDialogRef<AñadirMedicamentosComponent>,
        public dialog: MatDialog,
        private _snackBar: SnackBarService,
        @Inject(MAT_DIALOG_DATA) public data: any,
        public tabla: Tabla,
        public _dialog: NgDialogAnimationService,
    ) { }

    ngOnInit(): void {
        console.log("FORMULA ID QUE LLEGA A LA MODAL:", this.data)
    }

    validacion(producto) {

        if (producto.cantidad <= 0) {
            this._snackBar.open(`La cantidad no puede ser igual menor a 0`, 'w');
            return false;
        } else if (producto.cantidad > producto.existencia) {
            this._snackBar.open(`La cantidad no puede ser mayor a la existecia del producto`, 'w');
            return false;
        } else if (producto.tratamiento <= 0) {
            this._snackBar.open(`Ingresa el numero de tratamientos`, 'w');
            return false;
        }
        return true;
    }

    async seleccionarProducto(producto) {
        console.log(producto)
        var validacion = this.validacion(producto);

        if (validacion) {
            let obj = {
                tmp_formula_id: this.data.tmp_formula_id,
                codigo_producto: producto.codigo_producto,
                cantidad: producto.cantidad,
                tiempo_tratamiento: 25,
                unidad_tiempo_tratamiento: 4,
                tipo_id_paciente: this.data.tipo_id_paciente,
                paciente_id: this.data.paciente_id,
                usuario_id: this.dataUsuario.usuario_id,
                tratamiento: producto.tratamiento
            }
            let insertarMedicamentoTmp = await this.service.post('insertarMedicamentoTmp', obj)
            if (this._snackBar.valError(insertarMedicamentoTmp)) return;
            else {
                var data = {
                    numero_formula: this.data.tmp_formula_id,
                    producto: producto,
                    tipo_id_paciente: this.data.tipo_id_paciente,
                    paciente_id: this.data.paciente_id,
                }
                const dialogRef = this._dialog.open(LotesMedicamentosFormuladosExternaComponent, {
                    data: data,
                    maxWidth: 'none !important',
                    maxHeight: '95vh',
                    // height: '90%',
                    width: '90%',
                    disableClose: true,
                    animation: { to: 'left' }
                });

            }
        }
        // var obj = {
        //     tmp_formula_id : this.data.formula_id,
        //     usuario_id: this.dataUsuario.usuario_id,
        //     tipo_id_paciente: this.data.tipo_id_paciente,
        //     paciente_id: this.data.id_paciente,
        //     diagnostico_id: diagnostico.diagnostico_id
        // }

    }

    // async temporalProducto(row, index) {
    //     console.log(this.data);

    //     if (!this.validacionCamposFarmaciaApoyo(row)) {
    //         this._snackBar.open("Por favor verifique que todos los campos esten diligenciados", "e");
    //         return;
    //     }

    //     else if (row.loteseleccionado == false) {
    //         console.log("row -->> ", row);
    //         console.log("this.data -->> ", this.data);
    //         let obj = {
    //             codigo_producto: row.codigo_producto,
    //             cantidad_despachada: row.cantidad_despachada,
    //             fecha_vencimiento: row.fecha_vencimiento,
    //             lote: row.lote,
    //             formula_id_tmp: this.tmp_formula_id,
    //             formula_id: this.numero_formula,
    //             cantidad_solicitada: this.data.producto.cantidad
    //         }

    //         console.log("obj in temporalLotes >>>>>>> ", obj);

    //         let medicamentoInsertado = await this.service.post('insertarDispensacionMedicamentoTmp', obj);
    //         console.log("medicamentoInsertado >>>> ", medicamentoInsertado);
    //         if (this._snackBar.valError(medicamentoInsertado)) return;

    //         this.productos[index].loteseleccionado = !this.productos[index].loteseleccionado;
    //         this.data.producto.cantidad_pendiente = this.data.producto.cantidad_pendiente - obj.cantidad_despachada;
    //         console.log("this.data.producto.cantidad_pendiente >>> ", this.data.producto.cantidad_pendiente);
    //         this._snackBar.open("se agrego el temporal sastifactoriamente", "s");

    //     } else {
    //         console.log("veamos el row >> ", row);
    //         let obj = {
    //             numero_formula: this.numero_formula || this.tmp_formula_id,
    //             codigo_producto: row.codigo_producto,
    //             fecha_vencimiento: row.fecha_vencimiento,
    //             lote: row.lote,
    //         }
    //         let verificacionLoteEstaInsertado = await this.service.get('verificarLoteEstaInsertado', obj);

    //         await this.eliminarProductoTemporal(verificacionLoteEstaInsertado.payload[0]);
    //         this.productos[index].loteseleccionado = !this.productos[index].loteseleccionado;
    //         this.data.producto.cantidad_pendiente = this.data.producto.cantidad_pendiente + row.cantidad_despachada;
    //         this.productos[index].cantidad_despachada = 0;

    //     }

    // }
    /**
     * selecciona el tipo filtro con el cual se va a buscar el prducto
     * @param event : array {descripcion, value}
     */
    seleccionarTipoFiltro(event) {
        this.tipoBusquedaSeleccionado = event
    }

    /**
     * metodo que busca el producto e inicializa la tala de producto
     * @param tipobusquedaProducto: string - tipo busqueda (nombree - codito, etc)
     * @param filtroBusqueda: string - valor a ser buscado
     */
    async buscarMedicamentos(event) {
        var obj = {
            empresa_id: this.dataUsuario.empresa_id,
            centro_utilidad: this.dataUsuario.centro_utilidad_id,
            bodega_id: this.dataUsuario.centro_utilidad_id,
            principio_activo: this.tipoBusquedaSeleccionado.id == 1 ? this.termino_busqueda : null,
            descripcion: this.tipoBusquedaSeleccionado.id == 0 ? this.termino_busqueda : null
        }

        let buscarProductos = await this.service.get('buscarProductos', obj)
        this.listaMedicamentos = buscarProductos.payload
        this.inicializarTabla();

        console.log(this.listaMedicamentos)
    }

    onClose() {
        this.dialogRef.close();
    }


    // ----------------------------------------------------------------------------------------------------------
    // --------------------------------------  TABLA  --------------------------------------
    // ----------------------------------------------------------------------------------------------------------
    columnasProductos: any = { ...this.tabla.columnas };

    inicializarTabla(tabla = null) {
        let columnasProductos: any = [
            { name: 'Codigo', prop: 'codigo_producto', width: 60 },
            { name: 'Descripcion', prop: 'descripcion', width: 610 },
            { name: 'Existencia', prop: 'existencia', width: 60 },
            { name: 'Molecula', prop: 'molecula', width: 350 },
            { name: 'Cantidad', prop: 'cantidad', width: 60 },
            { name: 'Tratamiento', prop: 'tratamiento', width: 70 },
            { name: 'Opciones', prop: 'dft_action', width: 60 },
        ];
        this.columnasProductos.cols = columnasProductos;
    }

    inicializarTablaLotes(tabla = null) {
        let columnasProductos: any = [
            { name: 'Codigo', prop: 'codigo_producto', width: 60 },
            { name: 'Descripcion', prop: 'descripcion', width: 610 },
            { name: 'Concentracion', prop: 'concentracion', width: 60 },
            { name: 'F.Farmacológica', prop: 'forma_farmacologica', width: 350 },
            { name: 'Laboratorio', prop: 'laboratorio', width: 60 },
            { name: 'Lote', prop: 'lote', width: 70 },
            { name: 'Fecha vencimiento', prop: 'fecha_vencimiento', width: 60 },
            { name: 'Existencia', prop: 'existencia_actual', width: 70 },
        ];
        this.columnasProductos.cols = columnasProductos;
    }

}


