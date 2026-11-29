document.addEventListener("DOMContentLoaded", function() {
    // 0. Lista dinâmica de slides vinda do slides-config.js
    const slidesAtivos = (window.SLIDES || []).filter(s => !s.hidden);
    const pathAtual = window.location.pathname.split('/').pop() || 'index.html';
    const indexAtual = slidesAtivos.findIndex(s => s.file === pathAtual);

    // Monta a navegação lateral (.side-nav) automaticamente em TODAS as páginas
    let sideNav = document.querySelector('.side-nav');
    if (!sideNav && slidesAtivos.length > 0) {
        sideNav = document.createElement('nav');
        sideNav.className = 'side-nav';
        document.body.prepend(sideNav);
    }

    if (sideNav && slidesAtivos.length > 0) {
        sideNav.innerHTML = '';
        slidesAtivos.forEach((slide, idx) => {
            const link = document.createElement('a');
            link.href = slide.file;
            link.className = 'nav-dot' + (idx === indexAtual ? ' active' : '');
            link.setAttribute('data-label', slide.label);
            link.setAttribute('aria-label', slide.label);
            link.title = slide.label;
            if (idx === indexAtual) link.setAttribute('aria-current', 'page');
            sideNav.appendChild(link);
        });
    }

    // Funções globais de navegação (usadas pelo botão da capa e setas)
    window.nextSlide = function() {
        if (indexAtual !== -1 && indexAtual < slidesAtivos.length - 1) {
            window.location.href = slidesAtivos[indexAtual + 1].file;
        }
    };

    window.prevSlide = function() {
        if (indexAtual > 0) {
            window.location.href = slidesAtivos[indexAtual - 1].file;
        }
    };

    // 1. Animação de entrada dos textos
    setTimeout(() => {
        document.querySelectorAll('.hidden').forEach(el => {
            el.classList.add('visible');
        });
    }, 100);

    // 2. Navegação por Setas do Teclado (100% guiada por slides-config.js)
    window.addEventListener('keydown', function(e) {
        if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey ||
            ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

        if (e.key === 'ArrowRight' || e.key === 'PageDown') {
            window.nextSlide();
        } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
            window.prevSlide();
        } else if (e.key === 'Home' && slidesAtivos.length > 0) {
            window.location.href = slidesAtivos[0].file;
        } else if (e.key === 'End' && slidesAtivos.length > 0) {
            window.location.href = slidesAtivos[slidesAtivos.length - 1].file;
        }
    });

    if (document.body.classList.contains('vetec-deck')) return;

    // 3. Lógica do Simulador HMI (suporta slide dedicado via data-mode="chaos" ou data-mode="erp")
    const ecoCanvas = document.getElementById('ecosystemCanvas');
    if (ecoCanvas) {
        const eCtx = ecoCanvas.getContext('2d');

        // Controles de velocidade (normalizados para 60fps)
        const velocidadeFragmentado = 0.35;   // Movimento dos cards soltos (menor = mais lento)
        const velocidadeOrbitaErp   = 0.0012; // Rotação dos módulos em volta do ERP (era 0.004)
        const velocidadePacotesErp  = 0.002;  // Pontinhos de dados indo do núcleo aos módulos (era 0.004)

        let ecoMode = ecoCanvas.dataset.mode === 'chaos' ? 'chaos' : 'erp';
        let packetProgress = 0;
        let fontsLoaded = false;
        let animationStarted = false;
        let lastTime = 0;

        const hmiStatus = document.querySelector('.hmi-status');
        const hmiLiveText = document.getElementById('hmi-live-text');
        const telLatency = document.getElementById('tel-latency');
        const telNodes = document.getElementById('tel-nodes');
        const telData = document.getElementById('tel-data');
        const btnChaos = document.getElementById('btnChaosMode');
        const btnErp = document.getElementById('btnErpMode');

        const baseNodes = [
            { name: 'ENGENHARIA', icon: '\uf568', cx: 0.2,  cy: 0.25, vx:  1.1,  vy:  0.8 },
            { name: 'PCP',        icon: '\uf274', cx: 0.8,  cy: 0.22, vx: -0.9,  vy:  1.0 },
            { name: 'ESTOQUE',    icon: '\uf468', cx: 0.82, cy: 0.75, vx: -1.2,  vy: -0.7 },
            { name: 'PRODUÇÃO',   icon: '\uf275', cx: 0.5,  cy: 0.82, vx:  0.8,  vy: -1.1 },
            { name: 'QUALIDADE',  icon: '\uf46c', cx: 0.18, cy: 0.72, vx:  1.0,  vy: -0.9 },
            { name: 'FINANCEIRO', icon: '\uf571', cx: 0.48, cy: 0.18, vx: -0.7,  vy:  0.95 },
            { name: 'RH & SST',   icon: '\uf509', cx: 0.35, cy: 0.50, vx:  0.95, vy:  0.75 }
        ];

        const ecoNodes = baseNodes.map((n, i) => ({
            ...n,
            angle: (i * 2 * Math.PI) / baseNodes.length
        }));

        function resizeEcoCanvas() {
            const rect = ecoCanvas.parentElement.getBoundingClientRect();
            ecoCanvas.width = rect.width;
            ecoCanvas.height = rect.height;
        }
        window.addEventListener('resize', resizeEcoCanvas);

        function startAnimationLoop() {
            if (animationStarted) return;
            animationStarted = true;
            fontsLoaded = true;
            resizeEcoCanvas();
            requestAnimationFrame(renderEcosystemCanvas);
        }

        document.fonts.load('900 14px "Font Awesome 6 Free"').then(startAnimationLoop);

        window.setEcosystemMode = function(mode) {
            ecoMode = mode;
            const total = ecoNodes.length;

            if (mode === 'erp') {
                if (btnErp) btnErp.className = 'hmi-btn active';
                if (btnChaos) btnChaos.className = 'hmi-btn';
                if (hmiStatus) hmiStatus.classList.remove('danger');
                if (hmiLiveText) hmiLiveText.textContent = 'SISTEMA OPERACIONAL';

                if (telLatency) { telLatency.textContent = '0.2s'; telLatency.className = 'tel-value success'; }
                if (telNodes)   { telNodes.textContent = `${total} / ${total}`; telNodes.className = 'tel-value success'; }
                if (telData)    { telData.textContent = '100%'; telData.className = 'tel-value success'; }
            } else {
                if (btnChaos) btnChaos.className = 'hmi-btn danger active';
                if (btnErp) btnErp.className = 'hmi-btn';
                if (hmiStatus) hmiStatus.classList.add('danger');
                if (hmiLiveText) hmiLiveText.textContent = 'ALERTA: FRAGMENTAÇÃO';

                if (telLatency) { telLatency.textContent = '4.8s'; telLatency.className = 'tel-value danger'; }
                if (telNodes)   { telNodes.textContent = `0 / ${total}`; telNodes.className = 'tel-value danger'; }
                if (telData)    { telData.textContent = '41%'; telData.className = 'tel-value danger'; }
            }
        };

        window.toggleEcosystemMode = function() {
            setEcosystemMode(ecoMode === 'erp' ? 'chaos' : 'erp');
        };

        function renderEcosystemCanvas(now) {
            if (!fontsLoaded) return;

            if (!lastTime) lastTime = now;
            const dt = Math.min((now - lastTime) / 16.67, 3); // normaliza para 60fps
            lastTime = now;

            const w = ecoCanvas.width;
            const h = ecoCanvas.height;
            eCtx.clearRect(0, 0, w, h);

            const centerX = w / 2;
            const centerY = h / 2 + 10;
            const radius = Math.min(w, h) * 0.34;
            packetProgress = (packetProgress + velocidadePacotesErp * dt) % 1;

            ecoNodes.forEach((node) => {
                if (ecoMode === 'erp') {
                    node.angle += velocidadeOrbitaErp * dt;
                    const targetX = centerX + Math.cos(node.angle) * radius * (w > 600 ? 1.35 : 0.95);
                    const targetY = centerY + Math.sin(node.angle) * radius * 0.85;
                    node.x = node.x ? node.x + (targetX - node.x) * 0.08 : targetX;
                    node.y = node.y ? node.y + (targetY - node.y) * 0.08 : targetY;
                } else {
                    if (!node.x) { node.x = node.cx * w; node.y = node.cy * h; }
                    node.x += node.vx * velocidadeFragmentado * dt;
                    node.y += node.vy * velocidadeFragmentado * dt;
                    if (node.x < 90)      { node.x = 90;      node.vx =  Math.abs(node.vx); }
                    if (node.x > w - 90)  { node.x = w - 90;  node.vx = -Math.abs(node.vx); }
                    if (node.y < 80)      { node.y = 80;      node.vy =  Math.abs(node.vy); }
                    if (node.y > h - 60)  { node.y = h - 60;  node.vy = -Math.abs(node.vy); }
                }
            });

            if (ecoMode === 'erp') {
                ecoNodes.forEach((node, idx) => {
                    const nextNode = ecoNodes[(idx + 1) % ecoNodes.length];
                    eCtx.beginPath(); eCtx.moveTo(node.x, node.y); eCtx.lineTo(nextNode.x, nextNode.y);
                    eCtx.strokeStyle = 'rgba(74, 144, 226, 0.15)'; eCtx.lineWidth = 1.5; eCtx.stroke();

                    eCtx.beginPath(); eCtx.moveTo(centerX, centerY); eCtx.lineTo(node.x, node.y);
                    eCtx.strokeStyle = idx % 2 === 0 ? 'rgba(37, 99, 235, 0.5)' : 'rgba(148, 163, 184, 0.4)'; eCtx.lineWidth = 2; eCtx.stroke();

                    const px = centerX + (node.x - centerX) * ((packetProgress + idx * 0.14) % 1);
                    const py = centerY + (node.y - centerY) * ((packetProgress + idx * 0.14) % 1);
                    eCtx.beginPath(); eCtx.arc(px, py, 3.5, 0, Math.PI * 2); eCtx.fillStyle = '#60A5FA'; eCtx.fill();
                });

                eCtx.beginPath(); eCtx.arc(centerX, centerY, 45, 0, Math.PI * 2); eCtx.fillStyle = '#112240'; eCtx.fill();
                eCtx.lineWidth = 3; eCtx.strokeStyle = '#2563EB'; eCtx.stroke();

                eCtx.font = '900 18px "Font Awesome 6 Free"'; eCtx.fillStyle = '#60A5FA'; eCtx.textAlign = 'center'; eCtx.textBaseline = 'middle';
                eCtx.fillText('\uf2db', centerX, centerY - 8);
                eCtx.font = '700 11px "Montserrat", sans-serif'; eCtx.fillStyle = '#FFFFFF';
                eCtx.fillText('Aether VETEC', centerX, centerY + 12);
            } else {
                eCtx.setLineDash([6, 8]);
                for (let i = 0; i < ecoNodes.length - 1; i++) {
                    eCtx.beginPath(); eCtx.moveTo(ecoNodes[i].x, ecoNodes[i].y); eCtx.lineTo(ecoNodes[i + 1].x, ecoNodes[i + 1].y);
                    eCtx.strokeStyle = 'rgba(239, 68, 68, 0.4)'; eCtx.lineWidth = 1.5; eCtx.stroke();
                }
                eCtx.setLineDash([]);
            }

            ecoNodes.forEach(node => {
                eCtx.beginPath(); eCtx.roundRect(node.x - 80, node.y - 22, 160, 44, 10); eCtx.fillStyle = '#0A1128'; eCtx.fill();
                eCtx.lineWidth = 1.5; eCtx.strokeStyle = ecoMode === 'erp' ? 'rgba(37, 99, 235, 0.8)' : 'rgba(239, 68, 68, 0.6)'; eCtx.stroke();

                eCtx.font = '900 14px "Font Awesome 6 Free"'; eCtx.fillStyle = ecoMode === 'erp' ? '#60A5FA' : '#F87171'; eCtx.textAlign = 'center'; eCtx.textBaseline = 'middle';
                eCtx.fillText(node.icon, node.x - 45, node.y);

                eCtx.font = '600 12px "Inter", sans-serif'; eCtx.fillStyle = '#E2E8F0'; eCtx.textAlign = 'left'; eCtx.textBaseline = 'middle';
                eCtx.fillText(node.name, node.x - 30, node.y);
            });

            requestAnimationFrame(renderEcosystemCanvas);
        }

        if (document.fonts.check('900 14px "Font Awesome 6 Free"')) {
            startAnimationLoop();
        }

        setEcosystemMode(ecoMode);
    }

    // 4. Interatividade das Abas do Slide de RH
    document.querySelectorAll('[data-rh-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-rh-tab');
            document.querySelectorAll('[data-rh-tab]').forEach((b) => b.classList.remove('active'));
            document.querySelectorAll('.vetec-tab-panel').forEach((p) => p.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(`rh-panel-${target}`)?.classList.add('active');
        });
    });

    // 5. Interatividade do Seletor do Slide de Infraestrutura
    document.querySelectorAll('[data-infra]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-infra');
            document.querySelectorAll('[data-infra]').forEach((b) => b.classList.remove('active'));
            document.querySelectorAll('.infra-view').forEach((v) => v.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(`infra-view-${target}`)?.classList.add('active');
        });
    });
});
/* =========================================
   PATCH V6/V7: ABAS INTERATIVAS & LOGO OFICIAL DOT | AETHER
   ========================================= */
