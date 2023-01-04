import { Injectable } from '@angular/core';
import { WsLoginService } from './user/ws-login.service';
import Constants from '../lib/Constants';
import ApiRoutes from '../lib/API_routes';
import Texto from '../helpers_g/texto';



@Injectable({
  providedIn: 'root'
})
export class ComunicacionesService {


  WsLoginService : any;

  constructor(){
      this.WsLoginService = new WsLoginService;
  }

  async getRequest(urlString : string, parametros : object = {}){
    //console.log("si entra ac{a");
      //var urlString = ApiRoutes.authentication.obtenerCentrosUtilidadEmpresa;
      //var parametros = { empresa_id : empresa_id/*AppHelper.usuario_id*/ };
      //var parametros = { empresa_id : 'FD'/*AppHelper.usuario_id*/ };
      var url = Texto.obtenerUrlParametros(urlString, parametros);

      console.log("getRequest -------------- ", url);
      //console.log(this.WsLoginService);

      const responseRequest = await fetch(url, {
        credentials: 'include',
        method: 'GET',
        headers: Constants.headerRequest()
      })
      .then(async (res) => {
        const JSONResponse = await res.json();
        console.log('JSONResponse  ===============================> ' + url , JSONResponse.payload);
          if (res.status >= 200 && res.status < 400){
            return JSONResponse;
          }else{
            throw JSONResponse;
          }
      })
      .then(response => {
        if(!response.error){
          //Actualiza el token refresh en el localStorage
          console.log("RESPUESTA DESCE COM ", response);
          this.WsLoginService.renovarToken(response.newToken);
          return { error: false, payload:response.payload };
        }else{
          throw response.payload;
        }
      })
      .catch(error => {
        console.log('JSONerror  ===============================> ' + url , error);
        //Borra los datos de sesión de localStorage y lleva al usuario de nuevo al login
        if(error.payload == 'Token Inválido'){
          this.WsLoginService.logoutExitoso();
        };

        return { error: true, payload:error };
      });

      //console.log("acá es antes de retornar desde la clase REQUEST");
      return responseRequest;
    }

    async postRequest(urlString : string, parametros : object = {}){
      //console.log("si entra ac{a");
        //var urlString = ApiRoutes.authentication.obtenerCentrosUtilidadEmpresa;
        //var parametros = { empresa_id : empresa_id/*AppHelper.usuario_id*/ };
        //var parametros = { empresa_id : 'FD'/*AppHelper.usuario_id*/ };
        var url = Texto.obtenerUrlParametros(urlString, parametros);
  
        console.log("getRequest -------------- ", url);
        //console.log(this.WsLoginService);
  
        const responseRequest = await fetch(url, {
          credentials: 'include',
          method: 'POST',
          headers: Constants.headerRequest()
        })
        .then(async (res) => {
          const JSONResponse = await res.json();
            if (res.status >= 200 && res.status < 400){
              return JSONResponse;
            }else{
              throw JSONResponse;
            }
        })
        .then(response => {
          if(!response.error){
            //Actualiza el token refresh en el localStorage
            console.log("RESPUESTA DESCE COM ", response);
            this.WsLoginService.renovarToken(response.newToken);
            return { error: false, payload:response.payload };
          }else{
            throw response.payload;
          }
        })
        .catch(error => {
          //Borra los datos de sesión de localStorage y lleva al usuario de nuevo al login
          if(error.payload == 'Token Inválido'){
            this.WsLoginService.logoutExitoso();
          };
  
          return { error: true, payload:error };
        });
  
        //console.log("acá es antes de retornar desde la clase REQUEST");
        return responseRequest;
      }


  //constructor() { }
}
