import { Component, Inject, OnInit, OnDestroy, HostListener } from '@angular/core';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialog } from '@angular/material/dialog';    //Angular 15
//import { MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, MatLegacyDialogRef as MatDialogRef, MatLegacyDialog as MatDialog,} from '@angular/material/legacy-dialog';
import { DialogExcelUploadNewComponent } from '../../../component_utilities/dialog-excel-upload-new/dialog-excel-upload-new.component';
import { BaseApiService } from '../../../services/base-api.service'
import Tabla from '../../../helpers_g/tabla';
import Texto from '../../../helpers_g/texto';
import Form from '../../../helpers_g/form';
import { SubirDocumentosComponent } from '../subir-documentos/subir-documentos.component';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { setDayWithOptions } from 'date-fns/fp';

@Component({
    selector: 'app-crear-casos',
    templateUrl: './crearCasos.component.html',
    styleUrls: ['./crearCasos.component.scss'],
    providers: [BaseApiService],
})

export class CrearCasosComponent implements OnInit, OnDestroy {
    private buscadorSubject = new Subject<string>();
    tipoDoc: Array<any> = [
        { text: 'tipoDoc', value: 0, placeholder: 'Tipo Documento' },
        { text: 'Documento', value: 1, placeholder: 'No. Documento' },
    ];
    // Variables principales
    documento: any = null;
    archivoAdjunto: any = null;
    responsableCaso = null;
    datosPaciente: any = null;
    datosTercero: any = null;
    cantidadDespachada = null;
    cantidadRecibida = null;
    codProdcutoSel: any[] = [];
    productosDelSelect: any[] = [];
    tipoCliente: string = '';
    prioridadCaso: any = [];
    listarCategoria: any = [];
    categoria: any = [];
    farmaciaSeleccionada: any = [];
    clienteValidado: boolean = false;
    validandoCliente: boolean = false;
    listarFcia: any = [];
    listarProdDoc: any = [];
    listarFarma: any = [];
    tipoClienteRbd: any = [];
    tipoIden: string = '';
    numProductos: number | null = null;
    numDocumento: number | null = null;
    nombreCliente: string = '';
    nombreCli: any = [];
    nombreFarmacia: string = '';
    validaDocum: any = [];
    tipoDocCli: string = '';
    numDocCli: string = '';
    numIdenPaciente: string = '';
    numDocPaci = '';
    productos: any[] = [];
    productosDoc: any[] = [];
    codigoProducto: string = '';
    codigoProdcutoSel: any[] = [];
    farmaSeleccionada: any = [];
    farmacia: any[] = [];
    fechaRecepcion: string = '';
    novedad: string = '';
    archivo: File | null = null;
    prefijoDoc = null;
    opcionNovedad: any[] = [];
    novedadCaso: any = null;
    opcionDocum: any[] = [];
    listarProd: any[] = [];
    resetNumProductos: boolean = false;

    /** Métodos de búsqueda */
    buscarProductosPorFila: Array<(term: string) => Promise<any[]>> = [];
    buscarProductos = (term: string) => this.busqueda(term, 'productos');
    codigoProductom: string = '';
    numDoc: number | null = null;
    opcionDocu: any[] = [];
    datos: any[] = [];
    archivos: any = {};
    config = { ctrl: this };
    numeroIdentificacion: string = '';
    nombres: string = '';
    apellidos: string = '';
    telefonoCelular: string = '';
    email: string = '';
    observacion: string = '';
    filtroBusqueda: string = '';
    tipoDocu: any = this.tipoDoc[0];
    archivoCliente: any = null;
    numeroCaso: string = '';
    empresa_id: number;
    documentosConfig = [{ key: 'otro', label: 'Otro', url: 'namePdf' }];
    listaResponsables: any = [];
    prioriCaso: any = [];
    listaTiposCliente: string[] = ['Cliente', 'Farmacia']; //['Cliente', 'Farmacia'];
    listarFarmacias: any[] = [];
    tipoIdentificacion: string[] = ['CC', 'TI', 'CE', 'PA', 'RC', 'MS', 'AS', 'NIT', 'CN', 'SC', 'PT', 'PPT', 'PE'];
    // Estados
    loading: boolean = false;
    guardando: boolean = false;

