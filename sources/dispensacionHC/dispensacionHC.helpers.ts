import dispensacionHCQuery from './dispensacionHC.query';



class dispensacionHCHelper {

    hcQuery: dispensacionHCQuery;
    

    constructor(){
        this.hcQuery= new dispensacionHCQuery();
    }

}

export default dispensacionHCHelper;