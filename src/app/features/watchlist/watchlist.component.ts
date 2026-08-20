import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

// Ant Design Imports
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzRateModule } from 'ng-zorro-antd/rate';
import { FormsModule } from '@angular/forms';
import { NzIconModule } from 'ng-zorro-antd/icon';

import { WatchlistService } from './watchlist.service';
import { Movie } from '../../models/movie.model';

@Component({
  selector: 'app-watchlist',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    NzCardModule,
    NzButtonModule,
    NzGridModule,
    NzRateModule,
    NzIconModule
  ],
  templateUrl: './watchlist.component.html',
  styleUrl: './watchlist.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WatchlistComponent {
  protected readonly watchlistService = inject(WatchlistService);

  protected onRemove(movieId: number, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.watchlistService.removeFromWatchlist(movieId);
  }
}
