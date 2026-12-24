# Indicador de tarifa DeepSeek

[Русский](README.md) · [English](README.en.md) · [简体中文](README.zh.md) · [日本語](README.ja.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · **Português**

> **Gerado por IA.** Este plugin — código, testes, documentação, traduções e arte gráfica — foi gerado inteiramente por inteligência artificial.

`@local/deepseek-tariff-indicator` é um plugin para DeepSeek Harness. Mostra a tarifa atual da API DeepSeek — **PEAK** ou **OFF-PEAK** — diretamente no seletor de modelo do campo de mensagem do chat e atualiza a cada segundo a contagem regressiva até a próxima mudança de tarifa.

Repositório: [mpu3275/deepseek-tariff-indicator](https://github.com/mpu3275/deepseek-tariff-indicator).

- O indicador só aparece para rotas oficiais da DeepSeek (`deepseek-account` e `deepseek-official`); modelos de terceiros e revendedores não o exibem.
- Em **PEAK**, o selo, o ponto e o texto ficam vermelhos. **OFF-PEAK** usa o verde do tema.
- Ao passar o mouse, você vê exatamente quando e para qual tarifa a mudança acontecerá, no fuso horário local.
- Todos os cálculos são feitos no navegador com base no relógio do sistema. O plugin não faz requisições de rede, não lê conversas e não envia dados.

## Capturas de tela

### OFF-PEAK

![Selo verde OFF-PEAK com contagem regressiva ao lado do modelo selecionado](docs/screenshots/off-peak.png)

### PEAK

![Selo vermelho PEAK com contagem regressiva ao lado do modelo selecionado](docs/screenshots/peak.png)

As capturas foram feitas em um DeepSeek Harness em execução. O estado PEAK na
segunda captura foi reproduzido deslocando temporariamente o relógio no DevTools;
o selo e seu estilo são reais.

## Idiomas

As dicas de tarifa e a descrição do plugin exibida no Plugin Manager estão
traduzidas para os idiomas integrados do DeepSeek Harness `ru`, `en`, `zh`, `ja`,
`es`, `fr`, `de` e `pt`: russo, inglês, chinês simplificado, japonês, espanhol,
francês, alemão e português. As descrições e os títulos ficam em `locale/*.json`;
os textos da interface, em `client.js`. Se não houver tradução, usa-se o inglês.
O README também está traduzido para todos os oito idiomas.

## Horário

O plugin segue a [página oficial de preços da DeepSeek](https://api-docs.deepseek.com/quick_start/pricing/):

- **PEAK** — de segunda a sexta-feira, das 01:00 às 04:00 e das 06:00 às 10:00 UTC, exceto feriados chineses.
- **OFF-PEAK** — todos os outros horários, incluindo fins de semana e feriados chineses o dia inteiro.

Os limites estão em UTC, portanto o resultado não depende do fuso horário do
usuário. O calendário de feriados chineses de 2026 e 2027 está incluído de acordo
com as notificações oficiais do Governo da China:

- [2026](https://www.gov.cn/zhengce/zhengceku/202511/content_7047091.htm);
- [2027](https://www.gov.cn/zhengce/content/202611/content_7085101.htm).

Fins de semana trabalhados como compensação não tornam o fim de semana PEAK: a
DeepSeek afirma explicitamente que todas as horas de fim de semana são OFF-PEAK.
Para anos fora de 2026–2027, aplica-se apenas a regra dos dias úteis; o calendário
precisará ser complementado quando o próximo cronograma for publicado. Enquanto
o calendário não cobrir o ano atual ou o ano da próxima mudança, a dica ao passar
o mouse avisa explicitamente que as exceções de feriado não são aplicadas.

## Onde o indicador aparece

O plugin usa o espaço padrão `conversation.input.model.label` dentro do seletor
de modelo. Ele não é repetido na lista suspensa nem em suas linhas: ali
permanece o nome normal do modelo. Se faltar espaço na barra de ferramentas, o
DeepSeek Harness recolhe o rótulo do modelo para um ícone, como faz no seletor
padrão.

Exemplos:

- `PEAK · 03:25:18` — selo vermelho;
- `OFF-PEAK · 11:56:03` — selo verde;
- nos fins de semana a contagem regressiva pode passar de um dia, por exemplo `OFF-PEAK · 63:00:00`.

## Instalação

Baixe o arquivo `.tgz` em
[GitHub Releases](https://github.com/mpu3275/deepseek-tariff-indicator/releases/latest)
e cole o link direto dele em **Plugins → Add plugin**. O DSH instala o plugin
com o gerenciador de pacotes integrado; Git e npm não são necessários.

Para desenvolvimento local, o diretório `deepseek-tariff-indicator` é um pacote
local. Instale-o por **Plugins → Add plugin**, selecionando este diretório, ou
com a ação `install_bundle` do `plugin_manager` e o caminho absoluto até ele. O
pacote não tem dependências.

Depois de instalar, atualize a janela do DeepSeek Harness se a interface não
se atualizou automaticamente. O plugin não exige configuração. Ao desativá-lo ou
removê-lo, desaparecem o selo, seus estilos, o temporizador e os dicionários.

## Testes

Os testes são executados com o Node.js integrado:

```text
node --test tests/*.test.mjs
```

Eles verificam os limites das janelas PEAK, fins de semana, feriados de
2026–2027, a contagem regressiva, a formatação, a detecção de provedores, as
traduções em oito idiomas, os metadados, as capturas e o registro do espaço.