    @HostListener('document:keydown.escape')
    onEscapeKey() {
        this.volver();
    }

     /**
     * Cerrar modal
     */
    volver() {
        this.dialogRef.close();
    }

    constructor(
        public dialogRef: MatDialogRef<CrearCasosComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private _snackBar: SnackBarService,
        private pqrsService: BaseApiService,
        public tabla: Tabla,
        public texto: Texto,
        public dialog: MatDialog,
        public form: Form,
    ) {
        this.pqrsService.setRouteKey('pqrs');
        this.empresa_id = this.pqrsService.emp.empresa_id;
        this.buscadorSubject.pipe(
            debounceTime(500),
            distinctUntilChanged()
        ).subscribe({
            next: (termino) => this.listarProducto(termino),
            error: (error) => console.error('Error en búsqueda de productos:', error)
        });
    }

    async ngOnInit(): Promise<void> {
        this.pqrsService.setRouteKey('pqrs');
        this.listarCliente();
        this.listarAreaEmpresa();
        this.listarDocumentos();
        this.listarNovedades();
    }

    onInputBusqueda(evento: any) {
        const texto = evento.target.value;
        if (texto.length >= 3) {
            this.buscadorSubject.next(texto);
        } else {
            // Limpiar la lista cuando hay menos de 3 caracteres
            this.listarProd = [];
        }
    }

    abrirDialogAdjuntarArchivo() {
        const dialogRef = this.dialog.open(SubirDocumentosComponent, {
            maxWidth: 'none !important',
            width: '35%',
            disableClose: true,
            data: {},
        });

        dialogRef.afterClosed().subscribe(async (result) => {
            if (result && result.success === true && result.files) {
                this.archivos = result.files;
                const archivo = result.files?.otro;
            if (archivo) {
                this.archivoAdjunto = {
                    originalname: archivo.name,
                    size: archivo.size,
                    type: archivo.type
                };
            }
                this._snackBar.open('Archivo adjuntado exitosamente', 'success', 3000);
            }
        });
    }

    esImagen(file: File): boolean {
        return file?.type?.startsWith('image/') ?? false;
    }

    obtenerPreview(file: File): string {
        if (!file || !this.esImagen(file)) return '';
        return URL.createObjectURL(file);
    }

    /**
     * Eliminar archivo adjunto
     */
    eliminarAdjunto(key: string) {
        if (this.archivos) {
            this.archivos[key] = null;
        }
        this.archivoAdjunto = null;
    }

    /**
     * Formatear tamaño de archivo
     */
    formatearTamaño(bytes: number): string {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return (
            Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
        );
    }

    /**
     * Listar datos de cliente
     */
    onTipoClienteChange() {
        this.tipoIden = '';
        this.numDocumento = null;

        if (this.tipoCliente !== 'Cliente') {
        } else if (!this.clienteValidado) {
        }

        if (this.tipoCliente == 'Farmacia') {
            this.listarFarmacia();
        }
    }

    /**
     * Listar prioridades de caso
     */
    onPrioridadChange() {
        this.listarPrioridad();
        this.ListarCategoriaSc();
    }

    toggleSelectAll() {
        if (this.isAllSelected()) {
            this.deselectAll();
        } else {
            this.codProdcutoSel = [...this.listarProdDoc];
        }
    }

    selectAll() {
        this.codProdcutoSel = [...this.listarProdDoc];
    }

    deselectAll() {
        this.codProdcutoSel = [];
        this.productosDelSelect = [];
    }

    isAllSelected(): boolean {
        return this.codProdcutoSel.length === this.listarProdDoc.length;
    }

    cerrarSelect(select: any) {
        select.close();
    }

