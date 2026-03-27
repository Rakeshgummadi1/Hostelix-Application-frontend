import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import toast from "react-hot-toast";
import { Mail, Lock, Eye, EyeOff, Phone } from "lucide-react";

// Local imports
import { useAuth } from "@/context/useAuthHook";
import authService from "@/api/authService";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import "./Login.css";

/**
 * Validation Schemas
 */
const ownerSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters" }),
});

const userSchema = z.object({
  contactNumber: z
    .string()
    .min(10, { message: "Please enter a valid 10-digit mobile number" }),
});

const otpSchema = z.object({
  otp: z.string().length(6, { message: "OTP must be exactly 6 digits" }),
});

/**
 * Login Component - Differentiated for Owner and User
 */
const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState("owner");
  const [otpSent, setOtpSent] = useState(false);
  const [registeredPhone, setRegisteredPhone] = useState("");

  // Owner Form
  const ownerForm = useForm({
    resolver: zodResolver(ownerSchema),
    defaultValues: { email: "", password: "" },
  });

  // User Form (Phone Number)
  const userForm = useForm({
    resolver: zodResolver(userSchema),
    defaultValues: { contactNumber: "" },
  });

  // OTP Form
  const otpForm = useForm({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: "" },
  });

  /**
   * Handle Owner Login
   */
  const onOwnerSubmit = async (values) => {
    const loadToast = toast.loading("Signing in to Owner account...");
    try {
      const response = await authService.ownerLogin({
        email: values.email,
        password: values.password,
      });

      // Actual response shape:
      // { status: 200, message: "Login Successful", data: { role, user: { ownerName, email, ownerId } } }
      const { role, user: ownerData } = response.data;

      const userData = {
        ...ownerData,
        id: ownerData.ownerId,
        name: ownerData.ownerName,
        email: ownerData.email,
        hostelId: ownerData.hostelId || ownerData.hostel?.hostelId, // Capture if present
        role: role,
      };

      // Backend uses session — store user info and a session flag as token
      login(userData, "session");

      toast.dismiss(loadToast);
      toast.success(`Welcome back, ${userData.name}!`);
      navigate("/owner/dashboard");
    } catch (error) {
      toast.dismiss(loadToast);
      const message =
        error?.response?.data?.message ??
        error?.response?.data ??
        "Invalid owner credentials. Please try again.";
      toast.error(message);
    }
  };


  /**
   * Handle Send OTP (Step 1 for User Login)
   */
  const onSendOtp = async (values) => {
    const loadToast = toast.loading("Sending OTP...");
    try {
      await authService.sendResidentOtp(values.contactNumber);

      toast.dismiss(loadToast);
      toast.success("OTP sent successfully to your mobile number.");
      setRegisteredPhone(values.contactNumber);
      setOtpSent(true);
    } catch (error) {
      toast.dismiss(loadToast);
      const message =
        error?.response?.data?.message ?? "Failed to send OTP. Try again.";
      toast.error(message);
    }
  };

  /**
   * Handle Verify OTP & Login (Step 2 for User Login)
   */
  const onVerifyOtp = async (values) => {
    const loadToast = toast.loading("Verifying OTP...");
    try {
      const response = await authService.verifyResidentOtp({
        phoneNumber: registeredPhone,
        otp: values.otp,
      });

      // Mapping the exact JSON structure provided by the user
      const { role, user: residentInfo } = response.data;

      const userData = {
        ...residentInfo, // Store everything as requested
        id: residentInfo.residentId, // Primary lookup ID
        residentId: residentInfo.residentId, // Explicit alias
        name: residentInfo.fullName, // Legacy compatibility
        role: role || "RESIDENT",
      };

      console.log("Login: Resident Session Hydrated:", userData);
      login(userData, "session");

      toast.dismiss(loadToast);
      toast.success(`Welcome back, ${userData.fullName}!`);
      navigate("/resident/dashboard");
    } catch (error) {
      toast.dismiss(loadToast);
      const message =
        error?.response?.data?.message ?? "Invalid OTP. Please try again.";
      toast.error(message);
    }
  };

  /**
   * Go back to phone number input
   */
  const handleChangeNumber = () => {
    setOtpSent(false);
    otpForm.reset();
  };

  return (
    <div className="login-container">
      <div className="login-wrapper">
        {/* Left Panel - Animated Section */}
        <div className="login-left-panel">
          <div className="animated-background">
            <div className="gradient-orb orb-1"></div>
            <div className="gradient-orb orb-2"></div>
            <div className="gradient-orb orb-3"></div>
            <div className="wave-line wave-1"></div>
            <div className="wave-line wave-2"></div>
            <div className="wave-line wave-3"></div>
          </div>

          <div className="left-content">
            <div className="quote-section">
              <p className="quote-label">WELCOME TO</p>
              <h1 className="brand-title">Hostelix</h1>
              <p className="quote-text">
                Simplify your hostel management journey with seamless operations
              </p>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-number">500+</div>
                <div className="stat-label">PGs Listed</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">10K+</div>
                <div className="stat-label">Happy Residents</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">98%</div>
                <div className="stat-label">Satisfaction</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel - Login Form */}
        <div className="login-right-panel">
          <div className="form-container">
            <div className="brand-mark">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                <circle
                  cx="20"
                  cy="20"
                  r="18"
                  fill="url(#gradient)"
                  opacity="0.2"
                />
                <path
                  d="M20 8L28 14V26L20 32L12 26V14L20 8Z"
                  fill="url(#gradient)"
                />
                <defs>
                  <linearGradient id="gradient" x1="8" y1="8" x2="32" y2="32">
                    <stop offset="0%" stopColor="#8B5CF6" />
                    <stop offset="100%" stopColor="#A78BFA" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            <div className="form-header">
              <h2 className="form-title">Welcome Back</h2>
              <p className="form-subtitle">
                Enter your credentials to access your account
              </p>
            </div>

            {/* Tab Switcher */}
            <div className="tab-switcher">
              <button
                className={`tab-button ${activeTab === "owner" ? "active" : ""}`}
                onClick={() => setActiveTab("owner")}
              >
                Owner
              </button>
              <button
                className={`tab-button ${activeTab === "user" ? "active" : ""}`}
                onClick={() => setActiveTab("user")}
              >
                User
              </button>
              <div
                className="tab-indicator"
                style={{
                  transform:
                    activeTab === "owner"
                      ? "translateX(0)"
                      : "translateX(100%)",
                }}
              />
            </div>

            {/* Owner Login Form */}
            <div
              className={`form-content ${activeTab === "owner" ? "active" : ""}`}
            >
              <Form {...ownerForm}>
                <form
                  onSubmit={ownerForm.handleSubmit(onOwnerSubmit)}
                  className="login-form"
                >
                  <FormField
                    control={ownerForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem className="form-field">
                        <FormLabel className="field-label">Email</FormLabel>
                        <FormControl>
                          <div className="input-wrapper">
                            <Mail className="input-icon" size={20} />
                            <Input
                              placeholder="Enter your email"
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
                    control={ownerForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem className="form-field">
                        <FormLabel className="field-label">Password</FormLabel>
                        <FormControl>
                          <div className="input-wrapper">
                            <Lock className="input-icon" size={20} />
                            <Input
                              type={showPassword ? "text" : "password"}
                              placeholder="Enter your password"
                              className="form-input"
                              {...field}
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="password-toggle"
                            >
                              {showPassword ? (
                                <EyeOff size={18} />
                              ) : (
                                <Eye size={18} />
                              )}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage className="field-error" />
                      </FormItem>
                    )}
                  />

                  <div className="form-footer">
                    <label className="remember-checkbox">
                      <input type="checkbox" />
                      <span>Remember me</span>
                    </label>
                    <Link to="/forgot-password" className="forgot-link">
                      Forgot Password?
                    </Link>
                  </div>

                  <Button
                    type="submit"
                    disabled={ownerForm.formState.isSubmitting}
                    className="submit-button"
                  >
                    {ownerForm.formState.isSubmitting
                      ? "Signing in..."
                      : "Sign In"}
                  </Button>
                </form>
              </Form>
            </div>

            {/* User Login Form (Resident) */}
            <div
              className={`form-content ${activeTab === "user" ? "active" : ""}`}
            >
              {!otpSent ? (
                /* Step 1: Phone Number Input */
                <Form {...userForm}>
                  <form
                    key="phone-form-step"
                    onSubmit={userForm.handleSubmit(onSendOtp)}
                    className="login-form"
                  >
                    <FormField
                      control={userForm.control}
                      name="contactNumber"
                      render={({ field }) => (
                        <FormItem className="form-field">
                          <FormLabel className="field-label">
                            Registered Mobile Number
                          </FormLabel>
                          <FormControl>
                            <div className="input-wrapper">
                              <Phone className="input-icon" size={20} />
                              <Input
                                placeholder="Enter your 10-digit number"
                                className="form-input"
                                maxLength={10}
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormMessage className="field-error" />
                        </FormItem>
                      )}
                    />

                    <div className="info-message">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <circle
                          cx="8"
                          cy="8"
                          r="7"
                          stroke="currentColor"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M8 4V8M8 11H8.01"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </svg>
                      <span>We'll send a 6-digit verification code</span>
                    </div>

                    <Button
                      type="submit"
                      disabled={userForm.formState.isSubmitting}
                      className="submit-button"
                      style={{ marginTop: "2rem" }}
                    >
                      {userForm.formState.isSubmitting
                        ? "Sending OTP..."
                        : "Send OTP"}
                    </Button>
                  </form>
                </Form>
              ) : (
                /* Step 2: OTP Entry Input */
                <Form {...otpForm}>
                  <form
                    key="otp-form-step"
                    onSubmit={otpForm.handleSubmit(onVerifyOtp)}
                    className="login-form"
                  >
                    <FormField
                      control={otpForm.control}
                      name="otp"
                      render={({ field }) => (
                        <FormItem className="form-field">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <FormLabel className="field-label" style={{ margin: 0 }}>
                              Enter OTP
                            </FormLabel>
                            <button
                              type="button"
                              onClick={handleChangeNumber}
                              className="forgot-link"
                              style={{ background: 'none', border: 'none', padding: 0 }}
                            >
                              Change Number
                            </button>
                          </div>
                          <FormControl>
                            <div className="input-wrapper">
                              <Lock className="input-icon" size={20} />
                              <Input
                                placeholder="Enter 6-digit OTP"
                                className="form-input"
                                type="text"
                                maxLength={6}
                                style={{ letterSpacing: '4px', textAlign: 'center' }}
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormMessage className="field-error" />
                        </FormItem>
                      )}
                    />

                    <div className="info-message">
                      <span>OTP sent to +91 {registeredPhone}</span>
                    </div>

                    <Button
                      type="submit"
                      disabled={otpForm.formState.isSubmitting}
                      className="submit-button"
                      style={{ marginTop: "2rem" }}
                    >
                      {otpForm.formState.isSubmitting
                        ? "Verifying..."
                        : "Verify & Login"}
                    </Button>
                  </form>
                </Form>
              )}
            </div>

            {activeTab === "owner" && (
              <div className="signup-prompt">
                Don't have an account?{" "}
                <Link to="/register" className="signup-link">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
