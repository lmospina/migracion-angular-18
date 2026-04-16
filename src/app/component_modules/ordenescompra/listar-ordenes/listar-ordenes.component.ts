import { Component, OnInit, ViewChild, ElementRef, Inject, AfterViewInit } from '@angular/core';
import { formatDate } from '@angular/common';
import { OrdenesCompraService } from '../../../services/ordenescompra/ordenesCompra.service';
import { ColumnMode } from '@swimlane/ngx-datatable';
import Texto from '../../../helpers_g/texto';
import Ramdom from '../../../helpers_g/random';
import Tabla from '../../../helpers_g/tabla';
import Fecha from '../../../helpers_g/fecha';
import { environment } from '../../../../environments/environment';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { FormCrearOrdenCompraComponent } from './form-crear-orden-compra/form-crear-orden-compra.component';
import { FormCargaOrdenCompra } from './form-cargar-orden-compra/form-cargar-orden-compra.component';
import { FormCorreoEnvio } from './form-correo-envio/form-correo-envio.component'
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import ComunicacionesService from '../../../services/comunicaciones.service';

@Component({
    selector: 'app-listar-ordenes',
    templateUrl: './listar-ordenes.component.html',
    styleUrls: ['./listar-ordenes.component.scss']
})
export class ListarOrdenesComponent implements OnInit, AfterViewInit {

    opened_: boolean;
    listadoAutorizaciones: any[] = [];
    listadoOrdenes: any[] = [];
    listadoDetalleOrdenCompra: any[] = [];
    listarLogsOrdenesCompras: any[] = [];
    ordenCompraData: any
    scrollH: boolean = false;
    ColumnWidth = {};
    ColumnName = {};
    fechaInicial = "";
    fechaIngreso: any[] = [];
    fechaFinal = "";
    autorizacionesObj = { columns: [], allColumns: [] };
    ColumnMode = ColumnMode;
    administrarColumnasAutorizaciones = { width_tabla: "100%", display_menu: "none" };
    empresaSeleccionada = "";
    opcionSelct = [
        { viewValue: "Generar orden de compra", value: "1" },
        { viewValue: "Subir archivo de ordenes", value: "2" }
    ];
    tiposBusqueda = [
        { viewValue: "Orden", value: "1", placeholder: "No. Orden" },
        { viewValue: "Proveedor", value: "2", placeholder: "Proveedor" },
        { viewValue: "Empresa", value: "3", placeholder: "Empresa" },
        { viewValue: "Sin ingreso", value: "4", placeholder: "Sin ingresos" }
    ];
    tipoBusquedaSeleccionada = "2";
    tipoOpcionSeleccionada = "";
    placeholderBuscadores = "Buscar";
    filtroBusqueda = "";
    numeroOrden = "";
    imgBase64 = "";
    columnas: any = { ...this.tabla.columnas };
    laboratorios: any
    archivos: any[] = [];
    @ViewChild('my_table_1', { static: false, read: ElementRef }) my_table_1: ElementRef;

    constructor(private OrdenesCompraService: OrdenesCompraService,
        // @Inject(MAT_DIALOG_DATA) public data: any,
        public dialog: MatDialog,
        private _snackBar: SnackBarService,
        private texto: Texto,
        private ramdom: Ramdom,
        public tabla: Tabla,
        public fecha: Fecha,
        private comunicacionesService: ComunicacionesService
    ) { }

    @ViewChild('content', { static: false }) el!: ElementRef;

    async ngOnInit() {
        this.subscribeOpenedMenu()
        this.inicializarTabla();
        this.tabla.resizeTable(300);
        this.obtenerLaboratorios()
    }

    ngAfterViewInit(): void {
        const item0 = this.my_table_1.nativeElement;
        new ResizeObserver((entries) => {
            this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
        }).observe(item0);
    }

    subscribeOpenedMenu() {
        this.comunicacionesService.opened_.subscribe(opened_ => {
            this.opened_ = opened_;
            console.log("cambió opened");
            this.tabla.resizeTable(600);
        })
    }

    async obtenerLaboratorios() {
        const listLaboratorio = await this.OrdenesCompraService.obtenerLaboratorios("");
        if (this._snackBar.valError(listLaboratorio)) return [];
        listLaboratorio.payload.unshift({ descripcion: 'Todos', laboratorio_id: '' });
        this.laboratorios = listLaboratorio.payload
    }