    /**
     * Listar paciente
     */
    async listarPaciente() {
        if (!this.tipoIden) {
            this._snackBar.open('Debe seleccionar el tipo de identificación', 'warning', 3000);
            return;
        }
        if (!this.numDocPaci) {
            this._snackBar.open('Debe ingresar el número de documento', 'warning', 3000);
            return;
        }

        let obj = {
            tipo_id_paciente: this.tipoIden,
            paciente_id: this.numDocPaci,
        };

        const response = await this.pqrsService.get('listarPaciente', { ...obj });

        if (!obj || !obj.paciente_id) {
            this._snackBar.open('No se encontró ningún paciente con ese documento', 'warning', 3000);
            this.datosPaciente = null;
            return;
        }

        const datos = response.payload;

        if (!datos || (Array.isArray(datos) && datos.length === 0)) {
            this.datosPaciente = null;
            this._snackBar.open('Paciente no existe', 'warning', 3000);
            return;
        }

        this.datosPaciente = Array.isArray(datos) ? datos[0] : datos;
        this._snackBar.open('Paciente encontrado', 'success', 3000);
    }

    /**
     * Listar prioridad de caso
     */
    async listarPrioridad() {
        const response = await this.pqrsService.get('listarPrioridad', {
            empresaId: this.empresa_id,
            descripcionId: this.responsableCaso.id,
            descripcion: this.responsableCaso.descripcion,
            idPrioridad: this.prioridadCaso,
        });
        if (this._snackBar.valError(response)) return;
        this.prioridadCaso = response.payload;
    }

    /**
     * Listar Farmacias
     */
    async listarFarmacia() {
        let obj = {
            usuarioId: this.pqrsService.modulo.usuario_id,
        };
        const listarFarmacia = await this.pqrsService.get('listarFarmacia', obj);
        this.listarFcia = listarFarmacia.payload;
    }

    /**
     * Listar clientes
     */
    async listarCliente() {
            let obj = {
                tipoBusqueda: this.tipoIden,
                terminoBusqueda: this.numDocCli,
            };
            const listarCliente = await this.pqrsService.get('listarCliente', obj);
            this.nombreCliente = listarCliente.payload[0].nombre_cliente;
            this.tipoDocCli = listarCliente.payload[0].tipo_id_cliente;
            this.numDocCli = listarCliente.payload[0].identificacion_cliente;
    }

    /**
     * Listar documentos prefijo
     */
    async listarDocumentos() {
        const listarDocumentos = await this.pqrsService.get('listarDocumentos', {});
        this.opcionDocum = listarDocumentos.payload;
    }

    /**
     * Listar areas_empresa 'Logistica' o 'Servicio al Cliente'
     */
    async listarAreaEmpresa() {
        let obj = {
            empresa_id: this.empresa_id,
        };
        const listarAreaEmpresa = await this.pqrsService.get('listarAreaEmpresa', obj);
        this.listaResponsables = listarAreaEmpresa.payload;
        this.listarDocumentos();
    }
    /**
     * Listar Categoria caso de Servicio al cliente
     */
    async ListarCategoriaSc() {
        let obj = {
            area_empresa_id: this.responsableCaso.id,
        };
        const ListarCategoriaSc = await this.pqrsService.get('ListarCategoriaSc', {...obj});
        this.listarCategoria = ListarCategoriaSc.payload;
    }

