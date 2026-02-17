import { Injectable } from '@angular/core';
import WsLoginService from './user/ws-login.service';
import Constants from '../lib/Constants';
import ApiRoutes from '../lib/API_routes';
import Texto from '../helpers_g/texto';
import { global } from '../helpers_g/global';
import AppHelper from '../helpers_g/app';
import { BehaviorSubject, throwError } from 'rxjs';
import { Observable } from 'rxjs';
import * as jwt_decode from 'jwt-decode';
import { HttpClient, HttpResponse } from '@angular/common/http';






@Injectable({
    providedIn: 'root'
})

export default class ComunicacionesService {

    private loggedInSource = new BehaviorSubject<boolean>(false);
    private openedSource = new BehaviorSubject<boolean>(false);
    private loaderSource = new BehaviorSubject<boolean>(false);
    private menuSource = new BehaviorSubject<any>([]);

    private empresasSource = new BehaviorSubject<any>([]);
    private centrosUtilidadSource = new BehaviorSubject<any>([]);
    private bodegasSource = new BehaviorSubject<any>([]);

    private empresaSeleccionadaSource = new BehaviorSubject<any>("");
    private centroUtilidadSeleccionadoSource = new BehaviorSubject<any>("");
    private bodegaSeleccionadaSource = new BehaviorSubject<any>("");

    private dataSubject = new BehaviorSubject<any>(null);
    data$: Observable<any> = this.dataSubject.asObservable();

    loggedIn = this.loggedInSource.asObservable();
    opened_ = this.openedSource.asObservable();
    menu = this.menuSource.asObservable();
    loader = this.loaderSource.asObservable();

    empresaSeleccionada = this.empresaSeleccionadaSource.asObservable();
    centroUtilidadSeleccionado = this.centroUtilidadSeleccionadoSource.asObservable();
    bodegaSeleccionada = this.bodegaSeleccionadaSource.asObservable();

    empresas = this.empresasSource.asObservable();
    centrosUtilidad = this.centrosUtilidadSource.asObservable();
    bodegas = this.bodegasSource.asObservable();

    userObject: any = ``;
    token = "";


    constructor(
        private texto: Texto,
        private http: HttpClient
    ) {
        //Si se inyecta como
    }

    sendData(data: any) {
        this.dataSubject.next(data);
    }

    async getRequest(urlString: string, parametros: object = {}, empresa = undefined) {
        // console.log( parametros)
        return await this.makeRequest(urlString, parametros, empresa)
    }

    async postRequest(urlString: string, parametros: object = {}, empresa = undefined, idParam = undefined) {
        return await this.makeRequest(urlString, parametros, empresa, idParam, typeof idParam === 'undefined' ? 'POST' : 'PUT')
    }

    async postRequests(urlString: string, parametros: object = {}, empresa = undefined, idParam = undefined) {
        return await this.makeRequest(urlString, parametros, empresa, idParam, typeof idParam === 'undefined' ? 'POST' : 'PUT')
    }

    async uploadRequest(urlString: string, parametros: any, empresa = undefined) {
        return await this.makeRequest(urlString, parametros, empresa, null, 'UPLOAD')
    }



    async makeRequest(urlString: string, parametros: any, empresa = undefined, idParam = undefined, method: string = 'GET') {
        console.log('urlString :::::::::::::::::::::', urlString);

        var usarObjeto = false

        if (urlString == ApiRoutes.ordenesCompra.cargarArchivoNovedades) {
            usarObjeto = true
        }

        if (typeof empresa === 'undefined')
            empresa = {};
        // para no modificar el original
        let params: any = { ...parametros };
        let obj: any = {}
        Object.keys(params).forEach(propiedad => {
            if (params[propiedad] === null || params[propiedad] === undefined) params[propiedad] = '';
        });

        //Setea Información que debe de ir
        let data: any = JSON.parse(localStorage.getItem("data") || '{}');
        let usuario = JSON.parse(localStorage.getItem("usuario") || '{}');
        if (method != 'UPLOAD') {
            if (data?.empresa_id) {
                params.empresaId = data?.empresa_id;
                params.centroUtilidadId = data?.centro_utilidad_id;
                params.bodegaId = data?.bodega_id;
            }
            params.usuarioId = usuario?.rol?.usuario_id;
            if (method != 'GET')
                params.nombreUsuario = usuario.rol?.nombre;
        } else {
            console.log(parametros)
            parametros.append('empresaId', data?.empresa_id)// = data?.empresa_id;
            parametros.append('centroUtilidadId', data?.centro_utilidad_id)
            parametros.append('bodegaId', data?.bodega_id);
            parametros.append('usuarioId', usuario?.rol?.usuario_id)

            // Se convierte en objeto para evitar errores en la carga de parametros
            if (usarObjeto) {
                parametros.forEach((value, key) => {
                    obj[key] = value;
                });
            }
        }

        //Valida que la empresa no haya cambiado
        if ((global.empId != empresa.empresa_id || JSON.parse(localStorage.getItem('data') || '{}').empresa_id != empresa.empresa_id) && empresa.empresa_id)
            return { error: true, msg: 'la empresa ha cambiado' };
        //Ejectuta la Request
        try {
            let response: HttpResponse<any>;
            if (method == 'PUT')
                response = await await this.http.put<any>(urlString + '/' + idParam, params, { observe: 'response', headers: Constants.headerRequest() }).toPromise();
            else if (method == 'POST')
                response = await await this.http.post<any>(urlString, params, { observe: 'response', headers: Constants.headerRequest() }).toPromise();
            else if (method == 'UPLOAD') {
                let upHeaders: any = Constants.headerRequest(false);
                upHeaders.empresa_id =  data?.empresa_id;
                response = await await this.http.post<any>(urlString, usarObjeto ? obj : parametros, { observe: 'response', headers: upHeaders }).toPromise();
            }
            else {
                console.log("LOS PARAMETROS SON LOS CORRECTOS PARA ENVIAR --------------------------------------------------------------", params)
                response = await await this.http.get<any>(urlString, { params, observe: 'response', headers: Constants.headerRequest() }).toPromise();
            }
            const body = response.body;
            console.log('response ::::::::::::::::::::..............', response);

            if ((response.status >= 200 && response.status < 400) && !body.error && !(parametros.renovarToken) ) {
                if (parametros?.renovarToken !== false) {
                    this.renovarToken(response.body.newToken);
                }
                return response.body;
            } else throw response;
        } catch (error: any) {
            console.error('Error al obtener los datos:', error);
            //Puede venir desde la petición o desde el thow por eso esta validación;
            error = error?.payload || error?.error;
            if (error == 'Token Inválido' || error?.payload == 'Token Inválido') {
                this.logout();
            } else if (error?.newToken || error?.payload?.newToken)
                this.renovarToken(error?.newToken || error?.payload.newToken);
            return error?.error == true ? error : { error: true, payload: error };
        }
    }

