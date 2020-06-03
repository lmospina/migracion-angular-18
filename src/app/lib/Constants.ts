const Constants = {
    BASEURLAPI : "http://localhost:4005/",
    headerRequest : {
        'Content-Type' : 'application/json',
        'token' : localStorage.getItem('userToken')
    }
}

export default Constants;