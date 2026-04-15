import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="admin-container">

  <h2 class="page-title">Painel Administrativo</h2>

  <!-- ================= NOVO JOGO ================= -->
  <div class="admin-card">
    <h3 class="card-title">Criar Novo Jogo</h3>

    <div class="form-row">
      <input class="form-input" type="text" placeholder="Time Casa" [(ngModel)]="novoJogo.time_casa">
      <input class="form-input" type="text" placeholder="Time Fora" [(ngModel)]="novoJogo.time_fora">
      <input class="form-input" type="date" [(ngModel)]="novoJogo.data_jogo">
      <button class="btn primary" (click)="criarJogo()">Criar Jogo</button>
    </div>
  </div>

  <!-- ================= LISTA DE JOGOS ================= -->
  <div class="admin-card">
    <h3 class="card-title">Lista de Jogos</h3>

    <div class="table-wrapper">
      <table class="admin-table">
        <thead>
          <tr>
            <th>Casa</th>
            <th>Fora</th>
            <th>Data</th>
            <th>Gols Casa</th>
            <th>Gols Fora</th>
            <th>Ações</th>
          </tr>
        </thead>

        <tbody>
          <tr *ngFor="let jogo of jogos">

            <!-- CASA -->
            <td *ngIf="jogoEditandoId !== jogo.id">
              {{ jogo.time_casa }}
            </td>
            <td *ngIf="jogoEditandoId === jogo.id">
              <input class="form-input small" [(ngModel)]="jogo.time_casa">
            </td>

            <!-- FORA -->
            <td *ngIf="jogoEditandoId !== jogo.id">
              {{ jogo.time_fora }}
            </td>
            <td *ngIf="jogoEditandoId === jogo.id">
              <input class="form-input small" [(ngModel)]="jogo.time_fora">
            </td>

            <!-- DATA -->
            <td *ngIf="jogoEditandoId !== jogo.id">
              {{ jogo.data_jogo }}
            </td>
            <td *ngIf="jogoEditandoId === jogo.id">
              <input class="form-input small" type="date" [(ngModel)]="jogo.data_jogo">
            </td>

            <!-- GOLS CASA -->
            <td *ngIf="jogoEditandoId !== jogo.id">
              {{ jogo.gols_casa }}
            </td>
            <td *ngIf="jogoEditandoId === jogo.id">
              <input class="form-input small" type="number" [(ngModel)]="jogo.gols_casa">
            </td>

            <!-- GOLS FORA -->
            <td *ngIf="jogoEditandoId !== jogo.id">
              {{ jogo.gols_fora }}
            </td>
            <td *ngIf="jogoEditandoId === jogo.id">
              <input class="form-input small" type="number" [(ngModel)]="jogo.gols_fora">
            </td>

            <!-- AÇÕES -->
            <td class="actions">
              <ng-container *ngIf="jogoEditandoId !== jogo.id">
                <button class="btn warning" (click)="jogoEditandoId = jogo.id">Editar</button>
                <button class="btn danger" (click)="excluirJogo(jogo.id)">Excluir</button>
              </ng-container>

              <ng-container *ngIf="jogoEditandoId === jogo.id">
                <button class="btn success" (click)="salvarJogo(jogo)">Salvar</button>
                <button class="btn secondary" (click)="jogoEditandoId = null">Cancelar</button>
              </ng-container>
            </td>

          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- ================= USUÁRIOS ================= -->
  <div class="admin-card">
    <h3 class="card-title">Usuários</h3>

    <div class="form-row">
      <input class="form-input" type="text" placeholder="Nome" [(ngModel)]="novoUsuario.nome">
      <input class="form-input" type="text" placeholder="Email" [(ngModel)]="novoUsuario.email">
      <input class="form-input" type="password" placeholder="Senha" [(ngModel)]="novoUsuario.senha">

      <label class="checkbox-label">
        <input type="checkbox" [(ngModel)]="novoUsuario.is_admin">
        Admin
      </label>

      <button class="btn primary" (click)="criarUsuario()">Criar</button>
    </div>

    <div class="table-wrapper">
      <table class="admin-table">
        <thead>
          <tr>
            <th>Nome</th>
            <th>Email</th>
            <th>Admin</th>
            <th>Ações</th>
          </tr>
        </thead>

        <tbody>
          <tr *ngFor="let user of usuarios">

            <!-- NOME -->
            <td *ngIf="usuarioEditandoId !== user.id">
              {{ user.nome }}
            </td>
            <td *ngIf="usuarioEditandoId === user.id">
              <input class="form-input small" [(ngModel)]="user.nome">
            </td>

            <!-- EMAIL -->
            <td *ngIf="usuarioEditandoId !== user.id">
              {{ user.email }}
            </td>
            <td *ngIf="usuarioEditandoId === user.id">
              <input class="form-input small" [(ngModel)]="user.email">
            </td>

            <!-- ADMIN -->
            <td *ngIf="usuarioEditandoId !== user.id">
              {{ user.is_admin }}
            </td>
            <td *ngIf="usuarioEditandoId === user.id">
              <input type="checkbox"
                     [(ngModel)]="user.is_admin"
                     (change)="user.is_admin = $event.target.checked ? 1 : 0">
            </td>

            <!-- AÇÕES -->
            <td class="actions">
              <ng-container *ngIf="usuarioEditandoId !== user.id">
                <button class="btn warning" (click)="usuarioEditandoId = user.id">Editar</button>
                <button class="btn danger" (click)="excluirUsuario(user.id)">Excluir</button>
              </ng-container>

              <ng-container *ngIf="usuarioEditandoId === user.id">
                <button class="btn success" (click)="salvarUsuario(user)">Salvar</button>
                <button class="btn secondary" (click)="usuarioEditandoId = null">Cancelar</button>
              </ng-container>
            </td>

          </tr>
        </tbody>
      </table>
    </div>

  </div>

