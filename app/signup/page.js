"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signup } from "./actions";
import { signupEmail } from "./email-actions";

export default function Signup() {
  const [rulesAccepted, setRulesAccepted] = useState(false);
  const [method, setMethod] = useState("username");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [accountCreated, setAccountCreated] = useState(false);

  useEffect(() => {
    const accepted = new URLSearchParams(window.location.search).get("rules") === "accepted";
    if (accepted) setRulesAccepted(true);
    else window.location.replace("/rules");
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const formData = new FormData(event.currentTarget);
      const result = method === "email" ? await signupEmail(formData) : await signup(formData);
      if (result?.error) {
        setAccountCreated(Boolean(result.accountCreated));
        setError(result.error);
        setLoading(false);
        return;
      }
      if (method === "email") {
        setEmailSent(true);
        setLoading(false);
        return;
      }
      window.location.href = "/";
    } catch (err) {
      console.error("Signup request failed:", err);
      setError("the signup request failed. please try again.");
      setLoading(false);
    }
  }

  return (
    <main className="auth-page vos-auth-page">
      <div className="auth-card vos-auth-card">
        <div className="vos-auth-brand"><span className="vos-auth-mark" aria-hidden="true">v</span><span>vehemence <small>OS</small></span></div>
        <h1>Create account</h1><p className="vos-auth-intro">Your workspace starts here.</p>
        {!rulesAccepted ? <p className="auth-footer">redirecting to the rules...</p> : emailSent ? <>
          <p className="auth-footer">if email sending is configured, a verification link is on its way. check your inbox and spam folder.</p>
          <p className="auth-footer"><Link href="/login">back to login</Link></p>
        </> : <>
          <div className="auth-form">
            <div className="auth-methods">
              <button type="button" disabled={loading || accountCreated} className="vos-auth-tab" aria-pressed={method === "username"} onClick={() => { setMethod("username"); setError(""); }}>Username</button>
              <button type="button" disabled={loading || accountCreated} className="vos-auth-tab" aria-pressed={method === "email"} onClick={() => { setMethod("email"); setError(""); }}>Email</button>
            </div>
          </div>
          <form className="auth-form" onSubmit={handleSubmit}>
            <input type="hidden" name="rulesAccepted" value="accepted" />
            {method === "username" ? <>
              <label>Username<input name="username" type="text" autoComplete="username" placeholder="choose a username" minLength={3} maxLength={20} required /></label>
              <label>Password<input name="password" type="password" autoComplete="new-password" placeholder="create a password" required /></label>
              <label>Confirm password<input name="confirmPassword" type="password" autoComplete="new-password" placeholder="confirm your password" required /></label>
            </> : <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></label>}
            {error && <p className="auth-error" role="alert">{error}</p>}
            {accountCreated && <p className="auth-footer"><Link href="/login">Log in to your new account</Link></p>}
            <button type="submit" className="primary-button vos-auth-submit" disabled={loading || accountCreated}>{loading ? "please wait..." : method === "email" ? "Send verification link" : "Create account"}</button>
          </form>
        </>}
        <p className="auth-footer">already have an account? <Link href="/login">log in</Link></p>
      </div>
    </main>
  );
}