    async listarOrdenes() {
        this.OrdenesCompraService.comunicacionesService.showLoader()
        let obj = {
            fechaInicial: this.fechaInicial,
            fechaFinal: this.fechaFinal,
            tipoBusqueda: this.tipoBusquedaSeleccionada,
            terminoBusqueda: this.filtroBusqueda,
            empresaId: JSON.parse(localStorage.getItem("data") || '{}').empresa_id
        };

        const dataListOrdenes = await this.OrdenesCompraService.obtenerOrdenes(obj);
        // this.listadoOrdenes = this.OrdenesCompraService.listarOrdenes(dataListOrdenes);
        this.listadoOrdenes = dataListOrdenes.payload
        this.OrdenesCompraService.comunicacionesService.hideLoader()

    }

    async listarArchivos(numeroOrden) {
        var obj = {
            numeroOrden: numeroOrden
        }
        const dataListArchivos = await this.OrdenesCompraService.listarArchivosOrden(obj)
        if (dataListArchivos.error) {
            this._snackBar.open("Error al buscar archivos para la orden de compra #" + numeroOrden, "w")
        } else return dataListArchivos.payload
    }

    obtenerOpcionSelect(event) {
        if (event.value === "1") {
            this.formularioCrearOrden();
        } if (event.value === "2") {
            this.subirArchivoOrden();
        }
    }

    obtenerTipoBusqueda($event) {
        //event trae todo el objeto seleccionado, no solo el id
        this.tipoBusquedaSeleccionada = $event;
        this.placeholderBuscadores = this.tiposBusqueda[$event - 1].placeholder;
    }

