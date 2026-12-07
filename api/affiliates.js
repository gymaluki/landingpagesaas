const { listAffiliates, createAffiliate, deleteAffiliate } = require('./_db');

const SENHA = 'raia31';

const RESERVED_SLUGS = ['afiliados', 'obrigado', 'api', 'assets', 'index.html', 'readme', 'fonte-editavel'];

function slugify(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.headers['x-senha'] !== SENHA) {
    res.statusCode = 401;
    res.end(JSON.stringify({ error: 'Senha incorreta.' }));
    return;
  }

  try {
    if (req.method === 'GET') {
      const affiliates = await listAffiliates();
      res.statusCode = 200;
      res.end(JSON.stringify(affiliates));
      return;
    }

    if (req.method === 'POST') {
      let body = req.body;
      if (typeof body === 'string') {
        try {
          body = JSON.parse(body);
        } catch (e) {
          body = {};
        }
      }
      body = body || {};

      const name = String(body.name || '').trim();
      const slug = slugify(body.slug);
      const checkout_url = String(body.checkout_url || '').trim();
      const monthly_url = String(body.monthly_url || '').trim();

      if (!name || !slug || !checkout_url || !monthly_url) {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: 'Preencha nome, slug, link do checkout e link do mensal.' }));
        return;
      }
      if (RESERVED_SLUGS.includes(slug)) {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: `O slug "${slug}" é reservado, escolha outro.` }));
        return;
      }

      const affiliate = await createAffiliate({ name, slug, checkout_url, monthly_url });
      res.statusCode = 201;
      res.end(JSON.stringify(affiliate));
      return;
    }

    if (req.method === 'DELETE') {
      const id = String(req.query.id || '');
      if (!id) {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: 'id é obrigatório' }));
        return;
      }
      await deleteAffiliate(id);
      res.statusCode = 200;
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Método não permitido' }));
  } catch (err) {
    res.statusCode = err.status || 500;
    res.end(JSON.stringify({ error: err.message || 'Erro interno' }));
  }
};
