import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import Tabla from '../../../helpers_g/tabla';
import { PqrsService } from '../../../services/pqrs/pqrs.service';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import Texto from '../../../helpers_g/texto';
import { NgDialogAnimationService } from '../../../services/dialog.service';
import { CrearCasosComponent } from '../crearCasos/crearCasos.component';
import { ActualizarCasoComponent } from '../../pqrs/actualizarCaso/actualizarCaso.component';
import { ChangeDetectorRef } from '@angular/core';

@Component({
    selector: 'app-pqrs',
    templateUrl: './pqrs.component.html',
    styleUrls: ['./pqrs.component.scss'],
})
export class PqrsComponent implements OnInit {
    page = {
        offset: 0,
        limit: 35,
        count: 0,
    };
    listarCaso: any[] = [];
    columnas: any = { cols: [], allColumns: [] };
    fechaInicial: any;
    fechaFinal: any;
    valorBusqueda: string = '';
    busqueda: any[] = [];
    obj = {
        empresa: JSON.parse(localStorage.getItem('data')),
        user: [JSON.parse(localStorage.getItem('usuario'))][0].rol,
    };
    tiposBusqueda = [
        { value: 'CODIGO', label: 'Código del Caso' },
        { value: 'DESCRIPCION_PRODUCTO', label: 'Descripción del Producto' }
    ];
    valueTipoBusqueda: any = null;
    loading: boolean = false;
    paginaActual: number = 1;
    tabs: any[] = [];

    constructor(
        public tabla: Tabla,
        private pqrsService: PqrsService,
        private _snackBar: SnackBarService,
        public texto: Texto,
        public dialog: NgDialogAnimationService,
        private cdr: ChangeDetectorRef,
    ) {}
    async ngOnInit(): Promise<void> {
        this.buscarCasos();
        this.columnas.cols = [];
        this.inicializarTabla();
        this.tabla.resizeTable(600);
    }

    getEstadoVigencia(caso: any) {
        const estadoCaso = caso.estado_caso || '';
        const diasDiferencia = caso.dias_diferencia || 0;
        const diasVigencia = caso.dias_vigencia || 0;

        // Lógica EXACTA del PHP
        if (estadoCaso === 'Cerrado') {
            return {
                icono: 'lock',
                color: '#757575',
                titulo: 'CERRADO',
            };
        } else {
            if (diasDiferencia >= diasVigencia) {
                return {
                    icono: 'cancel',
                    color: '#f44336',
                    titulo: 'CASO VENCIDO',
                };
            } else {
                if (diasDiferencia === diasVigencia - 1) {
                    return {
                        icono: 'warning',
                        color: '#FF9800',
                        titulo: 'CASO PRÓXIMO A VENCER',
                    };
                } else {
                    return {
                        icono: 'check_circle',
                        color: '#4CAF50',
                        titulo: 'CASO ACTIVO O TRAMITADO',
                    };
                }
            }
        }
    }

    /**
     * Ver archivo en nueva pestaña (alternativa a descargar)
     */
    async verArchivo(row: any) {
        console.log("Ver archivo...", row);
        if (!row.archivo) {
            this._snackBar.open(
                'Este caso no tiene archivo adjunto',
                'warning',
                3000,
            );
            return;
        }

        const nombreArchivo = row.archivo;
        const rutaArchivo = `assets/documents_uploaded/repositorio/${nombreArchivo}`;
        console.log(`row.archivo`, rutaArchivo);

        // Abrir en nueva pestaña
        window.open(rutaArchivo, '_blank');

        this._snackBar.open('Abriendo archivo...', 'info', 2000);
    }

    /**
     * Ver detalle del caso (actualizado)
     */
    async verDetalleCaso(row: any) {
        if (row.archivo) {
        } else {
            this._snackBar.open(
                'Este caso no tiene archivo adjunto',
                'info',
                3000,
            );
        }
    }

    /**
     * Asignar valores a variables
     */
   async asignar(campo: string, $event: any) {
        if ($event && typeof $event === 'object' && $event.hasOwnProperty('value')) {
            this[campo] = $event.value;
        } else {
            this[campo] = $event;
        }
    }

