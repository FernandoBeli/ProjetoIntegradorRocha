# Funcionalidade: Consulta Rápida e Listagem Ordenada de Notas Fiscais (Árvore Binária de Busca - BST)

## O que foi feito

Na tela **Notas Fiscais** (`/notas`), foi integrado um painel de **Árvore Binária de Busca (BST)** indexado pelo **Número da Nota Fiscal (`numeroNota`)**. A funcionalidade oferece dois recursos principais diretamente na listagem:

1. **Busca rápida por chave (`numeroNota`) na BST:** o usuário informa o número exato de uma nota fiscal e o sistema consulta diretamente a árvore em memória, destacando a(s) nota(s) encontrada(s) na tabela e exibindo um alerta visual com a quantidade exata de comparações feitas, total de notas indexadas e altura da árvore. Caso o número não exista, a interface exibe um aviso claro informando quantas comparações foram necessárias para concluir a busca.
2. **Listagem ordenada automática (percurso In-Order):** com um clique no botão **"Ordenar por Número (In-Order BST)"**, o sistema percorre a árvore no sentido **Esquerda → Raiz → Direita**, exibindo todas as notas fiscais em ordem crescente pelo número da nota, com indicador visual na coluna **Número** e resumo das métricas da árvore.

---

## O que foi alterado

| Arquivo | Alteração |
|---|---|
| `backend/src/main/java/com/rochatransportes/service/No.java` | **Novo.** Classe do nó da BST contendo a chave (`Integer chave` = `numeroNota`), a lista de notas associadas à chave (evitando perda em caso de números repetidos) e as referências `esquerda` e `direita`. |
| `backend/src/main/java/com/rochatransportes/service/ArvoreBusca.java` | **Novo.** Estrutura de dados Árvore Binária de Busca (componente Spring com métodos `synchronized`) contendo `inserir(Nota)`, `buscar(Integer)`, `buscarPorChave(Integer)`, `listarEmOrdem()`, `listarEmOrdemComDetalhes()`, `reconstruir(List<Nota>)`, `limpar()` e `calcularAltura()`. |
| `backend/src/main/java/com/rochatransportes/dto/ResultadoBuscaArvore.java` | **Novo.** DTO de resposta da busca na BST contendo status (`encontrada`), `numeroNotaBuscado`, lista de `notas`, quantidade de `comparacoes`, `totalNotasNaArvore`, `totalNos`, `alturaArvore` e `mensagem`. |
| `backend/src/main/java/com/rochatransportes/dto/ListagemArvoreResponse.java` | **Novo.** DTO de resposta da listagem ordenada contendo a lista `notas` em ordem crescente, `totalNotas`, `totalNos`, `alturaArvore` e descrição do `percurso`. |
| `backend/src/main/java/com/rochatransportes/service/NotaService.java` | Injeção de `ArvoreBusca`, inicialização sob demanda a partir do banco PostgreSQL, inserção direta na árvore ao salvar (`save`), invalidação para ressincronização ao atualizar (`update`) ou excluir (`delete`), e novos métodos `buscarPorNumeroNaArvore(Integer)` e `listarOrdenadasNaArvore(boolean)`. |
| `backend/src/main/java/com/rochatransportes/controller/NotaController.java` | Novos endpoints REST `GET /api/notas/arvore/buscar/{numeroNota}` e `GET /api/notas/arvore/ordenadas`. |
| `frontend/src/app/models/nota.model.ts` | Novas interfaces TypeScript `ResultadoBuscaArvore` e `ListagemArvoreResponse`. |
| `frontend/src/app/services/nota.service.ts` | Novos métodos `buscarNaArvore(numeroNota)` e `listarOrdenadasNaArvore(recarregar)`. |
| `frontend/src/app/components/nota/nota-list/nota-list.component.ts` | Adição do painel da BST com campo de busca rápida por número, botão de alternância para ordenação In-Order, badges de complexidade/comparações/altura, alertas de sucesso/aviso/erro e destaque visual na tabela. |
| `frontend/src/app/components/nota/nota-list/nota-list.component.css` | Estilos do card da BST, badges de métricas e destaque visual (`bst-destaque`) da nota localizada. |

---

## Por que foi alterado

Na operação diária de uma transportadora (Rocha Transportes), a consulta por **número de nota fiscal** é uma das ações mais frequentes. Anteriormente, os filtros da tela **Notas Fiscais** (documentados em `FILTROS_IMPLEMENTADOS.md`) funcionavam apenas por varredura linear sobre o array em memória no frontend (`Array.prototype.filter`) e a listagem padrão do backend ordenava apenas por `id` decrescente.

Com a introdução da Árvore Binária de Busca (BST):
- O operador consegue localizar uma nota específica pelo número com **feedback imediato** e menor número de comparações.
- A tela passa a oferecer **ordenação crescente por Número da Nota** gerada diretamente pela estrutura de dados, sem depender de reordenações manuais no frontend.

---

## Por que Árvore Binária de Busca (BST)?

### 1. Complexidade média $O(\log n)$ vs $O(n)$ de arrays e listas
- Em um **array** ou **lista não ordenada** (como na varredura linear `filter` ou `for`), encontrar uma nota exige, no caso médio e pior caso, percorrer até todos os elementos: complexidade **$O(n)$**. Para 1.000 notas, podem ser necessárias até 1.000 comparações.
- Na **Árvore Binária de Busca (BST)**, cada nó mantém todas as chaves menores à esquerda e todas as chaves maiores à direita. A cada comparação, metade dos caminhos restantes é descartada, resultando em complexidade média **$O(\log n)$** tanto na busca quanto na inserção. Para 1.000 notas em uma árvore balanceada, são necessárias cerca de 10 comparações.

