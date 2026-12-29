// maps.js - محرك الخرائط العسكرية التكتيكية لـ The Last War
const MapEngine = {
    size: 2800, // خريطة عسكرية ضخمة
    currentBiome: 'airbase', // 'airbase' | 'forest_front' | 'desert_outpost'
    canvas: null,
    ctx: null,
    decorations: [],

    init(biome = 'airbase') {
        this.currentBiome = biome;
        this.canvas = document.createElement('canvas');
        this.canvas.width = this.size;
        this.canvas.height = this.size;
        this.ctx = this.canvas.getContext('2d');
        this.generateTerrain();
    },

    generateTerrain() {
        const ctx = this.ctx;
        const s = this.size;

        // 1. خلفية الأرض الطبيعية (عشب ترابي واقعي)
        ctx.fillStyle = '#6b6e4b'; // عشب جاف
        ctx.fillRect(0, 0, s, s);

        // إضافة تباين ترابي وعشبي (Noise)
        for (let i = 0; i < 35000; i++) {
            const x = Math.random() * s;
            const y = Math.random() * s;
            ctx.fillStyle = Math.random() > 0.4 ? 'rgba(125, 118, 85, 0.25)' : 'rgba(75, 88, 45, 0.22)';
            ctx.fillRect(x, y, Math.random() * 3 + 1, Math.random() * 3 + 1);
        }

        // 2. تصميم القاعدة العسكرية الجوية ومدرج الهبوط (الوسط واليسار)
        if (this.currentBiome === 'airbase') {
            // مدرج الطائرات الخرساني (Tarmac & Runway)
            this.drawConcreteApron(400, 800, 1600, 1000);
            this.drawRunway(300, 1400, 2200, 220);

            // حظائر الطائرات (Arch/Quonset Hangars)
            this.drawHangar(650, 950, 150, 90, 0.4);
            this.drawHangar(850, 920, 160, 95, 0.4);
            this.drawHangar(1150, 950, 150, 90, 0.4);
            this.drawHangar(1450, 980, 160, 95, 0.4);

            // مهابط مروحيات (Helipads) مع علامات H
            this.drawHelipad(600, 1250, 65);
            this.drawHelipad(1100, 1250, 65);

            // أسوار القاعدة وأبراج المراقبة
            this.drawBasePerimeter(380, 780, 1640, 1040);

            // نقاط دفاعية وسواتر ترابية (Sandbag Fortifications)
            this.drawSandbagNest(1800, 1000, 50);
            this.drawSandbagNest(1850, 1250, 50);
            this.drawSandbagNest(450, 1200, 45);

            // غابات وأشجار محيطة (Pine Forest)
            this.drawDenseForest(0, 0, s, 600, 450); // غابة شمالية كثيفة
            this.drawDenseForest(0, 1900, s, 900, 400); // غابة جنوبية
            this.drawDenseForest(2100, 600, 700, 1300, 250); // غابة شرقية
            this.drawDenseForest(0, 600, 350, 1300, 150); // غابة غربية
        }

        // شبكة تكتيكية خفيفة جداً للرادار
        ctx.strokeStyle = 'rgba(255,255,255,0.02)';
        ctx.lineWidth = 1;
        for (let g = 0; g < s; g += 120) {
            ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, s); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(s, g); ctx.stroke();
        }
    },

    drawConcreteApron(x, y, w, h) {
        const ctx = this.ctx;
        // ظل الحافة
        ctx.fillStyle = 'rgba(30, 35, 25, 0.3)';
        ctx.fillRect(x - 10, y - 10, w + 20, h + 20);
        // خرسانة
        ctx.fillStyle = '#8c8e87';
        ctx.fillRect(x, y, w, h);

        // خطوط تقسيم بلاطات الخرسانة
        ctx.strokeStyle = '#73756f';
        ctx.lineWidth = 2;
        for (let cx = x + 100; cx < x + w; cx += 100) {
            ctx.beginPath(); ctx.moveTo(cx, y); ctx.lineTo(cx, y + h); ctx.stroke();
        }
        for (let cy = y + 100; cy < y + h; cy += 100) {
            ctx.beginPath(); ctx.moveTo(x, cy); ctx.lineTo(x + w, cy); ctx.stroke();
        }
    },

    drawRunway(x, y, w, h) {
        const ctx = this.ctx;
        ctx.fillStyle = '#5c5e58';
        ctx.fillRect(x, y, w, h);
        // خطوط المدرج
        ctx.strokeStyle = '#e2ba39';
        ctx.lineWidth = 4;
        ctx.setLineDash([30, 20]);
        ctx.beginPath(); ctx.moveTo(x + 50, y + h / 2); ctx.lineTo(x + w - 50, y + h / 2); ctx.stroke();
        ctx.setLineDash([]);
        // حواف بيضاء
        ctx.strokeStyle = '#d9ddd0';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x + 20, y + 15); ctx.lineTo(x + w - 20, y + 15); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + 20, y + h - 15); ctx.lineTo(x + w - 20, y + h - 15); ctx.stroke();
    },

    drawHangar(x, y, w, h, shadowLen = 0.4) {
        const ctx = this.ctx;
        // ظل ثلاثي الأبعاد مائل
        ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
        ctx.beginPath();
        ctx.moveTo(x + 15, y + h);
        ctx.lineTo(x + w + 35, y + h + h * shadowLen);
        ctx.lineTo(x + w + 35, y + h * shadowLen);
        ctx.lineTo(x + w, y);
        ctx.fill();

        // السقف المقوس (Arch Roof)
        const grad = ctx.createLinearGradient(x, y, x + w, y);
        grad.addColorStop(0, '#4a5056');
        grad.addColorStop(0.2, '#7a828a');
        grad.addColorStop(0.5, '#5a6066');
        grad.addColorStop(0.8, '#7a828a');
        grad.addColorStop(1, '#3a3f44');
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, w, h);

        // البوابات الأمامية
        ctx.fillStyle = '#1e2124';
        ctx.fillRect(x + 15, y + h - 22, w - 30, 22);
        ctx.fillStyle = '#2f343a';
        ctx.fillRect(x + 20, y + h - 18, w - 40, 18);
    },

    drawHelipad(x, y, r) {
        const ctx = this.ctx;
        ctx.fillStyle = '#656761';
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#d19e2a';
        ctx.lineWidth = 4;
        ctx.stroke();

        // حرف H
        ctx.fillStyle = '#d19e2a';
        ctx.font = `bold ${r * 0.9}px monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('H', x, y);
    },

    drawBasePerimeter(x, y, w, h) {
        const ctx = this.ctx;
        ctx.strokeStyle = '#2f3325';
        ctx.lineWidth = 5;
        ctx.strokeRect(x, y, w, h);

        // أبراج مراقبة في الزوايا
        const corners = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]];
        corners.forEach(([cx, cy]) => {
            ctx.fillStyle = 'rgba(0,0,0,0.4)';
            ctx.fillRect(cx - 15, cy - 15, 45, 45);
            ctx.fillStyle = '#5c523d';
            ctx.fillRect(cx - 10, cy - 10, 30, 30);
            ctx.fillStyle = '#262117';
            ctx.fillRect(cx - 6, cy - 6, 20, 20);
        });
    },

    drawSandbagNest(x, y, r) {
        const ctx = this.ctx;
        ctx.strokeStyle = '#9c8c6c';
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(x, y, r, Math.PI * 0.2, Math.PI * 1.3);
        ctx.stroke();
        ctx.strokeStyle = '#6e6146';
        ctx.lineWidth = 6;
        ctx.stroke();
    },

    drawDenseForest(x, y, w, h, count) {
        const ctx = this.ctx;
        for (let i = 0; i < count; i++) {
            const tx = x + Math.random() * w;
            const ty = y + Math.random() * h;
            const r = 16 + Math.random() * 22;

            // ظل الشجرة
            ctx.fillStyle = 'rgba(15, 25, 10, 0.35)';
            ctx.beginPath(); ctx.arc(tx + 8, ty + 10, r, 0, Math.PI * 2); ctx.fill();

            // طبقات أوراق الشجر (Pine / Dense Bush)
            const grad = ctx.createRadialGradient(tx - r * 0.2, ty - r * 0.2, r * 0.1, tx, ty, r);
            grad.addColorStop(0, '#4b6e2d');
            grad.addColorStop(0.5, '#2e491a');
            grad.addColorStop(1, '#1b2d10');
            ctx.fillStyle = grad;
            ctx.beginPath(); ctx.arc(tx, ty, r, 0, Math.PI * 2); ctx.fill();
        }
    }
};
