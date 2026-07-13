'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Globe, Key, RefreshCw, Copy, Check, ToggleLeft, ToggleRight, ChevronRight } from 'lucide-react';
import { useApp } from '@/lib/AppContext';

export default function SettingsPage() {
  const router = useRouter();
  const { lang, changeLang, t, apiEnabled, toggleApi, apiKey, generateKey } = useApp();
  const [copied, setCopied] = useState(false);

  const copyKey = () => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const baseEndpoint = typeof window !== 'undefined'
    ? `${window.location.origin}/api/projects/{project}/tables/{table}/records`
    : '/api/projects/{project}/tables/{table}/records';

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: 'var(--bg-dark)',
      color: 'var(--text-main)',
      fontFamily: 'var(--font-family)',
      overflowY: 'auto'
    }}>
      {/* Top bar */}
      <div style={{
        height: '56px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '0 24px',
        borderBottom: '1px solid var(--border-color)',
        backgroundColor: 'var(--bg-panel)',
        position: 'sticky',
        top: 0,
        zIndex: 20
      }}>
        <button
          onClick={() => router.back()}
          className="btn"
          style={{ border: 'none', backgroundColor: 'transparent', color: 'var(--text-muted)', gap: '6px' }}
        >
          <ArrowLeft size={16} />
          {t('back')}
        </button>
        <div style={{ width: '1px', height: '20px', backgroundColor: 'var(--border-color)' }} />
        <h1 style={{ fontSize: '16px', fontWeight: 600 }}>{t('settingsTitle')}</h1>
      </div>

      {/* Content */}
      <div style={{ maxWidth: '680px', margin: '0 auto', padding: '32px 24px', display: 'flex', flexDirection: 'column', gap: '32px' }}>

        {/* Appearance Section */}
        <section>
          <div style={{ marginBottom: '16px' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '4px' }}>{t('appearance')}</h2>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{t('languageDesc')}</p>
          </div>

          <div style={{
            backgroundColor: 'var(--bg-panel)',
            border: '1px solid var(--border-color)',
            borderRadius: '8px',
            overflow: 'hidden'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: 'rgba(47,129,247,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Globe size={16} style={{ color: 'var(--accent-primary)' }} />
                </div>
                <div>
                  <div style={{ fontWeight: 500, fontSize: '14px' }}>{t('languageLabel')}</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '4px', backgroundColor: 'var(--bg-dark)', borderRadius: '6px', padding: '3px' }}>
                {[{code: 'es', label: '🇪🇸 Español'}, {code: 'en', label: '🇺🇸 English'}].map(({code, label}) => (
                  <button
                    key={code}
                    onClick={() => changeLang(code)}
                    style={{
                      border: 'none',
                      padding: '5px 12px',
                      borderRadius: '4px',
                      fontSize: '13px',
                      fontWeight: lang === code ? 600 : 400,
                      backgroundColor: lang === code ? 'var(--accent-primary)' : 'transparent',
                      color: lang === code ? 'white' : 'var(--text-muted)',
                      cursor: 'pointer',
                      transition: 'all 0.15s'
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* API Section */}
        <section>
          <div style={{ marginBottom: '16px' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '4px' }}>{t('apiSection')}</h2>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{t('apiAccessDesc')}</p>
          </div>

          <div style={{
            backgroundColor: 'var(--bg-panel)',
            border: '1px solid var(--border-color)',
            borderRadius: '8px',
            overflow: 'hidden'
          }}>
            {/* Toggle */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 20px',
              borderBottom: '1px solid var(--border-color)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '32px', height: '32px', borderRadius: '8px',
                  backgroundColor: apiEnabled ? 'rgba(35,134,54,0.15)' : 'rgba(255,255,255,0.05)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <Key size={16} style={{ color: apiEnabled ? '#3fb950' : 'var(--text-muted)' }} />
                </div>
                <div>
                  <div style={{ fontWeight: 500, fontSize: '14px' }}>{t('apiToggle')}</div>
                  <div style={{ fontSize: '12px', color: apiEnabled ? '#3fb950' : 'var(--text-muted)', marginTop: '2px' }}>
                    {apiEnabled ? t('apiEnabled') : t('apiDisabled')}
                  </div>
                </div>
              </div>
              <button
                onClick={() => toggleApi(!apiEnabled)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: apiEnabled ? '#3fb950' : 'var(--text-muted)' }}
              >
                {apiEnabled
                  ? <ToggleRight size={32} fill="rgba(35,134,54,0.3)" />
                  : <ToggleLeft size={32} />
                }
              </button>
            </div>

            {/* API Key */}
            {apiEnabled && (
              <>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: 500 }}>{t('apiKey')}</div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <code style={{
                      flex: 1,
                      backgroundColor: 'var(--bg-dark)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '6px',
                      padding: '8px 12px',
                      fontSize: '12px',
                      fontFamily: 'monospace',
                      color: 'var(--accent-primary)',
                      overflowX: 'auto',
                      whiteSpace: 'nowrap'
                    }}>
                      {apiKey}
                    </code>
                    <button
                      className="btn"
                      onClick={copyKey}
                      style={{ border: '1px solid var(--border-color)', backgroundColor: 'transparent', flexShrink: 0, color: copied ? '#3fb950' : 'var(--text-muted)' }}
                    >
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                      {copied ? t('copied') : t('copyKey')}
                    </button>
                    <button
                      className="btn"
                      onClick={() => generateKey(true)}
                      style={{ border: '1px solid var(--border-color)', backgroundColor: 'transparent', flexShrink: 0, color: 'var(--text-muted)' }}
                      title={t('regenerate')}
                    >
                      <RefreshCw size={14} />
                      {t('regenerate')}
                    </button>
                  </div>
                </div>

                {/* Endpoint info */}
                <div style={{ padding: '16px 20px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: 500 }}>{t('apiEndpoint')}</div>
                  <code style={{
                    display: 'block',
                    backgroundColor: 'var(--bg-dark)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '6px',
                    padding: '10px 14px',
                    fontSize: '12px',
                    fontFamily: 'monospace',
                    color: 'var(--text-muted)',
                    overflowX: 'auto',
                    whiteSpace: 'pre',
                    lineHeight: '1.8'
                  }}>
{`GET    ${baseEndpoint}
POST   ${baseEndpoint}
PUT    ${baseEndpoint}
DELETE ${baseEndpoint}

Header: x-api-key: ${apiKey}`}
                  </code>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '10px', lineHeight: '1.6' }}>
                    {t('apiToggleDesc')}
                  </p>
                </div>
              </>
            )}
          </div>
        </section>

      </div>
    </div>
  );
}
