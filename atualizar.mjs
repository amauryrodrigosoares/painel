// Acessa cada site de sites.json e grava status.json, que a página lê.
// Com NETLIFY_AUTH_TOKEN definido, busca também o último deploy na Netlify.
import { readFile, writeFile } from 'node:fs/promises'

const token = process.env.NETLIFY_AUTH_TOKEN
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms))

async function verificar(url) {
  let http = null
  for (let tentativa = 1; tentativa <= 3; tentativa++) {
    try {
      const r = await fetch(url, {
        headers: { 'user-agent': 'painel-de-projetos/1.0' },
        signal: AbortSignal.timeout(20_000),
      })
      await r.body?.cancel()
      http = r.status
      if (r.ok) return { online: true, http }
    } catch {
      http = null
    }
    if (tentativa < 3) await espera(3000)
  }
  return { online: false, http }
}

async function ultimoDeploy(site) {
  if (!token || !site.netlify) return {}
  try {
    const r = await fetch(`https://api.netlify.com/api/v1/sites/${site.netlify}.netlify.app`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(20_000),
    })
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    const d = (await r.json()).published_deploy
    if (!d) return {}
    // O mesmo deploy já anotado em sites.json: mantém o que está lá.
    if (Math.abs(new Date(d.published_at) - new Date(site.publicado)) < 2000) return {}
    return {
      publicado: d.published_at,
      commit: d.commit_ref?.slice(0, 7) ?? null,
      origem: d.commit_ref ? 'registrado' : 'manual',
    }
  } catch (erro) {
    console.warn(`${site.nome}: deploy não consultado (${erro.message})`)
    return {}
  }
}

const sites = JSON.parse(await readFile('sites.json', 'utf8'))
const resultado = await Promise.all(
  sites.map(async ({ netlify, ...site }) => ({
    ...site,
    ...(await ultimoDeploy({ netlify, ...site })),
    ...(await verificar(site.url)),
  })),
)

await writeFile('status.json', JSON.stringify({ verificado: new Date().toISOString(), sites: resultado }, null, 2))
for (const s of resultado) console.log(s.online ? 'online ' : 'FORA   ', s.http ?? '---', s.nome)