    //Obtiene las opciones seleccionadas
    async obtenerOpciones($event, obj, rowIndex) {

        this.tipoOpcionSeleccionada = $event;
        this.numeroOrden = obj;

        if (this.tipoOpcionSeleccionada == '1') { // Vistas previa

            let obj = {
                numeroOrden: this.listadoOrdenes[rowIndex].numero_orden
            };

            const dataListDetalleOrdenCompra = await this.OrdenesCompraService.obtenerDetalleOrdenCompra(obj);
            let listadoDetalleOrdenCompra = dataListDetalleOrdenCompra.payload

            let observacion = listadoDetalleOrdenCompra[0].observacion
            let undNegocioVista = { name: listadoDetalleOrdenCompra[0].descripcion_un, id: listadoDetalleOrdenCompra[0].codigo_unidad_negocio }
            let proveedorVista = listadoDetalleOrdenCompra[0];
            let bodegaVista = listadoDetalleOrdenCompra[0]
            // let proveedorVista = {name: listadoDetalleOrdenCompra[0].nombre_tercero, id: listadoDetalleOrdenCompra[0].codigo_proveedor_id};
            // let bodegaVista = {name: listadoDetalleOrdenCompra[0].descripcion_bdga, id: listadoDetalleOrdenCompra[0].tercero_id}

            let data = {
                vista: 1,
                orden: this.listadoOrdenes[rowIndex].numero_orden,
                observacion: observacion,
                proveedorVista: proveedorVista,
                undNegocioVista: undNegocioVista,
                bodegaVista: bodegaVista,
                laboratorios: this.laboratorios
            }

            const dialogRef = this.dialog.open(FormCrearOrdenCompraComponent, {
                data: data,
                // maxWidth: '80vw',
                maxWidth: '97vw',
                maxHeight: '97vh',
                height: '100%',
                width: '100%',
                disableClose: true
            });
            dialogRef.afterClosed().subscribe(async result => {
                this.filtroBusqueda = ''
                await this.listarOrdenes()
            })

        } if (this.tipoOpcionSeleccionada == '2') { // Modificar

            if (this.listadoOrdenes[rowIndex].estado != 2) {
                let obj = {
                    numeroOrden: this.listadoOrdenes[rowIndex].numero_orden
                };

                const dataListDetalleOrdenCompra = await this.OrdenesCompraService.obtenerDetalleOrdenCompra(obj);
                let listadoDetalleOrdenCompra = dataListDetalleOrdenCompra.payload

                let observacion = listadoDetalleOrdenCompra[0].observacion

                let proveedorVista = listadoDetalleOrdenCompra[0];
                let bodegaVista = listadoDetalleOrdenCompra[0]
                let proveedorId = listadoDetalleOrdenCompra[0].codigo_proveedor_id
                let undNegocioVista = { name: listadoDetalleOrdenCompra[0].descripcion_un }
                let undNegocioId = listadoDetalleOrdenCompra[0].codigo_unidad_negocio
                let bodegaId = listadoDetalleOrdenCompra[0].tercero_id

                let data = {
                    vista: 2,
                    orden: this.listadoOrdenes[rowIndex].numero_orden,
                    observacion: observacion,
                    proveedorVista: proveedorVista,
                    proveedorId: proveedorId,
                    undNegocioVista: undNegocioVista,
                    undNegocioId: undNegocioId,
                    bodegaVista: bodegaVista,
                    bodegaId: bodegaId,
                    laboratorios: this.laboratorios
                }

                const dialogRef = this.dialog.open(FormCrearOrdenCompraComponent, {
                    data: data,
                    // maxWidth: '80vw',
                    maxWidth: '97vw',
                    maxHeight: '97vh',
                    height: '100%',
                    width: '100%',
                });
                dialogRef.afterClosed().subscribe(async result => {
                    this.filtroBusqueda = ''
                    await this.listarOrdenes()
                })
            } else {
                let mnsj = 'La Orden de Compra [ OC #' + this.listadoOrdenes[rowIndex].numero_orden + ' ] está anulada.'
                let data = {
                    vista: 1,
                    numeroOrden: this.listadoOrdenes[rowIndex].numero_orden,
                    mnsj: mnsj
                }

                const dialogRef = this.dialog.open(mensajeEstadoOc, { data: data });
                dialogRef.afterClosed().subscribe(result => {
                    if (result == "1") {
                        this.listarOrdenes()
                    }
                });
            }

        } if (this.tipoOpcionSeleccionada == '3') { //Ver PDF

            this.listarDetalleOrdenCompra();

        } if (this.tipoOpcionSeleccionada == '4') { //Envio por email

            // if (this.listadoOrdenes[rowIndex].fecha_ingreso != null) {
            const dialogRef = this.dialog.open(FormCorreoEnvio, { data: this.listadoOrdenes[rowIndex] });
            dialogRef.afterClosed().subscribe(result => { });
            // } else {
            //   this._snackBar.open(" La orden de compra No. (" + this.listadoOrdenes[rowIndex].numero_orden + ") no ha sido finalizada!!. ", "w")
            // }

        } if (this.tipoOpcionSeleccionada == '5') { //Novedades

            let estado = this.listadoOrdenes[rowIndex].estado

            if (estado != 0 && estado != 5 && estado != 2) {
                let obj = {
                    numeroOrden: this.listadoOrdenes[rowIndex].numero_orden
                };

                const dataListDetalleOrdenCompra = await this.OrdenesCompraService.obtenerDetalleOrdenCompra(obj);
                let listadoDetalleOrdenCompra = dataListDetalleOrdenCompra.payload

                let observacion = listadoDetalleOrdenCompra[0].observacion
                let undNegocioVista = { name: listadoDetalleOrdenCompra[0].descripcion_un }
                let proveedorVista = listadoDetalleOrdenCompra[0];
                let bodegaVista = listadoDetalleOrdenCompra[0]
                // let proveedorVista = {name: listadoDetalleOrdenCompra[0].nombre_tercero};
                // let bodegaVista = {name: listadoDetalleOrdenCompra[0].descripcion_bdga}

                const observaciones = await this.OrdenesCompraService.listarObservaciones()

                let data = {
                    vista: 3,
                    orden: this.listadoOrdenes[rowIndex].numero_orden,
                    observacionesNovedades: observaciones.payload,
                    observacion: observacion,
                    proveedorVista: proveedorVista,
                    undNegocioVista: undNegocioVista,
                    bodegaVista: bodegaVista,
                    laboratorios: this.laboratorios
                }

                const dialogRef = this.dialog.open(FormCrearOrdenCompraComponent, {
                    data: data,
                    // maxWidth: '80vw',
                    maxWidth: '97vw',
                    maxHeight: '97vh',
                    height: '100%',
                    width: '100%',
                });
                dialogRef.afterClosed().subscribe(async result => {
                    await this.listarOrdenes();
                })
            } else {

                let mnsj: string;

                if (estado == 0) {
                    mnsj = 'La Orden de Compra [ OC #' + this.listadoOrdenes[rowIndex].numero_orden + ' ] ya fue Ingresada en bodega'
                } else if (estado == 2) {
                    mnsj = 'La Orden de Compra [ OC #' + this.listadoOrdenes[rowIndex].numero_orden + ' ] está anulada.'
                }

                let data = {
                    vista: 1,
                    numeroOrden: this.listadoOrdenes[rowIndex].numero_orden,
                    mnsj: mnsj
                }

                const dialogRef = this.dialog.open(mensajeEstadoOc, { data: data });
                dialogRef.afterClosed().subscribe(result => {
                    if (result == "1") {
                        this.listarOrdenes()
                    }
                });
            }



        } if (this.tipoOpcionSeleccionada == '6') { //Bloquear OC

            let obj = {
                fechaInicial: this.fechaInicial,
                fechaFinal: this.fechaFinal,
                tipoBusqueda: "1",
                terminoBusqueda: this.listadoOrdenes[rowIndex].numero_orden,
                empresaId: JSON.parse(localStorage.getItem("data") || '{}').empresa_id
            };

            const dataListOrdenes = await this.OrdenesCompraService.obtenerOrdenes(obj);
            let ordenCompra = dataListOrdenes.payload;

            let data = {
                fechaInicial: this.fechaInicial,
                fechaFinal: this.fechaFinal,
                tipoBusqueda: '1',
                terminoBusqueda: ordenCompra[0].numero_orden,
                empresaId: JSON.parse(localStorage.getItem("data") || '{}').empresa_id,
                idEstado: 5,
                ingresoTemportalOc: ordenCompra[0].tiene_ingreso_temporal,
                estadoOc: ordenCompra[0].estado,
                estado: ordenCompra[0].descripcion_estado
            }

            const dialogRef = this.dialog.open(mensajeEstadoOc, { data: data });
            dialogRef.afterClosed().subscribe(result => {
                if (result == "1") {
                    this.listarOrdenes()
                }
            });

        } if (this.tipoOpcionSeleccionada == '7') { //Anular OC

            let obj = {
                fechaInicial: this.fechaInicial,
                fechaFinal: this.fechaFinal,
                tipoBusqueda: "1",
                terminoBusqueda: this.listadoOrdenes[rowIndex].numero_orden,
                empresaId: JSON.parse(localStorage.getItem("data") || '{}').empresa_id
            };

            const dataListOrdenes = await this.OrdenesCompraService.obtenerOrdenes(obj);
            let ordenCompra = dataListOrdenes.payload;

            let data = {
                fechaInicial: this.fechaInicial,
                fechaFinal: this.fechaFinal,
                tipoBusqueda: '1',
                terminoBusqueda: this.listadoOrdenes[rowIndex].numero_orden,
                empresaId: JSON.parse(localStorage.getItem("data") || '{}').empresa_id,
                idEstado: 2,
                ingresoTemportalOc: ordenCompra[0].tiene_ingreso_temporal,
                estadoOc: ordenCompra[0].estado,
                estado: ordenCompra[0].descripcion_estado
            }

            const dialogRef = this.dialog.open(mensajeEstadoOc, { data: data });
            dialogRef.afterClosed().subscribe(result => {
                if (result == "1") {
                    this.listarOrdenes()
                }
            });

        } if (this.tipoOpcionSeleccionada == '8') { //Logs OC

            let ordenCompra = this.listadoOrdenes[rowIndex].numero_orden

            this.obtenerLogOrdenCompra(ordenCompra);


        } if (this.tipoOpcionSeleccionada == '9') { //Desbloquear OC

            let obj = {
                fechaInicial: this.fechaInicial,
                fechaFinal: this.fechaFinal,
                tipoBusqueda: "1",
                terminoBusqueda: this.listadoOrdenes[rowIndex].numero_orden,
                empresaId: JSON.parse(localStorage.getItem("data") || '{}').empresa_id
            };

            const dataListOrdenes = await this.OrdenesCompraService.obtenerOrdenes(obj);
            let ordenCompra = dataListOrdenes.payload;

            let data = {
                fechaInicial: this.fechaInicial,
                fechaFinal: this.fechaFinal,
                tipoBusqueda: '1',
                terminoBusqueda: this.listadoOrdenes[rowIndex].numero_orden,
                empresaId: JSON.parse(localStorage.getItem("data") || '{}').empresa_id,
                idEstado: 1,
                ingresoTemportalOc: ordenCompra[0].tiene_ingreso_temporal,
                estadoOc: ordenCompra[0].estado,
                estado: ordenCompra[0].descripcion_estado
            }

            const dialogRef = this.dialog.open(mensajeEstadoOc, { data: data });
            dialogRef.afterClosed().subscribe(result => {
                if (result == "1") {
                    this.listarOrdenes()
                }
            });

        }
    }

