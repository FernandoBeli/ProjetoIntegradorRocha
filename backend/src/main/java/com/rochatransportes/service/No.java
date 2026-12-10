package com.rochatransportes.service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import com.rochatransportes.model.Nota;

/**
 * Nó da Árvore Binária de Busca (BST) utilizada para indexação e consulta
 * rápida de Notas Fiscais pelo número da nota (chave numérica).
 */
public class No {

    private final Integer chave;
    private final List<Nota> notas;
    private No esquerda;
    private No direita;

    public No(Integer chave, Nota nota) {
        this.chave = chave;
        this.notas = new ArrayList<>();
        if (nota != null) {
            this.notas.add(nota);
        }
        this.esquerda = null;
        this.direita = null;
    }

    public Integer getChave() {
        return chave;
    }

    /**
     * Retorna a primeira nota associada a esta chave (ou null se vazia).
     */
    public Nota getNota() {
        return notas.isEmpty() ? null : notas.get(0);
    }

    /**
     * Retorna todas as notas associadas a esta chave (permite lidar com
     * números de nota repetidos sem sobrescrever registros).
     */
    public List<Nota> getNotas() {
        return Collections.unmodifiableList(notas);
    }

    /**
     * Adiciona uma nota ao nó ou substitui caso já exista registro com o mesmo ID.
     *
     * @return true se uma nova nota foi adicionada; false se uma nota existente foi atualizada.
     */
    public boolean adicionarNota(Nota nota) {
        if (nota == null) {
            return false;
        }
        if (nota.getId() != null) {
            for (int i = 0; i < notas.size(); i++) {
                if (nota.getId().equals(notas.get(i).getId())) {
                    notas.set(i, nota);
                    return false;
                }
            }
        }
        notas.add(nota);
        return true;
    }

    public No getEsquerda() {
        return esquerda;
    }

    public void setEsquerda(No esquerda) {
        this.esquerda = esquerda;
    }

    public No getDireita() {
        return direita;
    }

    public void setDireita(No direita) {
        this.direita = direita;
    }
}
