import { Routes } from '@angular/router';

export const routes: Routes = [




{path: '', loadComponent:()=>import('../core/Layouts/authlayout/authlayout').then(c=>c.Authlayout),
    children:[
        {path:'', redirectTo:'login' , pathMatch :'full'},

        {
            path:'login', loadComponent:()=>import('../core/Pages/login/login').then(c=>c.Login),title:'login',
        }
        ,
        {
            path:'ActivateAccount', loadComponent:()=>import('../core/Pages/register/register').then(c=>c.Register),title:'Activate Account',

        }
        ,
        {
            path:'forgetpass', loadComponent:()=>import('../core/Pages/forgetpass/forgetpass').then(c=>c.Forgetpass),title:'forgetpass'
        }
    ] }

]
