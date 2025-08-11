import { Server } from './Hosts';
let prod:boolean = process.argv.find((txt) => txt === '-prod') ? true : false;
const Settings:any = {
    //Paginacion
    limit : 25,
    email_host : /*"exodo.colombiahosting.com.co"*/ "smtp.gmail.com",
    email_port : 465,
    email_sistema: /*"rotaciones@duanaltda.net","info@duanaltda.net"*/"desarrollo2@duanaltda.com",
    email_sistema_pass: /*"Duana2020.","duana123456","Duana2022""duana301206"*/"snkeoqrnharpjgig",
    email_sistema_copia: "desarrollo2@duanaltda.com",
    logDir: 'files/logs/',
    version: '0.0.1',
    prod,
    enviarSms: false,
    bakendPort: prod ? Server.ProdBakendPort : Server.DevBakendPort,
    frontendPort: prod ? Server.ProdFrontendPort : Server.DevFrontendPort,
    rutaAssets: Server.rutaAssets
}
// Settings.archivosGeneradosDir = ()=>{ Settings };

export default Settings;
