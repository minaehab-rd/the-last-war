// maps.js - محرك توليد ورسم الخرائط عالية التفاصيل
const MapEngine = {
    size: 2400, // خريطة كبيرة جداً
    currentBiome: 'desert', // 'desert' | 'urban' | 'trench'
    canvas: null,
    ctx: null,
    objects: [],

    init(biome = 'desert') {
        this.currentBiome = biome;
        this.canvas = document.createElement('canvas');
        this.canvas.width = this.size;
        this.canvas.height = this.size;
        this.ctx = this.canvas.getContext('2d');
        this.objects = [];
        this.generateTerrain();
    },

    drawNoise(baseColor, darkColor, lightColor, density = 18000) {
        const ctx = this.ctx;
        ctx.fillStyle = baseColor;
        ctx.fillRect(0, 0, this.size, this.size);

        for (let i = 0; i < density; i++) {
            const x = Math.random() * this.size;
            const y = Math.random() * this.size;
            const r = Math.random() * 2.5 + 0.5;
            ctx.fillStyle = Math.random() > 0.5 ? darkColor : lightColor;
            ctx.fillRect(x, y, r, r);
        }
    },

    generateTerrain() {
        const ctx = this.ctx;
        const s = this.size;

        if (this.currentBiome === 'desert') {
            this.drawNoise('#c2a16d', 'rgba(130, 95, 45, 0.25)', 'rgba(235, 210, 160, 0.25)', 25000);

            for (let i = 0; i < 40; i++) {
                const x = Math.random() * s;
                const y = Math.random() * s;
                const w = 180 + Math.random() * 350;
                const h = 40 + Math.random() * 80;
                const grad = ctx.createLinearGradient(x, y, x, y + h);
                grad.addColorStop(0, 'rgba(255, 235, 195, 0.18)');
                grad.addColorStop(0.5, 'rgba(140, 100, 50, 0.15)');
                grad.addColorStop(1, 'rgba(140, 100, 50, 0)');
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.ellipse(x, y, w, h, -0.2, 0, Math.PI * 2);
                ctx.fill();
            }

            this.drawRoad(0, s / 2, s, s / 2, 110);
            this.drawRoad(s / 2, 0, s / 2, s, 90);

            for (let i = 0; i < 65; i++) {
                const x = Math.random() * s;
                const y = Math.random() * s;
                if (Math.abs(x - s / 2) < 90 || Math.abs(y - s / 2) < 90) continue;
                const r = 12 + Math.random() * 28;
                this.drawRock(x, y, r, '#7d6c56', '#544636');
            }
        } 
        else if (this.currentBiome === 'urban') {
            this.drawNoise('#5c6166', 'rgba(40,44,48,0.3)', 'rgba(120,125,130,0.2)', 20000);

            for (let p = 400; p < s; p += 500) {
                this.drawRoad(0, p, s, p, 120);
                this.drawRoad(p, 0, p, s, 120);
            }

            for (let bx = 100; bx < s - 150; bx += 500) {
                for (let by = 100; by < s - 150; by += 500) {
                    const count = 2 + Math.floor(Math.random() * 2);
                    for (let c = 0; c < count; c++) {
                        const w = 90 + Math.random() * 90;
                        const h = 90 + Math.random() * 90;
                        const x = bx + Math.random() * 140;
                        const y = by + Math.random() * 140;
                        this.drawBuilding(x, y, w, h);
                    }
                }
            }
        } 
        else if (this.currentBiome === 'trench') {
            this.drawNoise('#4b4637', 'rgba(30,26,18,0.45)', 'rgba(95,88,65,0.3)', 28000);

            for (let i = 0; i < 90; i++) {
                const x = Math.random() * s;
                const y = Math.random() * s;
                const r = 15 + Math.random() * 35;
                this.drawCrater(x, y, r);
            }

            this.drawTrenchLine(200, 600, s - 200, 600);
            this.drawTrenchLine(200, 1800, s - 200, 1800);
        }

        ctx.strokeStyle = 'rgba(255,255,255,0.03)';
        ctx.lineWidth = 1;
        for (let g = 0; g < s; g += 100) {
            ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, s); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(s, g); ctx.stroke();
        }
    },

    drawRoad(x1, y1, x2, y2, width) {
        const ctx = this.ctx;
        ctx.save();
        ctx.lineWidth = width + 14;
        ctx.strokeStyle = 'rgba(30, 30, 30, 0.35)';
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

        ctx.lineWidth = width;
        ctx.strokeStyle = '#383b3e';
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

        ctx.setLineDash([24, 24]);
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#c9a94a';
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.restore();
    },

    drawRock(x, y, r, color, darkColor) {
        const ctx = this.ctx;
        ctx.fillStyle = 'rgba(0,0,0,0.32)';
        ctx.beginPath(); ctx.ellipse(x + 8, y + 10, r, r * 0.7, 0.3, 0, Math.PI * 2); ctx.fill();
        const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
        grad.addColorStop(0, '#9c8b73');
        grad.addColorStop(0.6, color);
        grad.addColorStop(1, darkColor);
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.75, Math.random(), 0, Math.PI * 2); ctx.fill();
    },

    drawBuilding(x, y, w, h) {
        const ctx = this.ctx;
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(x + 18, y + 20, w, h);

        ctx.fillStyle = '#3e4247';
        ctx.fillRect(x, y, w, h);

        ctx.strokeStyle = '#6c737a';
        ctx.lineWidth = 6;
        ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);

        ctx.fillStyle = '#2c3034';
        ctx.fillRect(x + 16, y + 16, w * 0.3, h * 0.25);
        ctx.fillStyle = '#53595e';
        ctx.fillRect(x + w - 34, y + h - 34, 18, 18);
    },

    drawCrater(x, y, r) {
        const ctx = this.ctx;
        const grad = ctx.createRadialGradient(x, y, r * 0.2, x, y, r);
        grad.addColorStop(0, '#1d1a14');
        grad.addColorStop(0.6, '#332e22');
        grad.addColorStop(0.85, '#665d46');
        grad.addColorStop(1, 'rgba(75,70,55,0)');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    },

    drawTrenchLine(x1, y1, x2, y2) {
        const ctx = this.ctx;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#6b6248';
        ctx.lineWidth = 44;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        for (let x = x1; x <= x2; x += 120) {
            ctx.lineTo(x, y1 + (x % 240 === 0 ? 45 : -45));
        }
        ctx.stroke();

        ctx.strokeStyle = '#262118';
        ctx.lineWidth = 24;
        ctx.stroke();
        ctx.restore();
    }
};
