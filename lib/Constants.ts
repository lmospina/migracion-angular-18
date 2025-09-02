import Settings  from './Settings';
const Cnts = {
    db : {
        LIKE:"ilike",
        limit: 25
    },
    api : 'apiRoutes',
    rutaUploadNovedadesOc: Settings.prod ? '/var/www/html/dusoft/assets/documents_uploaded/ocNovedades/' : 'src/assets/documents_uploaded/ocNovedades/', //Produccion - //Pruebas
    // rutaUploadFiles: Settings.prod ? '/var/www/html/dusoft/assets/documents_uploaded/validacionDespachos/' : 'src/assets/documents_uploaded/validacionDespachos/', //Produccion - //Pruebas
    rutaUploadFiles: Settings.prod ? '/home/duanaltda/aplicaciones/imagenes_seguridad/validacionDespachos/' : '/home/duanaltda/aplicaciones/imagenes_seguridad/validacionDespachosPrb/', //Produccion - //Pruebas
    rutaUploadFilesBackup: Settings.prod ? '/home/duanaltda/aplicaciones/prod/dusoft-nuevo-prod/src/assets/documents_uploaded/validacionDespachos/' : '/home/duanaltda/aplicaciones/dev/dusoft-nuevo-dev/src/assets/documents_uploaded/validacionDespachos/', //Produccion - //Pruebas
    rutaCopiaArchivos: Settings.prod ? '/home/duanaltda/aplicaciones/prod/dusoft-nuevo-prod/src/assets/documents_uploaded/validacionDespachos/' : '/home/desarrollo/projects/angular/dusoft-nuevo',
    IDENTIFICADOR_DIAN:{
        REGISTRAR: Settings.prod,
        CODIGO_TIPO_DOCUMENTO: Settings.prod ? '01' : '01'
    },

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
export default Cnts;
