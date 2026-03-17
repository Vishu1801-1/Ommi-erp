import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const { login, isAuthenticated, user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  });

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.mustChangePassword) {
        setLocation("/change-password");
      } else {
        setLocation("/");
      }
    }
  }, [isAuthenticated, user, setLocation]);

  if (isAuthenticated) return null;

  async function onSubmit(data: LoginForm) {
    setIsLoading(true);
    try {
      const result = await login(data.username, data.password);
      if (result.success) {
        toast({ title: "Welcome back!", description: "Login successful." });
        if (result.mustChangePassword) {
          setLocation("/change-password");
        } else {
          setLocation("/");
        }
      } else {
        toast({ variant: "destructive", title: "Login failed", description: result.error });
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <style>{`
        .aegis-lp-root {
          position: fixed;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background: #0a0908;
        }
        .aegis-lp-bg1 {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(circle at 20% 110%, rgba(224,120,48,.25) 0%, transparent 50%),
            radial-gradient(circle at 80% -10%, rgba(180,80,10,.15) 0%, transparent 40%),
            radial-gradient(circle at center, #141210 0%, #0a0908 100%);
          z-index: 0;
        }
        .aegis-lp-bg2 {
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at center, transparent 40%, rgba(0,0,0,.75));
          z-index: 0;
        }
        .aegis-lp-wordmark {
          position: absolute;
          top: 40px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          align-items: center;
          gap: 12px;
          z-index: 10;
          white-space: nowrap;
        }
        .aegis-lp-logo {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background: linear-gradient(135deg, #e07830, #c45e14);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          color: white;
          font-size: 14px;
          box-shadow: 0 0 15px rgba(224,120,48,.4);
          flex-shrink: 0;
          font-family: var(--font-sans);
        }
        .aegis-lp-brand {
          font-family: var(--font-heading);
          font-size: 24px;
          font-style: italic;
          letter-spacing: .02em;
          color: #e8e5de;
        }
        .aegis-lp-brand span { color: #e07830; }
        .aegis-lp-card {
          width: min(420px, calc(100vw - 32px));
          background: rgba(18,17,14,.82);
          border: 1px solid rgba(255,255,255,.08);
          border-radius: 22px;
          padding: 42px;
          backdrop-filter: blur(22px);
          -webkit-backdrop-filter: blur(22px);
          box-shadow: 0 25px 80px rgba(0,0,0,.7), inset 0 1px 0 rgba(255,255,255,.06);
          position: relative;
          z-index: 10;
        }
        @media (max-width: 480px) {
          .aegis-lp-card { padding: 28px 24px; }
          .aegis-lp-wordmark { top: 24px; }
        }
        .aegis-lp-eyebrow {
          font-size: 10px;
          letter-spacing: .14em;
          text-transform: uppercase;
          color: #e07830;
          margin-bottom: 8px;
          font-family: var(--font-sans);
        }
        .aegis-lp-title {
          font-family: var(--font-heading);
          font-size: 32px;
          font-style: italic;
          margin-bottom: 6px;
          color: #e8e5de;
          line-height: 1.15;
        }
        .aegis-lp-subtitle {
          font-size: 13px;
          color: #9b9894;
          font-family: var(--font-sans);
        }
        .aegis-lp-label {
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: .06em;
          color: #6f6d69;
          margin-bottom: 6px;
          display: block;
          font-family: var(--font-sans);
        }
        .aegis-lp-input {
          width: 100%;
          height: 46px;
          border-radius: 10px;
          border: 1px solid rgba(255,255,255,.08);
          background: rgba(255,255,255,.05);
          color: #e8e5de;
          padding: 0 14px;
          font-size: 14px;
          font-family: var(--font-sans);
          outline: none;
          transition: border-color .15s, box-shadow .15s;
          box-sizing: border-box;
        }
        .aegis-lp-input::placeholder { color: #3a3834; }
        .aegis-lp-input:focus {
          border-color: #e07830;
          box-shadow: 0 0 0 2px rgba(224,120,48,.2);
        }
        .aegis-lp-input:disabled { opacity: .5; cursor: not-allowed; }
        .aegis-lp-btn {
          width: 100%;
          height: 48px;
          border: none;
          border-radius: 12px;
          background: linear-gradient(135deg, #e07830, #c45e14);
          color: white;
          font-weight: 600;
          cursor: pointer;
          margin-top: 10px;
          box-shadow: 0 4px 18px rgba(224,100,30,.45);
          font-size: 15px;
          font-family: var(--font-sans);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: transform .15s, box-shadow .15s, opacity .15s;
        }
        .aegis-lp-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 24px rgba(224,100,30,.55);
        }
        .aegis-lp-btn:active:not(:disabled) { transform: translateY(0); }
        .aegis-lp-btn:disabled { opacity: .6; cursor: not-allowed; }
        .aegis-lp-help {
          margin-top: 20px;
          font-size: 12px;
          color: #8c8984;
          text-align: center;
          font-family: var(--font-sans);
        }
        .aegis-lp-help span { color: #e07830; }
        .aegis-lp-footer {
          margin-top: 28px;
          padding-top: 16px;
          border-top: 1px solid rgba(255,255,255,.06);
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 11px;
          color: #6b6965;
          font-family: var(--font-sans);
          gap: 8px;
        }
        .aegis-lp-status {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .aegis-lp-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #34c46a;
          box-shadow: 0 0 6px rgba(52,196,106,.8);
          flex-shrink: 0;
          animation: aegis-dot-pulse 2s ease-in-out infinite;
        }
        @keyframes aegis-dot-pulse {
          0%, 100% { box-shadow: 0 0 6px rgba(52,196,106,.8); }
          50%       { box-shadow: 0 0 10px rgba(52,196,106,1), 0 0 18px rgba(52,196,106,.4); }
        }
        .aegis-lp-err {
          font-size: 12px;
          color: #e07830;
          margin-top: 4px;
          font-family: var(--font-sans);
        }
        @keyframes aegis-spin {
          to { transform: rotate(360deg); }
        }
        .aegis-spin { animation: aegis-spin .75s linear infinite; }
      `}</style>

      <div className="aegis-lp-root">
        <div className="aegis-lp-bg1" />
        <div className="aegis-lp-bg2" />

        <div className="aegis-lp-wordmark">
          <div className="aegis-lp-logo">OF</div>
          <div className="aegis-lp-brand">
            Ommi Forge<span>.</span>
          </div>
        </div>

        <div className="aegis-lp-card">
          <div style={{ marginBottom: 28 }}>
            <div className="aegis-lp-eyebrow">Enterprise Platform</div>
            <div className="aegis-lp-title" data-testid="text-title">Sign in</div>
            <div className="aegis-lp-subtitle" data-testid="text-description">
              Access your Ommi Forge workspace
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div style={{ marginBottom: 16 }}>
              <label className="aegis-lp-label">Username</label>
              <input
                {...register("username")}
                className="aegis-lp-input"
                placeholder="Enter username"
                data-testid="input-username"
                disabled={isLoading}
                autoCapitalize="none"
                autoCorrect="off"
                autoComplete="username"
                spellCheck={false}
              />
              {errors.username && (
                <p className="aegis-lp-err">{errors.username.message}</p>
              )}
            </div>

            <div style={{ marginBottom: 4 }}>
              <label className="aegis-lp-label">Password</label>
              <input
                {...register("password")}
                type="password"
                className="aegis-lp-input"
                placeholder="Enter password"
                data-testid="input-password"
                disabled={isLoading}
                autoComplete="current-password"
              />
              {errors.password && (
                <p className="aegis-lp-err">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              data-testid="button-login"
              className="aegis-lp-btn"
            >
              {isLoading ? (
                <>
                  <svg
                    className="aegis-spin"
                    style={{ width: 16, height: 16, flexShrink: 0 }}
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,.3)" strokeWidth="3" />
                    <path
                      d="M12 2a10 10 0 0 1 10 10"
                      stroke="white"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>
                  Signing in...
                </>
              ) : (
                "Login"
              )}
            </button>
          </form>

          <div className="aegis-lp-help">
            Forgot your password?{" "}
            <span>Contact your system administrator</span>
          </div>

          <div className="aegis-lp-footer">
            <div className="aegis-lp-status">
              <div className="aegis-lp-dot" />
              All systems operational
            </div>
            <div>Ommi Forge ERP v1.0</div>
          </div>
        </div>
      </div>
    </>
  );
}
