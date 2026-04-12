import AuthForm from "@/components/auth/auth-form";
import AppLayout from "@/components/layout/app-layout";
import Link from "next/link";

export default function SignupPage() {
  return (
    <AppLayout>
      <div className="flex min-h-full flex-1 flex-col justify-center px-6 py-12 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-sm">
          <h2 className="mt-10 text-center text-2xl font-bold leading-9 tracking-tight">
            Create your account
          </h2>
        </div>
        <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
          <AuthForm mode="signup" />
           <p className="mt-10 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold leading-6 text-primary hover:text-primary/90">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </AppLayout>
  );
}