    // async getRequestOld(urlString : string, parametros : object = {}, empresa = undefined){
    //     if (typeof empresa === 'undefined')
    //         empresa = {};
    //     //console.log("si entra ac{a");
    //         //var urlString = ApiRoutes.authentication.obtenerCentrosUtilidadEmpresa;
    //     //var parametros = { empresa_id : empresa_id/*AppHelper.usuario_id*/ };
    //     //var parametros = { empresa_id : 'FD'/*AppHelper.usuario_id*/ };
    //     let params:any = {... parametros};
    //     let data = JSON.parse(localStorage.getItem("data") || '{}');
    //     params.empresaId = data?.empresa_id;
    //     params.centroUtilidadId = data?.centro_utilidad_id;
    //     params.bodegaId = data?.bodega_id;
    //     params.usuarioId = JSON.parse(localStorage.getItem("usuario")  || '{}').rol?.usuario_id;
    //     //   params.nombreUsuario = JSON.parse(localStorage.getItem("usuario")  || '{}').rol?.nombre;

    //     var url = this.texto.obtenerUrlParametros(urlString, params);
    //     //Valida que la empresa no haya cambiado
    //     if((global.empId != empresa.empresa_id  || JSON.parse(localStorage.getItem('data') || '{}').empresa_id != empresa.empresa_id)  && empresa.empresa_id){
    //         // console.log("global.empId", global.empId);
    //         // console.log("empresa.empresa_id", empresa.empresa_id);
    //         // console.log("global.empId != empresa.empresa_id", global.empId != empresa.empresa_id);
    //         // console.log("JSON.parse(localStorage.getItem('data') || '{}').empresa_id", JSON.parse(localStorage.getItem('data') || '{}').empresa_id);
    //         // console.log("empresa.empresa_id", empresa.empresa_id);
    //         // console.log("JSON.parse(localStorage.getItem('data') || '{}').empresa_id != empresa.empresa_id", JSON.parse(localStorage.getItem('data') || '{}').empresa_id != empresa.empresa_id);
    //         return { error: true, msg: 'la empresa ha cambiado' };
    //     }

    //     //console.log(this.WsLoginService);
    //     const responseRequest = await fetch(url, {
    //         credentials: 'include',
    //         method: 'GET',
    //         headers: Constants.headerRequest()
    //     })
    //     .then(async (res) => {
    //         const JSONResponse = await res.json();
    //         console.log('JSONResponse  ===============================> ' + url , JSONResponse);
    //         if (res.status >= 200 && res.status < 400){
    //             return JSONResponse;
    //         }else{
    //             throw JSONResponse;
    //         }
    //     })
    //     .then(response => {
    //         if(!response.error){
    //         //Actualiza el token refresh en el localStorage
    //         //   console.log("RESPUESTA DESCE COM ", response);
    //         this.renovarToken(response.newToken);
    //         return { error: false, payload:response.payload };
    //         }else{
    //         throw response;
    //         }
    //     })
    //     .catch(error => {

    //         //Borra los datos de sesión de localStorage y lleva al usuario de nuevo al login
    //         // console.log('error ****************', error);
    //         if(error?.payload == 'Token Inválido'){
    //         this.logoutExitoso();
    //         } else
    //             this.renovarToken(error?.newToken);
    //         return error?.error == true ? error : { error: true, payload:error };
    //     });

    //     //console.log("acá es antes de retornar desde la clase REQUEST");
    //     return responseRequest;
    // }


    // async postRequestsOld(urlString : string, parametros : any = {}, empresa = undefined, idParam = undefined){
    //     if (typeof empresa === 'undefined')
    //         empresa = {};
    //         let data = JSON.parse(localStorage.getItem("data") || '{}');
    //         let usuario = JSON.parse(localStorage.getItem("usuario")  || '{}');
    //         parametros.empresaId = data?.empresa_id;
    //         parametros.centroUtilidadId = data?.centro_utilidad_id;
    //         parametros.bodegaId = data?.bodega_id;
    //         console.log('localStorage.getItem("usuario")', JSON.parse(localStorage.getItem("usuario")  || '{}'));

    //         parametros.usuarioId = data?.usuario_id;
    //         parametros.nombreUsuario = usuario.rol?.nombre;
    //         if((global.empId != empresa.empresa_id  || JSON.parse(localStorage.getItem('data') || '{}').empresa_id != empresa.empresa_id)  && empresa.empresa_id){
    //             console.log("global.empId", global.empId);
    //             console.log("empresa.empresa_id", empresa.empresa_id);
    //             console.log("global.empId != empresa.empresa_id", global.empId != empresa.empresa_id);
    //             console.log("JSON.parse(localStorage.getItem('data') || '{}').empresa_id", JSON.parse(localStorage.getItem('data') || '{}').empresa_id);
    //             console.log("empresa.empresa_id", empresa.empresa_id);
    //             console.log("JSON.parse(localStorage.getItem('data') || '{}').empresa_id != empresa.empresa_id", JSON.parse(localStorage.getItem('data') || '{}').empresa_id != empresa.empresa_id);
    //             return { error: true, msg: 'La Empresa ha cambiado', payload: {}};
    //         }
    //         const responseRequest = await fetch(urlString + (typeof idParam === 'undefined' ? `` : `/${idParam}`), {
    //             credentials: 'include',
    //             method: typeof idParam === 'undefined' ? 'POST' : 'PUT',
    //             body: JSON.stringify(parametros),
    //             headers: Constants.headerRequest()
    //         })
    //         .then(async (res) => {
    //             const JSONResponse = await res.json();
    //             console.log('JSONResponse  ===============================> ' + urlString , JSONResponse);
    //             if (res.status >= 200 && res.status < 400){
    //                 return JSONResponse;
    //             }else{
    //                 throw JSONResponse;
    //             }
    //         })
    //         .then(response => {
    //             if(!response.error){
    //             //Actualiza el token refresh en el localStorage
    //             console.log("RESPUESTA DESCE COM ", response);
    //             this.renovarToken(response.newToken);
    //             return { error: false, payload:response.payload };
    //             }else{
    //             throw response.payload;
    //             }
    //         })
    //         .catch(error => {

    //             //Borra los datos de sesión de localStorage y lleva al usuario de nuevo al login

    //             if(error.payload == 'Token Inválido'){
    //             this.logoutExitoso();
    //             } else
    //                 this.renovarToken(error.newToken);
    //             return error.error == true ? error : { error: true, payload:error };
    //         });

    //       //console.log("acá es antes de retornar desde la clase REQUEST");
    //       return responseRequest;
    // }

