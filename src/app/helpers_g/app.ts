const AppHelper = {
    usuario_id :()=>{ return (!!JSON.parse(localStorage.getItem("usuario"))) ? JSON.parse(localStorage.getItem("usuario")).rol.usuario_id : ""}
}

export default AppHelper;