import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-hot-toast';
import { Store, MapPin, Image as ImageIcon, Users, Clock, CheckCircle2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

const CATEGORIES = ['Cafe', 'Bakery', 'Salon', 'Makeup Artist', 'Florist', 'Tutor', 'Tailor', 'Photographer', 'Gym', 'Catering'];
const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

// Validation schema for each step (partial schemas)
const step1Schema = z.object({
  name: z.string().min(2, 'Business name is required'),
  category: z.string().min(1, 'Please select a category'),
  description: z.string().min(10, 'Please provide a short description (min 10 chars)'),
});

const step2Schema = z.object({
  address: z.string().min(5, 'Address is required'),
  city: z.string().min(2, 'City is required'),
  lat: z.number(),
  lng: z.number(),
});

const step4Schema = z.object({
  collaboration_interests: z.array(z.string()).min(1, 'Select at least one interest'),
});

const step5Schema = z.object({
  working_hours: z.any(),
});

export function Onboarding() {
  const navigate = useNavigate();
  const { user, profile } = useAuthStore();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState({ logo: null, cover: null });
  const [searchQuery, setSearchQuery] = useState('');
  const [mapSuggestions, setMapSuggestions] = useState([]);
  
  const { register, handleSubmit, control, watch, setValue, formState: { errors }, trigger } = useForm({
    defaultValues: {
      name: '', category: '', description: '',
      address: '', city: '', lat: 0, lng: 0,
      collaboration_interests: [],
      working_hours: {
        monday: '9:00 AM - 6:00 PM', tuesday: '9:00 AM - 6:00 PM',
        wednesday: '9:00 AM - 6:00 PM', thursday: '9:00 AM - 6:00 PM',
        friday: '9:00 AM - 6:00 PM', saturday: 'Closed', sunday: 'Closed'
      }
    }
  });

  // Redirect if not vendor
  useEffect(() => {
    if (profile && profile.role !== 'vendor') {
      navigate('/browse');
    }
  }, [profile, navigate]);

  const steps = [
    { num: 1, title: 'Basics', icon: Store },
    { num: 2, title: 'Location', icon: MapPin },
    { num: 3, title: 'Images', icon: ImageIcon },
    { num: 4, title: 'Interests', icon: Users },
    { num: 5, title: 'Hours', icon: Clock },
  ];

  const handleNext = async () => {
    let isValid = false;
    if (currentStep === 1) isValid = await trigger(['name', 'category', 'description']);
    if (currentStep === 2) isValid = await trigger(['address', 'city', 'lat', 'lng']);
    if (currentStep === 3) isValid = true; // Images are optional for now, or we handle it manually
    if (currentStep === 4) isValid = await trigger(['collaboration_interests']);
    
    if (isValid) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrev = () => setCurrentStep(prev => prev - 1);

  const searchAddress = async (query) => {
    setSearchQuery(query);
    if (query.length < 3) {
      setMapSuggestions([]);
      return;
    }
    try {
      const res = await fetch(`https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${MAPBOX_TOKEN}&types=address,poi,place`);
      const data = await res.json();
      setMapSuggestions(data.features || []);
    } catch (err) {
      console.error(err);
    }
  };

  const selectAddress = (feature) => {
    setValue('address', feature.place_name);
    
    // Extract city if possible
    const context = feature.context || [];
    const place = context.find(c => c.id.includes('place')) || context.find(c => c.id.includes('locality'));
    if (place) setValue('city', place.text);
    else setValue('city', feature.text);

    setValue('lng', feature.center[0]);
    setValue('lat', feature.center[1]);
    
    setSearchQuery(feature.place_name);
    setMapSuggestions([]);
  };

  const handleFileChange = (e, type) => {
    if (e.target.files && e.target.files[0]) {
      setFiles(prev => ({ ...prev, [type]: e.target.files[0] }));
    }
  };

  const uploadImage = async (file, path) => {
    if (!file) return null;
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `businesses/${user.id}/${path}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('public') // Assuming you create a public bucket
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data } = supabase.storage.from('public').getPublicUrl(filePath);
    return data.publicUrl;
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const { data: { user: currentUser }, error: userError } = await supabase.auth.getUser();
      if (userError || !currentUser) throw new Error('User session not found. Please refresh the page and try again.');

      let logoUrl = null;
      let coverUrl = null;

      const uploadImageSafe = async (file, path) => {
        if (!file) return null;
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `businesses/${currentUser.id}/${path}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('public') 
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage.from('public').getPublicUrl(filePath);
        return urlData.publicUrl;
      };

      if (files.logo) logoUrl = await uploadImageSafe(files.logo, 'logo');
      if (files.cover) coverUrl = await uploadImageSafe(files.cover, 'cover');

      const { error } = await supabase
        .from('businesses')
        .insert({
          owner_id: currentUser.id,
          name: data.name,
          category: data.category,
          description: data.description,
          address: data.address,
          city: data.city,
          lat: data.lat,
          lng: data.lng,
          collaboration_interests: data.collaboration_interests,
          working_hours: data.working_hours,
          logo_url: logoUrl,
          cover_image_url: coverUrl
        });

      if (error) throw error;
      
      toast.success('Business profile created!');
      window.location.href = '/dashboard';
    } catch (error) {
      toast.error(error.message || 'Failed to save business profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-heading font-bold text-text">Set Up Your Storefront</h1>
          <p className="text-text-muted mt-2">Let's get your business on the map.</p>
        </div>

        {/* Step Indicator */}
        <div className="flex justify-between items-center mb-8 relative">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-border -z-10"></div>
          <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-primary -z-10 transition-all duration-300" style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}></div>
          
          {steps.map((step) => {
            const Icon = step.icon;
            const isActive = currentStep >= step.num;
            return (
              <div key={step.num} className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                  isActive ? 'bg-primary text-white' : 'bg-surface text-text-muted border-2 border-border'
                }`}>
                  <Icon size={20} />
                </div>
                <span className={`text-xs mt-2 font-medium ${isActive ? 'text-text' : 'text-text-muted'}`}>{step.title}</span>
              </div>
            );
          })}
        </div>

        {/* Form Container */}
        <div className="bg-surface rounded-2xl shadow-soft p-6 md:p-8 border border-border">
          <form onSubmit={handleSubmit(onSubmit)}>
            
            {/* Step 1: Basics */}
            {currentStep === 1 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                <h2 className="text-xl font-heading font-bold">Business Basics</h2>
                <Input label="Business Name" placeholder="e.g. Bella's Bakery" {...register('name')} error={errors.name?.message} />
                
                <div>
                  <label className="block text-sm font-medium text-text mb-1">Category</label>
                  <select {...register('category')} className="w-full px-4 py-2.5 rounded-lg border border-border bg-surface text-text focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary">
                    <option value="">Select a category</option>
                    {CATEGORIES.map(c => <option key={c} value={c.toLowerCase()}>{c}</option>)}
                  </select>
                  {errors.category && <p className="mt-1 text-sm text-red-500">{errors.category.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-text mb-1">Description</label>
                  <textarea {...register('description')} rows={4} placeholder="Tell us about your business..." className="w-full px-4 py-2.5 rounded-lg border border-border bg-surface text-text focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary resize-none"></textarea>
                  {errors.description && <p className="mt-1 text-sm text-red-500">{errors.description.message}</p>}
                </div>
              </div>
            )}

            {/* Step 2: Location */}
            {currentStep === 2 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                <h2 className="text-xl font-heading font-bold">Location</h2>
                
                <div className="relative">
                  <label className="block text-sm font-medium text-text mb-1">Search Address</label>
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => searchAddress(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg border border-border bg-surface text-text"
                    placeholder="Start typing your address..."
                  />
                  {mapSuggestions.length > 0 && (
                    <ul className="absolute z-10 w-full mt-1 bg-surface border border-border rounded-lg shadow-lg max-h-60 overflow-auto">
                      {mapSuggestions.map(f => (
                        <li key={f.id} onClick={() => selectAddress(f)} className="px-4 py-3 hover:bg-bg cursor-pointer text-sm">
                          {f.place_name}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <Input label="Selected Address" readOnly {...register('address')} error={errors.address?.message} className="bg-bg" />
                <Input label="City" readOnly {...register('city')} error={errors.city?.message} className="bg-bg" />
                
                {watch('lat') !== 0 && (
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-green-700">
                    <CheckCircle2 size={20} />
                    <span className="text-sm font-medium">Location confirmed via Mapbox</span>
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Images */}
            {currentStep === 3 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                <h2 className="text-xl font-heading font-bold">Branding Images</h2>
                
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Business Logo</label>
                  <div className="border-2 border-dashed border-border rounded-xl p-6 flex flex-col items-center justify-center bg-bg relative">
                    {files.logo ? (
                      <span className="text-primary font-medium">{files.logo.name}</span>
                    ) : (
                      <>
                        <ImageIcon className="text-text-muted mb-2" size={32} />
                        <span className="text-sm text-text-muted">Click to upload logo</span>
                      </>
                    )}
                    <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'logo')} className="absolute inset-0 opacity-0 w-full h-full cursor-pointer" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-text mb-2">Cover Image</label>
                  <div className="border-2 border-dashed border-border rounded-xl p-6 h-32 flex flex-col items-center justify-center bg-bg relative">
                    {files.cover ? (
                      <span className="text-primary font-medium">{files.cover.name}</span>
                    ) : (
                      <>
                        <ImageIcon className="text-text-muted mb-2" size={32} />
                        <span className="text-sm text-text-muted">Click to upload cover photo</span>
                      </>
                    )}
                    <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'cover')} className="absolute inset-0 opacity-0 w-full h-full cursor-pointer" />
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Interests */}
            {currentStep === 4 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                <h2 className="text-xl font-heading font-bold">Collaboration Interests</h2>
                <p className="text-sm text-text-muted">Select the types of businesses you'd like to partner with to create bundles.</p>
                
                <Controller
                  name="collaboration_interests"
                  control={control}
                  render={({ field }) => (
                    <div className="flex flex-wrap gap-2">
                      {CATEGORIES.map(c => {
                        const val = c.toLowerCase();
                        const isSelected = field.value.includes(val);
                        return (
                          <button
                            type="button"
                            key={c}
                            onClick={() => {
                              const newValue = isSelected 
                                ? field.value.filter(v => v !== val)
                                : [...field.value, val];
                              field.onChange(newValue);
                            }}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
                              isSelected 
                                ? 'bg-accent/20 border-accent text-accent-foreground' 
                                : 'bg-surface border-border text-text-muted hover:border-primary/50'
                            }`}
                          >
                            {c}
                          </button>
                        );
                      })}
                    </div>
                  )}
                />
                {errors.collaboration_interests && <p className="mt-1 text-sm text-red-500">{errors.collaboration_interests.message}</p>}
              </div>
            )}

            {/* Step 5: Hours */}
            {currentStep === 5 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                <h2 className="text-xl font-heading font-bold">Working Hours</h2>
                
                <div className="space-y-3">
                  {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => (
                    <div key={day} className="flex items-center gap-4">
                      <span className="w-24 text-sm font-medium capitalize text-text">{day}</span>
                      <Input {...register(`working_hours.${day}`)} className="flex-1" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Form Navigation */}
            <div className="mt-8 pt-6 border-t border-border flex justify-between items-center">
              <Button type="button" variant="ghost" onClick={handlePrev} disabled={currentStep === 1 || loading}>
                Back
              </Button>
              
              {currentStep < steps.length ? (
                <Button type="button" onClick={handleNext}>Continue</Button>
              ) : (
                <Button type="submit" disabled={loading}>
                  {loading ? 'Creating Profile...' : 'Complete Setup'}
                </Button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
