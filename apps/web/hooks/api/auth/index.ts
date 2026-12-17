import { trpc } from "~/trpc/client";

export const useSignUp = () => {
  const {
    mutateAsync: signupWithEmailAndPasswordAsync,
    mutate: signupWithEmailAndPassword,
    error,
    isSuccess,
    status,
    isIdle,
    isError,
    failureCount,
    isPending,
  } = trpc.auth.createUserWithEmailAndPassword.useMutation();

  return {
    signupWithEmailAndPasswordAsync,
    signupWithEmailAndPassword,
    error,
    isSuccess,
    status,
    isIdle,
    isError,
    failureCount,
    isPending,
  };
};
export const useLogIn = () => {
  const {
    mutateAsync: signinWithEmailAndPasswordAsync,
    mutate: signinWithEmailAndPassword,
    error,
    isSuccess,
    status,
    isIdle,
    isError,
    failureCount,
    isPending,
  } = trpc.auth.signinWithEmailAndPassword.useMutation();

  return {
    signinWithEmailAndPasswordAsync,
    signinWithEmailAndPassword,
    error,
    isSuccess,
    status,
    isIdle,
    isError,
    failureCount,
    isPending,
  };
};
