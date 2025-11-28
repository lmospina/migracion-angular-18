import { Component, OnInit, Inject, ViewChild, QueryList, ContentChildren } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ColumnMode, DataTableColumnDirective } from '@swimlane/ngx-datatable';
import { FormulacionExternaService } from 'src/app/services/formulacionExterna/formulacion-externa.service';
import Tabla from 'src/app/helpers_g/tabla';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { NgDialogAnimationService } from 'src/app/services/dialog.service';
import { LotesMedicamentosFormuladosExternaComponent } from '../../lotes-medicamentos-formulados-externa/lotes-medicamentos-formulados-externa.component';
import { global } from '../../../../helpers_g/global';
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
    _global: any = global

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
        console.log(producto)
        if (producto.cantidad == null || producto.cantidad <= 0) {
            this._snackBar.open(`La cantidad no puede ser igual menor a 0`, 'w');
            return false;
        } else if (producto.cantidad && producto.cantidad > parseFloat(producto.existencia)) {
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
                paciente_id: this.data.id_paciente,
                usuario_id: this.dataUsuario.usuario_id,
                tratamiento: producto.tratamiento
            }
            let insertarMedicamentoTmp = await this.service.post('insertarMedicamentoTmp', obj)
            if (this._snackBar.valError(insertarMedicamentoTmp)) return;
            else {
                var data = {
                    tmp_formula_id: this.data.tmp_formula_id,
                    producto: producto,
                    tipo_id_paciente: this.data.tipo_id_paciente,
                    paciente_id: this.data.id_paciente,
                }
                const dialogRef = this.dialog.open(LotesMedicamentosFormuladosExternaComponent, {
                    data: data,
                    maxWidth: '95vw',
                    maxHeight: '95vh',
                    width: '90%',
                    disableClose: false,
                    hasBackdrop: false,
                    panelClass: 'child-modal'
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
        this.loading = true
        var obj = {
            empresa_id: this.dataUsuario.empresa_id,
            centro_utilidad: this.dataUsuario.centro_utilidad_id,
            bodega_id: this.dataUsuario.centro_utilidad_id,
            principio_activo: this.tipoBusquedaSeleccionado.id == 1 ? this.termino_busqueda : null,
            descripcion: this.tipoBusquedaSeleccionado.id == 0 ? this.termino_busqueda : null
        }

        let buscarProductos = await this.service.get('buscarProductos', obj)
        this.listaMedicamentos = buscarProductos.payload
        this.loading = false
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

}


