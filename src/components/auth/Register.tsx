import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import AuthShell from './AuthShell';
import Input from '../ui/Input';
import Button from '../ui/Button';

const Register = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signUp(email, password, fullName);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao registar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Criar conta"
      subtitle="Comece a estudar com a Mudondice em menos de um minuto."
      footer={<>Já tem conta? <Link to="/login" className="font-semibold text-brand-600 hover:underline">Entre</Link></>}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Nome completo" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Ex.: João Silva" autoComplete="name" required />
        <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        <Input label="Palavra-passe" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" minLength={6} hint="Mínimo de 6 caracteres." required />
        <p className="rounded-xl bg-surface-2 px-3 py-2 text-xs text-muted">
          Todas as contas são criadas como <strong className="text-fg">estudante</strong>. Contacte um administrador para obter acesso de professor.
        </p>
        {error && (
          <p role="alert" className="rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-400">{error}</p>
        )}
        <Button type="submit" loading={loading} fullWidth>Criar conta</Button>
      </form>
    </AuthShell>
  );
};

export default Register;
