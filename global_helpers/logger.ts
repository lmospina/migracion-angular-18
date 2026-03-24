import { createLogger, format, transports } from 'winston';


const apiFilter = format((info, opts) => {
    // Solo deja pasar los logs que tengan la propiedad { isApi: true }
    return info.isApi ? info : false;
});

const logger = createLogger({
    level: 'info', // Cambia según sea necesario: 'error', 'warn', 'info', 'http', 'verbose', 'debug', 'silly'
    format: format.combine(
        format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        format.printf(({ timestamp, level, message }) => `${timestamp} [${level.toUpperCase()}]: ${message}`)
    ),
    transports: [
        new transports.File({ filename: 'files/logs/error.log', level: 'error' }), // Logs de errores
        new transports.File({ filename: 'files/logs/combined.log' }),              // Todos los logs
        new transports.File({ 
            filename: 'files/logs/api-requests.log',
            format: format.combine(
                apiFilter(), // Aplicamos el filtro aquí
                format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
            )
        })
        
    ],
});

// Para desarrollo, también puedes mostrar logs en la consola
if (process.env.NODE_ENV !== 'production') {
    logger.add(new transports.Console({
        format: format.combine(
            format.colorize(),
            format.printf(({ timestamp, level, message }) => `${timestamp} [${level.toUpperCase()}]: ${message}`)
        ),
    }));
}

export default logger;
