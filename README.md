# Painel de projetos

Página simples que mostra se meus sites estão no ar e qual foi o último deploy de cada um.

- **Lista de sites:** `sites.json`. Para incluir ou tirar um site, edite esse arquivo.
- **Verificação:** `atualizar.mjs` acessa cada endereço e grava `status.json`, que a página lê.
- **Publicação:** o GitHub Actions roda a verificação a cada 6 horas e a cada push, e publica no GitHub Pages. Também dá para rodar à mão em *Actions → Verificar e publicar → Run workflow*.
- **Últimos deploys da Netlify (opcional):** crie o secret `NETLIFY_AUTH_TOKEN` com um token pessoal da Netlify. Sem ele, valem o commit e a data anotados em `sites.json`.

O GitHub pausa execuções agendadas depois de 60 dias sem atividade no repositório. Se a data da verificação parar de mudar, reative o workflow na aba *Actions*.

## Rodar localmente

```bash
node atualizar.mjs && python3 -m http.server
```

Depois abra http://localhost:8000.
