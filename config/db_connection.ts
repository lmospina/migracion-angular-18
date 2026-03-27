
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
        host : '10.21.0.8',
        user : 'admin',
        password : '.123mauro*',
        database : 'dusoftduana'
        } : {
        host : '10.21.0.8',
        user : 'duana_usr_sandbox',//'dusoft',
        password : 'Stark.Labs.Gamma.2025',//'P3qRZavtsm5UBxxP',
        database : 'dusoftduana_sandbox',
        port: 5434
        /*ssl: {
            rejectUnauthorized: false
        }*/
    },
    // pool: {
    //     min: 1,
    //     max: 5,
    //     idleTimeoutMillis:  30000,
    //     reapIntervalMillis: 2000
    // }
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