    /**
     * Buscar casos con filtros
     */
    async buscarCasos(){
        this.loading = true;

        let obj = {
            fecha_inicial: this.fechaInicial || null,
            fecha_final: this.fechaFinal || null,
            tipo_busqueda: this.valueTipoBusqueda || null,
            valor_busqueda: this.valorBusqueda || null,
            empresa_id: this.obj.empresa.empresa_id,
            bodega_id: this.obj.empresa.bodega_id,
            offset: this.page.offset * this.page.limit,
            limit: this.page.limit,
        };
        console.log("Traer fecha.....", obj);
            const response = await this.pqrsService.get('listarCasos', obj);

            if (this._snackBar.valError(response.payload)) {
                this.loading = false;
                return;
            }

            this.listarCaso = response.payload || [];
            this.page.count = response.total || 0;
            this.listarCaso.forEach((caso) => {
                if (caso.fecha_caso) {
                    caso.fecha_caso = this.formatearFecha(caso.fecha_caso);
                }
            });
            this.getEstadoVigencia(this.listarCaso);
    }

    /**
     * Cambiar página en el datatable
     */
    cambiarPagina(event: any) {
        console.log('Cambio de página:', event);
        this.page.offset = event.offset;
        this.buscarCasos();
    }

    /**
     * Abrir modal para crear caso
     */
    async crearCaso() {
        const dialogRef = this.dialog.open(CrearCasosComponent, {
           data: {

            },
            maxWidth: '95vw',
            maxHeight: '95vh',
            width: '100%',
            height: '100%',
            animation: { to: 'top' },
            disableClose: true,
        });

        dialogRef.afterClosed().subscribe(async (result) => {
            if (result && result.actualizar) {
                await this.buscarCasos();
            }
        });
    }

    /**
     * Abrir modal para actualizar caso
     */
    async actualizarCaso(row: any) {
        const dialogRef = this.dialog.open(ActualizarCasoComponent, {
            data: {
                caso_id: row.codigo, // Prueba con estos campos
                empresa_id: row.empresa_id,
                datosCompletos: row,
            },

            maxWidth: '90vw',
            maxHeight: '90vh',
            width: '80%',
            height: 'auto',
            animation: { to: 'top' },
            disableClose: true,
        });

        dialogRef.afterClosed().subscribe(async (result) => {
            if (result && result.actualizado) {
                this._snackBar.open(
                    'Caso actualizado correctamente',
                    'success',
                    3000,
                );
            }
            this.buscarCasos();
        });
    }

    /**
     * Formatear fecha a formato legible
     */
    private formatearFecha(fecha: any): string {
        if (!fecha) return '';

        const date = new Date(fecha);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    }

    inicializarTabla() {
        let columns: any = [
            { name: 'No. Caso', prop: 'codigo', width: 120 },
            { name: 'CLIENTE/FCIA', prop: 'bodega', width: 150 },
            { name: 'ASIGNADO A', prop: 'asignado', width: 130 },
            { name: 'PRIORIDAD', prop: 'prioridad_caso', width: 120 },
            { name: 'ESTADO CASO', prop: 'estado_caso', width: 80 },
            { name: 'CATEGORIA CASO', prop: 'categoria', width: 100 },
            { name: 'FECHA CASO', prop: 'fecha_caso', width: 80 },
            { name: 'CREADO POR', prop: 'creador', width: 100 },
            { name: 'ACCIONES', prop: 'acciones', width: 50 },
            { name: 'ADJUNTO', prop: 'adjunto', width: 50 },
            { name: 'VIGENCIA', prop: 'vigencia', width: 50 },
        ];
        this.columnas.cols = columns;
        this.columnas.allColumns = columns;
    }

    /**
     * Limpiar filtros
     */
    async limpiarFiltros() {
        this.fechaInicial = null;
        this.fechaFinal = null;
        this.valueTipoBusqueda = null;
        this.valorBusqueda = '';
        this.page.offset = 0;
        this.paginaActual = 1;

        await this.buscarCasos();
    }
}