(function initDotAetherPatch() {
    if (!document.querySelector('.v6-brand-watermark')) {
        const badge = document.createElement('div');
        badge.className = 'v6-brand-watermark';
        badge.innerHTML = '<svg class="dot-svg-icon" viewBox="0 0 100 116" fill="currentColor" aria-hidden="true"><path d="M 0.0 45.2 L 0.0 87.0 L 49.2 115.5 L 51.4 115.2 L 79.3 73.4 L 71.8 60.7 L 47.7 98.1 L 14.6 78.6 L 14.6 69.0 Z"/> <path d="M 52.9 21.4 L 52.0 23.2 L 85.8 78.0 L 74.9 85.4 L 58.5 110.8 L 99.1 87.3 L 99.4 75.2 L 74.3 33.4 Z"/> <path d="M 41.8 4.3 L 0.0 28.8 L 0.0 39.0 L 25.7 81.7 L 46.7 94.1 L 47.7 92.0 L 13.9 37.2 L 25.1 30.0 Z"/> <path d="M 48.3 0.6 L 20.4 42.4 L 27.9 54.5 L 52.6 17.3 L 85.4 36.8 L 85.4 46.4 L 100.0 70.6 L 100.0 29.1 L 51.4 0.3 Z"/></svg><span class="dot-mark">DOT</span><span class="sep">|</span><span class="prod-mark">Aether</span>';
        document.body.appendChild(badge);
    }

    document.title = 'Aether by DOT — Proposta Executiva | VETEC Engenharia Industrial';

    document.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-v6-target]');
        if (!btn) return;

        const groupContainer = btn.closest('[data-v6-tabs]');
        if (!groupContainer) return;

        const groupName = groupContainer.getAttribute('data-v6-tabs');
        const targetId = btn.getAttribute('data-v6-target');

        groupContainer.querySelectorAll('[data-v6-target]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        const scope = groupContainer.closest('section') || document;
        scope.querySelectorAll(`[data-v6-panel="${groupName}"]`).forEach((panel) => {
            panel.classList.toggle('active', panel.getAttribute('data-v6-id') === targetId);
        });
    });
})();
/* =========================================
   PATCH V7.1: INTERATIVIDADE SLIDE DOR DA GESTÃO
   ========================================= */
