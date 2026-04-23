const bgCanvas = document.getElementById('bg-canvas');
const bgCtx = bgCanvas.getContext('2d');
const fgCanvas = document.getElementById('fg-canvas');
const fgCtx = fgCanvas.getContext('2d');
const flowerCanvas = document.getElementById('flower-canvas');
const ctx = flowerCanvas.getContext('2d');
const startBtn = document.getElementById('startBtn');

let w, h;
let particles = [];
let stars = [];
let bokeh = [];
let petals = [];
let frame = 0;
let isBlooming = false;
const numPetals = 220; // Hyper-realistic dense velvet rose
const goldenAngle = 137.5;

let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let currentRotX = 0;
let currentRotY = 0;

function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    bgCanvas.width = fgCanvas.width = flowerCanvas.width = w;
    bgCanvas.height = fgCanvas.height = flowerCanvas.height = h;
}
window.addEventListener('resize', resize);
resize();

// Parallax listeners
window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});
window.addEventListener('touchmove', (e) => {
    mouseX = e.touches[0].clientX;
    mouseY = e.touches[0].clientY;
});

// Setup background dense stars
for (let i = 0; i < 350; i++) {
    stars.push({
        x: Math.random() * w, 
        y: Math.random() * h,
        radius: Math.random() * 1.5,
        alpha: Math.random(),
        speed: (Math.random() - 0.5) * 0.02
    });
}

// Setup foreground bokeh for 5D Depth of Field
for (let i = 0; i < 40; i++) {
    bokeh.push({
        x: Math.random() * w,
        y: Math.random() * h + h,
        radius: Math.random() * 25 + 10,
        alpha: Math.random() * 0.3 + 0.05,
        speed: Math.random() * 1.5 + 0.5,
        color: Math.random() > 0.4 ? '#ff1a66' : '#ffffff'
    });
}

class Petal {
    constructor(index) {
        this.index = index;
        this.angle = index * goldenAngle * (Math.PI / 180);
        this.radius = 0;
        
        const normalizedIndex = index / numPetals; 
        
        // Much wider base for ultra dense rose
        this.targetRadius = 12 + Math.pow(index, 1.45) * 1.1;
        
        const maxR = Math.min(w, h) * 0.48;
        if (this.targetRadius > maxR) this.targetRadius = maxR;
        
        // Deep velvet red transitioning to pure passionate deep red
        // Angelic but deeply romantic dark blood reds
        const hVal = 345 + normalizedIndex * 15; 
        const sVal = 95 - normalizedIndex * 5; 
        const lVal = 20 + normalizedIndex * 35; // Very dark inner, lush outer
        
        this.baseColor = `hsl(${hVal}, ${sVal}%, ${lVal}%)`;
        this.specularColor = `hsl(${hVal}, 100%, ${lVal + 30}%)`;
        this.edgeColor = `hsl(${hVal}, ${sVal}%, ${Math.max(10, lVal - 15)}%)`;
        
        this.alpha = 0;
        this.delay = (numPetals - index) * 2; // Blooming timing
    }
    
    grow(f) {
        if (f > this.delay) {
            const diff = this.targetRadius - this.radius;
            // Spring physics
            this.radius += diff * 0.045;
            
            if (this.alpha < 1) {
                this.alpha += 0.02;
            }
        }
    }
    
    draw() {
        if (this.alpha <= 0) return;
        
        ctx.save();
        ctx.translate(w/2, h/2);
        ctx.rotate(this.angle);
        
        ctx.beginPath();
        ctx.moveTo(0, 0);
        
        const width = this.radius * 0.85; // Wider petals
        const ctrl1X = this.radius * 0.45;
        const ctrl1Y = -width * 0.85;
        const ctrl2X = this.radius * 0.85;
        const ctrl2Y = -width * 0.65;
        
        ctx.bezierCurveTo(ctrl1X, ctrl1Y, ctrl2X, ctrl2Y, this.radius, 0);
        ctx.bezierCurveTo(ctrl2X, -ctrl2Y, ctrl1X, -ctrl1Y, 0, 0);
        
        // 5D Velvet texture gradient!
        // A complex gradient that simulates a curved velvety surface reflecting light
        const grd = ctx.createRadialGradient(
            this.radius * 0.25, 0, 0,
            this.radius * 0.6, 0, this.radius
        );
        grd.addColorStop(0, 'rgba(5, 0, 2, 0.95)'); // Deep inner shadow core
        grd.addColorStop(0.35, this.baseColor);      // Main lush color
        grd.addColorStop(0.75, this.specularColor);  // Velvet shine reflecting light
        grd.addColorStop(1, this.edgeColor);         // Curled dark outer edge
        
        ctx.fillStyle = grd;
        ctx.globalAlpha = Math.min(1, this.alpha);
        
        // Deep 3D shadows to pop each petal
        ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
        ctx.shadowBlur = 25;
        ctx.shadowOffsetX = 4;
        ctx.shadowOffsetY = 6;
        
        ctx.fill();
        
        // Specular rim light (gives the petal a realistic 3D lip)
        ctx.strokeStyle = 'rgba(255, 120, 160, 0.25)';
        ctx.lineWidth = 1.2;
        ctx.globalCompositeOperation = 'screen';
        ctx.stroke();
        
        ctx.restore();
    }
}

