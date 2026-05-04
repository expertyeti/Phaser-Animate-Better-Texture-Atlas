
# WebMaps (Genesis Engine Edition)

Plugin de Phaser 3 para reproducir animaciones de **Adobe Animate Bitmap Texture Atlas (BTA)** — el formato que usan los assets de FNF / HaxeFlixel (PNG + `spritemap1.json` + `Animation.json`).

Esta versión ha sido optimizada para integrarse nativamente con el ciclo de vida de Phaser 3. Renderiza en WebGL a través de un `CanvasTexture` que se sube a la GPU cada frame. Sin dependencias aparte de Phaser.

## Instalación
```html
<script src="[https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js](https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js)"></script>
<script src="webmaps.js"></script>
```

`webmaps.js` se auto-registra en la instancia global de Phaser. Si por algún motivo cargas Phaser después, llama tú mismo:
```js
WebMaps.registerPhaser(Phaser);
```

## API (Phaser)

### 1. Cargar un atlas (Nuevo método simplificado)

Para evitar escribir las rutas de los 3 archivos repetidamente, ahora puedes usar el atajo `loadBTA`. 

En el `preload()` de tu escena, solo indica el ID y la carpeta donde están los assets:
```js
// Asume que la carpeta contiene: spritemap1.png, spritemap1.json y Animation.json
this.load.loadBTA('boyFriend', 'assets/images/characters/bf');
```

*(El método clásico `this.load.TextureAtlas(key, png, sm, anim)` sigue disponible para cargas avanzadas o desde URLs temporales).*

### 2. Crear el Personaje (Wrapper Integrado)

Se ha añadido la clase nativa `WebMaps.Character` que extiende el objeto BTA y automatiza el bucle de actualización. 

En `create()`:
```js
// Instanciar usando la clase envoltorio
this.player = new WebMaps.Character(this, 640, 360, 'boyFriend');
```

`(x, y)` es el centro (origen 0.5, 0.5 como cualquier `Image`).

### 3. Animaciones disponibles
```js
this.player.labelNames    // → ['Idle', 'Confirm', 'Fist Pump', ...]

if (this.player.labelNames.length > 0) {
  this.player.playAnim(this.player.labelNames[0]);
}
```

### 4. Reproducción
```js
this.player.playAnim('Idle');       // empieza una animación (loop por defecto)
this.player.playAnim('Idle', true); // el 2do parámetro fuerza el reinicio si ya estaba sonando
this.player.stopAnim();             // pausa en el frame actual

// Propiedades internas accesibles a través del wrapper:
this.player.sprite.fps = 24;        // velocidad de reproducción
this.player.sprite.loop = true;     // si false, dispara onComplete al terminar
this.player.sprite.onComplete = (animName) => console.log('Acabó', animName);

this.player.currentAnimation;       // string | null
this.player.sprite.currentFrame;    // número
this.player.sprite.totalFrames;     // duración de la anim actual
```

### 5. Bucle de actualización (¡Automático!)

**Ya no es necesario llamar a `update(time, delta)`** manualmente. La clase `WebMaps.Character` utiliza el método interno `preUpdate` de Phaser 3, por lo que el motor se encarga de avanzar los frames en segundo plano. Tu bloque `update()` queda libre para la lógica de tu juego.

### Como cualquier Image de Phaser

El wrapper expone los métodos nativos más comunes de Phaser:
```js
this.player.setScale(2);
this.player.setOrigin(0.5, 1);
this.player.setFlipX(true);
this.player.setAlpha(0.8);

// Para manipulaciones avanzadas (tweens, tintes, profundidad), 
// accede directamente al sprite interno:
this.player.sprite.setTint(0xff0000);
this.player.sprite.setDepth(10);
this.tweens.add({ targets: this.player.sprite, x: 800, duration: 1000 });
```

---

## Ejemplo completo

```html
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>WebMaps demo</title></head>
<body>
<script src="[https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js](https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js)"></script>
<script src="webmaps.js"></script>
<script>
class Demo extends Phaser.Scene {
  preload() {
    // Usando el atajo de carga nativo
    this.load.loadBTA('boyFriend', 'assets/bf_folder');
  }

  create() {
    // Instanciamos con la clase Wrapper para automatizar el bucle
    this.player = new WebMaps.Character(this, 640, 360, 'boyFriend');

    if (this.player.labelNames.length > 0) {
      this.player.playAnim(this.player.labelNames[0]);
    }

    // Cambia de anim al pulsar Espacio
    let i = 0;
    this.input.keyboard.on('keydown-SPACE', () => {
      i = (i + 1) % this.player.labelNames.length;
      this.player.playAnim(this.player.labelNames[i]);
    });
  }

  // ¡El método update() ya no necesita llamar a this.player.update()!
}

new Phaser.Game({
  type: Phaser.WEBGL,
  width: 1280,
  height: 720,
  backgroundColor: '#222',
  scene: Demo
});
</script>
</body>
</html>
```

---

## API sin Phaser (uso manual)

Si no usas Phaser, puedes invocar el renderizador directamente:
```js
// Carga (acepta URLs, File o Blob)
const atlas = await WebMaps.load(pngFile, smJsonFile, animJsonFile);

// Información
const anims = WebMaps.getAnimations(atlas);    // [{name, type, start, duration, ...}]
const fps   = WebMaps.getFps(atlas);
const total = WebMaps.getFrameCount(atlas, anims[0]);

// Rendering manual a un <canvas>
const bounds = WebMaps.computeBounds(atlas, anims[0]);
canvas.width  = bounds.width  + 16;
canvas.height = bounds.height + 16;
WebMaps.renderFrame(atlas, anims[0], 0, canvas, {
  tx: -bounds.minX + 8,
  ty: -bounds.minY + 8,
  backgroundColor: null,
});
```

## Detección automática de animaciones

`labelNames` se construye con esta heurística (en orden):

1. **Etiquetas en el timeline principal** — si el `Animation.json` tiene frames con `N` (label), cada label es una animación con su rango de frames.
2. **Spans contiguos en una capa única** — si solo hay una capa con instancias de símbolos y va alternando entre varios, cada bloque consecutivo es una animación (típico de assets BTA modernos sin labels).
3. **Símbolos referenciados (multi-capa)** — si hay varias capas en paralelo (cada una con su parte del cuerpo, etc.), cada símbolo distinto referenciado desde el timeline principal con ≥ 2 frames se expone como animación independiente.

Si nada de eso aplica (asset estático), `labelNames` queda vacío y reproduces la timeline completa con `playAnim(null)` o usando la API sin Phaser.

## Limitaciones conocidas

- Los modos de mezcla (`B` field en BTA) se mapean a `globalCompositeOperation` de Canvas2D. Los modos sin equivalente (`SUBTRACT`, etc.) caen a aproximaciones (`lighter`).
- Color transforms: solo el canal alfa se replica fielmente. Tintes y desplazamientos RGB requerirían un shader y no se implementan aquí.
- El render se hace a un Canvas2D y se sube a textura GPU una vez por frame — funciona perfectamente para personajes/anims típicas, pero si el atlas es enorme (>4K) puede haber overhead de upload.

## Licencia

MIT-equivalente — úsalo y modifícalo libremente.
