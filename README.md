
# Phaser Animate Better Texture Atlas (WebMaps)

![WebGL vs Canvas Comparison](docs/image.png)

Este plugin te permite cargar, reproducir y manipular animaciones exportadas desde Adobe Animate (formato Better Texture Atlas / BTA) tanto de forma nativa en **Phaser 3 (WebGL/Canvas)** como en **Canvas 2D HTML5 Nativo**.

---

## 📦 1. Instalación (NPM / Módulos)

Primero, instala el paquete desde el repositorio (o carpeta local):

```bash
npm install [https://github.com/expertyeti/Phaser-Animate-Better-Texture-Atlas.git](https://github.com/expertyeti/Phaser-Animate-Better-Texture-Atlas.git)
```

---

## 🚀 2. Uso con Phaser 3 (NPM / ESM)

El plugin se integra de manera fluida con el ecosistema de Phaser extendiendo los métodos `this.load` y `this.add`.

### Configuración e Inicialización

En tu archivo principal (ej. `main.js`), importa el plugin y regístralo para habilitar las funciones nativas `this.load.BTA` y `this.add.BTA`:

```javascript
import Phaser from 'phaser';
import WebMaps from 'phaser-bta-webmaps'; // O la ruta local a tu plugin

// Registra las funciones this.load.BTA y this.add.BTA en Phaser
WebMaps.registerPhaser(Phaser);

const config = {
    type: Phaser.WEBGL, // Funciona en WEBGL y CANVAS
    parent: 'app',
    scene: {
        preload: preload,
        create: create
    }
};

new Phaser.Game(config);

function preload() {
    // Carga automática: busca spritemap1.png, spritemap1.json y Animation.json en la ruta
    this.load.BTA('kid', 'assets/kid');
    
    // Alternativa de carga manual:
    // this.load.BTA('kid', 'assets/kid/imagen.png', 'assets/kid/map.json', 'assets/kid/anim.json');
}

function create() {
    // Instanciación nativa de Phaser
    const kid = this.add.BTA(400, 300, 'kid');
    
    // Reproducir una animación por su nombre
    kid.playAnim('idle');
    
    // --- Opciones adicionales de la API del GameObject ---
    // kid.loop = false; // Reproducir una sola vez
    // kid.onComplete = (animName) => console.log(animName + ' terminó!');
    // kid.stopAnim();
    // kid.pauseAnim();
    // kid.resumeAnim();
    // kid.gotoFrame(5); // Ir a un cuadro específico
}
```

---

## 🌐 3. Uso mediante CDN (Universal)

Este método es ideal para prototipado rápido o proyectos que no utilizan empaquetadores de módulos (bundlers). Solo necesitas incluir los scripts en tu HTML.

Apunta directamente a la rama `main` para asegurar que tienes las últimas actualizaciones:

```html
<script src="[https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js](https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js)"></script>

<script src="[https://cdn.jsdelivr.net/gh/expertyeti/Phaser-Animate-Better-Texture-Atlas@main/dist/webmaps.umd.js](https://cdn.jsdelivr.net/gh/expertyeti/Phaser-Animate-Better-Texture-Atlas@main/dist/webmaps.umd.js)"></script>

<script>
    // Si usas CDN, 'WebMaps' se expone globalmente. 
    // Además, se intenta auto-registrar en Phaser automáticamente.
    
    const config = {
        type: Phaser.WEBGL,
        scene: {
            preload: function() {
                this.load.BTA('character', 'assets/character');
            },
            create: function() {
                const char = this.add.BTA(200, 200, 'character');
                char.playAnim('walk');
            }
        }
    };
    new Phaser.Game(config);
</script>
```

---

## 🎨 4. Uso en Canvas Nativo (Vanilla JS)

El motor de renderizado del plugin es independiente de Phaser, lo que significa que puedes usarlo puramente con código nativo de HTML5 para dibujar directamente en contextos de Canvas 2D.

### Implementación Vanilla:

```html
<canvas id="myCanvas" width="800" height="600"></canvas>

<script type="module">
    import WebMaps from './plugin/webmaps.js'; // Ruta a tu archivo webmaps.js

    async function init() {
        const canvas = document.getElementById('myCanvas');
        
        // 1. Cargar directamente los archivos BTA
        const atlas = await WebMaps.load(
            'assets/kid/spritemap1.png', 
            'assets/kid/spritemap1.json', 
            'assets/kid/Animation.json'
        );

        // 2. Extraer las animaciones disponibles
        const animations = WebMaps.getAnimations(atlas);
        const idleAnim = animations.find(a => a.name === 'idle');

        let currentFrame = 0;

        // 3. Bucle de renderizado nativo
        function loop() {
            // Renderiza el cuadro actual en el Canvas proporcionado
            WebMaps.renderFrame(atlas, idleAnim, currentFrame, canvas, {
                clear: true, // Limpia el canvas antes de dibujar
                tx: canvas.width / 2, // Translación en X
                ty: canvas.height / 2 // Translación en Y
            });

            currentFrame++;
            if (currentFrame >= idleAnim.duration) {
                currentFrame = 0; // Loop manual
            }

            // Ejecuta el render a ~24/60fps según necesites
            setTimeout(() => requestAnimationFrame(loop), 1000 / WebMaps.getFps(atlas));
        }

        loop();
    }

    init();
</script>
```

---

## 💡 ¿Cómo Funciona Bajo el Capó?

1. **Parser (`parser.js`)**: Lee el archivo PNG, el spritemap y la animación JSON exportada por Animate CC y los estructura en un objeto `atlas` procesable. Resuelve los símbolos (`symbolMap`) y sus líneas de tiempo.
2. **Renderer (`renderer.js` / `core.js`)**: Toma el objeto atlas y dibuja cuadro a cuadro sobre un contexto `CanvasRenderingContext2D`, aplicando matrices de transformación (translación, rotación), opacidades, máscaras de recorte (`Clp`) y efectos visuales (`filters`).
3. **Integración Phaser (`phaser-plugin.js`)**: Envuelve el motor de renderizado en un **Custom GameObject** (`BTAGameObject`) que hereda de `Phaser.GameObjects.Image`. Dibuja la animación en una textura dinámica en memoria interna (`textures.createCanvas`) permitiendo que Phaser lo renderice a gran rendimiento dentro de su pipeline nativo WebGL/Canvas sin perder la compatibilidad visual de BTA.
