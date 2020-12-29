const Constants = {
    BASEURLAPI : "http://localhost:4005/",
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

    getUsername : ()=>{
        const username = JSON.parse(localStorage.getItem('usuario')).rol.username;
        console.log(username);
        return username;
    }
}

export default Constants;