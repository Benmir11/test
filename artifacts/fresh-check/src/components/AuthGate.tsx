import { useEffect, useState, type ReactNode, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";

type AuthGateProps = {
  children: ReactNode;
};

export function AuthGate({ children }: AuthGateProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    async function loadSession() {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        setMessage(error.message);
      }

      setSession(data.session ?? null);
      setLoading(false);
    }

    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      setSession(nextSession);
      setLoading(false);

      if (nextSession?.user) {
        await supabase.from("profiles").upsert(
          {
            id: nextSession.user.id,
            email: nextSession.user.email ?? null,
          },
          { onConflict: "id" }
        );
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  async function handleMagicLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("שלחתי לך לינק למייל. פתח אותו כדי להתחבר.");
    }

    setSending(false);
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    setSession(null);
    setMessage("התנתקת.");
  }

  if (loading) {
    return <div style={{ padding: 24, textAlign: "center" }}>טוען התחברות...</div>;
  }

  if (!session) {
    return (
      <div style={{ maxWidth: 420, margin: "40px auto", padding: 24 }}>
        <h2 style={{ marginBottom: 12 }}>התחברות</h2>
        <p style={{ marginBottom: 16 }}>הכנס מייל ונשלח לך לינק להתחברות.</p>

        <form onSubmit={handleMagicLink} style={{ display: "grid", gap: 12 }}>
          <input
            type="email"
            placeholder="name@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ padding: 12, borderRadius: 8, border: "1px solid #ccc" }}
          />

          <button
            type="submit"
            disabled={sending}
            style={{ padding: 12, borderRadius: 8, border: "none", cursor: "pointer" }}
          >
            {sending ? "שולח..." : "שלח לי Magic Link"}
          </button>
        </form>

        {message ? <p style={{ marginTop: 12, fontSize: 14 }}>{message}</p> : null}
      </div>
    );
  }

  return (
    <>
      <div style={{ padding: 12, fontSize: 14 }}>
        מחובר כ: {session.user.email}
        <button
          onClick={handleSignOut}
          style={{
            marginInlineStart: 12,
            padding: "6px 10px",
            borderRadius: 6,
            border: "1px solid #ccc",
            cursor: "pointer",
          }}
        >
          התנתק
        </button>
      </div>
      {children}
    </>
  );
}