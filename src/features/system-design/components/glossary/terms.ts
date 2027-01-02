/*
 * Glossário (parte I.1) do System Design Casebook, de Arman Ajabkhani,
 * traduzido (ver NOTICE.md). O último campo é a ficha que mostra o termo em
 * uso; termos que na fonte apontam para estudos de caso ficam sem link.
 */
export type Term = [
  category: string,
  term: string,
  definition: string,
  slug?: string,
];

const PE = 'Desempenho';
const RE = 'Confiabilidade';
const ES = 'Escala';
const DA = 'Dados';
const DI = 'Distribuídos';
const NW = 'Redes';
const ME = 'Mensageria';
const SE = 'Segurança';
const OP = 'Operações';
const AR = 'Arquitetura';

const REQ = 'anatomia-de-uma-requisicao';
const LAT = 'latencia-e-percentis';
const AVA = 'disponibilidade';
const LOAD = 'carga-e-filas';
const DATA = 'modelos-de-dados';
const COMM = 'padroes-de-comunicacao';
const UNIT = 'unidades-e-tamanhos';
const EST = 'conta-de-padaria';
const SCALE = 'de-um-servidor-a-milhoes';
const LB = 'load-balancing';
const CACHE = 'cache';
const HASH = 'consistent-hashing';
const CAP = 'consistencia-cap';
const QUEUE = 'filas-e-streams';
const RATE = 'rate-limiting';
const FAULT = 'tolerancia-a-falhas';
const API = 'design-de-api';
const OBS = 'observabilidade';
const EVT = 'eventos';
const SVC = 'microsservicos';
const PROC = 'batch-e-stream';
const DEP = 'deploy-seguro';
const ID = 'identidade-e-segredos';
const SKE = 'estruturas-probabilisticas';
const DBP = 'performance-de-banco';
const FAQ = 'perguntas-frequentes';

