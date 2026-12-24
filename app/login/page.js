import AuthForm from '../../components/AuthForm';

export const metadata = { title: 'Log in — RAFA Associates', description: 'Log in to your RAFA Associates account.' };

export default function LoginPage() {
  return <AuthForm mode="login"/>;
}
