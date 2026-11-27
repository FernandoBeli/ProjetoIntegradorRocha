# Funcionalidade P3: desfazer exclusão usando Array

## O que a funcionalidade faz
Na tela **Notas Fiscais**, o botão **Desfazer exclusão** restaura a nota fiscal excluída mais recentemente. Ao excluir uma nota, o sistema guarda uma cópia dela em um array. O botão restaura a última nota armazenada. A tela também permite consultar as notas que ainda podem ser restauradas.

## Onde foi alterado

| Arquivo | Alteração |
|---|---|
| `backend/.../service/ArrayNotasExcluidas.java` | Nova classe que armazena as notas em um array `Nota[]` de capacidade 10. |
| `backend/.../service/NotaService.java` | Ao excluir, adiciona uma cópia ao array; ao desfazer, remove a última posição ocupada e salva a nota novamente no banco. |
| `backend/.../controller/NotaController.java` | Mantém os endpoints de consulta e restauração, com comentários atualizados. |
| `frontend/.../nota-list.component.ts` e `frontend/.../nota.service.ts` | Comentários atualizados; a interface continua usando os mesmos endpoints. |

## Por que escolhi Array

O array permite armazenar um conjunto de notas em posições numeradas. Nesta implementação, a posição zero guarda a nota mais antiga e a última posição ocupada guarda a mais recente. Assim, ao desfazer, basta acessar e limpar a última posição ocupada.

Escolhi Array porque é uma das estruturas solicitadas na avaliação e permite demonstrar armazenamento por índices e controle da quantidade de elementos. O array tem tamanho fixo de 10 posições, então o sistema controla a variável `quantidade` para saber quais posições estão ocupadas.

## Como funciona

1. **Excluir:** o sistema faz uma cópia da nota e chama `adicionar()`, que coloca a nota na próxima posição livre.
2. **Desfazer:** `removerUltima()` pega a nota da última posição ocupada, limpa essa posição e diminui a quantidade.
3. **Listar:** `listar()` percorre as posições ocupadas de trás para frente, mostrando primeiro a exclusão mais recente.
4. **Limite:** quando as 10 posições estão ocupadas, o sistema desloca os elementos uma posição para a esquerda, descartando a nota mais antiga, e coloca a nova no final.

## Motivo da escolha e consequências

- O acesso à última posição ocupada é O(1).
- A inserção normal no final é O(1); quando o array está cheio, o deslocamento é O(n), mas são no máximo 10 elementos.
- A listagem percorre os elementos ocupados, portanto é O(n).
- O array tem capacidade limitada a 10 notas.
- Os dados ficam na memória do servidor e são perdidos se o backend for reiniciado.
- Os métodos são `synchronized` para evitar alterações simultâneas conflitantes.

## Como explicar na apresentação

“Eu substituí a estrutura anterior por um Array. Agora as notas excluídas são guardadas em um vetor de 10 posições. Uma variável chamada quantidade controla quantas posições estão ocupadas. Quando excluo uma nota, ela é adicionada no final. Quando clico em desfazer, o sistema recupera a última posição ocupada, limpa essa posição e diminui a quantidade. Escolhi Array porque a avaliação pede uma estrutura de dados e ele permite trabalhar diretamente com posições e índices. A principal limitação é o tamanho fixo; por isso, quando chega a 10 notas, a mais antiga é descartada.”
