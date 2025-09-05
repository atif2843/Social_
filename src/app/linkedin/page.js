'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useSupabase } from '@/context/SupabaseContext';
import { toast } from 'sonner';
import { Linkedin, Image, Video, FileText, Link2, BarChart3, Calendar, User } from 'lucide-react';

export default function LinkedInPostForm() {
  const { user, isAuthenticated } = useAuth();
  const { supabase } = useSupabase();
  
  const [postType, setPostType] = useState('text');
  const [content, setContent] = useState('');
  const [mediaFiles, setMediaFiles] = useState([]);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkTitle, setLinkTitle] = useState('');
  const [linkDescription, setLinkDescription] = useState('');
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [pollDuration, setPollDuration] = useState('3');
  const [scheduledTime, setScheduledTime] = useState('');
  const [isScheduled, setIsScheduled] = useState(false);
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user?.id) {
      fetchLinkedInAccounts();
    }
  }, [isAuthenticated, user]);

  const fetchLinkedInAccounts = async () => {
    try {
      // Fetch LinkedIn personal accounts
      const { data: accountsData, error: accountsError } = await supabase
        .from('linkedin_accounts')
        .select('id, display_name, first_name, last_name, is_primary')
        .eq('user_id', user.id);

      if (accountsError) throw accountsError;

      // Fetch LinkedIn pages (organizations)
      const { data: pagesData, error: pagesError } = await supabase
        .from('linkedin_pages')
        .select('id, name, vanity_name, logo_url, organization_id')
        .eq('user_id', user.id);

      if (pagesError) throw pagesError;

      // Combine accounts and pages into a single array
      const combinedAccounts = [];
      
      // Add personal accounts
      if (accountsData) {
        combinedAccounts.push(...accountsData.map(acc => ({
          ...acc,
          type: 'personal',
          display_label: acc.display_name || `${acc.first_name} ${acc.last_name}`,
          organization_id: null
        })));
      }

      // Add organization pages
      if (pagesData) {
        combinedAccounts.push(...pagesData.map(page => ({
          ...page,
          type: 'organization',
          display_label: page.name,
          is_primary: false
        })));
      }

      setAccounts(combinedAccounts);
      if (combinedAccounts && combinedAccounts.length > 0) {
        const primary = combinedAccounts.find(acc => acc.type === 'personal') || combinedAccounts[0];
        setSelectedAccount(`${primary.type}:${primary.id}`);
      }
    } catch (error) {
      console.error('Error fetching LinkedIn accounts:', error);
      toast.error('Failed to load LinkedIn accounts');
    }
  };

  const handleMediaUpload = (e) => {
    const files = Array.from(e.target.files);
    if (postType === 'image' && mediaFiles.length + files.length > 9) {
      toast.error('Maximum 9 images allowed');
      return;
    }
    setMediaFiles([...mediaFiles, ...files]);
  };

  const removeMediaFile = (index) => {
    setMediaFiles(mediaFiles.filter((_, i) => i !== index));
  };

  const addPollOption = () => {
    if (pollOptions.length < 4) {
      setPollOptions([...pollOptions, '']);
    }
  };

  const removePollOption = (index) => {
    if (pollOptions.length > 2) {
      setPollOptions(pollOptions.filter((_, i) => i !== index));
    }
  };

  const updatePollOption = (index, value) => {
    const newOptions = [...pollOptions];
    newOptions[index] = value;
    setPollOptions(newOptions);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedAccount) {
      toast.error('Please select a LinkedIn account or page');
      return;
    }

    // Parse the selected account type and ID
    const [accountType, accountId] = selectedAccount.split(':');

    if (postType === 'text' && !content.trim()) {
      toast.error('Please enter post content');
      return;
    }

    if (postType === 'link' && !linkUrl.trim()) {
      toast.error('Please enter a URL');
      return;
    }

    if (postType === 'poll') {
      if (!pollQuestion.trim()) {
        toast.error('Please enter poll question');
        return;
      }
      const validOptions = pollOptions.filter(opt => opt.trim());
      if (validOptions.length < 2) {
        toast.error('Please provide at least 2 poll options');
        return;
      }
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('user_id', user.id);
      formData.append('linkedin_account_id', accountId);
      formData.append('account_type', accountType);
      formData.append('post_type', postType);
      formData.append('content', content);
      formData.append('is_scheduled', isScheduled.toString());
      
      if (isScheduled && scheduledTime) {
        formData.append('scheduled_time', scheduledTime);
      }

      if (postType === 'link') {
        formData.append('link_url', linkUrl);
        formData.append('link_title', linkTitle);
        formData.append('link_description', linkDescription);
      }

      if (postType === 'poll') {
        formData.append('poll_question', pollQuestion);
        formData.append('poll_options', JSON.stringify(pollOptions.filter(opt => opt.trim())));
        formData.append('poll_duration', pollDuration);
      }

      mediaFiles.forEach((file, index) => {
        formData.append(`media_${index}`, file);
      });

      const response = await fetch('/api/linkedin/post', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (result.success) {
        toast.success(isScheduled ? 'Post scheduled successfully!' : 'Post created successfully!');
        resetForm();
      } else {
        throw new Error(result.error || 'Failed to create post');
      }
    } catch (error) {
      console.error('Error creating LinkedIn post:', error);
      toast.error(error.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setContent('');
    setMediaFiles([]);
    setLinkUrl('');
    setLinkTitle('');
    setLinkDescription('');
    setPollQuestion('');
    setPollOptions(['', '']);
    setPollDuration('3');
    setScheduledTime('');
    setIsScheduled(false);
  };

  const postTypes = [
    { id: 'text', name: 'Text Post', icon: FileText, description: 'Simple text updates with formatting' },
    { id: 'image', name: 'Image Post', icon: Image, description: 'Single or multiple images (up to 9)' },
    { id: 'video', name: 'Video Post', icon: Video, description: 'Video uploads with thumbnails' },
    { id: 'document', name: 'Document', icon: FileText, description: 'PDF and document sharing' },
    { id: 'link', name: 'Link Sharing', icon: Link2, description: 'URL previews with custom metadata' },
    { id: 'poll', name: 'Poll', icon: BarChart3, description: 'Multiple choice questions for engagement' },
  ];

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Linkedin className="w-16 h-16 mx-auto mb-4 text-blue-600" />
          <h2 className="text-2xl font-bold mb-2">LinkedIn Post Creator</h2>
          <p className="text-muted-foreground">Please log in to create LinkedIn posts</p>
        </div>
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Linkedin className="w-16 h-16 mx-auto mb-4 text-blue-600" />
          <h2 className="text-2xl font-bold mb-2">No LinkedIn Accounts</h2>
          <p className="text-muted-foreground mb-4">Please connect a LinkedIn account in settings first</p>
          <button
            onClick={() => window.location.href = '/settings'}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Go to Settings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <Linkedin className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold">Create LinkedIn Post</h1>
        </div>
        <p className="text-muted-foreground">Share updates, media, links, or create polls on LinkedIn</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <form onSubmit={handleSubmit}>
              {/* Account Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">LinkedIn Account/Page</label>
                <select
                  value={selectedAccount}
                  onChange={(e) => setSelectedAccount(e.target.value)}
                  className="w-full p-2 border rounded-lg"
                >
                  {accounts.map(account => (
                    <option key={`${account.type}:${account.id}`} value={`${account.type}:${account.id}`}>
                      {account.display_label}
                      {account.type === 'organization' ? ' (Page)' : ''}
                      {account.type === 'personal' && account.is_primary && ' (Primary)'}
                    </option>
                  ))}
                </select>
              </div>

              {/* Post Type Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-3">Post Type</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {postTypes.map(type => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setPostType(type.id)}
                      className={`p-3 rounded-lg border text-left transition-colors ${
                        postType === type.id
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <type.icon className="w-4 h-4 mb-1" />
                      <div className="text-sm font-medium">{type.name}</div>
                      <div className="text-xs text-muted-foreground">{type.description}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Content Input */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Content</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="What's on your mind?"
                  className="w-full p-3 border rounded-lg resize-none"
                  rows={4}
                  maxLength={3000}
                />
                <div className="text-right text-sm text-muted-foreground">
                  {content.length}/3000
                </div>
              </div>

              {/* Media Upload */}
              {(postType === 'image' || postType === 'video' || postType === 'document') && (
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-2">
                    {postType === 'image' ? 'Images' : postType === 'video' ? 'Video' : 'Document'}
                  </label>
                  <input
                    type="file"
                    multiple={postType === 'image'}
                    accept={postType === 'image' ? 'image/*' : postType === 'video' ? 'video/*' : '.pdf,.doc,.docx,.ppt,.pptx'}
                    onChange={handleMediaUpload}
                    className="w-full p-2 border rounded-lg"
                  />
                  {postType === 'image' && (
                    <p className="text-sm text-muted-foreground mt-1">Maximum 9 images</p>
                  )}
                  
                  {mediaFiles.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {mediaFiles.map((file, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <span className="text-sm truncate">{file.name}</span>
                          <button
                            type="button"
                            onClick={() => removeMediaFile(index)}
                            className="text-red-500 hover:text-red-700"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Link Sharing */}
              {postType === 'link' && (
                <div className="mb-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">URL</label>
                    <input
                      type="url"
                      value={linkUrl}
                      onChange={(e) => setLinkUrl(e.target.value)}
                      placeholder="https://example.com"
                      className="w-full p-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Title (Optional)</label>
                    <input
                      type="text"
                      value={linkTitle}
                      onChange={(e) => setLinkTitle(e.target.value)}
                      placeholder="Custom title for the link"
                      className="w-full p-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Description (Optional)</label>
                    <textarea
                      value={linkDescription}
                      onChange={(e) => setLinkDescription(e.target.value)}
                      placeholder="Custom description for the link"
                      className="w-full p-2 border rounded-lg resize-none"
                      rows={3}
                      maxLength={500}
                    />
                  </div>
                </div>
              )}

              {/* Poll Creation */}
              {postType === 'poll' && (
                <div className="mb-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Question</label>
                    <input
                      type="text"
                      value={pollQuestion}
                      onChange={(e) => setPollQuestion(e.target.value)}
                      placeholder="Ask a question..."
                      className="w-full p-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Options</label>
                    <div className="space-y-2">
                      {pollOptions.map((option, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={option}
                            onChange={(e) => updatePollOption(index, e.target.value)}
                            placeholder={`Option ${index + 1}`}
                            className="flex-1 p-2 border rounded-lg"
                          />
                          {pollOptions.length > 2 && (
                            <button
                              type="button"
                              onClick={() => removePollOption(index)}
                              className="text-red-500 hover:text-red-700"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                    {pollOptions.length < 4 && (
                      <button
                        type="button"
                        onClick={addPollOption}
                        className="mt-2 text-sm text-blue-600 hover:text-blue-800"
                      >
                        Add option
                      </button>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Poll Duration</label>
                    <select
                      value={pollDuration}
                      onChange={(e) => setPollDuration(e.target.value)}
                      className="w-full p-2 border rounded-lg"
                    >
                      <option value="1">1 day</option>
                      <option value="3">3 days</option>
                      <option value="7">1 week</option>
                      <option value="14">2 weeks</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Scheduling */}
              <div className="mb-6">
                <label className="flex items-center gap-2 mb-2">
                  <input
                    type="checkbox"
                    checked={isScheduled}
                    onChange={(e) => setIsScheduled(e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-sm font-medium">Schedule for later</span>
                </label>
                {isScheduled && (
                  <div className="mt-2">
                    <input
                      type="datetime-local"
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                      min={new Date().toISOString().slice(0, 16)}
                      className="w-full p-2 border rounded-lg"
                    />
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={loading || !selectedAccount}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? 'Creating...' : isScheduled ? 'Schedule Post' : 'Post Now'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Reset
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm border p-4 mb-4">
            <h3 className="font-medium mb-3">Post Preview</h3>
            <div className="border rounded-lg p-4 bg-gray-50">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <div>
                  <div className="text-sm font-medium">
                    {accounts.find(a => a.id === selectedAccount)?.display_name || 'Your Name'}
                  </div>
                  <div className="text-xs text-gray-500">
                    {isScheduled ? new Date(scheduledTime).toLocaleString() : 'Now'}
                  </div>
                </div>
              </div>
              
              <div className="text-sm whitespace-pre-wrap">
                {content || 'Your post content will appear here...'}
              </div>

              {postType === 'link' && linkUrl && (
                <div className="mt-3 p-3 border rounded-lg bg-white">
                  <div className="text-sm font-medium">{linkTitle || 'Link Title'}</div>
                  <div className="text-xs text-gray-600 mt-1">
                    {linkDescription || linkUrl}
                  </div>
                </div>
              )}

              {postType === 'poll' && pollQuestion && (
                <div className="mt-3 space-y-2">
                  <div className="text-sm font-medium">{pollQuestion}</div>
                  {pollOptions.filter(opt => opt.trim()).map((option, index) => (
                    <div key={index} className="text-sm p-2 border rounded">
                      {option}
                    </div>
                  ))}
                </div>
              )}

              {mediaFiles.length > 0 && (
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {mediaFiles.slice(0, 3).map((file, index) => (
                    <div key={index} className="aspect-square bg-gray-200 rounded flex items-center justify-center">
                      <span className="text-xs text-gray-500">{file.name.slice(0, 10)}...</span>
                    </div>
                  ))}
                  {mediaFiles.length > 3 && (
                    <div className="aspect-square bg-gray-200 rounded flex items-center justify-center">
                      <span className="text-xs text-gray-500">+{mediaFiles.length - 3}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-4">
            <h3 className="font-medium mb-3">Best Practices</h3>
            <ul className="text-sm space-y-2 text-gray-600">
              <li>• Keep posts professional and relevant</li>
              <li>• Use 3-5 hashtags for better reach</li>
              <li>• Include compelling visuals</li>
              <li>• Post during business hours (9 AM - 5 PM)</li>
              <li>• Engage with comments within 24 hours</li>
            </ul>
            
            <h4 className="font-medium mt-4 mb-2 text-sm">File Size Limits</h4>
            <ul className="text-sm space-y-1 text-gray-600">
              <li>• <span className="font-medium text-blue-600">All files:</span> Maximum 5MB (Recommended for reliable uploads)</li>
                <li>• <span className="font-medium text-blue-600">Images:</span> JPG, PNG, GIF</li>
                <li>• <span className="font-medium text-blue-600">Videos:</span> MP4, MOV</li>
                <li>• <span className="font-medium text-blue-600">Documents:</span> PDF, DOCX, XLSX, PPTX, DOC, XLS, PPT</li>
                <li>• Compress files for optimal performance and reliability</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}