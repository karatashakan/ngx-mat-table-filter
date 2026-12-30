import { DialogRef, DIALOG_DATA } from '@angular/cdk/dialog';
import { AfterViewInit, Component, ComponentRef, EventEmitter, Inject, Renderer2, Type, ViewChild, ViewContainerRef } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { FilterConfigInterface } from './header-filter/interfaces/filter-config.interface';
import { Filter } from './directives/ngx-mat-table-filter.directive';
import { DateRangeFilterComponent } from './components/date-range-filter/date-range-filter.component';
import { SelectionFilterComponent } from './components/selection-filter/selection-filter.component';
import { TextFilterComponent } from './components/text-filter/text-filter.component';
import { IFilter } from './interfaces/filter.interface';

@Component({
  selector: 'ngx-mat-table-filter',
  imports: [
    MatButtonModule
  ],
  template: `
  <div class="filter-card">
      <div class="filter-card-content">
          <h5 class="filter-card-title">{{data.title}}</h5>
          <ng-template #template></ng-template>
      </div>

      <div class="filter-card-actions">
          <button mat-stroked-button (click)="apply()">Apply</button>
          <button mat-stroked-button (click)="cancel($event)">Cancel</button>
      </div>
  </div>
  `,
  styles: `
  .filter-card {
    display: flex;
    flex-direction: column;
    width: auto;
    min-width: 280px;
    max-height: 360px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.12);
    overflow: hidden;
  }

  .filter-card-content {
    flex: 1;
    min-height: 0;
    padding: 16px;
    overflow-y: auto;
  }

  .filter-card-title {
    margin: 0 0 16px;
    color: #334155;
    font-size: 14px;
    font-weight: 600;
    line-height: 20px;
  }

  .filter-card-actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    padding: 12px 16px;
    border-top: 1px solid #e2e8f0;
    background: #ffffff;
  }
`
})
export class NgxMatTableFilterComponent implements AfterViewInit {

  form: FormGroup;
  public readonly valueChange: EventEmitter<Filter>;

  @ViewChild('template', { read: ViewContainerRef }) templateViewContainerRef!: ViewContainerRef;

  constructor(
    public dialogRef: DialogRef<void>,
    @Inject(DIALOG_DATA) public data: FilterConfigInterface,
    private formBuilder: FormBuilder,
    private renderer: Renderer2
  ) {
    this.form = this.formBuilder.group({});
    this.valueChange = new EventEmitter();

    const container = this.dialogRef.overlayRef.overlayElement
      .querySelector('cdk-dialog-container');

    if (container) {
      this.renderer.setStyle(container, 'outline', 'none');
    }
  }


  ngAfterViewInit(): void {

    const type = this.data.type;

    if (!type) {
      return;
    }

    const component = this.filterComponents[type];

    if (component) {
      this._addControl(component);
    }

  }

  private readonly filterComponents: Partial<
    Record<NonNullable<FilterConfigInterface['type']>, Type<IFilter>>
  > = {
      text: TextFilterComponent,
      selection: SelectionFilterComponent,
      daterange: DateRangeFilterComponent
    };

  private _addControl(component: Type<IFilter>): ComponentRef<IFilter> {
    const componentRef = this.templateViewContainerRef.createComponent(component);
    componentRef.instance.filter = this.data;

    const controlName = this.data.columnDef?.name;

    if (!controlName) {
      throw new Error('Filter column name is required.');
    }

    this.form.addControl(controlName, componentRef.instance.form);

    componentRef.instance.closable.subscribe((closable: boolean) => this.dialogRef.disableClose = !closable);

    return componentRef;
  }

  apply(): void {
    const controlName = this.data.columnDef?.name!;

    if (!controlName) {
      throw new Error('Filter column name is required.');
    }

    const filterValue = this.form.value[controlName] ?? null;

    const filter: Filter = new Filter();

    filter.field = this.data.filterName || controlName;

    switch (this.data.type) {
      case 'text': {
        filter.op = this.data.multiple ? 'or' : 'equal';
        filter.value = filterValue?.filter ?? undefined;
        break;
      }

      case 'selection': {
        const options = this.data.options ?? [];
        const selectedValues = filterValue?.filter ?? [];

        filter.op = this.data.multiple ? 'or' : 'equal';

        filter.value = options
          .filter((_, index) => selectedValues[index])
          .map(option => option.value);

        break;
      }

      case 'daterange': {
        const start = filterValue?.start ?? null;
        const end = filterValue?.end ?? null;

        filter.op = 'between';
        filter.value = start || end ? [start, end] : undefined;

        break;
      }
    }

    this.valueChange.emit(filter);
    this.dialogRef.close();
  }

  cancel(event: MouseEvent): void {
    event.stopPropagation();
    this.dialogRef.close();
  }

}
