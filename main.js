import { calcularSalidas } from './fuzzyBrain.js';

const VELOCIDAD_GIRO = 0.01; 

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xaaaaaa);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(3.5, 3.5, 5);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const light = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
scene.add(light);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.minDistance = 2;
controls.maxDistance = 10;
controls.target.set(0, 0.5, 0);
controls.update();

function crearLavadora() {
    const lavadoraGrupo = new THREE.Group();

    const geometryCaja = new THREE.BoxGeometry(3, 4, 3);
    const materialCaja = new THREE.MeshStandardMaterial({
        color: 0xcccccc,
        transparent: true,
        opacity: 0.3
    });
    const cuerpoLavadora = new THREE.Mesh(geometryCaja, materialCaja);
    cuerpoLavadora.position.y = 0.5;
    lavadoraGrupo.add(cuerpoLavadora);

    const geometryBase = new THREE.BoxGeometry(3.1, 0.5, 3.1);
    const materialBase = new THREE.MeshStandardMaterial({ color: 0x444444 });
    const baseLavadora = new THREE.Mesh(geometryBase, materialBase);
    baseLavadora.position.y = -1.75;
    lavadoraGrupo.add(baseLavadora);

    const geometryTapa = new THREE.BoxGeometry(3.1, 0.2, 3.1);
    const materialTapa = new THREE.MeshStandardMaterial({ color: 0x444444 });
    const tapaLavadora = new THREE.Mesh(geometryTapa, materialTapa);
    tapaLavadora.position.y = 2.4;
    lavadoraGrupo.add(tapaLavadora);

    const geometryPanel = new THREE.BoxGeometry(2.5, 0.5, 0.1);
    const materialPanel = new THREE.MeshStandardMaterial({ color: 0x666666, roughness: 0.5 });
    const panelControl = new THREE.Mesh(geometryPanel, materialPanel);
    panelControl.position.set(0, 2.7, 1.5);
    lavadoraGrupo.add(panelControl);

    const geometryTambor = new THREE.CylinderGeometry(1.2, 1.2, 2.5, 32);
    const materialTambor = new THREE.MeshStandardMaterial({
        color: 0x888888,
        metalness: 0.8,
        roughness: 0.2,
        wireframe: true
    });
    const tambor = new THREE.Mesh(geometryTambor, materialTambor);
    tambor.position.y = 0.5;
    lavadoraGrupo.add(tambor);

    const geometryAgua = new THREE.CylinderGeometry(1.18, 1.18, 1, 32);
    const materialAgua = new THREE.MeshStandardMaterial({
        color: 0x0066ff,
        transparent: true,
        opacity: 0.7,
        side: THREE.DoubleSide
    });
    const agua = new THREE.Mesh(geometryAgua, materialAgua);
    agua.scale.y = 0.01;
    agua.position.y = -0.75 + (0.01 / 2);
    lavadoraGrupo.add(agua);

    return { lavadoraGrupo, tambor, agua };
}

const { lavadoraGrupo, tambor, agua } = crearLavadora();
scene.add(lavadoraGrupo);

var simOutput = { Tiempo_Lavado: 0, Cantidad_Detergente: 0, Cantidad_Agua: 0 };
var velocidadGiro = 0; 

function actualizarSimulacion() {
    var suciedad_in = parseFloat(document.getElementById('sliderSuciedad').value);
    var ropa_in = parseFloat(document.getElementById('sliderRopa').value);
    var tejido_in = parseFloat(document.getElementById('sliderTejido').value);

    document.getElementById('valSuciedad').innerText = suciedad_in;
    document.getElementById('valRopa').innerText = ropa_in;
    document.getElementById('valTejido').innerText = tejido_in;

    if (suciedad_in === 0 && ropa_in === 0 && tejido_in === 0) {
        velocidadGiro = 0; 
        agua.scale.y = 0.01;
        agua.position.y = -0.75 + (0.01 / 2);
        
        document.getElementById('resTiempo').innerText = "0.0";
        document.getElementById('resDetergente').innerText = "0.0";
        document.getElementById('resAgua').innerText = "0.0";
        return; 
    }

    simOutput = calcularSalidas(suciedad_in, ropa_in, tejido_in);

    let aguaNormalizada = (simOutput.Cantidad_Agua - 10) / (50 - 10);
    let alturaMaxAgua = 2.5;
    let alturaMinAgua = 0.01;
    let alturaAguaObjetivo = alturaMinAgua + (aguaNormalizada * (alturaMaxAgua - alturaMinAgua));
    
    agua.scale.y = alturaAguaObjetivo;
    agua.position.y = -0.75 + (alturaAguaObjetivo / 2);
    document.getElementById('resAgua').innerText = simOutput.Cantidad_Agua.toFixed(1);

    if (suciedad_in === 0 && tejido_in === 0) {
        velocidadGiro = 0;
        document.getElementById('resTiempo').innerText = "0.0";
        document.getElementById('resDetergente').innerText = "0.0";
    } else {
        velocidadGiro = VELOCIDAD_GIRO; 
        
        document.getElementById('resTiempo').innerText = simOutput.Tiempo_Lavado.toFixed(1);
        document.getElementById('resDetergente').innerText = simOutput.Cantidad_Detergente.toFixed(1);
    }
}

document.getElementById('sliderSuciedad').addEventListener('input', actualizarSimulacion);
document.getElementById('sliderRopa').addEventListener('input', actualizarSimulacion);
document.getElementById('sliderTejido').addEventListener('input', actualizarSimulacion);

function animate() {
    requestAnimationFrame(animate);

    tambor.rotation.y += velocidadGiro;
    
    controls.update();
    renderer.render(scene, camera);
}

actualizarSimulacion();
animate();