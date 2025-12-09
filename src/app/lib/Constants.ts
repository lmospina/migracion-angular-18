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
    }
}

export default Constants;