(function initDorGestaoV71() {
    const CENARIOS = [
        {
            kicker: 'DIAGNÓSTICO 01/04 • MARGEM POR OBRA',
            impact: 'IMPACTO DIRETO NO LUCRO',
            latBad: '15 a 30 dias',
            latGood: 'Tempo real',
            badTag: 'Visão retroativa',
            goodTag: 'Decisão imediata',
            bad: [
                ['Fonte:', 'planilhas soltas, papel e memória de equipe.'],
                ['Descoberta:', 'só vê o prejuízo depois da obra entregue.'],
                ['Postura:', 'reativa — sem tempo hábil para corrigir rota.']
            ],
            good: [
                ['Fonte:', 'base única alimentada por OS, NF-e e fábrica.'],
                ['Controle:', 'orçado vs. realizado atualizado a cada apontamento.'],
                ['Postura:', 'estratégica — corrige desvios com a OS ainda aberta.']
            ]
        },
        {
            kicker: 'DIAGNÓSTICO 02/04 • PRAZO & CHÃO DE FÁBRICA',
            impact: 'RISCO DE ATRASO & MULTA',
            latBad: 'Horas no WhatsApp',
            latGood: '< 5 segundos',
            badTag: 'Cobrança manual',
            goodTag: 'Status ao vivo',
            bad: [
                ['Rastreio:', 'ligações e visitas ao galpão para saber onde está a OS.'],
                ['Gargalos:', 'etapas travadas só aparecem na véspera da entrega.'],
                ['Custo:', 'horas extras caras para tentar recuperar o atraso.']
            ],
            good: [
                ['Rastreio:', 'apontamento direto no tablet mostra etapa e responsável.'],
                ['Alertas:', 'sinalização automática antes do prazo estourar.'],
                ['Previsibilidade:', 'entrega pontual com visão clara da fila de produção.']
            ]
        },
        {
            kicker: 'DIAGNÓSTICO 03/04 • SUPRIMENTOS & ESTOQUE',
            impact: 'VAZAMENTO DE CAIXA',
            latBad: 'No achismo',
            latGood: 'Alerta automático',
            bad: [
                ['Compras:', 'pedidos emergenciais sem poder de negociação.'],
                ['Estoque:', 'itens duplicados ou falta de insumo parando máquina.'],
                ['Preços:', 'aumentos silenciosos de fornecedores passam batido.']
            ],
            good: [
                ['Inteligência:', 'análise de perfil de Supply via XML/NF-e e curva ABC.'],
                ['Estoque:', 'ponto de pedido automático vinculado às OS abertas.'],
                ['Negociação:', 'histórico de preços e compras programadas com margem.']
            ]
        },
        {
            kicker: 'DIAGNÓSTICO 04/04 • AUTONOMIA DA DIRETORIA',
            impact: 'ESCALA DO NEGÓCIO',
            latBad: 'Presença física',
            latGood: 'Mobile 24/7',
            bad: [
                ['Dependência:', 'decisões param quando o dono sai da empresa.'],
                ['Rotina:', 'diretoria presa no operacional em vez de expandir vendas.'],
                ['Aprovações:', 'cotações e liberações perdidas em grupos de mensagem.']
            ],
            good: [
                ['Comando:', 'painel executivo completo no celular, tablet ou PC.'],
                ['Agilidade:', 'aprovação de compras e orçamentos em 1 toque.'],
                ['Liberdade:', 'empresa operando com método e governança própria.']
            ]
        }
    ];

    function renderLista(el, itens, icone) {
        if (!el) return;
        el.innerHTML = itens
            .map(([label, desc]) => `<li><i class="fa-solid ${icone}"></i> <span><strong>${label}</strong> ${desc}</span></li>`)
            .join('');
    }

    document.addEventListener('click', (event) => {
        const card = event.target.closest('.v71-dor-card[data-v71-idx]');
        if (!card) return;

        const idx = Number(card.getAttribute('data-v71-idx'));
        const dados = CENARIOS[idx];
        if (!dados) return;

        const container = card.closest('[data-v71-dors]');
        if (container) {
            container.querySelectorAll('.v71-dor-card').forEach((c) => c.classList.remove('active'));
        }
        card.classList.add('active');

        const scope = card.closest('section') || document;
        const setTxt = (id, val) => {
            const el = scope.querySelector('#' + id);
            if (el) el.textContent = val;
        };

        setTxt('v71-kicker', dados.kicker);
        setTxt('v71-impact', dados.impact);
        setTxt('v71-lat-bad', dados.latBad);
        setTxt('v71-lat-good', dados.latGood);
        setTxt('v71-bad-tag', dados.badTag);
        setTxt('v71-good-tag', dados.goodTag);

        renderLista(scope.querySelector('#v71-bad-list'), dados.bad, 'fa-circle-xmark');
        renderLista(scope.querySelector('#v71-good-list'), dados.good, 'fa-circle-check');
    });
})();
/* =========================================
   PATCH V7.2: SYNC AO VIVO MULTI-DISPOSITIVOS
   ========================================= */
