

const knex = require('knex')({
    client: 'pg',
    version: '10',
    connection: {
        host : '10.90.0.11',//'devdb10duana.cosmitet.net', // 10.90.0.7',http://10.90.0.4'
        user : 'admin',//'dusoft',
        password : '123456',//'P3qRZavtsm5UBxxP',
        database : 'dusoft_ago10'//'duana',
        /*ssl: {
            rejectUnauthorized: false
        }*/
    }
});

export default knex;