    /**
     * Validar documento
     */
    async validarDocumentos() {
        if (!this.numDoc) {
            this._snackBar.open('Ingrese un número de documento', 'warning', 3000);
            return;
        }
        if (!this.prefijoDoc) {this._snackBar.open('Seleccione un prefijo', 'warning', 3000);
            return;
        }
        let obj = {
            tipoBusqueda: this.prefijoDoc.prefijo,
            terminoBusqueda: this.numDoc,
            usuarioId: this.pqrsService.modulo.usuario_id,
        };

        const response = await this.pqrsService.get('validarDocumentos', {...obj});
        if (this._snackBar.valError(response)) return [];
        const resultado = response.payload;

        this.documento = resultado;
        this.tipoCliente = resultado.tipo;

        if (resultado.tipo === 'Cliente' && resultado.data) {
            this.nombreCliente = resultado.data.nombreCliente || '';
            this.numDocCli = resultado.data.numDocCli || '';
            this.tipoIden = resultado.data.tipoIden || '';
            this._snackBar.open(
                'Documento válido - Cliente encontrado',
                'success',
                3000,
            );
            this.ListarProductosDoc();
            this.listarNovedades();
        } else if (
            resultado.tipo === 'Farmacia' &&
            resultado.data
        ) {
            this.nombreFarmacia = resultado.data.nombreFarmacia || '';
            await this.listarFarmacia();
            this.listarNovedades();
            if (
                this.listarFcia &&
                this.listarFcia.length > 0 &&
                this.nombreFarmacia
            ) {
                let farmaciaEncontrada = this.listarFcia.find(
                    (f) =>
                        f.descripcion.trim().toUpperCase() ===
                        this.nombreFarmacia.trim().toUpperCase(),
                );
                if (!farmaciaEncontrada) {
                    farmaciaEncontrada = this.listarFcia.find((f) =>
                        f.descripcion
                            .trim()
                            .toUpperCase()
                            .includes(this.nombreFarmacia.trim().toUpperCase())
                    );
                    this.ListarProductosDoc();
                }
                if (farmaciaEncontrada) {
                    this.farmaciaSeleccionada = farmaciaEncontrada;
                    this.ListarProductosDoc();
                } else {
                    this.farmaciaSeleccionada = null;
                    // Limpiar campos y mostrar alerta
                    this.numDoc = null;
                    this.nombreFarmacia = '';
                    this.documento = null;
                    this.tipoCliente = null;
                    this._snackBar.open(
                        'Este documento no pertenece a esta farmacia, por favor valide',
                        'warning',
                        5000,
                    );
                    return;
                }
            }
            this._snackBar.open(
                'Documento válido - Farmacia encontrada',
                'success',
                3000,
            );
        } else if (
            resultado.tipo === 'FarmaciaSinPermisos' &&
            resultado.data
        ) {
            // Limpiar campos y mostrar alerta
            this.numDoc = null;
            this.nombreFarmacia = '';
            this.documento = null;
            this.tipoCliente = null;
            this.farmaciaSeleccionada = null;
            this._snackBar.open(
                'Este documento no pertenece a esta farmacia, por favor valide',
                'warning',
                5000,
            );
        }
    }

    async listarProducto(terminoBusqueda) {
        const response = await this.pqrsService.get('listarProducto', {terminoBusqueda});
        if (this._snackBar.valError(response)) return [];
        this.listarProd = response.payload;
        return response.payload;
    }

    /**
     * Búsqueda genérica para productos
     */
    async busqueda(terminoBusqueda, tipoBusqueda) {
        if (tipoBusqueda === 'productos') {
            const response = await this.pqrsService.get('listarProducto', {terminoBusqueda});
            if (this._snackBar.valError(response)) return [];
            const productos = response.payload && response.payload.payload ? response.payload.payload : [];
            this.listarProd = Array.isArray(productos) ? productos : [];
            return this.listarProd;
        }
        return [];
    }

    /**
     * Listar productos por docuemtos
     */
    async ListarProductosDoc() {
        let obj = {
            prefijo: this.prefijoDoc.prefijo,
            numero: this.numDoc,
            empresa_id: this.pqrsService.emp.empresa_id,
            centro_utilidad: this.documento.data.centro_utilidad,
            bodega: this.documento.data.bodega,
        };
        const response = await this.pqrsService.get('ListarProductosDoc', obj);
        if (this._snackBar.valError(response)) return;
        this.listarProdDoc = response.payload;
    }

    /**
     * Listar opción novedades de casos
     */
    async listarNovedades() {
        let obj = {}
        const listarNovedades = await this.pqrsService.get('listarNovedades',obj);
        this.opcionNovedad = listarNovedades.payload;
    }

    onSeleccionCambio() {
        const mapProductosExistentes = new Map();
        this.productosDelSelect.forEach((p) => {
            const key = p.movimiento_id || p.codigo_producto;
            mapProductosExistentes.set(key, p);
        });

        this.productosDelSelect = [];
        this.codProdcutoSel.forEach((producto) => {
            const key = producto.movimiento_id || producto.codigo_producto;
            if (mapProductosExistentes.has(key)) {
                this.productosDelSelect.push(mapProductosExistentes.get(key));
            } else {
                this.productosDelSelect.push({
                    ...producto,
                    codProdcutoSel: producto,
                    codigoProdcutoSel: producto,
                    cantidadDespachada:
                    Math.floor(parseFloat(producto.cantidad)) || null,
                    cantidadRecibida: null, //producto.cantidad_recibida ||
                    novedadCaso: '',
                });
            }
        });
    }

