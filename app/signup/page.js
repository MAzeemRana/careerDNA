import AuthForm from '../../components/AuthForm';

export const metadata = { title: 'Create account — RAFA Associates', description: 'Create a RAFA Associates account to save jobs and explore your next career move.' };

export default function SignupPage() {
  return <AuthForm mode="signup"/>;
}
