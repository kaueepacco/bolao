import { Routes } from '@angular/router';
import { Ranking } from './pages/ranking/ranking';
import { Login } from './pages/login/login';
import { Jogos } from './pages/jogos/jogos';
import { authGuard } from './guards/auth-guard';
import { adminGuard } from './guards/admin-guard';
import {Register} from './pages/register/register'

export const routes: Routes = [
  { path: 'ranking', component: Ranking },
  { path: 'login', component: Login },
  { path: 'register', loadComponent: () => import('./pages/register/register').then(m => m.Register)},
  { path: 'jogos', component: Jogos, canActivate: [authGuard] },
  { path: 'admin', loadComponent: () => import('./pages/admin/admin').then(m => m.AdminComponent),canActivate: [authGuard, adminGuard]},
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' }
];
