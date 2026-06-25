// ==========================================
// 1. PARTICLE SYSTEM (BACKGROUND SNOW)
// ==========================================
const initParticles = () => {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let particles = [];
    const maxParticles = 80;

    const resizeCanvas = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class Particle {
        constructor() {
            this.reset();
            this.y = Math.random() * canvas.height; // start scattered
        }

        reset() {
            this.x = Math.random() * canvas.width;
            this.y = -10;
            this.size = Math.random() * 2.5 + 0.8;
            this.speedY = Math.random() * 0.8 + 0.3;
            this.speedX = Math.random() * 0.4 - 0.2;
            this.opacity = Math.random() * 0.5 + 0.2;
            this.angle = Math.random() * Math.PI * 2;
            this.spinSpeed = Math.random() * 0.02 - 0.01;
        }

        update() {
            this.y += this.speedY;
            this.angle += this.spinSpeed;
            this.x += this.speedX + Math.sin(this.angle) * 0.25;

            if (this.y > canvas.height + 10 || this.x < -10 || this.x > canvas.width + 10) {
                this.reset();
            }
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
            ctx.fill();
        }
    }

    for (let i = 0; i < maxParticles; i++) {
        particles.push(new Particle());
    }

    const animateParticles = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Soft blue radial gradient behind particles for depth
        const gradient = ctx.createRadialGradient(canvas.width / 2, canvas.height * 0.3, 10, canvas.width / 2, canvas.height * 0.3, canvas.width);
        gradient.addColorStop(0, '#101b33');
        gradient.addColorStop(1, '#050811');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animateParticles);
    };

    animateParticles();
};

