import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonButton } from '@ionic/angular/standalone';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule, IonButton],
  template: `
    <div *ngIf="totalPages > 1" style="display:flex;justify-content:center;align-items:center;margin-top:24px;gap:8px;flex-wrap:wrap;">
      <ion-button fill="outline" size="small" [disabled]="currentPage === 1" (click)="goToPage(currentPage - 1)">Previous</ion-button>
      <ion-button *ngFor="let p of pages" [fill]="p === currentPage ? 'solid' : 'clear'" size="small" (click)="goToPage(p)">{{ p }}</ion-button>
      <ion-button fill="outline" size="small" [disabled]="currentPage === totalPages" (click)="goToPage(currentPage + 1)">Next</ion-button>
    </div>
  `
})
export class PaginationComponent {
  @Input() currentPage = 1;
  @Input() totalItems = 0;
  @Input() pageSize = 10;
  @Output() pageChanged = new EventEmitter<number>();

  get totalPages() { return Math.ceil(this.totalItems / this.pageSize); }
  get pages() { return Array.from({ length: this.totalPages }, (_, i) => i + 1); }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) this.pageChanged.emit(page);
  }
}
