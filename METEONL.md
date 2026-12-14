# MeteoNL integrada na Casa Condados

A MeteoNL mostra o número de versão da planta dos Condados. O pacote é o mesmo que a T2 usa. A fonte canónica está em `DomoticaNL V2/meteo-src/`. A pasta `meteo-src/` aqui acompanha essa fonte para inspeção e testes. A versão autónoma anterior é histórica.

Com os projetos lado a lado, executar `node meteo-src/build.cjs` nos Condados para gerar o pacote uma vez na T2 e copiá-lo para os dois projetos. Se os projetos estiverem noutro local, `METEONL_T2` pode indicar a pasta da T2. Pode ainda passar o caminho de `node_modules` como primeiro argumento.

Abrir a MeteoNL pelo botão de meteorologia ou pela navegação acima do piso superior. Preferências, sensores e dispositivos são os da Casa Condados. O pacote funciona dentro da app local e da app publicada, a partir dos ficheiros deste projeto.

## Relógio ampliado em navegadores Samsung antigos

As medidas da vista ampliada usam `--meteo-viewport-unit`, com `1vh` por omissão e `1dvh` apenas dentro de uma condição `@supports`. Evita valores inválidos em `clamp()` e nas variáveis do relógio/temperatura/ícone quando o motor não conhece `dvh`. Não detetar marcas nem alterar o atraso de ampliação, os controlos ou a função de emissor. Os tamanhos nos motores atuais e na vista principal são preservados.

Fixture isolada: `python3 tests/meteo-viewport-compat-fixture.py /tmp/meteo-viewport.html [CSS-anterior]`. Usa a folha real, sem rede/dados/configurações reais. Substitui unidades dinâmicas por uma unidade desconhecida para simular a falha do parser e valores calculados de navegadores sem suporte. Validada a 800×1280, 768×1024, 1280×800 e 390×844: relógio legível, ícone contido e sem sobreposição entre data, relógio e cidade. A comparação com a folha anterior confirma tamanhos idênticos na vista principal e no modo ampliado dos motores atuais. Não substitui a confirmação no Samsung físico.
