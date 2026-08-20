import { Component, OnInit, OnDestroy, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable, Subject, of } from 'rxjs';
import { distinctUntilChanged, map, switchMap, take, takeUntil } from 'rxjs/operators';

// Ant Design Imports
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzRateModule } from 'ng-zorro-antd/rate';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzIconModule } from 'ng-zorro-antd/icon';

import { DetailsFacade } from './details.facade';
import { WatchlistService } from '../watchlist/watchlist.service';
import { Movie, MovieDetails } from '../../models/movie.model';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-details',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    NzButtonModule,
    NzGridModule,
    NzRateModule,
    NzSpinModule,
    NzAlertModule,
    NzAvatarModule,
    NzCardModule,
    NzIconModule
  ],
  templateUrl: './details.component.html',
  styleUrl: './details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DetailsComponent implements OnInit, OnDestroy {
  protected readonly detailsFacade = inject(DetailsFacade);
  protected readonly watchlistService = inject(WatchlistService);
  private readonly route = inject(ActivatedRoute);

  private readonly destroy$ = new Subject<void>();
  protected isWatchlisted$: Observable<boolean> = of(false);

  ngOnInit(): void {

    this.route.paramMap
      .pipe(
        map(params => Number(params.get('id'))),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe(id => {
        if (id) {
          this.detailsFacade.loadMovieDetails(id);
        }
      });

    this.isWatchlisted$ = this.route.paramMap.pipe(
      map(params => Number(params.get('id'))),
      switchMap(id => this.watchlistService.isWatchlisted(id)),
      takeUntil(this.destroy$)
    );
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  protected onToggleWatchlist(movie: MovieDetails): void {
    const miniMovie: Movie = {
      id: movie.id,
      title: movie.title,
      posterPath: movie.posterPath,
      releaseYear: movie.releaseYear,
      rating: movie.rating
    };

    this.watchlistService.isWatchlisted(movie.id)
      .pipe(
        take(1),
        takeUntil(this.destroy$)
      )
      .subscribe(isAdded => {
        if (isAdded) {
          this.watchlistService.removeFromWatchlist(movie.id);
        } else {
          this.watchlistService.addToWatchlist(miniMovie);
        }
      });
  }
}
