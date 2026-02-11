import Decimal from 'decimal.js';

//Lo que se pretende con esta clase es envolver la logica de los calculos ahora se usa decimal.js, pero si despues se quiere usar otra solo se cambia el contenido de las funciones
export class SafeNum {
    // Aquí se guarda la instancia real de la librería
    private _value: Decimal;
    static ROUND_CEIL = Decimal.ROUND_CEIL;

    constructor(value: any) {
        if (value instanceof SafeNum) {
            this._value = value._value;
        } else if (value instanceof Decimal) {
            this._value = value;
        } else {
            if (value === null || value === undefined || (typeof value === 'number' && isNaN(value))) {
                throw { msg: `El valor proporcionado no es un número válido: ${value}` };
            }
            const valToUse = (value === null || value === undefined) ? 0 : value;
            this._value = new Decimal(String(valToUse));
        }
    }


    static of(value: any): SafeNum {
        return new SafeNum(value);
    }

    static init(value: any): SafeNum { 
        return new SafeNum(value);
    }

    add(b: any): SafeNum {
        return new SafeNum(this._value.plus(new SafeNum(b)._value));
    }

    subtract(b: any): SafeNum {
        return new SafeNum(this._value.minus(new SafeNum(b)._value));
    }

    multiply(b: any): SafeNum {
        return new SafeNum(this._value.times(new SafeNum(b)._value));
    }

    divide(b: any): SafeNum {
        const divisor = new SafeNum(b);
        if (divisor.toNumber() === 0) throw { msg: "División por cero" };
        return new SafeNum(this._value.div(divisor._value));
    }

    
    toNumber(): number {
        return this._value.toNumber();
    }

    toMoney(decimalsNeeded: number = 2): string {
        const numeroRedondeado = this._value.toDecimalPlaces(decimalsNeeded, Decimal.ROUND_HALF_EVEN);
        
        return new Intl.NumberFormat('es-CO', {
            minimumFractionDigits: decimalsNeeded,
            maximumFractionDigits: decimalsNeeded,
        }).format(numeroRedondeado.toNumber());
    }

    redondeoMonetario(): number {
        return this._value.toDecimalPlaces(2).toNumber()
    }

    raw(): Decimal {
        return this._value;
    }

    /**
     * Realiza una comparación dinámica basada en un operador string.
     * @param operator El operador: '>', '>=', '<', '<=', '==', '!='
     * @param b El valor contra el cual comparar
     */
    es(operator: string, b: any): boolean {
        // Aseguramos que 'b' sea un Decimal válido usando nuestra propia lógica
        const valB = new SafeNum(b)._value;
        switch (operator) {
            case '>':
                return this._value.gt(valB);
            case '>=':
                return this._value.gte(valB);
            case '<':
                return this._value.lt(valB);
            case '<=':
                return this._value.lte(valB);
            case '==':
            case '=': 
            case '===':
                return this._value.eq(valB);
            case '!=':
            case '!==':
                return !this._value.eq(valB);
            default:
                throw { msg: `Operador de validación no soportado: ${operator}` };
        }
    }


    // ---------------------------------------------------------
    // MÉTODOS MÁGICOS
    // ---------------------------------------------------------

    /**
     * Permite que console.log(obj) o `${obj}` muestre el número como string
     */
    toString(): string {
        return this._value.toString();
    }

    /**
     * Permite comparaciones directas como: instancia >= 100, JavaScript llama a este método automáticamente en comparaciones
     * Lo pense para hiciera automaticamente el valorTotal > 100, y ejecutara  el valueOf y no me toque hacer toNumner(), pero eso lo hace Js, Ts no puede
     */
    valueOf(): number {
        return this._value.toNumber();
    }

    /**
     * Cuando se envíe n un res.json() o JSON.stringify(), enviará este valor
     */
    toJSON(): number {
        return this._value.toNumber();
    }
    
}

//Se creo para ser un wrapper pero no cumplia al pie la letra y se reeemplazo con SafeNum
// export class MathHlp {

//     static init(value):Decimal {
//         if (value instanceof Decimal) {
//             return value;
//         }
//         return new Decimal(String(value))
//     }



//     static add(a, b):Decimal {
//         a = this.init(a);
//         b = this.init(b);
//         return a.plus(b);
//     }

//     static subtract(a, b):Decimal {
//         a = this.init(a);
//         b = this.init(b);
//         return a.minus(b);
//     }

//     static multiply(a, b):Decimal {
//         a = this.init(a);
//         b = this.init(b);
//         return a.times(b);
//     }

//     static divide(a, b):Decimal {
//         if (Number(b) === 0) throw {msg : "División por cero"};
//         a = this.init(a);
//         b = this.init(b);
//         return a.div(b);
//     }

//     static chain(op: '+' | '-' | '*' | '/', values: any[] ):Decimal {
//         return values.reduce((acumulador: Decimal, valor) => {
//             switch (op) {
//                 case '+':
//                     return this.add(acumulador, valor);
//                 case '-':
//                     return this.subtract(acumulador, valor);
//                 case '*':
//                     return this.multiply(acumulador, valor);
//                 case '/':
//                     return this.divide(acumulador, valor);
//                 // default:
//                 //     throw new Error(`Operador desconocido: ${operacionActual.op}`);
//             }
//         }, this.init(0));
        
//     }

//     static opChain(op: '+' | '-' | '*' | '/', values: any[] ):Decimal {
//         return values.reduce((acumulador: Decimal, valor) => {
//             switch (op) {
//                 case '+':
//                     return this.add(acumulador, valor);
//                 case '-':
//                     return this.subtract(acumulador, valor);
//                 case '*':
//                     return this.multiply(acumulador, valor);
//                 case '/':
//                     return this.divide(acumulador, valor);
//                 // default:
//                 //     throw new Error(`Operador desconocido: ${operacionActual.op}`);
//             }
//         }, this.init(0));
        
//     }


//     static money(valor: any, decimalsNeeded: number = 2): string {
//         let numeroDecimal = this.init(valor);
//         numeroDecimal = numeroDecimal.toDecimalPlaces(decimalsNeeded, Decimal.ROUND_HALF_EVEN);
//         return new Intl.NumberFormat('es-CO', {
//             minimumFractionDigits: decimalsNeeded,
//             maximumFractionDigits: decimalsNeeded,
//         }).format(numeroDecimal.toNumber());
//     }

//     static aValor(value) {
//         value = this.init(value);
//         return new Decimal(value).toDecimalPlaces(2).toNumber();
//     }
// }