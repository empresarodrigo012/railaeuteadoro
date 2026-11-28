# Princesinha Raila: A Grande Jornada

Jogo de plataforma 2D em **Python Flask + HTML + CSS + JavaScript (Canvas)**. A Princesinha Raila atravessa quatro mundos com sua espada, junta moedas, enfrenta guardiões e chega ao fim da jornada.

## As quatro fases

1. **Grécia Antiga**: templos de mármore, oliveiras, ruínas e montanhas. Objetivo: o Templo de Atena.
2. **Império Romano**: Coliseu monumental, aquedutos, estandartes e braseiros. Objetivo: o portão de Roma.
3. **Monte Olimpo**: templos flutuantes entre nuvens, relâmpagos e raios com aviso. Objetivo: o trono dos deuses.
4. **A Jornada de Dom Pedro**: caminho de terra, palmeiras, colina do Ipiranga e o cavalo. Ao chegar nele, acontece a cena final. A representação do cavalo é artística.

Cada fase tem roupa própria da Raila, cenário, inimigos, obstáculos e checkpoints. Entre as fases há uma tela de conclusão, e no fim há a tela de vitória com a opção de jogar de novo.

## Controles

| Ação | Teclado | Celular |
|---|---|---|
| Andar | ← → ou A / D | botões ◀ ▶ |
| Pular | Espaço, ↑ ou W | botão ⤴ |
| Atacar com a espada | X | botão ⚔ |
| Tela cheia | F ou botão ⛶ | botão ⛶ |

- Também dá para pular em cima dos inimigos.
- Segure a direção por um instante e a Raila começa a correr.
- Cada 30 moedas dão uma vida extra.

Para testar uma fase direto: `http://127.0.0.1:5000/?fase=3`.

## Executar localmente

```bash
pip install -r requirements.txt
python app.py
```

Abra `http://127.0.0.1:5000`.

## Publicar no Render

- Build Command: `pip install -r requirements.txt`
- Start Command: `gunicorn app:app --bind 0.0.0.0:$PORT`

## Atualizar no GitHub e no Render

1. Extraia o ZIP.
2. No repositório do jogo no GitHub, use **Add file → Upload files** e envie o conteúdo da pasta, mantendo `templates/` e `static/`. Substitua os arquivos com o mesmo nome.
3. Faça o **Commit changes**.
4. No Render, o deploy automático começa sozinho. Se não começar, abra o serviço e clique em **Manual Deploy → Deploy latest commit**.
5. Se o celular mostrar a versão antiga, atualize a página sem cache (o jogo já usa `?v=2` nos arquivos para ajudar).

## Estrutura

```text
app.py
requirements.txt
README.md
templates/index.html
static/style.css
static/game.js
static/assets/personagens/raila-icone.svg
static/assets/{cenarios,inimigos,efeitos}/
```

Todos os gráficos (personagem, cenários, inimigos, cavalo e efeitos) são desenhados por código em `game.js`, por isso o jogo não depende de imagens externas. A pasta `assets/` guarda o ícone do site e está pronta para receber sprites no futuro.
