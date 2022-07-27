const Constants = {
    BASEURLAPI : 'http://' + window.location.hostname + ':4005/',
    /*headerRequest : {
        'Content-Type' : 'application/json',
        'token' : localStorage.getItem('userToken'),
        'access-control-expose-headers':'Accept'
    }*/
    headerRequest : ()=>{
        const token = localStorage.getItem('userToken');
        console.log(token);
        return {
            'Content-Type' : 'application/json',
            'token' : token,
            'access-control-expose-headers':'Accept'
        }
    },

    getUserRol : ()=>{
        const username = JSON.parse(localStorage.getItem('usuario')).rol;
        console.log(username);
        return username;
    },

    getEmpresa : ()=>{
        const empresa = JSON.parse(localStorage.getItem('data'));
        console.log(empresa);
        return empresa;
    }
}

export default Constants;