    async obtenerLogOrdenCompra(obj: any) {

        const logsOrdenesCompras = await this.OrdenesCompraService.obtenerLogsOrdenesCompras(obj);
        this.listarLogsOrdenesCompras = await this.OrdenesCompraService.listarLogsOrdenesCompras(logsOrdenesCompras);

        if (this.listarLogsOrdenesCompras.length > 0) {
            this.convertirJson(this.listarLogsOrdenesCompras);

            const dialogRef = this.dialog.open(ventanaLogOrdenCompra, {
                data: this.listarLogsOrdenesCompras,
                maxWidth: 'none !important',
                width: '90%',
                height: '90%'
            });
            dialogRef.afterClosed().subscribe(result => { })
        } else {
            this._snackBar.open("No se encontraron logs para la orden de compra #" + this.numeroOrden, "w")
        }
    }

    convertirJson(resultado) {

        for (let index = 0; index < this.listarLogsOrdenesCompras.length; index++) {
            if (!resultado[index]) {
                (resultado);
                return;
            }
            resultado[index].funcion = JSON.parse(resultado[index].funcion);
        }
    }


    obtenerFecha(type: String, event: any) {
        let fecha = event;
        this.fechaInicial = (type == 'I') ? fecha : this.fechaInicial;
        this.fechaFinal = (type == 'F') ? fecha : this.fechaFinal;
    }

