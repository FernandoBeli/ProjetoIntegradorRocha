import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NotaService } from '../../../services/nota.service';
import { ListagemArvoreResponse, Nota, ResultadoBuscaArvore } from '../../../models/nota.model';

@Component({
  selector: 'app-nota-list',
  styleUrls: ['./nota-list.component.css'],
  template: `
    <div class="main-container">
      <div class="container-fluid">
        <div class="row mb-4">
          <div class="col-12">
            <header>
              <h3><i class="bi bi-card-checklist"></i> Notas Fiscais</h3>
            </header>
          </div>
        </div>
        <div class="row mb-3">
          <div class="col-md-8">
            <form (ngSubmit)="pesquisar()">
              <div class="input-group">
                <input type="text" class="form-control" [(ngModel)]="pesquisa" name="pesquisa" placeholder="Pesquisar por número, cliente, razão social ou cidade...">
                <button class="pesquisa cor" type="submit"><i class="bi bi-search"></i> Pesquisar</button>
              </div>
            </form>
          </div>
          <div class="col-md-4 text-end">
            <button class="btn btn-secondary me-2" data-bs-toggle="collapse" data-bs-target="#filtrosNotas">
              <i class="bi bi-funnel"></i> Filtros
            </button>
            <button class="btn btn-primary" (click)="router.navigate(['/notas/novo'])"><i class="bi bi-plus-circle"></i> Nova Nota Fiscal</button>
          </div>
        </div>

        <!-- Painel da Árvore Binária de Busca (BST) -->
        <div class="card bst-card mb-3">
          <div class="card-body py-3">
            <div class="row g-2 align-items-end">
              <div class="col-lg-6">
                <label class="form-label small mb-1" for="inputBuscaArvore">
                  <i class="bi bi-diagram-3-fill text-primary"></i>
                  Busca Rápida por Número (Árvore Binária de Busca - BST)
                </label>
                <form (ngSubmit)="buscarPorNumeroNaArvore()" class="input-group input-group-sm">
                  <input
                    id="inputBuscaArvore"
                    type="number"
                    min="1"
                    class="form-control"
                    [(ngModel)]="numeroBuscaArvore"
                    name="numeroBuscaArvore"
                    placeholder="Digite o nº exato da nota (ex.: 1050)...">
                  <button class="btn btn-primary" type="submit" [disabled]="carregandoArvore">
                    <span *ngIf="carregandoArvore" class="spinner-border spinner-border-sm me-1" role="status"></span>
                    <i *ngIf="!carregandoArvore" class="bi bi-search me-1"></i>
                    Buscar na Árvore
                  </button>
                  <button
                    *ngIf="resultadoBuscaArvore || erroArvore"
                    class="btn btn-outline-secondary"
                    type="button"
                    (click)="limparBuscaArvore()"
                    title="Limpar resultado da busca na árvore">
                    <i class="bi bi-x-lg"></i> Limpar
                  </button>
                </form>
              </div>
              <div class="col-lg-6 d-flex flex-wrap justify-content-lg-end gap-2">
                <button
                  type="button"
                  class="btn btn-sm"
                  [ngClass]="ordenacaoInOrderAtiva ? 'btn-success' : 'btn-outline-primary'"
                  (click)="alternarOrdenacaoInOrder()"
                  [disabled]="carregandoArvore">
                  <i class="bi" [ngClass]="ordenacaoInOrderAtiva ? 'bi-check-circle-fill' : 'bi-sort-numeric-up'"></i>
                  {{ ordenacaoInOrderAtiva ? 'In-Order Ativo (Crescente)' : 'Ordenar por Número (In-Order BST)' }}
                </button>
                <button
                  *ngIf="ordenacaoInOrderAtiva"
                  type="button"
                  class="btn btn-sm btn-outline-secondary"
                  (click)="restaurarOrdemPadrao()"
                  [disabled]="carregandoArvore">
                  <i class="bi bi-arrow-counterclockwise"></i> Ordem Padrão
                </button>
              </div>
            </div>

            <!-- Feedback visual de erro/validação da BST -->
            <div *ngIf="erroArvore" class="alert alert-danger py-2 px-3 mt-2 mb-0 d-flex justify-content-between align-items-center">
              <span><i class="bi bi-exclamation-triangle-fill me-1"></i> {{ erroArvore }}</span>
              <button type="button" class="btn-close btn-sm" (click)="erroArvore = ''" aria-label="Fechar"></button>
            </div>

            <!-- Feedback visual da busca rápida na BST -->
            <div
              *ngIf="resultadoBuscaArvore"
              class="alert py-2 px-3 mt-2 mb-0"
              [ngClass]="resultadoBuscaArvore.encontrada ? 'alert-success' : 'alert-warning'">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div>
                  <i class="bi me-1" [ngClass]="resultadoBuscaArvore.encontrada ? 'bi-check-circle-fill' : 'bi-info-circle-fill'"></i>
                  <strong>{{ resultadoBuscaArvore.mensagem }}</strong>
                </div>
                <div class="d-flex flex-wrap gap-1 align-items-center">
                  <span class="badge bg-dark bst-badge-meta">Complexidade média: O(log n)</span>
                  <span class="badge bg-primary bst-badge-meta">Comparações: {{ resultadoBuscaArvore.comparacoes }}</span>
                  <span class="badge bg-secondary bst-badge-meta">Notas na BST: {{ resultadoBuscaArvore.totalNotasNaArvore }}</span>
                  <span class="badge bg-secondary bst-badge-meta">Altura: {{ resultadoBuscaArvore.alturaArvore }}</span>
                </div>
              </div>
            </div>

            <!-- Feedback visual da ordenação automática In-Order -->
            <div
              *ngIf="ordenacaoInOrderAtiva && infoOrdenacaoArvore && !resultadoBuscaArvore"
              class="alert alert-info py-2 px-3 mt-2 mb-0">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div>
                  <i class="bi bi-diagram-3 me-1"></i>
                  <strong>Listagem ordenada automaticamente via percurso {{ infoOrdenacaoArvore.percurso }}.</strong>
                </div>
                <div class="d-flex flex-wrap gap-1">
                  <span class="badge bg-primary bst-badge-meta">Notas: {{ infoOrdenacaoArvore.totalNotas }}</span>
                  <span class="badge bg-secondary bst-badge-meta">Nós distintos: {{ infoOrdenacaoArvore.totalNos }}</span>
                  <span class="badge bg-secondary bst-badge-meta">Altura da árvore: {{ infoOrdenacaoArvore.alturaArvore }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="collapse mb-3" id="filtrosNotas">
          <div class="card card-body">
            <h6><i class="bi bi-funnel-fill"></i> Filtros Avançados</h6>
            <div class="row g-2">
              <div class="col-md-2">
                <label class="form-label small">Número</label>
                <input type="text" class="form-control form-control-sm" [(ngModel)]="filtroNumero" 
                       mask="separator.0" thousandSeparator="" [showMaskTyped]="false" [dropSpecialCharacters]="false"
                       (ngModelChange)="aplicarFiltros()" placeholder="Filtrar número...">
              </div>
              <div class="col-md-3">
                <label class="form-label small">Cliente</label>
                <input type="text" class="form-control form-control-sm" [(ngModel)]="filtroCliente" 
                       (ngModelChange)="aplicarFiltros()" placeholder="Filtrar cliente...">
              </div>
              <div class="col-md-3">
                <label class="form-label small">Razão Social Dest.</label>
                <input type="text" class="form-control form-control-sm" [(ngModel)]="filtroRazao" 
                       (ngModelChange)="aplicarFiltros()" placeholder="Filtrar razão...">
              </div>
              <div class="col-md-2">
                <label class="form-label small">Cidade</label>
                <input type="text" class="form-control form-control-sm" [(ngModel)]="filtroCidade" 
                       (ngModelChange)="aplicarFiltros()" placeholder="Filtrar cidade...">
              </div>
              <div class="col-md-1">
                <label class="form-label small">Status</label>
                <select class="form-select form-select-sm" [(ngModel)]="filtroStatus" (ngModelChange)="aplicarFiltros()">
                  <option value="">Todos</option>
                  <option value="entregue">Entregue</option>
                  <option value="pendente">Pendente</option>
                </select>
              </div>
              <div class="col-md-1 d-flex align-items-end">
                <button class="btn btn-sm btn-outline-danger w-100" (click)="limparFiltros()" title="Limpar filtros">
                  <i class="bi bi-x-circle"></i>
                </button>
              </div>
            </div>
            <hr class="my-2">
            <div class="row">
              <div class="col-12">
                <label class="form-label small"><i class="bi bi-eye"></i> Colunas Visíveis:</label>
                <div class="form-check form-check-inline">
                  <input class="form-check-input" type="checkbox" [(ngModel)]="colunas.id" id="colIdNota">
                  <label class="form-check-label small" for="colIdNota">ID</label>
                </div>
                <div class="form-check form-check-inline">
                  <input class="form-check-input" type="checkbox" [(ngModel)]="colunas.numero" id="colNumNota">
                  <label class="form-check-label small" for="colNumNota">Número</label>
                </div>
                <div class="form-check form-check-inline">
                  <input class="form-check-input" type="checkbox" [(ngModel)]="colunas.quantidade" id="colQtdNota">
                  <label class="form-check-label small" for="colQtdNota">Quantidade</label>
                </div>
                <div class="form-check form-check-inline">
                  <input class="form-check-input" type="checkbox" [(ngModel)]="colunas.cliente" id="colCliNota">
                  <label class="form-check-label small" for="colCliNota">Cliente</label>
                </div>
                <div class="form-check form-check-inline">
                  <input class="form-check-input" type="checkbox" [(ngModel)]="colunas.veiculo" id="colVeicNota">
                  <label class="form-check-label small" for="colVeicNota">Veículo</label>
                </div>
                <div class="form-check form-check-inline">
                  <input class="form-check-input" type="checkbox" [(ngModel)]="colunas.ajudantes" id="colAjudaNota">
                  <label class="form-check-label small" for="colAjudaNota">Ajudantes</label>
                </div>
                <div class="form-check form-check-inline">
                  <input class="form-check-input" type="checkbox" [(ngModel)]="colunas.razao" id="colRazNota">
                  <label class="form-check-label small" for="colRazNota">Razão Social</label>
                </div>
                <div class="form-check form-check-inline">
                  <input class="form-check-input" type="checkbox" [(ngModel)]="colunas.cidade" id="colCidNota">
                  <label class="form-check-label small" for="colCidNota">Cidade</label>
                </div>
                <div class="form-check form-check-inline">
                  <input class="form-check-input" type="checkbox" [(ngModel)]="colunas.dataColeta" id="colDCNota">
                  <label class="form-check-label small" for="colDCNota">Data Coleta</label>
                </div>
                <div class="form-check form-check-inline">
                  <input class="form-check-input" type="checkbox" [(ngModel)]="colunas.dataEntrega" id="colDENota">
                  <label class="form-check-label small" for="colDENota">Data Entrega</label>
                </div>
                <div class="form-check form-check-inline">
                  <input class="form-check-input" type="checkbox" [(ngModel)]="colunas.status" id="colStNota">
                  <label class="form-check-label small" for="colStNota">Status</label>
                </div>
                <div class="form-check form-check-inline">
                  <input class="form-check-input" type="checkbox" [(ngModel)]="colunas.acoes" id="colAcNota">
                  <label class="form-check-label small" for="colAcNota">Ações</label>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div *ngIf="loading" class="spinner-container">
          <div class="spinner-border text-primary" role="status"><span class="visually-hidden">Carregando...</span></div>
        </div>
        <div class="tabela borda" *ngIf="!loading">
          <table class="table table-striped table-bordered table-hover">
            <thead>
              <tr>
                <th class="azul" *ngIf="colunas.id">ID</th>
                <th class="azul" *ngIf="colunas.numero">
                  Número
                  <i *ngIf="ordenacaoInOrderAtiva" class="bi bi-sort-numeric-up ms-1" title="Ordenado via BST In-Order"></i>
                </th>
                <th class="azul" *ngIf="colunas.quantidade">Qtd</th>
                <th class="azul" *ngIf="colunas.cliente">Cliente</th>
                <th class="azul" *ngIf="colunas.veiculo">Veículo</th>
                <th class="azul" *ngIf="colunas.ajudantes">Ajudantes</th>
                <th class="azul" *ngIf="colunas.razao">Razão Social Dest.</th>
                <th class="azul" *ngIf="colunas.cidade">Cidade Dest.</th>
                <th class="azul" *ngIf="colunas.dataColeta">Data Coleta</th>
                <th class="azul" *ngIf="colunas.dataEntrega">Data Entrega</th>
                <th class="azul text-center" *ngIf="colunas.status">Status</th>
                <th class="azul text-center" *ngIf="colunas.acoes">Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of notasFiltradas" [ngClass]="{ 'bst-destaque': isNotaDestacadaArvore(item) }">
                <td *ngIf="colunas.id">{{ item.idNota }}</td>
                <td *ngIf="colunas.numero">
                  {{ item.numeroNota }}
                  <span *ngIf="isNotaDestacadaArvore(item)" class="badge bg-success ms-1">BST</span>
                </td>
                <td *ngIf="colunas.quantidade">{{ item.qtdNota }}</td>
                <td *ngIf="colunas.cliente">{{ item.clienteNota }}</td>
                <td *ngIf="colunas.veiculo">{{ item.nomeVeiculo || item.placaVeiculo || '-' }}</td>
                <td *ngIf="colunas.ajudantes">{{ ajudantesTexto(item) }}</td>
                <td *ngIf="colunas.razao">{{ item.razaosocialdestNota }}</td>
                <td *ngIf="colunas.cidade">{{ item.cidadedestNota }}</td>
                <td *ngIf="colunas.dataColeta">{{ item.datacoletaNota | date: 'dd/MM/yyyy' }}</td>
                <td *ngIf="colunas.dataEntrega">{{ item.dataentregaNota ? (item.dataentregaNota | date: 'dd/MM/yyyy') : '-' }}</td>
                <td class="text-center" *ngIf="colunas.status">
                  <span *ngIf="item.dataentregaNota" class="badge bg-success">
                    <i class="bi bi-check-circle"></i> Entregue
                  </span>
                  <span *ngIf="!item.dataentregaNota" class="badge bg-warning text-dark">
                    <i class="bi bi-hourglass-split"></i> Pendente
                  </span>
                </td>
                <td class="text-center" *ngIf="colunas.acoes">
                  <button class="btn btn-sm btn-warning me-1" (click)="router.navigate(['/notas/editar', item.idNota])" title="Editar"><i class="bi bi-pencil"></i></button>
                  <button class="btn btn-sm btn-danger" (click)="deletar(item.idNota!, item.numeroNota)" title="Excluir"><i class="bi bi-trash"></i></button>
                </td>
              </tr>
              <tr *ngIf="notasFiltradas.length === 0">
                <td [attr.colspan]="contarColunas()" class="text-center">
                  <i class="bi bi-inbox"></i>
                  <span *ngIf="resultadoBuscaArvore && !resultadoBuscaArvore.encontrada">
                    Nenhuma nota fiscal encontrada com o número {{ resultadoBuscaArvore.numeroNotaBuscado }} na Árvore Binária de Busca.
                    <button type="button" class="btn btn-link btn-sm p-0 ms-2" (click)="limparBuscaArvore()">Mostrar todas as notas</button>
                  </span>
                  <span *ngIf="!resultadoBuscaArvore || resultadoBuscaArvore.encontrada">
                    Nenhuma nota fiscal encontrada
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class NotaListComponent implements OnInit {
  notas: Nota[] = [];
  notasFiltradas: Nota[] = [];
  pesquisa: string = '';
  loading = false;

  // Árvore Binária de Busca (BST)
  numeroBuscaArvore: number | string | null = null;
  carregandoArvore = false;
  ordenacaoInOrderAtiva = false;
  resultadoBuscaArvore: ResultadoBuscaArvore | null = null;
  infoOrdenacaoArvore: ListagemArvoreResponse | null = null;
  erroArvore: string = '';

  // Filtros
  filtroNumero: string = '';
  filtroCliente: string = '';
  filtroRazao: string = '';
  filtroCidade: string = '';
  filtroStatus: string = '';

  colunas = {
    id: true,
    numero: true,
    quantidade: true,
    cliente: true,
    veiculo: true,
    ajudantes: true,
    razao: true,
    cidade: true,
    dataColeta: true,
    dataEntrega: true,
    status: true,
    acoes: true
  };

  constructor(public router: Router, private service: NotaService) {}

  ngOnInit(): void {
    this.carregarNotas();
  }

  carregarNotas(): void {
    this.loading = true;
    this.service.listarTodas().subscribe({
      next: (data) => {
        this.notas = data;
        this.ordenacaoInOrderAtiva = false;
        this.infoOrdenacaoArvore = null;
        this.aplicarFiltros();
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  buscarPorNumeroNaArvore(): void {
    this.erroArvore = '';
    const numero = Number(this.numeroBuscaArvore);
    if (!this.numeroBuscaArvore || !Number.isInteger(numero) || numero <= 0) {
      this.erroArvore = 'Digite um número de nota inteiro positivo para buscar na Árvore Binária de Busca.';
      return;
    }

    this.carregandoArvore = true;
    this.service.buscarNaArvore(numero).subscribe({
      next: (resultado) => {
        this.resultadoBuscaArvore = resultado;
        this.notasFiltradas = resultado.encontrada ? resultado.notas : [];
        this.carregandoArvore = false;
      },
      error: () => {
        this.erroArvore = 'Não foi possível consultar a Árvore Binária de Busca no servidor.';
        this.carregandoArvore = false;
      }
    });
  }

  limparBuscaArvore(): void {
    this.numeroBuscaArvore = null;
    this.resultadoBuscaArvore = null;
    this.erroArvore = '';
    this.aplicarFiltros();
  }

  alternarOrdenacaoInOrder(): void {
    if (this.ordenacaoInOrderAtiva) {
      this.restaurarOrdemPadrao();
      return;
    }

    this.erroArvore = '';
    this.resultadoBuscaArvore = null;
    this.carregandoArvore = true;
    this.service.listarOrdenadasNaArvore().subscribe({
      next: (resposta) => {
        this.infoOrdenacaoArvore = resposta;
        this.notas = resposta.notas;
        this.ordenacaoInOrderAtiva = true;
        this.aplicarFiltros();
        this.carregandoArvore = false;
      },
      error: () => {
        this.erroArvore = 'Não foi possível carregar a listagem ordenada (In-Order) da árvore.';
        this.carregandoArvore = false;
      }
    });
  }

  restaurarOrdemPadrao(): void {
    this.erroArvore = '';
    this.resultadoBuscaArvore = null;
    this.numeroBuscaArvore = null;
    this.carregarNotas();
  }

  isNotaDestacadaArvore(item: Nota): boolean {
    return !!(
      this.resultadoBuscaArvore &&
      this.resultadoBuscaArvore.encontrada &&
      this.resultadoBuscaArvore.numeroNotaBuscado === item.numeroNota
    );
  }

  pesquisar(): void {
    this.resultadoBuscaArvore = null;
    this.aplicarFiltros();
  }

  aplicarFiltros(): void {
    if (this.resultadoBuscaArvore) {
      this.resultadoBuscaArvore = null;
    }
    this.notasFiltradas = this.notas.filter(nota => {
      const matchNumero = !this.filtroNumero ||
        nota.numeroNota?.toString().includes(this.filtroNumero);
      const matchCliente = !this.filtroCliente ||
        nota.clienteNota?.toLowerCase().includes(this.filtroCliente.toLowerCase());
      const matchVeiculo = true;
      const matchRazao = !this.filtroRazao ||
        nota.razaosocialdestNota?.toLowerCase().includes(this.filtroRazao.toLowerCase());
      const matchCidade = !this.filtroCidade ||
        nota.cidadedestNota?.toLowerCase().includes(this.filtroCidade.toLowerCase());
      const matchStatus = !this.filtroStatus ||
        (this.filtroStatus === 'entregue' && nota.dataentregaNota) ||
        (this.filtroStatus === 'pendente' && !nota.dataentregaNota);
      const matchPesquisa = !this.pesquisa ||
        nota.numeroNota?.toString().includes(this.pesquisa.toLowerCase()) ||
        nota.clienteNota?.toLowerCase().includes(this.pesquisa.toLowerCase()) ||
        (nota.nomeVeiculo || '').toLowerCase().includes(this.pesquisa.toLowerCase()) ||
        nota.razaosocialdestNota?.toLowerCase().includes(this.pesquisa.toLowerCase()) ||
        nota.cidadedestNota?.toLowerCase().includes(this.pesquisa.toLowerCase());

      return matchNumero && matchCliente && matchVeiculo && matchRazao && matchCidade && matchStatus && matchPesquisa;
    });
  }

  limparFiltros(): void {
    this.filtroNumero = '';
    this.filtroCliente = '';
    this.filtroRazao = '';
    this.filtroCidade = '';
    this.filtroStatus = '';
    this.pesquisa = '';
    this.resultadoBuscaArvore = null;
    this.numeroBuscaArvore = null;
    this.erroArvore = '';
    this.aplicarFiltros();
  }

  contarColunas(): number {
    return Object.values(this.colunas).filter(v => v).length;
  }

  ajudantesTexto(item: Nota): string {
    const nomes = item.ajudantes?.map(ajudante => ajudante.nomeAjuda).filter(Boolean) || [];
    return nomes.length ? nomes.join(', ') : '-';
  }

  deletar(id: number, numero: number): void {
    if (confirm(`Excluir nota ${numero}?`)) {
      this.service.deletar(id).subscribe(() => {
        this.resultadoBuscaArvore = null;
        if (this.ordenacaoInOrderAtiva) {
          this.ordenacaoInOrderAtiva = false;
          this.alternarOrdenacaoInOrder();
        } else {
          this.carregarNotas();
        }
      });
    }
  }
}
