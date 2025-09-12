"use client"
import { useState, useEffect } from "react";
import { useSupabase } from "@/context/SupabaseContext";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Trash2, Grid, List, MoreVertical, Facebook, Instagram, Youtube, Twitter, Linkedin } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";

const platformIcons = {
  facebook: Facebook,
  instagram: Instagram,
  youtube: Youtube,
  twitter: Twitter,
  linkedin: Linkedin
};

const platformColors = {
  facebook: "bg-blue-500",
  instagram: "bg-pink-500",
  youtube: "bg-red-500",
  twitter: "bg-sky-500",
  linkedin: "bg-blue-600"
};

export default function PostDetailsTab() {
  const { supabase } = useSupabase();
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("card");

  useEffect(() => {
    if (user?.id) fetchPosts();
  }, [user?.id]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("posts")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        toast.error("Failed to load posts");
        return;
      }
      setPosts(data || []);
    } catch (error) {
      toast.error("Failed to load posts");
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = async (post) => {
    console.log('🚀 Starting delete process for post:', {
      post_id: post.post_id,
      platform: post.platform,
      user_id: post.user_id
    });

    // Disable Instagram deletion entirely
    if (post.platform === 'instagram') {
      toast.error('Instagram post deletion is not supported. Instagram Business API does not allow third-party applications to delete posts.');
      return;
    }

    try {
      // Show loading state
      const loadingToast = toast.loading("Deleting post from platform...");

      let platformDeleted = false;

      // Step 1: Use server-side API to handle platform deletion
      if (post.platform && post.post_id) {
        console.log(`📡 Making server-side DELETE request to ${post.platform}...`);

        try {
          const deleteResponse = await fetch('/api/delete-post', {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              platform: post.platform,
              platform_post_id: post.platform_post_id,
              user_id: post.user_id
            })
          });

          const result = await deleteResponse.json();
          console.log(`📊 Server response:`, result);

          if (result.success) {
            console.log(`✅ ${result.message}`);
            platformDeleted = true;
            toast.dismiss(loadingToast);
            toast.success(`✅ Post deleted from ${post.platform}`);
          } else {
            console.error(`❌ Server deletion failed:`, result.error);
            platformDeleted = false;
            toast.dismiss(loadingToast);
            toast.error(`❌ Failed to delete from ${post.platform}: ${result.error}`);
            return; // STOP - Don't delete from database
          }
        } catch (fetchError) {
          console.error(`💥 Server request error:`, fetchError);
          toast.dismiss(loadingToast);
          toast.error(`💥 Network error: ${fetchError.message}`);
          return; // STOP - Don't delete from database
        }
      } else {
        console.log(`ℹ️ No platform deletion needed (platform: ${post.platform}, has_token: ${!!post.access_token})`);
        platformDeleted = true;
        toast.dismiss(loadingToast);
      }

      // Step 2: Only delete from database if platform operations succeeded
          if (platformDeleted) {
            console.log(`🗑️ Proceeding with database deletion...`);
            const dbLoadingToast = toast.loading("Removing from database...");

            try {
              console.log(`🗃️ Deleting from database: post_id = ${post.post_id}`);
              
              const { error, data } = await supabase
                .from("posts")
                .delete()
                .eq("post_id", post.post_id);

              console.log(`📊 Database response:`, { error, data });

              if (error) {
                console.error(`❌ Database deletion failed:`, error);
                toast.dismiss(dbLoadingToast);
                toast.error(`❌ Failed to delete from database: ${error.message}`);
              } else {
                console.log(`✅ Successfully deleted from database`);
                toast.dismiss(dbLoadingToast);
                toast.success(`✅ Post successfully removed from database`);
                
                // Update UI state
                setPosts(prev => {
                  const updatedPosts = prev.filter(p => p.post_id !== post.post_id);
                  console.log(`🔄 Updated posts count: ${updatedPosts.length}`);
                  return updatedPosts;
                });
              }
            } catch (dbError) {
              console.error(`💥 Database error:`, dbError);
              toast.dismiss(dbLoadingToast);
              toast.error(`💥 Database error: ${dbError.message}`);
            }
          } else {
            console.log(`⏭️ Skipping database deletion (platformDeleted: ${platformDeleted})`);
            toast.error('Post deletion failed - keeping database record for reference');
          }

      console.log('🏁 Delete process completed');
    } catch (error) {
      console.error('💥 Unexpected error in delete process:', error);
      toast.dismiss();
      toast.error(`💥 Failed to delete post: ${error.message}`);
    }
  };

  function getFirstMediaUrl(mediaUrls) {
  if (!mediaUrls || !Array.isArray(mediaUrls) || mediaUrls.length === 0) return null;
  return mediaUrls[0];
}

  const truncateText = (text, maxLength = 100) => {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadgeVariant = (status) => {
    switch (status?.toLowerCase()) {
      case 'published':
        return 'default';
      case 'scheduled':
        return 'secondary';
      case 'draft':
        return 'outline';
      case 'failed':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-32" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-10" />
            <Skeleton className="h-10 w-10" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Card key={i} className="overflow-hidden">
              <Skeleton className="w-full h-48" />
              <CardContent className="p-4">
                <Skeleton className="h-4 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">All Posts</h2>
        <div className="flex gap-2">
          <Button
            variant={viewMode === 'card' ? 'default' : 'outline'}
            size="icon"
            onClick={() => setViewMode('card')}
          >
            <Grid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'outline'}
            size="icon"
            onClick={() => setViewMode('list')}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-muted-foreground mb-4">
            <Grid className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">No posts found</p>
            <p className="text-sm">Create your first post to get started</p>
          </div>
        </div>
      ) : viewMode === 'card' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {posts.map((post) => {
            const mediaUrl = getFirstMediaUrl(post.media_urls);
            const PlatformIcon = platformIcons[post.platform] || Facebook;
            
            return (
              <Card key={post.post_id} className="group overflow-hidden hover:shadow-lg transition-all duration-200">
                <div className="relative">
                  {mediaUrl ? (
                    <div className="aspect-square relative overflow-hidden">
                      <img 
                        src={mediaUrl} 
                        alt="Post" 
                        className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                      />
                      <div className="absolute top-2 left-2">
                        <div className={`${platformColors[post.platform] || 'bg-gray-500'} text-white p-1.5 rounded-full shadow-lg`}>
                          <PlatformIcon className="h-4 w-4" />
                         </div>
                      </div>
                      <div className="absolute top-2 right-2">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 bg-white/90 hover:bg-white backdrop-blur-sm rounded-full shadow-lg"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {post.platform === 'instagram' ? (
                              <DropdownMenuItem disabled className="text-muted-foreground cursor-not-allowed">
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete (Not Supported)
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem onClick={() => handleDeletePost(post)} className="text-destructive">
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  ) : (
                    <div className="aspect-square bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center relative">
                      <div className="absolute top-2 left-2">
                        <div className={`${platformColors[post.platform] || 'bg-gray-500'} text-white p-1.5 rounded-full shadow-lg`}>
                          <PlatformIcon className="h-4 w-4" />
                        </div>
                      </div>
                      <div className="absolute top-2 right-2">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 bg-white/90 hover:bg-white backdrop-blur-sm rounded-full shadow-lg"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {post.platform === 'instagram' ? (
                              <DropdownMenuItem disabled className="text-muted-foreground cursor-not-allowed">
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete (Not Supported)
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem onClick={() => handleDeletePost(post)} className="text-destructive">
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <PlatformIcon className="h-12 w-12 text-gray-400" />
                    </div>
                  )}
                </div>
                <CardContent className="p-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge variant={getStatusBadgeVariant(post.post_status)} className="text-xs">
                        {post.post_status}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(post.created_at)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 leading-relaxed">
                      {truncateText(post.content_text, 120)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="text-left p-4 font-medium text-sm">Media</th>
                <th className="text-left p-4 font-medium text-sm">Content</th>
                <th className="text-left p-4 font-medium text-sm">Platform</th>
                <th className="text-left p-4 font-medium text-sm">Status</th>
                <th className="text-left p-4 font-medium text-sm">Date</th>
                <th className="text-right p-4 font-medium text-sm">Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => {
                const mediaUrl = getFirstMediaUrl(post.media_urls);
                const PlatformIcon = platformIcons[post.platform] || Facebook;
                
                return (
                  <tr key={post.post_id} className="border-b hover:bg-gray-50">
                    <td className="p-4">
                      {mediaUrl ? (
                        <img 
                          src={mediaUrl} 
                          alt="Post" 
                          className="w-12 h-12 object-cover rounded"
                        />
                      ) : (
                        <div className={`w-12 h-12 ${platformColors[post.platform] || 'bg-gray-500'} rounded flex items-center justify-center`}>
                          <PlatformIcon className="h-6 w-6 text-white" />
                        </div>
                      )}
                    </td>
                    <td className="p-4 max-w-md">
                      <p className="text-sm line-clamp-2">
                        {truncateText(post.content_text, 150)}
                      </p>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <PlatformIcon className={`h-4 w-4 ${platformColors[post.platform]?.replace('bg-', 'text-') || 'text-gray-500'}`} />
                        <span className="text-sm capitalize">{post.platform}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <Badge variant={getStatusBadgeVariant(post.post_status)} className="text-xs">
                        {post.post_status}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <span className="text-sm text-muted-foreground">
                        {formatDate(post.created_at)}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {post.platform === 'instagram' ? (
                            <DropdownMenuItem disabled className="text-muted-foreground cursor-not-allowed">
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete (Not Supported)
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem onClick={() => handleDeletePost(post)} className="text-destructive">
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}