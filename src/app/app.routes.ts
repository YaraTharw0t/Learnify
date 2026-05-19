import { Routes } from '@angular/router';
import { studentGuardGuard } from '../shared/guards/student-guard-guard';
import { guestGuard } from '../shared/guards/guest-guard';
import { adminGuardGuard } from '../shared/guards/admin-guard-guard';
import { doctorGuardGuard } from '../shared/guards/doctor-guard-guard';

export const routes: Routes = [
    {
        path: '', loadComponent: () => import('../features/landing/landing').then(c => c.Landing), title: 'Welcome to Learnify', pathMatch: 'full'
    },


    // Auth routes

    {
        path: '', loadComponent: () => import('../core/Layouts/authlayout/authlayout').then(c => c.Authlayout),
        canActivate: [guestGuard], // Prevents logged-in users from accessing auth pages
        children: [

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
        canActivate: [studentGuardGuard],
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
            },
            {
                path: 'contact-us', loadComponent: () => import('../features/layouts/Student-layout/students-pages/contact-us/contact-us').then(c => c.ContactUs), title: 'Contact Us'
            },
            {
                path: 'messages', loadComponent: () => import('../features/layouts/Student-layout/students-pages/messages/messages').then(c => c.Messages), title: 'Messages'
            },
            {
                path: 'notifications', loadComponent: () => import('../features/layouts/Student-layout/students-pages/notifications/notifications.component').then(c => c.NotificationsComponent), title: 'Notifications'
            },
            {
                path: 'grades', loadComponent: () => import('../features/layouts/Student-layout/students-pages/grades/grades').then(c => c.StudentGrades), title: 'My Results'
            }
        ]
    },



    // Admin routes
    {
        path: 'Admin-dashboard', loadComponent: () => import('../features/layouts/dashboard-layouts/Admin-dashboard/Admin-dashboard').then(c => c.AdminDashboard), title: 'Admin-dashboard',
        canActivate: [adminGuardGuard],
        children: [
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
            { path: 'dashboard', loadComponent: () => import('../features/layouts/dashboard-layouts/Admin-dashboard/Admin-pages/dashboard/dashboard').then(c => c.Dashboard), title: 'Dashboard' },
            { path: 'users', loadComponent: () => import('../features/layouts/dashboard-layouts/Admin-dashboard/Admin-pages/users/users').then(c => c.Users), title: 'Users' },
            { path: 'department', loadComponent: () => import('../features/layouts/dashboard-layouts/Admin-dashboard/Admin-pages/departments/departments').then(c => c.Departments), title: 'Department' },
            { path: 'notifications', loadComponent: () => import('../features/layouts/dashboard-layouts/Admin-dashboard/Admin-pages/notifications/notifications').then(c => c.Notifications), title: 'Notifications' },
            { path: 'settings', loadComponent: () => import('../features/layouts/dashboard-layouts/Admin-dashboard/Admin-pages/settings/settings').then(c => c.Settings), title: 'Settings' },
        ]
    },


    // Doctor routes
    {
        path: 'Doctor-dashboard', loadComponent: () => import('../features/layouts/dashboard-layouts/Doctor-dashboard/Doctor-dashboard').then(c => c.DoctorDashboard),
        canActivate: [doctorGuardGuard],
        children: [
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
            { path: 'dashboard', loadComponent: () => import('../features/layouts/dashboard-layouts/Doctor-dashboard/doctor-pages/dashboard/dashboard').then(c => c.Dashboard), title: 'Dashboard' },
            { path: 'my-courses', loadComponent: () => import('../features/layouts/dashboard-layouts/Doctor-dashboard/doctor-pages/my-courses/my-courses').then(c => c.MyCourses), title: 'My Courses' },
            { path: 'my-courses/:courseId', loadComponent: () => import('../features/layouts/dashboard-layouts/Doctor-dashboard/doctor-pages/course-details/course-details').then(c => c.CourseDetails), title: 'Course Details' },
            { path: 'attendance', loadComponent: () => import('../features/layouts/dashboard-layouts/Doctor-dashboard/doctor-pages/attendance/attendance').then(c => c.Attendance), title: 'Attendance' },
            { path: 'quizzes', loadComponent: () => import('../features/layouts/dashboard-layouts/Doctor-dashboard/doctor-pages/quizzes/quizzes').then(c => c.Quizzes), title: 'Quizzes' },
            { path: 'grades', loadComponent: () => import('../features/layouts/dashboard-layouts/Doctor-dashboard/doctor-pages/grades/grades').then(c => c.Grades), title: 'Grades' },
            { path: 'notifications', loadComponent: () => import('../features/layouts/dashboard-layouts/Doctor-dashboard/doctor-pages/notifications/notifications').then(c => c.Notifications), title: 'Notifications' },
            { path: 'messages', loadComponent: () => import('../features/layouts/dashboard-layouts/Doctor-dashboard/doctor-pages/messages/messages').then(c => c.Messages), title: 'Messages' },
            { path: 'settings', loadComponent: () => import('../features/layouts/dashboard-layouts/Doctor-dashboard/doctor-pages/settings/settings').then(c => c.Settings), title: 'Settings' }
        ]
    },
]
