import { Routes } from '@angular/router';

export const routes: Routes = [



{path:'', redirectTo:'authlayout',pathMatch:'full'},

{path: 'authlayout', loadComponent:()=>import('../core/Layouts/authlayout/authlayout').then(c=>c.Authlayout),
    children:[] }

]
