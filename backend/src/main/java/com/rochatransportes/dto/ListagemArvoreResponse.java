package com.rochatransportes.dto;

import java.util.ArrayList;
import java.util.List;

import com.rochatransportes.model.Nota;

public class ListagemArvoreResponse {

    private List<Nota> notas;
    private int totalNotas;
    private int totalNos;
    private int alturaArvore;
    private String percurso;

    public ListagemArvoreResponse() {
        this.notas = new ArrayList<>();
    }

    public ListagemArvoreResponse(
            List<Nota> notas,
            int totalNotas,
            int totalNos,
            int alturaArvore,
            String percurso) {
        this.notas = notas != null ? notas : new ArrayList<>();
        this.totalNotas = totalNotas;
        this.totalNos = totalNos;
        this.alturaArvore = alturaArvore;
        this.percurso = percurso;
    }

    public List<Nota> getNotas() {
        return notas;
    }

    public void setNotas(List<Nota> notas) {
        this.notas = notas;
    }

    public int getTotalNotas() {
        return totalNotas;
    }

    public void setTotalNotas(int totalNotas) {
        this.totalNotas = totalNotas;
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

    public String getPercurso() {
        return percurso;
    }

    public void setPercurso(String percurso) {
        this.percurso = percurso;
    }
}
