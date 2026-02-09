import { Component, OnInit } from '@angular/core';
import { Router } from "@angular/router";
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';
import { NgDialogAnimationService } from 'src/app/services/dialog.service';
import { FormulacionExternaService } from 'src/app/services/formulacionExterna/formulacion-externa.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import Tabla from '../../../helpers_g/tabla';
import { CambiarMedicamentoComponent } from '../cambiar-medicamento/cambiar-medicamento.component';
import { CambioCantidadPendienteComponent } from '../cambio-cantidad-pendiente/cambio-cantidad-pendiente.component';
import { DispensacionRealizarEntregaExternaComponent } from '../dispensacion-realizar-entrega-externa/dispensacion-realizar-entrega-externa.component';
import { LotesMedicamentosFormuladosExternaComponent } from '../lotes-medicamentos-formulados-externa/lotes-medicamentos-formulados-externa.component';
import { DialogConfirmaCuotaComponent } from './dialog-confirm/dialog-confirm.component';
// import { LotesMedicamentosFormuladosExternaComponent } from '../';



@Component({
    selector: 'app-formulacion-externa-pendientes',
    templateUrl: './formulacion-externa-pendientes.component.html',
    styleUrls: ['./formulacion-externa-pendientes.component.scss']
})
export class FormulacionExternaPendientesComponent implements OnInit {

    data = null;
    numero_formula: string = '';
    formula_papel: string = '';
    identificacion: string = '';
    paciente: string = '';
    plan: string = '';
    fecha_formulacion: string = '';
    cantidadCambio: number = 125;

    medicamentosPendientes: any = [];
    medicamentosTemporales: any = [];

    colums: any = { ...this.tabla.columnas };

    constructor(
        private service: FormulacionExternaService,
        private router: Router,
        public tabla: Tabla,
        private _snackBar: SnackBarService,
        public _dialog: NgDialogAnimationService,

    ) {
        this.data = this.router.getCurrentNavigation().extras.state;
    }

    async listarMedicamentosPendientesPorDispensar() {
        let listaMedicamentosPendientesPorDispensar = await this.service.get('listarMedicamentosPendientesPorDispensar', { numero_formula: this.numero_formula });
        console.log(" listaMedicamentosPendientesPorDispensar >>>>> ", listaMedicamentosPendientesPorDispensar);
        if (this._snackBar.valError(listaMedicamentosPendientesPorDispensar)) return;
        this.medicamentosPendientes = listaMedicamentosPendientesPorDispensar.payload;
        this.inicializarTabla()
    }

    async obtenerDispensacionMedicamentosTmp() {
        let listaMedicamentosTemporales = await this.service.get('obtenerDispensacionMedicamentosTmp', { numero_formula: this.numero_formula });
        console.log(" obtenerDispensacionMedicamentosTmp >>>>> ", listaMedicamentosTemporales);
        if (this._snackBar.valError(listaMedicamentosTemporales)) return;
        this.medicamentosTemporales = listaMedicamentosTemporales.payload;
        this.inicializarTabla()
    }

    async eliminarProductoTemporal(row) {
        console.log("row en eliminarProductoTemporal >>> ", row);
        // var esm_dispen_tmp_id =""

        let listaMedicamentosTemporales = await this.service.post('eliminarDispensacionMedicamentoTmp', { esm_dispen_tmp_id: row.esm_dispen_tmp_id });
        console.log(" eliminarDispensacionMedicamentoTmp >>>>> ", listaMedicamentosTemporales);
        if (this._snackBar.valError(listaMedicamentosTemporales)) return;
        this._snackBar.open("se elimino el temporal sastifactoriamente", "s");
        this.listarMedicamentosPendientesPorDispensar();
        this.obtenerDispensacionMedicamentosTmp();
    }

    async ModificarCantidad(row) {
        console.log("row >>>> ", row);

        const dialogRef = this._dialog.open(CambioCantidadPendienteComponent, {
            data: { producto: row },
            height: 'auto',
            width: '25%',
            disableClose: true,
            animation: { to: 'left' }
        });
        dialogRef.afterClosed().subscribe(async result => {
            this.listarMedicamentosPendientesPorDispensar();
            this.obtenerDispensacionMedicamentosTmp();
        })
    }

    async dispensarLote(row) {

        var data = {
            numero_formula: this.numero_formula,
            producto: row,
            tipo_id_paciente: this.data.tipo_id_paciente,
            paciente_id: this.data.paciente_id,
        }

        console.log(" dispensarLote(row) >>>>>>>> ", data);

        const dialogRef = this._dialog.open(LotesMedicamentosFormuladosExternaComponent, {
            data: data,
            maxWidth: 'none !important',
            maxHeight: '95vh',
            // height: '90%',
            width: '90%',
            disableClose: false,
            animation: { to: 'left' }
        });
        dialogRef.afterClosed().subscribe(async result => {
            this.listarMedicamentosPendientesPorDispensar();
            this.obtenerDispensacionMedicamentosTmp();
        })
    }

