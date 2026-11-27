'use server'

import { Resend } from 'resend'

import { validateContact } from '@/lib/contact'
import { getSiteAyarlari } from '@/lib/data'

export type ContactState = { status: 'idle' | 'ok' | 'error' | 'unavailable' }

const oneLine = (s: string) => s.replace(/[\r\n]+/g, ' ').trim()

/**
 * İletişim formu eylemi. Hedef adres önbellekli `getSiteAyarlari` üzerinden okunur (sıcak önbellekte
 * veritabanı sorgusu yok); mesaj kaydedilmez. Hiçbir durumda hata fırlatmaz.
 */
export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  try {
    const result = validateContact(formData, Date.now())
    if (!result.ok) return { status: result.reason === 'spam' ? 'ok' : 'error' }
    const { ad, eposta, konu, mesaj } = result.data

    const key = process.env.RESEND_API_KEY
    const from = process.env.RESEND_FROM
    if (!key || !from) return { status: 'unavailable' }
    const to = (await getSiteAyarlari()).formHedefEposta
    if (!to) return { status: 'unavailable' }

    const { error } = await new Resend(key).emails.send({
      from,
      to,
      replyTo: eposta,
      subject: `[mustafagenc.info] ${oneLine(konu)} — ${oneLine(ad)}`,
      text: [`Ad: ${ad}`, `E-posta: ${eposta}`, `Konu: ${konu}`, '', mesaj].join('\n'),
    })
    if (error) {
      console.error('İletişim formu: e-posta gönderilemedi', error)
      return { status: 'error' }
    }
    return { status: 'ok' }
  } catch (e) {
    console.error('İletişim formu: beklenmeyen hata', e)
    return { status: 'error' }
  }
}