    eliminarProducto(index: number, esDelSelect: boolean) {
        if (esDelSelect) {
            const producto = this.productosDelSelect[index];
            if (!producto) return;
            this.codProdcutoSel = this.codProdcutoSel.filter(
                (p) =>
                    p.movimiento_id !== producto.movimiento_id &&
                    p.codigo_producto !== producto.codigo_producto,
            );
            this.productosDelSelect.splice(index, 1);
        } else {
            this.productos.splice(index, 1);
            this.buscarProductosPorFila.splice(index, 1);
        }
    }

    compararProductos = (p1: any, p2: any): boolean => {
        if (!p1 || !p2) return false;
        return (
            p1.movimiento_id === p2.movimiento_id ||
            p1.codigo_producto === p2.codigo_producto
        );
    };

    // Getter para obtener todos los productos combinados
    get todosLosProductos() {
        return [...this.productos, ...this.productosDelSelect];
    }

    /**
     *
     * @param event Agreagr productos manualmente
     */
    agregarProductos(event: any) {
        const cantidad = +event.target.value;
        if (cantidad > 0) {
            for (let i = 0; i < cantidad; i++) {
                const index = this.productos.length; // índice real antes de push

                this.productos.push({
                    codigoProdcutoSel: null,
                    codigoProductom: '',
                    cantidadDespachada: null,
                    cantidadRecibida: null,
                    novedadCaso: null,
                    listarProdFila: []
                });
                this.buscarProductosPorFila.push(
                    (term: string) => this.buscarProductosEnFila(term, index)
                );
            }
        }
        this.numProductos = null;
    }

    async buscarProductosEnFila(term: string, index: number) {
    if (!term || term.length < 3) {
        if (this.productos[index]) {
            this.productos[index].listarProdFila = [];
        }
        return [];
    }

    const response = await this.pqrsService.get('listarProducto', { terminoBusqueda: term });
        if (this._snackBar.valError(response)) return [];
        const resultado = Array.isArray(response.payload) ? response.payload : Array.isArray(response?.payload?.payload) ? response.payload.payload : [];

        if (this.productos[index]) {
            this.productos[index].listarProdFila = resultado;
        }
        return resultado;
    }

    getBuscarProductosFila(index: number) {
        return (term: string) => this.buscarProductosEnFila(term, index);
    }

    hayArchivosParaSubir() {
        const archivos = this.data.archivos;
        return !!archivos?.otro;
    }

