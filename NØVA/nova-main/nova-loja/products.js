/* ==========================================================================
   products.js — DADOS EDITÁVEIS DA LOJA NØVA
   --------------------------------------------------------------------------
   Este é o único arquivo que você precisa mexer para:
     • trocar nome, frases, contatos e o banner da página inicial;
     • adicionar, remover ou editar produtos (preços, tamanhos, cores...);
     • colocar suas próprias imagens.

   Como colocar imagens:
     1. Salve as fotos dentro da pasta  imagens/produtos/
     2. No produto, preencha a lista "imagens", por exemplo:
          imagens: ["imagens/produtos/vestido-aurora-1.jpg",
                    "imagens/produtos/vestido-aurora-2.jpg"]
     Enquanto a lista estiver vazia ( [] ), o site mostra um espaço reservado.
   ========================================================================== */


/* --------------------------------------------------------------------------
   1) CONFIGURAÇÕES GERAIS DA LOJA
   -------------------------------------------------------------------------- */
const CONFIG_LOJA = {
  nome: "NØVA",
  slogan: "Moda feminina com delicadeza e sofisticação.",

  // Texto da faixa rosa no topo do site
  topo: "Frete grátis em compras acima de R$ 299  •  Parcele em até 3x sem juros",

  // Regras do carrinho
  freteGratisAcima: 299,   // valor (R$) a partir do qual o frete é grátis
  valorFrete: 19.9,        // frete cobrado abaixo desse valor
  parcelasMax: 3,          // número máximo de parcelas sem juros

  // BANNER PROMOCIONAL DA PÁGINA INICIAL (edite à vontade)
  banner: {
    etiqueta: "Nova coleção",
    titulo: "Delicadeza em cada detalhe",
    subtitulo: "Peças leves, femininas e atemporais para compor looks que combinam com você.",
    textoBotao: "Ver lançamentos",
    link: "#/catalogo?novo=1",   // para onde o botão leva
    imagem: ""                    // ex.: "imagens/banner/capa.jpg" (vazio = espaço reservado)
  },

  // Informações de contato (aparecem na página de contato e no rodapé)
  contato: {
    email: "contato@nova-loja.com",
    telefone: "(44) 77777-0000",
    whatsapp: "(44) 77777-0000",
    endereco: "Rua das Flores, 123 — Centro, Maringá/PR",
    horario: "Segunda a sexta, das 9h às 18h • Sábado, das 9h às 13h",
    instagram: "@nova.modafeminina"
  }
};


/* --------------------------------------------------------------------------
   2) TAMANHOS E CORES
   -------------------------------------------------------------------------- */
const TAMANHOS = ["PP", "P", "M", "G", "GG"];

// Paleta de cores reutilizável. Para criar uma nova cor, adicione uma linha aqui
// e depois use CORES.nomeDaCor dentro do produto.
const CORES = {
  rosa:     { nome: "Rosa Chá",     hex: "#F4C6D0" },
  rosaBebe: { nome: "Rosa Bebê",    hex: "#FADCE6" },
  off:      { nome: "Off-white",    hex: "#F5F0E8" },
  preto:    { nome: "Preto",        hex: "#2B2528" },
  nude:     { nome: "Nude",         hex: "#D9BFB0" },
  cinza:    { nome: "Cinza Névoa",  hex: "#B9B4B7" },
  azul:     { nome: "Azul Jeans",   hex: "#7C9CC0" },
  caramelo: { nome: "Caramelo",     hex: "#B98B66" },
  verde:    { nome: "Verde Sálvia", hex: "#A9B8A0" }
};


/* --------------------------------------------------------------------------
   3) CATEGORIAS
   "imagem" é opcional: ex.: "imagens/categorias/vestidos.jpg"
   -------------------------------------------------------------------------- */
const CATEGORIAS = [
  { nome: "Vestidos",  imagem: "" },
  { nome: "Blusas",    imagem: "" },
  { nome: "Calças",    imagem: "" },
  { nome: "Saias",     imagem: "" },
  { nome: "Conjuntos", imagem: "" },
  { nome: "Casacos",   imagem: "" }
];


