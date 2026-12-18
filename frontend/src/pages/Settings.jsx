import { useEffect, useState } from 'react';
import { Save, Sun, Moon } from 'lucide-react';
import { getSettings, updateSettings } from '../api';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { SkeletonCard, ErrorState } from '../components';

/**
 * Simple Settings page: alert threshold sliders, monitoring interval, theme toggle, save button.
 */
export default function Settings() {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadSettings = async () => {
    setError('');
    try {
      const data = await getSettings();
      setForm(data);
    } catch (err) {
      setError(err.message || 'Could not load settings.');
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSettings({ ...form, theme });
      toast.success('Settings saved', 'New alert thresholds are now active.');
    } catch (err) {
      toast.error('Save failed', err.message);
    } finally {
      setSaving(false);
    }
  };

  if (error) {
    return <ErrorState title="Could not load settings" message={error} onRetry={loadSettings} />;
  }

  if (!form) {
    return (
      <div className="space-y-4">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  const sliders = [
    { key: 'cpuWarnThreshold', label: 'CPU Warning Threshold' },
    { key: 'cpuCritThreshold', label: 'CPU Critical Threshold' },
    { key: 'ramWarnThreshold', label: 'RAM Warning Threshold' },
    { key: 'ramCritThreshold', label: 'RAM Critical Threshold' },
    { key: 'diskWarnThreshold', label: 'Disk Warning Threshold' },
    { key: 'diskCritThreshold', label: 'Disk Critical Threshold' },
  ];

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-content">Settings</h1>
        <p className="text-sm text-content-muted">
          Configure simple alert thresholds, polling interval, and theme.
        </p>
      </div>

      {/* Alert Thresholds */}
      <section className="nexus-card p-6 space-y-5">
        <h2 className="text-sm font-semibold text-content">Alert Thresholds (%)</h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {sliders.map(({ key, label }) => (
            <div key={key}>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor={key} className="font-medium text-content">
                  {label}
                </label>
                <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                  {form[key]}%
                </span>
              </div>
              <input
                id={key}
                type="range"
                min={30}
                max={99}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: Number(e.target.value) })}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Monitoring interval & theme */}
      <section className="nexus-card p-6 space-y-5">
        <h2 className="text-sm font-semibold text-content">General</h2>

        <div className="max-w-xs">
          <label htmlFor="interval" className="block text-xs font-medium text-content mb-1.5">
            Monitoring Interval (seconds)
          </label>
          <select
            id="interval"
            value={form.monitoringIntervalSec}
            onChange={(e) =>
              setForm({ ...form, monitoringIntervalSec: Number(e.target.value) })
            }
            className="nexus-input"
          >
            <option value={5}>Every 5 seconds</option>
            <option value={10}>Every 10 seconds</option>
            <option value={30}>Every 30 seconds</option>
            <option value={60}>Every 60 seconds</option>
          </select>
        </div>

        <div>
          <span className="block text-xs font-medium text-content mb-2">Theme Preference</span>
          <div className="inline-flex rounded-xl border border-line bg-elevated p-1 gap-1">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-medium transition-colors ${
                theme === 'light' ? 'bg-surface text-content shadow-sm' : 'text-content-muted'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              Light (Bright)
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-medium transition-colors ${
                theme === 'dark' ? 'bg-surface text-content shadow-sm' : 'text-content-muted'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              Dark
            </button>
          </div>
        </div>
      </section>

      <button type="submit" disabled={saving} className="nexus-btn-primary">
        <Save className="h-4 w-4" />
        {saving ? 'Saving…' : 'Save Settings'}
      </button>
    </form>
  );
}
