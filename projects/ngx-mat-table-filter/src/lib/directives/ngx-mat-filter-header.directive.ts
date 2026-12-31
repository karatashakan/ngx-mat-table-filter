import { AfterViewInit, Directive, ElementRef, EventEmitter, HostListener, Input, Renderer2, ViewContainerRef } from "@angular/core";
import { MatColumnDef } from "@angular/material/table";
import { FilterConfigInterface } from "../header-filter/interfaces/filter-config.interface";
import { Dialog, DialogConfig } from "@angular/cdk/dialog";
import { ConnectedPosition, Overlay } from "@angular/cdk/overlay";
import { Filter, NgxMatTableFilterDirective } from "./ngx-mat-table-filter.directive";
import { NgxMatTableFilterComponent } from "../ngx-mat-table-filter.component";

@Directive({
  selector: '[ngxMatFilterHeader]',
  standalone: true
})
export class NgxMatFilterHeaderDirective implements AfterViewInit {

  columnData: FilterConfigInterface | undefined;
  dialog!: HTMLDivElement;
  readonly filter: EventEmitter<any> = new EventEmitter();
  @Input() ngxMatFilterHeader!: FilterConfigInterface;

  @HostListener('document:click', ['$event'])
  clickOut(event: any) {
    const target: HTMLElement = <HTMLElement>event.target;
    if (this.dialog && target.id !== this.dialog.id) {
      const existingDialog = this.filterContainer();
      if (existingDialog) {
        existingDialog.remove();
      }
    }
  }

  constructor(
    private el: ElementRef,
    private renderer: Renderer2,
    private host: MatColumnDef,
    private dlgService: Dialog,
    private overlay: Overlay,
    private viewContainerRef: ViewContainerRef,
    private vexFilter: NgxMatTableFilterDirective) {
  }

  ngAfterViewInit(): void {

    if (this.ngxMatFilterHeader) {
      this.ngxMatFilterHeader.columnDef = this.host;

      this.columnData = this.ngxMatFilterHeader;
      this.columnData.options = this.ngxMatFilterHeader && this.ngxMatFilterHeader.options ? this.ngxMatFilterHeader.options : []

      this.appendFilterIcon();
    }

  }

  filterContainer(): HTMLElement | null {
    const _s = document.getElementsByClassName('filter-parent');
    let e: HTMLElement = null!;
    if (_s.length > 0) {
      e = <HTMLElement>_s[0];
    }

    return e;
  }

  private appendFilterIcon() {
    const filterIcon = this.renderer.createElement('button');

    this.renderer.setAttribute(filterIcon, 'type', 'button');
    this.renderer.setAttribute(filterIcon, 'aria-label', 'Open column filter');
    this.renderer.addClass(filterIcon, 'ngx-mat-table-filter-button');

    this.renderer.setProperty(filterIcon, 'innerHTML', this.filterIcon);

    // Header cell
    const header = this.el.nativeElement;

    this.renderer.setStyle(header, 'position', 'relative');
    this.renderer.setStyle(header, 'padding-right', '36px');

    // Button positioning
    this.renderer.setStyle(filterIcon, 'position', 'absolute');
    this.renderer.setStyle(filterIcon, 'right', '8px');
    this.renderer.setStyle(filterIcon, 'top', '50%');
    this.renderer.setStyle(filterIcon, 'transform', 'translateY(-50%)');
    this.renderer.setStyle(filterIcon, 'z-index', '1');

    this.renderer.setStyle(filterIcon, 'display', 'inline-flex');
    this.renderer.setStyle(filterIcon, 'align-items', 'center');
    this.renderer.setStyle(filterIcon, 'justify-content', 'center');
    this.renderer.setStyle(filterIcon, 'width', '28px');
    this.renderer.setStyle(filterIcon, 'height', '28px');
    this.renderer.setStyle(filterIcon, 'padding', '0');
    this.renderer.setStyle(filterIcon, 'border', 'none');
    this.renderer.setStyle(filterIcon, 'background', 'transparent');
    this.renderer.setStyle(filterIcon, 'cursor', 'pointer');

    // Append directly to th
    this.renderer.appendChild(header, filterIcon);

    this.renderer.listen(filterIcon, 'click', (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const data = this.columnData;

      if (!data) {
        return;
      }

      const element = <Element>this.el.nativeElement;

      const positions: ConnectedPosition[] = [{ originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top' }];
      const positionStrategy = this.overlay.position().flexibleConnectedTo(element).withPositions(positions);

      const config = {
        data: data,
        hasBackdrop: false,
        panelClass: ['filter-container', 'ngx-mat-table-filter-dialog'],
        positionStrategy,
        autoFocus: false
      };

      // this.host.headerCell.template.elementRef
      const ref = this.dlgService.open<void, FilterConfigInterface, NgxMatTableFilterComponent>(NgxMatTableFilterComponent, config);
      ref.outsidePointerEvents.subscribe((event: MouseEvent) => {
        if (!ref.disableClose) {
          ref.close();
        }
      });

      if (!ref.componentInstance) {
        return;
      }

      ref.componentInstance.valueChange.subscribe((filterRule: Filter) => {

        const hasValue =
          filterRule.value !== undefined &&
          filterRule.value !== null &&
          (!Array.isArray(filterRule.value) || filterRule.value.length > 0);

        if (hasValue) {
          this.vexFilter.addFilterRule(filterRule);
        } else {
          this.vexFilter.removeFilterRule(filterRule);
        }

        if (ref.disableClose) {
          ref.close();
        }
      });

      (e.currentTarget as HTMLElement).blur();

    });

    this.renderer.listen(filterIcon, 'mousedown', (event: MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
    });

  }

  get filterIcon() {
    return `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="18"
  height="18"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.8"
  stroke-linecap="round"
  stroke-linejoin="round">
  <path d="M4 5h16l-6.5 7.5v5l-3 1.5v-6.5L4 5z"/>
</svg>`;
    return '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-filter" viewBox="0 0 16 16"> <path d="M6 10.5a.5.5 0 0 1 .5-.5h3a.5.5 0 0 1 0 1h-3a.5.5 0 0 1-.5-.5zm-2-3a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7a.5.5 0 0 1-.5-.5zm-2-3a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5z"/> </svg>';
  }

}