    // async uploadRequestOld(urlString : string, parametros : any, empresa = undefined){
    //   if (typeof empresa === 'undefined')
    //     empresa = {};
    //     let data = JSON.parse(localStorage.getItem("data") || '{}');
    //     const token = localStorage.getItem('userToken');
    //     parametros.append('empresaId', data?.empresa_id)// = data?.empresa_id;
    //     parametros.append('centroUtilidadId', data?.centro_utilidad_id)
    //     parametros.append('bodegaId', data?.bodega_id);
    //     parametros.append('usuarioId', JSON.parse(localStorage.getItem("usuario")  || '{}').rol?.usuario_id)
    //     if((global.empId != empresa.empresa_id  || JSON.parse(localStorage.getItem('data') || '{}').empresa_id != empresa.empresa_id)  && empresa.empresa_id){
    //         console.log("global.empId", global.empId);
    //         console.log("empresa.empresa_id", empresa.empresa_id);
    //         console.log("global.empId != empresa.empresa_id", global.empId != empresa.empresa_id);
    //         console.log("JSON.parse(localStorage.getItem('data') || '{}').empresa_id", JSON.parse(localStorage.getItem('data') || '{}').empresa_id);
    //         console.log("empresa.empresa_id", empresa.empresa_id);
    //         console.log("JSON.parse(localStorage.getItem('data') || '{}').empresa_id != empresa.empresa_id", JSON.parse(localStorage.getItem('data') || '{}').empresa_id != empresa.empresa_id);
    //         return { error: true, msg: 'La empresa ha cambiado', payload: {}};
    //     }

    //     let headers = {
    //         'token' : token || '{}',
    //         'empresaId': data?.empresa_id
    //         // ,'rutaCargue': parametros.get('rutaCargue')
    //     }
    //     const responseRequest = await fetch(urlString, {
    //         credentials: 'include',
    //         method: 'POST',
    //         body: parametros,
    //         headers: headers
    //     })
    //     .then(async (res) => {
    //         const JSONResponse = await res.json();
    //         console.log('JSONResponse  ===============================> ' + urlString , JSONResponse);
    //         if (res.status >= 200 && res.status < 400){
    //             return JSONResponse;
    //         }else{
    //             throw JSONResponse;
    //         }
    //     })
    //     .then(response => {
    //         if(!response.error){
    //         //Actualiza el token refresh en el localStorage
    //         console.log("RESPUESTA DESCE COM ", response);
    //         this.renovarToken(response.newToken);
    //         return { error: false, payload:response.payload };
    //         }else{
    //         throw response.payload;
    //         }
    //     })
    //     .catch(error => {

    //         //Borra los datos de sesión de localStorage y lleva al usuario de nuevo al login

    //         if(error.payload == 'Token Inválido'){
    //         this.logoutExitoso();
    //         } else
    //             this.renovarToken(error.newToken);
    //         return error.error == true ? error : { error: true, payload:error };
    //     });

    //   //console.log("acá es antes de retornar desde la clase REQUEST");
    //   return responseRequest;
    // }

    // async postRequestOld(urlString : string, parametros : any = {}, empresa = undefined){
    //     // var url = Texto.obtenerUrlParametros(urlString, parametros);

    //     let data = JSON.parse(localStorage.getItem("data") || '{}');
    //     parametros.empresaId = data?.empresa_id;
    //     parametros.centroUtilidadId = data?.centro_utilidad_id;
    //     parametros.bodegaId = data?.bodega_id;

    //     parametros.usuarioId = JSON.parse(localStorage.getItem("usuario")  || '{}').rol?.usuario_id;
    //     if((global.empId != empresa.empresa_id  || JSON.parse(localStorage.getItem('data') || '{}').empresa_id != empresa.empresa_id)  && empresa.empresa_id){
    //         console.log("global.empId", global.empId);
    //         console.log("empresa.empresa_id", empresa.empresa_id);
    //         console.log("global.empId != empresa.empresa_id", global.empId != empresa.empresa_id);
    //         console.log("JSON.parse(localStorage.getItem('data') || '{}').empresa_id", JSON.parse(localStorage.getItem('data') || '{}').empresa_id);
    //         console.log("empresa.empresa_id", empresa.empresa_id);
    //         console.log("JSON.parse(localStorage.getItem('data') || '{}').empresa_id != empresa.empresa_id", JSON.parse(localStorage.getItem('data') || '{}').empresa_id != empresa.empresa_id);
    //         return { error: true, msg: 'La empresa ha Cambiado', payload: {}};
    //     }


    //     const responseRequest = await fetch(urlString, {
    //       credentials: 'include',
    //       method: 'POST',
    //       body: JSON.stringify(parametros),
    //       headers: Constants.headerRequest()
    //     })
    //     .then((res) => {
    //       // const JSONResponse = await res.json();
    //       console.log("este es res.status ", res.status)
    //         if (res.status >= 200 && res.status < 400){
    //           return res.json();
    //         }else{
    //           throw res;
    //         }
    //     })
    //     .then(response => {
    //       if(!response.error){
    //         //Actualiza el token refresh en el localStorage
    //         console.log("RESPUESTA DESCE COM POST --- ", response);
    //         this.renovarToken(response.newToken);
    //         return { error: false, payload:response.payload };
    //       }else{
    //         throw response.payload;
    //       }
    //     })
    //     .catch(error => {
    //       //Borra los datos de sesión de localStorage y lleva al usuario de nuevo al login
    //       if(error.payload == 'Token Inválido'){
    //         this.logoutExitoso();
    //       };

    //       return { error: true, payload:error };
    //     });

    //     return responseRequest;
    // }

    verificarLogin() {
        //si hay un token, trata de loguear al usuario. Mmm es porque en esa funcion se define que login es true y el app
        //va a mostrarse como debe...
        //sino, se efectua la funcion del logout, por las mismas razones...
        //como hace el login, por eso obtiene los modulos
        //separar cambio de interfaz de peticion, crear funcion paginaDeInicio y que si ya esta logueado
        //tome la info de los modulos ahi. Sino, pues irá siempre al login, porque
        //se ejecutara el logout
        console.log("verificarLogin() / hay token en localStorage? = ", localStorage.getItem('userToken'));
        if (!!(localStorage.getItem('userToken'))) {
            //hay un token en ls. si no lo hubiera, undefined es false por esto !!
            //console.log("VERIFICAR LOGIN OCURRE ACA TAMBIEN");
            //tomar el objeto usuario de local storage
            //this.doLogin();
            console.log("es que localStorage.getItem(usuario) parseado es = ", JSON.parse(localStorage.getItem("usuario") || '{}'));
            this.renderizarPaginaInicial(JSON.parse(localStorage.getItem("usuario") || '{}'));

        } else {
            //no hay un token en local storage
            //console.log("no hay un token en local storage");
            this.logout();
        }
    }

