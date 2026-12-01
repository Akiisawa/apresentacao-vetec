/**
 * PATCH V8.7 — Polimento do Slide 8 (Barra Pós-Implantação em 1 linha + Fix textos)
 * Execute com: node patch-slide8-v2.js
 */

const fs = require('fs');
const path = require('path');

const CONFIG = {
    marcaNome: 'DOT',
    produtoNome: 'Aether',
    valorImplantacao: 'R$ 60.000',
    entradaMinima: 'R$ 5.000',
    infraCloudFaixa: 'R$ 230 – R$ 500/mês',
    mensalidadeSuporte: 'R$ 1.200/mês',
    totalMensalEstimado: 'R$ 1.430 – R$ 1.700/mês'
};

function resolverDiretorioBase() {
    const cwd = process.cwd();
    const candidatos = [cwd, path.join(cwd, 'apresentacao-vetec-v2')];
    for (const dir of candidatos) {
        if (fs.existsSync(path.join(dir, 'style.css'))) return dir;
    }
    return cwd;
}

const BASE_DIR = resolverDiretorioBase();
const BACKUP_DIR = path.join(BASE_DIR, '_backup_v87_slide8');

function garantirBackup(filePath) {
    if (!fs.existsSync(filePath)) return;
    if (!fs.existsSync(BACKUP_DIR)) fs.mkdirSync(BACKUP_DIR, { recursive: true });
    const dest = path.join(BACKUP_DIR, path.basename(filePath));
    if (!fs.existsSync(dest)) fs.copyFileSync(filePath, dest);
}