    /**
     * Guardar caso completo
     */
    async guardarCaso(tipo: 'Logistica' | 'Servicio al cliente') {
        if (!this.validarDatos(tipo)) return;

        const formData = new FormData();

        formData.append('tipo', tipo);
        formData.append('observacion', tipo === 'Logistica' ? this.novedad : this.observacion);
        formData.append('prioridad',   this.prioriCaso.idPrioridad);

        if (this.archivos && this.archivos.otro) {
            formData.append('archivo', this.archivos.otro);
            formData.append('tieneArchivo', 'true');
        } else {
            formData.append('tieneArchivo', 'false');
        }

        if (tipo === 'Servicio al cliente' && (this.tipoCliente === 'Cliente' || this.tipoCliente === 'Farmacia')) {

            if (!this.tipoIden || !this.numDocPaci) {
                this._snackBar.open('No se puede crear caso, paciente no ha sido ingresado', 'warning', 3000);
                return;
            }
            if (!this.datosPaciente || !this.datosPaciente.paciente_id || !this.datosPaciente.tipo_id_paciente) {
                this._snackBar.open('No se puede crear caso, paciente no ha sido ingresado', 'warning', 3000);
                return;
            }
        }

        if (tipo === 'Logistica') {
            formData.append('responsable',      this.responsableCaso.id);
            formData.append('usuarioCreacion',  this.pqrsService.modulo.usuario_id);
            formData.append('numDocuDespacho', this.numDoc?.toString() ?? '');
            formData.append('prefijoDoc',       this.prefijoDoc.prefijo);
            formData.append('tercero_id',       this.numDocCli);
            formData.append('tipo_cliente',     this.tipoIden);
            formData.append('fecha_recepcion', this.fechaRecepcion ? new Date(this.fechaRecepcion).toISOString().split('T')[0] : '');

            const productosParaEnviar = this.todosLosProductos.map((prod) => ({
                codigoProductom:    prod.codigo_producto || prod.codigoProductom,
                cantidadDespachada: prod.cantidadDespachada,
                cantidadRecibida:   prod.cantidadRecibida,
                idNovedad:          prod.novedadCaso ? prod.novedadCaso.idNovedad : null,
            }));
            formData.append('productos', JSON.stringify(productosParaEnviar));

            if (this.tipoCliente == 'Farmacia' ) {
                formData.append('empresa_id', this.documento.data.farmacia_id);
                formData.append('centro_utilidad', this.documento.data.centro_utilidad);
                formData.append('bodega', this.documento.data.bodega);
            }else{
                formData.append('empresa_id', this.documento.data.empresa_id);
                formData.append('centro_utilidad', this.documento.data.centro_utilidad);
                formData.append('bodega', this.documento.data.bodega);
            }
        } else {
            formData.append('areas_empresa_id', this.responsableCaso.id);
            formData.append('categoria_id', this.categoria.id);
            formData.append('usuario_id', this.pqrsService.modulo.usuario_id);
            formData.append('tipo_cliente_pqrs', this.tipoCliente);

            if (this.tipoCliente === 'Cliente') {
                 const pacienteId = this.datosPaciente.paciente_id;
                 const tipoPaciente = this.datosPaciente.tipo_id_paciente;
                if (!this.datosPaciente || !this.datosPaciente.paciente_id || !this.datosPaciente.tipo_id_paciente) {
                    this._snackBar.open('No se ha ingresado un paciente válido', 'warning', 3000);
                    this.guardando = false;
                    return;
                }
                formData.append('paciente_id', pacienteId);
                formData.append('tipo_id_paciente', tipoPaciente);
            } else if (this.tipoCliente === 'Farmacia') {
                const pacienteId = this.datosPaciente.paciente_id;
                const tipoPaciente = this.datosPaciente.tipo_id_paciente;
                formData.append('paciente_id', pacienteId);
                formData.append('tipo_id_paciente', tipoPaciente);
            } else {
                this._snackBar.open('Tipo de cliente no válido para servicio al cliente', 'warning', 3000);
                this.guardando = false;
                return;
            }

            if (this.tipoCliente === 'Farmacia' ) {
                formData.append('empresa_id', this.listarFarma.empresa_id  || '');
                formData.append('centro_utilidad', this.listarFarma.centro_utilidad  || '');
                formData.append('bodega', this.listarFarma.bodega || '');
            }
            else{
                formData.append('empresa_id', this.pqrsService.emp.empresa_id);
                formData.append('centro_utilidad', this.pqrsService.emp.centro_utilidad_id);
                formData.append('bodega', this.pqrsService.emp.bodega_id);
            }
        }
        formData.forEach((value, key) => {
            console.log(`${key}: ${value}`);
        });
        this.guardando = true;
        const response = await this.pqrsService.upload('crearCaso', formData);
        this.guardando = false;

        if (this._snackBar.valError(response)) return;
        const codigoCaso = response.payload?.codigo ?? 'Sin código';
        this._snackBar.open(`Caso registrado correctamente - N° ${codigoCaso}`,'success', 3000);
        this.dialogRef.close({ actualizar: true, caso: response.payload });
    }

    onProductoSeleccionado(productoSeleccionado: any, index: number) {
        if (!productoSeleccionado) return;

        const codigoCompleto = productoSeleccionado.codigo_producto || '';
        const codigoLimpio = codigoCompleto.split(' - ')[0].trim();

        if (this.productos[index]) {
            this.productos[index].codigoProductom = codigoLimpio;
            this.productos[index].nombreProducto = productoSeleccionado.descripcion;
        }
    }

