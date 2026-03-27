import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import toast from "react-hot-toast";
import { Mail, Lock, Eye, EyeOff, Phone, User, ArrowLeft } from "lucide-react";

// Local imports
import authService from "@/api/authService";
import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import "./Register.css";

/**
 * Zod validation schema for Register
 */
const registerSchema = z.object({
    fullName: z.string().min(3, { message: "Name must be at least 3 characters" }),
    email: z.string().email({ message: "Please enter a valid email address" }),
    mobile: z.string().min(10, { message: "Enter a valid 10-digit mobile number" }).optional().or(z.literal("")),
    password: z.string().min(6, { message: "Password must be at least 6 characters" }),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});

/**
 * Register Component - Premium Design
 */
const Register = () => {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Initialize form
    const form = useForm({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            fullName: "",
            email: "",
            mobile: "",
            password: "",
            confirmPassword: "",
        },
    });

    /**
     * Handle registration
     */
    const onSubmit = async (values) => {
        const loadToast = toast.loading("Creating your account...");
        try {
            const data = await authService.ownerRegister({
                fullName: values.fullName,
                email: values.email,
                password: values.password,
                confirmPassword: values.confirmPassword,
            });

            toast.dismiss(loadToast);
            const successMsg =
                data?.message ?? "Registration successful! Please login.";
            toast.success(successMsg);
            navigate("/login");
        } catch (error) {
            toast.dismiss(loadToast);
            const message =
                error?.response?.data?.message ??
                error?.response?.data ??
                "Registration failed. Please try again.";
            toast.error(message);
            console.error("Register Error:", error);
        }
    };

    return (
        <div className="register-container">
            <div className="register-wrapper">
                {/* Left Panel - Animated Section */}
                <div className="register-left-panel">
                    <div className="animated-background">
                        <div className="gradient-orb orb-1"></div>
                        <div className="gradient-orb orb-2"></div>
                        <div className="gradient-orb orb-3"></div>
                        <div className="floating-shape shape-1"></div>
                        <div className="floating-shape shape-2"></div>
                        <div className="floating-shape shape-3"></div>
                        <div className="floating-shape shape-4"></div>
                    </div>

                    <div className="left-content">
                        <Link to="/login" className="back-button">
                            <ArrowLeft size={20} />
                            <span>Back to Login</span>
                        </Link>

                        <div className="welcome-section">
                            <p className="welcome-label">START YOUR JOURNEY</p>
                            <h1 className="welcome-title">Join the Hostelix Family</h1>
                            <p className="welcome-text">
                                Create your account and unlock powerful tools to manage your hostel or PG business seamlessly
                            </p>
                        </div>

                        <div className="features-list">
                            <div className="feature-item">
                                <div className="feature-icon">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                                        <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </div>
                                <div className="feature-text">
                                    <h3>Easy Setup</h3>
                                    <p>Get started in minutes with our intuitive onboarding</p>
                                </div>
                            </div>

                            <div className="feature-item">
                                <div className="feature-icon">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                                        <path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        <path d="M19.4 15C19.1277 15.6171 19.2583 16.3378 19.73 16.82L19.79 16.88C20.1656 17.2551 20.3766 17.7642 20.3766 18.295C20.3766 18.8258 20.1656 19.3349 19.79 19.71C19.4149 20.0856 18.9058 20.2966 18.375 20.2966C17.8442 20.2966 17.3351 20.0856 16.96 19.71L16.9 19.65C16.4178 19.1783 15.6971 19.0477 15.08 19.32C14.4755 19.5791 14.0826 20.1724 14.08 20.83V21C14.08 22.1046 13.1846 23 12.08 23C10.9754 23 10.08 22.1046 10.08 21V20.91C10.0642 20.2327 9.63587 19.6339 9 19.4C8.38291 19.1277 7.66219 19.2583 7.18 19.73L7.12 19.79C6.74486 20.1656 6.23582 20.3766 5.705 20.3766C5.17418 20.3766 4.66514 20.1656 4.29 19.79C3.91445 19.4149 3.70343 18.9058 3.70343 18.375C3.70343 17.8442 3.91445 17.3351 4.29 16.96L4.35 16.9C4.82167 16.4178 4.95235 15.6971 4.68 15.08C4.42093 14.4755 3.82764 14.0826 3.17 14.08H3C1.89543 14.08 1 13.1846 1 12.08C1 10.9754 1.89543 10.08 3 10.08H3.09C3.76733 10.0642 4.36613 9.63587 4.6 9C4.87235 8.38291 4.74167 7.66219 4.27 7.18L4.21 7.12C3.83445 6.74486 3.62343 6.23582 3.62343 5.705C3.62343 5.17418 3.83445 4.66514 4.21 4.29C4.58514 3.91445 5.09418 3.70343 5.625 3.70343C6.15582 3.70343 6.66486 3.91445 7.04 4.29L7.1 4.35C7.58219 4.82167 8.30291 4.95235 8.92 4.68H9C9.60447 4.42093 9.99738 3.82764 10 3.17V3C10 1.89543 10.8954 1 12 1C13.1046 1 14 1.89543 14 3V3.09C14.0026 3.74764 14.3955 4.34093 15 4.6C15.6171 4.87235 16.3378 4.74167 16.82 4.27L16.88 4.21C17.2551 3.83445 17.7642 3.62343 18.295 3.62343C18.8258 3.62343 19.3349 3.83445 19.71 4.21C20.0856 4.58514 20.2966 5.09418 20.2966 5.625C20.2966 6.15582 20.0856 6.66486 19.71 7.04L19.65 7.1C19.1783 7.58219 19.0477 8.30291 19.32 8.92V9C19.5791 9.60447 20.1724 9.99738 20.83 10H21C22.1046 10 23 10.8954 23 12C23 13.1046 22.1046 14 21 14H20.91C20.2524 14.0026 19.6591 14.3955 19.4 15Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </div>
                                <div className="feature-text">
                                    <h3>Powerful Tools</h3>
                                    <p>Complete management suite for all your needs</p>
                                </div>
                            </div>

                            <div className="feature-item">
                                <div className="feature-icon">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                                        <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        <path d="M12 16V12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        <path d="M12 8H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </div>
                                <div className="feature-text">
                                    <h3>24/7 Support</h3>
                                    <p>We're here to help whenever you need us</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Panel - Registration Form */}
                <div className="register-right-panel">
                    <div className="form-container">
                        <div className="brand-mark">
                            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                                <circle cx="20" cy="20" r="18" fill="url(#gradient)" opacity="0.2" />
                                <path d="M20 8L28 14V26L20 32L12 26V14L20 8Z" fill="url(#gradient)" />
                                <defs>
                                    <linearGradient id="gradient" x1="8" y1="8" x2="32" y2="32">
                                        <stop offset="0%" stopColor="#8B5CF6" />
                                        <stop offset="100%" stopColor="#A78BFA" />
                                    </linearGradient>
                                </defs>
                            </svg>
                        </div>

                        <div className="form-header">
                            <h2 className="form-title">Create Account</h2>
                            <p className="form-subtitle">Fill in your details to get started</p>
                        </div>

                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="register-form">
                                <div className="form-row">
                                    <FormField
                                        control={form.control}
                                        name="fullName"
                                        render={({ field }) => (
                                            <FormItem className="form-field">
                                                <FormLabel className="field-label">Full Name</FormLabel>
                                                <FormControl>
                                                    <div className="input-wrapper">
                                                        <User className="input-icon" size={20} />
                                                        <Input
                                                            placeholder="John Doe"
                                                            className="form-input"
                                                            {...field}
                                                        />
                                                    </div>
                                                </FormControl>
                                                <FormMessage className="field-error" />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="mobile"
                                        render={({ field }) => (
                                            <FormItem className="form-field">
                                                <FormLabel className="field-label">Mobile Number</FormLabel>
                                                <FormControl>
                                                    <div className="input-wrapper">
                                                        <Phone className="input-icon" size={20} />
                                                        <Input
                                                            placeholder="9876543210"
                                                            className="form-input"
                                                            {...field}
                                                        />
                                                    </div>
                                                </FormControl>
                                                <FormMessage className="field-error" />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <FormField
                                    control={form.control}
                                    name="email"
                                    render={({ field }) => (
                                        <FormItem className="form-field">
                                            <FormLabel className="field-label">Email Address</FormLabel>
                                            <FormControl>
                                                <div className="input-wrapper">
                                                    <Mail className="input-icon" size={20} />
                                                    <Input
                                                        placeholder="john@example.com"
                                                        className="form-input"
                                                        {...field}
                                                    />
                                                </div>
                                            </FormControl>
                                            <FormMessage className="field-error" />
                                        </FormItem>
                                    )}
                                />

                                <div className="form-row">
                                    <FormField
                                        control={form.control}
                                        name="password"
                                        render={({ field }) => (
                                            <FormItem className="form-field">
                                                <FormLabel className="field-label">Password</FormLabel>
                                                <FormControl>
                                                    <div className="input-wrapper">
                                                        <Lock className="input-icon" size={20} />
                                                        <Input
                                                            type={showPassword ? "text" : "password"}
                                                            placeholder="••••••••"
                                                            className="form-input"
                                                            {...field}
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => setShowPassword(!showPassword)}
                                                            className="password-toggle"
                                                        >
                                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                                        </button>
                                                    </div>
                                                </FormControl>
                                                <FormMessage className="field-error" />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="confirmPassword"
                                        render={({ field }) => (
                                            <FormItem className="form-field">
                                                <FormLabel className="field-label">Confirm Password</FormLabel>
                                                <FormControl>
                                                    <div className="input-wrapper">
                                                        <Lock className="input-icon" size={20} />
                                                        <Input
                                                            type={showConfirmPassword ? "text" : "password"}
                                                            placeholder="••••••••"
                                                            className="form-input"
                                                            {...field}
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                            className="password-toggle"
                                                        >
                                                            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                                        </button>
                                                    </div>
                                                </FormControl>
                                                <FormMessage className="field-error" />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <div className="terms-notice">
                                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                        <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
                                        <path d="M8 4V8M8 11H8.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                    </svg>
                                    <span>
                                        By creating an account, you agree to our{" "}
                                        <a href="/terms" target="_blank">Terms of Service</a>
                                        {" "}and{" "}
                                        <a href="/privacy" target="_blank">Privacy Policy</a>
                                    </span>
                                </div>

                                <Button
                                    type="submit"
                                    disabled={form.formState.isSubmitting}
                                    className="submit-button"
                                >
                                    {form.formState.isSubmitting ? "Creating Account..." : "Create Account"}
                                </Button>
                            </form>
                        </Form>

                        <div className="signup-prompt">
                            Already have an account?{" "}
                            <Link to="/login" className="signup-link">
                                Sign In
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
