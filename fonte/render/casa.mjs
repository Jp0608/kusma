// Renderiza as oito imagens de antes e depois de "Como funciona" (as cenas 3D de fonte/render/casa.html) no Chromium
// sem tela e grava em fonte/originais/conserto-<tipo>-<lado>.png (1620 × 1080, 3 : 2; rende em 2× e reduz).
// Rodar da raiz do projeto: node fonte/render/casa.mjs            (as oito, tamanho final)
//                           node fonte/render/casa.mjs --rascunho <pasta> [nomes...]   (1×, para conferir rápido)
// Precisa do three (devDependency) e de um Playwright com Chromium (PLAYWRIGHT=/caminho/do/playwright, se não achar).
import http from 'node:http';
import { createRequire } from 'node:module';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join, dirname, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url)), RAIZ = join(AQUI, '..', '..');
const req = createRequire(join(RAIZ, 'package.json'));
const sharp = req('sharp');
let chromium;
for (const p of [process.env.PLAYWRIGHT, 'playwright', '/opt/node-tools/node_modules/playwright'].filter(Boolean)) {
  try { ({ chromium } = req(p)); break; } catch { /* tenta o próximo */ }
}
if (!chromium) throw new Error('não achei o Playwright: instale ou aponte com PLAYWRIGHT=/caminho/do/playwright');

// as oito versões. Cada passo tem a sua cena e a sua câmera (o par de antes e depois de um passo usa a mesma, porque
// a foto vira em ladrilhos de uma para a outra): o painel é a ilha inteira; os créditos, a conta de luz com as moedas;
// a noite, a empena e o poste de perto; a chuva, o telhado visto de cima.
const CAM = {
  conta: { az: -22, el: 13, dist: 20.2, alvo: [0.3, 1.8, 0.2] },
  noite: { az: 60, el: 8, dist: 15.2, alvo: [1.75, 2.35, -0.3] },
  chuva: { az: 20, el: 43, dist: 14.2, alvo: [-0.35, 3.0, 0.75] },
};
const VERSOES = {
  'conserto-painel-antes': { paineis: false, modo: 'dia' },
  'conserto-painel-depois': { paineis: true, modo: 'dia' },
  'conserto-credito-antes': { cena: 'conta', cam: CAM.conta, paineis: true, modo: 'ouro', janelas: 'acesas', setas: 'usa', lampada: true, astro: [-0.74, 0.66, 30, 1.0], fundo: { luz: [0.5, 0.5], chao: 0.93 } },
  'conserto-credito-depois': { cena: 'conta', cam: CAM.conta, paineis: true, modo: 'ouro', setas: 'credito', credito: true, astro: [-0.74, 0.66, 30, 1.0], fundo: { luz: [0.5, 0.5], chao: 0.93 } },
  'conserto-noite-antes': { cam: CAM.noite, paineis: true, modo: 'tarde', setas: 'casa-rede', astro: [-0.7, 0.2, 30, 1.25], fundo: { luz: [0.2, 0.62], chao: null } },
  'conserto-noite-depois': { cam: CAM.noite, paineis: true, modo: 'noite', setas: 'rede-casa', astro: [-0.68, 0.62, 30, 1.0], fundo: { luz: [0.5, 0.5], chao: null } },
  'conserto-chuva-antes': { cam: CAM.chuva, paineis: true, modo: 'dia', setas: 'painel-casa', astro: [-0.76, 0.7, 26, 0.9], fundo: { luz: [0.5, 0.4], chao: null } },
  'conserto-chuva-depois': { cam: CAM.chuva, paineis: true, modo: 'chuva', setas: 'painel-casa', forca: 0.55, gotas: true, astro: null, nuvens: [[-0.62, 0.7, 12.5, 0.62, '#dfe6f1'], [0.1, 0.8, 13.5, 0.55, '#cfd8e6'], [0.7, 0.66, 12.5, 0.6, '#dfe6f1']], fundo: { luz: [0.5, 0.4], chao: null } },
};

const args = process.argv.slice(2);
const rascunho = args[0] === '--rascunho';
const saida = rascunho ? args[1] : join(RAIZ, 'fonte', 'originais');
const nomes = (rascunho ? args.slice(2) : args).filter((n) => VERSOES[n]);
const lista = nomes.length ? nomes : Object.keys(VERSOES);
await mkdir(saida, { recursive: true });

const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
const servidor = http.createServer(async (pedido, resposta) => {
  try {
    const caminho = normalize(decodeURIComponent(new URL(pedido.url, 'http://x').pathname));
    const arq = join(RAIZ, caminho);
    if (!arq.startsWith(RAIZ)) throw new Error('fora');
    resposta.writeHead(200, { 'content-type': TIPOS[extname(arq)] || 'application/octet-stream' });
    resposta.end(await readFile(arq));
  } catch { resposta.writeHead(404); resposta.end(); }
});
await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
const porta = servidor.address().port;

const LARG = rascunho ? 1620 : 3240;
const navegador = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const pagina = await navegador.newPage({ viewport: { width: 1200, height: 800 } });
  pagina.on('console', (m) => { if (m.type() === 'error') console.error('[pagina]', m.text()); });
  pagina.on('pageerror', (e) => console.error('[erro]', e.message));
  await pagina.goto(`http://127.0.0.1:${porta}/fonte/render/casa.html?w=${LARG}`);
  await pagina.waitForFunction('window.pronto === true', null, { timeout: 60000 });
  for (const nome of lista) {
    const t = Date.now();
    const { url, pontos } = await pagina.evaluate((o) => window.gera(o), VERSOES[nome]);
    const png = Buffer.from(url.split(',')[1], 'base64');
    const arq = join(saida, `${nome}.png`);
    if (rascunho) await writeFile(arq, png);
    else await sharp(png).resize({ width: 1620, height: 1080, kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toFile(arq);
    // os pontos da cena em frações da imagem: as camadas vivas do site (sections/consertos.css) usam estes números
    console.log(`${nome}  ${((Date.now() - t) / 1000).toFixed(1)} s  ${JSON.stringify(pontos)}`);
  }
} finally {
  await navegador.close();
  servidor.close();
}
