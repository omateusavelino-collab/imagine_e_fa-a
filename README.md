# Imagem & Ação+

Jogo de festa em português para passar o celular de mão em mão. Uma pessoa da equipe desenha ou faz mímica, a equipe adivinha antes do tempo acabar.

Funciona 100% offline, sem conta, sem anúncios e sem coleta de dados. Tudo fica salvo só no aparelho.

**Jogar no navegador:** `https://SEU-USUARIO.github.io/NOME-DO-REPO/` (depois de ativar o GitHub Pages)
**Baixar o APK (Android):** aba [Releases](../../releases)

## O que tem

| Recurso | Detalhe |
|---|---|
| Equipes | De 2 a 6, com cor e nome, e rodízio de quem desenha se os jogadores forem cadastrados |
| Como jogar | Desenho, mímica ou sorteio entre os dois a cada rodada |
| Modos | Tabuleiro em mapa, Ilha (2,5D), Pontos e Cartinha de 5 palavras |
| Ilha (2,5D) | Uma ilha com vulcão e um anel de casas, vista por uma câmera em perspectiva que orbita o peão. Cada rodada tem duas fases: todos andam no mapa (dado, casas especiais, moedas, lojinha, troféu de 20 moedas) e depois cada equipe joga uma Cartinha de 5 palavras; cada acerto vira 2 moedas e quem acerta mais ganha +5. Itens: dado duplo, ampulheta, praga e escudo. Evento do vulcão (lava mais cara). Vence quem tem mais troféus |
| Tabuleiro | Mapa horizontal em tela cheia: caminho sinuoso da Largada à Chegada em 4 regiões (Praia, Floresta, Montanha e Céu), peões que pulam casa a casa com contagem de passos, câmera que segue quem anda, "Ver tudo" para enxergar o caminho inteiro e casas especiais: estrela (todos jogam), bônus (+3), recuo (-3) e troca de lugar. Na tela de jogo, que fica na vertical, um preview do mapa (centrado na equipe da vez) e uma trilha com as regiões mostram onde cada equipe está; tocar no preview abre o tabuleiro ampliado |
| Desenho na tela | Cores, espessura, borracha e desfazer; o desenho aparece junto da resposta no fim da rodada |
| Palavras | 6 categorias para adultos, 4 para crianças, sem repetir até acabarem, mais palavras próprias |
| Cronômetro | A cor da equipe esvazia na tela inteira, dá para ver de longe; pausa, tique-taque e contagem 3, 2, 1 |
| Partida salva | Fechou o app? Continue de onde parou. "Marquei errado" desfaz o último resultado |

## Estrutura

```
src/             O jogo (HTML, CSS, JS, palavras e fontes). É aqui que se edita.
                 app.js = telas e regras, map.js = tabuleiro em mapa horizontal, island.js = modo Ilha (2,5D), data.js = palavras
android/base/    Manifesto, classes.dex e resources.arsc do casco Android (WebView)
android/icons/   Ícones do app (gerados por tools/mkicons.py)
tools/           Scripts de build, assinatura e ícones
version.json     Nome, código, pacote e rótulo do app
index.html       Jogo em arquivo único (gerado; usado pelo GitHub Pages)
```

## Rodar localmente

Abra `src/index.html` no navegador. Não precisa de servidor nem de instalação.

## Gerar o jogo em arquivo único

```bash
python tools/build_html.py
```

## Gerar o APK

Requisitos: Python 3 com o pacote `cryptography`, e um JDK (para o `jarsigner`). Não precisa do Android SDK.

```bash
pip install cryptography pillow

# 1. gere o index.html
python tools/build_html.py

# 2. crie a chave uma única vez (e guarde o arquivo e a senha em lugar privado)
IA_KS_PASS='uma-senha-forte' python tools/make_keystore.py

# 3. gere o APK assinado em dist/
IA_KS_PASS='uma-senha-forte' python tools/build_apk.py
```

Para lançar uma versão nova, edite `version.json` (o nome precisa ter 5 caracteres, como `2.1.0`, e o `code` deve subir a cada versão) e repita os passos 1 e 3.

**Sobre a chave:** o Android só aceita uma atualização se o APK novo for assinado com a mesma chave do instalado. Se você perder `keystore/imagemeacao.p12`, terá de pedir que as pessoas desinstalem o app antes de instalar uma versão nova. A pasta `keystore/` e os arquivos `*.p12` estão no `.gitignore`. Não os publique.

Para regenerar os ícones: `python tools/mkicons.py caminho/para/Boldonse-Regular.ttf` (precisa do Pillow e do arquivo TTF da fonte, que não vai no repositório).

## Modo Ilha em 2,5D

O mapa da Ilha é um único canvas 2D. Não usa WebGL nem biblioteca 3D: o app calcula a projeção em perspectiva (câmera inclinada, com distância e giro) e desenha tudo em ordem de profundidade (árvores, casas, peões, vulcão). Isso mantém o APK leve e o visual de papel e tinta do resto do jogo. O desenho se adapta ao aparelho: se um quadro demorar muito, a resolução do canvas cai sozinha. Quem prefere menos movimento (configuração de acessibilidade do sistema) vê a câmera sem deslizes e os pulos sem salto.

## Tabuleiro na horizontal

Só o tabuleiro fica na horizontal; o resto do jogo continua na vertical. O APK é travado na vertical (`screenOrientation=portrait` no manifesto), então a tela do tabuleiro gira 90° por CSS e a pessoa vira o celular de lado. O botão **Inverter** escolhe para que lado. Se o aparelho girar de verdade, como no navegador do celular com a rotação liberada, a tela usa a horizontal real e o botão some. A folha da legenda gira junto com o mapa.

## Como o APK funciona

É uma casca Android mínima que abre `assets/index.html` dentro de uma WebView, vibra pelo aparelho e trata o botão voltar. O `build_apk.py` troca o jogo, os ícones, o nome, o pacote e a versão, e assina o resultado nos esquemas v1 e v2.

## Licenças

- Código: [MIT](LICENSE).
- Fontes **Boldonse** e **Work Sans**: SIL Open Font License 1.1. As licenças estão em `src/fonts/` e devem acompanhar as fontes em qualquer redistribuição. As fontes embutidas são subconjuntos (só caracteres latinos usados no app).
