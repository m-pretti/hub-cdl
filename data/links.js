/* ============================================================
   Conteúdo do Hub CDL

   Para adicionar um link, copie um bloco de LINKS, preencha os
   campos e salve. Não é preciso mexer em mais nenhum arquivo.

   Campos de cada link:
     id         identificador único, sem espaços (ex.: "leetcode")
     titulo     nome exibido no card
     descricao  uma frase curta sobre para que serve; o card mostra
                no máximo 3 linhas (até ~90 caracteres)
     url        endereço completo, com https://
     categoria  id de uma das CATEGORIAS abaixo
     icone      (opcional) caminho da imagem em icons/; sem ícone,
                o card mostra as iniciais do título
     tags       (opcional) palavras extras que ajudam na busca
     autor      (opcional) quem fez a ferramenta; aparece como
                "Feito por …" no card. Útil nas extensões da comunidade
     autorUrl   (opcional) perfil do autor (GitHub, LinkedIn…);
                transforma o nome em link

   Campos extras para a categoria "especialistas":
     ano        ano do curso que o especialista atende (1 a 4);
                os cards do carrossel seguem a ordem dos anos
     foto       caminho da foto em icons/especialistas/; aparece
                redonda e grande no card do carrossel
   ============================================================ */

window.HUB_CATEGORIAS = [
  {
    id: "vida-academica",
    nome: "Vida acadêmica",
    descricao: "Cursos, grade curricular e materiais do Inteli.",
  },
  {
    id: "autoconhecimento",
    nome: "Autoconhecimento",
    descricao: "Testes e reflexões sobre perfil, interesses e personalidade.",
  },
  {
    id: "carreira",
    nome: "Carreira e vagas",
    descricao: "Empresas, vagas, salários e preparação para o mercado.",
  },
  {
    id: "pratica-tecnica",
    nome: "Prática técnica",
    descricao: "Exercícios para treinar programação e entrevistas técnicas.",
  },
  /* extensões e especialistas ficam sempre por último, nesta ordem, mesmo que
     outra categoria seja adicionada depois delas (o app.js garante isso) */
  {
    id: "extensoes",
    nome: "Extensões da comunidade",
    descricao: "Extensões e ferramentas feitas por alunos do Inteli. Não são oficiais do instituto.",
  },
  {
    id: "especialistas",
    nome: "Especialistas de carreira",
    descricao: "Agende um atendimento com o especialista de carreira do seu ano.",
  },
];

window.HUB_LINKS = [
  {
    id: "grade-curricular",
    titulo: "Grade curricular Inteli",
    descricao: "Organograma interativo da grade curricular dos cursos do Inteli.",
    url: "https://m-pretti.github.io/organograma-inteli/",
    categoria: "vida-academica",
    icone: "icons/grade-curricular.svg",
    tags: ["organograma", "disciplinas", "módulos", "cursos"],
  },
  {
    id: "adalove-modern-ui",
    titulo: "Adalove Modern UI",
    descricao: "Mostra sua média até agora e calcula quanto você precisa tirar nas atividades restantes.",
    url: "https://chromewebstore.google.com/detail/adalove-modern-ui/dpgoggjeajlgbkfabfhijccjfbchojpn",
    categoria: "extensoes",
    icone: "icons/adalove-modern-ui.png",
    autor: "Henrique Barone",
    tags: ["adalove", "notas", "média", "simulador", "faltas", "atividades", "extensão", "chrome", "comunidade"],
  },
  {
    id: "quiz-vocacional",
    titulo: "Quiz Vocacional Inteli",
    descricao: "Descubra qual curso do Inteli combina mais com os seus interesses.",
    url: "https://andrematui-inteli.github.io/quizz-vocacional-inteli/v4/",
    categoria: "autoconhecimento",
    icone: "icons/quiz-vocacional.svg",
    tags: ["vocação", "cursos", "teste", "perfil"],
  },
  {
    id: "16personalities",
    titulo: "16Personalities",
    descricao: "Teste gratuito sobre seus traços, pontos fortes e estilo de trabalho.",
    url: "https://www.16personalities.com/br/teste-de-personalidade",
    categoria: "autoconhecimento",
    icone: "icons/16personalities.png",
    tags: ["personalidade", "mbti", "teste", "perfil"],
  },
  {
    id: "glassdoor",
    titulo: "Glassdoor Vagas",
    descricao: "Vagas, salários, avaliações de empresas e relatos de entrevistas.",
    url: "https://www.glassdoor.com.br/Job/index.htm",
    categoria: "carreira",
    icone: "icons/glassdoor.png",
    tags: ["vagas", "estágio", "empresas", "salários", "entrevistas"],
  },
  {
    id: "lucas-moura",
    titulo: "Lucas Moura",
    descricao: "Agende um atendimento com o especialista de carreira do 2º ano.",
    url: "https://calendly.com/lucas-moura-inteli/atendimento-segundo-ano",
    categoria: "especialistas",
    ano: 2,
    tags: ["agendamento", "atendimento", "mentoria", "especialista", "carreira"],
  },
  {
    id: "luana-moretti",
    titulo: "Luana Moretti",
    descricao: "Agende um atendimento com a especialista de carreira do 3º ano.",
    url: "https://calendar.google.com/calendar/u/0/appointments/schedules/AcZssZ3oqheDDXVTn2p5Ng0uB0Q8Wp2UJt3cqFRvqfwbGWlucIe6gWDdX1mpgarPZ88My4o2Mlnvwk9x",
    categoria: "especialistas",
    ano: 3,
    foto: "icons/especialistas/luana-moretti.jpg",
    tags: ["agendamento", "atendimento", "mentoria", "especialista", "carreira"],
  },
  {
    id: "leetcode",
    titulo: "LeetCode",
    descricao: "Problemas de algoritmos para treinar programação e entrevistas técnicas.",
    url: "https://leetcode.com/",
    categoria: "pratica-tecnica",
    icone: "icons/leetcode.png",
    tags: ["algoritmos", "programação", "entrevistas", "código"],
  },
];
