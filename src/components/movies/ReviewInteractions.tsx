"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart, MessageCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  getCommentsByReview,
  postComment,
  toggleLike,
  getLikesCount,
  checkUserLike,
} from "@/services/interaction.services";
import { toast } from "sonner";

type CommentLikeProps = {
  commentId: string;
  userId: string | undefined;
};

function CommentLikeButton({ commentId, userId }: CommentLikeProps) {
  const queryClient = useQueryClient();

  const { data: countRes } = useQuery({
    queryKey: ["comment-like-count", commentId],
    queryFn: () => getLikesCount({ commentId }),
  });

  const { data: likedRes } = useQuery({
    queryKey: ["comment-liked-by-me", commentId, userId ?? "anon"],
    queryFn: () => checkUserLike({ commentId }),
    enabled: !!userId,
  });

  const { mutate: mutateLike, isPending } = useMutation({
    mutationFn: () => toggleLike({ commentId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comment-like-count", commentId] });
      queryClient.invalidateQueries({ queryKey: ["comment-liked-by-me", commentId] });
    },
    onError: () => toast.error("Failed to update like"),
  });

  const count = countRes?.data?.count ?? 0;
  const likedByMe = !!userId && likedRes?.data?.liked === true;

  return (
    <button
      type="button"
      aria-pressed={likedByMe}
      aria-label={`${likedByMe ? "Unlike" : "Like"} comment (${count} likes)`}
      disabled={!userId || isPending}
      onClick={() => mutateLike()}
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-1 py-0.5 text-[11px] font-bold transition-colors",
        likedByMe
          ? "text-[#e50914]"
          : "text-zinc-500 hover:text-zinc-200",
        (!userId || isPending) && "cursor-not-allowed opacity-50",
      )}
    >
      {isPending ? (
        <Skeleton className="h-3.5 w-3.5 rounded-full bg-white/30" />
      ) : (
        <Heart className={cn("h-3.5 w-3.5", likedByMe && "fill-[#e50914] text-[#e50914]")} />
      )}
      <span>{likedByMe ? "Liked" : "Like"}</span>
      {count > 0 && <span>{count}</span>}
    </button>
  );
}

function commentAuthorName(c: any): string {
  const u = c?.user;
  if (!u) return "Member";
  const full = [u.firstName, u.lastName].filter(Boolean).join(" ").trim();
  return full || "Member";
}

function commentAuthorInitial(c: any): string {
  return commentAuthorName(c).charAt(0).toUpperCase() || "M";
}

type CommentThreadProps = {
  comment: any;
  reviewId: string;
  userId: string | undefined;
  depth: number;
  onReplyPosted: () => void;
};

const MAX_DEPTH = 4;

function CommentThread({ comment, reviewId, userId, depth, onReplyPosted }: CommentThreadProps) {
  const cid = comment.id || comment._id;
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState("");

  const { mutate: mutateReply, isPending: replying } = useMutation({
    mutationFn: (content: string) => postComment(reviewId, content, cid),
    onSuccess: () => {
      setReplyText("");
      setReplyOpen(false);
      onReplyPosted();
      toast.success("Reply posted");
    },
    onError: (err: any) =>
      toast.error(err?.response?.data?.message || "Failed to post reply"),
  });

  const replies = Array.isArray(comment.replies) ? comment.replies : [];

  return (
    <div
      data-community-thread
      className={cn(
        "flex gap-2.5",
        depth > 0 && "ml-4 border-l border-white/10 pl-3 sm:ml-7",
      )}
    >
      <div data-community-avatar className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-xs font-bold text-zinc-100">
        {commentAuthorInitial(comment)}
      </div>
      <div className="min-w-0 flex-1">
        <div data-community-bubble className="inline-block max-w-full rounded-2xl bg-white/5 px-3 py-2">
          <p className="mb-0.5 text-xs font-bold text-zinc-100">
            {commentAuthorName(comment)}
          </p>
          <p className="break-words text-sm leading-relaxed text-zinc-200">
            {comment.content}
          </p>
        </div>
        <div className="mt-1 flex items-center gap-2 pl-2">
          <CommentLikeButton commentId={cid} userId={userId} />
          <span className="text-[10px] text-zinc-600">·</span>
          {depth < MAX_DEPTH && userId && (
            <button
              type="button"
              onClick={() => setReplyOpen((v) => !v)}
              className="rounded-md px-1 py-0.5 text-[11px] font-bold text-zinc-500 transition-colors hover:text-zinc-200"
            >
              {replyOpen ? "Cancel" : "Reply"}
            </button>
          )}
        </div>
        {replyOpen && userId && (
          <div className="mt-2 flex items-center gap-2">
            <Input
              data-comment-input
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={`Reply to ${commentAuthorName(comment)}...`}
              disabled={replying}
              className="h-9 min-w-0 flex-1 rounded-full border-white/10 bg-white/5 px-4 text-sm"
            />
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={!replyText.trim() || replying}
              className="h-9 rounded-full px-3 text-xs font-semibold text-[#e50914] hover:bg-[#e50914]/10"
              onClick={() => mutateReply(replyText.trim())}
            >
              {replying ? "Sending" : "Reply"}
            </Button>
          </div>
        )}
      {replies.length > 0 && (
        <div className="mt-2 space-y-3">
          {replies.map((r: any) => (
            <CommentThread
              key={r.id || r._id}
              comment={r}
              reviewId={reviewId}
              userId={userId}
              depth={depth + 1}
              onReplyPosted={onReplyPosted}
            />
          ))}
        </div>
      )}
      </div>
    </div>
  );
}

