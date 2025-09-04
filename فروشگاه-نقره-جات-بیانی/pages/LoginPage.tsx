
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const LoginPage = (): React.ReactNode => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { showToast } = useToast();

  const from = location.state?.from?.pathname || "/profile";

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!email.trim()) {
      newErrors.email = "ایمیل الزامی است.";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "فرمت ایمیل نامعتبر است.";
    }
    if (password.length < 6) {
      newErrors.password = "رمز عبور باید حداقل ۶ کاراکتر باشد.";
    }
    return newErrors;
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      login(email);
      showToast('با موفقیت وارد شدید!', 'success');
      navigate(from, { replace: true });
    }
  };

  return (
    <div className="flex justify-center items-center py-20">
      <div className="w-full max-w-md glass-panel rounded-xl p-8 shadow-lg">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white text-center mb-6 text-glow">ورود به حساب کاربری</h1>
        <form onSubmit={handleLogin} className="space-y-6" noValidate>
          <div>
            <Input 
              label="ایمیل"
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={errors.email ? 'input-invalid' : ''}
              autoComplete="email"
            />
            {errors.email && <p className="error-text">{errors.email}</p>}
          </div>
          <div>
            <Input 
              label="رمز عبور"
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={errors.password ? 'input-invalid' : ''}
              autoComplete="current-password"
            />
            {errors.password && <p className="error-text">{errors.password}</p>}
          </div>
          <Button type="submit" variant="primary" className="w-full">
            <LogIn size={18} />
            ورود
          </Button>
           <p className="text-xs text-slate-500 dark:text-slate-500 mt-4 text-center">
            (برای ورود آزمایشی از هر ایمیل و رمز عبوری می‌توانید استفاده کنید.)
          </p>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;