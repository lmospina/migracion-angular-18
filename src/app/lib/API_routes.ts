import Constants from './Constants';

const ApiRoutes = {

    authentication : {
        login: `${Constants.BASEURLAPI}authentication/login`,
        logout: `${Constants.BASEURLAPI}authentication/logout`,
        obtenerEmpresasUsuario: `${Constants.BASEURLAPI}authentication/obtenerEmpresas`,
        obtenerCentrosUtilidadEmpresa: `${Constants.BASEURLAPI}authentication/obtenerCentrosUtilidadEmpresa`,
        obtenerBodegasEmpresaCentroUtilidad: `${Constants.BASEURLAPI}authentication/obtenerBodegasEmpresaCentroUtilidad`,
        enviarClaveTemporal: `${Constants.BASEURLAPI}authentication/enviarClaveTemporal`,
        ClaveTemporalCambiarPassword: `${Constants.BASEURLAPI}authentication/ClaveTemporalCambiarPassword`,
        cambiarPassword: `${Constants.BASEURLAPI}authentication/cambiarPassword`
    }    

} 

export default ApiRoutes;