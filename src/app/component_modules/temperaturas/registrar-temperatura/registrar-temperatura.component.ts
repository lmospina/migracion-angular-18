import { Component, OnInit } from '@angular/core';
import { TemperaturasService } from '../../../services/temperaturas/temperaturas.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { MatDialog } from '@angular/material/dialog';
//import { MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog';
import { ModalRegistrarTemperaturaComponent } from '../modal-registrar-temperatura/modal-registrar-temperatura.component';
import Tabla from '../../../helpers_g/tabla';

@Component({
    selector: 'app-registro-temperatura',
    templateUrl: './registrar-temperatura.component.html',
})
export class RegistrarTemperaturaComponent implements OnInit {
    columnas: any = { ...this.tabla.columnas };
    neveras: any[] = [];
    cargando = false;
    page = {
        limit: this.tabla.limit,
        count: this.tabla.limit * 2,
        offset: 0,
        pageSize: this.tabla.limit,
        number: 1,
    };

    filtro = '';
    fechaInicial: any = null;
    fechaFinal: any = null;
    valueTipoBusqueda = null;

    tiposBusqueda = [
        { op: 'codigo_nevera', txt: 'Código Nevera' },
        { op: 'descripcion', txt: 'Descripción' },
    ];

    constructor(
        private srvc: TemperaturasService,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        private dialog: MatDialog
    ) {}

    ngOnInit() {
        this.inicializarTabla();
        this.listarNeverasDashboard();
    }

    inicializarTabla() {
        let columns: any = [
            { name: 'Descripcion', prop: 'descripcion', width: 5 },
            { name: 'Ubicacion', prop: 'ubicacion', width: 2 },
            {
                name: 'Temp Reg',
                width: 20,
                val: (data: any) => `${data.temperatura} °C`,
            },
            {
                name: 'Temp Máx',
                width: 20,
                val: (data: any) => `${data.temp_maxima} °C`,
            },
            {
                name: 'Hume Reg',
                width: 20,
                val: (data: any) => `${data.humedad} °C`,
            },
            {
                name: 'Hume Máx',
                width: 20,
                val: (data: any) => `${data.humedad_maxima} °C`,
            },

            { name: 'Fecha Registro', prop: 'fecha_registro', width: 2 },
            { name: 'Observaciones', prop: 'observaciones', width: 2 },

            {
                name: 'Estado',
                width: 10,
                val: (data: any) => this.getEstadoAlerta(data),
            },
        ];
        this.columnas.cols = columns;
        this.columnas.allColumns = columns;
    }
    getEstadoAlerta(data: any): string {
        if (data.fuera_rango_temperatura || data.fuera_rango_humedad) {
            return '🚨 ALERTA';
        }
        return '✅ OK';
    }

    async listarNeverasDashboard() {
        this.cargando = true;
        const params = {
            fechaInicial: this.fechaInicial
                ? this.fechaInicial.toISOString().split('T')[0]
                : null,
            fechaFinal: this.fechaFinal
                ? this.fechaFinal.toISOString().split('T')[0]
                : null,
            pagina: this.page.number,
            filtro: this.filtro.toLowerCase()
        };

        const resp = await this.srvc.get('listarNeverasDashboard', params);
        this.cargando = false;
        if (this._snackBar.valError(resp)) return;
        this.neveras = resp.payload;
    }


    limpiarFiltros() {
        this.fechaInicial = null;
        this.fechaFinal = null;
        this.filtro = '';
        this.listarNeverasDashboard();
    }

    async cambiarPagina(event: any): Promise<void> {
        if (this.page.number > event.offset + 1)
            this.page.count -= this.page.limit;
        else this.page.count += this.page.limit;
        this.page.number = event.offset + 1;
        await this.listarNeverasDashboard();
    }

    buscarNeveras() {
        return this.listarNeverasDashboard();
        // if (!this.filtro) return this.listarNeverasDashboard();

        // this.neveras = this.neveras.filter(
        //     (n) =>
        //         n.descripcion
        //             .toLowerCase()
        //             .includes(this.filtro.toLowerCase()) ||
        //         n.codigo_nevera
        //             .toLowerCase()
        //             .includes(this.filtro.toLowerCase())
        // );
    }

    abrirModalTemperatura(row: any) {
        const dialogRef = this.dialog.open(ModalRegistrarTemperaturaComponent, {
            width: '600px',
            data: { nevera: row },
        });

        dialogRef.afterClosed().subscribe(async (data) => {
            if (data) {
                console.log('Datos recibidos del modal:', data);
                // Registrar temperatura
                const resp = await this.srvc.post('registrarTemperatura',data);
                if (this._snackBar.valError(resp)) return;

                this._snackBar.open('Temperatura registrada con éxito', 's');

                this.listarNeverasDashboard();
            }
        });
    }

    async generarPDF() {
        try {
            const filtros = {
                fechaInicial: this.fechaInicial
                    ? this.fechaInicial.toISOString().split('T')[0]
                    : '2025-11-25',
                fechaFinal: this.fechaFinal
                    ? this.fechaFinal.toISOString().split('T')[0]
                    : '2025-11-25',
                nombreEmpresa: this.srvc.emp.empresa_nombre,
                nombreCentroU: this.srvc.emp.centro_utilidad_nombre,
                nombreBodega: this.srvc.emp.bodega_nombre,
                nombreUsuario: this.srvc.emp.nombreUsuario,
            };

            console.log('✅ PARÁMETROS CORREGIDOS:', filtros);

            // ✅ USA AWAIT CON LA PROMISE
            this.srvc.csSrvc.showLoader();
            const response = await this.srvc.get('generarPdfTemperaturas',filtros);
            this.srvc.csSrvc.hideLoader();
            if (this._snackBar.valError(response)) return;
            this._snackBar.open('PDF generado correctamente', 's');

                if (response.payload && response.payload.namePdf) {
                    this.descargarPDF(response.payload.namePdf);
                }


            if (response && !response.error) {
                console.log('✅ PDF generado exitosamente:', response);

            } else {
                console.error('❌ Error generando PDF:', response);
                this._snackBar.open('Error generando PDF', 'e');
            }
        } catch (error) {
            console.error('❌ Error generando PDF:', error);
            this._snackBar.open('Error generando PDF', 'e');
        }
    }

    // ✅ AÑADE ESTE MÉTODO PARA DESCARGAR EL PDF
    descargarPDF(nombreArchivo: string) {
        let namePdf =
            '../../../../assets/documents_generated/generals/' + nombreArchivo;
        window.open(namePdf, '_blank');
    }

    modificarNevera(row: any) {}
    verHistorial(row: any) {}
}
