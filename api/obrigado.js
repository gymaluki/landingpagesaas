function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

module.exports = async (req, res) => {
  const email = String(req.query.email || req.query.customer_email || req.query.buyer_email || '').trim();
  const password = '12345678';

  const emailBlock = email
    ? `<div class="row"><span class="label">E-mail</span><span class="value">${escapeHtml(email)}</span></div>`
    : `<div class="row"><span class="label">E-mail</span><span class="value">o mesmo que você usou na compra</span></div>`;

  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Obrigado — Forboox</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#090b10;color:#fff;font-family:'DM Sans',system-ui,sans-serif;padding:24px}
.card{max-width:460px;width:100%;background:#12151c;border:1px solid rgba(255,255,255,.12);border-radius:20px;padding:36px 32px;text-align:center}
.check{width:64px;height:64px;border-radius:50%;background:rgba(248,192,0,.15);display:flex;align-items:center;justify-content:center;margin:0 auto 20px}
h1{font-size:22px;margin:0 0 8px}
p.sub{color:#9aa3af;font-size:14px;margin:0 0 28px;line-height:1.5}
.box{background:#0d0f15;border:1px solid rgba(255,255,255,.1);border-radius:14px;padding:18px 20px;text-align:left;margin-bottom:28px}
.row{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.06)}
.row:last-child{border-bottom:none}
.label{color:#9aa3af;font-size:13px}
.value{font-weight:600;font-size:14px;word-break:break-all;text-align:right}
a.btn{display:block;background:#f8c000;color:#17120a;font-weight:700;text-decoration:none;padding:15px;border-radius:12px;font-size:15px}
.note{color:#9aa3af;font-size:12px;margin-top:18px;line-height:1.5}
</style></head>
<body>
<div class="card">
  <div class="check">
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#f8c000" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
  </div>
  <h1>Obrigado pela sua compra!</h1>
  <p class="sub">Seu acesso ao Forboox já está liberado. Use os dados abaixo para entrar no painel.</p>
  <div class="box">
    ${emailBlock}
    <div class="row"><span class="label">Senha</span><span class="value">${password}</span></div>
  </div>
  <a class="btn" href="https://www.forboox.com" target="_blank" rel="noopener">Entrar no painel</a>
  <p class="note">Por segurança, recomendamos trocar sua senha assim que fizer o primeiro login.</p>
</div>
</body></html>`;

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end(html);
};
