import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { HigherLowerComponent } from './pages/higher-lower/higher-lower.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'higher-lower', component: HigherLowerComponent },
  { path: '**', redirectTo: '' },
];