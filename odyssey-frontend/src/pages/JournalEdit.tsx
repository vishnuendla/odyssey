import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '@/contexts/AuthContext';
import { journalApi, MAX_FILES_PER_UPLOAD, MAX_FILE_SIZE } from '@/services/api';
import { useToast } from '@/hooks/use-toast';
import { Location } from '@/types';
import { getCoordinatesFromPlaceName, getLocationSuggestions, debounce } from '@/utils/geocoding';
import { clearDraft, draftAgeLabel, loadDraft, saveDraft } from '@/utils/drafts';

import Navbar from '@/components/layout/Navbar';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { CircleNotch as Loader2, MapPin, X, Image as ImagePlus } from '@phosphor-icons/react';
import { Icons } from '@/components/shared/Icons';

const journalSchema = z.object({
  title: z.string().min(3, { message: 'Title must be at least 3 characters.' }),
  content: z.string().min(10, { message: 'Content must be at least 10 characters.' }),
  isPublic: z.boolean().default(true),
  location: z.any().optional(),
  images: z.array(z.string()).default([]),
});

type JournalFormValues = z.infer<typeof journalSchema>;

const MAX_TAGS = 8;

/** Everything the edit form keeps in state, persisted for crash recovery. */
interface JournalDraft {
  title?: string;
  content?: string;
  isPublic?: boolean;
  location?: unknown;
  locationQuery?: string;
  tags?: string[];
}

