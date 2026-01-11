import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authService } from "@/services/auth";
import { useMutation } from "@tanstack/react-query";
import { Mail, Lock, Loader2, Eye, EyeOff, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const loginMutation = useMutation({
    mutationFn: async (data) => {
      if (!data.email || !data.password) {
        throw new Error("Please fill in all fields");
      }
      
      // Call the real authentication API
      const response = await authService.login({
        email: data.email,
        password: data.password,
      });
      
      if (!response.success) {
        throw new Error(response.message || "Login failed");
      }
      
      return response.data;
    },
    onSuccess: (data) => {
      // Redirect to directory after successful login
      navigate("/Directory");
    },
    onError: (error) => {
      setError(error.message || "Invalid email or password");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    loginMutation.mutate(formData);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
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
            <LogIn className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
            Welcome Back
          </h1>
          <p className="mt-2" style={{ color: 'var(--md-text-secondary)' }}>
            Sign in to your Go Local account
          </p>
        </div>

        {/* Login Card */}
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

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                <Mail className="w-4 h-4" />
                Email Address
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

            <div>
              <label className="flex items-center gap-2 text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                <Lock className="w-4 h-4" />
                Password
              </label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Enter your password"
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
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="rememberMe"
                  checked={formData.rememberMe}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, rememberMe: checked }))}
                />
                <label 
                  htmlFor="rememberMe" 
                  className="text-sm cursor-pointer"
                  style={{ color: 'var(--md-text-secondary)' }}
                >
                  Remember me
                </label>
              </div>
              <Link 
                to="/ForgotPassword"
                className="text-sm font-medium hover:underline"
                style={{ color: 'var(--md-primary)' }}
              >
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              disabled={loginMutation.isPending}
              className="w-full md-ripple md-elevation-2 py-6"
              style={{ 
                backgroundColor: 'var(--md-primary)',
                color: 'white'
              }}
            >
              {loginMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4 mr-2" />
                  Sign In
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

          {/* Social Login Options */}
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
              Continue with Google
            </Button>

            <Button
              type="button"
              variant="outline"
              className="w-full py-5"
            >
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.604-3.369-1.341-3.369-1.341-.454-1.155-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.202 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z"/>
              </svg>
              Continue with GitHub
            </Button>
          </div>
        </div>

        {/* Sign Up Link */}
        <p className="text-center mt-6" style={{ color: 'var(--md-text-secondary)' }}>
          Don't have an account?{" "}
          <Link 
            to="/Signup"
            className="font-medium hover:underline"
            style={{ color: 'var(--md-primary)' }}
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
