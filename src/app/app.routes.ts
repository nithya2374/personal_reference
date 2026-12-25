import { Routes } from '@angular/router';
import { authGuard } from '../guards/auth-guard';
import { Adminlayout } from '../core/features/admin/adminlayout/adminlayout';

export const routes: Routes = [

   { path: 'forgot-password', loadComponent: () => import('./auth/components/forgot-password/forgot-password').then(m => m.ForgotPassword) },
   { path: 'login', loadComponent: () => import('./auth/components/login/login').then(m => m.Login) },
   { path: 'register', loadComponent: () => import('./auth/components/register/register').then(m => m.Register) },
   { path: 'unauthorized', loadComponent: () => import('../core/features/unauthorized/unauthorized').then(m => m.Unauthorized) },
   { path: 'redirect', loadComponent:() => import('../core/features/redirect/redirect').then(m => m.Redirect) },
   { path: '', loadComponent: () => import('../core/features/redirect/redirect').then(m => m.Redirect) },

   {
    path: 'admin',
    component: Adminlayout,
    canActivate: [authGuard],        
    children: [
      { path: 'dashboard', loadComponent: () => import('../core/features/admin/dashboard/dashboard').then(m => m.Dashboard) },
      { path: 'settings', loadComponent:() => import('../core/features/admin/settings/settings').then(m => m.Settings)},
      { path: 'settings-list/access-control',loadComponent:() => import('../core/features/admin/settings-list/access-control/access-control').then( m => m.AccessControl)},
      { path: 'settings-list/asset', loadComponent:() => import('../core/features/admin/settings-list/asset/asset').then(m => m.Asset)},
      { path: 'settings-list/part',loadComponent:() => import('../core/features/admin/settings-list/part/part').then(m=>m.Part)},
      { path: 'settings-list/user',loadComponent:() => import('../core/features/admin/settings-list/user/user').then(m=>m.User)},
      { path: 'settings-list/parameter', loadComponent:() => import('../core/features/admin/settings-list/parameter/parameter').then(m=>m.Parameter)},
      { path: 'settings-list/alarm', loadComponent:() => import('../core/features/admin/settings-list/alarm/alarm').then(m=>m.Alarm)},
      { path: 'settings-list/machine', loadComponent:() => import('../core/features/admin/settings-list/machine/machine').then(m=>m.Machine)},
      { path: 'settings-list/alert', loadComponent:() => import('../core/features/admin/settings-list/alert/alert').then(m=>m.Alert)},
      { path: 'oee', loadComponent:() => import('../core/features/admin/oee/oee').then(m => m.Oee)},
      { path: 'oee-listing/header', loadComponent:() => import('../core/features/admin/oee-listing/header/header').then(m=>m.Header)},
      { path: 'oee-listing/filter', loadComponent:() => import('../core/features/admin/oee-listing/filter/filter').then(m=>m.Filter)},
      { path: 'oee-listing/stats' , loadComponent:() => import('../core/features/admin/oee-listing/stats/stats').then(m=>m.Stats)},
      { path: 'oee-listing/cards',  loadComponent:() => import('../core/features/admin/oee-listing/cards/cards').then(m=>m.Cards)},
      { path: 'oee-listing/downtime', loadComponent:() => import('../core/features/admin/oee-listing/downtime/downtime').then(m=>m.Downtime)},
      { path: 'condition', loadComponent:() => import('../core/features/admin/condition/condition').then(m=>m.Condition)},
      { path: 'condition-list/header', loadComponent:() => import('../core/features/admin/condition-list/header/header').then(m => m.Header)},
      { path: 'condition-list/filter', loadComponent:() => import('../core/features/admin/condition-list/filter/filter').then(m => m.Filter)},
      { path: 'condition-list/temp', loadComponent:() => import('../core/features/admin/condition-list/temp/temp').then(m => m.Temp)},
      { path: 'condition-list/graph', loadComponent:() => import('../core/features/admin/condition-list/graph/graph').then(m=>m.Graph)},
      { path: 'condition-list/table', loadComponent:() => import('../core/features/admin/condition-list/table/table').then(m=>m.Table)},
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
     ]
    },
    
    { path: '**', redirectTo: 'login' }  
   
];
