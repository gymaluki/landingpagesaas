module.exports = async (req, res) => {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end(PAGE);
};

const PAGE = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Forboox — Afiliados</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
:root{--bg:#090b10;--card:#12151c;--border:rgba(255,255,255,.12);--gold:#f8c000;--text:#fff;--muted:#9aa3af}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font-family:'DM Sans',system-ui,sans-serif;padding:32px 16px 80px}
.wrap{max-width:860px;margin:0 auto}
h1{font-size:26px;margin:0 0 4px}
p.sub{color:var(--muted);margin:0 0 28px}
.card{background:var(--card);border:1px solid var(--border);border-radius:16px;padding:24px;margin-bottom:28px}
.card h2{font-size:17px;margin:0 0 18px}
label{display:block;font-size:13px;color:var(--muted);margin-bottom:6px}
.field{margin-bottom:16px}
input{width:100%;background:#0d0f15;border:1px solid var(--border);border-radius:10px;padding:12px 14px;color:#fff;font-size:14px;font-family:inherit}
input:focus{outline:none;border-color:var(--gold)}
button{cursor:pointer;border:none;border-radius:10px;padding:13px 22px;font-weight:600;font-size:14px;font-family:inherit}
.btn-primary{background:var(--gold);color:#17120a}
.btn-primary:disabled{opacity:.6;cursor:default}
.msg{font-size:13px;margin-top:12px}
.msg.err{color:#ff6b6b}
.msg.ok{color:#8ef0a3}
table{width:100%;border-collapse:collapse}
th,td{text-align:left;padding:10px 8px;border-bottom:1px solid var(--border);font-size:13px;vertical-align:top}
th{color:var(--muted);font-weight:500}
.link{color:var(--gold);word-break:break-all;text-decoration:none}
.link:hover{text-decoration:underline}
.small{color:var(--muted);font-size:12px}
.del{background:transparent;border:1px solid var(--border);color:#ff8c8c;padding:7px 12px;border-radius:8px;font-size:12px}
.copy{background:transparent;border:1px solid var(--border);color:var(--text);padding:6px 10px;border-radius:8px;font-size:12px;margin-left:6px}
.empty{color:var(--muted);font-size:13px;padding:12px 0}
</style></head>
<body>
<div class="wrap" id="lock" style="max-width:380px;margin-top:12vh">
  <div class="card">
    <h2>Painel de afiliados</h2>
    <form id="lockForm">
      <div class="field"><label>Senha</label><input id="senha" type="password" required autofocus></div>
      <button class="btn-primary" type="submit">Entrar</button>
      <div class="msg err" id="lockMsg"></div>
    </form>
  </div>
</div>
<div class="wrap" id="painel" style="display:none">
  <h1>Painel de afiliados — Forboox</h1>
  <p class="sub">Cadastre um afiliado, escolha o slug e os links de checkout dele. O link do afiliado vai ser <b>www.forboox.com.br/&lt;slug&gt;</b>.</p>

  <div class="card">
    <h2>Novo afiliado</h2>
    <form id="form">
      <div class="field"><label>Nome do afiliado</label><input id="name" placeholder="Ex: João Silva" required></div>
      <div class="field"><label>Slug (vai depois da barra, só letras/números/hífen)</label><input id="slug" placeholder="Ex: vendas, oferta, mlx, k7" required><div class="small" style="margin-top:6px">Não use o seu nome nem o nome de ninguém. Coloque uma palavra que faça sentido (ex: vendas, oferta) ou umas letras quaisquer (ex: mlx, k7).</div></div>
      <div class="field"><label>Link do checkout (anual)</label><input id="checkout_url" placeholder="https://checkout.applyfy.com.br/..." required></div>
      <div class="field"><label>Link do mensal</label><input id="monthly_url" placeholder="https://checkout.applyfy.com.br/..." required></div>
      <button class="btn-primary" type="submit" id="submitBtn">Criar link de afiliado</button>
      <div class="msg" id="msg"></div>
    </form>
  </div>

  <div class="card">
    <h2>Afiliados cadastrados</h2>
    <div id="listWrap"><div class="empty">Carregando...</div></div>
  </div>
</div>

<script>
let senha = sessionStorage.getItem('senhaAfiliados') || '';
const H = () => ({ 'x-senha': senha });
function travar(m){ document.getElementById('painel').style.display='none'; document.getElementById('lock').style.display='block'; document.getElementById('lockMsg').textContent = m || ''; }
function abrir(){ document.getElementById('lock').style.display='none'; document.getElementById('painel').style.display='block'; loadList(); }
document.getElementById('lockForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  senha = document.getElementById('senha').value;
  const r = await fetch('/api/affiliates', { headers: H() });
  if (r.status === 401) { travar('Senha incorreta.'); return; }
  sessionStorage.setItem('senhaAfiliados', senha);
  abrir();
});
const form = document.getElementById('form');
const msg = document.getElementById('msg');
const submitBtn = document.getElementById('submitBtn');
const listWrap = document.getElementById('listWrap');

function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

async function loadList(){
  listWrap.innerHTML = '<div class="empty">Carregando...</div>';
  try{
    const r = await fetch('/api/affiliates', { headers: H() });
    if (r.status === 401) { sessionStorage.removeItem('senhaAfiliados'); travar('Digite a senha.'); return; }
    const data = await r.json();
    if(!Array.isArray(data) || data.length === 0){
      listWrap.innerHTML = '<div class="empty">Nenhum afiliado cadastrado ainda.</div>';
      return;
    }
    const rows = data.map(a => {
      const link = location.origin + '/' + a.slug;
      return '<tr>'
        + '<td>' + escapeHtml(a.name) + '</td>'
        + '<td><a class="link" href="' + link + '" target="_blank">' + link + '</a>'
        + '<button class="copy" data-link="' + link + '">Copiar</button></td>'
        + '<td><button class="del" data-id="' + a.id + '">Excluir</button></td>'
        + '</tr>';
    }).join('');
    listWrap.innerHTML = '<table><thead><tr><th>Nome</th><th>Link do afiliado</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>';

    listWrap.querySelectorAll('.copy').forEach(b => b.addEventListener('click', () => {
      navigator.clipboard.writeText(b.dataset.link);
      b.textContent = 'Copiado!';
      setTimeout(() => b.textContent = 'Copiar', 1500);
    }));
    listWrap.querySelectorAll('.del').forEach(b => b.addEventListener('click', async () => {
      if(!confirm('Excluir este afiliado?')) return;
      b.disabled = true;
      await fetch('/api/affiliates?id=' + encodeURIComponent(b.dataset.id), { method: 'DELETE', headers: H() });
      loadList();
    }));
  }catch(e){
    listWrap.innerHTML = '<div class="empty">Não foi possível carregar a lista.</div>';
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  msg.textContent = '';
  msg.className = 'msg';
  submitBtn.disabled = true;
  submitBtn.textContent = 'Salvando...';

  const payload = {
    name: document.getElementById('name').value,
    slug: document.getElementById('slug').value,
    checkout_url: document.getElementById('checkout_url').value,
    monthly_url: document.getElementById('monthly_url').value,
  };

  try{
    const r = await fetch('/api/affiliates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...H() },
      body: JSON.stringify(payload),
    });
    const data = await r.json();
    if(!r.ok){
      msg.textContent = data.error || 'Erro ao salvar.';
      msg.className = 'msg err';
    } else {
      msg.textContent = 'Afiliado criado! Link: ' + location.origin + '/' + data.slug;
      msg.className = 'msg ok';
      form.reset();
      loadList();
    }
  }catch(e){
    msg.textContent = 'Erro ao salvar.';
    msg.className = 'msg err';
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Criar link de afiliado';
  }
});

if (senha) abrir();
</script>
</body></html>`;
