import React from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import toast from "react-hot-toast";
import { Mail, ArrowLeft, KeyRound, Send } from "lucide-react";

// Local imports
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
 * Zod validation schema for Forgot Password
 */
const forgotPasswordSchema = z.object({
    email: z.string().email({ message: "Please enter a valid email address" }),
});

/**
 * ForgotPassword Component
 * Allows users to request a password reset link/instructions
 */
const ForgotPassword = () => {
    const navigate = useNavigate();

    // Initialize form
    const form = useForm({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: { email: "" },
    });

    /**
     * Handle reset request
     */
    const onSubmit = async (values) => {
        try {
            const loadToast = toast.loading("Sending reset instructions...");

            const response = await authService.forgotPassword(values.email);

            toast.dismiss(loadToast);

            if (response.success) {
                toast.success(response.message, { duration: 5000 });
                // Optionally redirect to login or show success state
            }
        } catch (error) {
            toast.error("Process failed. Please try again.");
            console.error("Forgot Password Error:", error);
        }
    };

    return (
        <div className="login-animated-bg relative min-h-screen w-full flex items-center justify-center p-4 overflow-hidden font-sans">
            {/* Background Orbs */}
            <div className="orb orb-1" />
            <div className="orb orb-2" />
            <div className="orb orb-3" />
            <div className="orb orb-4" />
            <div className="orb orb-5" />

            {/* Forgot Password Card */}
            <Card className="animate-fade-in-up relative z-10 w-full max-w-md border-none shadow-[0_25px_60px_-15px_rgba(0,0,0,0.1)] rounded-[2.5rem] bg-white px-4 py-8 md:px-10 md:py-12">
                <CardContent className="space-y-8">
                    {/* Back Button */}
                    <Link to="/login" className="inline-flex items-center text-xs font-bold text-slate-400 hover:text-[#f27405] transition-colors group">
                        <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" />
                        Back to Login
                    </Link>

                    {/* Header */}
                    <div className="space-y-3">
                        <div className="inline-flex p-3 bg-orange-50 rounded-2xl">
                            <KeyRound className="w-8 h-8 text-[#f27405]" />
                        </div>
                        <div className="space-y-1">
                            <h1 className="text-3xl font-extrabold text-[#f27405] tracking-tight">
                                Forgot Password?
                            </h1>
                            <p className="text-slate-500 font-semibold text-sm">
                                No worries, we&apos;ll send you reset instructions.
                            </p>
                        </div>
                    </div>

                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                            {/* Email Field */}
                            <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem className="space-y-2">
                                        <FormLabel className="text-slate-800 font-bold text-xs uppercase tracking-wider">Registered Email</FormLabel>
                                        <FormControl>
                                            <div className="relative">
                                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                                                <Input
                                                    placeholder="enter your email"
                                                    className="bg-white border-slate-200 focus:border-[#f27405] focus:ring-1 focus:ring-[#f27405] rounded-xl h-12 pl-12 transition-all"
                                                    {...field}
                                                />
                                            </div>
                                        </FormControl>
                                        <FormMessage className="text-xs text-red-600 font-medium" />
                                    </FormItem>
                                )}
                            />

                            {/* Submit Button */}
                            <Button
                                type="submit"
                                disabled={form.formState.isSubmitting}
                                className="w-full h-12 text-base font-bold bg-[#f27405] hover:bg-[#e06b00] text-white rounded-2xl shadow-lg shadow-orange-200 transition-all border-none py-6 flex items-center justify-center gap-2"
                            >
                                {form.formState.isSubmitting ? "Sending..." : (
                                    <>
                                        Send Instructions
                                        <Send size={18} />
                                    </>
                                )}
                            </Button>
                        </form>
                    </Form>

                    {/* Prompt to try again if no email received */}
                    <div className="text-center pt-2">
                        <p className="text-slate-400 font-medium text-xs">
                            Did not receive the email? Check your spam folder or{" "}
                            <button
                                type="button"
                                onClick={() => form.handleSubmit(onSubmit)()}
                                className="text-[#f27405] font-bold hover:underline"
                            >
                                try again
                            </button>
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default ForgotPassword;
