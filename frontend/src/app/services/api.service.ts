import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  // AUTH
  register(data: any) {
    return this.http.post(`${this.apiUrl}/auth/register`, data);
  }

  login(data: any) {
    return this.http.post(`${this.apiUrl}/auth/login`, data);
  }

  // JOGOS
  getJogos() {
  const token = localStorage.getItem('token');

  return this.http.get<any[]>(
    `${this.apiUrl}/auth/jogos`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
}

  // RANKING
  getRanking() {
  return this.http.get(`${this.apiUrl}/auth/ranking`);
}

  // PALPITES
  enviarPalpite(data: any) {
  return this.http.post(`${this.apiUrl}/auth/palpites`, data);
}
}