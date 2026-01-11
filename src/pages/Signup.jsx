import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authService } from "@/services/auth";
import { useMutation } from "@tanstack/react-query";
import { Mail, Lock, Loader2, Eye, EyeOff, User, Phone, UserPlus, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";

export default function Signup() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    agreeToTerms: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Password validation
  const passwordRequirements = {
    minLength: formData.password.length >= 8,
    hasUpperCase: /[A-Z]/.test(formData.password),
    hasLowerCase: /[a-z]/.test(formData.password),
    hasNumber: /[0-9]/.test(formData.password),
    hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(formData.password)
  };

  const isPasswordValid = Object.values(passwordRequirements).filter(Boolean).length >= 4;
  const passwordsMatch = formData.password === formData.confirmPassword && formData.confirmPassword !== "";

  const signupMutation = useMutation({
    mutationFn: async (data) => {
      // Validation
      if (!data.full_name || !data.email || !data.password) {
        throw new Error("Please fill in all required fields");
      }

      if (!isPasswordValid) {
        throw new Error("Password does not meet requirements");
      }

      if (data.password !== data.confirmPassword) {
        throw new Error("Passwords do not match");
      }

      if (!data.agreeToTerms) {
        throw new Error("Please agree to the Terms of Service and Privacy Policy");
      }

      // Call the real registration API
      const response = await authService.register({
        name: data.full_name,
        email: data.email,
        password: data.password,
        password_confirmation: data.confirmPassword,
        phone: data.phone || null,
      });
      
      if (!response.success) {
        // Handle validation errors from backend
        if (response.errors) {
          const errorMessages = Object.values(response.errors).flat();
          throw new Error(errorMessages[0] || "Registration failed");
        }
        throw new Error(response.message || "Registration failed");
      }
      
      return response.data;
    },
    onSuccess: () => {
      setSuccess(true);
      setTimeout(() => {
        navigate("/Login");
      }, 3000);
    },
    onError: (error) => {
      setError(error.message || "Registration failed. Please try again.");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    signupMutation.mutate(formData);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <style>{`
          :root {
            --md-primary: #3F51B5;
            --md-primary-light: #C5CAE9;
            --md-text-primary: rgba(0, 0, 0, 0.87);
            --md-text-secondary: rgba(0, 0, 0, 0.54);
          }
          
          .md-elevation-4 {
            box-shadow: 0 10px 20px rgba(0,0,0,0.19), 0 6px 6px rgba(0,0,0,0.23);
          }
        `}</style>
        
        <div className="bg-white rounded-lg md-elevation-4 p-12 text-center max-w-md">
          <div 
            className="w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center"
            style={{ backgroundColor: 'var(--md-primary-light)' }}
          >
            <CheckCircle className="w-12 h-12" style={{ color: 'var(--md-primary)' }} />
          </div>
          <h2 className="text-3xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
            Account Created!
          </h2>
          <p className="text-lg mb-4" style={{ color: 'var(--md-text-secondary)' }}>
            Your account has been successfully created. Redirecting you to login...
          </p>
          <Link 
            to="/Login"
            className="font-medium hover:underline"
            style={{ color: 'var(--md-primary)' }}
          >
            Click here if not redirected
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 py-8">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap');
        
        :root {
          --md-primary: #3F51B5;
          --md-primary-dark: #303F9F;
          --md-primary-light: #C5CAE9;
          --md-secondary: #E91E63;
          --md-secondary-dark: #C2185B;
          --md-secondary-light: #F8BBD0;
          --md-text-primary: rgba(0, 0, 0, 0.87);
          --md-text-secondary: rgba(0, 0, 0, 0.54);
          --md-divider: rgba(0, 0, 0, 0.12);
        }
        
        * {
          font-family: 'Roboto', -apple-system, BlinkMacSystemFont, sans-serif;
        }
        
        .md-elevation-2 {
          box-shadow: 0 3px 6px rgba(0,0,0,0.16), 0 3px 6px rgba(0,0,0,0.23);
        }
        
        .md-elevation-4 {
          box-shadow: 0 10px 20px rgba(0,0,0,0.19), 0 6px 6px rgba(0,0,0,0.23);
        }
        
        .md-ripple {
          position: relative;
          overflow: hidden;
          transform: translate3d(0, 0, 0);
        }
        
        .md-ripple:after {
          content: "";
          display: block;
          position: absolute;
          width: 100%;
          height: 100%;
          top: 0;
          left: 0;
          pointer-events: none;
          background-image: radial-gradient(circle, #fff 10%, transparent 10.01%);
          background-repeat: no-repeat;
          background-position: 50%;
          transform: scale(10, 10);
          opacity: 0;
          transition: transform .5s, opacity 1s;
        }
        
        .md-ripple:active:after {
          transform: scale(0, 0);
          opacity: .3;
          transition: 0s;
        }
      `}</style>

      <div className="w-full max-w-md">
        {/* Logo/Brand Section */}
        <div className="text-center mb-8">
          <div 
            className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
            style={{ backgroundColor: 'var(--md-primary)' }}
          >
            <UserPlus className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
            Create Account
          </h1>
          <p className="mt-2" style={{ color: 'var(--md-text-secondary)' }}>
            Join Go Local and discover local businesses
          </p>
        </div>

        {/* Signup Card */}
        <div className="bg-white rounded-lg md-elevation-4 p-8">
          {error && (
            <div 
              className="mb-6 p-4 rounded-lg text-sm"
              style={{ 
                backgroundColor: '#FFEBEE',
                color: '#C62828',
                border: '1px solid #FFCDD2'
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Full Name */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                <User className="w-4 h-4" />
                Full Name *
              </label>
              <Input
                type="text"
                name="full_name"
                value={formData.full_name}
                onChange={handleInputChange}
                placeholder="John Doe"
                required
                className="w-full"
              />
            </div>

            {/* Email */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                <Mail className="w-4 h-4" />
                Email Address *
              </label>
              <Input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="you@example.com"
                required
                className="w-full"
              />
            </div>

            {/* Phone (Optional) */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                <Phone className="w-4 h-4" />
                Phone Number
                <span className="text-xs" style={{ color: 'var(--md-text-secondary)' }}>(optional)</span>
              </label>
              <Input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                placeholder="(555) 555-1234"
                className="w-full"
              />
            </div>

            {/* Password */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                <Lock className="w-4 h-4" />
                Password *
              </label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Create a strong password"
                  required
                  className="w-full pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--md-text-secondary)' }}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              
              {/* Password Requirements */}
              {formData.password && (
                <div className="mt-2 space-y-1">
                  <p className="text-xs" style={{ color: 'var(--md-text-secondary)' }}>Password must have at least 4 of:</p>
                  <div className="grid grid-cols-2 gap-1">
                    <span className={`text-xs flex items-center gap-1 ${passwordRequirements.minLength ? 'text-green-600' : 'text-gray-400'}`}>
                      <CheckCircle className="w-3 h-3" /> 8+ characters
                    </span>
                    <span className={`text-xs flex items-center gap-1 ${passwordRequirements.hasUpperCase ? 'text-green-600' : 'text-gray-400'}`}>
                      <CheckCircle className="w-3 h-3" /> Uppercase
                    </span>
                    <span className={`text-xs flex items-center gap-1 ${passwordRequirements.hasLowerCase ? 'text-green-600' : 'text-gray-400'}`}>
                      <CheckCircle className="w-3 h-3" /> Lowercase
                    </span>
                    <span className={`text-xs flex items-center gap-1 ${passwordRequirements.hasNumber ? 'text-green-600' : 'text-gray-400'}`}>
                      <CheckCircle className="w-3 h-3" /> Number
                    </span>
                    <span className={`text-xs flex items-center gap-1 ${passwordRequirements.hasSpecial ? 'text-green-600' : 'text-gray-400'}`}>
                      <CheckCircle className="w-3 h-3" /> Special char
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                <Lock className="w-4 h-4" />
                Confirm Password *
              </label>
              <div className="relative">
                <Input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  placeholder="Confirm your password"
                  required
                  className={`w-full pr-10 ${formData.confirmPassword && !passwordsMatch ? 'border-red-500' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--md-text-secondary)' }}
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {formData.confirmPassword && !passwordsMatch && (
                <p className="text-xs text-red-500 mt-1">Passwords do not match</p>
              )}
              {passwordsMatch && (
                <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" /> Passwords match
                </p>
              )}
            </div>

            {/* Terms Agreement */}
            <div className="flex items-start gap-2">
              <Checkbox
                id="agreeToTerms"
                checked={formData.agreeToTerms}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, agreeToTerms: checked }))}
                className="mt-0.5"
              />
              <label 
                htmlFor="agreeToTerms" 
                className="text-sm cursor-pointer"
                style={{ color: 'var(--md-text-secondary)' }}
              >
                I agree to the{" "}
                <Link 
                  to="/TermsOfService"
                  className="font-medium hover:underline"
                  style={{ color: 'var(--md-primary)' }}
                >
                  Terms of Service
                </Link>
                {" "}and{" "}
                <Link 
                  to="/PrivacyPolicy"
                  className="font-medium hover:underline"
                  style={{ color: 'var(--md-primary)' }}
                >
                  Privacy Policy
                </Link>
              </label>
            </div>

            <Button
              type="submit"
              disabled={signupMutation.isPending || !formData.agreeToTerms}
              className="w-full md-ripple md-elevation-2 py-6"
              style={{ 
                backgroundColor: 'var(--md-primary)',
                color: 'white'
              }}
            >
              {signupMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Create Account
                </>
              )}
            </Button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center">
            <div className="flex-1 border-t" style={{ borderColor: 'var(--md-divider)' }}></div>
            <span className="px-4 text-sm" style={{ color: 'var(--md-text-secondary)' }}>or</span>
            <div className="flex-1 border-t" style={{ borderColor: 'var(--md-divider)' }}></div>
          </div>

          {/* Social Signup Options */}
          <div className="space-y-3">
            <Button
              type="button"
              variant="outline"
              className="w-full py-5"
            >
              <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Sign up with Google
            </Button>

            <Button
              type="button"
              variant="outline"
              className="w-full py-5"
            >
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.604-3.369-1.341-3.369-1.341-.454-1.155-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.202 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z"/>
              </svg>
              Sign up with GitHub
            </Button>
          </div>
        </div>

        {/* Login Link */}
        <p className="text-center mt-6" style={{ color: 'var(--md-text-secondary)' }}>
          Already have an account?{" "}
          <Link 
            to="/Login"
            className="font-medium hover:underline"
            style={{ color: 'var(--md-primary)' }}
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
