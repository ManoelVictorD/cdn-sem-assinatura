# Design: CDN Sem Assinatura

## Identidade

Manifesto de cargas em doca de inspeção: trilho lateral índigo profundo `#26215c` fixo no computador, coral `#c73e1d` como carimbo de reprovação, papel frio `#eceef4`, lima contido só na barra de nota. Tipografia grotesca do sistema em caixa alta no título, mono nos rótulos e no manifesto. Diagrama SVG animado de caixas de carga chegando ao portão da origem, com carimbo SEM ASSINATURA pulsando; movimento reduzido respeitado. Sem paleta Armadaine, sem a identidade de nenhum projeto irmão: aqui o trilho é manifesto e a coluna é bancada de inspeção.

## Referências criativas consultadas (20/12/2026)

- Henry Desroches, Ines Cherif, Bruno Arizio, Luis Bizarro, David Heckhoff, ITom, Naresh Khatri e Jay Perry: adotado o princípio de identidade forte por projeto e hierarquia tipográfica grande; adaptado para ferramenta de inspeção, sem copiar layout, código ou asset de ninguém.
- GSAP ScrollTrigger e Lenis: rejeitados neste tipo de interface; a página é bancada de trabalho, rolagem nativa e movimento só no diagrama e na barra. Biblioteca de animação pesaria sem servir ao trabalho.
- Three.js e OGL: rejeitados; cena 3D não ajuda a ler manifesto e achados, e o orçamento de celular manda.
- Skills oil-ui, superdesign-skill, ui-craft e designtaste: consultadas como repertório de acabamento; a regra interna do programa manda sobre qualquer skill externa.
- Anti-referências: molde genérico de dashboard, cartão arredondado repetido, gradiente roxo de padrão de IA, paleta Armadaine fora da Armadaine e recoloração do projeto irmão.

## Stack justificada

HTML, CSS e JavaScript puros com módulos, zero dependência de runtime. Alternativa moderna comparada: Vite ou Astro gerariam o mesmo arquivo estático com etapa de build e dependências para auditar, sem ganho para uma página única local; a escolha pura é deliberada e registrada, não teto criativo. Fontes do sistema, sem download. Orçamento medido: total gzip bem abaixo de 102400 bytes no gate de performance, JS inicial abaixo de 200 KB gzip, CSS abaixo de 50 KB gzip. Degrada sem JavaScript mostrando o caso e o limite, sem WebGL por não usar, com movimento reduzido e economia de dados por não baixar fonte nem imagem pesada.

## Responsividade e alinhamento

Matriz de larguras 320, 390, 430, 768, 1024, 1280, 1440 e 1920 px, mais paisagem de celular e de tablet, evidenciada no gate visual com capturas versionadas, zero rolagem horizontal, alvo de toque de pelo menos 44 px, nenhuma ação essencial em hover e zoom de 200 por cento sem perda. Margens pareadas pela grade do trilho e da coluna; capturas olhadas como espectador antes de publicar.

## Descritor

Descritor de interface versionado em `docs/interface-descritor.json`, conferido pelo detector de semelhança contra projetos irmãos antes da publicação, com score registrado no log do lote.
