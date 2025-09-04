
import React, { useState } from 'react';
// FIX: Use named imports for react-router-dom to fix module resolution issues.
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { Lock } from 'lucide-react';

const AdminLoginPage = (): React.ReactNode => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    // In a real app, this should be a secure auth flow.
    // This is a simple check for demonstration.
    if (!password) {
      setError('رمز عبور الزامی است.');
      return;
    }
    if (password === 'admin1234') {
      sessionStorage.setItem('isAdminAuthenticated', 'true');
      navigate('/admin');
    } else {
      setError('رمز عبور اشتباه است.');
    }
  };

  return (
    <div className="flex justify-center items-center py-20">
      <div className="w-full max-w-md bg-white dark:bg-black/50 border border-slate-200 dark:border-slate-700 rounded-xl p-8 shadow-lg backdrop-blur-sm">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white text-center mb-6 text-glow">ورود به پنل مدیریت</h1>
        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <Input 
              label="رمز عبور"
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={error ? 'input-invalid' : ''}
            />
            {error && <p className="error-text text-center">{error}</p>}
          </div>
          <Button type="submit" variant="primary" className="w-full">
            <Lock size={18} />
            ورود
          </Button>
        </form>
      </div>
    </div>
  );
};

export default AdminLoginPage;