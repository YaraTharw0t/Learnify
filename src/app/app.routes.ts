import { Routes } from '@angular/router';
import { homeguardGuard } from '../shared/guards/homeguard-guard';
import { guestGuard } from '../shared/guards/guest-guard';

export const routes: Routes = [




    {
        path: '', loadComponent: () => import('../core/Layouts/authlayout/authlayout').then(c => c.Authlayout),
        canActivate: [guestGuard], // Prevents logged-in users from accessing auth pages
        children: [
            { path: '', redirectTo: 'login', pathMatch: 'full' },

            {
                path: 'login', loadComponent: () => import('../core/Pages/login/login').then(c => c.Login), title: 'login',
            }
            ,
            {
                path: 'ActivateAccount', loadComponent: () => import('../core/Pages/register/register').then(c => c.Register), title: 'Activate Account',

            }
            ,
            {
                path: 'forgetpass', loadComponent: () => import('../core/Pages/forgetpass/forgetpass').then(c => c.Forgetpass), title: 'forgetpass'
            }
        ]
    },


    {
        path: '', loadComponent: () => import('../features/layouts/mainlayout/mainlayout').then(c => c.Mainlayout),
        canActivate: [homeguardGuard],
        children: [
            { path: '', redirectTo: 'login', pathMatch: 'full' },

            {
                path: 'home', loadComponent: () => import('../features/pages-main/home/home').then(c => c.Home), title: 'home',
            }
            ,
            // {
            //     path:'ActivateAccount', loadComponent:()=>import('../core/Pages/register/register').then(c=>c.Register),title:'Activate Account',

            // }
            // ,
            // {
            //     path:'forgetpass', loadComponent:()=>import('../core/Pages/forgetpass/forgetpass').then(c=>c.Forgetpass),title:'forgetpass'
            // }
        ]
    },



]
