export interface MovieDTO {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
}

export interface CastMemberDTO {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

export interface MovieDetailsDTO {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  genres: Array<{ id: number; name: string }>;
  credits?: {
    cast: CastMemberDTO[];
  };
  recommendations?: {
    results: MovieDTO[];
  };
}

export interface MovieSearchResponseDTO {
  page: number;
  results: MovieDTO[];
  total_pages: number;
  total_results: number;
}

export interface Movie {
  id: number;
  title: string;
  posterPath: string | null;
  releaseYear: string;
  rating: number;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profilePath: string | null;
}

export interface MovieDetails {
  id: number;
  title: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseYear: string;
  rating: number;
  genres: string[];
  cast: CastMember[];
  recommendations: Movie[];
}

export function getReleaseYear(releaseDate: string | undefined): string {
  if (!releaseDate) return 'N/A';
  const year = releaseDate.split('-')[0];
  return year ? year : 'N/A';
}

export function mapMovieDTOToMovie(dto: MovieDTO): Movie {
  return {
    id: dto.id,
    title: dto.title,
    posterPath: dto.poster_path ? `https://image.tmdb.org/t/p/w342${dto.poster_path}` : null,
    releaseYear: getReleaseYear(dto.release_date),
    rating: dto.vote_average,
  };
}

export function mapCastMemberDTOToCastMember(dto: CastMemberDTO): CastMember {
  return {
    id: dto.id,
    name: dto.name,
    character: dto.character,
    profilePath: dto.profile_path ? `https://image.tmdb.org/t/p/w154${dto.profile_path}` : null,
  };
}

export function mapMovieDetailsDTOToMovieDetails(dto: MovieDetailsDTO): MovieDetails {
  const cast = dto.credits?.cast
    ? dto.credits.cast.slice(0, 5).map(mapCastMemberDTOToCastMember)
    : [];

  const recommendations = dto.recommendations?.results
    ? dto.recommendations.results.map(mapMovieDTOToMovie)
    : [];

  return {
    id: dto.id,
    title: dto.title,
    overview: dto.overview,
    posterPath: dto.poster_path ? `https://image.tmdb.org/t/p/w780${dto.poster_path}` : null,
    backdropPath: dto.backdrop_path ? `https://image.tmdb.org/t/p/w780${dto.backdrop_path}` : null,
    releaseYear: getReleaseYear(dto.release_date),
    rating: dto.vote_average,
    genres: dto.genres ? dto.genres.map(g => g.name) : [],
    cast,
    recommendations,
  };
}