export type ReviewInteractionsProps = {
  reviewId: string;
  /** Current user id — used to scope “liked by me” so React Query does not reuse another user’s cache. */
  userId: string | undefined;
};

export function ReviewInteractions({ reviewId, userId }: ReviewInteractionsProps) {
  const queryClient = useQueryClient();
  const [commentText, setCommentText] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const canInteract = !!userId;

  const { data: commentsRes, isLoading: commentsLoading } = useQuery({
    queryKey: ["review-comments", reviewId],
    queryFn: () => getCommentsByReview(reviewId),
  });

  const { data: likeCountRes } = useQuery({
    queryKey: ["review-like-count", reviewId],
    queryFn: () => getLikesCount({ reviewId }),
  });

  const { data: likedRes } = useQuery({
    queryKey: ["review-liked-by-me", reviewId, userId ?? "anon"],
    queryFn: () => checkUserLike({ reviewId }),
    enabled: canInteract,
  });

  const { mutate: mutateLike, isPending: liking } = useMutation({
    mutationFn: () => toggleLike({ reviewId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["review-like-count", reviewId] });
      queryClient.invalidateQueries({ queryKey: ["review-liked-by-me", reviewId] });
    },
    onError: () => toast.error("Failed to update like"),
  });

  const { mutate: mutateComment, isPending: commenting } = useMutation({
    mutationFn: (content: string) => postComment(reviewId, content),
    onSuccess: () => {
      setCommentText("");
      queryClient.invalidateQueries({ queryKey: ["review-comments", reviewId] });
      toast.success("Comment added");
    },
    onError: (err: any) =>
      toast.error(err?.response?.data?.message || "Failed to add comment"),
  });

  const invalidateComments = () =>
    queryClient.invalidateQueries({ queryKey: ["review-comments", reviewId] });

  const comments = commentsRes?.data || [];
  const likeCount = likeCountRes?.data?.count ?? 0;
  const likedByMe = canInteract && likedRes?.data?.liked === true;

  return (
    <div data-community-comments className="mt-5 border-t border-white/10 pt-4 sm:mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!canInteract || liking}
            onClick={() => mutateLike()}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold transition-colors",
              likedByMe
                ? "text-[#e50914]"
                : "text-zinc-500 hover:bg-white/5 hover:text-zinc-200",
              (!canInteract || liking) && "cursor-not-allowed opacity-50",
            )}
          >
            {liking ? (
              <Skeleton className="h-4 w-4 rounded-full bg-white/30" />
            ) : (
              <Heart
                className={cn(
                  "h-4 w-4",
                  likedByMe ? "fill-white text-white" : "text-zinc-400",
                )}
              />
            )}
            {likedByMe ? "Liked" : "Like"}
          </button>
          <span className="text-xs font-medium tabular-nums text-zinc-500">
            {likeCount} {likeCount === 1 ? "like" : "likes"}
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500">
          <MessageCircle className="h-4 w-4" />
          {comments.length} {comments.length === 1 ? "comment" : "comments"}
        </span>
      </div>

      <div className="mt-3 space-y-3">
        {commentsLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full rounded-xl bg-white/5" />
            ))}
          </div>
        ) : comments.length === 0 ? (
          <p className="text-sm text-zinc-500">No comments yet. Start the discussion.</p>
        ) : (
          <>
            {comments.slice(0, 3).map((c: any) => (
              <CommentThread
                key={c.id || c._id}
                comment={c}
                reviewId={reviewId}
                userId={userId}
                depth={0}
                onReplyPosted={invalidateComments}
              />
            ))}
            {comments.length > 3 && (
              <Button
                type="button"
                variant="ghost"
                className="w-full rounded-lg text-xs font-semibold text-[#e50914] hover:bg-white/5"
                onClick={() => setModalOpen(true)}
              >
                View all {comments.length} comments
              </Button>
            )}
          </>
        )}
      </div>

      <div className="mt-3 flex gap-2">
        <Input
          data-comment-input
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          placeholder={canInteract ? "Write a comment..." : "Login to comment"}
          disabled={!canInteract || commenting}
          className="h-10 min-w-0 flex-1 rounded-full border-white/10 bg-white/5 px-4 text-sm"
        />
        <Button
          type="button"
          size="sm"
          variant="ghost"
          disabled={!canInteract || !commentText.trim() || commenting}
          onClick={() => mutateComment(commentText.trim())}
          className="h-10 rounded-full px-4 text-sm font-semibold text-[#e50914] hover:bg-[#e50914]/10"
        >
          {commenting ? "Commenting" : "Comment"}
        </Button>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-[300] flex items-end justify-center bg-black/70 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="comments-modal-title"
          onClick={() => setModalOpen(false)}
        >
          <div
            data-movie-detail-surface
            className="max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-3xl border border-white/10 bg-[#0b0b0b] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <h3 id="comments-modal-title" className="text-lg font-black text-white">
                All comments
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl p-2 text-zinc-400 hover:bg-white/10 hover:text-white"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto px-4 py-4">
              <div className="space-y-3">
                {comments.map((c: any) => (
                  <CommentThread
                    key={c.id || c._id}
                    comment={c}
                    reviewId={reviewId}
                    userId={userId}
                    depth={0}
                    onReplyPosted={invalidateComments}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