// =========================================================================
// 1. NOVA SECTION DO SLIDE 8 (GRID TRAVADO NO RODAPÉ + TEXTOS CORRIGIDOS)
// =========================================================================
const novaSectionSlide8 = `<section id="investimento" class="container v87-invest-section">
    <div class="v87-head">
        <span class="mono-kicker"><i class="fa-solid fa-file-signature"></i> PROPOSTA COMERCIAL • ${CONFIG.marcaNome} × ${CONFIG.produtoNome.toUpperCase()}</span>
        <h2 class="title-section v87-title"><i class="fa-solid fa-handshake"></i> Investimento & Pós-Implantação</h2>
        <p class="subtitle v87-subtitle">Escopo fechado com consultoria e capacitação inclusas, usuários ilimitados e previsibilidade no pós-entrega.</p>
    </div>

    <div class="v87-main-grid">
        <!-- COLUNA ESQUERDA: ESCOPO INCLUSO NOS 60K -->
        <div class="v87-pillars-col">
            <div class="v87-item-card">
                <div class="v87-item-icon"><i class="fa-solid fa-layer-group"></i></div>
                <div class="v87-item-body">
                    <div class="v87-item-top">
                        <h4>1. Plataforma ${CONFIG.produtoNome} (7 Módulos)</h4>
                        <span class="status-pill pill-info">INCLUSO</span>
                    </div>
                    <p>Comercial, Engenharia/OS, Fábrica (Tablet), Estoque/Compras, Financeiro, RH/NRs e Mobile — <strong>usuários ilimitados</strong>.</p>
                </div>
            </div>

            <div class="v87-item-card v87-item-highlight">
                <div class="v87-item-icon icon-green"><i class="fa-solid fa-compass-drafting"></i></div>
                <div class="v87-item-body">
                    <div class="v87-item-top">
                        <h4>2. Consultoria Estratégica & Supply (NF-e)</h4>
                        <span class="status-pill pill-ok">VALOR AGREGADO</span>
                    </div>
                    <p>Mapeamento de processos, arquitetura de TI/infraestrutura e <strong>análise de perfil via XML/NF-e</strong> para inteligência de compras.</p>
                </div>
            </div>

            <div class="v87-item-card">
                <div class="v87-item-icon"><i class="fa-solid fa-graduation-cap"></i></div>
                <div class="v87-item-body">
                    <div class="v87-item-top">
                        <h4>3. Capacitação do Time + Go-Live Assistido</h4>
                        <span class="status-pill pill-ok">INCLUSO</span>
                    </div>
                    <p>Treinamento prático por setor (Diretoria, Adm/Compras/RH e Fábrica) com <strong>operação assistida</strong> na virada.</p>
                </div>
            </div>
        </div>

        <!-- COLUNA DIREITA: CARD HERO DOS 60K -->
        <div class="v87-hero-card">
            <div class="v87-hero-top">
                <div class="v87-hero-brand">
                    <div class="v87-hero-ico"><i class="fa-solid fa-rocket"></i></div>
                    <div>
                        <h3>Implantação Completa ${CONFIG.produtoNome}</h3>
                        <p>Software Sob Medida + Consultoria + Capacitação</p>
                    </div>
                </div>
                <span class="v87-hero-tag">CHAVE NA MÃO</span>
            </div>

            <div class="v87-price-box">
                <span class="v87-price-label">INVESTIMENTO ÚNICO DE IMPLANTAÇÃO</span>
                <div class="v87-price-value">${CONFIG.valorImplantacao}</div>
                <span class="v87-price-sub"><i class="fa-solid fa-check"></i> Consultoria & Capacitação já inclusas</span>
            </div>

            <div class="v87-payment-strip">
                <div class="v87-pay-title"><i class="fa-solid fa-handshake-angle"></i> Condição Flexível de Pagamento</div>
                <p>Entrada mínima de <strong>${CONFIG.entradaMinima}</strong> no kick-off e saldo parcelado conforme entregas acordadas.</p>
            </div>

            <div class="v87-hero-checks">
                <span><i class="fa-solid fa-circle-check"></i> Usuários e OS ilimitados</span>
                <span><i class="fa-solid fa-circle-check"></i> Perfil Supply via NF-e</span>
                <span><i class="fa-solid fa-circle-check"></i> Capacitação da equipe</span>
                <span><i class="fa-solid fa-circle-check"></i> Operação assistida</span>
            </div>
        </div>
    </div>

    <!-- RODAPÉ EM GRID ÚNICO (SEM QUEBRA DE LINHA NO DESKTOP) -->
    <div class="v87-opex-bar">
        <div class="v87-opex-head">
            <span class="mono-accent"><i class="fa-solid fa-rotate"></i> PÓS-IMPLANTAÇÃO</span>
            <small>Inicia só após entrega e garantia • Zero taxa por usuário</small>
        </div>

        <div class="v87-opex-cell">
            <span class="v87-opex-lbl"><i class="fa-solid fa-cloud"></i> Infra Cloud Brasil</span>
            <small>VPS + DB + Backup diário</small>
            <strong>${CONFIG.infraCloudFaixa}</strong>
        </div>

        <div class="v87-opex-op" aria-hidden="true"><i class="fa-solid fa-plus"></i></div>

        <div class="v87-opex-cell">
            <span class="v87-opex-lbl"><i class="fa-solid fa-shield-halved"></i> Sustentação ${CONFIG.marcaNome}</span>
            <small>SLA + Suporte + Melhorias</small>
            <strong>${CONFIG.mensalidadeSuporte}</strong>
        </div>

        <div class="v87-opex-total">
            <span>TOTAL MENSAL ESTIMADO</span>
            <strong>${CONFIG.totalMensalEstimado}</strong>
        </div>
    </div>
</section>`;

