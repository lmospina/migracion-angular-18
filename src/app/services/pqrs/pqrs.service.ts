import { Injectable } from '@angular/core';
import { global } from 'src/app/helpers_g/global';
import ComunicacionesService from '../comunicaciones.service';
import ApiRoutes from 'src/app/lib/API_routes';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AnyARecord } from 'dns';

@Injectable({
    providedIn: 'root',
})
export class PqrsService {
    modulo: any = { ...global.modulo };
    emp: any = JSON.parse(localStorage.getItem('data') || '{}');

    constructor(
        public comunicacionesService: ComunicacionesService,
        private http: HttpClient,
    ) {}

    /**
     * Obtener datos iniciales para crear caso
     * @param empresa_id ID de la empresa
     */
  /*  async obtenerDatosIniciales(empresa_id: number): Promise<any> {
        try {
            // Agregar el parámetro a la URL
            const url = `${ApiRoutes.pqrs.datosIniciales}/${empresa_id}`;
            const response = await this.comunicacionesService.getRequest(
                url,
                {},
            );
            return response;
        } catch (error) {
            console.error('Error al obtener datos iniciales:', error);
            throw error;
        }
    }

    /**
     * Crear nuevo caso
     * @param datos Datos del caso a crear
     */

 /*   async crearCaso(formData: FormData): Promise<any> {
         try {
            var url = ApiRoutes.pqrs.crearCaso;
            const response = await this.http.post(url, formData).toPromise();
            // const response = await this.comunicacionesService.postRequest(url, obj);
            return response;
        } catch (error) {
            console.error('Error al crear caso:', error);
            throw error;
        }

    }

    /**
     * Crear caso de Servivio al cliente
     */
   /* async crearCasoSc(api, obj: any) {
            const url = ApiRoutes.pqrs[api];
            const result = await this.comunicacionesService.uploadRequest(url, obj);
            // const response = await this.comunicacionesService.postRequest(url, obj);
            return result;
    }

  /*  async generarPDF(api, obj: any){
         console.log("traer datos caso pdf.....Service");
         console.log("traer datos caso pdf.....Service..obj.", obj);
        const url = ApiRoutes.pqrs[api];
            const result = await this.comunicacionesService.postRequest(url, obj);
            return result;
    }

    /**
     * Descargar archivo adjunto
     */
   /* async descargarArchivo(data: any): Promise<any> {
        const url = ApiRoutes.pqrs.descargarArchivo;
        return this.http
            .post(url, data, {
                responseType: 'blob',
                observe: 'body',
            })
            .toPromise();
    }
    /**
     * Listar categoria casos de servicio al cliente
     */
  /*  ListarCategoriaSc(obj: any) {
        let url = ApiRoutes.pqrs.ListarCategoriaSc;
        const ListarCategoriaSc = this.comunicacionesService.getRequest(
            url,
            obj,
        );
        return ListarCategoriaSc;
    }

    /**
     * Listar paciente
     */
   /* listarPaciente(obj: any) {
        let url = ApiRoutes.pqrs.listarPaciente;
        const listarPaciente = this.comunicacionesService.getRequest(url, obj);
        return listarPaciente;
    }

    /**
     * Listar casos con filtros
     * @param filtros Filtros de búsqueda
     */
   /* listarCasos(obj: any) {
        let url = ApiRoutes.pqrs.listarCasos;
        const listarCasos = this.comunicacionesService.getRequest(url, obj);
        return listarCasos;
    }

   /* listarFarmacia(obj: any) {
        let url = ApiRoutes.pqrs.listarFarmacia;
        const listarFarmacia = this.comunicacionesService.getRequest(url, obj);
        return listarFarmacia;
    }

    /**
     * Listar documentos prefijos
     * @param filtros Filtros de búsqueda
     */
   /* listarDocumentos() {
        let url = ApiRoutes.pqrs.listarDocumentos;
        const listarDocumentos = this.comunicacionesService.getRequest(url);
        return listarDocumentos;
    }*/

