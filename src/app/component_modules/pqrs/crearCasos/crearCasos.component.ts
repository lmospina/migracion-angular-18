import { Component, Inject, OnInit } from '@angular/core';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import {
    MAT_DIALOG_DATA,
    MatDialogRef,
    MatDialog,
} from '@angular/material/dialog';
import { DialogExcelUploadNewComponent } from '../../../component_utilities/dialog-excel-upload-new/dialog-excel-upload-new.component';
//import { PqrsService } from '../../../services/pqrs/pqrs.service';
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
})
export class CrearCasosComponent implements OnInit {
    tipoDoc: Array<any> = [
        { text: 'tipoDoc', value: 0, placeholder: 'Tipo Documento' },
        { text: 'Documento', value: 1, placeholder: 'No. Documento' },
    ];
    // Variables principales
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
    codigoProdcutoSel: any = [];
    farmaSeleccionada: any = [];
    farmacia: any[] = [];
    fechaRecepcion: string = '';
    novedad: string = '';
    archivo: File | null = null;
    prefijoDoc = null;
    opcionNovedad: any = [];
    novedadCaso: any = [];
    opcionDocum: any = [];
    listarProd: any[] = [];
    codigoProductom: any = [];
    numDoc: any = [];
    opcionDocu: any = [];
    datos: any = [];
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
        this.empresa_id = data.empresa_id || 1;
    }

    async ngOnInit(): Promise<void> {
        this.buscarCliente();
        this.listarAreaEmpresa();
    }

    abrirDialogAdjuntarArchivo() {
        const dialogRef = this.dialog.open(SubirDocumentosComponent, {
            maxWidth: 'none !important',
            width: '35%',
            disableClose: true,
            data: {},
        });

        dialogRef.afterClosed().subscribe(async (result) => {
            console.log('Resultado del diálogo:', result);
            if (result && result.success === true && result.files) {
                this.archivos = result.files;
                this._snackBar.open(
                    'Archivo adjuntado exitosamente',
                    'success',
                    3000,
                );
            }
        });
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

        console.log('Tipo cliente seleccionado:', this.tipoCliente);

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

    async buscarCliente() {
        this.listarCliente();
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

        if (listarPaciente.payload && listarPaciente.payload.length > 0) {
            const datos = listarPaciente.payload[0];
            this.datosPaciente = datos;

            // Si es TERCERO, guardar datos adicionales
            if (datos.tipo_registro === 'TERCERO') {
                this.datosTercero = {
                    direccion: datos.direccion,
                    telefono: datos.telefono,
                    celular: datos.celular,
                    email: datos.email,
                };

                this._snackBar.open('Tercero encontrado', 'success', 3000);
            } else {
                this._snackBar.open('Paciente encontrado', 'success', 3000);
            }
        } else {
            this._snackBar.open('No se encontró el registro', 'warning', 3000);
            this.datosPaciente = null;
            this.datosTercero = null;
        }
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
        // Validar que haya documento
        if (!this.numDocCli) {
            this._snackBar.open(
                'Ingrese un número de documento',
                'warning',
                3000,
            );
            return;
        }

        try {
            let obj = {
                tipoBusqueda: this.tipoIden,
                terminoBusqueda: this.numDocCli,
            };
            const listarCliente = await this.pqrsService.get('listarCliente', obj);
            this.nombreCliente = listarCliente.payload[0].nombre_cliente;
            this.tipoDocCli = listarCliente.payload[0].tipo_id_cliente;
            this.numDocCli = listarCliente.payload[0].identificacion_cliente;
        } catch (error) {
            console.error(
                'El número o tipo de documento seleccionado no existe:',
                error,
            );
            this._snackBar.open(
                'El número o tipo de documento seleccionado no existe',
                'error',
                3000,
            );
            this.nombreCliente = '';
        }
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

            const innerPayload = response.payload;
            const dataArray = innerPayload.payload;
            this.datos = dataArray;

            // Validar que tengamos datos
            if (
                !response.error &&
                !innerPayload.error &&
                dataArray &&
                dataArray.length > 0
            ) {
                const resultado = dataArray[0]; // Aquí está el objeto con tipo, cliente, farmacia

                // Asignar el tipo
                this.tipoCliente = resultado.tipo; // 'Cliente' o 'Farmacia'

                if (resultado.tipo === 'Cliente' && resultado.cliente) {
                    // Asignar datos del cliente
                    this.nombreCliente = resultado.cliente.nombreCliente || '';
                    this.numDocCli = resultado.cliente.numDocCli || '';
                    this.tipoIden = resultado.cliente.tipoIden || '';

                    this._snackBar.open(
                        'Documento válido - Cliente encontrado',
                        'success',
                        3000,
                    );
                    this.ListarProductosDoc();
                    this.listarNovedades();
                } else if (
                    resultado.tipo === 'Farmacia' &&
                    resultado.farmacia
                ) {
                    // Asignar datos de farmacia
                    this.nombreFarmacia =
                        resultado.farmacia.nombreFarmacia || '';
                    // Listar farmacias disponibles
                    await this.listarFarmacia();
                    //listar novedades
                    this.listarNovedades();
                    if (
                        this.listarFcia &&
                        this.listarFcia.length > 0 &&
                        this.nombreFarmacia
                    ) {
                        // Búsqueda exacta primero
                        let farmaciaEncontrada = this.listarFcia.find(
                            (f) =>
                                f.descripcion.trim().toUpperCase() ===
                                this.nombreFarmacia.trim().toUpperCase(),
                        );

                        // Si no encuentra exacta, buscar que contenga el nombre
                        if (!farmaciaEncontrada) {
                            farmaciaEncontrada = this.listarFcia.find((f) =>
                                f.descripcion
                                    .trim()
                                    .toUpperCase()
                                    .includes(
                                        this.nombreFarmacia
                                            .trim()
                                            .toUpperCase(),
                                    ),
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
            } else {
                console.log('No se encontró documento');
                this._snackBar.open(
                    innerPayload?.message ||
                        'El número de documento ingresado no existe',
                    'warning',
                    3000,
                );
                this.limpiarDatosDocumento();
            }
    }

    /**
     * Limpiar datos cuando no se encuentra documento
     */
    limpiarDatosDocumento() {
        this.numDoc = '';
        this.tipoCliente = '';
        this.nombreCliente = '';
        this.numDocCli = '';
        this.tipoIden = '';
        this.nombreFarmacia = '';
    }

    listarProductos(event: any) {
        this.listarProducto(event);
    }
    async listarProducto(terminoBusqueda) {
        let data = [];
        const response = await this.pqrsService.get('listarProducto', {...terminoBusqueda});
        //let response = await this.pqrsService.listarProducto({terminoBusqueda,});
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
        console.log('Productos seleccionados:', this.codProdcutoSel.length);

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

    // Combinar ambos arrays para mostrar en la tabla
    get todoLosProductos() {
        return [...this.productos, ...this.productosDelSelect];
    }

    eliminarProducto(index: number, esDelSelect: boolean) {
        if (esDelSelect) {
            const indexReal = index - this.productos.length;
            const producto = this.productosDelSelect[indexReal];

            // Remover del codProdcutoSel
            this.codProdcutoSel = this.codProdcutoSel.filter(
                (p) =>
                    p.movimiento_id !== producto.movimiento_id &&
                    p.codigo_producto !== producto.codigo_producto,
            );

            // Remover de productosDelSelect
            this.productosDelSelect.splice(indexReal, 1);
        } else {
            this.productos.splice(index, 1);
        }
    }

    // Función para comparar productos y evitar duplicados
    compararProductos = (p1: any, p2: any): boolean => {
        if (!p1 || !p2) return false;
        // Comparar por movimiento_id o codigo_producto
        return (
            p1.movimiento_id === p2.movimiento_id ||
            p1.codigo_producto === p2.codigo_producto
        );
    };

    // Getter para obtener todos los productos combinados (útil para guardar)
    get todosLosProductos() {
        return [...this.productos, ...this.productosDelSelect];
    }

    /**
     * Agregar productos dinámicamente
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
        this.listarDocumentos();
        this.listarNovedades();
    }

    hayArchivosParaSubir() {
        const archivos = this.data.archivos;
        return !!archivos?.otro;
    }

    /**
     * Guardar caso completo
     */
    async guardarCaso() {
        // Validaciones
        if (!this.validarDatos()) {
            return;
        }



       // Preparar FormData
        const formData = new FormData();
        // DATOS DEL CASO
        formData.append('responsable', this.responsableCaso.id);
        formData.append('prioridad', this.prioriCaso.idPrioridad);
        formData.append('usuarioCreacion', this.pqrsService.modulo.usuario_id);
        formData.append('numDocuDespacho', this.numDoc);
        formData.append('prefijoDoc', this.prefijoDoc.prefijo);
        formData.append('tercero_id', this.numDocCli);
        formData.append('tipo_cliente', this.tipoIden);
        formData.append('fecha_recepcion', this.fechaRecepcion);
        formData.append('observacion', this.novedad);

        // AGREGAR ARCHIVO ADJUNTO SI EXISTE
        if (this.archivos && this.archivos.otro) {
            // Aquí está la clave: enviar el archivo con el nombre 'archivo'
            formData.append('archivo', this.archivos.otro);
            formData.append('tieneArchivo', 'true');
            console.log('Archivo adjuntado:', this.archivos.otro.name);
        } else {
            formData.append('tieneArchivo', 'false');
        }

        // Validar empresa_id, centro_utilidad y bodega según tipo de cliente
        if (this.tipoCliente === 'Farmacia') {
            formData.append(
                'empresa_id',
                this.datos[0].farmacia.farmacia_id || '',
            );
            formData.append(
                'centro_utilidad',
                this.datos[0].farmacia.centro_utilidad || '',
            );
            formData.append('bodega', this.datos[0].farmacia.bodega || '');
        } else {
            formData.append('empresa_id', this.empresa_id.toString());
        }

        const productosParaEnviar = this.todosLosProductos.map((prod) => {
            return {
                codigoProductom: prod.codigo_producto || prod.codigoProductom,
                cantidadDespachada: prod.cantidadDespachada,
                cantidadRecibida: prod.cantidadRecibida,
                idNovedad: prod.novedadCaso ? prod.novedadCaso.idNovedad : null,
            };
        });

        formData.append('productos', JSON.stringify(productosParaEnviar));

        formData.forEach((value, key) => {
        console.log(`${key}:`, value);
        });

        // Enviar al servidor
        this.guardando = true;
        const response = await this.pqrsService.upload('crearCaso', formData);
        
        console.log("Response .......", response);
        if (this._snackBar.valError(response)) return;

        this._snackBar.open('Caso registrado correctamente', 'success', 3000);
        this.dialogRef.close({ actualizar: true, caso: response.payload });

        // let namePdf = '../../../../assets/documents_uploaded/repositorio/' + response.payload.rutaArchivo
        // window.open(namePdf, '_blank')


    }
    /**
     * Crear caso de Servicio al Cliente
     */
    async crearCasoSc() {
        this.guardando = true;
        console.log('Archivo adjuntado......:', this.archivos.otro.name);
            const formData = new FormData();
            formData.append('areas_empresa_id', this.responsableCaso.id);
            formData.append('categoria_id', this.categoria.id);
            formData.append('prioridad', this.prioriCaso.idPrioridad);
            formData.append('usuario_id', this.pqrsService.modulo.usuario_id);
            formData.append('paciente_id', this.datosPaciente.paciente_id);
            formData.append('tipo_id_paciente', this.datosPaciente.tipo_id_paciente);
            formData.append('empresa_id', this.pqrsService.emp.empresa_id);
            formData.append('centro_utilidad', this.pqrsService.emp.centro_utilidad_id);
            formData.append('bodega', this.pqrsService.emp.bodega_id);
            formData.append('observacion', this.observacion);
            // AGREGAR ARCHIVO ADJUNTO SI EXISTE

            if (this.archivos && this.archivos.otro) {
                formData.append('archivo', this.archivos.otro.name);
                formData.append('tieneArchivo', 'true');
            } else {
                formData.append('tieneArchivo', 'false');
            }

            // Enviar al servidor
            const response = await this.pqrsService.upload('crearCasoSc', formData);
            if (this._snackBar.valError(response)) return;

            this._snackBar.open('Caso registrado correctamente', 'success', 3000);
            this.dialogRef.close({ actualizar: true, caso: response.payload });

            this.guardando = false;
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
        //this.listarFarma[index].empresa_id = obj.empresa_id;
    }

    /**
     * Validar datos del formulario
     */
    private validarDatos(): boolean {
        if (!this.responsableCaso) {
            this._snackBar.open(
                'Debe seleccionar un responsable',
                'warning',
                3000,
            );
            return false;
        }

        if (!this.tipoCliente) {
            this._snackBar.open(
                'Debe seleccionar un tipo de cliente',
                'warning',
                3000,
            );
            return false;
        }
        // Validar prioridad
        if (!this.prioriCaso.idPrioridad) {
            this._snackBar.open(
                'Debe seleccionar la prioridad del caso',
                'warning',
                3000,
            );
            return false;
        }

        if (!this.fechaRecepcion) {
            this._snackBar.open(
                'Debe seleccionar la fecha de recepción',
                'warning',
                3000,
            );
            return false;
        }

        if (!this.prefijoDoc) {
            this._snackBar.open(
                'Debe seleccionar un documento de despacho "PREFIJO"',
                'warning',
                3000,
            );
            return false;
        }
        // Validar número de documento
        if (!this.numDoc) {
            this._snackBar.open(
                'Debe ingresar el número de documento',
                'warning',
                3000,
            );
            return false;
        }
        if (!this.productosDelSelect || this.productosDelSelect.length === 0) {
            this._snackBar.open(
                'Debe agregar al menos un producto',
                'warning',
                3000,
            );
            this.guardando = false;
            return;
        }
        return true;
    }

    /**
     * Manejar selección de archivo
     */
    onFileSelected(event: any) {
        const file = event.target.files[0];
        if (file) {
            // Validar tamaño (máximo 5MB)
            if (file.size > 5242880) {
                this._snackBar.open(
                    'El archivo no debe superar 5MB',
                    'warning',
                    3000,
                );
                return;
            }
            this.archivo = file;
        }
    }

    /**
     * Manejar selección de archivo cliente
     */
    onFileSelectedCliente(event: any) {
        const file = event.target.files[0];
        if (file) {
            // Validar tamaño (máximo 5MB)
            if (file.size > 5242880) {
                this._snackBar.open(
                    'El archivo no debe superar 5MB',
                    'warning',
                    3000,
                );
                return;
            }
            this.archivoCliente = file;
        }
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