    loginExitoso(response: any) {
        console.log('Por que no llegaaa', response);

        console.log("así es la respuesta..............................");
        console.log(response);
        //guarda el token de usuario en localstorage
        localStorage.setItem('userToken', response.token);
        //guarda el objeto de usuario en localstorage
        localStorage.setItem('usuario', JSON.stringify(response.usuario));
        localStorage.setItem('bodegasPedidos', JSON.stringify(response.usuario.bodegasPedidos));
        localStorage.setItem('tiposIdTerceros', JSON.stringify(response.usuario.tiposIdTerceros));

        let bodegasPedidos = JSON.parse(localStorage.getItem("bodegasPedidos"));

        let empresas = {};
        let bodegasFrm = [];
        response.usuario.centros_utilidad.forEach(_centro => {
            if (_centro.seleccionado_usuario === '1') {
                if (!empresas[_centro.empresa_id]?.empresa_id)
                    empresas[_centro.empresa_id] = { empresa_id: _centro.empresa_id, razon_social: _centro.nombre_empresa, descripcion: _centro.nombre_empresa, centros: [] };
                let centro: any = { empresa_id: _centro.empresa_id, centro_utilidad_id: _centro.centro_utilidad_id, descripcion: _centro.descripcion };
                centro.bodegas = _centro.bodegas.filter(itm => itm.seleccionado_usuario === '1');
                empresas[_centro.empresa_id].centros.push(centro);
            }



            let empresaId = JSON.parse(localStorage.getItem("usuario")).rol.empresa_id;
            let empresa = bodegasPedidos.length ? bodegasPedidos.filter(item => item.empresa_id != empresaId)[0].empresa_id : '';

            if (_centro.empresa_id != empresa) {
                _centro.bodegas.forEach(bod => {
                    bod.frm = _centro.empresa_id + ',' + _centro.centro_utilidad_id + ',' + bod.bodega_id
                    bod.empresa = _centro.nombre_empresa
                    bodegasFrm.push(bod)
                });

            }

            // for (var i in centros) {
            //     var _empresa = centros[i];
            //     //se instancia las emrpesas del usuario
            //     if (_empresa.seleccionado_usuario === '1') {

            //         var empresa = Empresa.get(_empresa.nombre_empresa, _empresa.empresa_id);

            //         //se asigna los centros de utilidad y bodega de la empresa
            //         centros.forEach(function (_centro) {
            //             if (empresa.getCodigo() === centro.empresa_id && centro.seleccionado_usuario === '1') {

            //                 var _centro = CentroUtilidad.get(centro.descripcion, centro.centro_utilidad_id);
            //                 _centro.setNombreEmpresa(centro.nombre_empresa);
            //                 _centro.setEmpresaId(centro.empresa_id);

            //                 for (var ii in centro.bodegas) {
            //                     var bodega = centro.bodegas[ii];

            //                     if (bodega.seleccionado_usuario === '1') {
            //                         var _bodega = Bodega.get(bodega.descripcion, bodega.bodega_id);

            //                         _centro.agregarBodega(_bodega);
            //                     }
            //                 }
            //                 empresa.agregarCentroUtilidad(_centro);
            //                 //centros de utilidad por la empresa que el usuario selecciona en el dropdown superior
            //                 if ($scope.Usuario.getEmpresa().getCodigo() === _centro.getEmpresaId()) {
            //                     $scope.Usuario.getEmpresa().agregarCentroSiNoExiste(angular.copy(_centro));
            //                 }

            //             }
            //         });

            //         $scope.Usuario.agregarEmpresaFarmacia(empresa);
            //     }
            // }
        })

        localStorage.setItem('farmacias', JSON.stringify(Object.keys(empresas).map(i => empresas[i])));
        localStorage.setItem('bodegasFarmacias', JSON.stringify(bodegasFrm));

        //renderiza la pag....
        console.log('Esto ya es después de la respuesta y de guardar en localstorage :', localStorage);
        this.renderizarPaginaInicial(response.usuario);
    }

    renovarToken(tokenRefresh: any) {
        //guarda el token de usuario en localstorage
        //   console.log("el token que había es:  _________________________",localStorage.getItem("userToken"))
        if(tokenRefresh)
            localStorage.setItem('userToken', tokenRefresh);
        //   console.log("se acaba de renovar el token, el nuevo token es _____________________ ");
        console.log(localStorage.getItem("userToken"));
    }

    renderizarPaginaInicial(objetoUsuario: any) {
        //por ahora, esto actualiza el objeto de usuario en la aplicacion
        this.userObject = objetoUsuario;//.modulos;

        console.log("RENDERIZARPAGINA INICIAL. ENTRA EN LOGGEDIN SOURCE, DEBERIA DISPARAR EL LISTENER")
        //datos seteados para que la interfaz muestre lo que deba mostrar
        this.loggedInSource.next(true);
        this.openedSource.next(true);

        //formatea el menu, usando como base el objeto usuario (directamente, sus modulos);
        var formatedMenu = this.getFormatedMenu();
        //actualiza la propiedad menu, para que quienes la esten observando, realicen los cambios
        //correspondientes del lado de la interfaz (reflejar el menu, entre otros...)
        this.menuSource.next(formatedMenu);
    }

    // async doLogin( userName: string, password : string ) {
    //   console.log("DO LOGIN DESDE EL SERVICIO");
    //   var url = ApiRoutes.authentication.login;
    //   var data = { userName, password };
    //   console.log(data);

    //   const loginRequest = await fetch(url, {
    //     credentials: 'include',
    //     method: 'POST', // or 'PUT'
    //     body: JSON.stringify(data), // data can be `string` or {object}!
    //     headers: {
    //       'Content-Type': 'application/json'
    //     }
    //   })
    //   .then((res) => {
    //     console.log("este es res.status ", res.status)
    //       if (res.status >= 200 && res.status < 400){
    //         return res.json();
    //       }else{
    //         throw res;
    //       }
    //   })
    //   .then(response => {
    //     console.log("el response del api ruta LOGIN",response);
    //     if(!!response.token){
    //       this.loginExitoso(response);
    //       return { error: false, payload:"login exitoso!" };
    //     }else{
    //       throw response.msg;
    //     }
    //   })
    //   .catch(error => {
    //       console.error('Error al obtener los datos:', error);
    //     console.log('Error --------------------------- test API Login:', error);
    //     return { error: true, payload:error };
    //   });

    //   return loginRequest;
    // }

