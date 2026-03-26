import { Routes } from '@angular/router';
import { homeguardGuard } from '../shared/guards/homeguard-guard';
import { guestGuard } from '../shared/guards/guest-guard';

export const routes: Routes = [


    // Auth routes

    {
        path: '', loadComponent: () => import('../core/Layouts/authlayout/authlayout').then(c => c.Authlayout),
        canActivate: [guestGuard], // Prevents logged-in users from accessing auth pages
        children: [
            { path: '', redirectTo: 'login', pathMatch: 'full' },

            {
                path: 'login', loadComponent: () => import('../core/Layouts/authlayout/Pages/login/login').then(c => c.Login), title: 'login',
            }
            ,
            {
                path: 'ActivateAccount', loadComponent: () => import('../core/Layouts/authlayout/Pages/register/register').then(c => c.Register), title: 'Activate Account',

            }
            ,
            {
                path: 'forgetpass', loadComponent: () => import('../core/Layouts/authlayout/Pages/forgetpass/forgetpass').then(c => c.Forgetpass), title: 'forgetpass'
            }
        ]
    },


    // Student routes
    {
        path: '', loadComponent: () => import('../features/layouts/Student-layout/Studentlayout').then(c => c.Studentlayout),
        canActivate: [homeguardGuard],
        children: [
            { path: '', redirectTo: 'home', pathMatch: 'full' },

            {
                path: 'home', loadComponent: () => import('../features/layouts/Student-layout/students-pages/home/home').then(c => c.Home), title: 'Home',
            }
            ,
            {
                path: 'courses', loadComponent: () => import('../features/layouts/Student-layout/students-pages/courses/courses').then(c => c.Courses), title: 'Courses',

            }
            ,
            {
                path: 'lectures/:courseId', loadComponent: () => import('../features/layouts/Student-layout/students-pages/lectures/lectures').then(c => c.Lectures), title: 'lectures'
            }
            ,
            {
                path: 'lecture-details/:courseId/:lectureId', loadComponent: () => import('../features/layouts/Student-layout/students-pages/lecture-details/lecture-details').then(c => c.LectureDetails), title: 'lecture-details'
            }
        ]
    },



    // Admin routes
    {
        path: '', loadComponent: () => import('../features/layouts/dashboard-layouts/Admin-dashboard/Admin-dashboard').then(c => c.AdminDashboard),
        canActivate: [homeguardGuard],
        children: [
            { path: '', redirectTo: 'home', pathMatch: 'full' },


        ]
    },


    // Doctor routes
    {
        path: '', loadComponent: () => import('../features/layouts/dashboard-layouts/Doctor-dashboard/Doctor-dashboard').then(c => c.DoctorDashboard),
        canActivate: [homeguardGuard],
        children: [
            { path: '', redirectTo: 'home', pathMatch: 'full' },


        ]
    },
]
