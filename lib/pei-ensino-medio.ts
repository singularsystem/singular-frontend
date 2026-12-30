// Banco de habilidades BNCC para Ensino Médio (1º, 2º e 3º Ano)

export interface PEIEnsinoMedioQuestion {
  id: string;
  tipo: string;
  pergunta: string;
  sugestaoNao: string;
  sugestaoSimComMediacao: string;
}

export const questionsLinguaPortuguesa1EM: PEIEnsinoMedioQuestion[] = [
  {
    id: "EM13LP01",
    tipo: "Leitura e Análise",
    pergunta: "Relaciona o texto, tanto na produção como na leitura/escuta, com suas condições de produção e seu contexto sócio-histórico?",
    sugestaoNao: "Apresentar textos curtos com ficha guiada (quem escreveu, para quem, quando e com qual finalidade), destacando palavras-chave.",
    sugestaoSimComMediacao: "Incentivar a comparação de dois textos sobre o mesmo tema com perguntas norteadoras para consolidar a análise contextual.",
  },
  {
    id: "EM13LP02",
    tipo: "Coerência e Coesão",
    pergunta: "Estabelece relações entre as partes do texto, identificando substituições, repetições e conectivos que dão coesão?",
    sugestaoNao: "Trabalhar com parágrafos curtos sublinhando pronomes e conectivos com cores diferentes e exercícios de ligar ideias.",
    sugestaoSimComMediacao: "Solicitar a reescrita de um parágrafo trocando conectivos com apoio de uma tabela de referência.",
  },
  {
    id: "EM13LP05",
    tipo: "Argumentação",
    pergunta: "Identifica tese, argumentos e contra-argumentos em textos argumentativos e de opinião?",
    sugestaoNao: "Utilizar organizador gráfico em três colunas (Opinião/Tese, Motivos/Argumentos, Exemplo) a partir de notícias breves.",
    sugestaoSimComMediacao: "Discutir o texto oralmente antes da marcação escrita para fortalecer a distinção entre fato e opinião.",
  },
  {
    id: "EM13LP15",
    tipo: "Produção Textual",
    pergunta: "Planeja e produz textos dissertativos, resumos ou relatos adequados ao público-alvo e à finalidade comunicativa?",
    sugestaoNao: "Fornecer roteiro estruturado em tópicos (introdução, desenvolvimento e conclusão) e banco de frases iniciais.",
    sugestaoSimComMediacao: "Revisar o rascunho em dupla ou com feedback pontual focado em clareza e progressão de ideias.",
  },
];

export const questionsLinguaPortuguesa2EM: PEIEnsinoMedioQuestion[] = [
  {
    id: "EM13LP03",
    tipo: "Intertextualidade",
    pergunta: "Analisa relações de intertextualidade e interdiscursividade em textos verbais, visuais ou audiovisuais?",
    sugestaoNao: "Comparar paródias, charges ou campanhas com seus textos-fonte lado a lado, destacando o que mudou e por quê.",
    sugestaoSimComMediacao: "Guiar a identificação da referência implícita com dicas sobre o gênero e o contexto cultural.",
  },
  {
    id: "EM13LP06",
    tipo: "Efeitos de Sentido",
    pergunta: "Analisa efeitos de sentido decorrentes de escolhas vocabulares, ironia, humor e figuras de linguagem?",
    sugestaoNao: "Apresentar exemplos visuais (tirinhas e memes) destacando expressões figuradas e discutindo seu sentido literal e figurado.",
    sugestaoSimComMediacao: "Pedir que o estudante explique a intenção comunicativa de expressões destacadas com apoio de alternativas.",
  },
  {
    id: "EM13LP16",
    tipo: "Oralidade e Apresentação",
    pergunta: "Produz e apresenta exposições orais ou seminários com apoio de roteiro e recursos multimodais?",
    sugestaoNao: "Permitir apresentações curtas em duplas ou em vídeo gravado usando cartões-guia com tópicos visuais.",
    sugestaoSimComMediacao: "Ensaiar previamente a sequência dos slides e oferecer feedback positivo sobre clareza e ritmo.",
  },
  {
    id: "EM13LP46",
    tipo: "Literatura",
    pergunta: "Compartilha sentidos construídos na leitura de obras literárias, relacionando-as a questões contemporâneas?",
    sugestaoNao: "Trabalhar trechos curtos ou audiolivros com perguntas objetivas sobre personagens, conflitos e valores.",
    sugestaoSimComMediacao: "Conectar o enredo literário a filmes, músicas ou situações do cotidiano do estudante.",
  },
];

