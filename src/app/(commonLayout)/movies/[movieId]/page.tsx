"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getMovieBySlug, getMovieDetails } from "@/services/movie.services";
import { getMovieReviews, postReview } from "@/services/interaction.services";
import { useParams, useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { PageSkeleton } from "@/components/shared/AppSkeletons";
import { MovieHero } from "@/components/movies/MovieHero";
import { MovieReviews } from "@/components/movies/MovieReviews";
import { RelatedMovies } from "@/components/movies/RelatedMovies";
import { useMovieAccess } from "@/hooks/useMovieAccess";
import { ADMIN_PENDING_REVIEW_COUNT_QUERY_KEY } from "@/hooks/useAdminPendingReviewCount";
import { cn } from "@/lib/utils";
import { filterReviewsForDisplay } from "@/lib/reviewVisibility";
import { useAuth } from "@/context/AuthContext";
import { useEffect, useMemo, useState } from "react";

export default function MovieDetailsPage() {
  const { movieId: movieIdentifier } = useParams<{ movieId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [reviewFormVersion, setReviewFormVersion] = useState(0);
  const isLegacyMovieId = /^c[a-z0-9]{24}$/i.test(movieIdentifier);

  const { data: movieResponse, isLoading: movieLoading } = useQuery({
    queryKey: ["movie", movieIdentifier],
    queryFn: () =>
      isLegacyMovieId
        ? getMovieDetails(movieIdentifier)
        : getMovieBySlug(movieIdentifier),
    enabled: !!movieIdentifier && movieIdentifier !== "undefined",
  });

  const movie = movieResponse?.data;
  const movieId = movie?.id ?? "";

  useEffect(() => {
    if (!isLegacyMovieId || !movie?.slug) return;

    router.replace(
      `/movies/${encodeURIComponent(movie.slug)}${window.location.search}${window.location.hash}`,
    );
  }, [isLegacyMovieId, movie?.slug, router]);

  const { data: reviewsResponse, isLoading: reviewsLoading } = useQuery({
    queryKey: ["reviews", movieId],
    queryFn: () => getMovieReviews(movieId),
    enabled: !!movieId,
  });

  const { mutate: mutateReview, isPending: isReviewing } = useMutation({
    mutationFn: (data: Parameters<typeof postReview>[1]) => postReview(movieId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews", movieId] });
      queryClient.invalidateQueries({ queryKey: ADMIN_PENDING_REVIEW_COUNT_QUERY_KEY });
      setReviewFormVersion((v) => v + 1);
      toast.success("Review posted successfully!");
    },
    onError: (err: any) => {
      toast.error("Failed to post review", { description: err?.response?.data?.message || "Something went wrong."});
    }
  });

  const handleSubmitReview = (
    rating: number,
    comment: string,
    opts?: { hasSpoiler: boolean; tags: string[] }
  ) => {
    mutateReview({
      rating,
      comment,
      hasSpoiler: opts?.hasSpoiler ?? false,
      tags: opts?.tags ?? [],
    });
  };

  const reviews = reviewsResponse?.data || [];
  const visibleReviewCount = useMemo(
    () => filterReviewsForDisplay(reviews, user).length,
    [reviews, user]
  );

  // ✅ New Review Permission Check Logic
  // Only check if user is logged in and movie is NOT free
  const { hasAccess } = useMovieAccess(movieId, movie?.pricingType || "");

  if (movieLoading) return <PageSkeleton variant="detail" />;
  if (!movie) return <div className="text-center py-20 text-zinc-400">Movie not found</div>;

  return (
    <div className="relative bg-[#0b0b0b] min-h-screen pb-24">
      <MovieHero movie={movie} />

      <div className="container mx-auto px-6 md:px-12 lg:px-20 -translate-y-4 relative z-30">
         <Tabs defaultValue="reviews" className="w-full">
            <TabsList
              data-theme-cinematic
              data-movie-detail-tabs
              className="mb-12 inline-flex h-16 rounded-3xl border border-white/10 p-1.5 glass-morphism shadow-2xl sm:mb-16"
            >
                <TabsTrigger data-movie-detail-tab value="details" className="h-full rounded-2xl px-8 text-sm font-black uppercase tracking-widest data-[state=active]:bg-[#e50914] data-[state=active]:text-white transition-all duration-500 sm:px-12">Overview</TabsTrigger>
                <TabsTrigger data-movie-detail-tab value="reviews" className="h-full rounded-2xl px-8 text-sm font-black uppercase tracking-widest data-[state=active]:bg-[#e50914] data-[state=active]:text-white transition-all duration-500 sm:px-12">
                  Reviews <span className={cn("ml-3 px-2.5 py-0.5 rounded-full text-[10px] bg-black/40 border border-white/10")}>{visibleReviewCount}</span>
                </TabsTrigger>
            </TabsList>
            
            <TabsContent
              data-movie-detail-surface
              value="details"
              className="rounded-[2rem] border p-5 pt-6 focus-visible:outline-none sm:p-8"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                {/* Main Story Column */}
                <div className="lg:col-span-7 space-y-12">
                    <div className="space-y-6">
                      <h3 className="text-4xl font-black text-white tracking-tighter uppercase border-b border-primary w-fit pb-2 drop-shadow-lg">Synopsis</h3>
                      <p className="text-zinc-400 leading-[1.8] text-xl font-medium tracking-wide first-letter:text-5xl first-letter:font-black first-letter:text-[#e50914] first-letter:mr-3 first-letter:float-left">
                        {movie.synopsis}
                      </p>
                   </div>
                </div>

                {/* Sidebar Info Column */}
                <div className="lg:col-span-5 space-y-8">
                   <div data-movie-detail-surface className="space-y-8 rounded-[2.5rem] border border-white/10 p-6 glass-morphism shadow-2xl sm:p-8">
                      <h3 className="text-2xl font-black text-white uppercase tracking-tight">Production Intel</h3>
                      
                      <div className="space-y-6">
                        <div className="group/item">
                           <span className="text-[10px] font-black uppercase tracking-widest text-[#e50914] block mb-2 transition-transform group-hover/item:translate-x-1">Director</span>
                           <span className="text-2xl font-bold text-zinc-100 line-clamp-1">{movie.director}</span>
                        </div>

                        <div data-movie-detail-divider className="h-[1px] bg-gradient-to-r from-white/10 to-transparent" />

                        <div className="group/item">
                           <span className="text-[10px] font-black uppercase tracking-widest text-[#e50914] block mb-3 transition-transform group-hover/item:translate-x-1">Leading Cast</span>
                           <div className="flex flex-wrap gap-2">
                              {movie.cast?.map((actor: string) => (
                                <span key={actor} className="px-4 py-2 rounded-xl bg-white/5 border border-white/5 text-sm font-semibold text-zinc-300 hover:bg-white/10 transition-colors uppercase tracking-tight">
                                  {actor}
                                </span>
                              ))}
                           </div>
                        </div>

                        <div data-movie-detail-divider className="h-[1px] bg-gradient-to-r from-white/10 to-transparent" />

                        <div className="grid grid-cols-2 gap-6">
                           <div>
                              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500 block mb-1">Release</span>
                              <span className="text-lg font-bold text-zinc-200">{movie.releaseYear}</span>
                           </div>
                           <div>
                              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500 block mb-1">Language</span>
                              <span className="text-lg font-bold text-zinc-200">English</span>
                           </div>
                        </div>
                      </div>
                   </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="reviews" className="focus-visible:outline-none">
               <MovieReviews 
                 movieId={movieId}
                 hasAccess={hasAccess}
                 reviews={reviews} 
                 reviewsLoading={reviewsLoading} 
                 isReviewing={isReviewing} 
                 onSubmitReview={handleSubmitReview}
                 reviewFormVersion={reviewFormVersion}
               />
            </TabsContent>
         </Tabs>
      </div>

      {movie && (
        <div className="mt-12">
          <RelatedMovies 
            currentMovieId={movie.id} 
            genres={movie.genres} 
          />
        </div>
      )}
    </div>
  );
}
