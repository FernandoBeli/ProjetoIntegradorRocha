package com.rochatransportes.dto;

import java.util.ArrayList;
import java.util.List;

import com.rochatransportes.model.Nota;

public class ResultadoBuscaArvore {

    private boolean encontrada;
    private Integer numeroNotaBuscado;
    private List<Nota> notas;
    private int comparacoes;
    private int totalNotasNaArvore;
    private int totalNos;
    private int alturaArvore;
    private String mensagem;

    public ResultadoBuscaArvore() {
        this.notas = new ArrayList<>();
    }

    public ResultadoBuscaArvore(
            boolean encontrada,
            Integer numeroNotaBuscado,
            List<Nota> notas,
            int comparacoes,
            int totalNotasNaArvore,
            int totalNos,
            int alturaArvore,
            String mensagem) {
        this.encontrada = encontrada;
        this.numeroNotaBuscado = numeroNotaBuscado;
        this.notas = notas != null ? notas : new ArrayList<>();
        this.comparacoes = comparacoes;
        this.totalNotasNaArvore = totalNotasNaArvore;
        this.totalNos = totalNos;
        this.alturaArvore = alturaArvore;
        this.mensagem = mensagem;
    }

    public boolean isEncontrada() {
        return encontrada;
    }

    public void setEncontrada(boolean encontrada) {
        this.encontrada = encontrada;
    }

    public Integer getNumeroNotaBuscado() {
        return numeroNotaBuscado;
    }

    public void setNumeroNotaBuscado(Integer numeroNotaBuscado) {
        this.numeroNotaBuscado = numeroNotaBuscado;
    }

    public List<Nota> getNotas() {
        return notas;
    }

    public void setNotas(List<Nota> notas) {
        this.notas = notas;
    }

    public int getComparacoes() {
        return comparacoes;
    }

    public void setComparacoes(int comparacoes) {
        this.comparacoes = comparacoes;
    }

    public int getTotalNotasNaArvore() {
        return totalNotasNaArvore;
    }

    public void setTotalNotasNaArvore(int totalNotasNaArvore) {
        this.totalNotasNaArvore = totalNotasNaArvore;
    }

    public int getTotalNos() {
        return totalNos;
    }

    public void setTotalNos(int totalNos) {
        this.totalNos = totalNos;
    }

    public int getAlturaArvore() {
        return alturaArvore;
    }

    public void setAlturaArvore(int alturaArvore) {
        this.alturaArvore = alturaArvore;
    }

    public String getMensagem() {
        return mensagem;
    }

    public void setMensagem(String mensagem) {
        this.mensagem = mensagem;
    }
}