    async logout() {
        //   var url = ApiRoutes.authentication.logout;

        //   const logoutRequest = await fetch(url, {
        //     credentials: 'include',
        //     method: 'GET', // or 'PUT'
        //     headers: Constants.headerRequest()
        //   })
        //   .then((res) => {
        //       if (res.status >= 200 && res.status < 400){
        //         return res.json();
        //       }else{
        //         throw res;
        //       }
        //   })
        //   .then(response => {
        //     if(!response.error){
        //       this.logoutExitoso();
        //       return { error: false, payload:response.payload };
        //     }else{
        //       throw response.payload;
        //     }
        //   })
        //   .catch(error => {
        //     return { error: true, payload:error };
        //   });
        let logout: any = await this.getRequest(ApiRoutes.authentication.logout, {});
        if (!logout.error)
            this.logoutExitoso();
        return logout;
    }

    logoutExitoso() {
        //Borra el token de localStorage y actualiza las variables opened y loggedIn (se encarga de mostrarte el login)
        localStorage.removeItem('userToken');
        localStorage.removeItem('usuario');
        localStorage.removeItem('data');
        localStorage.removeItem('empresas');
        localStorage.removeItem('bodegasPedidos');
        localStorage.removeItem('farmacias');
        localStorage.removeItem('bodegasFarmacias');
        console.log("localstorage despues de logout: ", localStorage);
        this.loggedInSource.next(false);
        this.openedSource.next(false);
    }

    refresh(): void {
        window.location.reload();
    }

    toggleMenu(opened) {
        this.openedSource.next(opened);
    }

    getLoggedIn() {
        this.verificarLogin();
        return this.loggedIn;
    }

    getFormatedMenu() {
        //console.log("el user object a parsear desde getFormatedMenu: ", this.userObject.modulos);
        //var modulosParsed = JSON.parse(this.userObject).modulos; this.userObject
        // var modulosParsed = this.userObject.modulos;
        var modulosParsed = JSON.parse(localStorage.getItem('usuario') || '{}').modulos;
        var modulosFormated = this.formatModuleObjects(modulosParsed);
        var menu = this.obtenerNiveles(modulosFormated);
        return menu;
    }

    obtenerRutasPermitidas() {
        //console.log("el user object a parsear desde obtenerRutasPermitidas: ", this.userObject);
        //var modulos = JSON.parse(this.userObject).modulos;
        // var modulos = this.userObject.modulos;

        if (localStorage.length != 0) {

            if (localStorage.getItem('data') != null) {
                var modulos = JSON.parse(localStorage.getItem('usuario') || '{}').modulos;
                // console.log("obtenerRutasPermitidas -------------------- ss ", localStorage.getItem('data'));
                var rutas = ["", 'no_autorizado'];
                if (modulos != undefined) {
                    modulos.map((item, index) => {
                        if (!(item.esPadre)) {
                            rutas.push(`${item.carpeta_raiz}/#/${(item.url[0] == "/") ? (item.url).substr(1) : item.url}`)
                            item.opciones.map((row) => {
                                if (row.ruta && row.rol_id) {
                                    row.ruta.split(',').forEach(route => {
                                        rutas.push(`${item.carpeta_raiz}/#/${(route[0] == "/") ? (route).substr(1) : route}`)
                                    });

                                }
                            })
                        }
                    })
                    console.log('rutas ====================================>', rutas);
                    return rutas;
                }
            } else {
                var rutas = ["", 'no_autorizado', 'home/Dashboard'];
                return rutas
            }

        }
        return ['no_autorizado']

    };


    obtenerObjRutasPermitidas() {
        //console.log("el user object a parsear desde obtenerRutasPermitidas: ", this.userObject);
        //var modulos = JSON.parse(this.userObject).modulos;
        // var modulos = this.userObject.modulos;

        let rutas: {} = {};
        rutas['no_autorizado'] = {};

        if (localStorage.length != 0) {

            if (localStorage.getItem('data') != null) {
                let modulos = JSON.parse(localStorage.getItem('usuario') || '{}').modulos;
                // console.log("obtenerRutasPermitidas -------------------- ss ", localStorage.getItem('data'));

                rutas[''] = {};

                if (modulos != undefined) {
                    modulos.map((item, index) => {
                        if (item.es_padre === '0') {
                            rutas[`${item.carpeta_raiz}/${(item.url[0] == "/") ? (item.url).substr(1) : item.url}`] = item;
                            if (item.rutas_adicionales) {
                                item.rutas_adicionales.split(',').forEach(route => {
                                    console.log('item.rutas_adicionales ::::::::::::::::::::::::::', item.rutas_adicionales, route, `${item.carpeta_raiz}/${(route[0] == "/") ? (route).substr(1) : route}`);
                                    rutas[`${item.carpeta_raiz}/${(route[0] == "/") ? (route).substr(1) : route}`] = item;
                                });
                            }
                            item.opciones.map((row) => {
                                if (row.ruta && row.rol_id) {
                                    row.ruta.split(',').forEach(route => {
                                        rutas[`${item.carpeta_raiz}/${(route[0] == "/") ? (route).substr(1) : route}`] = item;
                                    })
                                }

                            })
                        }
                    })
                    console.log('rutas ====================================>', rutas);
                    return rutas;
                }
            } else {
                rutas[''] = {};
                rutas['home/Dashboard'] = {};
            }

        }
        return rutas

    };

    showLoader() {
        this.loaderSource.next(true);
    }

    hideLoader() {
        this.loaderSource.next(false);
    }

    //funcion actualmente no usada, posiblemente util luego
    decodificarToken() {
        //console.log();
        //console.log("abajo el token decodificado: ");
        //console.log(JSON.parse(jwt_decode(this.token).userInfo));
        //console.log("arriba el token decodificado ");
    }

    async obtenerEmpresasUsuario() {
        console.log("ingresa en la función wsLogin.obtenerEmpresasUsuario", JSON.parse(localStorage.getItem("usuario") || '{}'));
        let response = await this.getRequest(ApiRoutes.authentication.obtenerEmpresasUsuario, {});
        console.log('response :::::::::::::::::::::::::-------', response);
        if (!response.error) {
            await this.obtenerEmpresasUsuarioExitoso(response.payload);
            localStorage.setItem('empresas', JSON.stringify(response.payload));
        } else console.log("obtener empresas no cae en el error pero no es exitoso");
        return response;
    }

    // async obtenerEmpresasUsuarioOld(){
    //   console.log("ingresa en la función wsLogin.obtenerEmpresasUsuario", JSON.parse(localStorage.getItem("usuario")  || '{}'));
    //   var urlString = ApiRoutes.authentication.obtenerEmpresasUsuario;
    //   // var parametros = { usuario_id : AppHelper.usuario_id };
    //   var parametros = { usuario_id : JSON.parse(localStorage.getItem("usuario")  || '{}').rol.usuario_id };

    //   var url = this.texto.obtenerUrlParametros(urlString, parametros);
    //   console.log("TOKEN ACTUALMENTE EN LOCALSTORAGE ", localStorage.getItem('userToken'));
    //   console.log("HEADERS ENVIDOS OBTENER EMPRESAS ", Constants.headerRequest());

