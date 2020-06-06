const Constants = {
    BASEURLAPI : "http://localhost:4005/",
    headerRequest : {
        'Content-Type' : 'application/json',
        'token' : localStorage.getItem('userToken'),
        'access-control-expose-headers':'Accept'
    }
}

export default Constants;