import LoginForm from "@/components/loginForm/loginForm";
import WardSheet from "@/components/wardSheet/wardSheet";
import municipality from "@/config/municipality";

export const metadata = { title: "Staff sign in" };

export default function Login() {
  return (
    <main className="page">
      <div className="panel auth">
        <div className="auth-art">
          <div>
            <h1>{municipality.name}</h1>
            <p>Sign in to correct property records, update the tax ledger and answer enquiries.</p>
          </div>
          <WardSheet labels={false} animated={false} />
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
