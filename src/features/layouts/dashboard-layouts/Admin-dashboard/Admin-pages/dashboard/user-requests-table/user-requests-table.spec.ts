import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserRequestsTable } from './user-requests-table';

describe('UserRequestsTable', () => {
  let component: UserRequestsTable;
  let fixture: ComponentFixture<UserRequestsTable>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserRequestsTable]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserRequestsTable);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