    //   const obtenerEmpresasUsuario = await fetch(url, {
    //     credentials: 'include',
    //     method: 'GET',
    //     headers: Constants.headerRequest()
    //   })
    //   .then(async (res) => {
    //     console.log("respuesta obtener empresas antes de parsear");
    //     const JSONResponse = await res.json();
    //       if (res.status >= 200 && res.status < 400){
    //         return JSONResponse;
    //       }else{
    //         throw JSONResponse;
    //       }
    //   })
    //   .then(response => {

    //     console.log("RESPUESTA OBTENER obtenerEmpresasUsuario NO ENTRA EN CATCH ",response);

    //     if(!response.error){
    //         console.log("obtener empresas exitoso : ", response);
    //         this.obtenerEmpresasUsuarioExitoso(response.payload);
    //         console.log("obtenerCentrosUtilidadEmpresa response.newToken = ",response.newToken);
    //         console.log("cambia el token cuando es exitoso obtenerEmpresasUsuario() ", response.newToken);
    //         this.renovarToken(response.newToken);

    //         response.payload.forEach(emp => {
    //             console.log('emp ***********************',  emp);

    //         })


    //         localStorage.setItem('empresas', JSON.stringify(response.payload));
    //         return { error: false, payload:response.payload };
    //     }else{
    //       console.log("obtener empresas no cae en el error pero no es exitoso");

    //       //CODIGO PARA ARREGLO DE LOGOUT
    //       throw response;

    //      throw response.payload;
    //     }
    //   })
    //   .catch(error => {

    //     //CODIGO PARA ARREGLO DE LOGOUT
    //     console.log("lo que llega a error es = ", error);
    //     console.log("error.payload = ", error.payload);
    //     if(error.payload == 'Token Inválido'){
    //       console.log("entra en el logout exitoso");
    //       this.logoutExitoso();
    //     };
    //     console.log("obtener empresas cae en el error, \n", error);
    //     return { error: true, payload:error };
    //   });

    //   return obtenerEmpresasUsuario;
    // }

    obtenerEmpresasUsuarioExitoso(empresas: any) {
        //guarda las empresas del usuario y notifica a los observers
        this.empresasSource.next(empresas);
        return this.empresas;
    }

    seleccionarEmpresa() {
        const empresas = this.empresasSource.getValue();
        console.log(empresas);
        console.log(empresas[0])
        console.log("cambiando empresa WS ", empresas[0].empresa_id);
        this.empresaSeleccionadaSource.next(empresas[0].empresa_id);
    }

    async obtenerCentrosUtilidadEmpresa(empresa_id: any) {

        let obtenerCentrosUtilidadEmpresa: any = await this.ReqObtenerCentrosUtilidadEmpresa(empresa_id);

        console.log("está esperando...");

        try {
            console.log("RESPONSE EN EL OTRO .THEN ", obtenerCentrosUtilidadEmpresa);
            if (!obtenerCentrosUtilidadEmpresa.error) {
                console.log("obtenerCentrosUtilidadEmpresa exitoso");
                this.obtenerCentrosUtilidadEmpresaExitoso(obtenerCentrosUtilidadEmpresa.payload);
                console.log("obtenerCentrosUtilidadEmpresa LA RESPUESTA EXITOSA QUE DE CLASE REQUEST = ", obtenerCentrosUtilidadEmpresa);
                //this.renovarToken(obtenerCentrosUtilidadEmpresa.newToken);
                return obtenerCentrosUtilidadEmpresa;
            } else {
                console.log("entró en el segundo throw res");
                throw obtenerCentrosUtilidadEmpresa.payload;
            }
        } catch (error) {
            console.log("Error en la Prueba");
            return { error: true, payload: error };
        }
        //   return obtenerCentrosUtilidadEmpresa;
    }

    async obtenerCentrosUtilidadUsuario(empresa_id: any, usuario_id: any){
        let obtenerCentrosUtilidadUsuario: any = await this.ReqObtenerCentrosUtilidadUsuario(empresa_id, usuario_id);

        console.log("está esperando...");

        try {
            console.log("RESPONSE EN EL OTRO .THEN ", obtenerCentrosUtilidadUsuario);
            if (!obtenerCentrosUtilidadUsuario.error) {
                console.log("obtenerCentrosUtilidadUsuario exitoso");
                this.obtenerCentrosUtilidadUsuarioExitoso(obtenerCentrosUtilidadUsuario.payload);
                console.log("obtenerCentrosUtilidadUsuario LA RESPUESTA EXITOSA QUE DE CLASE REQUEST = ", obtenerCentrosUtilidadUsuario);
                //this.renovarToken(obtenerCentrosUtilidadUsuario.newToken);
                return obtenerCentrosUtilidadUsuario;
            } else {
                console.log("entró en el segundo throw res");
                throw obtenerCentrosUtilidadUsuario.payload;
            }
        } catch (error) {
            console.log("Error en la Prueba");
            return { error: true, payload: error };
        }
    }

    async obtenerCentrosUtilidadUsuarioEmpresa (empresa_id: any, usuario_id: any){
        let obtenerCentrosUtilidadUsuarioEmpresa: any = await this.ReqObtenerCentrosUtilidadUsuarioEmpresa(empresa_id, usuario_id);

        console.log("está esperando...");

        try {
            console.log("RESPONSE EN EL OTRO .THEN ", obtenerCentrosUtilidadUsuarioEmpresa);
            if (!obtenerCentrosUtilidadUsuarioEmpresa.error) {
                console.log("obtenerCentrosUtilidadUsuarioEmpresa exitoso");
                this.obtenerCentrosUtilidadUsuarioExitoso(obtenerCentrosUtilidadUsuarioEmpresa.payload);
                console.log("obtenerCentrosUtilidadUsuarioEmpresa LA RESPUESTA EXITOSA QUE DE CLASE REQUEST = ", obtenerCentrosUtilidadUsuarioEmpresa);
                //this.renovarToken(obtenerCentrosUtilidadUsuarioEmpresa.newToken);
                return obtenerCentrosUtilidadUsuarioEmpresa;
            } else {
                console.log("entró en el segundo throw res");
                throw obtenerCentrosUtilidadUsuarioEmpresa.payload;
            }
        } catch (error) {
            console.log("Error en la Prueba");
            return { error: true, payload: error };
        }
    }

    async ReqObtenerCentrosUtilidadEmpresa(empresa_id: any) {
        var parametros = { empresa_id: empresa_id };
        var urlString = ApiRoutes.authentication.obtenerCentrosUtilidadEmpresa;
        console.log("Inicia la petición");
        const obtenerCentrosUtilidadEmpresa = await this.getRequest(urlString, parametros);
        return obtenerCentrosUtilidadEmpresa;
    }

