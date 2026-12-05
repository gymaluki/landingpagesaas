const fs = require('fs');
const path = require('path');
const { getAffiliateBySlug } = require('./_db');

const DEFAULT_MONTHLY_URL = 'https://checkout.applyfy.com.br/checkout/cmwnut48s08kt01q39z5x1el6?offer=M9LOE3B';
const DEFAULT_CHECKOUT_URL = 'https://checkout.applyfy.com.br/checkout/cmwnv14zs3amw01prtsbv5er2?offer=2ZLD9FT';

function notFoundPage() {
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Forboox</title></head>
<body style="margin:0;background:#090b10;color:#fff;font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;text-align:center">
<div>
<h1 style="font-size:22px;margin-bottom:10px">Esse link de afiliado não existe</h1>
<p style="color:#9aa3af;margin-bottom:24px">Confira o endereço ou volte para a página inicial.</p>
<a href="/" style="color:#17120a;background:#f8c000;padding:12px 22px;border-radius:10px;font-weight:600;text-decoration:none">Ir para forboox.com.br</a>
</div>
</body></html>`;
}

module.exports = async (req, res) => {
  const slug = String(req.query.slug || '')
    .trim()
    .toLowerCase();

  let affiliate = null;
  try {
    affiliate = slug ? await getAffiliateBySlug(slug) : null;
  } catch (e) {
    affiliate = null;
  }

  if (!affiliate) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end(notFoundPage());
    return;
  }

  let html = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf-8');
  html = html.split(DEFAULT_MONTHLY_URL).join(affiliate.monthly_url);
  html = html.split(DEFAULT_CHECKOUT_URL).join(affiliate.checkout_url);

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end(html);
};
