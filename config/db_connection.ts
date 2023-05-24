
import { createRequire } from "module";
const require = createRequire(import.meta.url);
import Sts from '../lib/Settings';

let prod = false ;
if(process.argv.find((txt) => txt === '-prod'))
    prod = true;
const knex = require('knex')({
    client: 'pg',
    version: '10.6',
    connection: prod ? {
        host : 'db.duanaltda.com',
        user : 'desarrollo',
        password : 'Duana123',
        database : 'duana'
        } : {
        host : '10.90.0.7',//'devdb10duana.cosmitet.net', // 10.90.0.7',http://10.90.0.4'
        user : 'desarrollo',//'dusoft',
        password : 'Duana123',//'P3qRZavtsm5UBxxP',
        database : 'duana'//'duana',
        /*ssl: {
            rejectUnauthorized: false
        }*/
    }
});

/*
Datos de base de datos de prueba vieja
la version sería esta: version: '10',
        host : '10.90.0.11',//'devdb10duana.cosmitet.net', // 10.90.0.7',http://10.90.0.4'
        user : 'admin',//'dusoft',
        password : '123456',//'P3qRZavtsm5UBxxP',
        database : 'dusoft_ago10'//'duana',

*/

export default knex;
