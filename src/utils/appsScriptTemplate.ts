export const SAT_SET_CAT_APPS_SCRIPT = `/**
 * SAT-SET-CAT — Google Apps Script Leaderboard (Khusus Pengguna Terautentikasi)
 * -----------------------------------------------------------------------------
 * Cara Pemasangan:
 * 1. Buka Google Spreadsheet Anda (atau buat melalui tombol "Buat Spreadsheet Otomatis" di SAT-SET-CAT).
 * 2. Klik menu Ekstensi -> Apps Script, lalu tempel seluruh kode ini ke file Code.gs.
 * 3. Jalankan fungsi "setupSatSetCatSpreadsheet" sekali untuk menyiapkan sheet & rumus ranking.
 * 4. Klik Terapkan (Deploy) -> Deployment Baru -> Aplikasi Web:
 *    - Jalankan sebagai (Execute as): Pengguna yang mengakses aplikasi web
 *    - Yang memiliki akses (Who has access): Siapa saja yang memiliki Akun Google
 */

var SHEET_LEADERBOARD = 'Leaderboard';
var SHEET_RIWAYAT = 'Riwayat_Skor';
var SHEET_PESERTA = 'Peserta_Akses';

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('SAT-SET-CAT')
    .addItem('1. Siapkan Struktur Sheet & Rumus', 'setupSatSetCatSpreadsheet')
    .addItem('2. Perbarui Peringkat Leaderboard', 'rebuildLeaderboard')
    .addToUi();
}

function setupSatSetCatSpreadsheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  var lb = ss.getSheetByName(SHEET_LEADERBOARD) || ss.insertSheet(SHEET_LEADERBOARD, 0);
  var rw = ss.getSheetByName(SHEET_RIWAYAT) || ss.insertSheet(SHEET_RIWAYAT, 1);
  var ps = ss.getSheetByName(SHEET_PESERTA) || ss.insertSheet(SHEET_PESERTA, 2);

  lb.getRange('A1:I1').setValues([[
    'Peringkat', 'Nama_Peserta', 'Email_Peserta', 'Paket_Terbaik',
    'TWK', 'TIU', 'TKP', 'Total_Skor', 'Status_NAB'
  ]]);
  lb.setFrozenRows(1);
  lb.getRange('A1:I1').setBackground('#16201C').setFontColor('#E6CB7A').setFontWeight('bold');

  rw.getRange('A1:J1').setValues([[
    'Waktu_ISO', 'Email_User', 'Nama_Peserta', 'Paket_Ujian', 'Mode',
    'TWK', 'TIU', 'TKP', 'Total_Skor', 'Status_NAB'
  ]]);
  rw.setFrozenRows(1);
  rw.getRange('A1:J1').setBackground('#16201C').setFontColor('#E6CB7A').setFontWeight('bold');

  ps.getRange('A1:D1').setValues([['Email_Google', 'Nama_Lengkap', 'Peran', 'Status_Akses']]);
  ps.setFrozenRows(1);
  ps.getRange('A1:D1').setBackground('#16201C').setFontColor('#E6CB7A').setFontWeight('bold');

  rebuildLeaderboard();
}

/**
 * Verifikasi identitas user tanpa password (berbasis Akun Google / token OAuth).
 * Menolak pengunjung anonim agar hanya user terdaftar/login yang bisa melihat leaderboard.
 */
function verifyAuthorizedUser(e) {
  var activeEmail = '';
  try {
    activeEmail = Session.getActiveUser().getEmail() || '';
  } catch (err) {
    activeEmail = '';
  }

  var token = (e && e.parameter && e.parameter.access_token) ? String(e.parameter.access_token) : '';
  if (!activeEmail && token) {
    var resp = UrlFetchApp.fetch(
      'https://www.googleapis.com/oauth2/v3/tokeninfo?access_token=' + encodeURIComponent(token),
      { muteHttpExceptions: true }
    );
    if (resp.getResponseCode() === 200) {
      var payload = JSON.parse(resp.getContentText());
      if (payload && payload.email && payload.email_verified !== 'false') {
        activeEmail = String(payload.email);
      }
    }
  }

  if (!activeEmail) {
    return { authorized: false, email: '' };
  }

  // Opsional: jika sheet Peserta_Akses memiliki daftar whitelist email (selain header),
  // pastikan email pengguna berstatus AKTIF.
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var ps = ss.getSheetByName(SHEET_PESERTA);
  if (ps && ps.getLastRow() > 1) {
    var allowedRows = ps.getRange(2, 1, ps.getLastRow() - 1, 4).getValues();
    var hasStrictList = allowedRows.some(function (r) { return String(r[0]).trim() !== ''; });
    if (hasStrictList) {
      var found = allowedRows.some(function (r) {
        return String(r[0]).trim().toLowerCase() === activeEmail.toLowerCase() &&
               String(r[3]).trim().toUpperCase() !== 'NONAKTIF';
      });
      if (!found) {
        return { authorized: false, email: activeEmail };
      }
    }
  }

  return { authorized: true, email: activeEmail };
}

function computeRankedLeaderboard() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var rw = ss.getSheetByName(SHEET_RIWAYAT);
  if (!rw || rw.getLastRow() <= 1) return [];

  var rows = rw.getRange(2, 1, rw.getLastRow() - 1, 10).getValues();
  var bestByEmail = {};

  rows.forEach(function (r) {
    var email = String(r[1] || '').trim().toLowerCase();
    var nama = String(r[2] || '').trim() || 'Peserta CAT';
    if (!email && !nama) return;

    var key = email || nama.toLowerCase();
    var twk = Number(r[5]) || 0;
    var tiu = Number(r[6]) || 0;
    var tkp = Number(r[7]) || 0;
    var total = Number(r[8]) || (twk + tiu + tkp);
    var status = String(r[9] || '');
    var cur = bestByEmail[key];

    if (!cur || total > cur.totalSkor || (total === cur.totalSkor && tkp > cur.tkp)) {
      bestByEmail[key] = {
        nama: nama,
        email: email,
        paketTerbaik: String(r[3] || 'Simulasi SKD'),
        twk: twk,
        tiu: tiu,
        tkp: tkp,
        totalSkor: total,
        lulusNab: status.toUpperCase().indexOf('LULUS') !== -1,
        jumlahSesi: cur ? cur.jumlahSesi + 1 : 1,
        tanggalIso: String(r[0] || '')
      };
    } else {
      cur.jumlahSesi += 1;
    }
  });

  var list = Object.keys(bestByEmail).map(function (k) { return bestByEmail[k]; });
  list.sort(function (a, b) {
    if (b.totalSkor !== a.totalSkor) return b.totalSkor - a.totalSkor;
    if (b.tkp !== a.tkp) return b.tkp - a.tkp;
    return b.tiu - a.tiu;
  });

  return list.map(function (item, idx) {
    item.peringkat = idx + 1;
    return item;
  });
}

function rebuildLeaderboard() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var lb = ss.getSheetByName(SHEET_LEADERBOARD);
  if (!lb) return;
  var ranked = computeRankedLeaderboard();
  if (lb.getLastRow() > 1) {
    lb.getRange(2, 1, lb.getLastRow() - 1, 9).clearContent();
  }
  if (ranked.length === 0) return;

  var out = ranked.map(function (r) {
    return [
      r.peringkat, r.nama, r.email, r.paketTerbaik,
      r.twk, r.tiu, r.tkp, r.totalSkor, r.lulusNab ? 'LULUS NAB' : 'BELUM NAB'
    ];
  });
  lb.getRange(2, 1, out.length, 9).setValues(out);
}

function doGet(e) {
  var auth = verifyAuthorizedUser(e);
  var action = (e && e.parameter && e.parameter.action) ? e.parameter.action : 'html';

  if (!auth.authorized) {
    if (action === 'leaderboard') {
      return ContentService
        .createTextOutput(JSON.stringify({
          ok: false,
          error: 'Akses ditolak: Leaderboard hanya dapat dilihat oleh pengguna Google yang telah masuk.'
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    return HtmlService.createHtmlOutput(
      '<div style="font-family:sans-serif;padding:32px;background:#0F1613;color:#F2F4EF;">' +
      '<h2 style="color:#E6CB7A;">Akses Terbatas — SAT-SET-CAT</h2>' +
      '<p>Halaman Leaderboard ini hanya tersedia untuk pengguna yang sudah masuk dengan Akun Google.</p></div>'
    );
  }

  var ranked = computeRankedLeaderboard();
  if (action === 'leaderboard') {
    return ContentService
      .createTextOutput(JSON.stringify({
        ok: true,
        viewer: auth.email,
        leaderboard: ranked
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var rowsHtml = ranked.map(function (r) {
    return '<tr><td style="padding:8px;border-bottom:1px solid #293A32;">#' + r.peringkat + '</td>' +
      '<td style="padding:8px;border-bottom:1px solid #293A32;">' + r.nama + '</td>' +
      '<td style="padding:8px;border-bottom:1px solid #293A32;text-align:right;">' + r.twk + '</td>' +
      '<td style="padding:8px;border-bottom:1px solid #293A32;text-align:right;">' + r.tiu + '</td>' +
      '<td style="padding:8px;border-bottom:1px solid #293A32;text-align:right;">' + r.tkp + '</td>' +
      '<td style="padding:8px;border-bottom:1px solid #293A32;text-align:right;color:#E6CB7A;font-weight:bold;">' + r.totalSkor + '</td>' +
      '<td style="padding:8px;border-bottom:1px solid #293A32;">' + (r.lulusNab ? 'LULUS NAB' : 'BELUM NAB') + '</td></tr>';
  }).join('');

  return HtmlService.createHtmlOutput(
    '<div style="font-family:sans-serif;padding:28px;background:#0F1613;color:#F2F4EF;min-height:100vh;">' +
    '<h1 style="color:#E6CB7A;margin-bottom:6px;">SAT-SET-CAT · Leaderboard Resmi</h1>' +
    '<p style="color:#B8C7BC;font-size:13px;">Masuk sebagai: ' + auth.email + '</p>' +
    '<table style="width:100%;border-collapse:collapse;margin-top:16px;background:#16201C;">' +
    '<thead><tr style="color:#E6CB7A;text-align:left;border-bottom:1px solid #D4AF37;">' +
    '<th style="padding:10px;">Rank</th><th style="padding:10px;">Nama</th>' +
    '<th style="padding:10px;text-align:right;">TWK</th><th style="padding:10px;text-align:right;">TIU</th>' +
    '<th style="padding:10px;text-align:right;">TKP</th><th style="padding:10px;text-align:right;">Total</th>' +
    '<th style="padding:10px;">Status</th></tr></thead><tbody>' +
    (rowsHtml || '<tr><td colspan="7" style="padding:16px;text-align:center;">Belum ada skor tersimpan.</td></tr>') +
    '</tbody></table></div>'
  );
}

function doPost(e) {
  var auth = verifyAuthorizedUser(e);
  if (!auth.authorized) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: 'Unauthorized' }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  var body = JSON.parse(e.postData.contents || '{}');
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var rw = ss.getSheetByName(SHEET_RIWAYAT);
  rw.appendRow([
    new Date().toISOString(),
    auth.email,
    String(body.nama || auth.email.split('@')[0]),
    String(body.judulPaket || 'Simulasi CAT SKD'),
    String(body.mode || 'CAT'),
    Number(body.twk) || 0,
    Number(body.tiu) || 0,
    Number(body.tkp) || 0,
    Number(body.totalSkor) || 0,
    body.lulusNab ? 'LULUS NAB' : 'BELUM NAB'
  ]);
  rebuildLeaderboard();
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, leaderboard: computeRankedLeaderboard() }))
    .setMimeType(ContentService.MimeType.JSON);
}
`;

export const SAT_SET_CAT_CSV_TEMPLATE = [
  'Waktu_ISO,Email_User,Nama_Peserta,Paket_Ujian,Mode,TWK,TIU,TKP,Total_Skor,Status_NAB',
  '2026-12-09T02:00:00.000Z,peserta@contoh.id,Contoh Peserta CAT,Simulasi CAT BKN — Paket 1,CAT,110,135,198,443,LULUS NAB',
].join('\n');