// =========================================================================
// 2. CSS V8.7 (LAYOUT EXECUTIVO 100VH + RODAPÉ EM GRID TRAVADO)
// =========================================================================
const cssV87 = `
/* =========================================
   PATCH V8.7: SLIDE 8 REFINADO (GRID ÚNICO)
   ========================================= */
.v87-invest-section {
    padding: 22px 5% 36px !important;
    justify-content: safe center;
    gap: 1.05rem;
}

.v87-head {
    width: 100%;
    max-width: 1140px;
    margin: 0 auto;
}

.v87-title {
    font-size: clamp(1.7rem, 2.4vw, 2.15rem) !important;
    margin-bottom: 0.3rem !important;
}

.v87-subtitle {
    font-size: 0.94rem !important;
    margin-bottom: 0 !important;
}

.v87-main-grid {
    display: grid;
    grid-template-columns: 1.12fr 0.88fr;
    gap: 1.35rem;
    width: 100%;
    max-width: 1140px;
    margin: 0 auto;
    align-items: stretch;
}

/* Coluna Esquerda */
.v87-pillars-col {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 0.85rem;
}

.v87-item-card {
    background: rgba(17, 34, 64, 0.72);
    border: 1px solid rgba(74, 144, 226, 0.25);
    border-radius: 12px;
    padding: 1rem 1.2rem;
    display: flex;
    align-items: center;
    gap: 1rem;
    flex: 1;
    transition: border-color 0.25s ease, transform 0.25s ease;
}

.v87-item-card:hover {
    border-color: var(--accent-blue);
    transform: translateX(4px);
}

.v87-item-highlight {
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.11) 0%, rgba(17, 34, 64, 0.84) 100%);
    border-color: rgba(16, 185, 129, 0.52);
}

.v87-item-icon {
    width: 42px;
    height: 42px;
    border-radius: 10px;
    background: rgba(37, 99, 235, 0.15);
    border: 1px solid rgba(74, 144, 226, 0.4);
    color: var(--accent-blue);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.1rem;
    flex-shrink: 0;
}

.v87-item-icon.icon-green {
    background: rgba(16, 185, 129, 0.16);
    border-color: rgba(16, 185, 129, 0.48);
    color: #34D399;
}

.v87-item-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
}

.v87-item-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
}

.v87-item-top h4 {
    color: #fff;
    font-size: 0.95rem;
    margin: 0;
}

.v87-item-body p {
    color: var(--text-muted);
    font-size: 0.81rem;
    line-height: 1.44;
    margin: 0;
}

.v87-item-body strong {
    color: var(--text-light);
}

/* Coluna Direita: Card Hero */
.v87-hero-card {
    background: linear-gradient(160deg, rgba(37, 99, 235, 0.2) 0%, rgba(9, 15, 34, 0.96) 100%);
    border: 2px solid var(--primary-blue);
    border-radius: 14px;
    padding: 1.3rem 1.4rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 0.85rem;
    box-shadow: 0 0 40px rgba(37, 99, 235, 0.18);
}

.v87-hero-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 10px;
}

.v87-hero-brand {
    display: flex;
    align-items: center;
    gap: 0.8rem;
}

.v87-hero-ico {
    width: 42px;
    height: 42px;
    border-radius: 10px;
    background: rgba(37, 99, 235, 0.24);
    border: 1px solid rgba(96, 165, 250, 0.5);
    color: #60A5FA;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.15rem;
    flex-shrink: 0;
}

.v87-hero-brand h3 {
    color: #fff;
    font-size: 1.04rem;
    margin: 0 0 2px 0;
    line-height: 1.2;
}

.v87-hero-brand p {
    color: var(--text-muted);
    font-size: 0.74rem;
    margin: 0;
}

.v87-hero-tag {
    background: var(--success-green);
    color: #fff;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.6rem;
    font-weight: 700;
    letter-spacing: 0.8px;
    padding: 4px 9px;
    border-radius: 6px;
    white-space: nowrap;
    flex-shrink: 0;
}

.v87-price-box {
    background: rgba(5, 9, 20, 0.72);
    border: 1px solid rgba(74, 144, 226, 0.32);
    border-radius: 11px;
    padding: 0.9rem 1rem;
    text-align: center;
}

.v87-price-label {
    display: block;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.65rem;
    color: var(--text-muted);
    letter-spacing: 1px;
}

.v87-price-value {
    font-family: 'Montserrat', sans-serif;
    font-size: clamp(2.2rem, 3.1vw, 2.8rem);
    font-weight: 800;
    color: #fff;
    line-height: 1.08;
    margin: 0.2rem 0;
    text-shadow: 0 0 22px rgba(96, 165, 250, 0.3);
}

.v87-price-sub {
    display: inline-block;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.69rem;
    color: #34D399;
}

.v87-payment-strip {
    background: rgba(16, 185, 129, 0.09);
    border: 1px solid rgba(16, 185, 129, 0.38);
    border-radius: 9px;
    padding: 0.7rem 0.95rem;
}

.v87-pay-title {
    font-family: 'Montserrat', sans-serif;
    font-size: 0.74rem;
    font-weight: 700;
    color: #34D399;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    margin-bottom: 0.22rem;
    display: flex;
    align-items: center;
    gap: 6px;
}

.v87-payment-strip p {
    margin: 0;
    font-size: 0.78rem;
    color: var(--text-light);
    line-height: 1.4;
}

.v87-payment-strip strong {
    color: #fff;
    font-family: 'JetBrains Mono', monospace;
}

.v87-hero-checks {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.45rem 0.75rem;
    font-size: 0.76rem;
    color: var(--text-light);
}

.v87-hero-checks span {
    display: flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
}

.v87-hero-checks i {
    color: #34D399;
    font-size: 0.85rem;
    flex-shrink: 0;
}

/* Rodapé Pós-Implantação: Grid Travado em 1 Única Linha */
.v87-opex-bar {
    width: 100%;
    max-width: 1140px;
    margin: 0 auto;
    background: rgba(8, 14, 30, 0.94);
    border: 1px solid rgba(74, 144, 226, 0.42);
    border-radius: 12px;
    padding: 0.85rem 1.25rem;
    display: grid;
    grid-template-columns: 1.2fr 1fr auto 1fr 1.15fr;
    align-items: center;
    gap: 1rem;
}

.v87-opex-head {
    display: flex;
    flex-direction: column;
    gap: 3px;
    padding-right: 1rem;
    border-right: 1px solid rgba(74, 144, 226, 0.25);
}

.v87-opex-head small {
    font-size: 0.7rem;
    color: var(--text-muted);
    line-height: 1.35;
}

.v87-opex-cell {
    display: flex;
    flex-direction: column;
    gap: 2px;
}

.v87-opex-lbl {
    font-size: 0.76rem;
    font-weight: 600;
    color: var(--text-light);
    white-space: nowrap;
}

.v87-opex-lbl i {
    color: var(--accent-blue);
    margin-right: 5px;
}

.v87-opex-cell small {
    font-size: 0.66rem;
    color: var(--text-muted);
}

.v87-opex-cell strong {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.88rem;
    color: #fff;
    margin-top: 2px;
    white-space: nowrap;
}

.v87-opex-op {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: rgba(37, 99, 235, 0.16);
    border: 1px solid rgba(74, 144, 226, 0.35);
    color: var(--accent-blue);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.72rem;
}

.v87-opex-total {
    background: linear-gradient(135deg, rgba(37, 99, 235, 0.22), rgba(16, 185, 129, 0.12));
    border: 1px solid rgba(74, 144, 226, 0.5);
    border-radius: 9px;
    padding: 0.58rem 0.95rem;
    display: flex;
    flex-direction: column;
    text-align: right;
    justify-self: stretch;
}

.v87-opex-total span {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.61rem;
    color: var(--accent-blue);
    letter-spacing: 0.8px;
}

.v87-opex-total strong {
    font-family: 'Montserrat', sans-serif;
    font-size: 1rem;
    color: #fff;
    margin-top: 2px;
    white-space: nowrap;
}

@media (max-width: 1020px) {
    .v87-main-grid { grid-template-columns: 1fr; }
    .v87-opex-bar { grid-template-columns: 1fr; gap: 0.85rem; }
    .v87-opex-head { border-right: none; padding-right: 0; border-bottom: 1px solid rgba(74, 144, 226, 0.2); padding-bottom: 0.65rem; }
    .v87-opex-op { display: none; }
    .v87-opex-total { text-align: left; }
}
`;