### 2. Ordenação automática via percurso In-Order
- Ao percorrer a BST em **In-Order** (`Esquerda → Raiz → Direita`), os nós são visitados naturalmente do menor para o maior `numeroNota`.
- Isso entrega a listagem totalmente ordenada em **$O(n)$** sem precisar rodar um algoritmo de ordenação externo ($O(n \log n)$) sobre um array ou lista toda vez que o usuário solicita a visualização ordenada.

### 3. Comparação com outras estruturas de dados
- **Por que não Array / Lista?** A busca por chave custa $O(n)$ (ou exige manter o vetor sempre ordenado, o que torna cada inserção $O(n)$ por deslocamento de elementos).
- **Por que não Pilha ou Fila?** Pilha (LIFO) e Fila (FIFO) atendem apenas a ordem de entrada/saída (como no histórico de desfazer exclusão), não sendo adequadas para busca por chave nem listagem ordenada por valor.
- **Por que não HashMap?** Embora um `HashMap` ofereça busca média $O(1)$ por chave exata, ele **não mantém ordenação** dos elementos; para listar as notas ordenadas por número ainda seria necessário extrair e ordenar tudo em $O(n \log n)$. A BST resolve os dois requisitos (busca rápida por chave e listagem ordenada) em uma única estrutura.

---

## Como funciona

1. **Inicialização sob demanda:** na primeira consulta aos endpoints `/api/notas/arvore/...`, `NotaService` carrega as notas do PostgreSQL e chama `arvoreBusca.reconstruir(todasNotas)`.
2. **Inserção (`inserir`):** compara o `numeroNota` com o nó atual; se menor, segue para a subárvore esquerda; se maior, para a direita; se igual, agrupa a nota na lista daquele nó (mantendo a integridade caso existam notas com o mesmo número). Ao cadastrar uma nova nota via `POST /api/notas`, `NotaService.save()` insere diretamente na árvore.
3. **Busca rápida (`buscar`):** desce iterativamente a partir da raiz contando cada comparação realizada e retorna `ResultadoBuscaArvore` com a(s) nota(s) encontrada(s), número de comparações, total de notas e altura da árvore.
4. **Listagem ordenada (`listarEmOrdem`):** executa recursivamente o percurso **In-Order** (subárvore esquerda → notas do nó atual → subárvore direita), retornando todas as notas em ordem crescente de `numeroNota`.
5. **Manutenção de consistência:** ao atualizar (`PUT /api/notas/{id}`) ou excluir (`DELETE /api/notas/{id}`), a flag `arvoreInicializada` é invalidada para que a próxima consulta reconstrua a árvore fielmente com o estado atual do PostgreSQL.

---

## Consequências para a aplicação

- **Positivas:**
  - Busca exata por número da nota muito mais eficiente em média ($O(\log n)$) e com visualização transparente das métricas (comparações e altura) na interface.
  - Listagem crescente por número da nota disponível instantaneamente pelo percurso In-Order, sem quebrar os filtros avançados, controle de colunas ou a listagem padrão existentes.
  - Suporte seguro a números de nota repetidos (armazenados em lista dentro do mesmo `No`) sem sobrescrever registros.
  - Métodos de `ArvoreBusca` marcados como `synchronized`, evitando condições de corrida entre múltiplos usuários acessando o backend simultaneamente.
- **Limitações e pontos de atenção:**
  - **Dados em memória:** a árvore reside na memória RAM do servidor Spring Boot; se o backend for reiniciado, ela é reconstruída automaticamente a partir do PostgreSQL na primeira consulta.
  - **Risco de desbalanceamento (pior caso $O(n)$):** como foi implementada uma BST clássica (não autobalanceada), se as notas forem inseridas em sequência estritamente crescente ou decrescente de `numeroNota`, a árvore pode ficar degenerada (altura próxima de $n$), degradando a busca para $O(n)$. Em cenários de altíssimo volume, a evolução natural seria adotar uma **Árvore AVL** ou **Rubro-Negra (Red-Black)**.
  - **Custo de sincronização em edição/exclusão:** para manter o código simples e evitar inconsistência quando um `numeroNota` é alterado na edição ou removido na exclusão, a árvore é invalidada e reconstruída na próxima leitura ($O(n \log n)$ no caso médio).
  - **Alterações externas ao sistema:** registros inseridos diretamente via SQL fora da API do backend só entram na árvore quando ela é reconstruída (ou chamando `GET /api/notas/arvore/ordenadas?recarregar=true`).

---

## Como explicar na apresentação

> “Implementei uma Árvore Binária de Busca (BST) com as classes `No` e `ArvoreBusca` no backend Java e integrei diretamente na tela de Notas Fiscais no Angular. Cada nota é indexada pelo `numeroNota`: chaves menores ficam à esquerda e maiores à direita. Assim, quando o usuário digita um número no campo de busca rápida, a árvore descarta metade das possibilidades a cada passo, encontrando a nota em tempo médio $O(\log n)$ em vez de percorrer toda a lista em $O(n)$ — e a própria interface mostra quantas comparações foram feitas. Além disso, o botão de ordenação usa o percurso In-Order (Esquerda → Raiz → Direita), devolvendo todas as notas automaticamente em ordem crescente pelo número da nota. Como limitação, uma BST simples pode ficar desbalanceada se receber dados já ordenados, podendo chegar a $O(n)$ no pior caso; para grandes volumes, a evolução seria uma árvore autobalanceada como AVL ou Red-Black.”
