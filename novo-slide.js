const fs = require('fs');
const path = require('path');

const label = process.argv[2];
const customFile = process.argv[3];

if (!label) {
    console.log('\nUso: node novo-slide.js "Nome na Navegação" [nome-do-arquivo.html]');
    console.log('Exemplo: node novo-slide.js "Segurança" slide-seguranca.html\n');
    process.exit(1);
}

const slug = label
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const fileName = customFile
    ? (customFile.endsWith('.html') ? customFile : customFile + '.html')
    : `slide-${slug}.html`;

const template = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${label} | ERP</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <nav class="side-nav"></nav>

    <section class="container hidden">
        <div style="text-align: left; margin-bottom: 2rem; width: 100%; max-width: 1100px; margin: 0 auto 2rem auto;">
            <span class="mono-kicker">// NOVO SLIDE</span>
            <h2 class="title-section" style="border: none; padding: 0; font-size: 2.5rem; margin-top: 0.5rem;">${label}</h2>
            <p class="subtitle" style="padding: 0;">Edite o arquivo ${fileName} para adicionar o conteúdo deste slide.</p>
        </div>

        <div class="card" style="max-width: 1100px; width: 100%; margin: 0 auto;">
            <h3><i class="fa-solid fa-layer-group"></i> Conteúdo</h3>
            <p>A navegação lateral e as setas do teclado já foram atualizadas automaticamente via slides-config.js.</p>
        </div>
    </section>

    <script src="slides-config.js"></script>
    <script src="script.js"></script>
</body>
</html>
`;

const filePath = path.join(__dirname, fileName);
if (fs.existsSync(filePath)) {
    console.error(`❌ O arquivo ${fileName} já existe.`);
    process.exit(1);
}

fs.writeFileSync(filePath, template, 'utf8');

const configPath = path.join(__dirname, 'slides-config.js');
let config = fs.readFileSync(configPath, 'utf8');
const idx = config.lastIndexOf('];');
if (idx !== -1) {
    const before = config.slice(0, idx).trimEnd();
    const comma = before.endsWith(',') || before.endsWith('[') ? '' : ',';
    const entry = `    { file: '${fileName}', label: '${label}' }`;
    config = `${before}${comma}\n${entry}\n];\n`;
    fs.writeFileSync(configPath, config, 'utf8');
}

console.log(`✅ Slide criado: ${fileName}`);
console.log(`✅ Adicionado ao slides-config.js (rótulo: "${label}")`);
console.log(`💡 Dica: abra slides-config.js e mova a linha para a posição desejada.\n`);