// ==========================================
// 2. INTERACTIVE DIAGRAM (SVG ZONE SELECTOR)
// ==========================================
const initInteractiveDiagram = () => {
    const interactiveParts = document.querySelectorAll('.interactive-part');
    const infoPlaceholder = document.getElementById('info-placeholder');
    const infoContent = document.getElementById('info-content');
    const infoTag = document.getElementById('info-tag-text');
    const infoTitle = document.getElementById('info-title-text');
    const infoBody = document.getElementById('info-body-text');

    const zonesData = {
        'accumulation': {
            tag: 'Zona Superior',
            title: 'Zona de Acumulación',
            desc: `La zona de acumulación es la región más alta del glaciar, ubicada por encima de la <strong>Línea de Equilibrio (ELA)</strong>, donde la nieve que cae supera a la que se derrite. Las nevadas sucesivas compactan las capas inferiores en un proceso de tres etapas: <strong>nieve → firn → hielo glaciar</strong>. El firn es nieve granular envejecida de al menos un año; bajo presión continua sus granos se fusionan eliminando el aire y generando el característico hielo azul cristalino con una densidad de ~917 kg/m³.

            <br><br>🌡️ <strong>Temperatura:</strong> Entre -10°C y -30°C en invierno<br>
            ❄️ <strong>Acumulación anual:</strong> 1 a 10 metros de nieve equivalente<br>
            🔬 <strong>Proceso:</strong> La compactación tarda entre 25 y 100 años en convertir nieve en hielo`
        },
        'ablation': {
            tag: 'Zona Media / Inferior',
            title: 'Zona de Ablación',
            desc: `La zona de ablación se encuentra por debajo de la Línea de Equilibrio y es donde el glaciar pierde masa. Los mecanismos de pérdida son: <strong>fusión superficial</strong> (calor solar), <strong>sublimación</strong> (hielo a vapor sin pasar por líquido), <strong>fusión basal</strong> (calor geotérmico del suelo) y <strong>calving</strong> (desprendimiento de témpanos en agua).

            <br><br>🌡️ <strong>Temperatura superficial:</strong> Por encima de 0°C en verano<br>
            💧 <strong>Agua de fusión:</strong> Corre por la superficie como <em>torrentes supraglaciares</em><br>
            📉 <strong>Pérdida anual:</strong> El Perito Moreno pierde ~1,5 km³ de hielo por año`
        },
        'terminus': {
            tag: 'Frente Glaciar',
            title: 'Frente o Término del Glaciar',
            desc: `El frente glaciar es la "lengua" inferior del glaciar. En el <strong>Glaciar Perito Moreno</strong>, este frente mide <strong>5 km de ancho y 70 metros de altura</strong> sobre el nivel del Lago Argentino, siendo uno de los frentes glaciarios más imponentes del mundo accesible al público.

            <br><br>El fenómeno de <strong>calving</strong> (desprendimiento de témpanos) ocurre cuando el hielo supera su punto de ruptura. Los bloques pueden pesar miles de toneladas y caen con un estruendo ensordecedor al lago.

            <br><br>🧊 <strong>Dato clave:</strong> El Perito Moreno avanza 2 m/día pero también pierde masa por calving, manteniéndose en relativo equilibrio — algo muy poco común en la era del cambio climático.`
        },
        'crevasses': {
            tag: 'Dinámica de Superficie',
            title: 'Grietas (Crevasses)',
            desc: `Las crevasses son fracturas abiertas en la capa superficial frágil del glaciar, que pueden alcanzar hasta <strong>50 metros de profundidad</strong>. Se forman porque la parte superior del hielo (zona frágil) no puede deformarse plásticamente como el hielo profundo; cuando el glaciar acelera sobre una pendiente o curva, la tensión supera la resistencia del hielo y se fractura.

            <br><br>⚠️ <strong>Tipos principales:</strong><br>
            • <em>Grietas transversales:</em> perpendiculares al flujo, en zonas de aceleración<br>
            • <em>Grietas marginales:</em> en los bordes laterales por fricción con las paredes del valle<br>
            • <em>Serac:</em> bloques de hielo inestables entre grietas cruzadas, extremadamente peligrosos`
        },
        'water': {
            tag: 'Medio Acuático',
            title: 'Lago Argentino',
            desc: `El <strong>Lago Argentino</strong> es el cuerpo de agua que recibe el frente del Glaciar Perito Moreno. Con 1.415 km², es el lago de agua dulce más grande de Argentina. Su color turquesa característico se debe a las partículas de <strong>harina glaciar</strong> (roca molida finísima por la erosión del hielo) suspendidas en el agua.

            <br><br>El lago juega un rol crítico en el fenómeno de ruptura del Perito Moreno: cuando el glaciar avanza y toca la Península de Magallanes, <strong>divide al lago en dos sectores</strong> (Rico y Canal de los Témpanos). La diferencia de nivel entre ambos sectores crea presión hidrostática que eventualmente rompe el puente de hielo.

            <br><br>🌊 <strong>Temperatura del agua:</strong> 4°C a 8°C<br>
            📏 <strong>Profundidad máxima:</strong> 500 metros`
        },
        'bedrock': {
            tag: 'Geología Subglaciar',
            title: 'Lecho Rocoso (Bedrock)',
            desc: `El lecho rocoso es la base sobre la cual se desliza el glaciar. El movimiento glaciar erosiona la roca mediante dos procesos: <strong>abrasión</strong> (el hielo actúa como lija con fragmentos de roca incrustados) y <strong>arranque glaciar</strong> (el hielo se congela en fracturas y arranca bloques enteros).

            <br><br>Este proceso tallado a lo largo de miles de años forma los característicos <strong>valles en "U"</strong> glaciares, muy diferentes a los valles en "V" formados por ríos. También crea estrías en la roca que indican la dirección del flujo glaciar antiguo.

            <br><br>🪨 <strong>Roca base del Perito Moreno:</strong> Granito patagónico, de ~100 millones de años<br>
            ⚡ <strong>Dato:</strong> El hielo puede deslizarse sobre agua de fusión basal — como un trineo sobre hielo`
        }
    };

    interactiveParts.forEach(part => {
        part.addEventListener('click', (e) => {
            e.stopPropagation();
            
            // Remove active status from all
            interactiveParts.forEach(p => p.classList.remove('active'));

            // Set clicked active
            part.classList.add('active');

            // Retrieve data
            const partId = part.getAttribute('data-part');
            const data = zonesData[partId];

            if (data) {
                infoPlaceholder.style.display = 'none';
                infoContent.classList.add('active');
                
                infoTag.textContent = data.tag;
                infoTitle.textContent = data.title;
                infoBody.innerHTML = data.desc;
            }
        });
    });

    // Reset panel if clicking outside the SVG parts
    document.addEventListener('click', () => {
        interactiveParts.forEach(p => p.classList.remove('active'));
        infoContent.classList.remove('active');
        infoPlaceholder.style.display = 'flex';
    });
};

