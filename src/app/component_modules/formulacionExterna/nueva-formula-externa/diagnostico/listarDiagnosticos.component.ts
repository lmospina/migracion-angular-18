import { Component, OnInit, Inject, ViewChild, QueryList, ContentChildren } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
import { ColumnMode, DataTableColumnDirective } from '@swimlane/ngx-datatable';
import { FormulacionExternaService } from 'src/app/services/formulacionExterna/formulacion-externa.service';
import Tabla from 'src/app/helpers_g/tabla';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
// import Texto from 'src/app/helpers_g/texto';
// import { ListarClientesDocumentosService } from 'src/app/services/bodegas/ListarClientesDocumentos/listar-clientes-documentos.service';
// import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
// import { E007Component } from '../e007/e007.component';
// import { ListarSeleccionarLoteDocumentosComponent } from '../listar-seleccionar-lote-documentos/listar-seleccionar-lote-documentos.component';
// import { differenceInDays, format } from 'date-fns';
// import { E003Service } from 'src/app/services/bodegas/E003/e003.service';
// import { I003Service } from 'src/app/services/bodegas/I003/i003.service';
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';

@Component({
    selector: 'app-listarDiagnosticos',
    templateUrl: './listarDiagnosticos.component.html',
    styleUrls: ['./listarDiagnosticos.component.scss']
})
export class ListarDiagnosticosComponent implements OnInit {

    diagnostico: string = "";
    listaTipoBusqueda = [
        { descripcion: 'Código', id: 0 },
        { descripcion: 'Descripción', id: 1 }
    ];

    tipoBusquedaSeleccionado = this.listaTipoBusqueda[0];

    listaDiagnosticos: any = [];
    dataUsuario: any = JSON.parse(localStorage.getItem("data") || '{}');

    constructor(
        private service: FormulacionExternaService,
        private dialogRef: MatDialogRef<ListarDiagnosticosComponent>,
        public dialog: MatDialog,
        private _snackBar: SnackBarService,
        @Inject(MAT_DIALOG_DATA) public data: any,
        public tabla: Tabla,
    ) { }

    ngOnInit(): void {
        console.log("FORMULA ID QUE LLEGA A LA MODAL:", this.data)
    }

    async seleccionarDiagnostico(diagnostico) {
        console.log(diagnostico)
        var obj = {
            tmp_formula_id : this.data.formula_id,
            usuario_id: this.dataUsuario.usuario_id,
            tipo_id_paciente: this.data.tipo_id_paciente,
            paciente_id: this.data.id_paciente,
            diagnostico_id: diagnostico.diagnostico_id
        }

        console.log(obj)
        let insertarDiagnosticoTmp = await this.service.post('insertarDiagnosticoTmp', obj)
        if (this._snackBar.valError(insertarDiagnosticoTmp)) return;
        else this.onClose()

    }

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
    async buscarDiagnosticos(event) {
        var obj = {
            formula_id: this.data.formula_id,
            tipo_busqueda: this.tipoBusquedaSeleccionado.id,
            tipo_id_paciente: this.data.tipo_id_paciente,
            id_paciente: this.data.id_paciente,
            termino_busqueda: this.diagnostico
        }

        let buscarDiagnostico = await this.service.get('obtenerDiagnosticosFormula', obj)
        this.listaDiagnosticos = buscarDiagnostico.payload? buscarDiagnostico.payload : []
    }

    onClose() {
        this.dialogRef.close();
    }


    // ----------------------------------------------------------------------------------------------------------
    // --------------------------------------  METODO DE LISTA EXPANDIBLE  --------------------------------------
    // ----------------------------------------------------------------------------------------------------------
    @ContentChildren(DataTableColumnDirective) columnDirectives: QueryList<DataTableColumnDirective>;
    @ViewChild('myTable_', { static: true }) table: any;



}


