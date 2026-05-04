

# 📘 Integration Guide: Phaser Animate BTA

This engine allows you to render Adobe Animate **Bitmap Texture Atlas (BTA)** animations natively in Phaser 3. Its main advantage is maintaining full support for clipping masks and blur filters.

## 📊 WebGL vs Canvas Comparison

Below is a visual comparison of how the engine handles rendering across different contexts:

![WebGL vs Canvas Comparison](docs/image.png)

## ✨ Main Features

* **Native Integration:** The created object inherits from `Phaser.GameObjects.Image`, granting you access to all native Phaser properties in addition to the engine's specific methods.
* **Clipping Layers (`Clp` / `Clpb`):** Automatically processed and efficiently rendered using hidden Canvas buffers.
* **Blur Filters (`BLF`):** Applied individually per layer using the native `ctx.filter` property. This ensures that the blur only affects the intended parts, not the entire character.

---

## 📦 1. Installation and Usage in Vite (NPM)

Follow these steps if you are building your **Genesis Engine** using a modern development environment like Vite.

### Installation
First, install the package from your repository (or local folder):
```bash
npm install https://github.com/expertyeti/Phaser-Animate-Better-Texture-Atlas.git
```

### Configuration and Initialization
In your main entry file (e.g., `main.js`), import the plugin and register it to enable the native `this.load.BTA` and `this.add.BTA` functions:

```javascript
import Phaser from 'phaser';
import WebMaps from 'phaser-bta-webmaps';

// Register the native this.load.BTA and this.add.BTA functions
WebMaps.registerPhaser(Phaser);

const config = {
    type: Phaser.WEBGL,
    parent: 'app',
    scene: {
        preload: preload,
        create: create
    }
};

new Phaser.Game(config);

function preload() {
    // Automatic loading (looks for spritemap1.png, spritemap1.json, and Animation.json)
    this.load.BTA('kid', 'assets/kid');
}

function create() {
    // Native instantiation
    const kid = this.add.BTA(400, 300, 'kid');
    kid.playAnim('idle');
}
```

---

## 🌐 2. CDN Usage (Universal)

This method is ideal for quick prototyping or projects that do not use module bundlers or build tools. You just need to include the scripts in your HTML.

### Required Scripts
Point directly to the `main` branch to ensure you get the latest updates:

```html
<script src="https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js"></script>

<script src="https://cdn.jsdelivr.net/gh/expertyeti/Phaser-Animate-Better-Texture-Atlas@main/dist/webmaps.umd.js"></script>
```

### Implementation
The plugin registers itself automatically if it detects `Phaser` in the `window` object, but you can also ensure registration manually like this:

```html
<script>
    // Manual registration for safety
    WebMaps.registerPhaser(Phaser);

    class MyScene extends Phaser.Scene {
        preload() {
            // Manual loading of the 3 required files
            this.load.BTA(
                'character', 
                'assets/sheet.png', 
                'assets/spritemap.json', 
                'assets/Animation.json'
            );
        }

        create() {
            // Create the object in the scene
            this.player = this.add.BTA(400, 300, 'character');
            
            // Play animation
            this.player.playAnim('walk');
            
            // Use inherited native Phaser methods
            this.player.setScale(1.5).setFlipX(true);
        }
    }
</script>
```

---

## 🎛️ 3. Native Control API

You have access to the following engine-specific functions to manipulate your animations:

| Method / Property | Description |
| :--- | :--- |
| **`playAnim(name, force)`** | Plays an animation. Use `force: true` to restart it if it is already active. |
| **`stopAnim()`** | Stops the current animation. |
| **`pauseAnim()`** | Pauses frame advancement. |
| **`gotoFrame(index)`** | Jumps to a specific frame within the current animation. |
| **`currentAnimation`** | Property that returns the name of the currently active animation. |
| **`labelNames`** | Array containing all detected animation names. |