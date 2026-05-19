import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'lectures/:courseId',
    renderMode: RenderMode.Client
  },
  {
    path: 'lecture-details/:courseId/:lectureId',
    renderMode: RenderMode.Client
  },
  {
    path: 'Doctor-dashboard/my-courses/:courseId',
    renderMode: RenderMode.Client
  },
  {
    path: 'Admin-dashboard/manage-departments/course-details/:courseId',
    renderMode: RenderMode.Client
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];