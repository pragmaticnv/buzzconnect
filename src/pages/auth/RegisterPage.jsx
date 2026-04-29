import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-hot-toast';
import { supabase } from '../../lib/supabase';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

const registerSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['vendor', 'customer'])
});

export function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'vendor' ? 'vendor' : 'customer';
  
  const [loading, setLoading] = useState(false);
  
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: initialRole
    }
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            full_name: data.fullName,
            role: data.role,
            phone: data.phone || null
          }
        }
      });

      if (authError) throw authError;

      if (authData.user) {


        toast.success('Account created successfully!');
        
        if (data.role === 'vendor') {
          navigate('/onboarding/business');
        } else {
          navigate('/browse');
        }
      }
    } catch (error) {
      toast.error(error.message || 'Failed to register');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-surface p-8 rounded-2xl shadow-soft border border-border">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-bold font-heading">
              B
            </div>
            <span className="font-heading font-bold text-xl text-text">BizConnect</span>
          </Link>
          <h1 className="text-2xl font-heading font-bold">Create an Account</h1>
          <p className="text-text-muted mt-2">Join our local business ecosystem</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <label className={`cursor-pointer border rounded-xl p-4 text-center transition-all ${
              initialRole === 'customer' ? 'border-primary bg-primary/5 text-primary' : 'border-border text-text-muted hover:border-primary/50'
            }`}>
              <input type="radio" value="customer" {...register('role')} className="sr-only" />
              <span className="font-medium block">Customer</span>
              <span className="text-xs opacity-80">Explore deals</span>
            </label>
            <label className={`cursor-pointer border rounded-xl p-4 text-center transition-all ${
              initialRole === 'vendor' ? 'border-primary bg-primary/5 text-primary' : 'border-border text-text-muted hover:border-primary/50'
            }`}>
              <input type="radio" value="vendor" {...register('role')} className="sr-only" />
              <span className="font-medium block">Vendor</span>
              <span className="text-xs opacity-80">List your business</span>
            </label>
          </div>
          {errors.role && <p className="text-sm text-red-500">{errors.role.message}</p>}

          <Input 
            label="Full Name" 
            placeholder="John Doe"
            {...register('fullName')}
            error={errors.fullName?.message}
          />
          <Input 
            label="Email" 
            type="email" 
            placeholder="you@example.com"
            {...register('email')}
            error={errors.email?.message}
          />
          <Input 
            label="Phone (Optional)" 
            type="tel" 
            placeholder="+91 98765 43210"
            {...register('phone')}
            error={errors.phone?.message}
          />
          <Input 
            label="Password" 
            type="password" 
            placeholder="••••••••"
            {...register('password')}
            error={errors.password?.message}
          />
          
          <Button 
            type="submit" 
            className="w-full mt-6" 
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-text-muted">
          Already have an account?{' '}
          <Link to="/login" className="text-primary font-medium hover:underline">
            Log in
          </Link>
        </div>
      </div>
    </div>
  );
}
