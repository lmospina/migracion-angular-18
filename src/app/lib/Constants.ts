const Constants = {
    // BASEURLAPI : 'http://' + window.location.hostname + ':4005/',
    /*headerRequest : {
        'Content-Type' : 'application/json',
        'token' : localStorage.getItem('userToken'),
        'access-control-expose-headers':'Accept'
    }*/
    headerRequest : ()=>{
        // const token = localStorage.getItem('userToken');
        // console.log('headerRequest',token);
        return {
            'Content-Type' : 'application/json',
            // 'token' : token || '{}',
            'access-control-expose-headers':'Accept'
        }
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
    }
}

export default Constants;
