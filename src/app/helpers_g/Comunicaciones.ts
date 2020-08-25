import { WsLoginService } from '../services/user/ws-login.service';
import Constants from '../lib/Constants';
import ApiRoutes from '../lib/API_routes';
import Texto from './texto';
import { userInfo } from 'os';

class Comunicaciones {

    WsLoginService : any;

    constructor(){
        this.WsLoginService = WsLoginService;
    }

    async getRequest(urlString : string, parametros : object = {}, empresa_id : any){
        //var urlString = ApiRoutes.authentication.obtenerCentrosUtilidadEmpresa;
        //var parametros = { empresa_id : empresa_id/*AppHelper.usuario_id*/ };
        //var parametros = { empresa_id : 'FD'/*AppHelper.usuario_id*/ };
        var url = Texto.obtenerUrlParametros(urlString, parametros);
    
        const responseRequest = await fetch(url, {
          credentials: 'include',
          method: 'GET', 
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
            this.WsLoginService.renovarToken(response.newToken);
            return { error: false, payload:response.payload };
          }else{
            throw response.payload;
          }
        })
        .catch(error => {
          //CODIGO PARA ARREGLO DE LOGOUT
          if(error.payload == 'Token Inválido'){
            this.WsLoginService.logoutExitoso();
          };
          
          return { error: true, payload:error };
        });
    
        return responseRequest;    
      }
}

/*-----------------------------
USO



var urlString = ApiRoutes.authentication.obtenerCentrosUtilidadEmpresa;
const ejemplo = await getRequest(parametros, urlString);

*/