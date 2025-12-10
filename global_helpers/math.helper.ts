import Decimal from 'decimal.js';

export class MathHlp {

    static init(value):Decimal {
        if (value instanceof Decimal) {
            return value;
        }
        return new Decimal(String(value))
    }



    static add(a, b):Decimal {
        a = this.init(a);
        b = this.init(b);
        return a.plus(b);
    }

    static subtract(a, b):Decimal {
        a = this.init(a);
        b = this.init(b);
        return a.minus(b);
    }

    static multiply(a, b):Decimal {
        a = this.init(a);
        b = this.init(b);
        return a.times(b);
    }

    static divide(a, b):Decimal {
        if (Number(b) === 0) throw {msg : "División por cero"};
        a = this.init(a);
        b = this.init(b);
        return a.div(b);
    }

    static chain(op: '+' | '-' | '*' | '/', values: any[] ):Decimal {
        return values.reduce((acumulador: Decimal, valor) => {
            switch (op) {
                case '+':
                    return this.add(acumulador, valor);
                case '-':
                    return this.subtract(acumulador, valor);
                case '*':
                    return this.multiply(acumulador, valor);
                case '/':
                    return this.divide(acumulador, valor);
                // default:
                //     throw new Error(`Operador desconocido: ${operacionActual.op}`);
            }
        }, this.init(0));
        
    }

    static opChain(op: '+' | '-' | '*' | '/', values: any[] ):Decimal {
        return values.reduce((acumulador: Decimal, valor) => {
            switch (op) {
                case '+':
                    return this.add(acumulador, valor);
                case '-':
                    return this.subtract(acumulador, valor);
                case '*':
                    return this.multiply(acumulador, valor);
                case '/':
                    return this.divide(acumulador, valor);
                // default:
                //     throw new Error(`Operador desconocido: ${operacionActual.op}`);
            }
        }, this.init(0));
        
    }


    static money(valor: any, decimalsNeeded: number = 2): string {
        let numeroDecimal = this.init(valor);
        numeroDecimal = numeroDecimal.toDecimalPlaces(decimalsNeeded, Decimal.ROUND_HALF_EVEN);
        return new Intl.NumberFormat('es-CO', {
            minimumFractionDigits: decimalsNeeded,
            maximumFractionDigits: decimalsNeeded,
        }).format(numeroDecimal.toNumber());
    }

    static aValor(value) {
        value = this.init(value);
        return new Decimal(value).toDecimalPlaces(2).toNumber();
    }
}