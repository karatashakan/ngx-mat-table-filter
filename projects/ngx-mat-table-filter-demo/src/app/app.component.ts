
import {
  AfterViewInit,
  Component,
  OnDestroy,
  ViewChild
} from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatIconModule } from '@angular/material/icon';
import { Subscription } from 'rxjs';

import { VexFilterDirective, Filter } from '../../../ngx-mat-table-filter/src/lib/directives/vex-filter.directive';
import { FilterHeaderDirective } from '../../../ngx-mat-table-filter/src/lib/directives/filter-header.directive';
import { FilterConfigInterface } from '../../../ngx-mat-table-filter/src/lib/header-filter/interfaces/filter-config.interface';

interface Employee {
  id: string;
  name: string;
  department: string;
  position: string;
  status: 'Active' | 'Inactive';
  hireDate: Date;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatIconModule,
    VexFilterDirective,
    FilterHeaderDirective
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements AfterViewInit, OnDestroy {

  displayedColumns: string[] = [
    'id',
    'name',
    'department',
    'position',
    'status',
    'hireDate'
  ];

  employees: Employee[] = [
    { id: 'EMP-001', name: 'John Smith', department: 'Engineering', position: 'Developer', status: 'Active', hireDate: new Date(2023, 0, 15) },
    { id: 'EMP-002', name: 'Sarah Johnson', department: 'Finance', position: 'Accountant', status: 'Active', hireDate: new Date(2022, 2, 10) },
    { id: 'EMP-003', name: 'Michael Brown', department: 'Sales', position: 'Manager', status: 'Inactive', hireDate: new Date(2021, 5, 20) },
    { id: 'EMP-004', name: 'Emily Davis', department: 'HR', position: 'Specialist', status: 'Active', hireDate: new Date(2024, 7, 5) },
    { id: 'EMP-005', name: 'David Wilson', department: 'Engineering', position: 'Senior Developer', status: 'Active', hireDate: new Date(2022, 8, 12) },
    { id: 'EMP-006', name: 'Olivia Martinez', department: 'Marketing', position: 'Designer', status: 'Active', hireDate: new Date(2023, 3, 18) },
    { id: 'EMP-007', name: 'James Anderson', department: 'Finance', position: 'Financial Analyst', status: 'Inactive', hireDate: new Date(2020, 10, 2) },
    { id: 'EMP-008', name: 'Sophia Taylor', department: 'Sales', position: 'Sales Executive', status: 'Active', hireDate: new Date(2024, 1, 14) },
    { id: 'EMP-009', name: 'Daniel Thomas', department: 'Engineering', position: 'QA Engineer', status: 'Active', hireDate: new Date(2021, 9, 8) },
    { id: 'EMP-010', name: 'Isabella Moore', department: 'HR', position: 'HR Manager', status: 'Active', hireDate: new Date(2022, 6, 25) },
    { id: 'EMP-011', name: 'William Jackson', department: 'Marketing', position: 'Marketing Manager', status: 'Inactive', hireDate: new Date(2020, 4, 11) },
    { id: 'EMP-012', name: 'Mia White', department: 'Engineering', position: 'Developer', status: 'Active', hireDate: new Date(2024, 4, 1) }
  ];

  dataSource = new MatTableDataSource<Employee>(this.employees);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(VexFilterDirective) filterDirective!: VexFilterDirective;

  private filterSubscription?: Subscription;

  nameFilter: FilterConfigInterface = {
    title: 'Filter by name',
    type: 'text',
    multiple: false
  };

  departmentFilter: FilterConfigInterface = {
    title: 'Filter by department',
    type: 'selection',
    multiple: true,
    options: [
      { value: 'Engineering', text: 'Engineering' },
      { value: 'Finance', text: 'Finance' },
      { value: 'Sales', text: 'Sales' },
      { value: 'HR', text: 'HR' },
      { value: 'Marketing', text: 'Marketing' }
    ]
  };

  statusFilter: FilterConfigInterface = {
    title: 'Filter by status',
    type: 'selection',
    multiple: true,
    options: [
      { value: 'Active', text: 'Active' },
      { value: 'Inactive', text: 'Inactive' }
    ]
  };

  hireDateFilter: FilterConfigInterface = {
    title: 'Hire date',
    type: 'daterange'
  };

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    this.dataSource.filterPredicate = (employee, filter) => {
      const rules: Filter[] = JSON.parse(filter);

      return rules.every(rule => {
        if (!rule.value) {
          return true;
        }

        switch (rule.field) {
          case 'name': {
            const value = String(rule.value).toLowerCase();
            return employee.name.toLowerCase().includes(value);
          }

          case 'department':
          case 'status':
            return Array.isArray(rule.value)
              ? rule.value.includes(employee[rule.field])
              : employee[rule.field] === rule.value;

          case 'hireDate': {
            if (!Array.isArray(rule.value)) {
              return true;
            }

            const [startValue, endValue] = rule.value;

            const hireDate = employee.hireDate.getTime();

            if (startValue) {
              const startDate = new Date(startValue).getTime();

              if (hireDate < startDate) {
                return false;
              }
            }

            if (endValue) {
              const endDate = new Date(endValue);
              endDate.setHours(23, 59, 59, 999);

              if (hireDate > endDate.getTime()) {
                return false;
              }
            }

            return true;
          }

          default:
            return true;
        }
      });
    };

    this.filterSubscription = this.filterDirective.valueChange.subscribe(
      (rules: Filter[]) => {
        this.dataSource.filter = JSON.stringify(rules);

        if (this.dataSource.paginator) {
          this.dataSource.paginator.firstPage();
        }
      }
    );
  }

  get totalEmployees(): number {
    return this.employees.length;
  }

  get activeEmployees(): number {
    return this.employees.filter(employee => employee.status === 'Active').length;
  }

  get departmentCount(): number {
    return new Set(this.employees.map(employee => employee.department)).size;
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  ngOnDestroy(): void {
    this.filterSubscription?.unsubscribe();
  }
}