    inicializarTabla() {
        let width = 150;
        let columns: any = [
            { name: 'Nov', prop: 'alerta_ingreso', porcent: 4 },
            { name: 'Orden', prop: 'numero_orden', porcent: 3 },
            { name: 'Proveedor', prop: 'nombre_proveedor', porcent: 26 },
            { name: 'Estado', prop: 'descripcion_estado', porcent: 2 },
            { name: 'Observacion', prop: 'observacion', porcent: 20 },
            { name: 'Bodega', prop: 'nombre_bodega', porcent: 5 },
            { name: 'Digitacion', prop: 'estado_digitacion', porcent: 5 },
            { name: 'F Registro', prop: 'fecha_registro', porcent: 3 },
            { name: 'F Recibida', prop: 'fecha_recibido', porcent: 3 },
            { name: 'F Verificacion', prop: 'fecha_verificado', porcent: 3 },
            { name: 'F Ingreso', prop: 'fecha_ingreso', porcent: 3 },
            { name: 'Opciones', prop: 'opciones', porcent: 2 },
        ];

        this.columnas.cols = columns;
    }

    toggle(col, columnsObj) {
        const isChecked = this.isChecked(col, columnsObj.columns);
        if (isChecked) {
            columnsObj.columns = columnsObj.columns.filter(c => {
                return c.name !== col.name;
            });
        } else {
            columnsObj.columns = [...columnsObj.columns, col];
        }
    }

    isChecked(col, columns) {
        return (
            columns.find(c => {
                return c.name === col.name;
            }) !== undefined
        );
    }

    administrarVisibilidad(administrarColumnas) {
        administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%") ? "calc(100% - 200px)" : "100%";
        administrarColumnas.display_menu = (administrarColumnas.display_menu == "none") ? "block" : "none";
        this.tabla.resizeTable(100);
    }

    async buscadorOrdenes(event: any, filtro = "") {
        if (event.which === 13 || event.which === 1) {
            this.filtroBusqueda = (event.which === 13) ? event.target.value : filtro;
            await this.listarOrdenes();
            await this.inicializarTabla();
            await this.ngAfterViewInit()
            this.tabla.resizeTable(300);
        }
    }