    async ReqObtenerCentrosUtilidadUsuario(empresa_id: any, usuario_id: any) {
        var parametros = { empresa_id: empresa_id, usuario_id: usuario_id };
        var urlString = ApiRoutes.authentication.obtenerCentrosUtilidadUsuario;
        console.log("Inicia la petición");
        const obtenerCentrosUtilidadUsuario = await this.getRequest(urlString, parametros);
        return obtenerCentrosUtilidadUsuario;
    }

    async ReqObtenerCentrosUtilidadUsuarioEmpresa(empresa_id: any, usuario_id: any) {
        var parametros = { empresa_id: empresa_id, usuario_id: usuario_id };
        var urlString = ApiRoutes.authentication.obtenerCentrosUtilidadUsuarioEmpresa;
        console.log("Inicia la petición");
        const obtenerCentrosUtilidadUsuarioEmpresa = await this.getRequest(urlString, parametros);
        return obtenerCentrosUtilidadUsuarioEmpresa;
    }

    async obtenerParametrizacionUsuario(empresaId: any, usuarioId: any) {

        let parametros = { empresaId, usuarioId };
        let url = ApiRoutes.authentication.obtenerParametrizacionUsuario;

        console.log("Inicia la petición", parametros);

        const obtenerParametrizacionUsuario = await this.getRequest(url, parametros);

        console.log("está esperando...  -------------", obtenerParametrizacionUsuario);


        return obtenerParametrizacionUsuario;

        // if(!obtenerParametrizacionUsuario.error){
        //     console.log("obtenerCentrosUtilidadEmpresa exitoso");
        //     return obtenerParametrizacionUsuario;
        // }else{
        //     console.log("entró en el segundo throw res");
        //     throw obtenerParametrizacionUsuario.payload;
        // }

        // return obtenerParametrizacionUsuario;
    }

    obtenerCentrosUtilidadEmpresaExitoso(centrosUtilidad: any) {
        this.centrosUtilidadSource.next(centrosUtilidad);
        //this.centrosUtilidadSource.next(centrosUtilidad[0].centro_utilidad_id);
        return this.centrosUtilidad;
    }

    obtenerCentrosUtilidadUsuarioExitoso(centrosUtilidad: any) {
        this.centrosUtilidadSource.next(centrosUtilidad);
        //this.centrosUtilidadSource.next(centrosUtilidad[0].centro_utilidad_id);
        return this.centrosUtilidad;
    }


    async obtenerBodegasEmpresaCentroUtilidad(empresa_id: any, centro_utilidad_id: any, login_id: any, empresa_id_perfil: any) {
        let response = await this.getRequest(ApiRoutes.authentication.obtenerBodegasEmpresaCentroUtilidad, { empresa_id, centro_utilidad_id, login_id, empresa_id_perfil });
        console.log('response :::::::::::::::::::::::::-------', response);
        if (empresa_id == '03') {
            let respuesta = response.payload.filter(bodega =>
                bodega.centro_utilidad_id == centro_utilidad_id && bodega.seleccionado_usuario == 1
            );

            let valueBodega = {
                error: false,
                newtoken: response.newToken,
                payload: respuesta
            }

            if (!response.error) {
                await this.obtenerBodegasEmpresaCentroUtilidadExitoso(valueBodega.payload);
            }

            return valueBodega
        }

        if (!response.error) {
            await this.obtenerBodegasEmpresaCentroUtilidadExitoso(response.payload);
        }
        return response;
    }


    async obtenerTodasLasEmpresas() {
        let response = await this.getRequest(ApiRoutes.authentication.obtenerEmpresasAll, {});
        return response;
    }

    async obtenerBodegasCentrosUtilidadEmpresa(obj) {
        let response = await this.getRequest(ApiRoutes.authentication.obtenerBodegasCentrosUtilidadEmpresa, obj);
        return response;
    }


    // async obtenerBodegasEmpresaCentroUtilidadOld(empresa_id : any, centro_utilidad_id : any, login_id : any, empresa_id_perfil : any){
    //   var urlString = ApiRoutes.authentication.obtenerBodegasEmpresaCentroUtilidad;
    //   var parametros = { empresa_id : empresa_id, centro_utilidad_id : centro_utilidad_id, login_id : login_id, empresa_id_perfil : empresa_id_perfil};
    //   //var parametros = { empresa_id : 'FD', centro_utilidad_id : '37'/*AppHelper.usuario_id*/ };
    //   var url = this.texto.obtenerUrlParametros(urlString, parametros);

    //   const obtenerBodegasEmpresaCentroUtilidad = await fetch(url, {
    //     credentials: 'include',
    //     method: 'GET',
    //     headers: Constants.headerRequest()
    //   })
    //   .then(async (res) => {
    //     console.log("RESPUESTA OBTENER obtenerBodegasEmpresaCentroUtilidad NO ENTRA EN CATCH ",res);
    //     const JSONResponse = await res.json();
    //       if (res.status >= 200 && res.status < 400){
    //         //console.log("headers :", res.headers);
    //         //console.log("los headers antes son res.headers.get(newToken): ", res.headers.get("Access-Control-Allow-Origin"));
    //         return JSONResponse;
    //       }else{
    //         throw JSONResponse;
    //       }
    //   })
    //   .then(response => {
    //     if(!response.error){
    //       console.log("obtenerBodegasEmpresaCentroUtilidadExitoso exitoso");
    //       this.obtenerBodegasEmpresaCentroUtilidadExitoso(response.payload);
    //       console.log("obtenerCentrosUtilidadEmpresa response.newToken = ",response.newToken);
    //       this.renovarToken(response.newToken);
    //       return { error: false, payload:response.payload };
    //     }else{
    //       throw response.payload;
    //     }
    //   })
    //   .catch(error => {

    //     //CODIGO PARA ARREGLO DE LOGOUT
    //     if(error.payload == 'Token Inválido'){
    //       this.logoutExitoso();
    //     };

    //     console.log("Error al obtener bodegas : ", error);
    //     return { error: true, payload:error };
    //   });

    //   return obtenerBodegasEmpresaCentroUtilidad;
    // }

    obtenerBodegasEmpresaCentroUtilidadExitoso(bodegas: any) {
        console.log("_______________ las bodegas observer ", bodegas);
        this.bodegasSource.next(bodegas);
        //this.bodegaSeleccionadaSource.next(bodegas[0].bodega_id);
        return this.bodegas;
    }