    async inactivarPendiente(row) {
        console.log("row en inactivarPendiente >>> ", row);

        var obj = {
            esm_pendiente_dispensacion_id: row.esm_pendiente_dispensacion_id
        }
        const dialogRef = this._dialog.open(DialogConfirmarComponent, { data: { title: 'Confirmar', mensaje: '¿Desea descartar el pendiente?' } });
        dialogRef.afterClosed().subscribe(async result => {
            if (result === true) {
                let inactivarPendiente = await this.service.post('inactivarPendiente', obj);
                console.log(" inactivarPendiente >>>>> ", inactivarPendiente);
                if (this._snackBar.valError(inactivarPendiente)) return;
                this._snackBar.open("se descarto el temporal sastifactoriamente", "s");

                await this.listarMedicamentosPendientesPorDispensar();
                await this.obtenerDispensacionMedicamentosTmp();
            }
        })
    }

    async cambiarMedicamento(row) {

        var data = {
            medicamentoACambiar: row,
            numero_formula: this.data.formula_id
        }
        console.log("data de cambiarMedicamento >>>> ", data);

        const dialogRef = this._dialog.open(CambiarMedicamentoComponent, {
            data: data,
            maxWidth: 'none !important',
            maxHeight: '95vh',
            // height: '90%',
            width: '90%',
            disableClose: true,
            animation: { to: 'left' }
        });

        dialogRef.afterClosed().subscribe(async result => {
            this.listarMedicamentosPendientesPorDispensar();
            this.obtenerDispensacionMedicamentosTmp();
        })

    }

    async ventanaConfirmaEntrega() {
        if (this.medicamentosPendientes[0].todo_pendiente == 1) {
            const dialogRef = this._dialog.open(DialogConfirmaCuotaComponent, {
                panelClass: 'modal-xs',
                data: { cuotaModeradora: this.data.valor_cuota_moderadora }
            });
            dialogRef.afterClosed().subscribe(result => {
                if (result) {
                    this.ventanaTipoEntregaFormula()
                }
            });
        } else {
            this.ventanaTipoEntregaFormula()
        }
    }

    async ventanaTipoEntregaFormula() {
        const quedan_pendientes = this.medicamentosPendientes.some(
            p => Number(p.cantidad_pendiente) > 0
        );

        const pagaCuotaModeradora = this.medicamentosPendientes[0].todo_pendiente == 1 ? true : false


        let paciente = {
            tipoId: this.data.tipo_id_paciente,
            id: this.data.paciente_id,
            nombre_paciente: this.data.nombre_paciente,
        }

        var data = {
            formula: this.data,
            paciente: paciente,
            medicamentosTemporales: this.medicamentosTemporales,
            quedan_pendientes: quedan_pendientes,
            pagaCuotaModeradora: pagaCuotaModeradora
        }

        console.log(data)

        const dialogRef = this._dialog.open(DispensacionRealizarEntregaExternaComponent, {
            data: data,
            maxWidth: 'none !important',
            // maxHeight: '70vh',
            // height: '80%',
            width: '30%',
            disableClose: true,
            animation: { to: 'left' }
        });

        dialogRef.afterClosed().subscribe(async result => {
            console.log(result)
            if (result.error == false) {
                const ruta = 'formulacionExterna/FormulacionExterna';
                this.router.navigate([ruta]);
            }
            else {
                this.listarMedicamentosPendientesPorDispensar();
                this.obtenerDispensacionMedicamentosTmp();
            }
        })


    }

    ngOnInit(): void {
        this.formula_papel = this.data.formula_papel
        this.numero_formula = this.data.formula_id;
        this.identificacion = this.data.tipo_id_paciente + " " + this.data.paciente_id;
        this.paciente = this.data.nombre_paciente;
        this.plan = this.data.plan_descripcion;
        this.fecha_formulacion = this.data.fecha_formula;
        this.listarMedicamentosPendientesPorDispensar();
        this.obtenerDispensacionMedicamentosTmp();
    }

    inicializarTabla() {
        let width = 150;
        let columns_pendientes: any = [
            { name: '#Codigo', prop: 'codigo_producto', width: 150 },
            { name: 'Medicamento', prop: 'molecula', width: 150 },
            { name: 'Cantidad', prop: 'cantidad', width: 150 },
            { name: 'Opc', prop: '', width: 150 },
        ];

        let columns_Temporales: any = [
            { name: '#Codigo', prop: 'codigo_producto', width: 150 },
            { name: 'Medicamento', prop: 'descripcion_prod', width: 150 },
            { name: 'Cantidad', prop: 'cantidad_despachada', width: 150 },
            { name: 'Fecha vencimiento', prop: 'fecha_vencimiento', width: 150 },
            { name: 'Lote', prop: 'lote', width: 150 },
            { name: 'Opc', prop: 'codigo_producto', width: 150 },

        ];


        this.colums.colsPendientes = columns_pendientes;
        this.colums.colsTemporales = columns_Temporales;
        console.log('this.colums.cols', this.colums.cols);
    }


}
