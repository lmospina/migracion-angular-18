import Settings  from './Settings';
const Cnts = {
    db : {
        LIKE:"ilike",
        limit: 25
    },
    api : 'apiRoutes',
    rutaUploadNovedadesOc: Settings.prod ? '/var/www/html/dusoft/assets/documents_upl1oaded/ocNovedades/' : 'src/assets/documents_upl1oaded/ocNovedades/', //Produccion - //Pruebas
    rutaUploadFiles: Settings.prod ? '/var/www/html/dusoft/assets/documents_uploaded/validacionDespachos/' : 'src/assets/documents_uploaded/validacionDespachos/', //Produccion - //Pruebas
    rutaCopiaArchivos: Settings.prod ? '/home/duanaltda/aplicaciones/prod/dusoft-nuevo-prod/src/assets/documents_uploaded/validacionDespachos/' : '/home/desarrollo2/projets/',
    // /home/duanaltda/aplicaciones/prod/dusoft-nuevo-prod/src/assets/documents_uploaded/validacionDespachos
    IDENTIFICADOR_DIAN:{
        REGISTRAR: Settings.prod,
        CODIGO_TIPO_DOCUMENTO: Settings.prod ? '01' : '01'
    }
}
export default Cnts;