(function initDispositivosV72() {
    let segundos = 4 * 3600 + 28 * 60 + 15;
    let estado = 'run';

    function formatarTempo(total) {
        const h = String(Math.floor(total / 3600)).padStart(2, '0');
        const m = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
        const s = String(total % 60).padStart(2, '0');
        return `${h}:${m}:${s}`;
    }

    setInterval(() => {
        if (estado !== 'run') return;
        const timerEl = document.getElementById('v72-timer');
        if (!timerEl) return;
        segundos += 1;
        timerEl.textContent = formatarTempo(segundos);
    }, 1000);

    function pulsarSync(mensagem) {
        const pill = document.getElementById('v72-sync-pill');
        const pillTxt = document.getElementById('v72-sync-text');
        const row = document.getElementById('v72-dt-os41');
        const links = document.querySelectorAll('.v72-sync-link');

        if (pillTxt) pillTxt.textContent = mensagem;
        if (pill) {
            pill.classList.add('flash');
            setTimeout(() => pill.classList.remove('flash'), 900);
        }
        if (row) {
            row.classList.add('highlight-sync');
            setTimeout(() => row.classList.remove('highlight-sync'), 900);
        }
        links.forEach((l) => {
            l.classList.remove('pulsing');
            void l.offsetWidth;
            l.classList.add('pulsing');
        });
    }

    document.addEventListener('click', (event) => {
        const btn = event.target.closest('.v72-tb-btn[data-v72-action]');
        if (!btn) return;

        const acao = btn.getAttribute('data-v72-action');
        estado = acao;

        const scope = btn.closest('section') || document;
        scope.querySelectorAll('.v72-tb-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        const timerEl = scope.querySelector('#v72-timer');
        const tbState = scope.querySelector('#v72-tb-state');
        const dtBadge = scope.querySelector('#v72-dt-badge');
        const dtRev = scope.querySelector('#v72-dt-rev');
        const dtMargin = scope.querySelector('#v72-dt-margin');
        const phMargin = scope.querySelector('#v72-ph-margin');
        const phAlert = scope.querySelector('#v72-ph-alert');
        const phAlertTxt = scope.querySelector('#v72-ph-alert-txt');
        const b1Val = scope.querySelector('#v72-b1-val');
        const b1Fill = scope.querySelector('#v72-b1-fill');

        timerEl?.classList.remove('paused', 'done');

        if (acao === 'run') {
            if (tbState) { tbState.textContent = '● Apontamento Online'; tbState.className = 'c-green'; }
            if (dtBadge) { dtBadge.textContent = 'Tornearia 85%'; dtBadge.className = 'v72-badge ok'; }
            if (dtRev) dtRev.textContent = 'R$ 342,8k';
            if (dtMargin) dtMargin.textContent = '28,4%';
            if (phMargin) phMargin.textContent = '28,4%';
            if (b1Val) b1Val.textContent = '85%';
            if (b1Fill) { b1Fill.style.height = '85%'; b1Fill.className = 'fill-blue'; }
            if (phAlert) {
                phAlert.className = 'v72-ph-alert ok';
                phAlert.querySelector('i').className = 'fa-solid fa-circle-check';
            }
            if (phAlertTxt) phAlertTxt.textContent = 'OS-041 ativa na Tornearia (85%)';
            pulsarSync('SINCRONIZADO: OS-041 EM EXECUÇÃO NAS 3 TELAS');
        } else if (acao === 'pause') {
            timerEl?.classList.add('paused');
            if (tbState) { tbState.textContent = '● Pausa Setup Registrada'; tbState.className = 'c-amber'; }
            if (dtBadge) { dtBadge.textContent = 'Pausa Setup'; dtBadge.className = 'v72-badge warn'; }
            if (dtRev) dtRev.textContent = 'R$ 342,8k';
            if (dtMargin) dtMargin.textContent = '28,1%';
            if (phMargin) phMargin.textContent = '28,1%';
            if (b1Val) b1Val.textContent = '85%';
            if (b1Fill) { b1Fill.style.height = '85%'; b1Fill.className = 'fill-amber'; }
            if (phAlert) {
                phAlert.className = 'v72-ph-alert warn';
                phAlert.querySelector('i').className = 'fa-solid fa-triangle-exclamation';
            }
            if (phAlertTxt) phAlertTxt.textContent = 'Alerta: OS-041 pausada na fábrica';
            pulsarSync('SINCRONIZADO: ALERTA DE PAUSA ENVIADO AO PC E CELULAR');
        } else if (acao === 'done') {
            timerEl?.classList.add('done');
            if (tbState) { tbState.textContent = '● Etapa Finalizada 100%'; tbState.className = 'c-green'; }
            if (dtBadge) { dtBadge.textContent = 'Concluída 100%'; dtBadge.className = 'v72-badge ok'; }
            if (dtRev) dtRev.textContent = 'R$ 358,4k';
            if (dtMargin) dtMargin.textContent = '29,2%';
            if (phMargin) phMargin.textContent = '29,2%';
            if (b1Val) b1Val.textContent = '100%';
            if (b1Fill) { b1Fill.style.height = '100%'; b1Fill.className = 'fill-green'; }
            if (phAlert) {
                phAlert.className = 'v72-ph-alert ok';
                phAlert.querySelector('i').className = 'fa-solid fa-flag-checkered';
            }
            if (phAlertTxt) phAlertTxt.textContent = 'OS-041 finalizada! Pronta p/ expedição';
            pulsarSync('SINCRONIZADO: FATURAMENTO E MARGEM ATUALIZADOS');
        }
    });

    // Destaque suave ao passar o mouse nos cards inferiores
    document.addEventListener('mouseover', (event) => {
        const card = event.target.closest('.v72-role-card[data-v72-role]');
        if (!card) return;
        const role = card.getAttribute('data-v72-role');
        const section = card.closest('section');
        const stage = section?.querySelector('.v72-stage');
        if (!stage) return;

        stage.classList.add('has-focus');
        stage.querySelectorAll('.v72-device').forEach((d) => {
            d.classList.toggle('focused', d.getAttribute('data-v72-device') === role);
        });
    });

    document.addEventListener('mouseout', (event) => {
        const card = event.target.closest('.v72-role-card[data-v72-role]');
        if (!card) return;
        const section = card.closest('section');
        const stage = section?.querySelector('.v72-stage');
        if (!stage) return;

        stage.classList.remove('has-focus');
        stage.querySelectorAll('.v72-device').forEach((d) => d.classList.remove('focused'));
    });
})();
/* =========================================
   PATCH V7.3: INTERATIVIDADE DO ROADMAP (5 FASES)
   ========================================= */
(function initRoadmapV73() {
    const FASES = [
        {
            tag: 'FASE 01 • MÊS 1',
            title: 'Imersão na Operação & Desenho Sob Medida',
            what: 'Acompanhamos o fluxo real de orçamento, compras e chão de fábrica antes de codar cada tela — garantindo que o Aether fale a língua da VETEC.',
            vetec: 'Envio da base de XMLs/NF-e históricas e alinhamentos curtos com os responsáveis de cada setor.'
        },
        {
            tag: 'FASE 02 • MÊS 2',
            title: 'Infraestrutura Cloud & Saneamento da Base',
            what: 'Provisionamos o ambiente seguro na nuvem, eliminamos duplicidades das planilhas atuais e estruturamos clientes, fornecedores, insumos e equipes.',
            vetec: 'Validação das planilhas atuais de cadastro e definição dos níveis de permissão por usuário.'
        },
        {
            tag: 'FASE 03 • MESES 3–4',
            title: 'Ciclo Comercial, OS & Inteligência de Supply',
            what: 'Orçamentos viram Ordens de Serviço em 1 clique, compras importam XML de NF-e automaticamente e o motor de Supply aponta onde negociar melhor.',
            vetec: 'Uso assistido das equipes de Orçamento, Engenharia e Compras em obras reais.'
        },
        {
            tag: 'FASE 04 • MESES 5–6',
            title: 'Chão de Fábrica, RH & Custos Reais por OS',
            what: 'Tablets no galpão registram horas reais de usinagem e solda, RH controla NRs/ASOs e o Financeiro passa a mostrar a margem real de cada obra.',
            vetec: 'Teste piloto de apontamento com líderes de produção e validação do fluxo financeiro.'
        },
        {
            tag: 'FASE 05 • MESES 7–8 + 90 DIAS',
            title: 'Capacitação Completa, Virada & Operação Assistida',
            what: 'Liberamos o painel mobile da diretoria, concluímos o treinamento prático por trilha e acompanhamos a operação de perto por 90 dias após o Go-Live.',
            vetec: 'Participação da equipe nas trilhas de treinamento e reuniões quinzenais de ajuste fino.'
        }
    ];

    document.addEventListener('click', (event) => {
        const card = event.target.closest('.v73-card[data-v73-idx]');
        if (!card) return;

        const idx = Number(card.getAttribute('data-v73-idx'));
        const dados = FASES[idx];
        if (!dados) return;

        const group = card.closest('[data-v73-phases]');
        if (group) {
            group.querySelectorAll('.v73-card').forEach((c) => c.classList.remove('active'));
        }
        card.classList.add('active');

        const scope = card.closest('section') || document;
        const setTxt = (id, val) => {
            const el = scope.querySelector('#' + id);
            if (el) el.textContent = val;
        };

        setTxt('v73-d-tag', dados.tag);
        setTxt('v73-d-title', dados.title);
        setTxt('v73-d-what', dados.what);
        setTxt('v73-d-vetec', dados.vetec);
    });
})();
/* =========================================
   PATCH V7.4: TOPOLOGIA INTERATIVA ECOSSISTEMA AETHER
   ========================================= */
(function initEcossistemaV74() {
    const SETORES = [
        {
            badge: '01 • COMERCIAL',
            titulo: 'Orçamento aprovado vira OS em 1 clique:',
            desc: 'envia lista de materiais para Supply, metas de horas para o PCP e margem prevista para o Financeiro.'
        },
        {
            badge: '02 • ENGENHARIA & PCP',
            titulo: 'Ordem de Serviço estruturada no centro:',
            desc: 'organiza desenhos, etapas, prazos e libera automaticamente a fila de produção nos tablets da fábrica.'
        },
        {
            badge: '03 • CHÃO DE FÁBRICA',
            titulo: 'Apontamento em tempo real no tablet:',
            desc: 'cada hora de usinagem ou solda atualiza o progresso da OS e apropria o custo real sem fichas de papel.'
        },
        {
            badge: '04 • SUPPLY & ESTOQUE',
            titulo: 'Inteligência de Compras via XML/NF-e:',
            desc: 'dá entrada automática na nota, vincula insumos à obra e atualiza a Curva ABC e o perfil de fornecedores.'
        },
        {
            badge: '05 • RH & SST',
            titulo: 'Equipe regularizada e alocada por obra:',
            desc: 'controla vencimento de ASO, NRs e horas da equipe, integrando o custo real de mão de obra à OS.'
        },
        {
            badge: '06 • FINANCEIRO',
            titulo: 'Margem real por contrato ao vivo:',
            desc: 'cruza faturamento, notas fiscais de compra e horas apontadas para entregar DRE e fluxo de caixa confiáveis.'
        },
        {
            badge: '07 • DIRETORIA MOBILE',
            titulo: 'Comando total na palma da mão:',
            desc: 'consolida alertas críticos, aprovações rápidas de compra e indicadores de margem no PC ou celular.'
        }
    ];

    let tourTimer = null;
    let passoAtual = 0;

    function ativarNo(scope, idx) {
        const dados = SETORES[idx];
        if (!dados) return;

        scope.querySelectorAll('.v74-node').forEach((n) => {
            n.classList.toggle('active', Number(n.getAttribute('data-v74-node')) === idx);
        });
        scope.querySelectorAll('[data-v74-line]').forEach((l) => {
            l.classList.toggle('active', Number(l.getAttribute('data-v74-line')) === idx);
        });
        scope.querySelectorAll('[data-v74-flow]').forEach((f) => {
            f.classList.toggle('active', Number(f.getAttribute('data-v74-flow')) === idx);
        });

        const core = scope.querySelector('#v74-core');
        if (core) {
            core.classList.add('pulse-hit');
            setTimeout(() => core.classList.remove('pulse-hit'), 380);
        }

        const badge = scope.querySelector('#v74-ins-badge');
        const text = scope.querySelector('#v74-ins-text');
        if (badge) badge.textContent = dados.badge;
        if (text) text.innerHTML = `<strong>${dados.titulo}</strong> ${dados.desc}`;
    }

    function pararTour(scope) {
        if (tourTimer) {
            clearInterval(tourTimer);
            tourTimer = null;
        }
        const btn = scope?.querySelector('#v74-sim-btn') || document.querySelector('#v74-sim-btn');
        if (btn) {
            btn.classList.remove('running');
            btn.innerHTML = '<i class="fa-solid fa-play"></i> <span>Simular Fluxo de OS</span>';
        }
    }

    document.addEventListener('click', (event) => {
        const node = event.target.closest('.v74-node[data-v74-node]');
        if (node) {
            const scope = node.closest('section') || document;
            pararTour(scope);
            passoAtual = Number(node.getAttribute('data-v74-node'));
            ativarNo(scope, passoAtual);
            return;
        }

        const simBtn = event.target.closest('#v74-sim-btn');
        if (simBtn) {
            const scope = simBtn.closest('section') || document;
            if (tourTimer) {
                pararTour(scope);
                return;
            }

            simBtn.classList.add('running');
            simBtn.innerHTML = '<i class="fa-solid fa-stop"></i> <span>Pausar Simulação</span>';

            passoAtual = 0;
            ativarNo(scope, passoAtual);

            tourTimer = setInterval(() => {
                passoAtual = (passoAtual + 1) % SETORES.length;
                ativarNo(scope, passoAtual);
            }, 2200);
        }
    });
})();
/* =========================================
   PATCH V8.3: TECLA ENTER NA CAPA AETHER
   ========================================= */
(function initCapaEnterV83() {
    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter') return;
        const btn = document.getElementById('v83-start-btn');
        if (btn && btn.getAttribute('href')) {
            window.location.href = btn.getAttribute('href');
        }
    });
})();
