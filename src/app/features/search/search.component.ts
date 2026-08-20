import { Component, OnInit, OnDestroy, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule , FormsModule} from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { Subject , debounceTime, distinctUntilChanged, takeUntil} from 'rxjs';

// Ant Design Imports
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzRateModule } from 'ng-zorro-antd/rate';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';

import { SearchFacade } from './search.facade';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    NzInputModule,
    NzSelectModule,
    NzGridModule,
    NzCardModule,
    NzRateModule,
    NzSpinModule,
    NzAlertModule,
    NzButtonModule,
    NzIconModule
  ],
  templateUrl: './search.component.html',
  styleUrl: './search.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SearchComponent implements OnInit, OnDestroy {
  protected readonly searchFacade = inject(SearchFacade);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private readonly destroy$ = new Subject<void>();

  protected readonly queryControl = new FormControl('', { nonNullable: true });
  protected readonly yearControl = new FormControl('', { nonNullable: true });
  protected readonly ratingControl = new FormControl(0, { nonNullable: true });

  protected readonly years: string[] = [];
  protected readonly ratings = [
    { value: 0, label: 'All Ratings' },
    { value: 3, label: '3+ Stars' },
    { value: 5, label: '5+ Stars' },
    { value: 7, label: '7+ Stars' },
    { value: 8, label: '8+ Stars' },
    { value: 9, label: '9+ Stars' }
  ];

  constructor() {
    const currentYear = new Date().getFullYear();
    for (let y = currentYear; y >= currentYear - 30; y--) {
      this.years.push(y.toString());
    }
  }

  ngOnInit(): void {
    this.route.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        const query = params['q'] || '';
        const year = params['y'] || '';
        const rating = Number(params['r']) || 0;

        this.queryControl.setValue(query, { emitEvent: false });
        this.yearControl.setValue(year, { emitEvent: false });
        this.ratingControl.setValue(rating, { emitEvent: false });

        this.searchFacade.search(query, year, rating);
      });

    this.queryControl.valueChanges
      .pipe(
        debounceTime(350),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe(query => {
        this.updateUrlParams(query, this.yearControl.value, this.ratingControl.value);
      });

    this.yearControl.valueChanges
      .pipe(
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe(year => {
        this.updateUrlParams(this.queryControl.value, year, this.ratingControl.value);
      });

    this.ratingControl.valueChanges
      .pipe(
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe(rating => {
        this.updateUrlParams(this.queryControl.value, this.yearControl.value, rating);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  protected onLoadMore(): void {
    this.searchFacade.loadMore();
  }

  private updateUrlParams(q: string, y: string, r: number): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        q: q ? q : null,
        y: y ? y : null,
        r: r ? r : null
      },
      queryParamsHandling: 'merge'
    });
  }
}
