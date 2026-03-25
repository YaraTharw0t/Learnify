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
        path: '', loadComponent: () => import('../features/layouts/Student-layout/Studentlayout').then(c => c.Studentlayout),
        canActivate: [homeguardGuard],
        children: [
            { path: '', redirectTo: 'home', pathMatch: 'full' },

            {
                path: 'home', loadComponent: () => import('../features/pages-main/home/home').then(c => c.Home), title: 'Home',
            }
            ,
            {
                path: 'courses', loadComponent: () => import('../features/pages-main/courses/courses').then(c => c.Courses), title: 'Courses',

            }
            ,
            {
                path: 'lectures/:courseId', loadComponent: () => import('../features/pages-main/lectures/lectures').then(c => c.Lectures), title: 'lectures'
            }
            ,
            {
                path: 'lecture-details/:courseId/:lectureId', loadComponent: () => import('../features/pages-main/lecture-details/lecture-details').then(c => c.LectureDetails), title: 'lecture-details'
            }
        ]
    },



]