    async enviarClaveTemporal(username: any) {
        var urlString = ApiRoutes.authentication.enviarClaveTemporal;
        var parametros = { username: username };
        var url = this.texto.obtenerUrlParametros(urlString, parametros);

        const enviarClaveTemporal = await fetch(url, {
            credentials: 'include',
            method: 'GET',
            headers: Constants.headerRequest()
        })
            .then(async (res) => {
                console.log("RESPUESTA enviarClaveTemporal ", res);
                const JSONResponse = await res.json();
                if (res.status >= 200 && res.status < 400) {
                    return JSONResponse;
                } else {
                    throw JSONResponse;
                }
            })
            .then(response => {
                if (!response.error) {
                    console.log("enviarClaveTemporal exitoso");
                    return { error: false, payload: response.payload };
                } else {
                    throw response.payload;
                }
            })
            .catch(error => {
                console.log("Error en enviarClaveTemporal : ", error);
                return { error: true, payload: error };
            });

        return enviarClaveTemporal;
    }

    async verificarClaveTemporal(obj) {
        //Acá vas a crear el método que verifica la clave para ver si cambia o no la contraseña
        //ejemplo de obj {username:mauricio.barrios,clave_temporal:992538}
        console.log("console verificarClaveTemporal");
        var url = ApiRoutes.authentication.ClaveTemporalCambiarPassword;
        console.log("verificarClaveTemporal ---------------- ", obj);

        const verificarClaveTemporalRequest = await fetch(url, {
            credentials: 'include',
            method: 'POST',
            body: JSON.stringify(obj),
            headers: {
                'Content-Type': 'application/json'
            }
        })
            .then((res) => {
                console.log("este es res.status ", res.status)
                if (res.status >= 200 && res.status < 400) {
                    return res.json();
                } else {
                    throw res;
                }
            })
            .then(response => {
                console.log("el response del api verificar clave temporal", response);
                if (!response.error) {
                    //this.loginExitoso(response);
                    return { error: false, payload: "clave temporal verificada!" };
                } else {
                    throw response.msg;
                }
            })
            .catch(error => {
                console.log('Error --------------------------- test API verificarClaveTemporal:', error);
                return { error: true, payload: error };
            });

        return verificarClaveTemporalRequest;
    }



    async cambiarPassword(obj) {
        //Acá vas a crear el método que verifica la clave para ver si cambia o no la contraseña
        //ejemplo de obj {"username":"mauricio.barrios","passNueva": "Duanasystem.2020","confirmarPassNueva":"Duanasystem.2020"}
        console.log("console cambiar la contraseña");
        var url = ApiRoutes.authentication.cambiarPassword;
        console.log("verificarClaveTemporal ---------------- ", obj);

        const cambiarPasswordRequest = await fetch(url, {
            credentials: 'include',
            method: 'POST',
            body: JSON.stringify(obj),
            headers: {
                'Content-Type': 'application/json'
            }
        })
            .then((res) => {
                console.log("este es res.status ", res.status)
                if (res.status >= 200 && res.status < 400) {
                    return res.json();
                } else {
                    throw res;
                }
            })
            .then(response => {
                console.log("el response del api ruta cambiarPassword", response);
                if (!response.error && response.error != null) {
                    //this.loginExitoso(response);
                    this.logout();
                    return { error: false, payload: "Contraseña actualizada exitosamente!" };
                } else {
                    throw response.mensaje;
                }
            })
            .catch(error => {
                console.log('Error --------------------------- test API cambiarPassword:', error);
                return { error: true, payload: error };
            });

        return cambiarPasswordRequest;






        /*
        RESPUESTA EXITOSA AL ACTUALIZAR LA PASS
        {
            "error": false,
            "payload": {
                "usuario": "mauricio.barrios"
            }
        }

        RESPUESTA DE ERROR
        {
            "valido": false,
            "mensaje": "La clave debe tener al menos una letra en mayuscula"
        }


        */










    }

    /* ******************************** INICIA HELPERS ********************************** */

    formatModuleObjects(modulos: any) {
        var _modulos: any = [];
        modulos.forEach((item: any) => {
            var obj = {
                name: item.nombre,
                url: (item.url[0] == "/") ? (item.url).substr(1) : item.url,
                parent_id: item.parent,
                modulo_id: item.modulo_id,
                carpetaRaiz: item.carpeta_raiz,
                esPadre: (item.es_padre == "1") ? true : false,
                children: []
            };
            _modulos.push(obj);
        })
        return _modulos;
    }

    obtenerNiveles(modulos) {
        modulos.forEach((_item: any) => {
            this.obtenerSubniveles(_item, modulos)
        });
        //console.log("antes de que los borre esto es lo que hay: ", modulos);
        modulos = this.eliminarRepetidos(modulos);
        return modulos;
    }

    obtenerSubniveles(modulo, modulos) {
        modulos.forEach((_item: any) => {
            var objPadre = _item;
            var esRepetido = modulo.children.filter(e => {
                return e.modulo_id == _item.modulo_id
            })
            if (_item.parent_id == modulo.modulo_id) {
                if (esRepetido.length == 0) { modulo.children.push(_item); }
                if (_item.esPadre) {

                    this.obtenerSubniveles(_item, modulos)
                }
            }
        })
    }

    eliminarRepetidos(modulos) {
        var modulos = modulos.filter(item => {
            return item.parent_id == null;
        })
        return modulos
    }


    /* ******************************** FINALIZA HELPERS ********************************** */


    /* ************************** INICIA GLOBAL HELPERS DEL FRONTEND ****************************** */

    validarPasswordString(obj: any) {
        //eje de parametros recibidos {passNueva:"",userName:"",confirmarPassNueva:""}
        //Esta validación se realiza también en el backend
        const tieneClave = (obj.passNueva) && (obj.passNueva.length);
        let response = {
            valido: true,
            mensaje: (!tieneClave) ? 'Es obligatorio asignar una contraseña, ' : ''
        };

        const validaciones = {
            re_numeros: /[0-9]/,
            re_minusculas: /[a-z]/,
            re_mayusculas: /[A-Z]/
        };

        if (tieneClave) {
            if (obj.passNueva.length < 6) { response.mensaje += "La contraseña debe tener al menos 6 caracteres, "; }
            if (obj.passNueva === obj.userName) { response.mensaje += "La contraseña debe ser diferente al nombre de usuario, "; }
            if (!validaciones.re_numeros.test(obj.passNueva)) { response.mensaje += "La clave debe contener por lo menos un número, "; }
            if (!validaciones.re_minusculas.test(obj.passNueva)) { response.mensaje += "La clave debe tener al menos una letra en minuscula, "; }
            if (!validaciones.re_mayusculas.test(obj.passNueva)) { response.mensaje += "La clave debe tener al menos una letra en mayuscula, "; }
            if (obj.passNueva != obj.confirmarPassNueva) { response.mensaje += "La clave y la confirmación deben coincidir, "; }
        }

        if (response.mensaje.length) response.valido = false;

        response.mensaje = response.mensaje.substring(0, response.mensaje.length - 2);

        return response;
    }


    //constructor() { }
}
