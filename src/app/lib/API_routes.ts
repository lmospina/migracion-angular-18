import Constants from './Constants';

const ApiRoutes = {

    authentication : {
        login: `${Constants.BASEURLAPI}authentication/login`,
        logout: `${Constants.BASEURLAPI}authentication/logout`
    }    

} 

export default ApiRoutes;