export const TERMS: Term[] = [
  [
    PE,
    'Latency (latência)',
    'Tempo para uma operação terminar, de ponta a ponta. Informe percentis, não médias.',
    LAT,
  ],
  [
    PE,
    'Throughput',
    'Trabalho concluído por unidade de tempo, como requisições por segundo ou MB por segundo.',
    LAT,
  ],
  [
    PE,
    'Bandwidth (largura de banda)',
    'A taxa máxima de dados de um link, em bits por segundo. O throughput é o que de fato se consegue através dele.',
    UNIT,
  ],
  [
    PE,
    'Percentil (p50, p95, p99)',
    'O valor abaixo do qual fica uma dada fração das medições. Com p99 = 250 ms, uma requisição em cada cem é mais lenta.',
    LAT,
  ],
  [
    PE,
    'Tail latency (latência de cauda)',
    'As requisições mais lentas, do p99 para cima. Domina quando uma página se abre em muitas chamadas.',
    LAT,
  ],
  [
    PE,
    'QPS ou RPS',
    'Consultas ou requisições por segundo, a unidade básica de carga. O pico costuma ser de 2 a 3 vezes a média.',
    EST,
  ],
  [
    PE,
    'Round trip time (RTT)',
    'Tempo para uma mensagem chegar ao outro lado e voltar, definido pela distância e pelos saltos de rede.',
    REQ,
  ],
  [
    PE,
    'Utilização',
    'A fração do tempo em que um recurso está ocupado. A latência sobe muito rápido conforme chega perto de 100%.',
    LOAD,
  ],
  [
    PE,
    'Lei de Little',
    'Os itens num sistema são a taxa de chegada vezes o tempo que cada um passa lá dentro: L = λ × W.',
    LOAD,
  ],
  [
    PE,
    'Gargalo',
    'O único recurso que limita o throughput do sistema inteiro. Escalar qualquer outra coisa não ajuda.',
    SCALE,
  ],
  [
    PE,
    'Capacity planning',
    'Calcular o processamento, o armazenamento e a banda de que um sistema precisa para a carga esperada, com folga, antes que acabem.',
    EST,
  ],
  [
    PE,
    'Compressão de dados',
    'Codificar dados em menos bytes, como gzip ou zstd para texto e compressão colunar para análise, trocando CPU por menos armazenamento e banda.',
    UNIT,
  ],
  [
    RE,
    'Disponibilidade',
    'A fração do tempo em que um sistema atende requisições corretamente, como 99,9%.',
    AVA,
  ],
  [
    RE,
    'MTBF e MTTR',
    'Tempo médio entre falhas e tempo médio de recuperação. Disponibilidade ≈ MTBF ÷ (MTBF + MTTR).',
    AVA,
  ],
  [
    RE,
    'SLI, SLO e SLA',
    'O indicador medido, a sua meta interna para ele e o contrato com o cliente, com penalidades.',
    FAQ,
  ],
  [
    RE,
    'Error budget',
    'Um menos o SLO: a falta de confiabilidade que você pode gastar com releases e incidentes.',
    FAQ,
  ],
  [
    RE,
    'Ponto único de falha',
    'Um componente cuja falha para o sistema inteiro. Remove-se com redundância.',
    AVA,
  ],
  [
    RE,
    'Redundância',
    'Cópias extras de um componente, para que um possa falhar sem derrubar o serviço.',
    AVA,
  ],
  [
    RE,
    'Failover',
    'Passar o tráfego para um reserva quando o principal falha, automaticamente ou à mão.',
    LB,
  ],
  [
    RE,
    'Health check',
    'Uma sondagem periódica, como GET /healthz, que decide se uma instância recebe tráfego.',
    LB,
  ],
  [
    RE,
    'Degradação graciosa',
    'Entregar uma experiência reduzida, como resultados em cache ou parciais, em vez de falhar por completo.',
    FAULT,
  ],
  [
    RE,
    'Circuit breaker',
    'Para de chamar uma dependência com falha por um período, para que uma falha não se espalhe em cascata.',
    FAULT,
  ],
  [
    RE,
    'Retry com backoff',
    'Tentar de novo após esperas crescentes e aleatórias, para que os retries não atropelem um serviço em apuros. Mantenha a lógica de retry em uma só camada, com um orçamento.',
    FAULT,
  ],
  [
    RE,
    'Idempotência',
    'Fazer uma operação duas vezes tem o mesmo efeito que fazer uma, o que torna os retries seguros.',
  ],
  [
    RE,
    'Tolerância a falhas',
    'Manter um serviço útil enquanto uma de suas partes falhou, com redundância, timeouts, bulkheads e degradação graciosa.',
    FAULT,
  ],
  [
    RE,
    'Timeout',
    'O máximo que quem chama espera por uma resposta antes de desistir. Toda chamada de rede precisa de um, um pouco acima do p99 da dependência.',
    FAULT,
  ],
  [
    RE,
    'Bulkhead',
    'Um conjunto separado e limitado de threads ou conexões para cada dependência, para que uma dependência lenta não consuma tudo.',
    FAULT,
  ],
  [
    RE,
    'Load shedding',
    'Recusar requisições novas de propósito, com um 503 rápido, quando o serviço está cheio, para que as aceitas ainda sejam respondidas a tempo.',
    FAULT,
  ],
  [
    RE,
    'Reliability (confiabilidade)',
    'Um sistema fazendo a coisa certa ao longo do tempo, mesmo com partes falhando. Mede-se com disponibilidade, taxas de erro e a rapidez da recuperação.',
    AVA,
  ],
  [
    RE,
    'Alta disponibilidade',
    'Desenhar um serviço para continuar respondendo apesar de falhas, com cópias redundantes, failover automático e nenhum ponto único de falha, muitas vezes em 99,99% ou mais.',
    AVA,
  ],
  [
    ES,
    'Escala vertical',
    'Deixar uma máquina maior: mais CPU, memória ou disco. Simples, com um teto rígido.',
    SCALE,
  ],
  [
    ES,
    'Escala horizontal',
    'Adicionar máquinas atrás de um load balancer. Exige serviços sem estado e dados particionados.',
    SCALE,
  ],
  [
    ES,
    'Serviço sem estado (stateless)',
    'Não guarda nada sobre o cliente entre requisições, então qualquer instância atende qualquer requisição.',
    SCALE,
  ],
  [
    ES,
    'Load balancer',
    'Espalha as requisições que chegam entre servidores saudáveis. O balanceamento pode ser round robin, por menos conexões ou por um hash do cliente.',
    LB,
  ],
  [
    ES,
    'Cache',
    'Uma cópia rápida de um dado lento de buscar ou calcular, em geral guardada em memória. Fazer cache troca atualidade por velocidade.',
    CACHE,
  ],
  [
    ES,
    'CDN',
    'Servidores de borda no mundo todo que guardam conteúdo perto dos usuários. O cache da CDN segue o TTL de cada arquivo, e nomes de arquivo com versão tornam as atualizações instantâneas.',
    REQ,
  ],
  [
    ES,
    'Replicação',
    'Manter cópias dos mesmos dados em várias máquinas, para ter capacidade de leitura e failover.',
    SCALE,
  ],
  [
    ES,
    'Sharding',
    'Dividir os dados entre máquinas por uma chave, para que cada uma guarde uma parte. Também chamado de particionamento.',
    SCALE,
  ],
  [
    ES,
    'Hot spot (ponto quente)',
    'Uma chave ou shard que recebe muito mais tráfego que os demais, como o perfil de uma celebridade.',
  ],
  [
    ES,
    'Autoscaling',
    'Adicionar e remover instâncias automaticamente conforme a carga ou a profundidade da fila.',
    QUEUE,
  ],
  [
    ES,
    'Backpressure',
    'Desacelerar os produtores quando os consumidores não dão conta, em vez de acumular para sempre.',
    QUEUE,
  ],
  [
    ES,
    'Rate limiting',
    'Limitar quantas requisições um cliente pode fazer numa janela de tempo.',
    RATE,
  ],
  [
    ES,
    'Escalabilidade',
    'Quão bem um sistema lida com mais carga ao receber recursos: para cima, com uma máquina maior, ou para os lados, com mais máquinas. Bons designs conseguem escalar para os lados.',
    SCALE,
  ],
  [
    ES,
    'Invalidação de cache',
    'Remover ou atualizar dados em cache quando a origem muda: por TTL, apagando a chave a cada escrita ou com chaves versionadas. Errar aqui entrega dado velho.',
    CACHE,
  ],
  [
    ES,
    'Cache stampede',
    'Muitas requisições dando miss ao mesmo tempo na mesma chave expirada e todas batendo no banco. Evita-se com um lock por chave, renovação antecipada ou TTLs com jitter.',
    CACHE,
  ],
  [
    DA,
    'ACID',
    'Atômica, consistente, isolada e durável: as garantias de uma transação de banco de dados.',
    DATA,
  ],
  [
    DA,
    'Transação',
    'Um grupo de operações que dão certo ou falham juntas.',
    DATA,
  ],
  [
    DA,
    'Índice',
    'Uma estrutura ordenada, em geral uma B-tree, que encontra linhas sem varrer tudo. Indexar acelera leituras e atrasa escritas.',
    DBP,
  ],
  [
    DA,
    'Normalização',
    'Manter uma única cópia de cada fato. A desnormalização copia dados para tornar as leituras mais rápidas.',
    FAQ,
  ],
  [
    DA,
    'SQL e NoSQL',
    'Bancos relacionais com esquemas e joins, contra armazenamentos chave-valor, de documento, colunar largo e de grafo, feitos para padrões de acesso específicos.',
    DATA,
  ],
  [
    DA,
    'OLTP e OLAP',
    'Muitas leituras e escritas transacionais pequenas, contra grandes varreduras analíticas sobre o histórico.',
    DATA,
  ],
  [
    DA,
    'Armazenamento de objetos',
    'Um espaço plano de blobs imutáveis buscados por chave, como o Amazon S3. Barato e muito durável.',
    DATA,
  ],
  [
    DA,
    'Write-ahead log',
    'Mudanças acrescentadas a um log antes de serem aplicadas, para recuperação após quedas e replicação.',
    DATA,
  ],
  [
    DA,
    'Change data capture',
    'Transmitir as mudanças de um banco, a partir do log, para outros sistemas, como caches e índices de busca.',
    FAQ,
  ],
  [
    DA,
    'LSM tree',
    'Um motor de armazenamento que acumula escritas em memória e descarrega arquivos ordenados: escritas rápidas, usado por Cassandra e RocksDB.',
  ],
  [
    DA,
    'Processamento batch',
    'Rodar um job sobre um conjunto grande e fechado de dados de uma vez, como todos os pedidos de ontem. Exato e fácil de refazer, mas atrasado.',
    PROC,
  ],
  [
    DA,
    'Processamento de stream',
    'Processar eventos continuamente conforme chegam, em janelas de tempo, para que os resultados tenham segundos de idade. Flink e Kafka Streams são exemplos.',
    PROC,
  ],
  [
    DA,
    'MapReduce',
    'Um modelo batch em que o map transforma registros em pares chave-valor e o reduce combina os valores de cada chave, espalhado por muitas máquinas.',
    PROC,
  ],
  [
    DA,
    'ETL',
    'Extrair, transformar, carregar: copiar dados dos sistemas de origem, limpá-los e carregá-los num warehouse. O ELT carrega primeiro e transforma depois.',
    PROC,
  ],
  [
    DA,
    'Data pipeline',
    'A cadeia de passos, agendada e monitorada, que leva os dados de onde são produzidos até onde são usados.',
    PROC,
  ],
  [
    DA,
    'Data lake',
    'Armazenamento de objetos barato com dados brutos de todo tipo em formatos abertos, estruturados só quando são lidos.',
    PROC,
  ],
  [
    DA,
    'Data warehouse',
    'Um banco analítico de tabelas limpas armazenadas por coluna, feito para SQL que varre e soma bilhões de linhas.',
    PROC,
  ],
  [
    DA,
    'Bloom filter',
    'Um array de bits com algumas funções de hash que responde “já vi isto?” com poucos bits por item: não quer dizer não, sim quer dizer provavelmente.',
    SKE,
  ],
  [
    DA,
    'HyperLogLog',
    'Um sketch que conta itens distintos em memória fixa, com cerca de 1% de erro em 12 KB, acompanhando sequências de zeros iniciais nos hashes.',
    SKE,
  ],
  [
    DA,
    'Otimização de consultas',
    'Baratear uma consulta lendo o plano e corrigindo o que ele mostra: um índice que sirva, menos colunas, nenhuma função sobre colunas indexadas.',
    DBP,
  ],
  [
    DA,
    'Connection pooling',
    'Reaproveitar um pequeno conjunto de conexões abertas com o banco entre requisições, em vez de abrir uma nova a cada vez.',
    DBP,
  ],
  [
    DA,
    'Cache warming (aquecimento)',
    'Encher um cache com as chaves quentes antes de receber tráfego, para que um reinício não mande todas as leituras ao banco de uma vez.',
    DBP,
  ],
  [
    DA,
    'Consultas N+1',
    'Uma consulta para a lista e mais uma por item para as linhas relacionadas. Um join ou uma única consulta com IN as substitui.',
    DBP,
  ],
  [
    DA,
    'Banco de dados',
    'Um conjunto organizado de dados com um jeito seguro de consultar e alterar. Bancos relacionais, chave-valor, de documento, colunar largo, de grafo e de busca trocam coisas diferentes.',
    DATA,
  ],
  [
    DA,
    'BASE',
    'Basicamente disponível, estado flexível, eventualmente consistente: a garantia mais frouxa que muitos NoSQL dão no lugar de ACID, trocando consistência imediata por disponibilidade.',
    FAQ,
  ],
  [
    DA,
    'Busca em texto completo',
    'Procurar palavras dentro de textos com um índice invertido que aponta cada palavra para os documentos que a contêm, ordenados por relevância. O Elasticsearch é o exemplo usual.',
    DATA,
  ],
  [
    DA,
    'Banco vetorial',
    'Um vector DB guarda embeddings, listas de números que capturam significado, e encontra rapidamente os mais próximos de uma consulta, para busca semântica e recuperação para LLMs.',
    DATA,
  ],
  [
    DA,
    'B-tree',
    'A árvore balanceada por trás da maioria dos índices de banco: poucas leituras de página acham qualquer chave e varreduras por faixa são rápidas, enquanto cada escrita atualiza páginas no lugar.',
    DBP,
  ],
  [
    DA,
    'Checksum',
    'Um valor pequeno calculado a partir dos dados, como um CRC ou um hash, guardado junto para detectar depois corrupção ou duplicatas exatas.',
  ],
  [
    DA,
    'Erasure coding',
    'Dividir os dados em pedaços mais pedaços de paridade, de modo que quaisquer k dos n pedaços os reconstroem: tão durável quanto três cópias com cerca de metade do armazenamento. Armazenamentos de objetos usam isso.',
    DATA,
  ],
  [
    DI,
    'Consistência forte',
    'Toda leitura vê a última escrita concluída, como se existisse uma só cópia.',
    CAP,
  ],
  [
    DI,
    'Consistência eventual',
    'As réplicas podem discordar por um tempo, mas convergem quando as escritas param.',
    CAP,
  ],
  [
    DI,
    'Teorema CAP',
    'Durante uma partição de rede, um sistema replicado precisa escolher consistência ou disponibilidade.',
    CAP,
  ],
  [
    DI,
    'Partição de rede',
    'Alguns nós não alcançam outros, embora todos continuem rodando.',
    CAP,
  ],
  [
    DI,
    'Quorum',
    'Quantas réplicas precisam responder. Com R + W > N, toda leitura se sobrepõe à última escrita.',
  ],
  [
    DI,
    'Consenso',
    'Nós concordando sobre um valor ou um líder apesar de falhas, como fazem Raft e Paxos.',
    FAQ,
  ],
  [
    DI,
    'Eleição de líder',
    'Escolher um nó para coordenar as escritas e substituí-lo quando falha.',
    FAQ,
  ],
  [
    DI,
    'Split brain',
    'Dois nós agindo como líder após uma partição. Evita-se com quóruns e fencing tokens.',
    FAQ,
  ],
  [
    DI,
    'Consistent hashing',
    'Chaves e servidores no mesmo anel, de modo que adicionar um servidor move só cerca de 1/N das chaves.',
    HASH,
  ],
  [
    DI,
    'Vector clock',
    'Contadores por servidor anexados a um valor que revelam se duas escritas foram concorrentes.',
  ],
  [
    DI,
    'Protocolo gossip',
    'Os nós compartilham estado com alguns pares aleatórios a cada rodada até todos saberem.',
  ],
  [
    DI,
    'Two-phase commit',
    'Um coordenador pede a todos os participantes que se preparem e depois que confirmem. Atômico, mas bloqueante.',
    FAQ,
  ],
  [
    DI,
    'Saga',
    'Uma cadeia de transações locais, cada uma com uma ação compensatória que a desfaz.',
    FAQ,
  ],
  [
    DI,
    'Modelos de consistência',
    'As promessas de um armazenamento distribuído sobre o que as leituras veem após as escritas, da forte (linearizável), passando por causal e read your writes, até a eventual.',
    CAP,
  ],
  [
    DI,
    'Merkle tree',
    'Uma árvore de hashes em que cada pai faz o hash dos filhos, para que duas réplicas descubram quais faixas de chaves diferem comparando poucos hashes em vez de todos os dados.',
  ],
  [
    NW,
    'DNS',
    'Transforma nomes em endereços IP, com respostas em cache em todos os níveis pelo TTL de cada registro.',
    REQ,
  ],
  [
    NW,
    'TCP e UDP',
    'TCP é um fluxo confiável e ordenado, com handshake. UDP envia pacotes independentes, sem garantias.',
    FAQ,
  ],
  [
    NW,
    'TLS',
    'Cifra uma conexão e comprova a identidade do servidor. HTTPS é HTTP sobre TLS.',
    REQ,
  ],
  [
    NW,
    'HTTP/2 e HTTP/3',
    'O HTTP/2 multiplexa muitas requisições numa conexão TCP. O HTTP/3 roda sobre QUIC em UDP e economiza um handshake.',
    REQ,
  ],
  [
    NW,
    'Keep-alive',
    'Reaproveitar uma conexão aberta em muitas requisições para pular o DNS e os handshakes.',
    REQ,
  ],
  [
    NW,
    'Camada 4 e camada 7',
    'Rotear por endereço IP e porta, contra rotear pelo conteúdo HTTP, como caminho e cabeçalhos.',
    LB,
  ],
  [
    NW,
    'Proxy reverso',
    'Um servidor na frente dos seus servidores que cuida de TLS, cache e roteamento.',
    FAQ,
  ],
  [
    NW,
    'API gateway',
    'Um proxy reverso para APIs que acrescenta autenticação, rate limiting e roteamento para muitos serviços.',
    RATE,
  ],
  [
    NW,
    'WebSocket',
    'Uma conexão duradoura nos dois sentidos, em que qualquer lado envia quando quiser.',
    COMM,
  ],
  [
    NW,
    'Server-sent events',
    'Um fluxo de eventos em um só sentido, do servidor para o navegador, sobre HTTP comum.',
    COMM,
  ],
  [
    NW,
    'Long polling',
    'O servidor segura a requisição aberta até haver novidade, e então o cliente pergunta de novo.',
    COMM,
  ],
  [
    NW,
    'Design de API',
    'Escolher os recursos, operações, campos e erros que uma API expõe. É o contrato sobre o qual os clientes constroem, então é difícil mudar depois.',
    API,
  ],
  [
    NW,
    'Cliente-servidor',
    'Um modelo em que clientes enviam requisições e servidores são donos dos dados e respondem. Quase todo sistema deste Casebook é construído sobre ele.',
    API,
  ],
  [
    NW,
    'REST',
    'Um estilo de API que nomeia recursos com URLs e age sobre eles com métodos HTTP como GET, POST, PUT e DELETE, em geral com JSON.',
    API,
  ],
  [
    NW,
    'GraphQL',
    'Um estilo de API com um único endpoint em que o cliente pede exatamente os campos de que precisa, entre recursos, numa requisição.',
    API,
  ],
  [
    NW,
    'gRPC',
    'Chamadas de procedimento remoto sobre HTTP/2 com contratos tipados em Protobuf, popular entre serviços internos.',
    API,
  ],
  [
    NW,
    'Serialização',
    'Transformar um objeto em bytes para enviar ou guardar, como JSON, Protobuf ou Avro. A desserialização transforma os bytes de volta em objeto.',
    API,
  ],
  [
    NW,
    'Síncrono e assíncrono',
    'Uma chamada síncrona espera a resposta antes de seguir; o trabalho assíncrono é repassado, por uma fila ou um callback, e terminado depois.',
    COMM,
  ],
  [
    NW,
    'WebRTC',
    'Um padrão de navegador para áudio, vídeo e dados em tempo real enviados direto entre os pares; os servidores só estabelecem a chamada e retransmitem quando nenhum caminho direto funciona.',
    COMM,
  ],
  [
    ME,
    'Fila de mensagens',
    'Um buffer em que cada mensagem vai para um consumidor e é apagada depois de confirmada.',
    QUEUE,
  ],
  [
    ME,
    'Pub/sub',
    'Todo assinante de um tópico recebe toda mensagem publicada nele.',
    QUEUE,
  ],
  [
    ME,
    'Log ou stream',
    'Uma sequência ordenada e durável de mensagens que os consumidores leem no próprio offset e podem reprocessar, como no Kafka.',
    QUEUE,
  ],
  [
    ME,
    'Consumer group',
    'Consumidores que dividem as partições de um tópico, de modo que cada mensagem é processada uma vez por grupo.',
    QUEUE,
  ],
  [
    ME,
    'Entrega at-least-once',
    'As mensagens nunca se perdem, mas podem chegar duas vezes, então os consumidores precisam ser idempotentes.',
    QUEUE,
  ],
  [
    ME,
    'Dead letter queue',
    'Para onde vão as mensagens após falhas repetidas, para pararem de travar as demais.',
    QUEUE,
  ],
  [
    ME,
    'Fan-out',
    'Um evento que dispara muitas entregas, como um post empurrado para o feed de cada seguidor.',
  ],
  [SE, 'Autenticação', 'Provar quem alguém é: senhas, chaves, tokens.', ID],
  [
    SE,
    'Autorização',
    'Decidir o que uma identidade autenticada pode fazer.',
    ID,
  ],
  [
    SE,
    'Criptografia em trânsito e em repouso',
    'TLS no fio; discos e objetos cifrados com chaves mantidas num serviço de gestão de chaves.',
    FAQ,
  ],
  [
    SE,
    'Hashing',
    'Uma impressão digital de mão única dos dados, usada em senhas (com um hash lento e com salt), checksums e particionamento.',
    FAQ,
  ],
  [
    SE,
    'JWT',
    'Um token assinado com informações que os serviços verificam sem consultar o banco.',
    ID,
  ],
  [
    SE,
    'OAuth 2.0',
    'Um padrão para conceder a um app acesso limitado a uma conta sem compartilhar a senha.',
    ID,
  ],
  [
    SE,
    'Controle de acesso por papéis (RBAC)',
    'Conceder permissões a papéis como viewer, editor e admin e dar papéis às pessoas, para que o acesso seja gerido num só lugar.',
    ID,
  ],
  [
    SE,
    'Single sign-on (SSO)',
    'Entrar uma vez num provedor de identidade central e ser aceito em todo app conectado, via SAML ou OpenID Connect.',
    ID,
  ],
  [
    SE,
    'Gestão de segredos',
    'Manter API keys e senhas num cofre que as cifra, controla e registra cada leitura e as rotaciona, em vez de no código.',
    ID,
  ],
  [
    OP,
    'Observabilidade',
    'Quão bem você entende o que um sistema está fazendo pelas métricas, logs e traces que ele emite, inclusive falhas que ninguém previu.',
    OBS,
  ],
  [
    OP,
    'Logging',
    'Gravar um registro estruturado de cada evento importante, com o trace ID, para investigar requisições específicas depois.',
    OBS,
  ],
  [
    OP,
    'Métricas',
    'Números medidos ao longo do tempo, como taxa de requisições, taxa de erro e latência p99. Baratas de guardar e a base de painéis e alertas.',
    OBS,
  ],
  [
    OP,
    'Distributed tracing',
    'Seguir uma requisição entre serviços como uma árvore de spans cronometrados, para ver onde o tempo foi gasto.',
    OBS,
  ],
  [
    OP,
    'Correlation ID',
    'Um ID criado onde a requisição entra e repassado em toda chamada e linha de log, para encontrar tudo que uma requisição tocou.',
    OBS,
  ],
  [
    OP,
    'Monitoramento',
    'Acompanhar sinais conhecidos, como latência, tráfego, erros e saturação, contra o esperado, em painéis e com sondas externas.',
    OBS,
  ],
  [
    OP,
    'Alertas',
    'Chamar uma pessoa quando usuários estão sendo afetados ou vão ser em breve. Alerte sobre sintomas ligados ao SLO, não sobre toda causa.',
    OBS,
  ],
  [
    OP,
    'Banco de séries temporais',
    'Um banco feito para números com timestamp, com appends rápidos, compressão forte e consultas por janela de tempo. O Prometheus é um.',
    OBS,
  ],
  [
    OP,
    'Deploy blue-green',
    'Rodar dois ambientes completos e trocar todo o tráfego do antigo (blue) para o novo (green) de uma vez, com uma volta igualmente rápida.',
    DEP,
  ],
  [
    OP,
    'Canary release',
    'Mandar primeiro uma pequena fatia do tráfego para a versão nova e comparar as métricas com as da antiga antes de ampliar a liberação.',
    DEP,
  ],
  [
    OP,
    'Feature flags',
    'Chaves em tempo de execução que ligam ou desligam uma funcionalidade para usuários escolhidos sem deploy, separando entregar código de lançá-lo.',
    DEP,
  ],
  [
    OP,
    'Rolling deploy',
    'Substituir instâncias poucas por vez, cada uma passando no health check antes da próxima, sem ambiente extra.',
    DEP,
  ],
  [
    AR,
    'Arquitetura orientada a eventos',
    'Serviços publicam eventos sobre o que aconteceu e reagem aos eventos dos outros, em vez de chamar uns aos outros e esperar.',
    EVT,
  ],
  [
    AR,
    'Event sourcing',
    'Guardar cada mudança como um evento num log só de acréscimo e reconstruir o estado atual reprocessando-o, muitas vezes a partir de um snapshot.',
    EVT,
  ],
  [
    AR,
    'CQRS',
    'Command Query Responsibility Segregation: modelos separados para alterar dados e para lê-los, para que cada um possa ser moldado e escalado por conta própria.',
    EVT,
  ],
  [
    AR,
    'Materialized view',
    'O resultado pré-computado de uma consulta, guardado e mantido atualizado conforme os dados mudam, para leituras rápidas. Os modelos de leitura do CQRS são materialized views.',
    EVT,
  ],
  [
    AR,
    'Monólito',
    'Uma única unidade de deploy com a aplicação inteira: simples de construir e operar, mais difícil quando muitos times precisam entregar partes por conta própria.',
    SVC,
  ],
  [
    AR,
    'Microsserviços',
    'Pequenos serviços, cada um dono de uma área do negócio e dos seus dados, implantados de forma independente, ao custo de chamadas de rede e mais coisa para operar.',
    SVC,
  ],
  [
    AR,
    'Service discovery',
    'Um registro de quais instâncias saudáveis de cada serviço estão rodando, para que quem chama as encontre por nome em vez de endereços fixos no código.',
    SVC,
  ],
  [
    AR,
    'Sidecar',
    'Um processo auxiliar, em geral um proxy, implantado ao lado de cada instância de serviço para acrescentar retries, mutual TLS e métricas sem mudar código.',
    SVC,
  ],
  [
    AR,
    'Service mesh',
    'Proxies sidecar ao lado de todo serviço mais um plano de controle que os configura, como Istio ou Linkerd.',
    SVC,
  ],
  [
    AR,
    'Backend for frontend (BFF)',
    'Um backend fino feito para um cliente, como o app de celular, que reúne e molda numa chamada o que cada tela precisa.',
    SVC,
  ],
  [
    AR,
    'Padrão strangler',
    'Substituir um monólito aos poucos, roteando um caminho por vez para serviços novos até o código antigo não servir nada.',
    SVC,
  ],
];
