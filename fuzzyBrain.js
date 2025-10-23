// --- CEREBRO DE LÓGICA DIFUSA (Archivo: fuzzyBrain.js) ---
// --- MÉTODO: CENTROIDE (Más preciso, como MATLAB) ---

/**
 * Función de membresía triangular (privada del módulo)
 * Calcula el grado de membresía de un valor 'x' en un triángulo 'a, b, c'.
 */
function trimf(x, a, b, c) {
    if (x < a || x > c) return 0;
    if (x >= a && x <= b) {
        if (a === b) return 1;
        return (x - a) / (b - a);
    }
    if (x > b && x <= c) {
        if (b === c) return 1;
        return (c - x) / (c - b);
    }
    return 0;
}

/**
 * Esta es la función principal del motor.
 * La palabra 'export' la hace PÚBLICA para que 'main.js' pueda importarla.
 */
export function calcularSalidas(suciedad_in, ropa_in, tejido_in) {

    // --- 1. FUZZIFICACIÓN 
    let suciedad_Baja = trimf(suciedad_in, 0, 0, 5);
    let suciedad_Media = trimf(suciedad_in, 0, 5, 10);
    let suciedad_Alta = trimf(suciedad_in, 5, 10, 10);

    let ropa_Poca = trimf(ropa_in, 0, 0, 7.5);
    let ropa_Media = trimf(ropa_in, 0, 7.5, 15);
    let ropa_Mucha = trimf(ropa_in, 7.5, 15, 15);

    let tejido_Delicado = trimf(tejido_in, 0, 0, 5);
    let tejido_Normal = trimf(tejido_in, 0, 5, 10);
    let tejido_Resistente = trimf(tejido_in, 5, 10, 10);

    // --- 2. EVALUACIÓN DE REGLAS (INFERENCIA) 
    let fuerza_r1 = ropa_Poca;
    let fuerza_r2 = ropa_Media;
    let fuerza_r3 = ropa_Mucha;
    let fuerza_r4 = Math.min(suciedad_Baja, ropa_Poca, tejido_Delicado);
    let fuerza_r5 = Math.min(suciedad_Alta, ropa_Mucha, tejido_Resistente);
    let fuerza_r6 = Math.min(suciedad_Media, ropa_Media, tejido_Normal);
    let fuerza_r7 = Math.min(suciedad_Alta, tejido_Delicado);
    let fuerza_r8 = Math.min(suciedad_Baja, tejido_Resistente);
    let fuerza_r9 = Math.min(suciedad_Baja, ropa_Mucha);
    let fuerza_r10 = Math.min(suciedad_Alta, ropa_Poca);

    // --- 3. DEFUZZIFICACIÓN (CENTROIDE) ---

    // --- Agregación de Reglas (Mamdani MAX) ---
    // Agrupamos la fuerza MÁXIMA para cada posible salida
    let fuerza_tiempo_corto = Math.max(fuerza_r4, fuerza_r8);
    let fuerza_tiempo_medio = Math.max(fuerza_r6, fuerza_r7, fuerza_r9, fuerza_r10);
    let fuerza_tiempo_largo = fuerza_r5;

    let fuerza_det_poco = fuerza_r4;
    let fuerza_det_normal = Math.max(fuerza_r6, fuerza_r7, fuerza_r9, fuerza_r10);
    let fuerza_det_mucho = fuerza_r5;

    let fuerza_agua_poca = fuerza_r1;
    let fuerza_agua_media = fuerza_r2;
    let fuerza_agua_mucha = fuerza_r3;

    // --- Funciones de "Forma" de Salida ---
    // Estas funciones calculan la forma final agregada (la "unión" de todas las salidas)
    // para un punto 'x' dado.

    function getTiempoShape(x) {
        let val_corto = Math.min(fuerza_tiempo_corto, trimf(x, 20, 20, 70));
        let val_medio = Math.min(fuerza_tiempo_medio, trimf(x, 20, 70, 120));
        let val_largo = Math.min(fuerza_tiempo_largo, trimf(x, 70, 120, 120));
        return Math.max(val_corto, val_medio, val_largo);
    }

    function getDetergenteShape(x) {
        let val_poco = Math.min(fuerza_det_poco, trimf(x, 10, 10, 55));
        let val_normal = Math.min(fuerza_det_normal, trimf(x, 10, 55, 100));
        let val_mucho = Math.min(fuerza_det_mucho, trimf(x, 55, 100, 100));
        return Math.max(val_poco, val_normal, val_mucho);
    }

    function getAguaShape(x) {
        let val_poca = Math.min(fuerza_agua_poca, trimf(x, 10, 10, 30));
        let val_media = Math.min(fuerza_agua_media, trimf(x, 10, 30, 50));
        let val_mucha = Math.min(fuerza_agua_mucha, trimf(x, 30, 50, 50));
        return Math.max(val_poca, val_media, val_mucha);
    }

    // --- Cálculo del Centroide (Discreto) ---
    // Esta función "muestrea" la forma de salida para encontrar su centro de gravedad.
    // Para calcular un valor de la integral se usa el metodo numerico de la suma de riemann

    function calculateCentroid(rangeMin, rangeMax, shapeFunction, steps = 100) {
        let stepSize = (rangeMax - rangeMin) / steps;
        let numerator = 0;   // Suma de (altura * x)
        let denominator = 0; // Suma de (altura)

        for (let i = 0; i <= steps; i++) {
            let x = rangeMin + (i * stepSize);
            let height = shapeFunction(x);

            numerator += height * x;
            denominator += height;
        }

        // Evitar división por cero si ninguna regla se activó
        if (denominator === 0) {
            return rangeMin; // Devolver el valor mínimo por defecto
        }
        return numerator / denominator;
    }

    // --- Calcular Salidas Finales ---
    let tiempo_out = calculateCentroid(20, 120, getTiempoShape);
    let detergente_out = calculateCentroid(10, 100, getDetergenteShape);
    let agua_out = calculateCentroid(10, 50, getAguaShape);

    return {
        Tiempo_Lavado: tiempo_out,
        Cantidad_Detergente: detergente_out,
        Cantidad_Agua: agua_out
    };
}