
# @karatashakan/ngx-mat-table-filter

An Angular library that adds configurable filter controls to Angular Material table headers.

## Features

- Text filtering
- Single and multiple selection filtering
- Date range filtering
- Easy integration with Angular Material tables
- Configurable filter options
- Standalone Angular directives

## Requirements

- Angular 19+
- Angular Material 19+
- Angular CDK 19+

## Installation

Install the package:

```bash
npm install @karatashakan/ngx-mat-table-filter
```

If Angular Material and CDK are not already installed:

```bash
ng add @angular/material
```

## Usage

### 1. Import the Directives

Import the directives into your standalone component:

```typescript
import {
  NgxMatTableFilterDirective,
  NgxMatFilterHeaderDirective
} from '@karatashakan/ngx-mat-table-filter';

import type {
  Filter,
  FilterConfigInterface
} from '@karatashakan/ngx-mat-table-filter';
```

Add them to the component's `imports`:

```typescript
@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [
    NgxMatTableFilterDirective,
    NgxMatFilterHeaderDirective
  ],
  templateUrl: './employee-list.component.html'
})
export class EmployeeListComponent {
}
```

### 2. Configure Filters

Create a filter configuration for each column you want to filter:

```typescript
nameFilter: FilterConfigInterface = {
  title: 'Filter by name',
  type: 'text'
};

departmentFilter: FilterConfigInterface = {
  title: 'Filter by department',
  type: 'selection',
  multiple: true,
  options: [
    { value: 'Engineering', text: 'Engineering' },
    { value: 'Finance', text: 'Finance' },
    { value: 'Sales', text: 'Sales' }
  ]
};

hireDateFilter: FilterConfigInterface = {
  title: 'Filter by hire date',
  type: 'daterange'
};
```

### 3. Add Directives to the Table

Use `ngxMatTableFilter` on the Material table and `ngxMatFilterHeader` on the columns you want to filter:

```html
<table
  mat-table
  [dataSource]="dataSource"
  ngxMatTableFilter
>
  <ng-container matColumnDef="name">
    <th
      mat-header-cell
      *matHeaderCellDef
      [ngxMatFilterHeader]="nameFilter">
      Name
    </th>

    <td mat-cell *matCellDef="let employee">
      {{ employee.name }}
    </td>
  </ng-container>

  <ng-container matColumnDef="department">
    <th
      mat-header-cell
      *matHeaderCellDef
      [ngxMatFilterHeader]="departmentFilter">
      Department
    </th>

    <td mat-cell *matCellDef="let employee">
      {{ employee.department }}
    </td>
  </ng-container>

  <ng-container matColumnDef="hireDate">
    <th
      mat-header-cell
      *matHeaderCellDef
      [ngxMatFilterHeader]="hireDateFilter">
      Hire Date
    </th>

    <td mat-cell *matCellDef="let employee">
      {{ employee.hireDate }}
    </td>
  </ng-container>

  <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
  <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
</table>
```

### 4. Handle Filter Changes

The library provides filter rules through the `valueChange` event. Apply these rules to your table data source.

For example, with `MatTableDataSource`:

```typescript
@ViewChild(NgxMatTableFilterDirective)
filterDirective!: NgxMatTableFilterDirective;

ngAfterViewInit(): void {
  this.filterDirective.valueChange.subscribe(
    (rules: Filter[]) => {
      this.dataSource.filter = JSON.stringify(rules);
    }
  );
}
```

You must implement your own `filterPredicate` to apply the filter rules to your data.

The library provides the filter UI and filter rules; filtering the actual data is handled by your application.

## Supported Filter Types

| Type | Description |
|---|---|
| `text` | Text input filtering |
| `selection` | Single or multiple selection filtering |
| `daterange` | Date range filtering |

## Filter Configuration

`FilterConfigInterface` supports the following properties:

| Property | Type | Description |
|---|---|---|
| `title` | `string` | Filter title |
| `type` | `text \| selection \| daterange \| null` | Filter type |
| `multiple` | `boolean` | Enables multiple values where supported |
| `options` | `array` | Available options for selection filters |
| `filterName` | `string` | Custom field name used in filter rules |
| `columnDef` | `MatColumnDef` | Associated table column definition |

### Selection Options

Each selection option has the following structure:

```typescript
{
  value: string | number | boolean;
  text: string;
  checked?: boolean;
}
```

## Filter Rules

The `valueChange` event emits an array of filter rules.

Each rule contains:

| Property | Description |
|---|---|
| `field` | Column or custom filter field |
| `op` | Filter operator |
| `value` | Filter value |

Supported operators include:

- `equal`
- `or`
- `between`

Your application determines how these operators are applied to the underlying data.

## License

This project is licensed under the [MIT License](LICENSE.txt).
