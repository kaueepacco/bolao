import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { CommonModule } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-ranking',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ranking.html',
  styleUrls: ['./ranking.css']
})
export class Ranking implements OnInit {

  ranking: any[] = [];
  platformId = inject(PLATFORM_ID);
  

  constructor(private api: ApiService) {}

ngOnInit() {
  console.log("COMPONENTE RANKING INICIADO");
  if (isPlatformBrowser(this.platformId)) {
    this.api.getRanking().subscribe({
      next: (data: any) => {
        console.log("DADOS CHEGARAM:", data);
        this.ranking = Array.isArray(data) ? data : [data];
      },
      error: (err) => console.error(err)
    });
  }
}
}
