import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class Login {

  email = '';
  senha = '';

  constructor(private api: ApiService, private router: Router) {}

  fazerLogin() {
    this.api.login({
      email: this.email,
      senha: this.senha
    }).subscribe({
      next: (res: any) => {
        console.log('RESPOSTA COMPLETA:', res);
        console.log('USER:', res.user);
        console.log('IS_ADMIN:', res.user?.is_admin);
        localStorage.setItem('token', res.token);
        localStorage.setItem('is_admin', String(res.user.is_admin));
        alert('Login realizado com sucesso!');
        this.router.navigate(['/jogos']);
        
      },
      error: () => {
        alert('Erro ao fazer login');
      }
    });
  }
}
