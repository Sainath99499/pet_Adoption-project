import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: '/pets', pathMatch: 'full' },
  { path: 'pets', loadComponent: () => import('./components/pet-list/pet-list').then(m => m.PetListComponent) },
  { path: 'pets/:id', loadComponent: () => import('./components/pet-detail/pet-detail').then(m => m.PetDetailComponent) },
  { path: 'add-pet', loadComponent: () => import('./components/pet-form/pet-form').then(m => m.PetFormComponent) },
  { path: 'edit-pet/:id', loadComponent: () => import('./components/pet-form/pet-form').then(m => m.PetFormComponent) },
  { path: 'login', loadComponent: () => import('./components/login/login').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./components/register/register').then(m => m.RegisterComponent) },
  { path: 'profile', loadComponent: () => import('./components/user-profile/user-profile').then(m => m.UserProfileComponent) },
  { path: 'adopt/:petId', loadComponent: () => import('./components/adoption-form/adoption-form').then(m => m.AdoptionFormComponent) },
  { path: '**', redirectTo: '/pets' }
];
