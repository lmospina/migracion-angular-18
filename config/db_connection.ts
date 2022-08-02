
import { createRequire } from "module";
const require = createRequire(import.meta.url);


const knex = require('knex')({
    client: 'pg',
    version: '10.6',
    connection: {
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
