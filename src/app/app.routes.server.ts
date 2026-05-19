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
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
