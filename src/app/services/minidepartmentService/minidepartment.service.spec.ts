import { TestBed } from '@angular/core/testing';

import { MiniDepartmentService } from './minidepartment.service';

describe('MiniDepartmentService', () => {
  let service: MiniDepartmentService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MiniDepartmentService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
