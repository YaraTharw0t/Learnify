import { Component, inject, OnInit, signal, Signal } from '@angular/core';
import { forkJoin, of, Subject, Observable } from 'rxjs';
import { catchError, map, switchMap, startWith, tap } from 'rxjs/operators';
import { toSignal } from '@angular/core/rxjs-interop';
import { AdminDashboardService } from '../../../../../Services/admin-dashboard.service';
import { CreateCourseModal } from './create-course-modal/create-course-modal';
import { CreateDepartmentModal } from './create-department-modal/create-department-modal';
import { EnrollStudentModal } from './enroll-student-modal/enroll-student-modal';
import { CommonModule } from '@angular/common';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ACADEMIC_URL } from '../../../../../../Tokens/API-Token';
import { ManageLecturesModal } from './manage-lectures-modal/manage-lectures-modal';
import { ManageScheduleModal } from './manage-schedule-modal/manage-schedule-modal';
import { CourseStatsModal } from './course-stats-modal/course-stats-modal'; // Course stats component
import { CourseStudentsModal } from './course-students-modal/course-students-modal';


@Component({
  selector: 'app-departments',
  standalone: true,
  imports: [
    CommonModule,
    CreateCourseModal,
    CreateDepartmentModal,
    EnrollStudentModal,
    ManageLecturesModal,
    ManageScheduleModal,
    CourseStatsModal,
    CourseStudentsModal,
    ConfirmDialogModule
  ],
  providers: [ConfirmationService],
  templateUrl: './departments.html',
  styleUrl: './departments.scss',
})
export class Departments implements OnInit {
  private adminService = inject(AdminDashboardService);
  private messageService = inject(MessageService);
  private academicUrl = inject(ACADEMIC_URL);
  private confirmationService = inject(ConfirmationService);

  // Scene 1: Departments
  private refreshTrigger = new Subject<void>();
  private isInitialLoad = true;
  isLoading = signal(true);

  departments: Signal<any[]> = toSignal(
    this.refreshTrigger.pipe(
      startWith(undefined),
      tap(() => {
        if (this.isInitialLoad) {
          this.isLoading.set(true);
        }
      }),
      switchMap(() => this.adminService.getDepartments().pipe(
        map(res => {
          const data = res.data || res;
          return Array.isArray(data) ? data : (data.items || []);
        }),
        switchMap(depts => {
          if (depts.length === 0) return of([]);

          // Fetch all courses once and count them per department
          return this.adminService.getAllCourses().pipe(
            map(coursesRes => {
              const coursesData = coursesRes.data || coursesRes;
              let allCourses: any[] = [];
              if (coursesData && Array.isArray(coursesData.courses)) {
                allCourses = coursesData.courses;
              } else if (Array.isArray(coursesData)) {
                allCourses = coursesData;
              } else if (coursesData && Array.isArray(coursesData.items)) {
                allCourses = coursesData.items;
              }

              return depts.map((dept: any) => {
                const deptCourses = allCourses.filter((c: any) => c.departmentId === dept.id);
                return {
                  ...dept,
                  courseCount: deptCourses.length,
                  studentsCount: this.studentCountMap.get(dept.id) || 0
                };
              });
            }),
            catchError(() => {
              // If getAllCourses fails, return depts with default counts
              return of(depts.map((dept: any) => ({
                ...dept,
                courseCount: 0,
                studentsCount: this.studentCountMap.get(dept.id) || 0
              })));
            }),
            startWith(depts) // Emit immediately so UI doesn't block while fetching courses
          );
        }),
        tap(() => {
          this.isLoading.set(false);
          this.isInitialLoad = false;
        }),
        catchError(err => {
          console.error('Failed to fetch departments', err);
          this.isLoading.set(false);
          this.isInitialLoad = false;
          return of([] as any[]);
        })
      ))
    ) as Observable<any[]>,
    { initialValue: [] as any[] }
  );

  // Scene 2: Department Details
  selectedDepartmentId = signal<string | null>(null);
  selectedDepartmentName = signal<string>('');
  departmentCourses = signal<any[]>([]);
  isLoadingDetails = signal(false);
  
  // Modals
  isCreateCourseModalOpen = signal(false);
  isCreateDeptModalOpen = signal(false);
  isEnrollModalOpen = signal(false);
  isManageLecturesModalOpen = signal(false);
  selectedCourseForEnrollment = signal<any>(null);
  selectedCourseForLectures = signal<any>(null);
  selectedCourseForEdit = signal<any>(null);
  
  // Manage Schedule Modal
  isManageScheduleModalOpen = signal(false);
  selectedDeptForSchedule = signal<any>(null);

  // Course Stats Modal
  isCourseStatsModalOpen = signal(false);
  selectedCourseForStats = signal<any>(null);

  // Course Students Modal
  isCourseStudentsModalOpen = signal(false);
  selectedCourseForStudents = signal<any>(null);
  
  // Doctor lookup map
  doctorsMap = new Map<string, string>();
  
  // Student count per department map
  studentCountMap = new Map<string, number>();

  ngOnInit(): void {
    // Initial fetch is triggered automatically by toSignal's startWith
    this.fetchAllUsersList();
  }

  t(key: string): string {
    return this.adminService.translate(key);
  }

