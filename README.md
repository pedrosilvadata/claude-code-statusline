# Status line do Claude Code

A status line que eu uso no Claude Code, mais um trecho curto de orientações para o CLAUDE.md.

```
Sonnet 5.5 | ctx: 19% | $0.49 | cache: 96% | meu-repo | migracao-pipeline
```

| Campo | O que mostra |
| - | - |
| modelo | Modelo da sessão |
| ctx | Quanto da janela de contexto está ocupada (verde até 50%, amarelo até 70%, vermelho acima) |
| custo | Custo estimado da sessão. O Claude Code calcula a preço de tabela, pode não bater com a fatura e zera no `/clear` |
| cache | Quanto da entrada da sessão saiu do cache. Mostra `(frio)` quando o cache venceu |
| alerta | `⚠ contexto >200k` quando a última resposta passou de 200 mil tokens |
| pasta | Nome da pasta de trabalho |
| sessão | Nome da sessão (`/rename` ou `--name`) |

Campo ausente no JSON é omitido sem erro.

## Instalar pelo Claude Code

Cole isto no Claude Code:

```
Leia o repositório https://github.com/pedrosilvadata/claude-code-statusline. Antes de mudar qualquer coisa:
1. Revise o statusline.js e me diga tudo que ele faz além de ler o JSON da entrada e imprimir uma linha (acesso à rede, arquivos que lê ou grava, comandos que executa).
2. Me mostre o que vai mudar no ~/.claude/settings.json e no meu CLAUDE.md.

Depois que eu aprovar, configure a status line e acrescente as orientações do repo ao meu CLAUDE.md sem apagar o que já existe.
```

## Instalar à mão

1. Copie `statusline.js` para `~/.claude/statusline.js`.
2. No `~/.claude/settings.json`, acrescente (mantendo o que já existe):

```json
{
  "statusLine": {
    "type": "command",
    "command": "node ~/.claude/statusline.js"
  }
}
```

No Windows, use o caminho completo com barras normais, por exemplo `node C:/Users/seu-usuario/.claude/statusline.js`.

Requer Node.js. Os campos de cache aparecem a partir do Claude Code v2.1.251.

## O que o script faz

- Lê o JSON que o Claude Code envia pelo stdin e imprime uma linha.
- Não acessa a rede, não executa comandos e não tem dependências.
- Grava uma cópia do último JSON recebido em `~/.claude/statusline-last-input.json`. Serve para consultar `prompt_cache.ttl` e `prompt_cache.expires_at`, que mostram quanto tempo o seu cache dura. Para desligar, defina a variável de ambiente `STATUSLINE_SAVE_INPUT=0`.

## Orientações para o CLAUDE.md

O arquivo [`claude-md/orientacoes.md`](claude-md/orientacoes.md) tem quatro linhas que eu deixo no meu CLAUDE.md. Só entrou o que o Claude consegue fazer sozinho. Decisões como compactar antes de uma pausa ou trocar de modelo ficam com você, porque o Claude não vê a status line nem sabe quando você vai sair.

O CLAUDE.md entra no contexto de toda sessão, então mantenha esse trecho curto.

## Como eu leio os números

- **ctx até 50%:** sigo normal. Entre 50% e 70%, penso em `/compact` (se ainda preciso do fio da conversa) ou `/clear` (se o assunto mudou). Acima de 70%, compacto ou limpo.
- **cache:** em conversa contínua costuma ficar alto. `(frio)` quer dizer que a próxima mensagem vai reescrever o cache e sair mais cara.
- **ctx alto com cache frio** é a combinação que mais gasta.
- **Antes de uma pausa longa** com ctx médio ou alto, compacto enquanto o cache ainda está quente.
- **Trocar de modelo** começa um cache novo, então eu troco junto com `/clear` ou `/compact`.

É o jeito que funciona pra mim. Ajuste ao seu.
