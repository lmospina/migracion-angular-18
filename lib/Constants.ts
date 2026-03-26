import Settings  from './Settings';
//import {Cnts as shared }  from './../shared/Constants';
import path from 'path';
const root = process.cwd();
const PREFIJO_FACT_1 = 'FCD';
const PREFIJO_FACT_2 = 'FED';
const PREFIJO_FACT_BQ = 'FBD';
//const urlFileExternalUploadDev = '../src/assets/documents_uploaded';
const urlFileExternalUploadDev = path.join(root, 'src', 'assets', 'documents_uploaded');
const urlFileExternalUploadProd = '/home/duanaltda/aplicaciones/files_upload_systems';
const urlFileExternalUpload = Settings.prod ? urlFileExternalUploadProd : urlFileExternalUploadDev
const Cnts = {
    prod: Settings.prod,
    db : {
        LIKE:"ilike",
        limit: 25
    },
    api : 'apiRoutes',
    authentication : 'authentication',
    rutaUploadNovedadesOc: Settings.prod ? '/var/www/html/dusoft/assets/documents_uploaded/ocNovedades/' : 'src/assets/documents_uploaded/ocNovedades/', //Produccion - //Pruebas
    rutaUploadDocumentosRepositorio: Settings.prod ? '/home/duanaltda/aplicaciones/prod/dusoft-nuevo-prod/src/assets/documents_uploaded/repositorio/' : 'src/assets/documents_uploaded/repositorio/',
    rutaUploadDocumentosPqrs: urlFileExternalUpload + '/pqrs/',
    // rutaUploadFiles: Settings.prod ? '/var/www/html/dusoft/assets/documents_uploaded/validacionDespachos/' : 'src/assets/documents_uploaded/validacionDespachos/', //Produccion - //Pruebas
    rutaUploadFiles: Settings.prod ? '/home/duanaltda/aplicaciones/imagenes_seguridad/validacionDespachos/' : '/home/duanaltda/aplicaciones/imagenes_seguridad/validacionDespachosPrb/', //Produccion - //Pruebas
    rutaUploadFilesBackup: Settings.prod ? '/home/duanaltda/aplicaciones/prod/dusoft-nuevo-prod/src/assets/documents_uploaded/validacionDespachos/' : '/home/duanaltda/aplicaciones/dev/dusoft-nuevo-dev/src/assets/documents_uploaded/validacionDespachos/', //Produccion - //Pruebas
    rutaCopiaArchivos: Settings.prod ? '/home/duanaltda/aplicaciones/prod/dusoft-nuevo-prod/src/assets/documents_uploaded/validacionDespachos/' : '/home/desarrollo/projects/angular/dusoft-nuevo',
    urlFileExternalUpload,
    DIAN:{
        COD_IVA: '01',
        COD_RTIVA: '05',
        COD_RTFTE: '06',
        COD_RTICA: '07',
        REGISTRAR: Settings.prod,
        CODIGO_TIPO_DOCUMENTO: Settings.prod ? '01' : '01',
        CORREO_FACTURADOR: (Settings.prod) ? "factelecduana@duanaltda.net":"desarrollo1@duanaltda.com",
        CORREO_FACTURADOR_BQ: (Settings.prod) ? "factelecduana@duanaltda.net":"desarrollo1@duanaltda.com",
        CODIGO_REGIMEN: '48',
        RESPDES_FISCALES: 'O-13;O-23',
        RESPDES_TRIBUTARIAS: [
            {"codigo": "01", "nombre": "IVA", "descripcion": "N/A"},
            {"codigo": "03", "nombre": "ICA", "descripcion": "N/A"},
            {"codigo": "05", "nombre": "ReteIVA", "descripcion": "N/A"},
            {"codigo": "06", "nombre": "ReteFuente", "descripcion": "N/A"},
            {"codigo": "07", "nombre": "ReteICA", "descripcion": "N/A"}
        ],
        CODIGO_DEPARTAMENTO : "76",
        CODIGO_DEPARTAMENTO_BQ : "08",
        NOMBRE_DEPARTAMENTO : "Valle del Cauca",
        NOMBRE_DEPARTAMENTO_BQ : "Atlántico",
        CODIGO_CIUDAD : "76001",
        CODIGO_CIUDAD_BQ : "08001",
        NOMBRE_CIUDAD : "CALI",
        NOMBRE_CIUDAD_BQ : "BARRANQUILLA",
        DIRECCION_FISICA : "AVD. 2 C NORTE CL 73 ESQUINA",
        DIRECCION_FISICA_BQ : "CLL 9A #42-115 CAMBULOS",
        TELEFONO : "24882020",
        TELEFONO_BQ : "24882020",
        CODIGO_POSTAL : "760041",
        CODIGO_POSTAL_BQ : "080001",
        IDENTIFICADOR_RESOLUCION: (Settings.prod) ? "18764022266013":"18760000001", // Asi estaba en produccion antes "18762009954764"
        IDENTIFICADOR_SECUNDARIO_RESOLUCION: (Settings.prod) ? "18764083334260":"18760000001", // Asi estaba en produccion antes "18764068617072"
        IDENTIFICADOR_RESOLUCION_BQ:(Settings.prod) ? "18764061324475":"654321",
        FECHA_DESDE: (Settings.prod) ? '2021-12-02' : '2019-01-19',
        FECHA_DESDE_SECUNDARIO: (Settings.prod) ? '2024-11-13' : '2019-01-19',
        FECHA_DESDE_BQ: (Settings.prod) ? '2023-12-05' : '2019-01-19',
        FECHA_HASTA: (Settings.prod) ? '2023-12-02' : '2030-01-19',
        FECHA_HASTA_SECUNDARIO: (Settings.prod) ? '2026-11-13' : '2030-01-19',
        FECHA_HASTA_BQ: (Settings.prod) ? '2025-12-05' : '2030-01-19',
        DESDE: (Settings.prod) ? 15171:1,
        DESDE_SECUNDARIO: (Settings.prod) ? 10001:1,
        DESDE_BQ: (Settings.prod) ? 2044:1,
        HASTA: (Settings.prod) ? 30000:5000000, // Antes era "24000"
        HASTA_SECUNDARIO: (Settings.prod) ? 20000:5000000,
        HASTA_BQ: (Settings.prod) ? 15000:15000,
        CLAVE_TECNICA: "fc8eac422eba16e22ffd8c6f94b3f40a6e38162c",
        PREFIJO: (Settings.prod) ? PREFIJO_FACT_1 : 'SETT',
        PREFIJO_SECUNDARIO: (Settings.prod) ? PREFIJO_FACT_2 : 'SETT',
        PREFIJO_BQ: (Settings.prod) ? PREFIJO_FACT_BQ : 'SETT',
        MATRICULA: (Settings.prod) ? '654321' : '654321',
        MATRICULA_BQ: (Settings.prod) ? '342139' : '342139',
        SUCURSALID: (Settings.prod) ? 'DUANA_01' : 'DUANA_01',
        SUCURSALID_BQ: (Settings.prod) ? 'BQ_01' : 'BQ_01',
    },
    PREFIJO_FACT_1,
    PREFIJO_FACT_2,
    PREFIJO_FACT_BQ,
    IDENTIFICADORES_EMPRESA:{
        DUANA:{
            ID: '03',
            CENTRO_UTILIDAD: '1',
            BODEGA: '03',
        },
        COSMITET:{
            ID: 'EC',
            CENTRO_UTILIDAD: 'EC',
            BODEGA: 'EC',
        }
    },

    DOCUMENTO_ID_ANULAR_DISPENSACION_MEDICAMENTO :{
        prefijo: (Settings.prod)? `IDFP`:`ITMD`
    },
    VARIABLES :{
        PLANES_NO_AFILIADOS: (Settings.prod)? [880, 881, 882, 883]:
        [7, 565]
    },
}

export const VENDEDOR_FACT_FCIAS = {
    TIPO_ID: 'NIT',
    ID: '830080649',
};

export const ESTADOS_PEDIDO = {
    NO_ASIGNADO: '0',
    ASIGNADO: '1',
    AUDITADO: '2',
    ZONA_DESPACHO: '3',
    DESPACHADO: '4',
    DESPACHADO_CON_PENDIENTES: '5',
    SEPARACION_FINALIZADA: '6',
    EN_AUDITORIA: '7',
    AUDITADO_CON_PENDIENTES: '8',
    ZONA_CON_PENDIENTES: '9',
    POR_AUTORIZAR: '10',
    ANULADO: '11',
    EN_TRANSITO: '12',
};

export const ESTADOS_SMS_FCIA = {
    EN_RUTA: 1,
    PDT_RECOGER_FCIA: 2,
    NO_ENTREGA_X_AUSENTISMO: 3,
    ENTREGADO: 4,
    PDT_ENTREGA_DOMICILIO: 5,
    ARR_ENTREGADOS: [3, 4]
};

export default Cnts;
