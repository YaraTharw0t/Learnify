import { TestBed } from '@angular/core/testing';

import { Authadaptorapiservice } from './authadaptorapiservice';

describe('Authadaptorapiservice', () => {
  let service: Authadaptorapiservice;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Authadaptorapiservice);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
