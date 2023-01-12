// const getUsusrioId = (usuario) => {
//     let usuario_id : any = '';
//     if(usuario){
//         let usr = JSON.parse(usuario);
//         if('rol' in usr)
//             usuario_id = usr.rol.usuario_id
//     }
//     return usuario_id;

// }


// const AppHelper = {
//     usuario_id :  getUsusrioId(localStorage.getItem("usuario"))
// }

// export default AppHelper;



import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export default class AppHelper {


    public getUsusrioId = (usuario) => {
        let usuario_id : any = '';
        if(usuario){
            let usr = JSON.parse(usuario);
            if('rol' in usr)
                usuario_id = usr.rol.usuario_id
        }
        return usuario_id;

    }

    public usuario_id = this.getUsusrioId(localStorage.getItem("usuario"));
}


