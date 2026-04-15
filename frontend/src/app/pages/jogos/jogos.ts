import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-jogos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './jogos.html',
  styleUrls: ['./jogos.css']
})
export class Jogos implements OnInit {

  jogos: any[] = [];
  platformId = inject(PLATFORM_ID);

  constructor(private api: ApiService) {}

  ngOnInit() {
  if (isPlatformBrowser(this.platformId)) {

    this.api.getJogos().subscribe({
      next: (data: any[]) => {

        this.jogos = data.map(jogo => ({
          ...jogo,

          // garante boolean correto
          ja_palpito: !!jogo.ja_palpito,

          // controla modo edição no frontend
          editando: false
        }));

      },

      error: (err) => console.error(err)
    });

  }
}
  

  enviarPalpite(jogo: any) {

  this.api.enviarPalpite({
    jogo_id: jogo.id,
    gols_casa: jogo.meu_gols_casa,
    gols_fora: jogo.meu_gols_fora
  }).subscribe({

    next: (res: any) => {
      jogo.ja_palpito = true;
      jogo.editando = false;
      alert(res.message);
    },

    error: (err) => {
      alert(err.error?.message || "Erro ao enviar palpite");
    }

  });
}
}
