// Acesso simples ao Supabase (REST/PostgREST) via chave anon.
// Tabela "affiliates": id, slug, name, checkout_url, monthly_url, created_at.

const SUPABASE_URL = 'https://hspyoxfncawdjbitfqgc.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhzcHlveGZuY2F3ZGpiaXRmcWdjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzOTA1MTAsImV4cCI6MjExMTk2NjUxMH0.jU_7GNXas-gTNg3YG5PycjhUXrmVL0sCPE7ST3GDx_U';

const headers = {
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  'Content-Type': 'application/json',
};

async function listAffiliates() {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/affiliates?select=*&order=created_at.desc`, {
    headers,
  });
  if (!r.ok) throw new Error('Falha ao listar afiliados');
  return r.json();
}

async function getAffiliateBySlug(slug) {
  const r = await fetch(
    `${SUPABASE_URL}/rest/v1/affiliates?select=*&slug=eq.${encodeURIComponent(slug)}`,
    { headers }
  );
  if (!r.ok) throw new Error('Falha ao buscar afiliado');
  const data = await r.json();
  return data[0] || null;
}

async function createAffiliate({ name, slug, checkout_url, monthly_url }) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/affiliates`, {
    method: 'POST',
    headers: { ...headers, Prefer: 'return=representation' },
    body: JSON.stringify({ name, slug, checkout_url, monthly_url }),
  });
  const data = await r.json();
  if (!r.ok) {
    const msg =
      Array.isArray(data) || !data
        ? 'Não foi possível salvar.'
        : data.message && data.message.includes('duplicate')
        ? 'Esse slug já está em uso.'
        : data.message || 'Não foi possível salvar.';
    const err = new Error(msg);
    err.status = 409;
    throw err;
  }
  return data[0];
}

async function deleteAffiliate(id) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/affiliates?id=eq.${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers,
  });
  if (!r.ok) throw new Error('Falha ao excluir afiliado');
}

module.exports = { listAffiliates, getAffiliateBySlug, createAffiliate, deleteAffiliate };