const JournalEdit = () => {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [locationQuery, setLocationQuery] = useState('');
  const [locationSuggestions, setLocationSuggestions] = useState<Location[]>([]);
  const [isSearchingLocation, setIsSearchingLocation] = useState(false);
  const [isGeocoding, setIsGeocoding] = useState(false);
  // Autocomplete responses can arrive out of order; only the newest query wins.
  const locationRequestId = useRef(0);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const uploadedImagesRef = useRef<string[]>([]);

  // Blob previews are only valid while this page is mounted; free them so long
  // editing sessions do not keep decoded images in memory.
  useEffect(() => {
    uploadedImagesRef.current = uploadedImages;
  }, [uploadedImages]);

  useEffect(() => {
    return () => {
      uploadedImagesRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const addTag = () => {
    const value = tagInput.trim().toLowerCase();
    if (!value) return;
    if (tags.includes(value)) {
      setTagInput('');
      return;
    }
    if (tags.length >= MAX_TAGS) {
      toast({
        variant: 'destructive',
        description: `You can add up to ${MAX_TAGS} tags.`,
      });
      return;
    }
    setTags((prev) => [...prev, value]);
    setTagInput('');
  };

  const handleTagKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      addTag();
    }
  };

  const form = useForm<JournalFormValues>({
    resolver: zodResolver(journalSchema),
    defaultValues: {
      title: '',
      content: '',
      isPublic: true,
      images: [],
    },
  });

  // Draft autosave keyed per journal: a reload or crash restores the newest
  // local edits instead of silently reverting to the last saved version.
  const draftKey = id ? `journal:edit:${id}` : null;
  const [draftRestoredAt, setDraftRestoredAt] = useState<string | null>(null);
  const draftRestoredRef = useRef(false);

  const applyDraft = useCallback((values: JournalDraft) => {
    if (values.title !== undefined) {
      form.setValue('title', values.title);
    }
    if (values.content !== undefined) {
      form.setValue('content', values.content);
    }
    if (values.isPublic !== undefined) {
      form.setValue('isPublic', values.isPublic);
    }
    if (values.location !== undefined) {
      form.setValue('location', values.location);
    }
    if (values.locationQuery) {
      setLocationQuery(values.locationQuery);
    }
    if (values.tags) {
      setTags(values.tags);
    }
  }, [form]);

  useEffect(() => {
    const persist = draftKey
      ? debounce((draft: JournalDraft) => saveDraft(draftKey, draft), 800)
      : null;
    if (!persist) {
      return;
    }
    const subscription = form.watch((values, info) => {
      // Programmatic updates from the initial load must not overwrite the
      // draft with server values before the user types anything.
      if (!info || !info.type) {
        return;
      }
      persist({
        title: values.title,
        content: values.content,
        isPublic: values.isPublic,
        location: values.location,
        locationQuery,
        tags,
      });
    });
    return () => subscription.unsubscribe();
  }, [form, draftKey, locationQuery, tags]);

  useEffect(() => {
    // Check if user is authenticated
    if (!isAuthenticated) {
      toast({
        variant: "destructive",
        description: 'You must be logged in to edit a journal',
      });
      navigate('/login');
      return;
    }

    // Fetch journal data
    const fetchJournal = async () => {
      try {
        if (id) {
          const journalData = await journalApi.getJournalById(id);
          
          // Check if current user owns this journal
          if (journalData.userId !== user?.id) {
            toast({
              variant: "destructive",
              description: 'You do not have permission to edit this journal',
            });
            navigate('/journals');
            return;
          }
          
          // Set existing images
          setExistingImages(journalData.images || []);
          
          // Populate form fields individually to preserve dirty state
          form.setValue('title', journalData.title);
          form.setValue('content', journalData.content);
          form.setValue('isPublic', journalData.isPublic);
          form.setValue('location', journalData.location);
          form.setValue('images', journalData.images || []);
          setTags(journalData.tags || []);

          // Restore local autosave when it is newer than the server copy, so
          // unsaved edits from a crashed tab come back instead of vanishing.
          if (draftKey && !draftRestoredRef.current) {
            draftRestoredRef.current = true;
            const draft = loadDraft<JournalDraft>(draftKey);
            const savedAt = draft ? new Date(draft.savedAt).getTime() : 0;
            const serverUpdatedAt = new Date(journalData.updatedAt || 0).getTime();
            if (draft && savedAt > serverUpdatedAt) {
              applyDraft(draft.values);
              setDraftRestoredAt(draft.savedAt);
            }
          }
          draftRestoredRef.current = true;
        }
      } catch (error) {
        console.error('Failed to fetch journal:', error);
        toast({
          variant: "destructive",
          description: 'Failed to load journal',
        });
        navigate('/journals');
      } finally {
        setLoading(false);
      }
    };
    
    fetchJournal();
  }, [id, user?.id, isAuthenticated, navigate, toast, form, draftKey, applyDraft]);

  const handleLocationSearch = useCallback(
    debounce(async (query: string) => {
      if (!query.trim() || query.length < 3) {
        locationRequestId.current += 1;
        setLocationSuggestions([]);
        return;
      }

      const requestId = ++locationRequestId.current;
      setLocationQuery(query);
      setIsSearchingLocation(true);

      try {
        // Use the proper autocomplete function
        const suggestions = await getLocationSuggestions(query);
        if (requestId !== locationRequestId.current) {
          return;
        }
        if (suggestions && suggestions.length > 0) {
          // Convert suggestions to the Location interface format
          const locations: Location[] = suggestions.map(suggestion => ({
            name: suggestion.name,
            latitude: suggestion.latitude,
            longitude: suggestion.longitude,
            placeName: suggestion.placeName,
            country: suggestion.country,
            city: suggestion.city
          }));
          setLocationSuggestions(locations);
        } else {
          // If no suggestions found, clear the list
          setLocationSuggestions([]);
        }
      } catch (error) {
        if (requestId !== locationRequestId.current) {
          return;
        }
        console.error('Error searching for locations:', error);
        setLocationSuggestions([]);
        toast({
          variant: "destructive",
          description: 'Location search temporarily unavailable. Please try again.',
        });
      } finally {
        if (requestId === locationRequestId.current) {
          setIsSearchingLocation(false);
        }
      }
    }, 500),
    [toast]
  );

  const handleLocationSelect = (loc: Location) => {
    form.setValue('location', loc);
    setLocationQuery(loc.name);
    setLocationSuggestions([]);
  };

  // Pressing Enter geocodes the typed text. We never store a placeholder
  // location with 0,0 coordinates, which used to put journals off Africa.
  const handleLocationKeyDown = async (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') {
      return;
    }
    event.preventDefault();
    const query = locationQuery.trim();
    if (query.length < 3) {
      return;
    }

    setIsGeocoding(true);
    try {
      const coordinates = await getCoordinatesFromPlaceName(query);
      if (!coordinates) {
        toast({
          variant: 'destructive',
          description: 'Could not find that place. Pick one of the suggestions instead.',
        });
        return;
      }
      handleLocationSelect({
        name: query,
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        placeName: coordinates.placeName,
        country: coordinates.country,
        city: coordinates.city,
      });
    } finally {
      setIsGeocoding(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    // Allow choosing the same file again after removing it.
    e.target.value = '';
    if (!files || files.length === 0) return;

    const newFiles = Array.from(files);
    const slotsLeft = MAX_FILES_PER_UPLOAD - existingImages.length - uploadedFiles.length;
    if (slotsLeft <= 0) {
      toast({
        variant: 'destructive',
        description: `A journal can have at most ${MAX_FILES_PER_UPLOAD} images.`,
      });
      return;
    }
    if (newFiles.length > slotsLeft) {
      toast({
        variant: 'destructive',
        description: `You can add ${slotsLeft} more image${slotsLeft === 1 ? '' : 's'}.`,
      });
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    const tooLarge = newFiles.find((file) => file.size > MAX_FILE_SIZE);
    if (tooLarge) {
      toast({ variant: 'destructive', description: `${tooLarge.name} is larger than 5 MB.` });
      return;
    }
    const badType = newFiles.find((file) => !allowedTypes.includes(file.type));
    if (badType) {
      toast({
        variant: 'destructive',
        description: 'Only JPEG, PNG, GIF and WebP images are allowed.',
      });
      return;
    }

    setUploadedFiles((prev) => [...prev, ...newFiles]);
    const newImages = newFiles.map((file) => URL.createObjectURL(file));
    setUploadedImages((prev) => [...prev, ...newImages]);
    form.setValue('images', [...existingImages, ...uploadedImages, ...newImages]);
  };

  const handleRemoveImage = (indexToRemove: number) => {
    const removed = uploadedImages[indexToRemove];
    if (removed) {
      URL.revokeObjectURL(removed);
    }
    const updatedImages = uploadedImages.filter((_, index) => index !== indexToRemove);
    const updatedFiles = uploadedFiles.filter((_, index) => index !== indexToRemove);
    setUploadedImages(updatedImages);
    setUploadedFiles(updatedFiles);
    form.setValue('images', [...existingImages, ...updatedImages]);
  };

  const onSubmit = async (data: JournalFormValues) => {
    if (!id || !user) return;
    setSubmitting(true);
    try {
      let imageUrls: string[] = [];
      if (uploadedFiles.length > 0) {
        imageUrls = await journalApi.uploadImages(uploadedFiles);
      }

      const updatedData = {
        title: data.title,
        content: data.content,
        isPublic: data.isPublic,
        location: data.location && data.location.name
          ? {
              name: data.location.name || 'Unnamed Location',
              latitude: data.location.latitude,
              longitude: data.location.longitude,
              country: data.location.country,
              city: data.location.city,
            }
          : undefined,
        images: [...existingImages, ...imageUrls],
        tags,
      };
      await journalApi.updateJournal(id, updatedData);
      if (draftKey) {
        clearDraft(draftKey);
      }
      toast({
        description: 'Journal updated successfully',
      });
      navigate(`/journals/${id}`);
    } catch (error) {
      console.error('Failed to update journal:', error);
      toast({
        variant: "destructive",
        description: 'Failed to update journal',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 lg:py-12">
          <div className="flex flex-col items-center justify-center gap-3 min-h-[50vh]">
            <div className="route-loader" />
            <p className="text-sm text-muted-foreground">Loading your journal...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 lg:py-12">
        <div className="max-w-3xl mx-auto">
          <div className="page-head mb-8">
            <div className="page-head-body">
              <span className="eyebrow">Your journal</span>
              <h1 className="text-3xl font-semibold tracking-tight">Edit Journal</h1>
              <p className="text-muted-foreground">
                Refine the story, update the place, or swap in new photos.
              </p>
            </div>
          </div>

          {draftRestoredAt && (
            <div className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-border bg-muted/40 px-4 py-2.5 text-sm">
              <span className="text-muted-foreground">
                Unsaved draft restored — last saved {draftAgeLabel(draftRestoredAt)}.
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (draftKey) {
                    clearDraft(draftKey);
                  }
                  setDraftRestoredAt(null);
                }}
              >
                Discard
              </Button>
            </div>
          )}

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <section className="space-y-4">
                <h2 className="eyebrow">The entry</h2>
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Journal title" 
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Content</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Write about your experience..." 
                            className="min-h-[200px]"
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormItem>
                    <FormLabel>Tags</FormLabel>
                    <div className="flex gap-2">
                      <Input
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={handleTagKeyDown}
                        placeholder="Add a tag and press Enter"
                        maxLength={30}
                        disabled={submitting || tags.length >= MAX_TAGS}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={addTag}
                        disabled={submitting || !tagInput.trim() || tags.length >= MAX_TAGS}
                      >
                        Add
                      </Button>
                    </div>
                    {tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-sm text-primary"
                          >
                            #{tag}
                            <button
                              type="button"
                              onClick={() => setTags((prev) => prev.filter((value) => value !== tag))}
                              className="rounded-full hover:bg-primary/20"
                              aria-label={`Remove ${tag} tag`}
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                    <FormDescription>
                      Add up to {MAX_TAGS} tags so other travelers can discover your journal.
                    </FormDescription>
                  </FormItem>

                  <FormField
                    control={form.control}
                    name="isPublic"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={(checked) => {
                              field.onChange(checked);
                            }}
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>Make journal public</FormLabel>
                          <FormDescription>
                            Public journals will be visible to everyone
                          </FormDescription>
                        </div>
                      </FormItem>
                    )}
                  />
                </div>
              </section>

              <section className="space-y-4">
                <h2 className="eyebrow">Place</h2>
              <div className="space-y-4">
                <div className="grid gap-3">
                    <div className="relative">
                      <Input
                        placeholder="Enter a location..."
                        value={locationQuery}
                        onChange={(e) => {
                          setLocationQuery(e.target.value);
                          handleLocationSearch(e.target.value);
                        }}
                        onKeyDown={(e) => {
                          // Enter geocodes the typed text instead of storing 0,0.
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            void handleLocationKeyDown(e);
                          }
                        }}
                        disabled={submitting}
                      />
                      {(isSearchingLocation || isGeocoding) && (
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                          <Icons.spinner className="h-4 w-4 animate-spin text-muted-foreground" />
                        </div>
                      )}
                    </div>

                    {locationSuggestions.length > 0 && (
                      <div className="relative">
                        <div
                          className="absolute z-50 w-full mt-1 rounded-xl border bg-popover p-2 max-h-[220px] overflow-auto"
                          style={{ boxShadow: 'var(--shadow-pop)' }}
                        >
                          {locationSuggestions.map((loc, index) => (
                            <button
                              key={index}
                              type="button"
                              className="w-full rounded-md px-3 py-2 text-left text-sm hover:bg-secondary"
                              onClick={() => handleLocationSelect(loc)}
                            >
                              {loc.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {form.watch('location') && (
                      <div className="flex items-center justify-between gap-2 rounded-lg border bg-secondary/60 px-3 py-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <MapPin className="h-4 w-4 shrink-0 text-primary" />
                          <span className="truncate text-sm">{form.watch('location.name')}</span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            form.setValue('location', undefined);
                            setLocationQuery('');
                          }}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
              </div>
              </section>
              
              <section className="space-y-4">
                <h2 className="eyebrow">Gallery</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {/* Display existing images */}
                    {existingImages.map((image, index) => (
                      <div key={`existing-${index}`} className="relative aspect-square group">
                        <img
                          src={image}
                          alt={`Existing ${index + 1}`}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover rounded-lg"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => {
                            const updatedExistingImages = existingImages.filter((_, i) => i !== index);
                            setExistingImages(updatedExistingImages);
                            form.setValue('images', [...updatedExistingImages, ...uploadedImages]);
                          }}
                          disabled={submitting}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}

                    {/* Display newly uploaded images */}
                    {uploadedImages.map((image, index) => (
                      <div key={`new-${index}`} className="relative aspect-square group">
                        <img
                          src={image}
                          alt={`Upload ${index + 1}`}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover rounded-lg"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => handleRemoveImage(index)}
                          disabled={submitting}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}

                    {existingImages.length + uploadedFiles.length < MAX_FILES_PER_UPLOAD && (
                      <label className="aspect-square rounded-xl border-2 border-dashed flex items-center justify-center cursor-pointer hover:bg-secondary/50 transition-colors">
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/gif,image/webp"
                          multiple
                          className="hidden"
                          onChange={handleImageUpload}
                          disabled={submitting}
                        />
                        <div className="text-center p-4">
                          <ImagePlus className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                          <span className="text-sm font-medium">Add images</span>
                          <span className="mt-1 block text-xs text-muted-foreground">
                            {MAX_FILES_PER_UPLOAD - existingImages.length - uploadedFiles.length} left
                          </span>
                        </div>
                      </label>
                    )}
                  </div>
              </section>

              <div
                className="sticky bottom-4 z-10 rounded-xl border bg-card/95 p-3 backdrop-blur-sm"
                style={{ boxShadow: 'var(--shadow-pop)' }}
              >
                <div className="flex items-center justify-between gap-4 px-2">
                  <p className="text-sm text-muted-foreground">Draft saves automatically</p>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => navigate(`/journals/${id}`)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={submitting}
                      className="min-w-[10rem]"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Updating...
                        </>
                      ) : (
                        'Update Journal'
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default JournalEdit;