  fetchAllUsersList() {
    this.adminService.getAllUsers(1, 1000, undefined, true).subscribe({
      next: (res) => {
        const users = res.data?.items || [];
        
        // 1. Map doctors for courses
        const doctors = users.filter((u: any) => u.roles?.includes('Doctor') || u.roles?.includes('doctor'));
        doctors.forEach((doc: any) => {
          const fullName = doc.fullName || `${doc.firstName} ${doc.lastName}`;
          this.doctorsMap.set(doc.id || doc.userId, fullName);
        });

        // 2. Count students per department
        const students = users.filter((u: any) => u.roles?.includes('Student') || u.roles?.includes('student'));
        students.forEach((student: any) => {
          if (student.departmentId) {
            const currentCount = this.studentCountMap.get(student.departmentId) || 0;
            this.studentCountMap.set(student.departmentId, currentCount + 1);
          }
        });
      },
      error: (err) => console.error('Failed to fetch users list for mapping', err)
    });
  }

  fetchDepartments() {
    this.refreshTrigger.next();
  }

  openDepartmentDetails(id: string, name: string) {
    this.selectedDepartmentId.set(id);
    this.selectedDepartmentName.set(name);
    this.fetchDepartmentDetails(id);
  }

  backToDepartments() {
    this.selectedDepartmentId.set(null);
    this.selectedDepartmentName.set('');
    this.departmentCourses.set([]);
    this.fetchDepartments(); // Refresh stats
  }

  fetchDepartmentDetails(id: string) {
    this.isLoadingDetails.set(true);
    this.adminService.getAllCourses().subscribe({
      next: (res) => {
        const data = res.data || res;
        // The backend returns an object with a "courses" array as seen in swagger
        let allCourses = [];
        if (data && Array.isArray(data.courses)) {
          allCourses = data.courses;
        } else if (Array.isArray(data)) {
          allCourses = data;
        } else if (data && Array.isArray(data.items)) {
          allCourses = data.items;
        }
        
        const deptCourses = allCourses.filter((c: any) => c.departmentId === id);
        this.departmentCourses.set(deptCourses);
        this.isLoadingDetails.set(false);
      },
      error: (err) => {
        console.error('Failed to fetch courses', err);
        this.isLoadingDetails.set(false);
      }
    });
  }

  editCourse(course: any) {
    this.selectedCourseForEdit.set(course);
    this.isCreateCourseModalOpen.set(true);
  }

  deleteCourse(course: any) {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete ${course.name}?`,
      header: 'Delete Confirmation',
      icon: 'bi bi-exclamation-triangle-fill',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-text',
      accept: () => {
        this.adminService.deleteCourse(course.id || course.courseId).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Course deleted successfully' });
            this.fetchDepartmentDetails(this.selectedDepartmentId()!);
          },
          error: (err) => console.error('Delete failed', err)
        });
      }
    });
  }

  openEnrollModal(course: any) {
    this.selectedCourseForEnrollment.set(course);
    this.isEnrollModalOpen.set(true);
  }

  openCourseStats(course: any) {
    this.selectedCourseForStats.set(course);
    this.isCourseStatsModalOpen.set(true);
  }

  openCourseStudents(course: any) {
    this.selectedCourseForStudents.set(course);
    this.isCourseStudentsModalOpen.set(true);
  }

  onEnrollSuccess() {
    this.fetchDepartmentDetails(this.selectedDepartmentId()!);
  }

  openManageLectures(course: any) {
    this.selectedCourseForLectures.set(course);
    this.isManageLecturesModalOpen.set(true);
  }

  // Schedule Management
  openManageSchedule(dept: any) {
    this.selectedDeptForSchedule.set(dept);
    this.isManageScheduleModalOpen.set(true);
  }

  onDeptCreated() {
    this.isCreateDeptModalOpen.set(false);
    this.fetchDepartments();
  }

  onCourseCreated() {
    this.isCreateCourseModalOpen.set(false);
    this.selectedCourseForEdit.set(null);
    if (this.selectedDepartmentId()) {
      this.fetchDepartmentDetails(this.selectedDepartmentId()!);
    }
  }

  getCourseImage(course: any): string {
    let imgPath = course.coverImageUrl || course.coverImage || course.imageUrl || course.image;
    if (imgPath) {
      // Ensure we use HTTPS and prepend base URL if it's just a filename/relative path
      if (imgPath.startsWith('http')) {
        return imgPath.replace(/^http:\/\//i, 'https://');
      }
      
      const cleanPath = imgPath.startsWith('/') ? imgPath : `/${imgPath}`;
      // Use the injected academicUrl which points to https://academic.learnefy.tech
      return `${this.academicUrl}${cleanPath}`;
    }
    return 'https://placehold.co/600x400/f1f5f9/6366f1?text=No+Image';
  }

  onImageError(event: any) {
    event.target.src = 'https://placehold.co/600x400/f1f5f9/6366f1?text=Image+Not+Found';
  }

  getDoctorName(course: any): string {
    if (course.doctor) {
        const name = course.doctor.fullName || (course.doctor.firstName && course.doctor.lastName ? (course.doctor.firstName + ' ' + course.doctor.lastName) : null);
        if (name) return name;
    }
    
    if (course.instructorName || course.doctorName) {
        return course.instructorName || course.doctorName;
    }
    
    // Fallback: look up by doctorId
    const docId = course.doctorId || course.instructorId;
    if (docId && this.doctorsMap.has(docId)) {
        return this.doctorsMap.get(docId)!;
    }
    
    return 'Unknown Instructor';
  }

  getStudentCount(dept: any): number {
    // If backend provided it directly (studentsCount from Swagger)
    if (dept.studentsCount !== undefined) return dept.studentsCount;
    if (dept.studentCount !== undefined) return dept.studentCount;
    // Otherwise fallback to our local frontend calculation
    return this.studentCountMap.get(dept.id) || 0;
  }
}
