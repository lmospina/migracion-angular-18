const getUsusrioId = (usuario) => {
    let usuario_id : any = '';
    if(usuario){
        let usr = JSON.parse(usuario);
        if('rol' in usuario_id)
            usuario_id = usr.rol.usuario_id
    }
    return usuario_id;

}


const AppHelper = {
    usuario_id :  getUsusrioId(localStorage.getItem("usuario"))
}

export default AppHelper;
