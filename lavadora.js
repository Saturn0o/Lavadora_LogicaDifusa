// Archivo: lavadora.js
// Esta función asume que THREE ya fue cargado globalmente (desde index.html)

function crearLavadora() {
    // --- 3. MODELOS 3D (ACTORES) ---
    const lavadoraGrupo = new THREE.Group();

    // Cuerpo principal (la caja gris transparente)
    const geometryCaja = new THREE.BoxGeometry(3, 4, 3);
    const materialCaja = new THREE.MeshStandardMaterial({
        color: 0xcccccc,
        transparent: true,
        opacity: 0.3
    });
    const cuerpoLavadora = new THREE.Mesh(geometryCaja, materialCaja);
    cuerpoLavadora.position.y = 0.5;
    lavadoraGrupo.add(cuerpoLavadora);

    // Base de la lavadora
    const geometryBase = new THREE.BoxGeometry(3.1, 0.5, 3.1);
    const materialBase = new THREE.MeshStandardMaterial({ color: 0x444444 });
    const baseLavadora = new THREE.Mesh(geometryBase, materialBase);
    baseLavadora.position.y = -1.75;
    lavadoraGrupo.add(baseLavadora);

    // Tapa superior de la lavadora
    const geometryTapa = new THREE.BoxGeometry(3.1, 0.2, 3.1);
    const materialTapa = new THREE.MeshStandardMaterial({ color: 0x444444 });
    const tapaLavadora = new THREE.Mesh(geometryTapa, materialTapa);
    tapaLavadora.position.y = 2.4;
    lavadoraGrupo.add(tapaLavadora);

    // Panel de control
    const geometryPanel = new THREE.BoxGeometry(2.5, 0.5, 0.1);
    const materialPanel = new THREE.MeshStandardMaterial({ color: 0x666666, roughness: 0.5 });
    const panelControl = new THREE.Mesh(geometryPanel, materialPanel);
    panelControl.position.set(0, 2.7, 1.5);
    lavadoraGrupo.add(panelControl);

    // El tambor (vertical)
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

    // Agua en 3D (CILINDRO)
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

    // Devolvemos las piezas que necesitamos controlar
    return { lavadoraGrupo, tambor, agua };
}