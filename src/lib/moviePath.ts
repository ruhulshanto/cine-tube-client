type MoviePathInput = {
  id: string;
  slug?: string | null;
};

export function moviePath(movie: MoviePathInput) {
  return `/movies/${encodeURIComponent(movie.slug?.trim() || movie.id)}`;
}
