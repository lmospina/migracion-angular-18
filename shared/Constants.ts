let rutaArchivosSubidosDev = '/assets/documents_uploaded';
let rutaArchivosSubidosProd = '/home/duanaltda/aplicaciones/prod/dusoft-nuevo-prod/src/assets/documents_uploaded';
let rutaDusoftPhpProd = 'https://dusoftv1.duanaltda.com/';
let rutaDusoftPhpDev = 'http://10.90.0.2/APP/APP_2021/';
export const Cnts = {
    rutaArchivosSubidosDev,
    rutaUploadDocumentosPqrsDev: rutaArchivosSubidosDev + '/pqrs/',
    rutaUploadDocumentosPqrsProd: rutaArchivosSubidosProd + '/pqrs/',
    rutaDusoftPhpPqrsProd: rutaDusoftPhpProd + '/pqrs/',
    rutaDusoftPhpPqrsDev: rutaDusoftPhpDev + '/pqrs/',
}

export const SINCRONIZACION = {
    SERVICIOS: {
        FACT_CLIENTES: 1,
        FACT_PROVEEDORES: 11
    }
}


export const CLIENTES_ESPECIALES_SINCRONIZACION = {
    'CC-5515511': {
        valida: '1',
        bodegaDocumentoId: 11513,
        empresaId: 'FC',
        centroUtilidadId: 'FC',
        bodegaId: 'FC'
    },
    'NIT-153': {
        valida: '2',
        bodegaDocumentoId: 11674,
        empresaId: 'FC',
        centroUtilidadId: '01',
        bodegaId: '01'
    },
    'NIT-0000155': {
        valida: '3',
        bodegaDocumentoId: 11684,
        empresaId: 'FC',
        centroUtilidadId: '02',
        bodegaId: '02'
    },
    'CC-84': {
        valida: '4',
        bodegaDocumentoId: 1618,
        empresaId: 'BQ',
        centroUtilidadId: 'BQ',
        bodegaId: 'BQ'
    },
    'NIT-151': {
        valida: '5',
        bodegaDocumentoId: 11688,
        empresaId: 'FC',
        centroUtilidadId: '03',
        bodegaId: '03'
    },
    'NIT-0000973': {
        valida: '6',
        bodegaDocumentoId: 11725,
        empresaId: 'FC',
        centroUtilidadId: '04',
        bodegaId: '04'
    },
    'NIT-0000974': {
        valida: '7',
        bodegaDocumentoId: 11750,
        empresaId: 'FC',
        centroUtilidadId: '05',
        bodegaId: '05'
    },
};
