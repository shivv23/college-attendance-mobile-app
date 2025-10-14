import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Alert, AlertDescription } from '../ui/alert';
import { Bluetooth } from 'lucide-react';

export function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-slate-950 dark:via-blue-950 dark:to-purple-950 p-4 animate-fade-in">
      <div className="w-full max-w-md space-y-4">
        {/* Hero Section */}
        <div className="text-center animate-slide-in-bottom">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-lg shadow-blue-600/50 animate-pulse">
            <Bluetooth className="size-8 text-white" />
          </div>
          <h1 className="mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            AttendCo
          </h1>
          <p className="text-muted-foreground">
            BLE-powered attendance with cryptographic verification
          </p>
        </div>

        {/* Login Card */}
        <Card className="w-full card-hover glass">
        <CardHeader className="space-y-1 text-center">
          <CardTitle>Login</CardTitle>
          <CardDescription>
            Enter your credentials or use a demo account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="student@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Logging in...' : 'Login'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Demo Section */}
      <Card className="w-full">
        <CardContent className="pt-6">
          <div className="space-y-3">
            <div className="rounded-lg bg-blue-50 p-3 text-center">
              <p className="text-sm">
                <strong>Demo:</strong> Open two windows to test
              </p>
              <p className="text-muted-foreground text-xs">
                One as instructor, one as student
              </p>
            </div>
            <p className="text-muted-foreground text-center text-sm">Quick Login:</p>
            <div className="grid gap-2 text-sm">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setEmail('student@university.edu');
                  setPassword('demo');
                }}
              >
                👨‍🎓 Student Account
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setEmail('instructor@university.edu');
                  setPassword('demo');
                }}
              >
                👨‍🏫 Instructor Account
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setEmail('admin@university.edu');
                  setPassword('demo');
                }}
              >
                👑 Admin Account
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Footer */}
      <div className="text-center text-muted-foreground text-sm">
        <p>🔐 Secure • 📱 Offline-First • ⚡ Real-Time</p>
      </div>
      </div>
    </div>
  );
}
