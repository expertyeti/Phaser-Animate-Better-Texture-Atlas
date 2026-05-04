// --- LÓGICA DE CANVAS 2D NATIVO ---
const canvas = document.getElementById('raw-canvas');
let atlas = null;
let animations = [];
let currentAnim = null;
let frame = 0, acc = 0, lastTime = 0;

let camX = 400, camY = 300, scale = 1;
let isDragging = false;

// Controles de ratón para el Canvas
canvas.addEventListener('mousedown', () => isDragging = true);
window.addEventListener('mouseup', () => isDragging = false);
window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    camX += e.movementX;
    camY += e.movementY;
});
canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    scale = Math.max(0.1, scale - e.deltaY * 0.001);
});

// Bucle de renderizado
function renderLoop(time) {
    requestAnimationFrame(renderLoop);
    if (!lastTime) lastTime = time;
    const delta = time - lastTime;
    lastTime = time;

    if (atlas && currentAnim) {
        acc += delta;
        const fd = 1000 / atlas.fps;
        while (acc >= fd) {
            acc -= fd;
            frame = (frame + 1) % currentAnim.duration;
        }
        
        const ctx = canvas.getContext('2d');
        ctx.setTransform(1,0,0,1,0,0);
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Aplicamos la cámara de Canvas
        ctx.translate(camX, camY);
        ctx.scale(scale, scale);
        ctx.translate(-camX, -camY);

        WebMaps.renderFrame(atlas, currentAnim, frame, canvas, { tx: camX, ty: camY, clear: false });
    }
}
requestAnimationFrame(renderLoop);

// Expone el método de cambio de animación a window para index.html
window.canvasPlay = (animName) => {
    currentAnim = animations.find(a => a.name === animName);
    frame = 0; acc = 0;
    
    const bounds = WebMaps.computeBounds(atlas, currentAnim);
    if (bounds) {
        camX = (canvas.width / 2) - (bounds.minX + (bounds.width / 2));
        camY = (canvas.height / 2) - (bounds.minY + (bounds.height / 2));
        
        const scaleX = canvas.width / (bounds.width + 50);
        const scaleY = canvas.height / (bounds.height + 50);
        scale = Math.min(1, Math.min(scaleX, scaleY));
    }
};

// Expone el método de carga a window
window.canvasLoad = async (urls) => {
    try {
        atlas = await WebMaps.load(urls.png, urls.sm, urls.anim);
        animations = WebMaps.getAnimations(atlas);

        if (animations.length > 0) {
            window.canvasPlay(animations[0].name);
        }
    } catch (e) {
        console.error("Canvas Load Error:", e);
    }
};