</div>
  `
})
export class AdminComponent implements OnInit {

  jogos: any[] = [];
  novoJogo: any = {
  time_casa: '',
  time_fora: '',
  data_jogo: ''
};

  usuarios: any[] = [];
  novoUsuario: any = {
    nome: '',
    email: '',
    senha: '',
    is_admin: 0
};

usuarioEditandoId: number | null = null;
jogoEditandoId: number | null = null;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.carregarJogos();
    this.carregarUsuarios();
  }

  carregarJogos() {
  this.http.get<any[]>('http://localhost:3000/admin/jogos')
    .subscribe({
      next: (data) => {
        console.log('JOGOS RECEBIDOS:', data);
        this.jogos = data;
      },
      error: (err) => {
        console.error('ERRO NA REQUISIÇÃO:', err);
      }
    });
}

  salvarResultado(jogo: any) {

  this.http.post(
    `http://localhost:3000/admin/resultado/${jogo.id}`,
    {
      gols_casa: jogo.gols_casa,
      gols_fora: jogo.gols_fora
    }
  ).subscribe({
    next: () => {
      alert('Resultado salvo com sucesso!');
    },
    error: (err) => {
      console.error(err);
      alert('Erro ao salvar resultado');
    }
  });
}

calcularPontuacao(jogo: any) {

  this.http.post(
    `http://localhost:3000/admin/calcular/${jogo.id}`,
    {}
  ).subscribe({
    next: () => {
      alert('Pontuação calculada!');
    },
    error: (err) => {
      console.error(err);
      alert('Erro ao calcular');
    }
  });

}

criarJogo() {

  if (!this.novoJogo.time_casa || !this.novoJogo.time_fora) {
    alert('Preencha todos os campos');
    return;
  }

  this.http.post(
    'http://localhost:3000/admin/jogos',
    this.novoJogo
  ).subscribe({
    next: () => {
      alert('Jogo criado com sucesso!');
      this.novoJogo = { time_casa: '', time_fora: '', data_jogo: '' };
      this.carregarJogos();
    },
    error: (err) => {
      console.error(err);
      alert('Erro ao criar jogo');
    }
  });

}

excluirJogo(id: number) {

  if (!confirm('Tem certeza que deseja excluir este jogo?')) {
    return;
  }

  this.http.delete(
    `http://localhost:3000/admin/jogos/${id}`
  ).subscribe({
    next: () => {
      alert('Jogo excluído!');
      this.carregarJogos();
    },
    error: (err) => {
      console.error(err);
      alert('Erro ao excluir');
    }
  });

}

salvarJogo(jogo: any) {

  this.http.put(
    `http://localhost:3000/admin/jogos/${jogo.id}`,
    jogo
  ).subscribe({
    next: () => {

      // 👇 chama o cálculo automaticamente
      this.calcularPontuacao(jogo);

      this.jogoEditandoId = null;
      this.carregarJogos();
    },
    error: (err) => {
      console.error(err);
      alert('Erro ao atualizar jogo');
    }
  });

}

carregarUsuarios() {
  this.http.get('http://localhost:3000/admin/usuarios')
    .subscribe((res: any) => {
      this.usuarios = res;
    });
}

criarUsuario() {

  this.http.post(
    'http://localhost:3000/admin/usuarios',
    this.novoUsuario
  ).subscribe({
    next: () => {
      alert('Usuário criado!');
      this.novoUsuario = { nome:'', email:'', senha:'', is_admin:0 };
      this.carregarUsuarios();
    },
    error: (err) => {
      console.error(err);
      alert('Erro ao criar usuário');
    }
  });

}

excluirUsuario(id: number) {

  if (!confirm('Deseja excluir este usuário?')) return;

  this.http.delete(
    `http://localhost:3000/admin/usuarios/${id}`
  ).subscribe(() => {
    this.carregarUsuarios();
  });

}

salvarUsuario(user: any) {

  this.http.put(
    `http://localhost:3000/admin/usuarios/${user.id}`,
    user
  ).subscribe({
    next: () => {
      this.usuarioEditandoId = null;
      this.carregarUsuarios();
    },
    error: (err) => {
      console.error(err);
      alert('Erro ao atualizar usuário');
    }
  });

}

}
