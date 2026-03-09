import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ErrMsg } from './err-msg';

describe('ErrMsg', () => {
  let component: ErrMsg;
  let fixture: ComponentFixture<ErrMsg>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ErrMsg]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ErrMsg);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
