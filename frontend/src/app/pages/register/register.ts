import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register.html'
})
export class Register {

  nome = '';
  email = '';
  senha = '';

  constructor(private api: ApiService, private router: Router) {}

  registrar() {
  this.api.register({
    nome: this.nome,
    email: this.email,
    senha: this.senha
  }).subscribe({
    next: () => {
      alert('Usuário criado com sucesso!');
      this.router.navigate(['/login']);
    },
    error: (err) => {
      console.error(err);
      alert('Erro ao criar usuário');
    }
  });
}
}