/* --------------------------------------------------------------------------
   4) PRODUTOS
   --------------------------------------------------------------------------
   Campos de cada produto:
     id                — número único (não repita)
     nome              — nome exibido
     categoria         — precisa ser igual a um nome da lista CATEGORIAS
     precoOriginal     — preço cheio
     precoPromocional  — preço com desconto (ou null se não estiver em promoção)
     novo              — true = aparece como "Novo" e na seção de lançamentos
     destaque          — true = aparece na seção "Em destaque" da página inicial
     popularidade      — número de 0 a 100 (usado na ordenação "mais populares")
     lancamento        — data no formato "AAAA-MM-DD" (usado em "mais recentes")
     descricao         — texto da página do produto
     tamanhos          — tamanhos disponíveis
     cores             — cores disponíveis
     estoque           — quantidade em estoque (0 = esgotado)
     imagens           — lista de caminhos das imagens ([] = espaço reservado)
   -------------------------------------------------------------------------- */
const PRODUTOS = [
  {
    id: 1, nome: "Vestido Midi Aurora", categoria: "Vestidos",
    precoOriginal: 289.90, precoPromocional: 229.90,
    novo: true, destaque: true, popularidade: 96, lancamento: "2026-11-10",
    descricao: "Vestido midi em tecido fluido com caimento leve, decote em V e cintura marcada. Perfeito para ocasiões especiais ou para um look elegante no dia a dia.",
    tamanhos: ["PP", "P", "M", "G", "GG"],
    cores: [CORES.rosa, CORES.off, CORES.preto],
    estoque: 14, imagens: ["imagens/produtos/vestido.jpg"]
  },
  {
    id: 2, nome: "Vestido Curto Pétala", categoria: "Vestidos",
    precoOriginal: 199.90, precoPromocional: null,
    novo: true, destaque: false, popularidade: 78, lancamento: "2026-11-18",
    descricao: "Vestido curto com saia evasê e alças finas ajustáveis. Leve e delicado, ideal para dias quentes.",
    tamanhos: ["PP", "P", "M", "G"],
    cores: [CORES.rosaBebe, CORES.off],
    estoque: 20, imagens: ["imagens/produtos/vestido.jpg"]
  },
  {
    id: 3, nome: "Vestido Longo Serena", categoria: "Vestidos",
    precoOriginal: 349.90, precoPromocional: 279.90,
    novo: false, destaque: true, popularidade: 88, lancamento: "2026-08-22",
    descricao: "Vestido longo com fenda lateral e tecido macio ao toque. Sofisticação com muito conforto.",
    tamanhos: ["P", "M", "G", "GG"],
    cores: [CORES.nude, CORES.verde, CORES.preto],
    estoque: 9, imagens: ["imagens/produtos/vestido.jpg"]
  },
  {
    id: 4, nome: "Blusa Cetim Lívia", categoria: "Blusas",
    precoOriginal: 129.90, precoPromocional: 99.90,
    novo: false, destaque: true, popularidade: 91, lancamento: "2026-07-15",
    descricao: "Blusa de cetim com gola laço e manga longa. Acabamento impecável e brilho suave.",
    tamanhos: ["PP", "P", "M", "G", "GG"],
    cores: [CORES.rosaBebe, CORES.off, CORES.preto],
    estoque: 25, imagens: ["imagens/produtos/blusas.jpg"]
  },
  {
    id: 5, nome: "Blusa Manga Bufante Alma", categoria: "Blusas",
    precoOriginal: 119.90, precoPromocional: null,
    novo: true, destaque: false, popularidade: 70, lancamento: "2026-11-05",
    descricao: "Blusa com mangas bufantes e punho elástico. Romântica e versátil para qualquer ocasião.",
    tamanhos: ["PP", "P", "M", "G"],
    cores: [CORES.off, CORES.rosa],
    estoque: 16, imagens: ["imagens/produtos/blusas.jpg"]
  },
  {
    id: 6, nome: "Cropped Tricô Maia", categoria: "Blusas",
    precoOriginal: 89.90, precoPromocional: 69.90,
    novo: false, destaque: false, popularidade: 82, lancamento: "2026-06-30",
    descricao: "Cropped de tricô macio com textura canelada. Combina com calças de cintura alta e saias.",
    tamanhos: ["PP", "P", "M", "G"],
    cores: [CORES.rosaBebe, CORES.caramelo, CORES.cinza],
    estoque: 30, imagens: ["imagens/produtos/cropped.jpg"]
  },
  {
    id: 7, nome: "Camisa Linho Bela", categoria: "Blusas",
    precoOriginal: 159.90, precoPromocional: null,
    novo: false, destaque: false, popularidade: 64, lancamento: "2026-05-18",
    descricao: "Camisa de linho com mistura de viscose, corte reto e botões nacarados. Fresca e elegante.",
    tamanhos: ["P", "M", "G", "GG"],
    cores: [CORES.off, CORES.verde],
    estoque: 12, imagens:  ["imagens/produtos/camiseta.jfif"]
  },
  {
    id: 8, nome: "Blusa Ombro a Ombro Duda", categoria: "Blusas",
    precoOriginal: 99.90, precoPromocional: null,
    novo: false, destaque: false, popularidade: 55, lancamento: "2026-04-10",
    descricao: "Blusa ombro a ombro em malha leve com elastano. Peça esgotada — em breve voltamos com novas unidades.",
    tamanhos: ["P", "M", "G"],
    cores: [CORES.preto, CORES.rosa],
    estoque: 0, imagens: ["imagens/produtos/blusa.jpg"]
  },
  {
    id: 9, nome: "Calça Alfaiataria Íris", categoria: "Calças",
    precoOriginal: 219.90, precoPromocional: 179.90,
    novo: false, destaque: true, popularidade: 85, lancamento: "2026-07-02",
    descricao: "Calça de alfaiataria com cintura alta e vinco frontal. Estrutura impecável para looks de trabalho.",
    tamanhos: ["PP", "P", "M", "G", "GG"],
    cores: [CORES.preto, CORES.nude, CORES.cinza],
    estoque: 18, imagens: ["imagens/produtos/calca.jpg"]
  },
  {
    id: 10, nome: "Calça Wide Leg Lua", categoria: "Calças",
    precoOriginal: 199.90, precoPromocional: null,
    novo: true, destaque: false, popularidade: 74, lancamento: "2026-11-12",
    descricao: "Calça pantalona de cintura alta com tecido fluido e muito movimento. Confortável e moderna.",
    tamanhos: ["P", "M", "G", "GG"],
    cores: [CORES.off, CORES.caramelo],
    estoque: 11, imagens: ["imagens/produtos/calca.jpg"]
  },
  {
    id: 11, nome: "Jeans Reta Nina", categoria: "Calças",
    precoOriginal: 189.90, precoPromocional: 149.90,
    novo: false, destaque: false, popularidade: 93, lancamento: "2026-03-20",
    descricao: "Calça jeans de corte reto e cintura alta, com elastano para maior conforto. Clássica e atemporal.",
    tamanhos: ["PP", "P", "M", "G", "GG"],
    cores: [CORES.azul, CORES.preto],
    estoque: 40, imagens: ["imagens/produtos/jeans.jpg"]
  },
  {
    id: 12, nome: "Saia Plissada Cléo", categoria: "Saias",
    precoOriginal: 149.90, precoPromocional: null,
    novo: false, destaque: true, popularidade: 80, lancamento: "2026-06-12",
    descricao: "Saia midi plissada com cós elástico e forro. Movimento delicado a cada passo.",
    tamanhos: ["PP", "P", "M", "G"],
    cores: [CORES.rosaBebe, CORES.nude, CORES.preto],
    estoque: 22, imagens: ["imagens/produtos/saia.jpg"]
  },
  {
    id: 13, nome: "Saia Midi Cetim Vitória", categoria: "Saias",
    precoOriginal: 169.90, precoPromocional: 129.90,
    novo: true, destaque: false, popularidade: 76, lancamento: "2026-11-08",
    descricao: "Saia midi de cetim com corte enviesado que valoriza a silhueta. Brilho discreto e caimento perfeito.",
    tamanhos: ["P", "M", "G", "GG"],
    cores: [CORES.rosa, CORES.verde],
    estoque: 13, imagens: ["imagens/produtos/saia.jpg"]
  },
  {
    id: 14, nome: "Mini Saia Jeans Bia", categoria: "Saias",
    precoOriginal: 109.90, precoPromocional: null,
    novo: false, destaque: false, popularidade: 60, lancamento: "2026-02-25",
    descricao: "Mini saia jeans com botões frontais e bolsos funcionais. Casual e fácil de combinar.",
    tamanhos: ["PP", "P", "M", "G"],
    cores: [CORES.azul],
    estoque: 17, imagens: ["imagens/produtos/mini saia.jpg"]
  },
  {
    id: 15, nome: "Conjunto Linho Sol", categoria: "Conjuntos",
    precoOriginal: 299.90, precoPromocional: 239.90,
    novo: false, destaque: true, popularidade: 89, lancamento: "2026-09-04",
    descricao: "Conjunto de blusa e short saia em linho. Fresco, elegante e perfeito para o verão.",
    tamanhos: ["PP", "P", "M", "G", "GG"],
    cores: [CORES.off, CORES.rosa],
    estoque: 10, imagens: ["imagens/produtos/conjunto.jpg"]
  },
  {
    id: 16, nome: "Conjunto Tricô Neve", categoria: "Conjuntos",
    precoOriginal: 279.90, precoPromocional: null,
    novo: true, destaque: false, popularidade: 72, lancamento: "2026-11-20",
    descricao: "Conjunto de tricô com cardigan e saia midi. Toque macio e visual sofisticado.",
    tamanhos: ["P", "M", "G"],
    cores: [CORES.off, CORES.rosaBebe],
    estoque: 8, imagens: ["imagens/produtos/conjunto.jpg"]
  },
  {
    id: 17, nome: "Conjunto Moletom Nuvem", categoria: "Conjuntos",
    precoOriginal: 249.90, precoPromocional: null,
    novo: false, destaque: false, popularidade: 68, lancamento: "2026-05-30",
    descricao: "Conjunto de moletom macio com jaqueta cropped e calça. Conforto total com muito estilo.",
    tamanhos: ["PP", "P", "M", "G", "GG"],
    cores: [CORES.rosaBebe, CORES.cinza],
    estoque: 15, imagens: ["imagens/produtos/conjunto.jpg"]
  },
  {
    id: 18, nome: "Blazer Alongado Helena", categoria: "Casacos",
    precoOriginal: 329.90, precoPromocional: 259.90,
    novo: false, destaque: true, popularidade: 84, lancamento: "2026-08-08",
    descricao: "Blazer alongado com ombros estruturados e forro interno. Transforma qualquer look em produção.",
    tamanhos: ["P", "M", "G", "GG"],
    cores: [CORES.preto, CORES.nude],
    estoque: 7, imagens: ["imagens/produtos/blazer.jpg"]
  },
  {
    id: 19, nome: "Cardigan Tricô Mel", categoria: "Casacos",
    precoOriginal: 179.90, precoPromocional: null,
    novo: true, destaque: false, popularidade: 79, lancamento: "2026-11-15",
    descricao: "Cardigan de tricô com botões e bolsos frontais. Aconchegante para os dias mais frescos.",
    tamanhos: ["PP", "P", "M", "G", "GG"],
    cores: [CORES.caramelo, CORES.rosa, CORES.off],
    estoque: 19, imagens: ["imagens/produtos/cardigan.jpg"]
  },
  {
    id: 20, nome: "Trench Coat Isabela", categoria: "Casacos",
    precoOriginal: 399.90, precoPromocional: null,
    novo: false, destaque: false, popularidade: 66, lancamento: "2026-04-18",
    descricao: "Trench coat clássico com cinto e botões duplos. Peça atemporal e super elegante. Últimas unidades!",
    tamanhos: ["M", "G"],
    cores: [CORES.nude],
    estoque: 3, imagens: ["imagens/produtos/trench.jpg"]
  }
];