// =========================================================================
// 3. APLICAÇÃO SEGURA NOS ARQUIVOS
// =========================================================================
const slide8Path = path.join(BASE_DIR, 'slide-8.html');
if (fs.existsSync(slide8Path)) {
    garantirBackup(slide8Path);
    const htmlAtual = fs.readFileSync(slide8Path, 'utf8');
    if (/<section\b[\s\S]*?<\/section>/i.test(htmlAtual)) {
        const htmlNovo = htmlAtual.replace(/<section\b[\s\S]*?<\/section>/i, novaSectionSlide8);
        fs.writeFileSync(slide8Path, htmlNovo, 'utf8');
        console.log('[OK] slide-8.html atualizado mantendo a estrutura HTML completa.');
    }
} else {
    console.error(`[ERRO] slide-8.html não encontrado em ${BASE_DIR}`);
    process.exit(1);
}

const cssPath = path.join(BASE_DIR, 'style.css');
if (fs.existsSync(cssPath)) {
    garantirBackup(cssPath);
    let cssAtual = fs.readFileSync(cssPath, 'utf8');
    const marcador = 'PATCH V8.7:';
    if (cssAtual.includes(marcador)) {
        const idx = cssAtual.indexOf(marcador);
        const inicio = cssAtual.lastIndexOf('/*', idx);
        cssAtual = cssAtual.slice(0, inicio !== -1 ? inicio : idx).trimEnd() + '\n';
    }
    fs.writeFileSync(cssPath, cssAtual.trimEnd() + '\n' + cssV87.trimStart(), 'utf8');
    console.log('[OK] Estilos V8.7 aplicados em style.css.');
}

console.log('\n[CONCLUÍDO] Recarregue com Ctrl + F5 para ver o slide de Investimento alinhado!');