export const questionsLinguaPortuguesa3EM: PEIEnsinoMedioQuestion[] = [
  {
    id: "EM13LP12",
    tipo: "Pesquisa e Curadoria",
    pergunta: "Seleciona informações, dados e argumentos em fontes confiáveis para fundamentar textos e pesquisas?",
    sugestaoNao: "Apresentar checklist visual de confiabilidade (autor, data, fonte oficial) com duas fontes já pré-selecionadas.",
    sugestaoSimComMediacao: "Orientar o registro das citações em fichas resumidas antes da produção do texto final.",
  },
  {
    id: "EM13LP15",
    tipo: "Redação Dissertativa",
    pergunta: "Elabora texto dissertativo-argumentativo com tese clara, repertório pertinente e proposta de intervenção?",
    sugestaoNao: "Dividir a redação em etapas menores com modelo estrutural e critérios claros para cada parágrafo.",
    sugestaoSimComMediacao: "Realizar devolutiva por competência, destacando um ponto forte e um ajuste prioritário por versão.",
  },
  {
    id: "EM13LP34",
    tipo: "Gêneros Digitais e Midiáticos",
    pergunta: "Analisa criticamente conteúdos midiáticos, identificando viés, desinformação e estratégias de persuasão?",
    sugestaoNao: "Estudar manchetes comparativas para diferenciar notícia verificada de opinião ou sensacionalismo.",
    sugestaoSimComMediacao: "Utilizar perguntas guiadas sobre evidências, fonte e intenção da publicação.",
  },
  {
    id: "EM13LP49",
    tipo: "Produção Literária e Expressão",
    pergunta: "Percebe as peculiaridades estruturais e estilísticas de diferentes gêneros literários e culturais?",
    sugestaoNao: "Comparar poema, crônica e conto curtos por meio de tabela com traços principais de cada gênero.",
    sugestaoSimComMediacao: "Incentivar a escrita criativa em gênero de preferência do aluno com roteiro de apoio.",
  },
];

export const questionsMatematica1EM: PEIEnsinoMedioQuestion[] = [
  {
    id: "EM13MAT101",
    tipo: "Funções e Variação",
    pergunta: "Interpreta criticamente situações econômicas, sociais e científicas envolvendo variação entre grandezas?",
    sugestaoNao: "Usar gráficos simples e tabelas do cotidiano (ex.: consumo de energia, tempo x distância) com leitura orientada.",
    sugestaoSimComMediacao: "Propor perguntas passo a passo para identificar valores máximos, mínimos e tendências.",
  },
  {
    id: "EM13MAT302",
    tipo: "Funções Afim e Quadrática",
    pergunta: "Constrói e analisa modelos com funções polinomiais de 1º ou 2º grau para resolver problemas práticos?",
    sugestaoNao: "Utilizar calculadora e software visual (como GeoGebra) para relacionar tabela, lei da função e gráfico.",
    sugestaoSimComMediacao: "Destacar em cores coeficiente angular/intercepto e fornecer passos ordenados de substituição.",
  },
  {
    id: "EM13MAT314",
    tipo: "Grandezas e Proporcionalidade",
    pergunta: "Resolve problemas envolvendo porcentagem, juros simples e razão/proporção em situações cotidianas?",
    sugestaoNao: "Trabalhar descontos, preços e receitas com calculadora, esquemas visuais e regra de três estruturada.",
    sugestaoSimComMediacao: "Estimular a conferência da razoabilidade do resultado antes de finalizar a resposta.",
  },
  {
    id: "EM13MAT102",
    tipo: "Estatística",
    pergunta: "Analisa tabelas, gráficos e medidas de tendência central (média, mediana, moda) em pesquisas?",
    sugestaoNao: "Calcular média e moda com conjuntos pequenos de dados reais da turma usando apoio visual.",
    sugestaoSimComMediacao: "Guiar a escolha do gráfico mais adequado para cada tipo de dado.",
  },
];

