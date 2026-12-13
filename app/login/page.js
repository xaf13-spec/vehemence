"use client";

import { useState } from "react";
import Link from "next/link";
import { login } from "./actions";
import { requestEmailLogin } from "../signup/email-actions";

export default function Login() {
  const [method, setMethod] = useState("username");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const formData = new FormData(event.currentTarget);
    try {
      if (method === "email") {
        const result = await requestEmailLogin(formData);
        if (result?.error) {
          setError(result.error);
          setLoading(false);
          return;
        }
        setEmailSent(true);
        setLoading(false);
        return;
      }
      const result = await login(formData);
      if (result?.error) {
        setError(result.error);
        setLoading(false);
        return;
      }
      window.location.href = "/";
    } catch (err) {
      console.error("Login request failed:", err);
      setError("couldn't complete the login request. please try again.");
      setLoading(false);
    }
  }

  return (
    <main className="auth-page vos-auth-page">
      <div className="auth-card vos-auth-card">
        <div className="vos-auth-brand"><span className="vos-auth-mark" aria-hidden="true">v</span><span>vehemence <small>OS</small></span></div>
        <h1>Welcome back</h1><p className="vos-auth-intro">Sign in to your workspace.</p>
        {emailSent ? <>
          <p className="auth-footer">if that email has a verified account, a sign-in link has been sent. check your inbox and spam folder.</p>
          <button type="button" className="secondary-button" onClick={() => setEmailSent(false)}>back to login</button>
        </> : <>
          <div className="auth-form auth-methods">
            <button type="button" className="vos-auth-tab" aria-pressed={method === "username"} onClick={() => { setMethod("username"); setError(""); }}>Username</button>
            <button type="button" className="vos-auth-tab" aria-pressed={method === "email"} onClick={() => { setMethod("email"); setError(""); }}>Email</button>
          </div>
          <form className="auth-form" onSubmit={handleSubmit}>
            {method === "username" ? <>
              <label>Username<input name="username" type="text" autoComplete="username" placeholder="enter your username" required /></label>
              <label>Password<input name="password" type="password" autoComplete="current-password" placeholder="enter your password" required /></label>
            </> : <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></label>}
            {error && <p className="auth-error">{error}</p>}
            <button type="submit" className="primary-button vos-auth-submit" disabled={loading}>{loading ? "please wait..." : method === "email" ? "Send sign-in link" : "Sign in"}</button>
          </form>
        </>}
        <p className="auth-footer">forgot your password? <Link href="/recover">recover account</Link></p>
        <p className="auth-footer">don't have an account? <Link href="/rules">create one</Link></p>
      </div>
    </main>
  );
}