    async formularioCrearOrden() {

        const listundNegocios = await this.OrdenesCompraService.obtenerUndNegocios(JSON.parse(localStorage.getItem("data") || '{}').empresa_id);
        let undNegocio = this.OrdenesCompraService.listarUndNegocios(listundNegocios);

        let data = {
            vista: 0,
            undNegocioVista: undNegocio[0],
            laboratorios: this.laboratorios
        }

        const dialogRef = this.dialog.open(FormCrearOrdenCompraComponent, {
            data: data,
            // maxWidth: '80vw',
            maxWidth: '97vw',
            maxHeight: '90vh',
            height: '100%',
            width: '100%',
        });
        dialogRef.afterClosed().subscribe(async result => {
            if (result == '1') {
                await this.listarOrdenes();
            }
        });
    }

    subirArchivoOrden() {
        const dialogRef = this.dialog.open(FormCargaOrdenCompra, {});
        dialogRef.afterClosed().subscribe(async result => {
            await this.listarOrdenes();
        });
    }

    /*
     * Obtiene la informacion de detalle de productos por orden de compra
     */
    async listarDetalleOrdenCompra() {

        let obj = {
            numeroOrden: this.numeroOrden,
            empresaId: JSON.parse(localStorage.getItem("data") || '{}').empresa_id
        }

        let obj2 = {
            numeroOrden: this.numeroOrden
        };

        const listarOrdenCompra = await this.OrdenesCompraService.listarOrdenCompra(obj);

        if (listarOrdenCompra.error) {
            console.log("entro por error");
        } else {
            this.ordenCompraData = listarOrdenCompra.payload[0];
            console.log("this.ordenCompraData ----------------- ", this.ordenCompraData);
            const dataListDetalleOrdenCompra = await this.OrdenesCompraService.obtenerDetalleOrdenCompra(obj2);
            this.listadoDetalleOrdenCompra = this.OrdenesCompraService.listaDetalleOrdenCompra(dataListDetalleOrdenCompra);

            this.listadoDetalleOrdenCompra.forEach(producto => {
                producto.politicas_producto = ''
                if (producto.condicion1) {
                    producto.politicas_producto += ` - ${producto.condicion1} `;
                }
                if (producto.condicion2) {
                    producto.politicas_producto += ` - ${producto.condicion2} `;
                }
                if (producto.negociacion) {
                    producto.politicas_producto += `- ${producto.negociacion} `;
                }
            });

            let unidadNegocio = listarOrdenCompra.payload[0].codigo_unidad_negocio
            let imgUnidadNegocio: any

            if (unidadNegocio == 4 || unidadNegocio == 5) {
                imgUnidadNegocio = await this.getBase64ImageFromURL('../../../../assets/img/OrdenesCompra/unidadNegocio4.png');
            } if (unidadNegocio == 0) {
                imgUnidadNegocio = await this.getBase64ImageFromURL('../../../../assets/img/OrdenesCompra/unidadNegocio0.png');
            } if (unidadNegocio != 0 && unidadNegocio != 4 && unidadNegocio != 5) {
                imgUnidadNegocio = await this.getBase64ImageFromURL('../../../../assets/img/OrdenesCompra/white.png')
            }

            const urlPdf = './app_modules/PedidosFarmacias/reports/pedido.html';
            const nombrePDf = this.ramdom.string(10) + "_" + formatDate(new Date(), 'dd-MM-yyyy', 'en');
            const helpers_class = '';

            const datos = {
                style: "N/A",
                orden_compra: this.ordenCompraData,
                lista_productos: this.listadoDetalleOrdenCompra,
                fecha_actual: formatDate(new Date(), 'dd/MM/yyyy HH:mm:ss', 'en'),
                usuario_imprime: JSON.parse(localStorage.getItem("usuario") || '{}').rol.nombre.toString(),
                serverUrl: environment.baseUrlApi,
                imagen: imgUnidadNegocio
            }

            const options = {
                name: nombrePDf,
                htmlUrl: "./src/app/component_modules/ordenescompra/listar-ordenes/reportes/orden_compra.html",
                makeHtml: true,
                data: datos,
                helpers: helpers_class,
                margin: "100px",
                footer: {
                    contents: {
                        default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>PRB</p>`
                    }
                }
            }
            this.generarPdf(options)
        }
    }

    async generarOpcionesMenu(numeroOrden) {
        this.archivos = await this.listarArchivos(numeroOrden)
    }

    async verPDFNovedad(idArchivo, nombreArchivo) {
        // let tipo = '_blank'
        // let nombrePdf = archivo.nombre_archivo
        // let namePdf = '/assets/documents_uploaded/ocNovedades/' + nombrePdf
        // window.open(namePdf, tipo)
        var obj = {
            idArchivo: idArchivo
        }
        console.log(obj)
        this.OrdenesCompraService.comunicacionesService.showLoader()

        try {
            const archivoBase64 = await this.OrdenesCompraService.traerPDFArchivo(obj)
            this.OrdenesCompraService.comunicacionesService.hideLoader()

            let base64String = archivoBase64.payload[0].pdf_base64;

            if (base64String.startsWith('data:application/pdf;base64,')) {
                base64String = base64String.replace('data:application/pdf;base64,', '');
            }

            const byteCharacters = atob(base64String);
            const byteNumbers = new Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            const blob = new Blob([byteArray], { type: 'application/pdf' });

            const url = URL.createObjectURL(blob);
            window.open(url, '_blank');

            setTimeout(() => {
                URL.revokeObjectURL(url);
            }, 10000); // 10 segundos deberían ser suficientes para abrir el archivo
        } catch (error) {
            this._snackBar.open("Error al obtener o procesar el archivo PDF", "w")
            console.error('Error al obtener o procesar el archivo PDF:', error);
            this.OrdenesCompraService.comunicacionesService.hideLoader();
        }
    }

    async generarPdf(obj) {
        this.OrdenesCompraService.comunicacionesService.showLoader()
        let tipo = '_blank'
        const generarPdf = await this.OrdenesCompraService.generarPdf(obj);

        this.OrdenesCompraService.comunicacionesService.hideLoader()
        setTimeout(() => {
            if (generarPdf.error) {
                if (this._snackBar.valError(generarPdf)) return;
            } else {
                let namePdf = '../../../assets/documents_generated/generals/' + generarPdf.payload.namePdf
                window.open(namePdf, tipo)
            }
        }, 2000);


    }

    /*
     * Convierte las imagenes en base64
     */
    getBase64ImageFromURL(url) {
        return new Promise((resolve, reject) => {
            let img = new Image();
            img.setAttribute("crossOrigin", "anonymous");
            img.onload = () => {
                let canvas = document.createElement("canvas");
                canvas.width = img.width;
                canvas.height = img.height;
                let ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0);
                let dataURL = canvas.toDataURL("image/png");
                resolve(dataURL);
            };
            img.onerror = error => {
                reject(error);
            };
            img.src = url;
        });
    }
}



//Componente que muestra pantalla de confirmacion al eliminar un producto
@Component({
    selector: 'app-listar-ordenes',
    templateUrl: './mensaje-estado-oc.html',
    styleUrls: ['./listar-ordenes.component.scss']
})

export class mensajeEstadoOc implements OnInit {

    codigoOrdenCompra: any;
    idEstado: any;
    ingresoTemportalOc: any;
    estadoOc: any;
    mensajeEstado: any;
    visibleButton: any = false;
    buttonNo: any = 'No';
    ordeneCompra: any[] = [];
    fechaInicial: any;
    fechaFinal: any;
    tipoBusqueda: any = '1';
    empresaId: any;
    estado: any;

    constructor(
        public dialogRef: MatDialogRef<mensajeEstadoOc>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private OrdenesCompraService: OrdenesCompraService,
        private _snackBar: SnackBarService) { }

    ngOnInit() {
        if (this.data.mnsj != undefined) {
            this.mensajeEstado = this.data.mnsj;
            this.visibleButton = true;
            this.buttonNo = 'Salir';
        } else {
            this.fechaInicial = this.data.fechaInicial
            this.fechaFinal = this.data.fechaFinal
            this.codigoOrdenCompra = this.data.terminoBusqueda
            this.idEstado = this.data.idEstado
            this.empresaId = this.data.empresaId
            this.ingresoTemportalOc = this.data.ingresoTemportalOc
            this.estadoOc = this.data.estadoOc
            this.estado = this.data.estado
            this.validaEstadoMensaje();
        }
    }

    async validaEstadoMensaje() {

        if ((this.ingresoTemportalOc === 0 && this.estadoOc === '1') || (this.idEstado === 1 && this.estadoOc === '5')) {

            this.mensajeEstado = 'Desea Modificar el estado de la OC #' + this.codigoOrdenCompra + '??';

        } else {

            this.mensajeEstado = 'La orden de compra [OC #' + this.codigoOrdenCompra + '] no puede ser modificada !!.';
            this.visibleButton = true;
            this.buttonNo = 'Salir';
        }
    }


    async aceptClick(seleccion) {

        if ((this.ingresoTemportalOc === 0 && this.estadoOc === '1') || (this.idEstado === 1 && this.estadoOc === '5') || (this.idEstado === 2 && this.estadoOc === '1')) {

            const actulizarEstadoOrdenCompra = await this.OrdenesCompraService.updateEstadoOrdenCompra(this.codigoOrdenCompra, this.idEstado)

            if (actulizarEstadoOrdenCompra.error) {
                this._snackBar.open(" No se logro actualizar el estado de la orden de compra  ", "e")
            } else {
                this._snackBar.open(" Se actualizo correctamente el estado de la orden de compra  ", "s")

                let descripcionEstado = "";
                switch (this.idEstado) {
                    case 0: descripcionEstado = "INGRESADA EN BODEGA"; break;
                    case 1: descripcionEstado = "ACTIVA"; break;
                    case 2: descripcionEstado = "ANULADO"; break;
                    case 3: descripcionEstado = "RECIBIDA EN BODEGA"; break;
                    case 4: descripcionEstado = "VERIFICADA EN BODEGA"; break;
                    case 5: descripcionEstado = "BLOQUEADA"; break;
                    case 6: descripcionEstado = "VERIFICADO CON PDT"; break;
                    default: descripcionEstado = "";
                }

                let detalle = {
                    codigoOrdenCompra: this.codigoOrdenCompra,
                    estado: this.estadoOc,
                    descripcion: 'updateEstadoOrdenCompra',
                    descripcionAccion: 'modifico estado de la orden de compra'
                }

                let parametro = {
                    orden_compra_id: this.codigoOrdenCompra,
                    usuario_id: JSON.parse(localStorage.getItem("usuario") || '{}').rol.usuario_id,
                    tabla: 'compras_ordenes_pedidos',
                    accion: '2',
                    anterior: JSON.stringify({ "estado": this.estado }),
                    actual: JSON.stringify({ "estado": descripcionEstado }),
                    detalle: JSON.stringify(detalle),
                    fecha: new Date()
                };
                const insertarOrdenCompraLogs = await this.OrdenesCompraService.insertarOrdenCompraLogs(parametro);
            }
        }
        this.dialogRef.close(seleccion);
    }
}

/**
 * Descripcion: Ventana que muestra tabla con informacion de logs x orden de compra
 */
@Component({
    selector: 'app-listar-ordenes',
    templateUrl: './log-ordenes-compras.html',
    styleUrls: ['./listar-ordenes.component.scss']
})

export class ventanaLogOrdenCompra implements OnInit {

    administrarColumnas = { width_tabla: "100%", display_menu: "none" };
    listarLogsOrdenesCompras: any[] = [];
    ColumnMode = ColumnMode;
    scrollH: boolean = false;
    ColumnWidth = {};
    ColumnName = {};
    logsOrdenesCompra = { columns: [], allColumns: [] };

    constructor(
        public dialogRef: MatDialogRef<ventanaLogOrdenCompra>,
        public tabla: Tabla,
        @Inject(MAT_DIALOG_DATA) public data: any,
        public texto: Texto) { }

    ngOnInit() {
        this.listarLogsOrdenesCompras = this.data
        this.tabla.resizeTable(300);
        this.inicializarTabla();
    }

    inicializarTabla() {

        if (this.listarLogsOrdenesCompras.length > 0) {
            let keys = Object.keys(this.listarLogsOrdenesCompras[0]);
            let columns = [];
            let width = 'auto';
            keys.map(column => {

                if (column == 'orden_compra_id') {
                    width = '100';
                } if (column == 'usuario') {
                    width = '150';
                } if (column == 'fecha') {
                    width = '150';
                } if (column == 'funcion') {
                    width = '170';
                } if (column == 'codigo_producto') {
                    width = '150';
                } if (column == 'anterior') {
                    width = '150';
                } if (column == 'actual') {
                    width = '150';
                }

                // width = !!(this.ColumnWidth[column]) ? this.ColumnWidth[column] : 150;
                let name = !!(this.ColumnName[column]) ? this.ColumnName[column] : this.texto.capitalize(column.replace(/_/g, " "));
                columns.push({ prop: column, name: name, width: width });
            })

            this.logsOrdenesCompra.allColumns = columns;
            this.logsOrdenesCompra.columns = columns;
        }
    }

}
