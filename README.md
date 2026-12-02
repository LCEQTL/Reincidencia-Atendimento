# Reincidência de Atendimento · Piauí

**Link de uso:** https://lceqtl.github.io/Reincidencia-Atendimento/#reincidencia

- O que vem depois do `#` é a palavra-chave. Ela não diferencia maiúsculas: `Reincidencia` e `reincidencia` funcionam igual.
- **Situação atual:** aba **Situação atual** (`…/atual/`). **Histórico:** aba **Histórico** (`…/dados/`).
- **Auditar dados:** botão no canto inferior direito do Histórico (senha `Relacionamento123`).

## Acesso somente leitura (focais)

**Link:** https://lceqtl.github.io/Reincidencia-Atendimento/atual/#focais

- **O que dá para ver:** Situação atual e Histórico, sem Demandas, sem Exemplo e sem Auditoria.
- **Por que é seguro:** a palavra `focais` abre só a chave dos dados, nunca o token de gravação.
- **Atraso:** os dados podem chegar com alguns minutos de atraso, por causa do cache do GitHub.
- **Trocar a palavra de leitura:** Histórico → Auditar dados → Configuração → "Nova palavra-chave de leitura" → Salvar e publicar. A antiga para de funcionar.

## Estrutura

| Caminho | O que é |
|---|---|
| `index.html` | Tela de demandas |
| `atual/index.html` | Situação atual (o que está aberto agora) |
| `dados/index.html` | Histórico (BI completo) e auditoria |
| `ajuda.html` | Tutorial, aberto pelo botão **?** |
| `assets/` | Código e estilos (`core.js`, `app.js`, `bi.js`, `style.css`), mais o ExcelJS em `vendor/` |
| `config.json` | Distribuidora, contato, superintendências e regionais, senha da auditoria (hash), repositório e **token criptografado** (`gh.tok`) |
| `municipios.csv` | Base `MUNICIPIO;BASE;REGIONAL` das listas suspensas |
| branch `dados` | Dados criptografados, gravados pelo próprio app (não editar à mão) |

## Trocar o token

O token fica criptografado no `config.json`, no campo `gh.tok`. Quando ele vencer:

1. Crie um token novo, com acesso só a este repositório e **Contents: Read and write**.
2. No site, vá em **Histórico → Auditar dados → Configuração**.
3. Cole o token, digite a palavra-chave `reincidencia` e clique em **Salvar e publicar no repositório**.

Não troque a palavra-chave: ela também é a chave dos dados já gravados.

## Zerar os dados

Apague a branch `dados` no GitHub (**Branches → lixeira**). O app recria a branch vazia no próximo salvamento.

## Modo exemplo

O botão **Exemplo** cria dados fictícios da superintendência só no navegador de quem clicou. Nada do modo exemplo é enviado ao repositório; o envio tem uma trava que descarta qualquer registro marcado como exemplo. **Sair do exemplo** descarta tudo e volta ao normal.

## Clonar para outra distribuidora

1. Faça um fork deste repositório sem a branch `dados`.
2. Troque `config.json` e `municipios.csv`.
3. Gere o token e a palavra-chave pela Auditoria (Configuração).
