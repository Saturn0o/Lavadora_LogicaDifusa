// --- IMPORTAR EL CEREBRO ---
import { calcularSalidas } from './fuzzyBrain.js';

const VELOCIDAD_GIRO_FIJA = 0.01; 

// --- 1. CONFIGURACIÓN BÁSICA DE THREE.JS ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xaaaaaa);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(3.5, 3.5, 5);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Luz para ver los modelos
const light = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
scene.add(light);

// --- 2. CONTROLES DE CÁMARA ---
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.minDistance = 2;
controls.maxDistance = 10;
controls.target.set(0, 0.5, 0);
controls.update();

// --- 3. CREAR LOS MODELOS 3D ---
const { lavadoraGrupo, tambor, agua } = crearLavadora();
scene.add(lavadoraGrupo);

// ==========================================================
// --- 4. CONECTOR Y EVENT LISTENERS ---
// ==========================================================

var simOutput = { Tiempo_Lavado: 0, Cantidad_Detergente: 0, Cantidad_Agua: 0 };
var velocidadGiro = 0; // Por defecto 0 (apagado)

// --- Variables de estado para el ciclo de lavado ---
let estadoLavadora = 'APAGADA'; // 'APAGADA', 'LAVANDO', 'FINALIZADO'
let tiempoInicioLavado = 0;
let tiempoLavadoActual = 0; // Duración del lavado en segundos


function actualizarSimulacion() {
    // 1. Leer valores de los sliders
    var suciedad_in = parseFloat(document.getElementById('sliderSuciedad').value);
    var ropa_in = parseFloat(document.getElementById('sliderRopa').value);
    var tejido_in = parseFloat(document.getElementById('sliderTejido').value);

    // 2. Actualizar etiquetas de texto (siempre)
    document.getElementById('valSuciedad').innerText = suciedad_in;
    document.getElementById('valRopa').innerText = ropa_in;
    document.getElementById('valTejido').innerText = tejido_in;

    // 3. Revisar si la lavadora se debe apagar
    if (suciedad_in === 0 && ropa_in === 0 && tejido_in === 0) {
        estadoLavadora = 'APAGADA';
        velocidadGiro = 0;
        agua.scale.y = 0.01;
        agua.position.y = -0.75 + (0.01 / 2);
        agua.material.color.set(0x0066ff);
        
        document.getElementById('resTiempo').innerText = "--";
        document.getElementById('resDetergente').innerText = "--";
        document.getElementById('resAgua').innerText = "--";
        document.getElementById('countdown').innerText = "--";
        
        tiempoLavadoActual = 0;
        tiempoInicioLavado = 0;
        return;
    }

    // 4. Si llegamos aquí, se ha iniciado o modificado un ciclo.
    simOutput = calcularSalidas(suciedad_in, ropa_in, tejido_in);

    // 5. Aplicar lógica de Agua
    let aguaNormalizada = (simOutput.Cantidad_Agua - 10) / (50 - 10);
    let alturaMaxAgua = 2.5;
    let alturaMinAgua = 0.01;
    let alturaAguaObjetivo = alturaMinAgua + (aguaNormalizada * (alturaMaxAgua - alturaMinAgua));
    
    agua.scale.y = alturaAguaObjetivo;
    agua.position.y = -0.75 + (alturaAguaObjetivo / 2);
    document.getElementById('resAgua').innerText = simOutput.Cantidad_Agua.toFixed(1);

    // 6. Lógica de color del agua con detergente
    const colorAguaPura = new THREE.Color(0x0066ff);
    const colorConDetergente = new THREE.Color(0xd8e8ff);
    let detergenteNormalizado = (simOutput.Cantidad_Detergente - 10) / (100 - 10);
    agua.material.color.copy(colorAguaPura).lerp(colorConDetergente, detergenteNormalizado);
    document.getElementById('resDetergente').innerText = simOutput.Cantidad_Detergente.toFixed(1);

    // 7. Lógica de Giro y Temporizador
    if (suciedad_in === 0 && tejido_in === 0) {
        // Caso especial: solo hay ropa, se llena de agua pero no lava.
        estadoLavadora = 'APAGADA';
        velocidadGiro = 0;
        tiempoLavadoActual = 0;
        tiempoInicioLavado = 0;
        document.getElementById('resTiempo').innerText = "0.0";
        document.getElementById('countdown').innerText = "0.0";
    } else {
        estadoLavadora = 'LAVANDO';
        velocidadGiro = VELOCIDAD_GIRO_FIJA;
        
        tiempoLavadoActual = simOutput.Tiempo_Lavado;
        tiempoInicioLavado = Date.now();
        
        document.getElementById('resTiempo').innerText = tiempoLavadoActual.toFixed(1);
        document.getElementById('countdown').innerText = tiempoLavadoActual.toFixed(1);
    }
}

document.getElementById('sliderSuciedad').addEventListener('input', actualizarSimulacion);
document.getElementById('sliderRopa').addEventListener('input', actualizarSimulacion);
document.getElementById('sliderTejido').addEventListener('input', actualizarSimulacion);


// ==========================================================
// --- 5. BUCLE DE ANIMACIÓN (EL MOTOR) ---
// ==========================================================

function animate() {
    requestAnimationFrame(animate);

    // --- Lógica del temporizador ---
    if (estadoLavadora === 'LAVANDO') {
        const tiempoTranscurrido = (Date.now() - tiempoInicioLavado) / 1000;
        const tiempoRestante = tiempoLavadoActual - tiempoTranscurrido;

        document.getElementById('countdown').innerText = tiempoRestante > 0 ? tiempoRestante.toFixed(1) : '0.0';

        if (tiempoTranscurrido >= tiempoLavadoActual) {
            estadoLavadora = 'FINALIZADO';
            velocidadGiro = 0;
            
            document.getElementById('countdown').innerText = '0.0';
            alert('El lavado ha terminado');

            document.getElementById('sliderSuciedad').value = 0;
            document.getElementById('sliderRopa').value = 0;
            document.getElementById('sliderTejido').value = 0;
            actualizarSimulacion(); 
        }
    }

    // Girar tambor sobre eje Y
    tambor.rotation.y += velocidadGiro;
    
    controls.update();
    renderer.render(scene, camera);
}

// --- INICIAR TODO ---
actualizarSimulacion();
animate();