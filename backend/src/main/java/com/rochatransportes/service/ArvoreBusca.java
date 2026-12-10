package com.rochatransportes.service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import org.springframework.stereotype.Component;

import com.rochatransportes.dto.ListagemArvoreResponse;
import com.rochatransportes.dto.ResultadoBuscaArvore;
import com.rochatransportes.model.Nota;

/**
 * Árvore Binária de Busca (BST - Binary Search Tree) para indexação de Notas Fiscais
 * utilizando o número da nota ({@code numeroNota}) como chave.
 *
 * <p>Propriedade da BST: para cada nó, todas as chaves na subárvore esquerda são
 * menores que a chave do nó e todas as chaves na subárvore direita são maiores.
 * Isso permite busca rápida em tempo médio O(log n) e listagem automaticamente
 * ordenada em ordem crescente através do percurso In-Order (esquerda -> raiz -> direita).</p>
 */
@Component
public class ArvoreBusca {

    private No raiz;
    private int totalNotas;
    private int totalNos;

    public ArvoreBusca() {
        this.raiz = null;
        this.totalNotas = 0;
        this.totalNos = 0;
    }

    /**
     * Insere uma Nota Fiscal na Árvore Binária de Busca usando {@code numeroNota} como chave.
     */
    public synchronized void inserir(Nota nota) {
        if (nota == null || nota.getNumeroNota() == null) {
            return;
        }
        raiz = inserirRecursivo(raiz, nota.getNumeroNota(), nota);
    }

    private No inserirRecursivo(No atual, Integer chave, Nota nota) {
        if (atual == null) {
            totalNos++;
            totalNotas++;
            return new No(chave, nota);
        }

        int comparacao = chave.compareTo(atual.getChave());
        if (comparacao < 0) {
            atual.setEsquerda(inserirRecursivo(atual.getEsquerda(), chave, nota));
        } else if (comparacao > 0) {
            atual.setDireita(inserirRecursivo(atual.getDireita(), chave, nota));
        } else {
            // Chave já existe na árvore: agrupa no mesmo nó sem perder registros duplicados
            if (atual.adicionarNota(nota)) {
                totalNotas++;
            }
        }
        return atual;
    }

    /**
     * Realiza busca rápida por chave (número da nota) percorrendo apenas um ramo
     * da árvore a cada decisão (complexidade média O(log n)).
     */
    public synchronized ResultadoBuscaArvore buscar(Integer numeroNota) {
        int altura = calcularAltura();
        if (numeroNota == null) {
            return new ResultadoBuscaArvore(
                    false,
                    null,
                    Collections.emptyList(),
                    0,
                    totalNotas,
                    totalNos,
                    altura,
                    "Informe um número de nota válido para pesquisar na árvore.");
        }

        No atual = raiz;
        int comparacoes = 0;

        while (atual != null) {
            comparacoes++;
            int cmp = numeroNota.compareTo(atual.getChave());
            if (cmp == 0) {
                List<Nota> encontradas = new ArrayList<>(atual.getNotas());
                String mensagem = String.format(
                        "Nota nº %d encontrada via Árvore Binária de Busca em %d comparação(ões) entre %d nota(s) indexada(s).",
                        numeroNota, comparacoes, totalNotas);
                return new ResultadoBuscaArvore(
                        true,
                        numeroNota,
                        encontradas,
                        comparacoes,
                        totalNotas,
                        totalNos,
                        altura,
                        mensagem);
            } else if (cmp < 0) {
                atual = atual.getEsquerda();
            } else {
                atual = atual.getDireita();
            }
        }

        String mensagem = String.format(
                "Nota nº %d não encontrada na Árvore Binária de Busca após %d comparação(ões) entre %d nota(s) indexada(s).",
                numeroNota, comparacoes, totalNotas);
        return new ResultadoBuscaArvore(
                false,
                numeroNota,
                Collections.emptyList(),
                comparacoes,
                totalNotas,
                totalNos,
                altura,
                mensagem);
    }

    /**
     * Retorna apenas a lista de notas correspondentes à chave buscada (atalho direto).
     */
    public synchronized List<Nota> buscarPorChave(Integer numeroNota) {
        return buscar(numeroNota).getNotas();
    }

    /**
     * Retorna todas as notas em ordem crescente de {@code numeroNota} através
     * do percurso In-Order (Esquerda -> Raiz -> Direita).
     */
    public synchronized List<Nota> listarEmOrdem() {
        List<Nota> resultado = new ArrayList<>(totalNotas);
        percorrerInOrder(raiz, resultado);
        return resultado;
    }

    /**
     * Retorna a listagem ordenada via percurso In-Order acompanhada dos metadados da árvore.
     */
    public synchronized ListagemArvoreResponse listarEmOrdemComDetalhes() {
        List<Nota> ordenadas = listarEmOrdem();
        return new ListagemArvoreResponse(
                ordenadas,
                totalNotas,
                totalNos,
                calcularAltura(),
                "In-Order (Esquerda -> Raiz -> Direita) em ordem crescente por Número da Nota");
    }

    private void percorrerInOrder(No atual, List<Nota> resultado) {
        if (atual == null) {
            return;
        }
        percorrerInOrder(atual.getEsquerda(), resultado);
        resultado.addAll(atual.getNotas());
        percorrerInOrder(atual.getDireita(), resultado);
    }

    /**
     * Limpa a árvore e reinsere todas as notas informadas.
     */
    public synchronized void reconstruir(List<Nota> notas) {
        limpar();
        if (notas == null) {
            return;
        }
        for (Nota nota : notas) {
            inserir(nota);
        }
    }

    public synchronized void limpar() {
        this.raiz = null;
        this.totalNotas = 0;
        this.totalNos = 0;
    }

    public synchronized boolean estaVazia() {
        return raiz == null;
    }

    public synchronized int getTotalNotas() {
        return totalNotas;
    }

    public synchronized int getTotalNos() {
        return totalNos;
    }

    public synchronized int calcularAltura() {
        return calcularAlturaRecursivo(raiz);
    }

    private int calcularAlturaRecursivo(No atual) {
        if (atual == null) {
            return 0;
        }
        int alturaEsquerda = calcularAlturaRecursivo(atual.getEsquerda());
        int alturaDireita = calcularAlturaRecursivo(atual.getDireita());
        return 1 + Math.max(alturaEsquerda, alturaDireita);
    }
}
