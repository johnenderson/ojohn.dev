/*
 * Perguntas e respostas da parte VI.1 do System Design Casebook, de Arman
 * Ajabkhani, traduzidas (ver NOTICE.md). Cada linha da resposta é um parágrafo;
 * trechos entre crases são código.
 */
export type Question = [
  category: string,
  mostAsked: boolean,
  question: string,
  answer: string,
];

const F = 'Fundamentos';
const B = 'Bancos de dados';
const C = 'Cache';
const M = 'Mensageria';
const D = 'Sistemas distribuídos';
const R = 'Confiabilidade';
const A = 'APIs e redes';
const S = 'Segurança';

export const QUESTIONS: Question[] = [
  [
    F,
    true,
    'Qual a diferença entre escalar na horizontal e na vertical?',
    'Escalar na vertical é usar uma máquina maior: mais CPU, memória ou disco. Não exige mudança no código, mas tem um teto rígido e continua com um ponto único de falha.\nEscalar na horizontal é usar mais máquinas atrás de um load balancer. Cresce quase sem limite e sobrevive a falhas, mas exige serviços sem estado e dados particionados. Comece na vertical e passe para a horizontal quando precisar de failover ou bater no teto.',
  ],
  [
    F,
    false,
    'Latência ou throughput: qual a diferença?',
    'Latência é quanto uma requisição leva; throughput é quantas requisições o sistema conclui por segundo. Os dois puxam em sentidos opostos: agrupar em lotes aumenta o throughput, mas soma latência.\nCite percentis como p50 e p99 em vez de médias. Uma página que faz 50 chamadas de backend pega pelo menos uma chamada lenta do 1% em cerca de quatro carregamentos a cada dez.',
  ],
  [
    F,
    true,
    'O que 99,99% de disponibilidade permite de fato?',
    'Cada nove a mais divide por dez o orçamento de tempo fora do ar: 99,9% permite cerca de 8,8 horas por ano (43 minutos por mês), 99,99% cerca de 53 minutos por ano (4,3 minutos por mês) e 99,999% cerca de 5 minutos por ano.\nDependências em série se multiplicam, então dois serviços de 99,9% encadeados dão cerca de 99,8%. Cópias redundantes em paralelo aumentam a disponibilidade.',
  ],
  [
    F,
    false,
    'Monólito ou microsserviços?',
    'Um monólito é uma única unidade de deploy: chamadas simples, transações fáceis, ideal para times pequenos. Microsserviços deixam os times fazer deploy e escalar de forma independente e isolam falhas, mas toda chamada vira uma chamada de rede, os dados se espalham entre serviços e você precisa de observabilidade séria.\nDivida pelas fronteiras do negócio quando o tamanho do time ou necessidades de escala muito diferentes fizerem o monólito doer.',
  ],
  [
    F,
    false,
    'O que torna um serviço sem estado, e por que isso importa?',
    'Um serviço sem estado não guarda nada sobre o cliente entre requisições, então qualquer instância atende qualquer requisição e você adiciona ou remove instâncias à vontade. O estado mora em armazenamentos próprios, como bancos e caches.\nComponentes com estado, como servidores WebSocket ou bancos, precisam de roteamento fixo, replicação e failover cuidadoso.',
  ],
  [
    F,
    false,
    'Proxy reverso, load balancer e API gateway: qual a diferença?',
    'Um proxy reverso fica na frente dos servidores e cuida de TLS, compressão e cache. Um load balancer é um proxy reverso cujo trabalho é espalhar o tráfego entre instâncias saudáveis. Um API gateway acrescenta preocupações de API: autenticação, rate limiting, roteamento para muitos serviços e versionamento.\nUm único produto, como NGINX ou Envoy, pode fazer os três papéis.',
  ],
  [
    F,
    false,
    'O que é um service mesh, e você precisa de um?',
    'Um service mesh põe um proxy (um sidecar) ao lado de cada instância de serviço e gerencia todos a partir de um plano de controle. Retries, timeouts, mutual TLS, divisão de tráfego e métricas passam a funcionar igual em todo serviço, em qualquer linguagem, sem mudar código.\nVocê precisa de um quando tem muitos serviços em várias linguagens e vive reconstruindo esse encanamento. Com um punhado de serviços, uma biblioteca cliente compartilhada e um bom load balancer são mais simples e baratos de operar.',
  ],
  [
    F,
    false,
    'Como ir de um monólito a microsserviços sem reescrever tudo?',
    'Use o padrão strangler. Ponha um roteador ou gateway na frente do monólito, construa o serviço novo para uma rota e troque essa rota, de preferência atrás de uma feature flag para poder voltar. Repita até o monólito não servir mais nada.\nComece por uma parte que muda muito e tem fronteiras claras, dê ao serviço novo os próprios dados e sincronize nos dois sentidos só enquanto os dois lados precisarem.',
  ],
  [
    B,
    true,
    'SQL ou NoSQL: como escolher?',
    'Bancos relacionais dão esquemas, joins, transações ACID e consultas flexíveis, e escalam com algum esforço usando réplicas e sharding. Os NoSQL (chave-valor, documento, colunar largo, grafo) trocam parte disso por particionamento embutido e escala enorme em padrões de acesso conhecidos.\nEscolha pelos padrões de acesso e pela consistência necessária: dinheiro e relações ricas puxam para SQL, buscas simples em volume gigantesco puxam para NoSQL.',
  ],
  [
    B,
    true,
    'O que é sharding, e como escolher a shard key?',
    'Sharding divide as linhas entre bancos independentes por uma chave. Uma boa chave tem muitos valores distintos, espalha a carga por igual e mantém a maioria das consultas em um shard só, como o user_id num app centrado no usuário.\nChaves ruins concentram a carga: um timestamp manda toda escrita nova para o shard mais novo, e o país deixa alguns shards enormes. Refazer o sharding dói, então comece com muitos shards lógicos mapeados em menos máquinas, ou use consistent hashing.',
  ],
  [
    B,
    true,
    'Replicação: líder e seguidores, múltiplos líderes ou sem líder?',
    'Com líder e seguidores, toda escrita vai para um líder e as leituras para os seguidores; é simples, mas os seguidores atrasam e o failover precisa ser tratado. Com múltiplos líderes, várias regiões aceitam escritas e é preciso resolver conflitos. Sistemas sem líder, como o Cassandra, escrevem e leem em quóruns de réplicas; continuam disponíveis, mas precisam tratar conflitos.\nA replicação síncrona protege os dados ao custo de latência; a assíncrona é rápida, mas pode perder as últimas escritas no failover.',
  ],
  [
    B,
    false,
    'O que querem dizer ACID e BASE?',
    'Transações ACID são atômicas (tudo ou nada), consistentes (as regras valem), isoladas (se comportam como se rodassem uma por vez) e duráveis (sobrevivem a quedas).\nBASE, de basicamente disponível, estado flexível e eventualmente consistente, descreve armazenamentos que favorecem a disponibilidade e deixam as réplicas convergirem com o tempo. Muitos bancos modernos deixam escolher por requisição.',
  ],
  [
    B,
    true,
    'Como funcionam os índices, e quando atrapalham?',
    'Um índice B-tree mantém as chaves ordenadas, então uma busca ou varredura por faixa leva tempo logarítmico em vez de varrer a tabela inteira.\nTodo índice deixa a escrita mais lenta, porque também precisa ser atualizado, e ocupa espaço. Indexe as colunas usadas para filtrar, juntar e ordenar; num índice composto, a ordem das colunas importa, porque só um prefixo da esquerda pode ser usado.',
  ],
  [
    B,
    false,
    'Armazenamento em B-tree ou em LSM tree?',
    'B-trees, usadas por PostgreSQL e MySQL, atualizam as páginas no lugar: leituras rápidas e mais escritas aleatórias. LSM trees, usadas por Cassandra e RocksDB, acrescentam as escritas numa tabela em memória e descarregam arquivos ordenados que depois são compactados: escritas muito rápidas, enquanto a leitura pode consultar vários arquivos, com a ajuda de Bloom filters.\nCargas com muita escrita favorecem LSM.',
  ],
  [
    B,
    false,
    'Quando desnormalizar?',
    'Normalize para manter uma única cópia de cada fato e evitar anomalias de atualização. Desnormalize, copiando dados para tabelas no formato da leitura, quando os joins ficarem lentos demais em escala, como num feed ou num painel.\nAs cópias passam a precisar de sincronização, em geral por eventos ou jobs em segundo plano, e você aceita uma inconsistência breve.',
  ],
  [
    B,
    true,
    'Como impedir que duas pessoas reservem o mesmo assento, ou gastem o mesmo dinheiro duas vezes?',
    "Deixe o banco arbitrar. Use uma atualização condicional como `UPDATE … WHERE status = 'FREE'` e confira as linhas afetadas, lock otimista com uma coluna de versão, ou `SELECT … FOR UPDATE`.\nApoie com uma restrição de unicidade como última proteção. Um lock distribuído sozinho não basta, a menos que as escritas carreguem um fencing token.",
  ],
  [
    B,
    false,
    'Quais são os níveis de isolamento de transação?',
    'Read committed esconde dados ainda não confirmados; repeatable read ou snapshot isolation dá a cada transação uma visão estável; serializable faz as transações se comportarem como se rodassem uma por vez.\nNíveis mais fracos permitem anomalias como atualizações perdidas e write skew; os mais fortes custam throughput. O padrão do PostgreSQL é read committed, e o do MySQL InnoDB é repeatable read.',
  ],
  [
    B,
    false,
    'Como construir um ranking em tempo real?',
    'Guarde as pontuações num sorted set do Redis: `ZINCRBY` atualiza uma pontuação e `ZREVRANGE` devolve os primeiros colocados em tempo logarítmico. Faça sharding por jogo ou região quando um conjunto ficar grande demais, e persista as pontuações num banco para não perdê-las.\nPara o top K de um fluxo sem fim, como hashtags em alta, use um count-min sketch com um heap pequeno para aproximar as contagens em memória limitada.',
  ],
  [
    B,
    false,
    'Data lake ou data warehouse?',
    'Um data lake é armazenamento de objetos barato cheio de dados brutos em formatos abertos (Parquet, JSON, logs), que só ganham estrutura quando alguém lê. Um data warehouse guarda tabelas limpas e modeladas num banco colunar feito para SQL rápido sobre bilhões de linhas.\nA maioria das empresas mantém os dois: o dado bruto cai no lake, pipelines limpam e carregam as partes úteis no warehouse, que analistas e painéis consultam. Formatos de tabela como Iceberg e Delta Lake borram a fronteira.',
  ],
  [
    B,
    false,
    'O que é um Bloom filter, e onde se usa?',
    'Um Bloom filter é um array de bits com algumas funções de hash que responde “já vi este item?” com poucos bits por item. Pode dizer sim para um item que nunca viu (um falso positivo), mas nunca diz não para um que viu, e a taxa de falso positivo é definida pelo tamanho.\nEle fica na frente de buscas mais lentas: um crawler pula URLs já baixadas, um banco com LSM tree pula arquivos que não podem conter uma chave, e um cache evita guardar itens pedidos uma única vez.',
  ],
  [
    B,
    false,
    'Como contar visitantes únicos sem guardar todos os IDs?',
    'Use um HyperLogLog. Ele faz o hash de cada ID de visitante e guarda, em cada um de alguns milhares de registradores, a maior sequência de zeros iniciais que já viu; sequências longas são raras, então indicam muitos IDs distintos. Com 12 KB, conta bilhões de valores distintos com cerca de 1% de erro, e um visitante visto duas vezes não muda nada.\nO Redis já traz isso (`PFADD`, `PFCOUNT`), e os sketches de cada dia podem ser unidos para contar os visitantes únicos de uma semana.',
  ],
  [
    B,
    false,
    'Como descobrir por que uma consulta está lenta?',
    'Rode com `EXPLAIN ANALYZE`, ou o equivalente do seu banco, e leia o plano: uma varredura sequencial numa tabela grande, um index scan seguido de um filtro que descarta quase tudo ou uma ordenação que vai para o disco apontam cada um a sua correção. Compare as linhas que o planejador esperava com as que encontrou; uma diferença grande indica estatísticas desatualizadas.\nEscolha quais consultas olhar pelo log de consultas lentas ou por uma visão de estatísticas como `pg_stat_statements`, ordenando pelo tempo total e não pela execução isolada mais lenta.',
  ],
  [
    B,
    false,
    'O que é o problema das consultas N+1?',
    'O código carrega uma lista com uma consulta e depois percorre a lista carregando a linha relacionada de cada item com outra: 1 consulta para 50 pedidos mais 50 para os clientes. Cada uma é rápida, mas as 51 idas e voltas se somam, e o padrão costuma se esconder no lazy loading de um ORM.\nCarregue as linhas relacionadas juntas, com um join ou uma consulta com `IN (...)`, o que os ORMs chamam de eager loading. Contar as consultas por requisição em testes ou traces pega isso cedo.',
  ],
  [
    C,
    false,
    'Onde dá para fazer cache?',
    'Em todas as camadas: o navegador ou app, uma CDN na borda, o API gateway, um cache de aplicação como Redis ou Memcached, e o buffer pool do próprio banco.\nFaça cache tão perto do usuário quanto a atualidade do dado permitir, e saiba sempre como cada camada é invalidada.',
  ],
  [
    C,
    true,
    'Como manter o cache consistente com o banco?',
    'Defina TTLs como rede de segurança. Na escrita, atualize o banco e depois apague a chave do cache (cache-aside), ou use write-through quando as leituras precisam ver a escrita na hora.\nEntre serviços ou regiões, publique eventos de mudança, muitas vezes capturados do log do banco, para invalidar as cópias. Depois diga qual atraso você aceita, como até 30 segundos.',
  ],
  [
    C,
    false,
    'Redis ou Memcached?',
    'O Memcached é um cache de strings simples e multithread. O Redis acrescenta estruturas de dados (listas, conjuntos, sorted sets, streams, índices geográficos), persistência, replicação, scripts Lua e pub/sub, então também serve de ranking, rate limiter ou fila leve.\nUse Redis por padrão, a menos que só precise de um cache puro.',
  ],
  [
    C,
    true,
    'Como funciona uma CDN? Push ou pull?',
    'Servidores de borda no mundo todo guardam o conteúdo em cache, e o DNS ou anycast manda cada usuário para um próximo.\nUma CDN pull busca na sua origem no primeiro miss e guarda conforme o TTL, o que é fácil de operar. Numa CDN push, você envia o conteúdo antes, o que combina com arquivos grandes que quase não mudam. Ponha uma versão no nome do arquivo para nunca precisar expurgar.',
  ],
  [
    C,
    false,
    'O que é cache stampede, e como evitar?',
    'Uma chave quente expira, milhares de requisições dão miss ao mesmo tempo e todas martelam o banco.\nEvite deixando uma única requisição reconstruir o valor enquanto as outras esperam (request coalescing), servindo o valor antigo enquanto atualiza em segundo plano, renovando chaves populares um pouco antes e acrescentando jitter aleatório aos TTLs.',
  ],
  [
    M,
    true,
    'Fila, pub/sub ou log: qual a diferença?',
    'Numa fila, cada mensagem vai para exatamente um consumidor, o que serve para distribuir trabalho. No pub/sub, todo assinante recebe toda mensagem, o que serve para fan-out.\nUm log como o Kafka guarda as mensagens de forma durável em partições ordenadas; os consumidores controlam o próprio offset e podem reprocessar, e grupos de consumidores dão qualquer um dos dois padrões.',
  ],
  [
    M,
    false,
    'Por que o Kafka é tão rápido?',
    'Ele só acrescenta no disco em sequência, se apoia no page cache do sistema operacional, envia dados do disco para a rede sem copiá-los pela aplicação, agrupa e comprime mensagens e espalha a carga entre partições.\nA ordem só é garantida dentro de uma partição.',
  ],
  [
    M,
    true,
    'Como conseguir processamento exactly-once?',
    'Redes obrigam a entrega at-least-once, então torne o efeito idempotente: registre o ID de cada mensagem processada na mesma transação do efeito colateral e pule os IDs já vistos.\nDentro do Kafka, transações tornam atômicos ler, processar e escrever. Na prática, exactly once quer dizer entrega at-least-once mais processamento idempotente.',
  ],
  [
    M,
    false,
    'O que é backpressure?',
    'Um jeito de um consumidor lento desacelerar os produtores em vez de ser soterrado: filas limitadas, recusar trabalho com 429 ou 503, ou deixar os consumidores puxarem no próprio ritmo.\nSem isso, os buffers crescem até alguma coisa ficar sem memória.',
  ],
  [
    M,
    false,
    'O que é o padrão outbox?',
    'Grave a mudança de negócio e o evento que a descreve na mesma transação do banco, usando uma tabela outbox. Um relay, ou o change data capture a partir do log do banco, publica o evento depois.\nIsso elimina o bug clássico em que o commit no banco dá certo, mas a publicação do evento falha.',
  ],
  [
    M,
    false,
    'Processamento batch ou stream: como escolher?',
    'Comece por quão atual a resposta precisa ser. Um relatório diário de receita ou uma cobrança mensal podem atrasar uma hora, e o batch é mais simples, exato e fácil de refazer. Checagem de fraude, painéis ao vivo e alertas precisam de respostas em segundos, o que pede processamento de stream.\nMuitos sistemas fazem os dois: um stream para números rápidos que podem estar um pouco errados, e um job batch sobre os eventos brutos guardados que produz os exatos depois.',
  ],
  [
    D,
    true,
    'Explique o teorema CAP.',
    'Quando uma partição de rede divide um sistema replicado, cada lado precisa ou recusar requisições que não consegue responder corretamente (consistência) ou responder com dados possivelmente velhos (disponibilidade).\nPartições são inevitáveis, então a escolha real é do que abrir mão durante uma. O PACELC acrescenta que, mesmo sem partições, você troca latência por consistência.',
  ],
  [
    D,
    true,
    'O que é consistent hashing, e por que usar?',
    'Chaves e nós são colocados no mesmo anel por hash, e cada chave pertence ao próximo nó no sentido horário. Adicionar ou remover um nó move só cerca de 1/N das chaves, enquanto hash mod N moveria quase todas.\nNós virtuais equilibram a carga. Dynamo, Cassandra e a maioria dos caches com shards usam isso.',
  ],
  [
    D,
    false,
    'Como funcionam eleição de líder e consenso?',
    'Em protocolos como Raft e Paxos, os nós votam; um candidato com maioria vira líder por um mandato, e uma entrada conta como confirmada quando a maioria a armazenou.\nUm cluster de 2f + 1 nós tolera f falhas, então 3 nós sobrevivem a uma falha e 5 sobrevivem a duas. Use etcd ou ZooKeeper em vez de construir o seu.',
  ],
  [
    D,
    true,
    'Two-phase commit ou saga?',
    'No two-phase commit, um coordenador pede a todos os participantes que se preparem e depois confirma. É atômico, mas os participantes travam se o coordenador cair, e acopla os serviços fortemente.\nUma saga é uma cadeia de transações locais, cada uma com uma ação compensatória, como um estorno que desfaz uma cobrança. Continua disponível e com baixo acoplamento, mas outros serviços podem ver os estados intermediários.',
  ],
  [
    D,
    true,
    'O que é idempotência, e como implementar?',
    'Uma operação é idempotente quando fazê-la duas vezes tem o mesmo efeito que fazê-la uma.\nImplemente com chaves de idempotência geradas pelo cliente e guardadas junto do resultado sob uma restrição de unicidade, preferindo atualizações absolutas (defina o saldo como 50) a relativas (some 10), e com tabelas de deduplicação nos consumidores.',
  ],
  [
    D,
    false,
    'Por que não ordenar eventos pelo relógio?',
    'Relógios de máquinas diferentes se desviam e dão saltos quando o NTP os corrige, então os timestamps podem discordar sobre o que veio primeiro.\nUse um sequenciador único, relógios lógicos (Lamport ou vetoriais) ou relógios com incerteza limitada, como o TrueTime do Spanner.',
  ],
  [
    D,
    false,
    'O que é split brain?',
    'Depois de uma partição, dois nós acreditam ser o líder e aceitam escritas conflitantes.\nEvite com quórum de maioria, leases de líder que expiram e fencing tokens: números crescentes anexados às escritas, para que o armazenamento rejeite tudo que vier de um líder deposto.',
  ],
  [
    D,
    false,
    'Como gerar IDs únicos em escala?',
    'Auto incremento é simples, mas precisa de uma autoridade única. UUIDs aleatórios dispensam coordenação, mas têm 128 bits, não são ordenáveis e espalham as escritas no índice.\nIDs ordenados por tempo, como UUIDv7, ULID ou Snowflake (timestamp, máquina e sequência em 64 bits), se ordenam pela criação sem coordenação; prefira-os para dados ordenados no tempo.',
  ],
  [
    D,
    false,
    'O que é event sourcing, e quando vale a pena?',
    'Em vez de atualizar uma linha no lugar, você acrescenta um evento a cada mudança (Depositado 100, Sacado 30) e calcula o estado atual reprocessando-os, em geral a partir de um snapshot recente. O log é a fonte da verdade e nunca perde histórico.\nVale a pena quando o histórico importa: extratos, trilhas de auditoria, desfazer, ou construir uma visão nova sobre tudo que já aconteceu. Os custos são o tempo de reprocessamento, os snapshots para gerenciar e formatos antigos de evento que você precisa conseguir ler para sempre.',
  ],
  [
    D,
    false,
    'O que é CQRS?',
    'Command Query Responsibility Segregation separa o modelo que muda os dados dos modelos que os leem. Comandos vão para um modelo de escrita que verifica as regras e registra a mudança; consultas vão para modelos de leitura, muitas vezes visões materializadas, no formato de cada tela.\nLeituras e escritas passam a escalar e mudar de forma independente, ao custo de modelos de leitura um pouco atrasados em relação às escritas. Use quando as necessidades de leitura e escrita forem de fato diferentes, não por padrão.',
  ],
  [
    R,
    true,
    'O que é um circuit breaker?',
    'Um invólucro em volta das chamadas a uma dependência. Depois de falhas demais, ele abre e falha rápido por um período de espera, então deixa passar algumas chamadas de teste e fecha de novo se derem certo.\nImpede que um serviço com falha prenda as threads de todos que o chamam. Combine com timeouts, retries limitados e um fallback.',
  ],
  [
    R,
    true,
    'Como os clientes devem fazer retry?',
    'Repita só erros que podem dar certo depois (timeouts, 503, 429), e só operações idempotentes ou com chave de idempotência.\nUse exponential backoff com jitter aleatório, limite o número de tentativas e mantenha um orçamento de retry para o serviço inteiro. Retries sem limite transformam uma queda pequena em uma grande.',
  ],
  [
    R,
    false,
    'SLI, SLO e SLA: qual a diferença?',
    'Um SLI é uma medida, como a fração de requisições atendidas em menos de 300 ms. Um SLO é a sua meta interna para ele, como 99,9% em 30 dias. Um SLA é um contrato com os clientes, com penalidades, e costuma ser mais frouxo que o SLO.\nO error budget, um menos o SLO, é o que você pode gastar com releases e incidentes.',
  ],
  [
    R,
    false,
    'Como fazer deploy sem tempo fora do ar?',
    'Libere aos poucos: rolling deploys com health checks e drenagem de conexões, deploys blue-green que trocam o tráfego entre dois ambientes completos, ou canários que recebem alguns por cento do tráfego primeiro enquanto você observa as métricas.\nMudanças no banco precisam ser retrocompatíveis: expanda o esquema, migre e só então remova as partes antigas.',
  ],
  [
    R,
    false,
    'O que são RPO e RTO?',
    'O recovery point objective é quanto dado você pode perder, como cinco minutos, o que define a frequência de replicação ou backup. O recovery time objective é quanto tempo você pode ficar fora do ar.\nLevar os dois perto de zero exige setups ativo-ativo em várias regiões e custa muito mais.',
  ],
  [
    R,
    false,
    'Quais são os três pilares da observabilidade?',
    'Métricas são números agregados baratos para painéis e alertas. Logs são registros detalhados de eventos individuais. Traces seguem uma requisição entre serviços, com o tempo de cada salto.\nAmarre tudo com um trace ID repassado em cada chamada.',
  ],
  [
    R,
    false,
    'Como desenhar métricas e monitoramento?',
    'Agentes em cada host enviam métricas, ou um coletor as puxa como o Prometheus faz, para um banco de séries temporais feito para muitos appends. Mantenha os dados recentes em resolução total e reduza a resolução dos antigos.\nAlerte nos sintomas que o usuário sente, como taxa de erro e latência em relação aos SLOs, em vez de em cada pico de CPU.',
  ],
  [
    R,
    false,
    'Como impedir que uma dependência lenta derrube o serviço inteiro?',
    'Ponha um timeout em toda chamada a ela, um pouco acima do p99 normal, para que uma chamada travada libere a thread. Dê a ela um bulkhead próprio, um conjunto limitado de threads ou conexões, para que só consiga gastar a própria parte.\nAcrescente um circuit breaker para que, quando a maioria das chamadas falhar, o serviço pare de chamar por um tempo e responda com um fallback. Faça retry só de chamadas idempotentes, com backoff e orçamento de retry.',
  ],
  [
    R,
    false,
    'O que é load shedding, e quando um serviço deve fazer?',
    'Load shedding é recusar requisições de propósito, com um 503 rápido e um cabeçalho `Retry-After`, quando o serviço tem mais trabalho do que consegue terminar a tempo. Uma requisição respondida depois que o cliente desistiu é trabalho desperdiçado que atrasa todo o resto.\nDescarte cedo e barato, no load balancer ou no primeiro middleware, e descarte primeiro o tráfego menos importante: a sincronização em segundo plano antes do checkout.',
  ],
  [
    R,
    false,
    'O que é um correlation ID, e como repassá-lo?',
    'Um ID criado uma vez, no primeiro serviço que a requisição alcança, e levado em toda chamada que ela provoca: num cabeçalho HTTP como `traceparent`, nos cabeçalhos de mensagens em fila e em toda linha de log. Buscar por esse ID encontra tudo que uma requisição tocou.\nBibliotecas de tracing como o OpenTelemetry criam e repassam o ID para você, e o mesmo ID vira o trace ID que une os spans.',
  ],
  [
    R,
    false,
    'Sobre o que você deve alertar?',
    'Sintomas que o usuário sente: taxa de erro, latência acima do SLO, um error budget queimando rápido demais. Todo alerta deve precisar de uma pessoa agora e vir com um runbook.\nCausas como CPU alta ou um disco enchendo ficam em painéis ou em chamados de baixa urgência, a menos que estejam para virar sintoma. Alertas demais ensinam as pessoas a ignorá-los.',
  ],
  [
    R,
    false,
    'Blue green ou canary: qual usar?',
    'Blue green roda dois ambientes completos e troca todo o tráfego de uma vez, então é simples e a volta é instantânea, mas até lá todo usuário pega a versão ruim. Um canary manda primeiro uma fatia pequena do tráfego e compara métricas, então o bug atinge pouca gente, mas exige boas métricas e automação.\nMuitos times combinam os dois: fazem deploy num ambiente green, mandam para ele uma fatia de canary e depois trocam o resto.',
  ],
  [
    R,
    false,
    'O que são feature flags, e quanto custam?',
    'Uma feature flag é uma chave em tempo de execução em volta de código novo: ligada para a equipe, para 5% dos usuários ou desligada para todos, mudada sem deploy. Ela separa o deploy do código do lançamento da funcionalidade, e desligar uma flag é o rollback mais rápido que existe.\nO custo é dívida: cada flag dobra os caminhos pelo código. Dê a cada flag um dono e uma data de fim, e apague-a quando a funcionalidade estiver totalmente ligada.',
  ],
  [
    A,
    true,
    'O que acontece quando você digita uma URL e aperta Enter?',
    'O navegador olha o próprio cache e depois resolve o nome pelo DNS: navegador, sistema operacional, resolvedor e então os servidores raiz, de topo e autoritativo. Abre uma conexão TCP, ou QUIC no HTTP/3, negocia TLS e envia a requisição HTTP, que passa por load balancers a caminho de um servidor.\nA resposta em HTML é interpretada, outros arquivos são buscados, muitas vezes numa CDN, e a página é renderizada.',
  ],
  [
    A,
    false,
    'REST, gRPC ou GraphQL?',
    'REST expõe recursos sobre HTTP, em geral com JSON; é universal e cacheável, ideal para APIs públicas. gRPC envia mensagens Protobuf compactas sobre HTTP/2 com contratos tipados e streaming, ideal entre serviços internos.\nGraphQL deixa o cliente pedir exatamente os campos de que precisa em uma ida e volta, o que combina com muitos clientes diferentes, mas dificulta o cache e o rate limiting.',
  ],
  [
    A,
    true,
    'Long polling, server-sent events ou WebSockets?',
    'Long polling segura uma requisição comum aberta até chegar dado: é simples e funciona em todo lugar. Server-sent events enviam em um sentido só, do servidor para o cliente, sobre HTTP e reconectam sozinhos, bons para feeds e notificações.\nWebSockets funcionam nos dois sentidos com pouco custo por mensagem, necessários para chat, jogos e edição colaborativa.',
  ],
  [
    A,
    false,
    'TCP ou UDP?',
    'TCP dá um fluxo de bytes confiável e ordenado, com controle de congestionamento, ao custo de um handshake e de head-of-line blocking. UDP envia pacotes independentes sem garantias e com atraso mínimo, o que combina com chamadas de vídeo, jogos e DNS.\nO QUIC constrói confiabilidade sobre UDP para evitar os limites do TCP.',
  ],
  [
    A,
    true,
    'Paginação por offset ou por cursor?',
    '`OFFSET n` faz o banco ler e descartar n linhas, então páginas fundas ficam lentas, e linhas novas deslocam todas as páginas, fazendo itens se repetirem ou sumirem.\nA paginação por cursor lembra a última chave vista, como em `WHERE id < :cursor ORDER BY id DESC LIMIT 20`, o que é rápido em qualquer profundidade e estável.',
  ],
  [
    A,
    false,
    'Como versionar uma API?',
    'Ponha a versão no caminho (/v1/), num cabeçalho ou no media type.\nPrefira mudanças aditivas e retrocompatíveis, como campos opcionais novos, e anuncie descontinuações com um cronograma antes de remover qualquer coisa.',
  ],
  [
    A,
    false,
    'O que faz uma boa API REST?',
    'Substantivos no plural para os recursos (`/orders/42`), métodos HTTP para as ações e códigos de status que dizem a verdade: 201 com cabeçalho Location numa criação, 404 para um recurso que não existe, 429 quando o cliente precisa desacelerar. Os erros voltam num formato único, com um código que um programa consegue ler.\nEndpoints de listagem usam paginação por cursor, POSTs que mudam estado aceitam uma chave de idempotência, e campos novos são acrescentados sem remover os antigos, para que os clientes existentes continuem funcionando.',
  ],
  [
    A,
    false,
    'JSON ou Protobuf: como os serviços devem serializar dados?',
    'JSON é legível, funciona em qualquer navegador e não exige esquema, o que faz dele a escolha usual para APIs públicas. Protobuf e Avro são binários e tipados: as mensagens costumam ser várias vezes menores e mais rápidas de interpretar, e o esquema é o contrato.\nUma divisão comum é JSON na borda e Protobuf entre serviços. Qualquer que seja o formato, quem lê deve pular campos desconhecidos e quem escreve nunca deve reutilizar um número de campo, para que versões antigas e novas continuem se entendendo.',
  ],
  [
    S,
    true,
    'Sessões ou JWTs para autenticação?',
    'Uma sessão no servidor guarda o estado num banco ou cache e dá ao navegador um ID aleatório num cookie, fácil de revogar.\nUm JWT é um token assinado que os serviços verificam sem consultar nada. Escala bem, mas não é fácil revogá-lo antes de expirar, então mantenha a vida curta e combine com refresh tokens. Use OAuth 2.0 e OpenID Connect para login delegado.',
  ],
  [
    S,
    false,
    'Como guardar senhas?',
    'Nunca em texto puro, e nunca com hashes rápidos como MD5 ou SHA-256.\nUse uma função de hash de senha lenta e com salt (Argon2id, bcrypt ou scrypt), com um salt único por usuário, limite a taxa de tentativas de login e ofereça autenticação multifator.',
  ],
  [
    S,
    false,
    'Como proteger dados em trânsito e em repouso?',
    'Use TLS em todo lugar, inclusive mutual TLS entre serviços internos.\nCifre discos e objetos com chaves mantidas num serviço de gestão de chaves, rotacione as chaves, conceda acesso com o menor privilégio e mantenha logs de auditoria de quem leu o quê.',
  ],
  [
    S,
    false,
    'Como funciona o single sign on?',
    'O app que você abre não tem sessão sua, então redireciona você para o provedor de identidade da empresa. Você entra ali uma vez, com senha e um segundo fator, e ele manda você de volta com um token assinado (SAML ou um ID token do OpenID Connect) que diz quem você é. O app confere a assinatura e cria a própria sessão.\nO app seguinte faz o mesmo redirecionamento, mas o provedor de identidade já tem uma sessão sua, então devolve um token na hora, sem pedir senha. Sair ou desativar a conta em um lugar corta o acesso em todos.',
  ],
  [
    S,
    false,
    'Onde devem ficar segredos como API keys?',
    'Não no código: tudo que entra num repositório fica no histórico para sempre. Variáveis de ambiente são um avanço, mas vazam em listas de processos, crash dumps e logs, e rotacioná-las exige reiniciar.\nEm produção, guarde num gerenciador de segredos como Vault ou AWS Secrets Manager: cifrados, lidos só pelos serviços que precisam de cada um, com cada leitura registrada e rotação automática. Melhor ainda, use credenciais de vida curta emitidas pelo gerenciador para cada serviço, para que uma vazada expire sozinha.',
  ],
];
