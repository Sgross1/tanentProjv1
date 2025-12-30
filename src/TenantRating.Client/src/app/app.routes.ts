
import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { RequestWizardComponent } from './pages/request-wizard/request-wizard.component';
import { SearchComponent } from './pages/search/search.component';
import { AdminDashboardComponent } from './pages/dashboard/admin-dashboard.component';

export const routes: Routes = [
    { path: '', component: HomeComponent },
    { path: 'login', component: LoginComponent },
    { path: 'register', component: RegisterComponent },
    { path: 'dashboard', component: DashboardComponent },
    { path: 'admin', component: AdminDashboardComponent },
    { path: 'new-request', component: RequestWizardComponent },
    { path: 'search', component: SearchComponent },
    { path: '**', redirectTo: '' }
];
