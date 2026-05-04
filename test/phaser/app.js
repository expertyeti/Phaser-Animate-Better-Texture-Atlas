// --- LÓGICA DE PHASER 3 ---
let game = null;

class TestScene extends Phaser.Scene {
    constructor() { super('TestScene'); }
    
    preload() {
        const urls = this.registry.get('urls');
        
        // ESCUDO: Si Phaser arranca antes de inyectar las URLs, abortamos este preload
        // y esperamos al scene.restart()
        if (!urls) return; 

        this.currentKey = 'bta_' + Date.now();
        // API NATIVA: Carga manual especificando las 3 URLs
        this.load.BTA(this.currentKey, urls.png, urls.sm, urls.anim);
    }

    create() {
        const urls = this.registry.get('urls');
        if (!urls || !this.currentKey) return; // Evita crear el personaje si no hay texturas

        // API NATIVA: Creación del GameObject
        this.player = this.add.BTA(0, 0, this.currentKey);

        // Definimos cómo Phaser reproduce y centra la animación (Llamado desde index.html)
        window.phaserPlay = (animName) => {
            if (!this.player || !this.player.active) return;
            this.player.playAnim(animName);

            // Centrado automático usando matemática nativa de WebMaps
            const animData = this.player.animations.find(a => a.name === animName);
            const bounds = WebMaps.computeBounds(this.player.atlas, animData);

            if (bounds) {
                const gameW = this.scale.width;
                const gameH = this.scale.height;

                this.player.setX((gameW / 2) - (bounds.minX + (bounds.width / 2)));
                this.player.setY((gameH / 2) - (bounds.minY + (bounds.height / 2)));

                const scaleX = gameW / (bounds.width + 50);
                const scaleY = gameH / (bounds.height + 50);
                this.cameras.main.setZoom(Math.min(1, Math.min(scaleX, scaleY)));
            }
        };

        // Si hay animaciones, le decimos a la UI que actualice el Dropdown y reproducimos la primera
        if (this.player.labelNames.length > 0) {
            window.onAssetsLoaded(this.player.labelNames);
            window.phaserPlay(this.player.labelNames[0]);
        }

        // Controles de cámara con el ratón
        this.input.on('pointermove', (p) => {
            if (!p.isDown) return;
            this.cameras.main.scrollX -= (p.x - p.prevPosition.x) / this.cameras.main.zoom;
            this.cameras.main.scrollY -= (p.y - p.prevPosition.y) / this.cameras.main.zoom;
        });
        this.input.on('wheel', (p, go, dx, dy, dz) => {
            this.cameras.main.zoom = Phaser.Math.Clamp(this.cameras.main.zoom - dy * 0.001, 0.1, 5);
        });
    }
}

// Expone el método de carga a window para que index.html lo llame
window.phaserLoad = (urls) => {
    if (!game) {
        game = new Phaser.Game({
            type: Phaser.WEBGL, width: 800, height: 600, parent: 'phaser-container',
            backgroundColor: '#1a1a1a', scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
            scene: TestScene
        });
        game.events.once('ready', () => {
            const scene = game.scene.getScene('TestScene');
            scene.registry.set('urls', urls);
            scene.scene.restart();
        });
    } else {
        const scene = game.scene.getScene('TestScene');
        scene.cameras.main.setScroll(0, 0); scene.cameras.main.setZoom(1);
        scene.registry.set('urls', urls);
        scene.scene.restart();
    }
};