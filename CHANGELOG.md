# Changelog

## 2.3.0
- Novo modo Ilha, em 2,5D: uma ilha com vulcão e um anel de casas, vista de cima por uma câmera em perspectiva que acompanha e orbita o peão. Mapa em canvas, sem 3D de verdade, no mesmo visual de papel e tinta.
- Cada rodada tem duas fases. No mapa, cada equipe rola o dado (um ou dois), o peão pula casa a casa com a contagem de passos e a casa onde para entra em ação. Depois, cada equipe joga uma Cartinha de 5 palavras: cada acerto vale 2 moedas e quem fizer mais acertos ganha +5.
- Casas: moedas (+3), perda (−3), surpresa (?), praga, lojinha, roubo, lava e caminho. A Largada dá 2 moedas.
- Moedas, lojinha e quatro itens: dado duplo, ampulheta (+15 s no desafio), praga (regra extra para um rival no desafio) e escudo (anula a próxima casa ruim).
- Troféu de 20 moedas: o peão compra ao passar ou parar na casa dele, e o troféu muda de lugar. Vence quem tem mais troféus; as moedas desempatam.
- Evento do vulcão em uma rodada: a lava custa 5 moedas.
- Ver o mapa: visão geral da ilha, que gira ao arrastar.
- Partida da Ilha salva a cada passo: dá para fechar o app e continuar de onde parou.
- O Tabuleiro, Pontos e Cartinha 5 continuam como estavam.

## 2.2.1
- A tela de jogo na vertical voltou a mostrar o tabuleiro: um preview do próprio mapa, centrado na equipe da vez, no lugar onde ele ficava antes. Toque no preview (ou em Ampliar) para abrir o tabuleiro em tela cheia, na horizontal.
- A trilha com as regiões e a posição de cada equipe ficou embaixo do preview. Em telas baixas ela é escondida para dar espaço ao mapa.
- Na rodada de Todos jogam em telas baixas, o preview é escondido para caber a lista de quem desenha.

## 2.2.0
- O tabuleiro abre em tela cheia, na horizontal, e ficou bem maior: o caminho corre da esquerda para a direita e as casas ocupam toda a altura da tela. O resto do jogo continua na vertical.
- Como o app é travado na vertical, a tela do tabuleiro gira 90° e a pessoa vira o celular de lado. Botão Inverter para escolher o lado. Se o aparelho girar de verdade, usa a horizontal real.
- Ver tudo: mostra o caminho inteiro de uma vez. Seguir volta a acompanhar a equipe. Arrastar move o mapa.
- A tela de jogo na vertical ganhou uma trilha com a posição de cada equipe e o botão Ver tabuleiro ampliado, que abre o mapa a qualquer momento.
- Depois de acertar, uma tela na vertical mostra a palavra e o desenho antes de abrir o tabuleiro para jogar o dado.
- Fechou o app antes de jogar o dado? Ao voltar, a partida pede o dado em vez de pular a jogada.
- A legenda abre no tabuleiro e gira junto.
- Partidas salvas na 2.1.0 continuam abrindo.

## 2.1.0
- Tabuleiro refeito como mapa de caminho sinuoso, da Largada à Chegada, em quatro regiões (Praia, Floresta, Montanha e Céu).
- Peões que pulam casa a casa, com a contagem de passos em cima da cabeça. A câmera segue quem anda e dá para rolar o mapa para ver o que vem pela frente.
- Casas especiais: bônus (avança 3), recuo (volta 3) e troca de lugar com outra equipe, sorteada. A casa de estrela (todos jogam) ganhou um selo no mapa. Dá para desligar as especiais em Mais opções.
- Legenda do tabuleiro, botão para voltar à sua equipe e botão para pular a animação do dado.
- O desenho da rodada vira uma miniatura na tela do dado (toque para ampliar).
- Correção: a etiqueta "Desafio final" ficava espremida quando a tela era estreita.
- Partidas de tabuleiro salvas na 2.0.0 continuam abrindo.

## 2.0.0
- Visual refeito do zero ("Tinta"): papel, tinta e seis cores de marcador. Ícones de traço no lugar de emoji, sem gradiente roxo e sem vidro fosco.
- O cronômetro virou a tela: a cor da equipe esvazia atrás de uma placa com os segundos.
- Equipes de 2 a 6 (eram 4). A cor da equipe não muda mais quando outra é removida.
- Tabuleiro em serpentina, com a ordem das casas clara; dado com pontos de verdade.
- Em "Todos jogam", a tela mostra quem desenha em cada equipe.
- Desenho na tela com cores do jogo; o desenho de cada rodada aparece junto da palavra e no histórico.
- Baralho infantil não sorteia mais as categorias Difícil e Expressões (antes caíam palavras fáceis sob esses nomes).
- Palavras duplicadas entre categorias removidas.
- Busca no banco de palavras sem recarregar a tela. Regras com sinais de mímica.
- Partidas salvas pela versão 1.4 continuam funcionando.
- APK: pacote `com.imagemeacao.jogo`, botão voltar e vibração integrados, tela acesa durante a rodada quando o aparelho permite.
