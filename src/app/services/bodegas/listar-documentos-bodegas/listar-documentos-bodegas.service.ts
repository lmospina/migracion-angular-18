import { Injectable } from '@angular/core';
import ApiRoutes from '../../../lib/API_routes';
import ComunicacionesService from '../../comunicaciones.service';
import { BaseApiService } from '../../base-api.service';

@Injectable({
  providedIn: 'root'
})
// export class ListarDocumentosBodegasService {

//   constructor(private comunicacionesService: ComunicacionesService) { }


//   /**
//    * metodo: consulta los documentos de bodega
//    * @param obj
//    * @returns
//    */

//   async consultarDocumentosUsuario(obj: any) {
//     var url = ApiRoutes.bodegas.consultarDocumentosUsuario;

//     const documentosUsuario = await this.comunicacionesService.getRequest(url, obj);
//     console.log("documentosUsuario >>>  ", documentosUsuario);

//     try {
//       if (!documentosUsuario.error) {
//         return documentosUsuario.payload.rows;
//       } else {
//         throw documentosUsuario.payload;
//       }
//     } catch (error) {
//       return { error: true, payload: error };
//     }
//   }

export class ListarDocumentosBodegasService  extends BaseApiService{

    constructor(
        public override csSrvc: ComunicacionesService
    ) {
        super(csSrvc, 'bodegas');
    }

    listaDocumentosp = [
        { tipo: "E007", prefijo: "ECV", descripcion: "EGRESOS CONCEPTOS VARIOS" },
        { tipo: "E007", prefijo: "EDD", descripcion: "SALIDAS POR DONACION DUANA Y COSMITET" },
        { tipo: "E007", prefijo: "ETB", descripcion: "EGRESO TRASLADO BODEGAS" },
        { tipo: "E007", prefijo: "EDV", descripcion: "EGRESO NOTA DEVOL. VENCIMIENTO" }
    ]

    listaDocumentos = {
        documentos_salida: [],
        documentos_entrada: [],
        documentos_ajuste: [],
        documentos_traslado: [],
    }

    readonly DOCUMENTOS_SALIDA   = ['E007', 'E008', 'E009', 'E012', 'NC01', 'ND01'];
    readonly DOCUMENTOS_ENTRADA  = ['I001', 'I002', 'I003', 'I004', 'I005', 'I006', 'I007', 'I008', 'I011', 'I012', 'I013', 'I014'];
    readonly DOCUMENTOS_AJUSTE   = ['E003', 'I003', 'ABC1', 'ASC1'];
    readonly DOCUMENTOS_TRASLADO = ['T001', 'T004', 'E017', 'I015'];

    listarDocumentosUsuario(documetos) {


        this.listaDocumentos.documentos_salida = [];
        this.listaDocumentos.documentos_entrada = [];
        this.listaDocumentos.documentos_ajuste = [];
        this.listaDocumentos.documentos_traslado = [];

        documetos.forEach(doc => {
            const tipo = doc['tipo_doc_bodega_id'];
            const docParametrizado = this.parametrizarDocumentoUsuario(doc);
            if (this.DOCUMENTOS_SALIDA.includes(tipo)) {
                this.listaDocumentos.documentos_salida.push(docParametrizado);
            } 
            else if (this.DOCUMENTOS_ENTRADA.includes(tipo)) {
                this.listaDocumentos.documentos_entrada.push(docParametrizado);
            } 
            else if (this.DOCUMENTOS_AJUSTE.includes(tipo)) {
                this.listaDocumentos.documentos_ajuste.push(docParametrizado);
            } 
            else if (this.DOCUMENTOS_TRASLADO.includes(tipo)) {
                this.listaDocumentos.documentos_traslado.push(docParametrizado);
            }

            // if (doc['tipo_doc_bodega_id'] === 'E007' || doc['tipo_doc_bodega_id'] === 'E008' || doc['tipo_doc_bodega_id'] === 'NC01' ||
            //     doc['tipo_doc_bodega_id'] === 'E009' || doc['tipo_doc_bodega_id'] === 'E012' || doc['tipo_doc_bodega_id'] === 'ND01') {
            //     this.listaDocumentos.documentos_salida.push(this.parametrizarDocumentoUsuario(doc));
            // }

            // else if (doc['tipo_doc_bodega_id'] === 'I001' || doc['tipo_doc_bodega_id'] === 'I002' || doc['tipo_doc_bodega_id'] === 'I004' ||
            //     doc['tipo_doc_bodega_id'] === 'I011' || doc['tipo_doc_bodega_id'] === 'I005' || doc['tipo_doc_bodega_id'] === 'I006' ||
            //     doc['tipo_doc_bodega_id'] === 'I012' || doc['tipo_doc_bodega_id'] === 'I007' || doc['tipo_doc_bodega_id'] === 'I008' ||
            //     doc['tipo_doc_bodega_id'] === 'I014' ||  doc['tipo_doc_bodega_id'] === 'I003') {
            //     this.listaDocumentos.documentos_entrada.push(this.parametrizarDocumentoUsuario(doc));
            // }

            // else if (doc['tipo_doc_bodega_id'] === 'E003' || doc['tipo_doc_bodega_id'] === 'I003' || doc['tipo_doc_bodega_id'] === 'ABC1' ||
            //     doc['tipo_doc_bodega_id'] === 'ASC1') {
            //     this.listaDocumentos.documentos_ajuste.push(this.parametrizarDocumentoUsuario(doc));
            // }


            // else if (doc['tipo_doc_bodega_id'] === 'T001' || doc['tipo_doc_bodega_id'] === 'T004' || doc['tipo_doc_bodega_id'] === 'E017' ||
            //     doc['tipo_doc_bodega_id'] === 'I015') {

            //     this.listaDocumentos.documentos_traslado.push( this.parametrizarDocumentoUsuario(doc));
            // }


        });

        console.log("listaDocumentos >>> ", this.listaDocumentos);

        return this.listaDocumentos;
    }

    parametrizarDocumentoUsuario(documento) {
        var documentoOrd = {};
        if (documento != null && documento != undefined) {
        documentoOrd = {
            tipo: documento.tipo_doc_bodega_id,
            Prefijo: documento.prefijo,
            Descripcion: documento.descripcion,
            Opciones: "dft_action"
        }
        }

        return documentoOrd;
    }






}