export const questionsMatematica2EM: PEIEnsinoMedioQuestion[] = [
  {
    id: "EM13MAT304",
    tipo: "Funções Exponenciais",
    pergunta: "Resolve e elabora problemas envolvendo funções exponenciais em contextos de crescimento ou decaimento?",
    sugestaoNao: "Explorar sequências concretas de dobra (ex.: papel dobrado, juros) em tabela antes da notação algébrica.",
    sugestaoSimComMediacao: "Permitir tabela de potências de apoio e visualização gráfica comparando crescimento linear e exponencial.",
  },
  {
    id: "EM13MAT307",
    tipo: "Geometria Plana e Espacial",
    pergunta: "Emprega diferentes métodos para obtenção de áreas e volumes de sólidos geométricos em contextos reais?",
    sugestaoNao: "Usar embalagens reais, planificações manipuláveis e formulário visual de áreas e volumes.",
    sugestaoSimComMediacao: "Segmentar o problema em: identificar figura, listar medidas, escolher fórmula e calcular.",
  },
  {
    id: "EM13MAT310",
    tipo: "Contagem e Probabilidade",
    pergunta: "Resolve problemas de contagem e probabilidade usando árvores de possibilidades ou tabelas?",
    sugestaoNao: "Representar todas as combinações com diagramas de árvore ou listagem organizada antes das fórmulas.",
    sugestaoSimComMediacao: "Apoiar a interpretação de 'e' (multiplicação) e 'ou' (soma) com exemplos concretos.",
  },
  {
    id: "EM13MAT306",
    tipo: "Trigonometria",
    pergunta: "Resolve problemas com razões trigonométricas no triângulo retângulo em aplicações práticas?",
    sugestaoNao: "Fornecer cartão visual com cateto oposto, adjacente e hipotenusa identificados por cores.",
    sugestaoSimComMediacao: "Associar os ângulos notáveis a tabela de consulta e exercícios com desenhos claros.",
  },
];

export const questionsMatematica3EM: PEIEnsinoMedioQuestion[] = [
  {
    id: "EM13MAT203",
    tipo: "Educação Financeira",
    pergunta: "Aplica conceitos matemáticos no planejamento financeiro, comparando taxas, parcelas e juros compostos?",
    sugestaoNao: "Simular compras à vista x parceladas com tabela simplificada e uso de calculadora financeira.",
    sugestaoSimComMediacao: "Discutir cenários reais de orçamento pessoal com apoio de planilha guiada.",
  },
  {
    id: "EM13MAT406",
    tipo: "Análise de Dados e Gráficos",
    pergunta: "Constrói e interpreta gráficos e indicadores estatísticos (amplitude, desvio, média ponderada)?",
    sugestaoNao: "Priorizar leitura visual de gráficos de barras/linhas e comparação direta de médias simples.",
    sugestaoSimComMediacao: "Usar passos estruturados para ler eixos, escalas e legendas antes de tirar conclusões.",
  },
  {
    id: "EM13MAT501",
    tipo: "Geometria Analítica",
    pergunta: "Investiga relações entre pontos, distâncias e retas no plano cartesiano?",
    sugestaoNao: "Trabalhar em malha quadriculada marcando coordenadas e contando deslocamentos horizontais/verticais.",
    sugestaoSimComMediacao: "Relacionar distância entre pontos ao Teorema de Pitágoras com esquema visual.",
  },
  {
    id: "EM13MAT311",
    tipo: "Probabilidade Aplicada",
    pergunta: "Identifica e calcula a probabilidade de eventos em pesquisas, jogos ou fenômenos cotidianos?",
    sugestaoNao: "Representar probabilidade como fração (favoráveis/total) e converter para porcentagem com apoio visual.",
    sugestaoSimComMediacao: "Propor conferência com exemplos concretos de urnas, dados ou sorteios.",
  },
];

