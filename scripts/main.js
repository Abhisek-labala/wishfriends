document.addEventListener('DOMContentLoaded', () => {
    const envelope = document.getElementById('envelope');
    const instruction = document.querySelector('.instruction');

    // Background Fireworks (Start immediately so they are there)
    startFireworks();

    // Intro Sequence Logic
    const introSeq = document.getElementById('intro-sequence');
    const oldYear = document.querySelector('.old-year');
    const newYear = document.querySelector('.new-year');
    // instruction is already defined above
    const envelopeWrapper = document.querySelector('.envelope-wrapper');

    // Initially hide envelope interaction hints or just let overlay cover it.
    // Start Sequence
    setTimeout(() => {
        // 1. Bye 2025
        oldYear.classList.add('bye');

        setTimeout(() => {
            // 2. Hello 2026
            newYear.classList.add('hello');

            // Launch a few fireworks for 2026 arrival
            for (let k = 0; k < 5; k++) setTimeout(launchFirework, k * 300);

            setTimeout(() => {
                // 3. Fade out intro
                introSeq.style.opacity = '0';

                // 4. Reveal Envelope & Hints
                setTimeout(() => {
                    introSeq.style.display = 'none';
                    instruction.classList.remove('hidden');
                }, 1000); // Wait for opacity fade

            }, 3000); // Duration to stare at 2026

        }, 1200); // Duration of bye animation overlap

    }, 1000); // Initial delay

    // Typewriter Setup
    const bodyTextEl = document.querySelector('.body-text');
    const originalText = bodyTextEl.innerHTML; // Use innerHTML to preserve <br>
    bodyTextEl.innerHTML = ''; // Clear for typing effect

    envelope.addEventListener('click', () => {
        if (envelope.classList.contains('open')) return;

        // 1. Open Flap & Slide Letter
        envelope.classList.add('open');
        instruction.style.opacity = '0';

        // 2. Zoom to Full Screen
        setTimeout(() => {
            envelope.classList.add('full-screen');
            // Intensify fireworks on open
            setInterval(() => launchFirework(), 200);

            // 3. Typewriter Effect (Wait for container fade-in which takes ~2.5s total from click)
            setTimeout(() => {
                typeWriter(bodyTextEl, originalText);
            }, 2000);

        }, 1200);
    });

    function typeWriter(element, text) {
        let i = 0;
        // Strip HTML tags for typing if we want pure text, but if we have <br>, we need to handle them.
        // Simple approach: Use a temp div to parse text or just append chars. 
        // For smoother typing with HTML, we can just replace the content progressively if simple, 
        // but easier to just type text and treat <br> as special.
        // Let's stick to the previous robust logical:

        element.innerHTML = '';
        let typingSpeed = 30;

        // Regex to split by tags or chars would be complex. 
        // Let's just type plain text for now or handle <br> specifically?
        // The original text has <br><br>.

        // Simpler: Just fade in lines?
        // User asked for "writing".

        // Robust HTML Typewriter:
        let charIndex = 0;
        function type() {
            if (charIndex < text.length) {
                // If current char is <, find the closing >
                if (text.substr(charIndex, 1) === '<') {
                    const tagEnd = text.indexOf('>', charIndex);
                    if (tagEnd !== -1) {
                        element.innerHTML += text.substring(charIndex, tagEnd + 1);
                        charIndex = tagEnd + 1;
                    }
                } else {
                    element.innerHTML += text.substr(charIndex, 1);
                    charIndex++;
                }
                setTimeout(type, typingSpeed);
            }
        }
        type();
    }

    function startFireworks() {
        const canvas = document.getElementById('bg-canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        let fireworks = [];
        let particles = []; // These are firework explosion particles

        // Add a separate array for background twinkling particles
        let twinklingParticles = [];
        const numTwinklingParticles = 100; // Number of background particles

        // Initialize twinkling particles
        for (let i = 0; i < numTwinklingParticles; i++) {
            twinklingParticles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: Math.random() * 1.5 + 0.5, // Small size
                alpha: Math.random() * 0.5 + 0.1, // Initial alpha
                alphaChange: (Math.random() - 0.5) * 0.02 // How much alpha changes per frame
            });
        }

        class Firework {
            constructor(sx, sy, tx, ty) {
                this.x = sx;
                this.y = sy;
                this.sx = sx;
                this.sy = sy;
                this.tx = tx;
                this.ty = ty;
                this.distanceToTarget = calculateDistance(sx, sy, tx, ty);
                this.distanceTraveled = 0;
                this.coordinates = [];
                this.coordinateCount = 3;
                while (this.coordinateCount--) {
                    this.coordinates.push([this.x, this.y]);
                }
                this.angle = Math.atan2(ty - sy, tx - sx);
                this.speed = 2;
                this.acceleration = 1.05;
                this.brightness = Math.random() * 50 + 50;
                this.targetRadius = 1;
            }

            update(index) {
                this.coordinates.pop();
                this.coordinates.unshift([this.x, this.y]);

                if (this.targetRadius < 8) this.targetRadius += 0.3;
                else this.targetRadius = 1;

                this.speed *= this.acceleration;
                const vx = Math.cos(this.angle) * this.speed;
                const vy = Math.sin(this.angle) * this.speed;
                this.distanceTraveled = calculateDistance(this.sx, this.sy, this.x + vx, this.y + vy);

                if (this.distanceTraveled >= this.distanceToTarget) {
                    createParticles(this.tx, this.ty);
                    fireworks.splice(index, 1);
                } else {
                    this.x += vx;
                    this.y += vy;
                }
            }

            draw() {
                ctx.beginPath();
                ctx.moveTo(this.coordinates[this.coordinates.length - 1][0], this.coordinates[this.coordinates.length - 1][1]);
                ctx.lineTo(this.x, this.y);
                ctx.strokeStyle = 'hsl(' + Math.random() * 360 + ', 100%, ' + this.brightness + '%)';
                ctx.stroke();
            }
        }

        class Particle {
            constructor(x, y) {
                this.x = x;
                this.y = y;
                this.coordinates = [];
                this.coordinateCount = 5;
                while (this.coordinateCount--) {
                    this.coordinates.push([this.x, this.y]);
                }
                this.angle = Math.random() * Math.PI * 2;
                this.speed = Math.random() * 10 + 1;
                this.friction = 0.95;
                this.gravity = 1;
                this.hue = Math.random() * 360;
                this.brightness = Math.random() * 50 + 50;
                this.alpha = 1;
                this.decay = Math.random() * 0.03 + 0.015;
            }

            update(index) {
                this.coordinates.pop();
                this.coordinates.unshift([this.x, this.y]);
                this.speed *= this.friction;
                this.x += Math.cos(this.angle) * this.speed;
                this.y += Math.sin(this.angle) * this.speed + this.gravity;
                this.alpha -= this.decay;

                if (this.alpha <= this.decay) {
                    particles.splice(index, 1);
                }
            }

            draw() {
                ctx.beginPath();
                ctx.moveTo(this.coordinates[this.coordinates.length - 1][0], this.coordinates[this.coordinates.length - 1][1]);
                ctx.lineTo(this.x, this.y);
                ctx.strokeStyle = 'hsla(' + this.hue + ', 100%, ' + this.brightness + '%, ' + this.alpha + ')';
                ctx.stroke();
            }
        }

        function createParticles(x, y) {
            let particleCount = 30;
            while (particleCount--) {
                particles.push(new Particle(x, y));
            }
        }

        function calculateDistance(p1x, p1y, p2x, p2y) {
            return Math.sqrt(Math.pow(p2x - p1x, 2) + Math.pow(p2y - p1y, 2));
        }

        function loop() {
            requestAnimationFrame(loop);
            ctx.globalCompositeOperation = 'destination-out';
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.globalCompositeOperation = 'lighter';

            // Draw Twinkling Background
            twinklingParticles.forEach(p => {
                p.alpha += p.alphaChange;
                if (p.alpha <= 0.1 || p.alpha >= 0.8) p.alphaChange *= -1;

                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = "#FFD700";
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            });

            let i = fireworks.length;
            while (i--) {
                fireworks[i].draw();
                fireworks[i].update(i);
            }

            let j = particles.length;
            while (j--) {
                particles[j].draw();
                particles[j].update(j);
            }
        }

        window.launchFirework = function () {
            const startX = window.innerWidth / 2;
            const startY = window.innerHeight;
            const targetX = Math.random() * window.innerWidth;
            const targetY = Math.random() * window.innerHeight / 2;
            fireworks.push(new Firework(startX, startY, targetX, targetY));
        };

        // Auto launch
        setInterval(launchFirework, 800);
        loop();
    }
});
