const AppHelper = {
    usuario_id : (!!JSON.parse(localStorage.getItem("usuario"))) ? JSON.parse(localStorage.getItem("usuario")).rol.usuario_id : ""
}

export default AppHelper;