    /**
     * Listar productos
     */
    /*listarProducto(obj: {}) {
        var url = ApiRoutes.pqrs.listarProducto;
        const listarProducto = this.comunicacionesService.getRequest(
            url,
            obj,
            this.emp,
        );
        return listarProducto;
    }


    // /**
    //  * Listar productos de documentos
    //  */
    // ListarProductosDoc(obj: {}) {
    //     var url = ApiRoutes.pqrs.ListarProductosDoc;
    //     const ListarProductosDoc = this.comunicacionesService.getRequest(
    //         url,
    //         obj,
    //         this.emp,
    //     );
    //     return ListarProductosDoc;
    // }


    async get(api, obj: any){
        var url = ApiRoutes.pqrs[api];
        const listaProductos = await this.comunicacionesService.getRequest(url, obj, this.emp);
        return listaProductos;
    }

    async upload(api, obj: any) {
            var url = ApiRoutes.pqrs[api];
            const result = await this.comunicacionesService.uploadRequest(url, obj, this.emp);
            return result;
    }

    async post(api, obj: any) {
            var url = ApiRoutes.pqrs[api];
            const actualizarCaso = await this.comunicacionesService.postRequests(url, obj, this.emp);
            return actualizarCaso;
    }


    /**
     * Listar clientes
     * @param filtros Filtros de búsqueda
     */
    /*listarCliente(obj: any) {
        let url = ApiRoutes.pqrs.listarCliente;
        const listarCliente = this.comunicacionesService.getRequest(url, obj);
        return listarCliente;
    }

    /**
     * Listar opciones novedades de casos
     * @param filtros Filtros de búsqueda
     */
   /* listarNovedades() {
        let url = ApiRoutes.pqrs.listarNovedades;
        const listarNovedades = this.comunicacionesService.getRequest(url);
        return listarNovedades;
    }

    /**
     * Listar opcion logistica o servicio al cliente
     * @param filtros Filtros de búsqueda
     */
   /* listarAreaEmpresa(obj) {
        let url = ApiRoutes.pqrs.listarAreaEmpresa;
        const listarAreaEmpresa = this.comunicacionesService.getRequest(
            url,
            obj,
        );
        return listarAreaEmpresa;
    }

    /**
     * Listar prioridad de los casos
     * @param filtros Filtros de búsqueda
     */
    /*listarPrioridad(obj) {
        let url = ApiRoutes.pqrs.listarPrioridad;
        const listarPrioridad = this.comunicacionesService.getRequest(url, obj);
        return listarPrioridad;
    }*/

    /*validarDocumentos(obj: any) {
        let url = ApiRoutes.pqrs.validarDocumentos;
        const validarDocumentos = this.comunicacionesService.getRequest(
            url,
            obj,
        );
        return validarDocumentos;
    }

    /**
     * Obtener detalle de un caso
     * @param caso_id ID del caso
     */
   /* async obtenerDetalleCaso(caso_id) {
        // Agregar el parámetro a la URL
        const url = ApiRoutes.pqrs.obtenerDetalleCaso;
        const obtenerDetalleCaso = await this.comunicacionesService.getRequest(
            url,
            caso_id,
        );
        return obtenerDetalleCaso;
    }*/
    /*   async insertarProductosLogistica(obj: any){
        let url = ApiRoutes.pqrs.insertarProductosLogistica;
        const insertarProductosLogistica = this.comunicacionesService.getRequest(url, obj);
        return insertarProductosLogistica;
    }*/
    /**
     * Actualizar caso
     * @param datos Datos de la actualización
     */
    /*async actualizarCaso(api, datos: any) {
        const url = ApiRoutes.pqrs[api];
        const result = await this.comunicacionesService.postRequests(url, datos);
        return result;
    }

    /**
     * Subir archivo adjunto
     * @param archivo Archivo a subir
     * @param caso_id ID del caso
     */
    /* async subirArchivo(archivo: File, caso_id?: number): Promise<any> {
        try {
            const formData = new FormData();
            formData.append('archivo', archivo);
            if (caso_id) {
                formData.append('caso_id', caso_id.toString());
            }

            const url = ApiRoutes.pqrs.subirArchivo;
            const response = await this.comunicacionesService.postRequest(
                url,
                formData
            );
            return response;
        } catch (error) {
            console.error('Error al subir archivo:', error);
            throw error;
        }
    }*/
}
