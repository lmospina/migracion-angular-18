import { Component, Inject, OnInit } from '@angular/core';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import {
    MAT_DIALOG_DATA,
    MatDialogRef,
    MatDialog,
} from '@angular/material/dialog';
import { DialogExcelUploadNewComponent } from '../../../component_utilities/dialog-excel-upload-new/dialog-excel-upload-new.component';
import { BaseApiService } from '../../../services/base-api.service'
import Tabla from '../../../helpers_g/tabla';
import Texto from '../../../helpers_g/texto';
import Form from '../../../helpers_g/form';
import { SubirDocumentosComponent } from '../subir-documentos/subir-documentos.component';
import { setDayWithOptions } from 'date-fns/fp';

@Component({
    selector: 'app-crear-casos',
    templateUrl: './crearCasos.component.html',
    styleUrls: ['./crearCasos.component.scss'],
    providers: [BaseApiService]
})
export class CrearCasosComponent implements OnInit {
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
    listaTiposCliente: string[] = ['Cliente', 'Farmacia'];
    listarFarmacias: any[] = [];
    tipoIdentificacion: string[] = [
        'CC',
        'TI',
        'CE',
        'PA',
        'RC',
        'MS',
        'AS',
        'NIT',
        'CN',
        'SC',
        'PT',
        'PPT',
        'PE',
    ];

    // Estados
    loading: boolean = false;
    guardando: boolean = false;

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
    }

    async ngOnInit(): Promise<void> {
        this.pqrsService.setRouteKey('pqrs');
        this.listarCliente();
        this.listarAreaEmpresa();
        this.listarDocumentos();
        this.listarNovedades();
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
        let obj = {
            tipo_id_paciente: this.tipoIden,
            paciente_id: this.numDocPaci,
        };

        const listarPaciente = await this.pqrsService.get('listarPaciente', {...obj});
        const datos = listarPaciente.payload;
        this.datosPaciente = datos;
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
            this._snackBar.open(
                'Ingrese un número de documento',
                'warning',
                3000,
            );
            return;
        }
        if (!this.prefijoDoc) {
            this._snackBar.open('Seleccione un prefijo', 'warning', 3000);
            return;
        }
        let obj = {
            tipoBusqueda: this.prefijoDoc.prefijo,
            terminoBusqueda: this.numDoc,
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
                } else {
                    this.farmaciaSeleccionada = null;
                }
            }
            this._snackBar.open(
                'Documento válido - Farmacia encontrada',
                'success',
                3000,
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
     * Listar productos por docuemtos
     */
    async ListarProductosDoc() {
        let obj = {
            prefijo: this.prefijoDoc.prefijo,
            numero: this.numDoc,
        };
        const ListarProductosDoc = await this.pqrsService.get('ListarProductosDoc',obj);
        this.listarProdDoc = ListarProductosDoc.payload;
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
            const indexReal = index - this.productos.length;
            const producto = this.productosDelSelect[indexReal];

            this.codProdcutoSel = this.codProdcutoSel.filter(
                (p) =>
                    p.movimiento_id !== producto.movimiento_id &&
                    p.codigo_producto !== producto.codigo_producto,
            );
            this.productosDelSelect.splice(indexReal, 1);
        } else {
            this.productos.splice(index, 1);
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
        const valor = event.target.value;
        const cantidad = parseInt(valor);

        if (cantidad && cantidad > 0) {
            this.productos = [];
            for (let i = 0; i < cantidad; i++) {
                this.productos.push({
                    codProdcutoSel: '',
                    codigoProdcutoSel: '',
                    cantidadDespachada: null,
                    cantidadRecibida: null,
                    novedadCaso: '',
                });
            }
        } else {
            this.productos = [];
        }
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

        if (tipo === 'Logistica') {
            formData.append('responsable',      this.responsableCaso.id);
            formData.append('usuarioCreacion',  this.pqrsService.modulo.usuario_id);
            formData.append('numDocuDespacho', this.numDoc?.toString() ?? '');
            formData.append('prefijoDoc',       this.prefijoDoc.prefijo);
            formData.append('tercero_id',       this.numDocCli);
            formData.append('tipo_cliente',     this.tipoIden);
            formData.append('fecha_recepcion',  this.fechaRecepcion);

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
            formData.append('paciente_id', this.datosPaciente.paciente_id);
            formData.append('tipo_id_paciente', this.datosPaciente.tipo_id_paciente);

            if (this.tipoCliente == 'Farmacia' ) {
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

    /**Obtener el producto seleccionado */
    onProductoSeleccionado(productoSeleccionado: any, index: number) {
        const codigoCompleto = productoSeleccionado.codigo_producto;
        const codigoLimpio = codigoCompleto.split(' - ')[0].trim();

        this.codigoProdcutoSel = codigoLimpio;
        if (this.productos[index]) {
            this.productos[index].codigoProductom = codigoLimpio;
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
                    this._snackBar.open('Debe ingresar el número de documento y presionar buscar', 'warning', 3000);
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

    /**
     * Cerrar modal
     */
    volver() {
        this.dialogRef.close();
    }
}