class GlowingParticle {
    constructor() {
        this.x = w / 2 + (Math.random() - 0.5) * 60;
        this.y = h / 2 + (Math.random() - 0.5) * 60;
        this.angle = Math.random() * Math.PI * 2;
        this.speed = Math.random() * 5 + 1.5;
        this.radius = Math.random() * 2.5 + 1;
        this.life = 1;
        this.decay = Math.random() * 0.02 + 0.01;
        this.color = Math.random() > 0.5 ? '#ff1a66' : '#ffffff';
    }
    update() {
        this.x += Math.cos(this.angle) * this.speed;
        this.y += Math.sin(this.angle) * this.speed;
        this.life -= this.decay;
        this.angle += (Math.random() - 0.5) * 0.2;
    }
    draw() {
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.life);
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 15;
        ctx.globalCompositeOperation = 'screen'; // Intense magic glow
        ctx.fill();
        ctx.restore();
    }
}

function initFlower() {
    petals = [];
    for (let i = 0; i < numPetals; i++) {
        petals.push(new Petal(i));
    }
}

function drawBackground() {
    bgCtx.clearRect(0, 0, w, h);
    stars.forEach(star => {
        star.alpha += star.speed;
        if (star.alpha <= 0.02 || star.alpha >= 1) star.speed *= -1;
        
        bgCtx.globalAlpha = Math.max(0, Math.min(1, star.alpha));
        bgCtx.fillStyle = '#fff';
        bgCtx.beginPath();
        bgCtx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        bgCtx.fill();
    });
}

function drawForeground() {
    fgCtx.clearRect(0, 0, w, h);
    bokeh.forEach(b => {
        b.y -= b.speed;
        b.x += Math.sin(b.y * 0.005) * 0.5; // gentle sway
        if (b.y < -b.radius) {
            b.y = h + b.radius;
            b.x = Math.random() * w;
        }
        
        fgCtx.globalAlpha = b.alpha;
        fgCtx.fillStyle = b.color;
        fgCtx.beginPath();
        fgCtx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        // Blend mode screen for bokeh effect
        fgCtx.globalCompositeOperation = 'screen';
        fgCtx.fill();
    });
    fgCtx.globalCompositeOperation = 'source-over'; // reset
}

function animate() {
    drawBackground();
    drawForeground();
    
    // Living 5D Parallax mapping Mouse + Auto Breathing
    const autoPanX = Math.sin(Date.now() * 0.0008) * 8;
    const autoPanY = Math.cos(Date.now() * 0.0012) * 8;
    // Heartbeat subtle pulsing scale
    const autoScale = 1.05 + Math.sin(Date.now() * 0.002) * 0.03; 
    
    // Calculate 3D tilt based on mouse position
    const targetX = ((mouseY / h) - 0.5) * -50 + autoPanY; // -25 to 25 deg tilt
    const targetY = ((mouseX / w) - 0.5) * 50 + autoPanX;
    
    currentRotX += (targetX - currentRotX) * 0.06;
    currentRotY += (targetY - currentRotY) * 0.06;
    
    flowerCanvas.style.transform = `rotateX(${currentRotX}deg) rotateY(${currentRotY}deg) scale(${autoScale})`;

    ctx.clearRect(0, 0, w, h);
    
    if (isBlooming) {
        frame++;
        
        for (let i = petals.length - 1; i >= 0; i--) {
            petals[i].grow(frame);
            petals[i].draw();
        }
        
        // Massive magic burst
        if (frame > 50 && frame < 350 && Math.random() < 0.6) {
            particles.push(new GlowingParticle());
            particles.push(new GlowingParticle());
        }
        // Continuous ambient magic
        if (frame >= 350 && Math.random() < 0.06) {
            particles.push(new GlowingParticle());
        }
    }
    
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].draw();
        if (particles[i].life <= 0) particles.splice(i, 1);
    }
    
    requestAnimationFrame(animate);
}

function showMessages() {
    const messages = [
        document.getElementById('message1'),
        document.getElementById('message2'),
        document.getElementById('message3'),
        document.getElementById('message4')
    ];
    
    let delay = 1500;
    
    messages.forEach((msg, index) => {
        setTimeout(() => {
            if (index > 0) {
                messages[index-1].classList.remove('show');
            }
            msg.classList.add('show');
            
            if (index < messages.length - 1) {
                setTimeout(() => {
                    msg.classList.remove('show');
                }, 4500); 
            }
        }, delay);
        
        delay += 6000;
    });
}

animate();

startBtn.addEventListener('click', () => {
    startBtn.style.opacity = '0';
    setTimeout(() => {
        startBtn.style.display = 'none';
        initFlower();
        isBlooming = true;
        frame = 0;
        showMessages();
    }, 1500);
});
