import { Directive, EventEmitter } from '@angular/core';

export class Filter {
  field: string | undefined;
  op: string | undefined;
  value: string | any[] | undefined
};

@Directive({
  selector: '[vexFilter]',
  standalone: true
})
export class VexFilterDirective {

  filterRules: Filter[] = [];

  readonly valueChange = new EventEmitter<Filter[]>();

  addFilterRule(rule: Filter): void {
    this._deleteFilterRule(rule);
    this.filterRules.push(rule);
    this.emitChanges();
  }

  removeFilterRule(rule: Filter): void {
    this._deleteFilterRule(rule);
    this.emitChanges();
  }

  private _deleteFilterRule(rule: Filter): void {
    this.filterRules = this.filterRules.filter(
      existingRule => existingRule.field !== rule.field
    );
  }

  private emitChanges(): void {
    this.valueChange.emit(this.filterRules);
  }

}