// ==========================================
// 3. GLACIER SIMULATOR (CANVAS DRAWING)
// ==========================================
const initSimulator = () => {
    const canvas = document.getElementById('glacier-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const container = canvas.parentElement;

    const tempSlider = document.getElementById('temp-slider');
    const snowSlider = document.getElementById('snow-slider');
    const miningSlider = document.getElementById('mining-slider');
    const tempVal = document.getElementById('temp-val');
    const snowVal = document.getElementById('snow-val');
    const miningVal = document.getElementById('mining-val');
    const massBalanceVal = document.getElementById('mass-balance-val');
    const behaviorVal = document.getElementById('behavior-val');

    let currentThick = Array(12).fill(0);
    let targetThick = Array(12).fill(0);
    let meltParticles = [];
    let clouds = [
        { x: 50, y: 40, size: 25 },
        { x: 180, y: 60, size: 35 },
        { x: 300, y: 35, size: 20 }
    ];

    const resize = () => {
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight || 350;
    };
    window.addEventListener('resize', resize);
    resize();

    // Map snow and mining indexes to words
    const snowWords = ['Muy Baja', 'Baja', 'Media', 'Alta', 'Extrema'];
    const miningWords = ['Ninguna', 'Moderada (Polvo)', 'Intensa (Hollín/Excavación)'];

    const updateSimulationLogic = () => {
        const temp = parseInt(tempSlider.value);
        const snow = parseInt(snowSlider.value);
        const mining = parseInt(miningSlider.value);

        tempVal.textContent = (temp > 0 ? '+' : '') + temp + '°C';
        snowVal.textContent = snowWords[snow - 1];
        miningVal.textContent = miningWords[mining];

        // Mass balance logic: snow feeds, temp and mining melt
        // Mining reduces albedo, accelerating melting
        const balance = snow - (temp * 0.35 + 3.0) - (mining * 0.85);
        
        if (balance > 0.4) {
            massBalanceVal.textContent = 'Positivo (+)';
            massBalanceVal.className = 'metric-val stable';
            behaviorVal.textContent = 'Avance Glaciar';
            behaviorVal.className = 'metric-val stable';
        } else if (balance < -0.4) {
            massBalanceVal.textContent = 'Negativo (-)';
            massBalanceVal.className = 'metric-val high';
            behaviorVal.textContent = mining > 1 ? 'Colapso / Retroceso' : 'Retroceso Rápido';
            behaviorVal.className = 'metric-val high';
        } else {
            massBalanceVal.textContent = 'Estable (~0)';
            massBalanceVal.className = 'metric-val low';
            behaviorVal.textContent = 'Equilibrio';
            behaviorVal.className = 'metric-val low';
        }

        // Calculate Target Ice thickness across 12 node points
        // Mining accelerates melting and directly reduces reach
        const reachFactor = Math.max(2, Math.min(11, 8 - (temp * 0.45) + (snow * 0.6) - (mining * 0.9)));

        for (let i = 0; i < 12; i++) {
            if (i > reachFactor) {
                targetThick[i] = 0;
            } else {
                // Thickness curve: thicker in the middle/upper
                // Mining thins out the glacier surface due to dust cover
                const baseThick = 45 + (snow * 12) - (temp * 5) - (mining * 10);
                const profile = Math.sin((i / reachFactor) * Math.PI) * baseThick;
                
                targetThick[i] = Math.max(3, profile);
            }
        }
    };

    // Listeners
    tempSlider.addEventListener('input', updateSimulationLogic);
    snowSlider.addEventListener('input', updateSimulationLogic);
    miningSlider.addEventListener('input', updateSimulationLogic);

    // Initial logic setup
    updateSimulationLogic();

    // Drawing loops
    const drawBedrock = () => {
        ctx.beginPath();
        ctx.moveTo(0, canvas.height * 0.35);
        ctx.lineTo(canvas.width * 0.2, canvas.height * 0.45);
        ctx.lineTo(canvas.width * 0.5, canvas.height * 0.65);
        ctx.lineTo(canvas.width * 0.8, canvas.height * 0.8);
        ctx.lineTo(canvas.width, canvas.height * 0.85);
        ctx.lineTo(canvas.width, canvas.height);
        ctx.lineTo(0, canvas.height);
        ctx.closePath();

        const rockGrad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        rockGrad.addColorStop(0, '#2d3748');
        rockGrad.addColorStop(1, '#1a202c');
        ctx.fillStyle = rockGrad;
        ctx.fill();
        ctx.strokeStyle = '#4a5568';
        ctx.lineWidth = 3;
        ctx.stroke();
    };

    const drawWater = () => {
        ctx.beginPath();
        ctx.moveTo(canvas.width * 0.72, canvas.height * 0.78);
        ctx.lineTo(canvas.width, canvas.height * 0.84);
        ctx.lineTo(canvas.width, canvas.height);
        ctx.lineTo(canvas.width * 0.72, canvas.height);
        ctx.closePath();

        const waterGrad = ctx.createLinearGradient(0, canvas.height * 0.75, 0, canvas.height);
        waterGrad.addColorStop(0, 'rgba(0, 191, 255, 0.7)');
        waterGrad.addColorStop(1, 'rgba(0, 102, 204, 0.9)');
        ctx.fillStyle = waterGrad;
        ctx.fill();
    };

    const drawGlacier = () => {
        // Easing interpolation for height node values
        for (let i = 0; i < 12; i++) {
            currentThick[i] += (targetThick[i] - currentThick[i]) * 0.05;
        }

        const getBedrockY = (x) => {
            const w = canvas.width;
            const h = canvas.height;
            if (x < w * 0.2) {
                return h * 0.35 + (x / (w * 0.2)) * (h * 0.1);
            } else if (x < w * 0.5) {
                return h * 0.45 + ((x - w * 0.2) / (w * 0.3)) * (h * 0.2);
            } else if (x < w * 0.8) {
                return h * 0.65 + ((x - w * 0.5) / (w * 0.3)) * (h * 0.15);
            } else {
                return h * 0.8 + ((x - w * 0.8) / (w * 0.2)) * (h * 0.05);
            }
        };

        // Trace ice shape
        ctx.beginPath();
        const startBedrockY = getBedrockY(0);
        ctx.moveTo(0, startBedrockY);

        let points = [];
        for (let i = 0; i < 12; i++) {
            const x = (i / 11) * canvas.width;
            const bedY = getBedrockY(x);
            const iceY = bedY - currentThick[i];
            points.push({ x, y: iceY, bedY });
            
            if (currentThick[i] > 1) {
                ctx.lineTo(x, iceY);
            }
        }

        for (let i = 11; i >= 0; i--) {
            if (currentThick[i] > 1) {
                const x = (i / 11) * canvas.width;
                ctx.lineTo(x, getBedrockY(x));
            }
        }
        ctx.closePath();

        // Color gradient for the ice
        // Mining activity shifts the color to a dusty grey/brown (soot/particles)
        const mining = parseInt(miningSlider.value);
        const iceGrad = ctx.createLinearGradient(0, canvas.height * 0.2, canvas.width * 0.8, canvas.height * 0.8);
        
        if (mining === 0) {
            iceGrad.addColorStop(0, '#e0f2fe'); // White snow layer
            iceGrad.addColorStop(0.3, '#bae6fd');
            iceGrad.addColorStop(0.8, '#38bdf8'); // Blue ice
        } else if (mining === 1) {
            iceGrad.addColorStop(0, '#d8cdc4'); // Dusty light brown
            iceGrad.addColorStop(0.3, '#acb8c3');
            iceGrad.addColorStop(0.8, '#2a8ebb');
        } else {
            iceGrad.addColorStop(0, '#605852'); // Dark grey/soot
            iceGrad.addColorStop(0.3, '#757e87');
            iceGrad.addColorStop(0.8, '#18678d');
        }
        iceGrad.addColorStop(1, '#0284c7');

        ctx.fillStyle = iceGrad;
        ctx.fill();
        ctx.strokeStyle = mining > 0 ? 'rgba(100,85,75,0.5)' : 'rgba(255,255,255,0.7)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Draw surface snow cover (which darkens with mining dust)
        ctx.beginPath();
        let activePoints = points.filter(p => p.bedY - p.y > 2);
        if (activePoints.length > 1) {
            ctx.moveTo(activePoints[0].x, activePoints[0].y);
            for (let i = 1; i < activePoints.length; i++) {
                ctx.lineTo(activePoints[i].x, activePoints[i].y);
            }
            
            if (mining === 0) {
                ctx.strokeStyle = '#ffffff'; // Pure snow
            } else if (mining === 1) {
                ctx.strokeStyle = '#c2b5aa'; // Light dust
            } else {
                ctx.strokeStyle = '#5a5047'; // Heavy soot
            }
            ctx.lineWidth = 3;
            ctx.stroke();
        }

        // Draw surface dirt specs (dust deposits) if mining is active
        if (mining > 0 && activePoints.length > 0) {
            ctx.fillStyle = mining === 1 ? 'rgba(120, 95, 80, 0.7)' : 'rgba(50, 45, 40, 0.9)';
            activePoints.forEach((p, idx) => {
                if (idx % 2 === 0) {
                    ctx.beginPath();
                    ctx.arc(p.x + 2, p.y - 1, 1.5, 0, Math.PI * 2);
                    ctx.arc(p.x - 5, p.y - 2, 1, 0, Math.PI * 2);
                    ctx.fill();
                }
            });
        }

        // Draw crevasses inside glacier
        activePoints.forEach((p, index) => {
            if (index > 1 && index < activePoints.length - 1 && index % 2 === 0) {
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p.x + 4, p.y + (p.bedY - p.y) * 0.4);
                ctx.strokeStyle = mining > 0 ? '#1b4d6e' : '#0284c7';
                ctx.lineWidth = 2;
                ctx.stroke();
            }
        });

        // Trigger melt particles (accelerated by temp AND mining)
        const temp = parseInt(tempSlider.value);
        const meltProbability = (temp > 0 ? temp * 0.05 : 0) + (mining * 0.08);
        if (meltProbability > 0 && activePoints.length > 0) {
            const terminus = activePoints[activePoints.length - 1];
            if (Math.random() < meltProbability) {
                meltParticles.push({
                    x: terminus.x - Math.random() * 20,
                    y: terminus.y + Math.random() * 20,
                    vy: Math.random() * 1.5 + 1,
                    vx: Math.random() * 1 - 0.5,
                    size: Math.random() * 2 + 1,
                    alpha: 1
                });
            }
        }
    };

    const drawMeltEffect = () => {
        meltParticles.forEach((p, idx) => {
            p.y += p.vy;
            p.x += p.vx;
            p.alpha -= 0.02;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(56, 189, 248, ${p.alpha})`;
            ctx.fill();

            if (p.alpha <= 0 || p.y > canvas.height) {
                meltParticles.splice(idx, 1);
            }
        });
    };

    const drawEnvironment = () => {
        // Draw sun
        const temp = parseInt(tempSlider.value);
        const sunRadius = 24 + (temp * 0.8);
        const sunGlow = ctx.createRadialGradient(canvas.width - 60, 60, 5, canvas.width - 60, 60, sunRadius * 2.5);
        sunGlow.addColorStop(0, temp > 0 ? '#ffea00' : '#e0f2fe');
        sunGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
        
        ctx.beginPath();
        ctx.arc(canvas.width - 60, 60, sunRadius, 0, Math.PI * 2);
        ctx.fillStyle = sunGlow;
        ctx.fill();

        // Draw cloud covers
        const snow = parseInt(snowSlider.value);
        ctx.fillStyle = `rgba(224, 242, 254, ${0.25 + (snow * 0.12)})`;
        clouds.forEach(cloud => {
            cloud.x += 0.05;
            if (cloud.x > canvas.width + 50) cloud.x = -50;

            ctx.beginPath();
            ctx.arc(cloud.x, cloud.y, cloud.size, 0, Math.PI * 2);
            ctx.arc(cloud.x + cloud.size * 0.6, cloud.y - cloud.size * 0.2, cloud.size * 0.8, 0, Math.PI * 2);
            ctx.arc(cloud.x + cloud.size * 1.2, cloud.y, cloud.size * 0.6, 0, Math.PI * 2);
            ctx.fill();
        });

        // Draw small snowflakes inside simulator
        if (snow > 1) {
            ctx.fillStyle = 'rgba(255,255,255,0.7)';
            for (let i = 0; i < snow * 4; i++) {
                const sx = Math.random() * (canvas.width * 0.7);
                const sy = Math.random() * (canvas.height * 0.5);
                ctx.beginPath();
                ctx.arc(sx, sy, Math.random() * 1.5 + 0.5, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Draw Mining site and dust emission on the bedrock/mountain (lower right)
        const mining = parseInt(miningSlider.value);
        if (mining > 0) {
            const mx = canvas.width * 0.78;
            const my = canvas.height * 0.72;

            // Terraced mining excavation pit in the bedrock
            ctx.beginPath();
            ctx.moveTo(mx - 20, my);
            ctx.lineTo(mx - 10, my + 12);
            ctx.lineTo(mx + 10, my + 12);
            ctx.lineTo(mx + 20, my);
            ctx.closePath();
            ctx.fillStyle = '#1e2530';
            ctx.fill();
            ctx.strokeStyle = '#475569';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Stylized excavator or machinery crane (yellow)
            ctx.fillStyle = '#d97706'; // Dark yellow
            ctx.fillRect(mx - 12, my - 6, 8, 6);
            ctx.fillRect(mx - 8, my - 10, 4, 4); // cabin
            
            ctx.beginPath();
            ctx.moveTo(mx - 8, my - 8);
            ctx.lineTo(mx + 6, my - 16);
            ctx.lineTo(mx + 10, my - 8);
            ctx.strokeStyle = '#4b5563';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Blow brown/grey dust clouds from the mine towards the glacier (left wind)
            ctx.fillStyle = mining === 1 ? 'rgba(139, 92, 26, 0.18)' : 'rgba(75, 85, 99, 0.35)';
            for (let i = 0; i < 5; i++) {
                const time = Date.now() * 0.0018;
                // Move dust clouds diagonally leftwards and upwards
                const dx = mx - 5 - ((time * 24 + i * 22) % 150);
                const dy = my - 12 - Math.abs(Math.sin(time + i)) * 12 - ((time * 8 + i * 4) % 40);
                
                ctx.beginPath();
                ctx.arc(dx, dy, 6 + i * 2.5, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    };

    const runLoop = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw sky background of canvas
        const skyGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
        skyGrad.addColorStop(0, '#0a192f');
        skyGrad.addColorStop(1, '#020c1b');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        drawEnvironment();
        drawWater();
        drawBedrock();
        drawGlacier();
        drawMeltEffect();

        requestAnimationFrame(runLoop);
    };

    runLoop();
};

// ==========================================
// 4. BEFORE / AFTER COMPARATIVE SLIDER
// ==========================================
const initCompareSlider = () => {
    const container = document.querySelector('.compare-container');
    const afterLayer = document.getElementById('compare-after-layer');
    const sliderBar = document.getElementById('compare-slider-bar');

    if (!container || !afterLayer || !sliderBar) return;

    let isDragging = false;

    const updateSlider = (clientX) => {
        const rect = container.getBoundingClientRect();
        let position = ((clientX - rect.left) / rect.width) * 100;
        
        // Constrain between 0% and 100%
        if (position < 0) position = 0;
        if (position > 100) position = 100;

        afterLayer.style.width = position + '%';
        sliderBar.style.left = position + '%';
    };

    const startDrag = (e) => {
        isDragging = true;
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        updateSlider(clientX);
    };

    const drag = (e) => {
        if (!isDragging) return;
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        updateSlider(clientX);
    };

    const stopDrag = () => {
        isDragging = false;
    };

    // Mouse event handlers
    container.addEventListener('mousedown', startDrag);
    window.addEventListener('mousemove', drag);
    window.addEventListener('mouseup', stopDrag);

    // Touch event handlers for mobile devices
    container.addEventListener('touchstart', startDrag, { passive: true });
    window.addEventListener('touchmove', drag, { passive: true });
    window.addEventListener('touchend', stopDrag);
};

// ==========================================
// 5. SCROLL REVEAL EFFECT
// ==========================================
const initScrollReveal = () => {
    const reveals = document.querySelectorAll('.reveal');

    const checkReveal = () => {
        const triggerBottom = window.innerHeight * 0.85;

        reveals.forEach(reveal => {
            const revealTop = reveal.getBoundingClientRect().top;

            if (revealTop < triggerBottom) {
                reveal.classList.add('active');
            }
        });
    };

    window.addEventListener('scroll', checkReveal);
    // Trigger once on startup to reveal top-most sections
    setTimeout(checkReveal, 100);
};

// ==========================================
// GLOBAL STARTUP
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    initParticles();
    initInteractiveDiagram();
    initSimulator();
    initCompareSlider();
    initScrollReveal();

    // Smooth scroll for explore button
    const exploreBtn = document.getElementById('explore-btn');
    if (exploreBtn) {
        exploreBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = exploreBtn.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }
});
