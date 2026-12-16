"use client";

import { useForm, type SubmitHandler } from "react-hook-form";

import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import { trpc } from "~/trpc/client";

type SignupFormValues = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export function SignupForm({ ...props }: React.ComponentProps<typeof Card>) {
  const { mutateAsync: createUserWithEmailandPassword } =
    trpc.auth.authenticateWithEmailAndPassword.useMutation();
  const {
    formState: { errors },
    getValues,
    handleSubmit,
    register,
  } = useForm<SignupFormValues>();

  const onSubmit: SubmitHandler<SignupFormValues> = async (values) => {
    console.log(values);
    const user =await createUserWithEmailandPassword({
      fullName: values.name,
      email: values.email,
      password: values.password,
    });

    console.log("User created:", user);
  };

  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle>Create an account</CardTitle>
        <CardDescription>Enter your information below to create your account</CardDescription>
      </CardHeader>
      <CardContent>
        <form noValidate onSubmit={handleSubmit(onSubmit)}>
          <FieldGroup>
            <Field data-invalid={!!errors.name}>
              <FieldLabel htmlFor="name">Full Name</FieldLabel>
              <Input
                id="name"
                type="text"
                placeholder="John Doe"
                required
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "name-error" : undefined}
                {...register("name", { required: "Full name is required." })}
              />
              <FieldError id="name-error" errors={[errors.name]} />
            </Field>
            <Field data-invalid={!!errors.email}>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                required
                aria-invalid={!!errors.email}
                aria-describedby={
                  errors.email ? "email-description email-error" : "email-description"
                }
                {...register("email", {
                  required: "Email is required.",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Enter a valid email address.",
                  },
                })}
              />

              <FieldError id="email-error" errors={[errors.email]} />
            </Field>
            <Field data-invalid={!!errors.password}>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input
                id="password"
                type="password"
                required
                aria-invalid={!!errors.password}
                aria-describedby={
                  errors.password ? "password-description password-error" : "password-description"
                }
                {...register("password", {
                  required: "Password is required.",
                  minLength: {
                    value: 8,
                    message: "Password must be at least 8 characters long.",
                  },
                })}
              />
              <FieldDescription id="password-description">
                Must be at least 8 characters long.
              </FieldDescription>
              <FieldError id="password-error" errors={[errors.password]} />
            </Field>
            <Field data-invalid={!!errors.confirmPassword}>
              <FieldLabel htmlFor="confirm-password">Confirm Password</FieldLabel>
              <Input
                id="confirm-password"
                type="password"
                required
                aria-invalid={!!errors.confirmPassword}
                aria-describedby={
                  errors.confirmPassword
                    ? "confirm-password-description confirm-password-error"
                    : "confirm-password-description"
                }
                {...register("confirmPassword", {
                  required: "Please confirm your password.",
                  validate: (value) => value === getValues("password") || "Passwords do not match.",
                })}
              />
              <FieldDescription id="confirm-password-description">
                Please confirm your password.
              </FieldDescription>
              <FieldError id="confirm-password-error" errors={[errors.confirmPassword]} />
            </Field>
            <FieldGroup>
              <Field>
                <Button type="submit">Create Account</Button>
                <Button variant="outline" type="button">
                  Sign up with Google
                </Button>
                <FieldDescription className="px-6 text-center">
                  Already have an account? <a href="#">Sign in</a>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
