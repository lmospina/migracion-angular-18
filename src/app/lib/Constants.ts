import { environment } from '../../environments/environment';
let rutaArchivosSubidosDev = environment.baseUrlApi + 'api/documents/files';
let rutaArchivosSubidosProd = environment.baseUrlApi + 'api/documents/files';
let rutaDusoftPhpProd = 'https://dusoftv1.duanaltda.com/';
let rutaDusoftPhpDev = 'http://10.90.0.2/APP/APP_2021/';
const Constants = {
    // BASEURLAPI : 'http://' + window.location.hostname + ':4005/',
    /*headerRequest : {
        'Content-Type' : 'application/json',
        'token' : localStorage.getItem('userToken'),
        'access-control-expose-headers':'Accept'
    }*/
    headerRequest : (json = true)=>{
        const token = localStorage.getItem('userToken');
        let obj = {
            'access-control-expose-headers':'Accept'
        };
        if(json)
            obj['Content-Type'] = 'application/json';
        //Ahora se va encargar el interceptor
        // if(token)
        //     obj['Authorization'] = `Bearer ${token}`;
        return obj;
    },

    getUserRol : ()=>{
        let usuario = localStorage.getItem('usuario');
        const username = usuario ? JSON.parse(usuario).rol : undefined;
        console.log(username);
        return username;
    },

    getEmpresa : ()=>{
        let data = localStorage.getItem('data');
        const empresa = data ? JSON.parse(data) : undefined;
        console.log(empresa);
        return empresa;
    },
    rutaArchivosSubidosDev,
    rutaUploadDocumentosPqrsDev: rutaArchivosSubidosDev + '/pqrs/',
    rutaUploadDocumentosPqrsProd: rutaArchivosSubidosProd + '/pqrs/',
    rutaDusoftPhpPqrsProd: rutaDusoftPhpProd + '/pqrs/',
    rutaDusoftPhpPqrsDev: rutaDusoftPhpDev + '/pqrs/',
}

export default Constants;