export const questionsCiencias1EM: PEIEnsinoMedioQuestion[] = [
  {
    id: "EM13CNT101",
    tipo: "Matéria e Energia",
    pergunta: "Analisa e representa transformações e conservações em sistemas que envolvem matéria, energia e ambiente?",
    sugestaoNao: "Utilizar esquemas visuais de entrada e saída de energia (ex.: usinas, eletrodomésticos, cadeias alimentares).",
    sugestaoSimComMediacao: "Guiar a identificação das formas de energia envolvidas com exemplos do cotidiano.",
  },
  {
    id: "EM13CNT202",
    tipo: "Vida e Evolução",
    pergunta: "Analisa as diversas formas de manifestação da vida em diferentes níveis de organização celular e ecológica?",
    sugestaoNao: "Trabalhar modelos visuais simplificados (célula, tecido, órgão, organismo, ecossistema) em cartões ordenáveis.",
    sugestaoSimComMediacao: "Conectar os níveis de organização a exemplos práticos de saúde e natureza.",
  },
  {
    id: "EM13CNT204",
    tipo: "Física — Movimento e Forças",
    pergunta: "Elabora explicações e previsões sobre movimentos de objetos considerando força, massa e aceleração?",
    sugestaoNao: "Usar experimentos demonstrativos simples e vídeos curtos antes de apresentar fórmulas.",
    sugestaoSimComMediacao: "Fornecer tabela de unidades e passos guiados para resolver situações-problema.",
  },
];

export const questionsCiencias2EM: PEIEnsinoMedioQuestion[] = [
  {
    id: "EM13CNT104",
    tipo: "Química — Substâncias e Reações",
    pergunta: "Avalia os benefícios e riscos à saúde e ao ambiente relacionados a materiais, substâncias e reações químicas?",
    sugestaoNao: "Analisar rótulos de produtos do dia a dia destacando símbolos de segurança e recomendações de uso.",
    sugestaoSimComMediacao: "Usar mapa conceitual ligando substância, propriedade e impacto ambiental.",
  },
  {
    id: "EM13CNT205",
    tipo: "Biologia — Genética e Saúde",
    pergunta: "Interpreta resultados e realiza previsões sobre hereditariedade, saúde e biotecnologia?",
    sugestaoNao: "Trabalhar herança genética com quadros visuais coloridos e vocabulário explicado previamente.",
    sugestaoSimComMediacao: "Relacionar temas como vacinas e genética a reportagens curtas e perguntas guiadas.",
  },
  {
    id: "EM13CNT107",
    tipo: "Física — Ondas e Eletricidade",
    pergunta: "Realiza previsões qualitativas sobre circuitos elétricos, som, luz e radiações no cotidiano?",
    sugestaoNao: "Explorar exemplos concretos (lâmpadas, fones, consumo elétrico) com diagramas simplificados.",
    sugestaoSimComMediacao: "Apoiar leitura de potência/kWh com tabela de consulta e situações reais.",
  },
];

export const questionsCiencias3EM: PEIEnsinoMedioQuestion[] = [
  {
    id: "EM13CNT106",
    tipo: "Energia e Sustentabilidade",
    pergunta: "Avalia diferentes tecnologias de geração e uso de energia considerando impactos ambientais e sociais?",
    sugestaoNao: "Comparar fontes renováveis e não renováveis em quadro de vantagens e desvantagens.",
    sugestaoSimComMediacao: "Promover discussão guiada sobre alternativas sustentáveis para a comunidade local.",
  },
  {
    id: "EM13CNT301",
    tipo: "Investigação Científica",
    pergunta: "Constrói questões, elabora hipóteses e analisa resultados de investigações científicas?",
    sugestaoNao: "Fornecer roteiro com etapas claras: Pergunta, Hipótese, O que foi observado e Conclusão.",
    sugestaoSimComMediacao: "Apoiar a interpretação de gráficos e tabelas simples obtidos em experimentos.",
  },
  {
    id: "EM13CNT310",
    tipo: "Saúde Coletiva",
    pergunta: "Investiga e analisa efeitos de hábitos, vacinação e políticas públicas na saúde individual e coletiva?",
    sugestaoNao: "Usar infográficos oficiais de saúde com perguntas objetivas sobre prevenção e cuidados.",
    sugestaoSimComMediacao: "Incentivar a produção de cartaz ou resumo orientativo baseado em fontes confiáveis.",
  },
];

