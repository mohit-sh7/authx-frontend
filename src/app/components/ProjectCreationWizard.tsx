import { useState, useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { 
  ChevronRight, 
  ChevronLeft, 
  Layout, 
  Palette, 
  Globe, 
  Eye, 
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { Chrome, Github } from 'lucide-react-0.487.0';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Tabs, TabsList, TabsTrigger } from './ui/tabs';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Badge } from './ui/badge';
import { DialogContent, DialogDescription, DialogTitle } from './ui/dialog';

type DesignType = 'glass' | 'minimal' | 'split' | 'gradient';

interface ProjectWizardProps {
  onClose: () => void;
  onConfirm: (data: any) => void;
}

export function ProjectCreationWizard({ onClose, onConfirm }: ProjectWizardProps) {
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const reduceMotion = useReducedMotion();
  const [projectName, setProjectName] = useState('');
  const [designType, setDesignType] = useState<DesignType>('glass');
  const [primaryColor, setPrimaryColor] = useState('#6366f1');
  const [socials, setSocials] = useState({ github: true, google: true });
  const [loginMode, setLoginMode] = useState<'signin' | 'signup'>('signin');

  const steps = [
    { id: 1, title: 'Basics', icon: Globe },
    { id: 2, title: 'Design', icon: Palette },
    { id: 3, title: 'Providers', icon: Github },
  ];

  const handleNext = () => { setDirection(1); setStep(s => Math.min(s + 1, 3)); };
  const handleBack = () => { setDirection(-1); setStep(s => Math.max(s - 1, 1)); };
  const stepMotion = {
    initial: reduceMotion ? false as const : { opacity: .65, x: 10 * direction },
    animate: { opacity: 1, x: 0 },
    transition: { duration: reduceMotion ? 0 : .23, ease: 'easeOut' as const },
  };

  const handleFinish = () => {
    onConfirm({
      name: projectName,
      designType,
      primaryColor,
      socials,
      environment: 'development'
    });
  };

  return (
    <DialogContent className="max-h-[90dvh] max-w-[calc(100%-2rem)] gap-0 overflow-y-auto rounded-xl bg-card p-0 motion-reduce:animate-none sm:max-w-[calc(100%-2rem)] lg:max-w-5xl lg:grid-cols-2 [&>button:last-child]:grid [&>button:last-child]:size-11 [&>button:last-child]:place-items-center">
        {/* Left: Configuration */}
        <div className="flex min-w-0 flex-col lg:border-r">
          <div className="border-b p-4 pr-16 sm:p-6 sm:pr-16">
            <div>
              <DialogTitle className="font-display text-xl font-extrabold">New project</DialogTitle>
              <DialogDescription className="mt-1">Configure your app’s sign-in experience.</DialogDescription>
            </div>
          </div>

          <div className="flex-1 p-4 sm:p-6">
            {/* Progress */}
            <ol className="mb-5 grid grid-cols-3 gap-2" aria-label="Project setup steps">
              {steps.map((s) => (
                <li key={s.id} aria-current={step === s.id ? 'step' : undefined} className="min-w-0">
                  <div aria-hidden="true" className={`mb-2 h-1 rounded-full transition-colors motion-reduce:transition-none ${step >= s.id ? 'bg-signal' : 'bg-border'}`} />
                  <div className="flex flex-wrap items-center gap-1.5">
                  <div aria-hidden="true" className={`grid size-6 shrink-0 place-items-center rounded font-mono text-sm font-semibold ${
                    step === s.id 
                      ? 'bg-brand-action text-brand-action-ink'
                      : step > s.id 
                        ? 'bg-signal-soft text-signal'
                        : 'border bg-background text-muted-foreground'
                  }`}>
                    {step > s.id ? <CheckCircle2 className="w-4 h-4" /> : s.id}
                  </div>
                  <span className={`text-sm font-medium ${step === s.id ? 'text-signal' : 'text-muted-foreground'}`}>
                    {s.title}
                  </span>
                  </div>
                </li>
              ))}
            </ol>

              {step === 1 && (
                <motion.div 
                  key="step1"
                  {...stepMotion}
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <Label htmlFor="proj-name">Project Name</Label>
                    <Input 
                      id="proj-name" 
                      placeholder="Acme Cloud Dashboard" 
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      className="text-lg py-6"
                    />
                    <p className="text-xs text-neutral-500 italic">This will be displayed on the login page</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <CardOption 
                      title="Development" 
                      description="Sandbox for testing" 
                      selected 
                    />
                    <CardOption 
                      title="Production" 
                      description="Live user auth" 
                      disabled
                    />
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div 
                  key="step2"
                  {...stepMotion}
                  className="space-y-6"
                >
                  <div className="space-y-3">
                    <Label>Template Design</Label>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { id: 'glass', label: 'Glassmorphic', icon: Layout },
                        { id: 'minimal', label: 'Ultra Minimal', icon: Sparkles },
                        { id: 'split', label: 'Split Screen', icon: Layout },
                        { id: 'gradient', label: 'Gradient Glow', icon: Palette },
                      ].map((t) => (
                        <button
                          key={t.id}
                          onClick={() => setDesignType(t.id as DesignType)}
                          className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                            designType === t.id 
                            ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/20' 
                            : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300'
                          }`}
                        >
                          <t.icon className={`w-5 h-5 ${designType === t.id ? 'text-indigo-600' : 'text-neutral-500'}`} />
                          <span className="font-medium text-sm">{t.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label>Brand Color</Label>
                    <div className="flex items-center gap-4">
                      <div className="flex gap-2">
                        {['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#8b5cf6'].map(color => (
                          <button
                            key={color}
                            onClick={() => setPrimaryColor(color)}
                            className={`w-8 h-8 rounded-full border-2 transition-all ${
                              primaryColor === color ? 'border-neutral-900 scale-110 shadow-lg' : 'border-transparent'
                            }`}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                      <Input 
                        type="color" 
                        value={primaryColor} 
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="w-12 h-10 p-1 cursor-pointer"
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div 
                  key="step3"
                  {...stepMotion}
                  className="space-y-6"
                >
                  <div className="space-y-4">
                    <Label>Social Login Providers</Label>
                    <div className="space-y-3">
                      <SocialToggle 
                        icon={<Github className="w-5 h-5" />}
                        label="GitHub"
                        active={socials.github}
                        onToggle={() => setSocials(s => ({ ...s, github: !s.github }))}
                      />
                      <SocialToggle 
                        icon={<Chrome className="w-5 h-5 text-blue-500" />}
                        label="Google"
                        active={socials.google}
                        onToggle={() => setSocials(s => ({ ...s, google: !s.google }))}
                      />
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-dashed border-neutral-300 dark:border-neutral-700">
                    <p className="text-sm text-neutral-500">
                      More providers like Twitter, Discord, and Slack will be available in the Project Settings after creation.
                    </p>
                  </div>
                </motion.div>
              )}
          </div>

          <div className="flex items-center justify-between gap-2 border-t p-4 sm:p-6">
            <Button className="min-h-11" variant="outline" onClick={step === 1 ? onClose : handleBack}>
              {step === 1 ? 'Cancel' : <><ChevronLeft className="w-4 h-4 mr-2" /> Back</>}
            </Button>
            <Button 
              className="min-h-11 rounded-xl bg-brand-action text-brand-action-ink hover:bg-brand-action/90"
              onClick={step === 3 ? handleFinish : handleNext}
              disabled={step === 1 && !projectName}
            >
              {step === 3 ? 'Create Project' : <>Next <ChevronRight className="w-4 h-4 ml-2" /></>}
            </Button>
          </div>
        </div>

        {/* Right: Live Preview */}
        <div className="flex min-w-0 flex-col border-t bg-background p-4 sm:p-6 lg:border-t-0 lg:pt-20">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Eye className="size-4 text-signal" />
              <span className="font-mono text-sm text-muted-foreground">Live preview</span>
            </div>
            <Tabs value={loginMode} onValueChange={(v) => setLoginMode(v as 'signin' | 'signup')}>
              <TabsList aria-label="Preview screen" className="h-auto border bg-card">
                <TabsTrigger value="signin" className="min-h-11 px-3 text-sm">Sign in</TabsTrigger>
                <TabsTrigger value="signup" className="min-h-11 px-3 text-sm">Sign up</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="flex-1 flex items-center justify-center relative group">
            {/* The actual preview frame */}
            <div className="relative h-[460px] w-full max-w-[400px] overflow-auto rounded-lg border bg-card">
              <div key={`${designType}-${loginMode}`} className="h-full motion-safe:animate-console-fade">
              <LoginPreviewContent 
                projectName={projectName || 'Your App'} 
                designType={designType} 
                primaryColor={primaryColor} 
                socials={socials}
                mode={loginMode}
              />
              </div>
            </div>
          </div>
          
          <p className="mt-3 text-center text-sm text-muted-foreground">Preview only. No sign-in requests are sent.</p>
        </div>
    </DialogContent>
  );
}

function SocialToggle({ icon, label, active, onToggle }: { icon: React.ReactNode, label: string, active: boolean, onToggle: () => void }) {
  return (
    <div className="flex items-center justify-between p-3 rounded-xl border border-neutral-200 dark:border-neutral-800">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center">
          {icon}
        </div>
        <span className="font-medium">{label}</span>
      </div>
      <Switch aria-label={`Enable ${label} sign-in`} checked={active} onCheckedChange={onToggle} />
    </div>
  );
}

function CardOption({ title, description, selected, disabled }: { title: string, description: string, selected?: boolean, disabled?: boolean }) {
  return (
    <div className={`p-4 rounded-xl border-2 transition-all ${
      selected 
        ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/20' 
        : 'border-neutral-200 dark:border-neutral-800'
    } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
      <div className="font-bold text-sm">{title}</div>
      <div className="text-xs text-neutral-500 mt-1">{description}</div>
    </div>
  );
}

function LoginPreviewContent({ projectName, designType, primaryColor, socials, mode }: { 
  projectName: string, 
  designType: DesignType, 
  primaryColor: string, 
  socials: { github: boolean, google: boolean },
  mode: 'signin' | 'signup'
}) {
  const bgImage = "https://images.unsplash.com/photo-1639493115941-a70fcef4f715?auto=format&fit=crop&q=80&w=800";

  if (designType === 'split') {
    return (
      <div className="h-full flex">
        <div className="hidden sm:block w-1/3 h-full bg-cover bg-center" style={{ backgroundImage: `url(${bgImage})` }}>
          <div className="w-full h-full bg-black/20 backdrop-blur-[2px]" />
        </div>
        <div className="flex-1 p-6 flex flex-col justify-center bg-white dark:bg-neutral-900">
          <PreviewForm projectName={projectName} primaryColor={primaryColor} socials={socials} mode={mode} />
        </div>
      </div>
    );
  }

  if (designType === 'gradient') {
    return (
      <div className="h-full relative overflow-hidden flex items-center justify-center p-6">
        <div className="absolute inset-0 bg-neutral-950" />
        <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] rounded-full blur-[100px] opacity-20" style={{ backgroundColor: primaryColor }} />
        <div className="absolute bottom-[-20%] right-[-20%] w-[80%] h-[80%] rounded-full blur-[100px] opacity-20" style={{ backgroundColor: primaryColor }} />
        <div className="relative w-full z-10 p-8 rounded-2xl bg-black/40 backdrop-blur-xl border border-white/10">
          <PreviewForm projectName={projectName} primaryColor={primaryColor} socials={socials} mode={mode} dark />
        </div>
      </div>
    );
  }

  if (designType === 'glass') {
    return (
      <div className="h-full relative flex items-center justify-center p-6 bg-cover bg-center" style={{ backgroundImage: `url(${bgImage})` }}>
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative w-full z-10 p-8 rounded-2xl bg-white/70 dark:bg-black/70 backdrop-blur-2xl border border-white/20 shadow-2xl">
          <PreviewForm projectName={projectName} primaryColor={primaryColor} socials={socials} mode={mode} />
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex items-center justify-center p-6 bg-neutral-50 dark:bg-neutral-900">
      <div className="w-full max-w-sm">
        <PreviewForm projectName={projectName} primaryColor={primaryColor} socials={socials} mode={mode} />
      </div>
    </div>
  );
}

function PreviewForm({ projectName, primaryColor, socials, mode, dark }: { 
  projectName: string, 
  primaryColor: string, 
  socials: { github: boolean, google: boolean },
  mode: 'signin' | 'signup',
  dark?: boolean
}) {
  const textColor = dark ? 'text-white' : 'text-neutral-900 dark:text-white';
  const labelColor = dark ? 'text-neutral-300' : 'text-neutral-500 dark:text-neutral-400';

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-12 h-12 rounded-xl mx-auto mb-4 flex items-center justify-center shadow-lg" style={{ backgroundColor: primaryColor }}>
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        <h3 className={`text-xl font-bold ${textColor}`}>{projectName}</h3>
        <p className={`text-sm mt-1 ${labelColor}`}>
          {mode === 'signin' ? 'Welcome back! Please enter your details.' : 'Start your journey with us today.'}
        </p>
      </div>

      <div className="space-y-4">
        {mode === 'signup' && (
          <div className="space-y-1.5">
            <label className={`text-[10px] font-bold uppercase ${labelColor}`}>Full Name</label>
            <div className={`h-10 w-full rounded-lg border px-3 flex items-center ${dark ? 'bg-white/5 border-white/10' : 'bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700'}`}>
              <div className="w-full h-2 bg-neutral-200 dark:bg-neutral-700 rounded-full animate-pulse" />
            </div>
          </div>
        )}
        <div className="space-y-1.5">
          <label className={`text-[10px] font-bold uppercase ${labelColor}`}>Email Address</label>
          <div className={`h-10 w-full rounded-lg border px-3 flex items-center ${dark ? 'bg-white/5 border-white/10' : 'bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700'}`}>
            <div className="w-full h-2 bg-neutral-200 dark:bg-neutral-700 rounded-full animate-pulse" />
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <label className={`text-[10px] font-bold uppercase ${labelColor}`}>Password</label>
            {mode === 'signin' && <span className="text-[10px] font-bold text-indigo-400 cursor-pointer">Forgot?</span>}
          </div>
          <div className={`h-10 w-full rounded-lg border px-3 flex items-center ${dark ? 'bg-white/5 border-white/10' : 'bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700'}`}>
            <div className="w-24 h-2 bg-neutral-200 dark:bg-neutral-700 rounded-full animate-pulse" />
          </div>
        </div>
      </div>

      <button 
        className="w-full py-3 rounded-lg text-white font-bold text-sm shadow-lg transition-transform hover:scale-[1.02]"
        style={{ backgroundColor: primaryColor }}
      >
        {mode === 'signin' ? 'Sign In' : 'Create Account'}
      </button>

      {(socials.github || socials.google) && (
        <div className="space-y-4">
          <div className="relative">
            <div className={`absolute inset-0 flex items-center ${dark ? 'opacity-20' : 'opacity-10'}`}>
              <div className="w-full border-t border-neutral-400" />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase font-bold">
              <span className={`px-2 ${dark ? 'bg-neutral-900 text-neutral-400' : 'bg-white dark:bg-neutral-900 text-neutral-500'}`}>Or continue with</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {socials.google && (
              <div className={`h-10 rounded-lg border flex items-center justify-center gap-2 cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors ${dark ? 'bg-white/5 border-white/10' : 'bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700'}`}>
                <Chrome className="w-4 h-4 text-blue-500" />
                <span className={`text-xs font-bold ${textColor}`}>Google</span>
              </div>
            )}
            {socials.github && (
              <div className={`h-10 rounded-lg border flex items-center justify-center gap-2 cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors ${dark ? 'bg-white/5 border-white/10' : 'bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700'}`}>
                <Github className={`w-4 h-4 ${textColor}`} />
                <span className={`text-xs font-bold ${textColor}`}>GitHub</span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="text-center">
        <p className={`text-[10px] ${labelColor}`}>
          {mode === 'signin' ? "Don't have an account?" : "Already have an account?"} {' '}
          <span className="font-bold" style={{ color: primaryColor }}>{mode === 'signin' ? 'Sign up' : 'Log in'}</span>
        </p>
      </div>
    </div>
  );
}
