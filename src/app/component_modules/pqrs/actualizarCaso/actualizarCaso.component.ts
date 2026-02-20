import { Component, Inject, OnInit } from '@angular/core';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { BaseApiService } from '../../../services/base-api.service';
import {
    MAT_DIALOG_DATA,
    MatDialogRef,
    MatDialog,
} from '@angular/material/dialog';
import { PqrsService } from '../../../services/pqrs/pqrs.service';
import Tabla from '../../../helpers_g/tabla';
import Texto from '../../../helpers_g/texto';

@Component({
    selector: 'app-actualizar-caso',
    templateUrl: './actualizarCaso.component.html',
    styleUrls: ['./actualizarCaso.component.scss'],
    providers: [BaseApiService]
})
export class ActualizarCasoComponent implements OnInit {
    // Datos del caso
    caso_id: number;
    empresa_id: number;
    datosCaso: any = null;
    calificacionCaso: number | null = null;
    esServicioAlCliente: boolean = false;
    productos: any[] = [];
    nombreArchivo: any[] = [];
    observacionActualizacion: string = '';
    cerrarCaso: boolean;
    actualizaciones: any[] = [];
    loading: boolean = false;
    guardando: boolean = false;

    constructor(
        public dialogRef: MatDialogRef<ActualizarCasoComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private _snackBar: SnackBarService,
        private pqrsService: BaseApiService,
        public tabla: Tabla,
        public texto: Texto,
        public dialog: MatDialog,
    ) {
        this.caso_id = data.caso_id;
        this.empresa_id = data.empresa_id;
    }

    async ngOnInit(): Promise<void> {
        this.pqrsService.setRouteKey('pqrs');
        this.caso_id = this.data?.id || this.data?.caso_id;
        this.cargarDetalleCaso();
        this.esServicioAlCliente =
        this.data.datosCompletos?.tipo_caso === 'Servicio al Cliente';
    }

    /**
     * Obtener nombre del archivo desde la ruta completa
     */
    obtenerNombreArchivo(rutaCompleta: string): string {
        if (!rutaCompleta) return '';

        const partes = rutaCompleta.split(/[/\\]/);
        return partes[partes.length - 1];
    }

    async generarPDF(){
        // INCLUIR TODOS LOS DATOS DEL CASO
        const filtros = {
                nombreEmpresa: this.pqrsService.emp.empresa_nombre,
                nombreCentroU: this.pqrsService.emp.centro_utilidad_nombre,
                nombreBodega: this.pqrsService.emp.bodega_nombre,
                nombreUsuario: this.pqrsService.emp.nombreUsuario,
                datos: this.datosCaso,
            };
            console.log("----filtros----", filtros);
            this.guardando = true;
            const response = await this.pqrsService.post('generarPDF', filtros);
            this.guardando = false;
            if (this._snackBar.valError(response)) return;

            var response_html = response.payload.namePdf;
            let namePdf = '../../../../assets/documents_generated/generals/'+response_html
            window.open(namePdf, '_blank');
    }

    descargarPDF(nombreArchivo: string): void {
        const rutaArchivo = `/assets/documents_generated/generals/${nombreArchivo}`;
        window.open(rutaArchivo, '_blank');
    }

    /**
     * Obtener información de calificación (texto y color)
     */
    obtenerInfoCalificacion(calificacion: number): {
        texto: string;
        color: string;
    } {
        const info = {
            4: { texto: 'Excelente', color: '#4caf50' },
            3: { texto: 'Bueno', color: '#8bc34a' },
            2: { texto: 'Regular', color: '#ff9800' },
            1: { texto: 'Malo', color: '#f44336' },
        };

        return info[calificacion] || { texto: 'Sin calificar', color: '#999' };
    }

    /**
     * Cargar detalle completo del caso
     */
    async cargarDetalleCaso(){
        this.loading = true;
        let obj = {
            caso_id: this.caso_id,
        };
        const response = await this.pqrsService.get('obtenerDetalleCaso', {...obj});
        this.datosCaso = response.payload.payload;
        this.productos = response.payload.payload.productos;

        if (response.payload.payload) {
            this.actualizaciones = this.datosCaso.actualizaciones || [];
        } else {
            console.error('Response.success es false:', response);
            this._snackBar.open(
                response.message || 'Error al cargar detalle del caso',
                'error',
                3000,
            );
        }
        this.loading = false;
        return response;
    }

    /**
     * Formatear fecha
     */
    formatearFecha(fecha: any): string {
        if (!fecha) return '';
        const date = new Date(fecha);
        return date.toLocaleString('es-CO', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        });
    }

    /**
     * Actualizar caso con nueva observación
     */
    async guardarActualizacion() {
        // Validar que si está marcado cerrar, tenga calificación
        if (this.cerrarCaso && !this.calificacionCaso) {
            this._snackBar.open(
                'Debe seleccionar una calificación para cerrar el caso',
                'warning',
                4000,
            );
            return;
        }
        // Validar observación
        if (
            !this.observacionActualizacion ||
            this.observacionActualizacion.trim() === ''
        ) {
            this._snackBar.open(
                'Debe ingresar una observación',
                'warning',
                3000,
            );
            return;
        }

        const datos = {
            id_caso: this.caso_id,
            observacion: this.observacionActualizacion,
            usuario_id: this.pqrsService.modulo.usuario_id,
            cerrar_caso: this.cerrarCaso,
            calificacionCaso: this.calificacionCaso,
        };
        this.guardando = true;
        const response = await this.pqrsService.post('actualizarCaso', {...datos});
        this.guardando = false;
        if (this._snackBar.valError(response)) return;
        this._snackBar.open(
            response.message || 'Caso actualizado correctamente',
            'success',
            3000,
        );
        this.dialogRef.close({ actualizar: true });
    }

    /**
     * Cerrar modal
     */
    volver() {
        this.dialogRef.close();
    }
}
