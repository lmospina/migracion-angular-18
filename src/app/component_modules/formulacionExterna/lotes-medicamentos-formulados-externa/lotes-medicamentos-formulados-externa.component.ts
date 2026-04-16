import { Component, Inject, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog';
import Tabla from 'src/app/helpers_g/tabla';
import { FormulacionExternaService } from 'src/app/services/formulacionExterna/formulacion-externa.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { DispensarFormulaDetalleComponent } from '../../dispensacionHc/dispensar-formula-detalle/dispensar-formula-detalle.component';
import { global } from '../../../helpers_g/global';
import { NgDialogAnimationService } from 'src/app/services/dialog.service';
import { DispensarAutorizaDispensacionExternaComponent } from '../dispensar-autoriza-dispensacion-externa/dispensar-autoriza-dispensacion-externa.component';
import { FormulacionExternaPendientesComponent } from '../formulacion-externa-pendientes/formulacion-externa-pendientes.component';

@Component({
    selector: 'app-lotes-medicamentos-formulados-externa',
    templateUrl: './lotes-medicamentos-formulados-externa.component.html',
    styleUrls: ['./lotes-medicamentos-formulados-externa.component.scss']
})
export class LotesMedicamentosFormuladosExternaComponent implements OnInit {

    esUsuarioFarmaciaApoyo: boolean = false;
    numero_formula: string = null;
    tmp_formula_id: string = null;
    loading: boolean = false;

    productos: any = [];

    colums: any = { ...this.tabla.columnas };
    _global: any = global

    permisos: any = {
        autorizar_confrontado: this._global.obtenerPermiso(this.service.modulo.opciones, 'sw_privilegio_autorizar_confrontado'),
    };

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        public tabla: Tabla,
        private service: FormulacionExternaService,
        private dialogRef: MatDialogRef<LotesMedicamentosFormuladosExternaComponent>,
        private _snackBar: SnackBarService,
        public _dialog: MatDialog,
    ) { }

    async UsuarioFarmaciaApoyo() {
        let userFA = await this.service.get('esUsuarioFarmaciaApoyo', {});
        console.log("esFormulaFarmaciaApoyo >>> ", userFA);
        if (this._snackBar.valError(userFA)) return;
        this.esUsuarioFarmaciaApoyo = userFA.payload;
    }

    async obtenerLotesDeProducto() {
        console.log(this.data)
        this.loading = true
        var obj = {
            codigo_producto: this.data.producto.codigo_producto,
            tmp_formula_id: this.tmp_formula_id,
            tipo_id_paciente: this.data.tipo_id_paciente,
            paciente_id: this.data.paciente_id,
            principio_activo: this.data.producto.principio_activo,
            ...(this.data.producto.sw_autorizado != null && {
                sw_autorizado: this.data.producto.sw_autorizado
            })
        }

        let lotesProductos = await this.service.get('obtenerLotesDeProducto', obj);

        if (this._snackBar.valError(lotesProductos)) return;
        console.log('SI ESTÁ OBTENIENDO LOS LOTES DEL PRODUCTO')
        if (lotesProductos.payload.status == 204) {

            if (this.permisos.autorizar_confrontado) {
                this.ventanaAutorizaDispensacion(lotesProductos.payload)
            } else {
                this._snackBar.open("El usuario no posee privilegios para autorizar la dispensacion", "e");
            }

        }
        this.productos = lotesProductos.payload.resultado ? lotesProductos.payload.resultado : lotesProductos.payload;
        await this.asiganarCantidadSolicitada();
        this.loading = false
        this.inicializarTabla();

    }

    async guardarTemporal(row, index) {
        if (row._loadingDispensar) return;
        row._loadingDispensar = true;

        this.service.comunicacionesService.showLoader();
        try {
            await this.temporalProducto(row, index);
        } finally {
            this.service.comunicacionesService.hideLoader();
            row._loadingDispensar = false;
        }
    }

    async temporalProducto(row, index) {
        console.log(this.data);

        if (row.cantidad_despachada <= 0) {
            this._snackBar.open("Por favor ingrese una cantidad mayor a cero.", "w")
            return
        } else if (row.cantidad_despachada > row.existencia_actual) {
            this._snackBar.open("Cantidad despachada mayor a la existente.", "w");
            return
        }

        if (!this.validacionCamposFarmaciaApoyo(row)) {
            this._snackBar.open("Por favor verifique que todos los campos esten diligenciados", "e");
            return;
        }
        else if (row.loteseleccionado == false) {

            console.log("row -->> ", row);
            console.log("this.data -->> ", this.data);
            let obj = {
                codigo_producto: row.codigo_producto,
                cantidad_despachada: row.cantidad_despachada,
                fecha_vencimiento: row.fecha_vencimiento,
                lote: row.lote,
                formula_id_tmp: this.tmp_formula_id,
                formula_id: this.numero_formula,
                cantidad_solicitada: this.data.producto.cantidad
            }

            console.log("obj in temporalLotes >>>>>>> ", obj);

            let medicamentoInsertado = await this.service.post('insertarDispensacionMedicamentoTmp', obj);
            console.log("medicamentoInsertado >>>> ", medicamentoInsertado);
            if (this._snackBar.valError(medicamentoInsertado)) return;

            this.productos[index].loteseleccionado = !this.productos[index].loteseleccionado;
            this.data.producto.cantidad_pendiente = this.data.producto.cantidad_pendiente - obj.cantidad_despachada;
            console.log("this.data.producto.cantidad_pendiente >>> ", this.data.producto.cantidad_pendiente);
            this._snackBar.open("se agrego el temporal sastifactoriamente", "s");

        } else {
            console.log("veamos el row >> ", row);
            let obj = {
                numero_formula: this.numero_formula || this.tmp_formula_id,
                codigo_producto: row.codigo_producto,
                fecha_vencimiento: row.fecha_vencimiento,
                lote: row.lote,
            }
            let verificacionLoteEstaInsertado = await this.service.get('verificarLoteEstaInsertado', obj);

            await this.eliminarProductoTemporal(verificacionLoteEstaInsertado.payload[0]);
            this.productos[index].loteseleccionado = !this.productos[index].loteseleccionado;
            this.data.producto.cantidad_pendiente = this.data.producto.cantidad_pendiente + row.cantidad_despachada;
            this.productos[index].cantidad_despachada = 0;

        }

    }
    async eliminarProductoTemporal(row) {
        let listaMedicamentosTemporales = await this.service.post('eliminarDispensacionMedicamentoTmp', { esm_dispen_tmp_id: row.esm_dispen_tmp_id });
        console.log(" eliminarDispensacionMedicamentoTmp >>>>> ", listaMedicamentosTemporales);
        if (this._snackBar.valError(listaMedicamentosTemporales)) return;
        this._snackBar.open("se elimino el temporal sastifactoriamente", "s");
    }

    async ventanaAutorizaDispensacion(lotesProductos) {

        var data = { detalleRegistroDispensacion: lotesProductos.resultado, detalleFormula: this.data }
        const dialogRef = this._dialog.open(DispensarAutorizaDispensacionExternaComponent, {
            data: data,
            maxHeight: '70vh',
            // height: '80%',
            width: '70%',
            disableClose: true,
        });

        dialogRef.afterClosed().subscribe(async result => {
            console.log("resultado de cerrar ventanaAutorizaDispensacion >>>  ", result);
            if (result === false) {
                this.onClose();
            } else {
                this.data.producto.sw_autorizado = '1'
                this.obtenerLotesDeProducto();
            }
        })
    }

    duplicarProducto(row, index) {
        let producto = { ...row };
        producto.lote = "";
        producto.fecha_vencimiento = "";
        producto.cantidadDispensada = 0;
        producto.loteseleccionado = false;
        let _productos = [...this.productos];
        _productos.splice(index + 1, 0, producto);
        this.productos = _productos;
    }

    asiganarCantidadSolicitada() {
        this.productos.forEach(producto => {
            producto['cantidad_despachada'] = this.data.producto.cantidad_pendiente;
            producto['loteseleccionado'] = false;
        });

    }

    validacionCamposFarmaciaApoyo(entity) {
        console.log("entity >>>>>> ", entity);

        if (this.esUsuarioFarmaciaApoyo === true) {
            if ((entity.lote == null || entity.lote == "") || (entity.fecha_vencimiento == null || entity.fecha_vencimiento == "") || (entity.cantidad_despachada == null || entity.cantidad_despachada == "")) {
                return false
            } else {
                return true
            }
        }
        else {
            return true;
        }
    }

    onClose(data = null) {
        this.dialogRef.close(data);
    }

    ngOnInit(): void {
        console.log("this.data >>>>> ", this.service.modulo.opciones);

        this.tmp_formula_id = ('tmp_formula_id' in this.data) ? this.data.tmp_formula_id : null;
        this.numero_formula = ('numero_formula' in this.data) ? this.data.numero_formula : null;
        // this.esFormulaFarmaciaApoyo = this.data.esFormulaFarmaciaApoyo;
        this.UsuarioFarmaciaApoyo();
        this.obtenerLotesDeProducto();
    }


    inicializarTabla() {
        // let width = 150;
        let columns: any = [];

        console.log("this.esFormulaFarmaciaApoyo >>>>>>>> ", this.esUsuarioFarmaciaApoyo);

        if (this.esUsuarioFarmaciaApoyo == false) {
            columns = [
                { name: 'Codigo', prop: 'codigo_producto', width: 180 },
                { name: 'Descripcion', prop: 'producto', width: 350 },
                { name: 'Concentracion', prop: 'concentracion', width: 175 },
                { name: 'F.Farmacologica', prop: 'forma_farmacologica', width: 200 },
                { name: 'Laboratorio', prop: 'laboratorio', width: 250 },
                { name: 'Lote', prop: 'lote', width: 150 },
                { name: 'F. vencimiento', prop: '', width: 200 },
                { name: 'Existencia', prop: 'existencia_actual', width: 175 },
                { name: 'Cantidad', prop: '', width: 150 },
                { name: 'Dispensar', prop: '', width: 150 },

            ];
        } else {
            columns = [
                { name: 'Codigo', prop: 'codigo_producto', width: 180 },
                { name: 'Descripcion', prop: 'producto', width: 350 },
                { name: 'Concentracion', prop: 'concentracion', width: 175 },
                { name: 'F.Farmacologica', prop: 'forma_farmacologica', width: 200 },
                { name: 'Laboratorio', prop: 'laboratorio', width: 250 },
                { name: 'Lote', prop: '', width: 150 },
                { name: 'F. vencimiento', prop: '', width: 200 },
                { name: 'Cantidad', prop: '', width: 250 },
                { name: 'Dispensar', prop: '', width: 250 },
                { name: 'add', prop: '', width: 250 },
            ];
        }

        this.colums.cols = columns;
    }

}
