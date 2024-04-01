import Settings  from './Settings';
const Cnts = {
    db : {
        LIKE:"ilike",
        limit: 25
    },
    api : 'apiRoutes',
    rutaUploadNovedadesOc: 'src/assets/documents_upl1oaded/ocNovedades/',
    rutaUploadFiles: 'src/assets/documents_uploaded/validacionDespachos/',
    IDENTIFICADOR_DIAN:{
        REGISTRAR: Settings.prod,
        CODIGO_TIPO_DOCUMENTO: Settings.prod ? '01' : '01'
    }
}
export default Cnts;
