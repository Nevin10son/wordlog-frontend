import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { HUES } from '../lib/constants';
import { stampNumeric, todayISO } from '../lib/dates';
import { cn } from '../lib/utils';
import Spinner from '../components/ui/Spinner';
import Brand from '../components/layout/Brand';

// Not real entries — a demonstration of what one looks like when it is filed.
const SAMPLES = [
  {
    word: 'serendipity', hue: 'blue', pos: 'noun', say: "/ˌser.ənˈdɪp.ə.ti/",
    meaning: 'Finding something good by happy chance, without looking for it.',
    line: 'I went in for a dictionary and came out with a poetry book — pure serendipity.',
    from: 'A bookshop window on MG Road',
  },
  {
    word: 'petrichor', hue: 'mint', pos: 'noun', say: "/ˈpet.rɪ.kɔːr/",
    meaning: 'The pleasant smell of earth after rain.',
    line: 'The first shower of June, and the whole street smelled of petrichor.',
    from: 'A podcast about weather',
  },
  {
    word: 'wistful', hue: 'yellow', pos: 'adjective', say: "/ˈwɪst.fəl/",
    meaning: 'Quietly longing for something past, or out of reach.',
    line: 'She gave the old house one wistful look and got back in the car.',
    from: 'A novel, page 212',
  },
  {
    word: 'meander', hue: 'red', pos: 'verb', say: "/miˈæn.dər/",
    meaning: 'To wander slowly, with no particular direction.',
    line: 'We meandered through the market until it got dark.',
    from: 'A travel column',
  },
];

function Showcase() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % SAMPLES.length), 4200);
    return () => clearInterval(t);
  }, []);
  const s = SAMPLES[i];

  return (
    <div className="relative hidden flex-col justify-between p-10 lg:flex xl:p-12">
      <p className="stamp text-soft">One word a day · and where you met it</p>

      <div className="relative min-h-[26rem]">
        <AnimatePresence mode="wait">
          <motion.div
            key={s.word}
            initial={{ opacity: 0, y: 24, rotate: -1.5 }}
            animate={{ opacity: 1, y: 0, rotate: -1 }}
            exit={{ opacity: 0, y: -24, rotate: 1 }}
            transition={{ duration: 0.4 }}
            className={cn('hard-xl rounded-[26px] p-7', HUES[s.hue].fill)}
          >
            <div className="stamp flex justify-between opacity-70">
              <span>No. 0{i + 1}</span>
              <span>{stampNumeric(todayISO())}</span>
            </div>
            <p className="display mt-4 text-6xl break-words">{s.word}</p>
            <div className="mt-3.5 flex flex-wrap items-center gap-3">
              <span className="font-mono text-[15px] opacity-75">{s.say}</span>
              <span className="rounded-full border-2 border-current/40 px-2.5 py-0.5 text-[13px] font-bold">{s.pos}</span>
            </div>
            <hr className="my-5 border-0 border-t-2 border-current/20" />
            <p className="text-xl leading-tight font-extrabold">{s.meaning}</p>
            <p className="mt-4 text-[15px] leading-snug font-medium italic opacity-85">“{s.line}”</p>
            <p className="stamp mt-5 text-[10px] opacity-60">Met it in — {s.from}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-2">
        {SAMPLES.map((sample, n) => (
          <button
            key={sample.word}
            type="button"
            onClick={() => setI(n)}
            aria-label={`Show ${sample.word}`}
            className={cn(
              'h-2.5 rounded-full border-2 border-edge transition-all',
              n === i ? cn('w-8', HUES[sample.hue].dot) : 'w-2.5 bg-transparent'
            )}
          />
        ))}
      </div>
    </div>
  );
}

function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-dvh bg-linen p-2.5 sm:p-5 lg:p-7">
      <div className="sheet ruled mx-auto grid min-h-[calc(100dvh-1.25rem)] max-w-6xl overflow-hidden sm:min-h-[calc(100dvh-2.5rem)] lg:min-h-[calc(100dvh-3.5rem)] lg:grid-cols-2">
        <Showcase />
        <div className="flex items-center justify-center border-edge p-6 sm:p-10 lg:border-l-2">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
            <Brand to={null} />
            <h1 className="display mt-10 text-4xl">{title}</h1>
            <p className="mt-3 font-medium text-soft">{subtitle}</p>
            <div className="mt-8">{children}</div>
            <p className="mt-7 text-center text-[15px] font-medium text-soft">{footer}</p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function useSubmit(fn) {
  const [loading, setLoading] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fn();
    } catch (err) {
      toast.error(err.message);
      setLoading(false);
    }
  };
  return [submit, loading];
}

function Field({ id, label, ...props }) {
  return (
    <div>
      <label className="stamp mb-2 block text-soft" htmlFor={id}>
        {label}
      </label>
      <input id={id} className="field" {...props} />
    </div>
  );
}

const link = 'font-extrabold text-ink underline decoration-2 underline-offset-4 hover:text-pop-red';

export function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submit, loading] = useSubmit(() => login({ email, password }));

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Your log is where you left it."
      footer={
        <>
          New here?{' '}
          <Link to="/register" className={link}>
            Start a log
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5">
        <Field
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
          autoFocus
        />
        <Field
          id="password"
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />
        <button type="submit" className="btn-primary w-full py-3.5 text-base" disabled={loading}>
          {loading && <Spinner />}
          Log in
        </button>
      </form>
    </AuthShell>
  );
}

export function Register() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submit, loading] = useSubmit(() => register({ name, email, password }));

  return (
    <AuthShell
      title="Start your log"
      subtitle="It takes ten seconds. One word a day after that."
      footer={
        <>
          Already have one?{' '}
          <Link to="/login" className={link}>
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5">
        <Field
          id="name"
          label="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          required
          autoFocus
          maxLength={60}
        />
        <Field
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />
        <div>
          <Field
            id="password"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            minLength={6}
            required
          />
          <p className="mt-2 text-[13px] font-medium text-faint">At least 6 characters.</p>
        </div>
        <button type="submit" className="btn-primary w-full py-3.5 text-base" disabled={loading}>
          {loading && <Spinner />}
          Create my log
        </button>
      </form>
    </AuthShell>
  );
}
