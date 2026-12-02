# Product

## Register

brand

## Users

Estudantes, professores e visitantes interessados na história do Rio de Janeiro no século XIX, especialmente no Cais do Valongo, na chegada de africanos escravizados e no Circuito da Herança Africana. Acessam tanto em smartphones (mobile-first) quanto em computadores escolares e notebooks.

## Product Purpose

Apresentar uma narrativa histórica respeitosa, clara e visualmente marcante sobre "O Porto do Rio de Janeiro" — desde o desembarque na alfândega até a redescoberta arqueológica do Cais do Valongo — preservando integralmente o texto autoral e as gravuras/fotografias históricas originais do trabalho acadêmico do IFSP Campus Guarulhos.

## Brand Personality

Curatorial, sóbrio, cinematográfico. Evoca uma exposição museológica contemporânea onde gravuras do século XIX (Rugendas, Debret, Marc Ferrez) e a memória histórica ganham respiro, dignidade tipográfica e ritmo narrativo.

## Anti-references

- Templates genéricos de SaaS com cards idênticos repetidos, textos em gradiente e rótulos repetitivos em caixa alta acima de cada seção.
- Estética "pergaminho amarelado/bege genérico" sem contraste ou hierarquia.
- Efeitos de zoom em imagens ao passar o mouse ou animações elásticas/chamativas que desrespeitem a seriedade do tema histórico.

## Design Principles

1. **Dignidade de acervo**: Tratar cada gravura histórica e fotografia documental como peça em exposição, com moldura arquitetônica, proporção preservada e legibilidade impecável.
2. **Integridade absoluta do conteúdo**: Preservar 100% do texto autoral, legendas, títulos, 5 links originais de navegação e ativos visuais sem alterar ou inventar cópia.
3. **Ritmo narrativo alternado**: Variar a composição e o contraste de superfície entre capítulos para sustentar a leitura longa sem monotonia.
4. **Movimento a serviço da narrativa**: Usar animações guiadas pela rolagem (linha do tempo viva, revelação serena de placas, barra de progresso) exclusivamente na camada de composição e condicionadas à preferência do usuário.
5. **Mobile-first real e inclusivo**: Projetar primeiro para telas pequenas com gaveta de navegação acessível por gesto, vídeo panorâmico sem recorte de texto embutido e contraste WCAG AA/AAA.

## Accessibility & Inclusion

- Conformidade WCAG 2.1 AA (contraste ≥ 4.5:1 no corpo e ≥ 7:1 na leitura longa).
- Controle visível e acessível por teclado para pausar/reproduzir o vídeo de abertura (WCAG 2.2.2).
- Navegação por teclado completa, foco visível (`:focus-visible`), link de pular para o conteúdo (ou landmarks claros) e menu gaveta nativo em `<dialog>` com restauração de foco e dispensa por Esc/toque/gesto.
- Respeito estrito a `prefers-reduced-motion: reduce` em CSS e JS.
