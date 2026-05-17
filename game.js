// --- 1. INITIALIZE THREE.JS SCENE ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a1a2e);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 3, 6);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Lighting setup
const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
dirLight.position.set(5, 10, 5);
scene.add(dirLight);

// --- 2. CREATE STAGE ---
const stageGeo = new THREE.BoxGeometry(16, 0.5, 4);
const stageMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
const stage = new THREE.Mesh(stageGeo, stageMat);
stage.position.y = -0.25;
scene.add(stage);

// --- 3. CREATE FIGHTERS ---

// Player 1: Built out of code shapes so it never fails to load!
const player1 = new THREE.Group();
player1.position.set(-2, 0, 0);
scene.add(player1);

// Blue Robot Body Parts
const bodyGeo = new THREE.BoxGeometry(0.8, 1.0, 0.6);
const blueMat = new THREE.MeshStandardMaterial({ color: 0x00a8ff, roughness: 0.4 });
const body = new THREE.Mesh(bodyGeo, blueMat);
body.position.y = 0.9;
player1.add(body);

const headGeo = new THREE.BoxGeometry(0.5, 0.5, 0.5);
const headMat = new THREE.MeshStandardMaterial({ color: 0xfbc531 }); // Gold Head
const head = new THREE.Mesh(headGeo, headMat);
head.position.y = 1.65;
player1.add(head);

const armGeo = new THREE.BoxGeometry(0.2, 0.7, 0.2);
const arm = new THREE.Mesh(armGeo, blueMat);
arm.position.set(0.5, 0.9, 0); // Right arm sticking out slightly
player1.add(arm);


// Player 2 / Target Dummy (Red Box)
const enemyGeo = new THREE.BoxGeometry(0.8, 1.8, 0.8);
const enemyMat = new THREE.MeshStandardMaterial({ color: 0xe84118 });
const player2 = new THREE.Mesh(enemyGeo, enemyMat);
player2.position.set(2, 0.9, 0);
scene.add(player2);

// --- 4. GAME STATE ---
let p1Health = 100;
let p2Health = 100;
let p1VelocityX = 0;
const speed = 0.08;

// --- 5. CONTROLS ---
window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a') p1VelocityX = -speed;
    if (e.key === 'ArrowRight' || e.key === 'd') p1VelocityX = speed;
    if (e.key === 'f' || e.key === ' ') attack();
});
window.addEventListener('keyup', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(e.key)) p1VelocityX = 0;
});

document.getElementById('btn-left').addEventListener('touchstart', () => p1VelocityX = -speed);
document.getElementById('btn-left').addEventListener('touchend', () => p1VelocityX = 0);
document.getElementById('btn-right').addEventListener('touchstart', () => p1VelocityX = speed);
document.getElementById('btn-right').addEventListener('touchend', () => p1VelocityX = 0);
document.getElementById('btn-attack').addEventListener('touchstart', attack);

// --- 6. COMBAT LOGIC ---
function attack() {
    // Attack animation: quick lunge and arm swing
    player1.position.x += 0.3;
    arm.rotation.z = -Math.PI / 3; // Swing arm forward
    
    const distance = player1.position.distanceTo(player2.position);
    if (distance < 1.4) {
        p2Health -= 10;
        if (p2Health < 0) p2Health = 0;
        document.getElementById('p2-health').style.width = p2Health + '%';
        player2.position.x += 0.4; // Knockback
        if (p2Health === 0) alert("Player 1 Wins!");
    }
    
    // Reset position and arm after hit
    setTimeout(() => { 
        player1.position.x -= 0.3; 
        arm.rotation.z = 0;
    }, 120);
}

// --- 7. MAIN GAME LOOP ---
function animate() {
    requestAnimationFrame(animate);
    
    player1.position.x += p1VelocityX;
    player1.position.x = Math.max(-7.5, Math.min(7.5, player1.position.x));
    
    // Smooth camera tracking
    camera.position.x = (player1.position.x + player2.position.x) / 2;
    
    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
