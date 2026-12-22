import { useState } from 'react';
import { Text, TextInput, TouchableOpacity, View, StyleSheet } from 'react-native';
import { useApp } from './AppContext';
import { COLORS } from './theme';

export function CustomerAuthSection() {
  const { lang, login, register, customer, logout } = useApp();
  const ar = lang === 'ar';
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [identifier, setIdentifier] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const submit = async () => {
    setError('');
    setNotice('');
    if (password.length < 12) {
      setError(ar ? 'يجب أن تتكون كلمة المرور من ١٢ حرفاً على الأقل.' : 'Password must be at least 12 characters.');
      return;
    }
    if (mode === 'register' && !consent) {
      setError(ar ? 'يرجى الموافقة على الشروط.' : 'Please accept the terms.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'register') await register({ name, email, phone, password });
      else await login(identifier, password);
      setNotice(ar ? 'تم تأكيد الدخول من الخادم.' : 'Signed in with the server.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to authenticate.');
    } finally {
      setBusy(false);
    }
  };

  if (customer) {
    return (
      <View style={styles.card}>
        <Text style={styles.title}>{ar ? 'الحساب' : 'Customer account'}</Text>
        <Text style={styles.body}>{customer.name} • {customer.email}</Text>
        <Text style={styles.body}>{customer.phone}</Text>
        <TouchableOpacity style={styles.button} onPress={() => void logout().catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Unable to sign out.'))}>
          <Text style={styles.buttonText}>{ar ? 'تسجيل الخروج' : 'Sign out'}</Text>
        </TouchableOpacity>
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{mode === 'login' ? (ar ? 'تسجيل الدخول' : 'Sign in') : (ar ? 'إنشاء حساب' : 'Create account')}</Text>
      <Text style={styles.body}>{ar ? 'استخدم البريد الإلكتروني أو الهاتف وكلمة المرور.' : 'Use your email or phone and password. Membership is created automatically.'}</Text>
      {mode === 'register' ? (
        <>
          <TextInput value={name} onChangeText={setName} placeholder={ar ? 'الاسم الكامل' : 'Full name'} style={styles.input} />
          <TextInput value={email} onChangeText={setEmail} placeholder="Email" keyboardType="email-address" autoCapitalize="none" style={styles.input} />
          <TextInput value={phone} onChangeText={setPhone} placeholder={ar ? 'رقم الهاتف' : 'Phone'} keyboardType="phone-pad" style={styles.input} />
        </>
      ) : (
        <TextInput value={identifier} onChangeText={setIdentifier} placeholder={ar ? 'البريد الإلكتروني أو الهاتف' : 'Email or phone'} autoCapitalize="none" style={styles.input} />
      )}
      <TextInput value={password} onChangeText={setPassword} placeholder={ar ? 'كلمة المرور (12 حرفاً على الأقل)' : 'Password (12+ characters)'} secureTextEntry style={styles.input} />
      {mode === 'register' && (
        <TouchableOpacity onPress={() => setConsent((value) => !value)}>
          <Text style={styles.body}>{consent ? '☑' : '□'} {ar ? 'أوافق على الشروط وسياسة الخصوصية' : 'I agree to the terms and privacy notice'}</Text>
        </TouchableOpacity>
      )}
      <TouchableOpacity disabled={busy} style={[styles.button, busy && styles.disabled]} onPress={() => void submit()}>
        <Text style={styles.buttonText}>{busy ? '…' : mode === 'login' ? (ar ? 'تسجيل الدخول' : 'Sign in') : (ar ? 'إنشاء الحساب' : 'Create account')}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
        <Text style={styles.link}>{mode === 'login' ? (ar ? 'إنشاء حساب جديد' : 'Create a new account') : (ar ? 'لديك حساب؟ تسجيل الدخول' : 'Already registered? Sign in')}</Text>
      </TouchableOpacity>
      {notice ? <Text style={styles.success}>{notice}</Text> : null}
      {error ? <Text style={styles.error} accessibilityRole="alert">{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 18, gap: 12 },
  title: { color: COLORS.primary, fontSize: 18, fontWeight: '700' },
  body: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 19 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, padding: 11, color: COLORS.text, backgroundColor: '#FFF' },
  button: { backgroundColor: COLORS.action, borderRadius: 8, padding: 13, alignItems: 'center' },
  disabled: { opacity: 0.6 },
  buttonText: { color: '#FFF', fontWeight: '700' },
  link: { color: COLORS.action, textAlign: 'center', fontSize: 13, fontWeight: '600' },
  error: { color: COLORS.danger, fontSize: 12 },
  success: { color: COLORS.success, fontSize: 12 },
});