export const questionsHistoria1EM: PEIEnsinoMedioQuestion[] = [
  {
    id: "EM13CHS101",
    tipo: "Fontes Históricas",
    pergunta: "Identifica, analisa e compara diferentes fontes e narrativas históricas, reconhecendo pontos de vista?",
    sugestaoNao: "Apresentar uma imagem histórica e um texto curto com perguntas guiadas (o que mostra, quem produziu, quando).",
    sugestaoSimComMediacao: "Comparar duas versões de um mesmo fato destacando semelhanças e diferenças.",
  },
  {
    id: "EM13CHS102",
    tipo: "Tempo e Sociedade",
    pergunta: "Analisa processos de permanência e mudança em sociedades antigas, medievais e modernas?",
    sugestaoNao: "Utilizar linha do tempo ilustrada relacionando passado e elementos presentes na atualidade.",
    sugestaoSimComMediacao: "Organizar eventos em cartões cronológicos com palavras-chave.",
  },
  {
    id: "EM13CHS201",
    tipo: "Cultura e Território",
    pergunta: "Analisa e caracteriza dinâmicas das populações, migrações e formação cultural ao longo da história?",
    sugestaoNao: "Usar mapas históricos simplificados acompanhados de legendas visuais e perguntas diretas.",
    sugestaoSimComMediacao: "Relacionar fluxos migratórios históricos à diversidade cultural brasileira.",
  },
];

export const questionsHistoria2EM: PEIEnsinoMedioQuestion[] = [
  {
    id: "EM13CHS103",
    tipo: "Pensamento Crítico",
    pergunta: "Elabora hipóteses e argumentos sobre processos políticos e sociais da modernidade e do Brasil?",
    sugestaoNao: "Trabalhar causa e consequência em fluxogramas curtos (o que aconteceu -> por quê -> resultado).",
    sugestaoSimComMediacao: "Fornecer frases de apoio para estruturar justificativas históricas por escrito ou oralmente.",
  },
  {
    id: "EM13CHS401",
    tipo: "Trabalho e Economia",
    pergunta: "Identifica relações entre formas de trabalho, industrialização e transformações sociais?",
    sugestaoNao: "Comparar imagens de trabalho artesanal e industrial listando mudanças visíveis no cotidiano.",
    sugestaoSimComMediacao: "Conectar as mudanças históricas às profissões atuais com perguntas orientadoras.",
  },
  {
    id: "EM13CHS601",
    tipo: "Cidadania e Direitos",
    pergunta: "Identifica e analisa demandas históricas de grupos sociais por direitos e inclusão?",
    sugestaoNao: "Estudar marcos históricos de direitos civis em textos curtos com glossário de termos.",
    sugestaoSimComMediacao: "Relacionar conquistas históricas à Constituição e ao cotidiano escolar.",
  },
];

export const questionsHistoria3EM: PEIEnsinoMedioQuestion[] = [
  {
    id: "EM13CHS502",
    tipo: "Conflitos e Direitos Humanos",
    pergunta: "Analisa situações da história contemporânea relacionadas a conflitos, democracia e direitos humanos?",
    sugestaoNao: "Usar resumos em tópicos com linha do tempo dos principais eventos do século XX e XXI.",
    sugestaoSimComMediacao: "Guiar leitura de documentos históricos curtos focando na ideia central.",
  },
  {
    id: "EM13CHS603",
    tipo: "Estado e Participação",
    pergunta: "Analisa a formação e atuação do Estado democrático e formas de participação cidadã?",
    sugestaoNao: "Apresentar esquema visual dos três poderes e exemplos práticos da vida comunitária.",
    sugestaoSimComMediacao: "Debater cenários cotidianos de cidadania com perguntas estruturadas.",
  },
  {
    id: "EM13CHS106",
    tipo: "Tecnologia e Sociedade",
    pergunta: "Analisa o papel das tecnologias digitais e midiáticas nas transformações culturais contemporâneas?",
    sugestaoNao: "Comparar meios de comunicação antigos e atuais destacando rapidez e alcance da informação.",
    sugestaoSimComMediacao: "Discutir impactos positivos e desafios da tecnologia no trabalho e nos estudos.",
  },
];