    /**Obtener farmacia seleccionada */
    onFarmaciaSelec(farmaciaSeleccionada: any) {
        let obj = {
            empresa_id: farmaciaSeleccionada.empresa_id,
            centro_utilidad: farmaciaSeleccionada.centro_utilidad,
            bodega: farmaciaSeleccionada.bodega,
        };
        this.listarFarma = obj;
        this.farmaciaSeleccionada = farmaciaSeleccionada.value;
    }

    /**
     * Validar datos del formulario
     */
    private validarDatos(tipo: 'Logistica' | 'Servicio al cliente'): boolean {
        if (!this.responsableCaso) {
            this._snackBar.open('Debe seleccionar un responsable', 'warning', 3000);
            return false;
        }

        if (!this.tipoCliente) {
            this._snackBar.open('Debe seleccionar un tipo de cliente', 'warning', 3000);
            return false;
        }

        if (tipo === 'Servicio al cliente' && this.tipoCliente === 'Cliente') {
            if (!this.tipoIden) {
                this._snackBar.open('Debe seleccionar el tipo de identificación del paciente', 'warning', 3000);
                return false;
            }
            if (!this.numDocPaci) {
                this._snackBar.open('No se ha ingresado el documento del paciente', 'warning', 3000);
                return false;
            }

            if (!this.datosPaciente || !this.datosPaciente.paciente_id) {
                this._snackBar.open('Paciente no existe', 'warning', 3000);
                return false;
            }

        } else if (tipo === 'Servicio al cliente' && this.tipoCliente === 'Farmacia') {
                if (!this.datosPaciente) {
                this._snackBar.open('Debe buscar el paciente presionando el ícono de búsqueda', 'warning', 3000);
                return false;
            }
            if (!this.datosPaciente.paciente_id) {
                this._snackBar.open('No se encontró el paciente, verifique el documento ingresado', 'warning', 3000);
                return false;
            }
        }

        // ── 2. Validaciones Logística
        if (tipo === 'Logistica') {
            if (!this.prefijoDoc) {
                this._snackBar.open('Debe seleccionar un prefijo de documento', 'warning', 3000);
                return false;
            }
            if (!this.numDoc) {
                this._snackBar.open('Debe ingresar el número de documento y presionar buscar', 'warning', 3000);
                return false;
            }
            if (this.tipoCliente === 'Cliente') {
                if (!this.tipoIden) {
                    this._snackBar.open('Debe seleccionar el tipo de identificación del cliente', 'warning', 3000);
                    return false;
                }
                if (!this.numDocCli) {
                    this._snackBar.open('Debe ingresar el número de documento del cliente', 'warning', 3000);
                    return false;
                }
                if (!this.nombreCliente) {
                    this._snackBar.open('No se encontró el cliente, verifique el documento ingresado', 'warning', 3000);
                    return false;
                }
            }

            if (this.tipoCliente === 'Farmacia') {
                if (!this.nombreFarmacia) {
                    this._snackBar.open('No se encontró la farmacia, verifique el documento ingresado', 'warning', 3000);
                    return false;
                }
            }
            if (!this.fechaRecepcion) {
                this._snackBar.open('Debe seleccionar la fecha de recepción', 'warning', 3000);
                return false;
            }
            if (!this.prioriCaso?.idPrioridad) {
                this._snackBar.open('Debe seleccionar la prioridad del caso', 'warning', 3000);
                return false;
            }
            // Productos
            const todosProductos = this.todosLosProductos;
            if (todosProductos.length === 0) {
                this._snackBar.open('Debe agregar al menos un producto', 'warning', 3000);
                return false;
            }

            for (let i = 0; i < this.productos.length; i++) {
                const prod = this.productos[i];
                if (!prod.codigoProductom) {
                    this._snackBar.open(`Producto manual #${i + 1}: debe seleccionar un producto`, 'warning', 3000);
                    return false;
                }
                if (prod.cantidadDespachada === null || prod.cantidadDespachada === '') {
                    this._snackBar.open(`Producto manual #${i + 1}: debe ingresar la cantidad despachada`, 'warning', 3000);
                    return false;
                }
                if (prod.cantidadRecibida === null || prod.cantidadRecibida === '') {
                    this._snackBar.open(`Producto manual #${i + 1}: debe ingresar la cantidad recibida`, 'warning', 3000);
                    return false;
                }
                if (!prod.novedadCaso) {
                    this._snackBar.open(`Producto manual #${i + 1}: debe seleccionar una novedad`, 'warning', 3000);
                    return false;
                }
            }

            for (let j = 0; j < this.productosDelSelect.length; j++) {
                const prod = this.productosDelSelect[j];
                if (prod.cantidadRecibida === null || prod.cantidadRecibida === '') {
                    this._snackBar.open(`"${prod.producto_descripcion}": debe ingresar la cantidad recibida`, 'warning', 3000);
                    return false;
                }
                if (!prod.novedadCaso) {
                    this._snackBar.open(`"${prod.producto_descripcion}": debe seleccionar una novedad`, 'warning', 3000);
                    return false;
                }
            }
            if (!this.novedad) {
                this._snackBar.open('Debe ingresar la novedad del caso', 'warning', 3000);
                return false;
            }
        }

        // ── 3. Validaciones Servicio al cliente
        if (tipo === 'Servicio al cliente') {
            if (this.tipoCliente === 'Cliente') {
                if (!this.tipoIden) {
                    this._snackBar.open('Debe seleccionar el tipo de identificación', 'warning', 3000);
                    return false;
                }
                if (!this.numDocPaci) {
                    this._snackBar.open('No se ha ingresado el documento del paciente', 'warning', 3000);
                    return false;
                }
                if (!this.datosPaciente) {
                    this._snackBar.open('Debe buscar y seleccionar un paciente', 'warning', 3000);
                    return false;
                }
            }
            if (this.tipoCliente === 'Farmacia') {
                if (!this.listarFarma?.empresa_id) {
                    this._snackBar.open('Debe seleccionar una farmacia de la lista', 'warning', 3000);
                    return false;
                }
            }
            if (!this.prioriCaso?.idPrioridad) {
                this._snackBar.open('Debe seleccionar la prioridad del caso', 'warning', 3000);
                return false;
            }
            if (!this.categoria?.id) {
                this._snackBar.open('Debe seleccionar una categoría', 'warning', 3000);
                return false;
            }
            if (!this.observacion) {
                this._snackBar.open('Debe ingresar la observación del caso', 'warning', 3000);
                return false;
            }
        }
        return true;
    }

