import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminNavbar } from './Admin-navbar';

describe('AdminNavbar', () => {
  let component: AdminNavbar;
  let fixture: ComponentFixture<AdminNavbar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminNavbar]
    })
      .compileComponents();

    fixture = TestBed.createComponent(AdminNavbar);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