export const questionsGeografia1EM: PEIEnsinoMedioQuestion[] = [
  {
    id: "EM13CHS106",
    tipo: "Cartografia e Linguagens",
    pergunta: "Utiliza mapas, gráficos e imagens de satélite para compreender fenômenos espaciais?",
    sugestaoNao: "Trabalhar legenda, título e rosa dos ventos em mapas simplificados antes de perguntas de interpretação.",
    sugestaoSimComMediacao: "Realizar leitura guiada destacando cores e escalas no mapa.",
  },
  {
    id: "EM13CHS301",
    tipo: "Meio Ambiente",
    pergunta: "Problematiza hábitos de consumo e impactos socioambientais locais e globais?",
    sugestaoNao: "Analisar situações do bairro/cidade (lixo, água, áreas verdes) com apoio de fotos.",
    sugestaoSimComMediacao: "Relacionar consumo diário a cadeia produtiva e reciclagem por meio de esquemas.",
  },
  {
    id: "EM13CHS206",
    tipo: "Espaço Geográfico",
    pergunta: "Analisa a ocupação humana do território, diferenciando espaços urbanos e rurais?",
    sugestaoNao: "Comparar imagens de áreas urbanas e rurais listando serviços, moradia e trabalho.",
    sugestaoSimComMediacao: "Incentivar a construção de mapa mental simples do próprio município.",
  },
];

export const questionsGeografia2EM: PEIEnsinoMedioQuestion[] = [
  {
    id: "EM13CHS202",
    tipo: "Globalização e Redes",
    pergunta: "Analisa impactos das tecnologias de transporte e comunicação na integração mundial?",
    sugestaoNao: "Traçar em mapa o caminho de um produto cotidiano (onde é fabricado, transportado e vendido).",
    sugestaoSimComMediacao: "Conectar globalização a temas familiares como internet, comércio e cultura.",
  },
  {
    id: "EM13CHS304",
    tipo: "Clima e Biomas",
    pergunta: "Analisa mudanças climáticas, biomas brasileiros e estratégias de conservação ambiental?",
    sugestaoNao: "Usar cartões ilustrados dos biomas brasileiros com características principais (clima, vegetação, fauna).",
    sugestaoSimComMediacao: "Relacionar desmatamento e conservação a exemplos de notícias recentes.",
  },
  {
    id: "EM13CHS402",
    tipo: "População e Trabalho",
    pergunta: "Analisa indicadores demográficos (pirâmide etária, migração e desigualdade) em gráficos simples?",
    sugestaoNao: "Explicar visualmente os eixos do gráfico e destacar apenas dois dados para comparação.",
    sugestaoSimComMediacao: "Guiar conclusões comparando regiões ou períodos distintos.",
  },
];

export const questionsGeografia3EM: PEIEnsinoMedioQuestion[] = [
  {
    id: "EM13CHS203",
    tipo: "Geopolítica",
    pergunta: "Compara significados de território, fronteiras e conflitos geopolíticos contemporâneos?",
    sugestaoNao: "Trabalhar mapas políticos atuais identificando blocos econômicos e países em destaque.",
    sugestaoSimComMediacao: "Fornecer ficha-resumo de causas e consequências de um conflito estudado.",
  },
  {
    id: "EM13CHS306",
    tipo: "Sustentabilidade e Recursos",
    pergunta: "Contextualiza e compara padrões de uso de recursos naturais e fontes de energia no mundo?",
    sugestaoNao: "Utilizar tabela comparativa entre fontes energéticas e impactos no meio ambiente.",
    sugestaoSimComMediacao: "Orientar pesquisa curta sobre matriz energética brasileira.",
  },
  {
    id: "EM13CHS606",
    tipo: "Desenvolvimento e Sociedade",
    pergunta: "Analisa características socioeconômicas de países e regiões usando indicadores como IDH?",
    sugestaoNao: "Explicar de forma concreta os 3 pilares do IDH (saúde, educação e renda) com exemplos.",
    sugestaoSimComMediacao: "Comparar dois índices em tabela visual e pedir uma síntese objetiva.",
  },
];

