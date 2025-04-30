const sharp = require('sharp');
const fs = require('fs').promises;
const path = require('path');

const BACKGROUND_COLOR = '#0E2A3F';

const ICON_SIZES = {
    icon: 1024,
    adaptive: 1024,
    splash: 1242,
    favicon: 196
};

async function generateIcons() {
    const inputImage = './assets/logo-white.png';
    
    for (const [name, size] of Object.entries(ICON_SIZES)) {
        await sharp({
            create: {
                width: size,
                height: size,
                channels: 4,
                background: BACKGROUND_COLOR
            }
        })
        .composite([
            {
                input: inputImage,
                gravity: 'center',
                // לוגו בגודל 70% מהתמונה
                resize: {
                    width: Math.floor(size * 0.7),
                    height: Math.floor(size * 0.7),
                    fit: 'contain',
                    background: { r: 0, g: 0, b: 0, alpha: 0 }
                }
            }
        ])
        .png()
        .toFile(`./assets/${name === 'icon' ? 'icon.png' : 
                name === 'adaptive' ? 'adaptive-icon.png' : 
                name === 'splash' ? 'splash-icon.png' : 'favicon.png'}`);
    }
    
    console.log('Icons generated successfully!');
}

generateIcons().catch(console.error); 