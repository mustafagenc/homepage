'use client'

import Link from 'next/link'
import { startTransition, useActionState, useState, useSyncExternalStore } from 'react'

import { sendContact, type ContactState } from '@/app/(frontend)/[locale]/iletisim/actions'
import { EPOSTA_RE, LIMITS } from '@/lib/contact'
import type { FormMetinleri } from '@/lib/ui'

type Fields = 'ad' | 'eposta' | 'konu' | 'mesaj' | 'onay'

const noop = () => () => {}

/** Sayfa tarayıcıda çizildiği an (ms). Sunucuda 0; "çok hızlı gönderim" denetimi için. */
let renderedAt = 0
const getRenderedAt = () => renderedAt || (renderedAt = Date.now())

/** "01 · Mesaj gönderin": ad, e-posta, konu (yuvarlak düğmeler), mesaj, aydınlatma onayı. */
export function ContactForm({
  m,
  locale,
  konular,
  aydinlatmaHref,
}: {
  m: FormMetinleri
  locale: string
  konular: { ad: string; anahtar: string }[]
  aydinlatmaHref: string
}) {
  const t = useSyncExternalStore(noop, getRenderedAt, () => 0)
  const [ad, setAd] = useState('')
  const [eposta, setEposta] = useState('')
  const [konu, setKonu] = useState(konular[0]?.ad ?? '')
  const [mesaj, setMesaj] = useState('')
  const [onay, setOnay] = useState(false)
  const [errs, setErrs] = useState<Partial<Record<Fields, boolean>>>({})
  const [state, formAction, pending] = useActionState<ContactState, FormData>(sendContact, {
    status: 'idle',
  })

  const bad = (f: Fields, v: string | boolean): boolean =>
    f === 'eposta'
      ? !EPOSTA_RE.test(String(v).trim()) || String(v).trim().length > LIMITS.eposta
      : f === 'onay'
        ? v !== true
        : String(v).trim() === ''

  // Eylem geçiş içinde çağrılır (`<form action>` değil): React, action ile gönderilen formu DOM'da
  // sıfırlar; hata sonrası yeniden gönderimde konu ve onay boşalırdı.
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const values = { ad, eposta, konu, mesaj, onay }
    const next: Partial<Record<Fields, boolean>> = {}
    let first: Fields | null = null
    for (const f of ['ad', 'eposta', 'konu', 'mesaj', 'onay'] as const) {
      next[f] = bad(f, values[f])
      if (next[f] && !first) first = f
    }
    setErrs(next)
    if (first) {
      ;(e.currentTarget.elements.namedItem(first) as HTMLElement | null)?.focus?.()
      return
    }
    const fd = new FormData(e.currentTarget)
    startTransition(() => formAction(fd))
  }

  const hata = (f: Fields, msg: string) =>
    errs[f] ? (
      <span className="hata" id={`hata-${f}`} role="alert">
        {msg}
      </span>
    ) : null
  const aria = (f: Fields) => ({
    'aria-invalid': errs[f] || undefined,
    'aria-describedby': errs[f] ? `hata-${f}` : undefined,
  })

  return (
    <form className="kart form" action={formAction} onSubmit={onSubmit} noValidate>
      <div className="form-bas">
        <span className="no">01</span>
        <h2>{m.formBaslik}</h2>
      </div>
      <div className="cift">
        <label className="alan">
          <span>{m.formAd}</span>
          <input
            name="ad"
            autoComplete="name"
            maxLength={LIMITS.ad}
            placeholder={m.formAdYer}
            value={ad}
            onChange={(e) => setAd(e.target.value)}
            {...aria('ad')}
          />
          {hata('ad', m.formAdHata)}
        </label>
        <label className="alan">
          <span>{m.formEposta}</span>
          <input
            name="eposta"
            type="email"
            autoComplete="email"
            maxLength={LIMITS.eposta}
            placeholder={m.formEpostaYer}
            value={eposta}
            onChange={(e) => setEposta(e.target.value)}
            {...aria('eposta')}
          />
          {hata('eposta', m.formEpostaHata)}
        </label>
      </div>
      {konular.length > 0 && (
        <fieldset className="alan">
          <legend>{m.formKonu}</legend>
          <div className="konular">
            {konular.map((k) => (
              <label key={k.anahtar}>
                <input
                  type="radio"
                  name="konu"
                  value={k.ad}
                  checked={konu === k.ad}
                  onChange={() => setKonu(k.ad)}
                />
                <i>{k.ad}</i>
              </label>
            ))}
          </div>
          {hata('konu', m.formKonuHata)}
        </fieldset>
      )}
      <label className="alan">
        <span>{m.formMesaj}</span>
        <textarea
          name="mesaj"
          rows={6}
          maxLength={LIMITS.mesaj}
          placeholder={m.formMesajYer}
          value={mesaj}
          onChange={(e) => setMesaj(e.target.value)}
          {...aria('mesaj')}
        />
        {hata('mesaj', m.formMesajHata)}
      </label>
      <input type="hidden" name="t" value={t} />
      <input type="hidden" name="locale" value={locale} />
      <input
        className="bal"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        defaultValue=""
      />
      <label className="onay">
        <input
          type="checkbox"
          name="onay"
          checked={onay}
          onChange={(e) => setOnay(e.target.checked)}
          {...aria('onay')}
        />
        <i aria-hidden="true" />
        <span>
          <Link href={aydinlatmaHref}>{m.formOnayBaglanti}</Link> {m.formOnayMetin}
          {errs.onay && (
            <>
              {' '}
              <b className="hata" id="hata-onay" role="alert">
                {m.formOnayHata}
              </b>
            </>
          )}
        </span>
      </label>
      <div className="gonder-satir">
        <button type="submit" className="dugme dolu" disabled={pending}>
          {pending ? m.formGonderiliyor : m.formGonder}
        </button>
        {m.formIpucu && <span className="ipucu">{m.formIpucu}</span>}
      </div>
      {state.status === 'error' && (
        <p className="durum" role="alert">
          {m.formHata}
        </p>
      )}
      {state.status === 'unavailable' && (
        <p className="durum" role="alert">
          {m.formKullanilamaz}
        </p>
      )}
      {state.status === 'ok' && (
        <div className="tamam" role="status">
          <span className="baklava buyuk" aria-hidden="true" />
          <div>
            <b>{m.formBasariBaslik}</b>
            {m.formBasariMetin && <p>{m.formBasariMetin}</p>}
          </div>
        </div>
      )}
    </form>
  )
}