    onPrefijoChange() {
        this.numDoc = null;
        this.productos = [];
        this.productosDelSelect = [];
        this.codProdcutoSel = [];
        this.listarProdDoc = [];
        this.nombreCliente = '';
        this.nombreFarmacia = '';
        this.documento = null;
        this.tipoCliente = '';
        this.numProductos = 0;
        setTimeout(() => { this.numProductos = null; }, 0);
        this.buscarProductosPorFila = [];
    }

    onNumDocChange() {
        this.productos = [];
        this.productosDelSelect = [];
        this.codProdcutoSel = [];
        this.listarProdDoc = [];
        this.numProductos = 0;
        setTimeout(() => { this.numProductos = null; }, 0);
        this.nombreCliente = '';
        this.nombreFarmacia = '';
        this.numDocCli = '';
        this.tipoIden = '';
        this.tipoCliente = '';
        this.documento = null;
        this.buscarProductosPorFila = [];
    }

    /**
     * Limpiar datos cuando no se encuentra documento
     */
    limpiarDatosDocumento() {
        this.numDoc = null;
        this.tipoCliente = '';
        this.nombreCliente = '';
        this.numDocCli = '';
        this.tipoIden = '';
        this.nombreFarmacia = '';
    }

    /**
     * Limpiar formulario al cambiar responsable
     */
    limpiarFormulario() {
        this.productos = [];
        this.numProductos = null;
        this.novedad = '';
        this.archivo = null;
        this.numeroIdentificacion = '';
        this.nombres = '';
        this.apellidos = '';
        this.telefonoCelular = '';
        this.email = '';
        this.observacion = '';
        this.archivoCliente = null;
    }

    ngOnDestroy() {
        this.buscadorSubject.complete();
    }
}
