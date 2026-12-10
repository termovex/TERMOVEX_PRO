from pathlib import Path
import re, zipfile, shutil, json
root=Path('/mnt/data/tvx149_work/tvx117')
html=root/'app/src/main/assets/index.html'
s=html.read_text(encoding='utf-8')

# Keep each paid row index so the reversal action targets the exact staff account.
old="const collected = accounts.map(x => ({ x, received: Math.min(Number(x.receivedAmount) || 0, Number(x.businessShare) || 0) }))"
new="const collected = accounts.map((x, i) => ({ x, i, received: Math.min(Number(x.receivedAmount) || 0, Number(x.businessShare) || 0) }))"
if old not in s:
    raise SystemExit('Could not find active collected payment mapping')
s=s.replace(old,new,1)

# Add an explicit, confirmable reversal operation. It clears the paid marker and
# removes only the income transaction linked to this specific staff account.
marker="\n\n// Bekleyen ve tahsil edilmiş ödemeler ayrı ayrı açılır-kapanır."
fn=r'''

// Yanlışlıkla tahsil edildi işaretlenen usta ödemesini geri al.
// İlgili tekil Gelir hareketini kaldırır; tutarı yeniden bekleyen tahsilata taşır.
function undoStaffPaymentReceived(i) {
  const account = db.staffAccounts?.[i];
  if (!account) return;
  const received = Math.min(Math.max(0, Number(account.receivedAmount) || 0), Math.max(0, Number(account.businessShare) || 0));
  if (received <= 0) {
    alert('Bu iş için geri alınacak tahsilat bulunmuyor.');
    return;
  }
  const technician = account.technician || 'Usta';
  const description = account.description || 'Servis işi';
  const linkedIncome = (db.transactions || []).filter(tx => tx && tx.staffAccountKey === account.key && tx.staffReceivablePayment);
  if (!confirm(`${technician} · ${description} için ${money(received)} tutarındaki tahsilat geri alınsın mı?\n\nİşlem Gelir kaydından çıkarılacak ve yeniden Bekleyen Tahsilat bölümüne taşınacak.`)) return;

  db.transactions = Array.isArray(db.transactions) ? db.transactions : [];
  // Sadece bu işin otomatik oluşturulmuş usta tahsilat gelir kaydını sil.
  db.transactions = db.transactions.filter(tx => !(tx && tx.staffAccountKey === account.key && tx.staffReceivablePayment));
  account.receivedAmount = 0;
  account.receivedAt = '';
  account.paymentReversedAt = localDateKey(syncedNow());
  account.paymentReversalCount = (Number(account.paymentReversalCount) || 0) + 1;
  save();
  alert('Tahsilat geri alındı. Tutar yeniden Bekleyen Tahsilat bölümüne taşındı ve Gelir hesabından çıkarıldı.');
}
'''
if marker not in s:
    raise SystemExit('Could not find insertion marker for undo function')
s=s.replace(marker,fn+marker,1)

# Add red reversal button to each collected payment item.
old_ui='''<span class="badge" style="color:#16834a">Tahsil edildi</span></div>`).join('')}</div>` : `<div class="empty">Henüz tahsil edilmiş ödeme yok.</div>`}'''
new_ui='''<div class="actions" style="align-items:center"><span class="badge" style="color:#16834a">Tahsil edildi</span><button class="btn danger" type="button" onclick="undoStaffPaymentReceived(${r.i})">Ödeme Alınmadı</button></div></div>`).join('')}</div>` : `<div class="empty">Henüz tahsil edilmiş ödeme yok.</div>`}'''
if old_ui not in s:
    raise SystemExit('Could not find collected payment HTML')
s=s.replace(old_ui,new_ui,1)

# Permission dispatcher should classify undo as an edit action.
old_perm="/^edit|^save|^update|^assign|^complete|^mark|^receive|^cancel|^bulkSelect|^saveAll/i.test(fn)"
new_perm="/^edit|^save|^update|^assign|^complete|^mark|^receive|^undo|^cancel|^bulkSelect|^saveAll/i.test(fn)"
if old_perm not in s:
    raise SystemExit('Could not find permission action matcher')
s=s.replace(old_perm,new_perm,1)

# Also wrap the action at function level for staff permission enforcement.
old_wrap="['markStaffPaymentReceived','Muhasebe','edit'],['addOtherReceivable'"
new_wrap="['markStaffPaymentReceived','Muhasebe','edit'],['undoStaffPaymentReceived','Muhasebe','edit'],['addOtherReceivable'"
if old_wrap not in s:
    raise SystemExit('Could not find mutation wrapper entry')
s=s.replace(old_wrap,new_wrap,1)

html.write_text(s,encoding='utf-8')

# Bump Android app version while preserving package ID/signing config.
build=root/'app/build.gradle'
b=build.read_text(encoding='utf-8')
b=b.replace('versionCode 148','versionCode 149').replace('versionName "1.4.8"','versionName "1.4.9"')
build.write_text(b,encoding='utf-8')

# Update release notes.
readme=root/'README_TR.txt'
r=readme.read_text(encoding='utf-8')
r += '\n\nTERMOVEX 1.4.9 - Ödeme geri alma\n- Tahsil edilen usta ödemelerinde kırmızı “Ödeme Alınmadı” düğmesi eklendi.\n- Geri alma onayında ilgili usta tahsilat Gelir hareketi kaldırılır; ödeme tutarı yeniden Bekleyen Tahsilat\'a döner.\n- Yalnızca ilgili işin staffAccountKey ile ilişkilendirilmiş otomatik tahsilat hareketi kaldırılır.\n- İşlem senkronizasyon için kayıt değişikliği olarak işaretlenir.\n'
readme.write_text(r,encoding='utf-8')

# Package the updated source project (include Cloudflare sync sources unchanged).
out=Path('/mnt/data/TERMOVEX_1.4.9_ODEME_GERI_ALMA.zip')
base=Path('/mnt/data/tvx149_work')
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for p in base.rglob('*'):
        if p.is_file():
            z.write(p,p.relative_to(base))
print(out, out.stat().st_size)