export const questionsIngles1EM: PEIEnsinoMedioQuestion[] = [
  {
    id: "EM13LGG101",
    tipo: "Leitura e Compreensão",
    pergunta: "Compreende ideias principais de textos curtos em inglês usando cognatos e pistas visuais?",
    sugestaoNao: "Destacar palavras transparentes (cognatos) e imagens do texto antes de responder perguntas em português.",
    sugestaoSimComMediacao: "Fornecer mini-glossário lateral com 5 a 8 palavras-chave do texto.",
  },
  {
    id: "EM13LGG401",
    tipo: "Comunicação Básica",
    pergunta: "Identifica e usa expressões cotidianas em inglês para apresentação pessoal e rotina?",
    sugestaoNao: "Trabalhar cartões de frases úteis com tradução e áudio para repetição.",
    sugestaoSimComMediacao: "Praticar diálogos curtos em dupla com modelo escrito disponível.",
  },
  {
    id: "EM13LGG403",
    tipo: "Gêneros Digitais",
    pergunta: "Reconhece a finalidade de postagens, cartazes, e-mails ou instruções em língua inglesa?",
    sugestaoNao: "Associar prints reais de aplicativos/sites às suas funções em português.",
    sugestaoSimComMediacao: "Usar perguntas guiadas para localizar data, local, ação principal ou contato.",
  },
];

export const questionsIngles2EM: PEIEnsinoMedioQuestion[] = [
  {
    id: "EM13LGG102",
    tipo: "Análise de Textos",
    pergunta: "Analisa visões de mundo e informações explícitas/implícitas em músicas, notícias ou vídeos curtos?",
    sugestaoNao: "Utilizar legendas em inglês/português e destacar o refrão ou parágrafo principal.",
    sugestaoSimComMediacao: "Dividir a atividade em compreensão geral (tema) e detalhes específicos.",
  },
  {
    id: "EM13LGG402",
    tipo: "Produção Escrita",
    pergunta: "Produz frases ou parágrafos curtos em inglês (ex.: biografia, opinião simples ou convite)?",
    sugestaoNao: "Oferecer modelo com lacunas (fill in the blanks) e banco de verbos no presente/passado.",
    sugestaoSimComMediacao: "Revisar estrutura básica (sujeito + verbo + complemento) com feedback direto.",
  },
  {
    id: "EM13LGG403",
    tipo: "Estratégias de Leitura",
    pergunta: "Aplica estratégias de skimming (ideia geral) e scanning (informação específica) em textos em inglês?",
    sugestaoNao: "Treinar busca rápida de números, nomes próprios e datas antes da leitura completa.",
    sugestaoSimComMediacao: "Pedir que sublinhe evidências no texto que comprovem cada resposta.",
  },
];

export const questionsIngles3EM: PEIEnsinoMedioQuestion[] = [
  {
    id: "EM13LGG103",
    tipo: "Interpretação Crítica",
    pergunta: "Analisa textos informativos e argumentativos em inglês identificando tema, público e opinião?",
    sugestaoNao: "Trabalhar parágrafos curtos com perguntas de múltipla escolha e vocabulário apoiado.",
    sugestaoSimComMediacao: "Orientar o uso de marcadores discursivos (however, because, therefore) como pistas de sentido.",
  },
  {
    id: "EM13LGG401",
    tipo: "Repertório Lexical e Cultura",
    pergunta: "Compreende referências culturais globais e variedades da língua inglesa em mídias atuais?",
    sugestaoNao: "Explorar vídeos legendados curtos sobre culturas de diferentes países de língua inglesa.",
    sugestaoSimComMediacao: "Incentivar comparação entre expressões idiomáticas em inglês e português.",
  },
  {
    id: "EM13LGG402",
    tipo: "Comunicação para Estudos e Trabalho",
    pergunta: "Compreende e preenche formatos simples voltados ao mundo do trabalho (perfil, resumo, formulário)?",
    sugestaoNao: "Apresentar modelo comentado de perfil profissional básico com exemplos de frases prontas.",
    sugestaoSimComMediacao: "Auxiliar na revisão ortográfica e adequação do vocabulário ao contexto formal.",
  },
];
