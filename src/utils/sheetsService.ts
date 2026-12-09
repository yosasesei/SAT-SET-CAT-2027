import type {
  AuthUserProfile,
  HasilTryOut,
  LeaderboardEntry,
  SpreadsheetConnection,
} from '../types/cpns';

const SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';

export function extractSpreadsheetId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]{15,120})/);
  if (urlMatch) {
    return urlMatch[1];
  }
  if (/^[a-zA-Z0-9-_]{15,120}$/.test(trimmed)) {
    return trimmed;
  }
  return null;
}

export function validateAppsScriptUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    if (parsed.hostname !== 'script.google.com') return null;
    if (!parsed.pathname.startsWith('/macros/s/')) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function maskEmail(email: string): string {
  const parts = email.split('@');
  if (parts.length !== 2) return email;
  const local = parts[0];
  if (local.length <= 2) return `${local[0] ?? '*'}***@${parts[1]}`;
  return `${local.slice(0, 2)}***${local.slice(-1)}@${parts[1]}`;
}

export function rankLeaderboardFromRows(rows: string[][]): LeaderboardEntry[] {
  if (!Array.isArray(rows) || rows.length <= 1) return [];

  const byUser = new Map<
    string,
    {
      nama: string;
      email: string;
      paketTerbaik: string;
      twk: number;
      tiu: number;
      tkp: number;
      totalSkor: number;
      lulusNab: boolean;
      jumlahSesi: number;
      tanggalIso: string;
    }
  >();

  // Expected Riwayat_Skor columns:
  // [0]=Waktu_ISO, [1]=Email, [2]=Nama, [3]=Paket, [4]=Mode, [5]=TWK, [6]=TIU, [7]=TKP, [8]=Total_Skor, [9]=Status_NAB
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length < 9) continue;
    const tanggalIso = String(row[0] ?? '');
    const email = String(row[1] ?? '').trim().toLowerCase();
    const nama = String(row[2] ?? '').trim() || 'Peserta CAT';
    const paket = String(row[3] ?? 'Simulasi SKD');
    const twk = Number(row[5]) || 0;
    const tiu = Number(row[6]) || 0;
    const tkp = Number(row[7]) || 0;
    const totalSkor = Number(row[8]) || twk + tiu + tkp;
    const statusText = String(row[9] ?? '').toUpperCase();
    const lulusNab = statusText.includes('LULUS') || statusText === 'TRUE' || statusText === 'OPTIMAL';

    const key = email || nama.toLowerCase();
    const prev = byUser.get(key);
    if (!prev) {
      byUser.set(key, {
        nama,
        email: email || nama,
        paketTerbaik: paket,
        twk,
        tiu,
        tkp,
        totalSkor,
        lulusNab,
        jumlahSesi: 1,
        tanggalIso,
      });
    } else {
      prev.jumlahSesi += 1;
      const isBetter =
        totalSkor > prev.totalSkor ||
        (totalSkor === prev.totalSkor && tkp > prev.tkp) ||
        (totalSkor === prev.totalSkor && tkp === prev.tkp && tiu > prev.tiu);
      if (isBetter) {
        prev.nama = nama;
        prev.paketTerbaik = paket;
        prev.twk = twk;
        prev.tiu = tiu;
        prev.tkp = tkp;
        prev.totalSkor = totalSkor;
        prev.lulusNab = lulusNab;
        prev.tanggalIso = tanggalIso;
      }
    }
  }

  const sorted = Array.from(byUser.values()).sort((a, b) => {
    if (b.totalSkor !== a.totalSkor) return b.totalSkor - a.totalSkor;
    if (b.tkp !== a.tkp) return b.tkp - a.tkp;
    if (b.tiu !== a.tiu) return b.tiu - a.tiu;
    if (b.twk !== a.twk) return b.twk - a.twk;
    return a.tanggalIso.localeCompare(b.tanggalIso);
  });

  return sorted.map((entry, idx) => ({
    peringkat: idx + 1,
    ...entry,
  }));
}

interface SpreadsheetMetadataResponse {
  spreadsheetId: string;
  spreadsheetUrl: string;
  properties: { title: string };
  sheets: Array<{
    properties: {
      sheetId: number;
      title: string;
      index: number;
    };
  }>;
}

export async function getSpreadsheetMetadata(
  accessToken: string,
  spreadsheetId: string
): Promise<{
  title: string;
  spreadsheetUrl: string;
  sheetTitles: string[];
}> {
  const res = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}?fields=spreadsheetId,spreadsheetUrl,properties.title,sheets.properties`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gagal membaca metadata Google Sheets (${res.status}): ${errText}`);
  }
  const data = (await res.json()) as SpreadsheetMetadataResponse;
  return {
    title: data.properties?.title || 'SAT-SET-CAT Leaderboard',
    spreadsheetUrl:
      data.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
    sheetTitles: (data.sheets ?? []).map((s) => s.properties.title),
  };
}

export async function createSatSetCatSpreadsheet(
  accessToken: string,
  user: AuthUserProfile
): Promise<SpreadsheetConnection> {
  const createRes = await fetch(SHEETS_API_BASE, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title: `SAT-SET-CAT — Leaderboard & Rekap Skor (${user.displayName})`,
        locale: 'id_ID',
      },
      sheets: [
        {
          properties: {
            title: 'Leaderboard',
            index: 0,
            gridProperties: { frozenRowCount: 1 },
          },
        },
        {
          properties: {
            title: 'Riwayat_Skor',
            index: 1,
            gridProperties: { frozenRowCount: 1 },
          },
        },
        {
          properties: {
            title: 'Peserta_Akses',
            index: 2,
            gridProperties: { frozenRowCount: 1 },
          },
        },
      ],
    }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Gagal membuat Spreadsheet (${createRes.status}): ${errText}`);
  }

  const created = (await createRes.json()) as SpreadsheetMetadataResponse;
  const spreadsheetId = created.spreadsheetId;
  const spreadsheetUrl =
    created.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;

  const leaderboardTabId =
    created.sheets.find((s) => s.properties.title === 'Leaderboard')?.properties.sheetId ?? 0;
  const riwayatTabId =
    created.sheets.find((s) => s.properties.title === 'Riwayat_Skor')?.properties.sheetId ?? 1;

  // Populate clean headers and leaderboard QUERY/SORT formula
  const seedValuesRes = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: [
          {
            range: "'Leaderboard'!A1:I2",
            values: [
              [
                'Peringkat',
                'Nama_Peserta',
                'Email_Peserta',
                'Paket_Terbaik',
                'TWK',
                'TIU',
                'TKP',
                'Total_Skor',
                'Status_NAB',
              ],
              [
                '=IF(COUNTA(Riwayat_Skor!A2:A)=0;"";SEQUENCE(ROWS(B2:B)))',
                '=IFERROR(SORT(QUERY(Riwayat_Skor!B2:J;"SELECT C, B, MAX(D), MAX(F), MAX(G), MAX(H), MAX(I), MAX(J) WHERE B IS NOT NULL GROUP BY B, C");7;FALSE); "Belum ada data skor")',
                '',
                '',
                '',
                '',
                '',
                '',
                '',
              ],
            ],
          },
          {
            range: "'Riwayat_Skor'!A1:J1",
            values: [
              [
                'Waktu_ISO',
                'Email_User',
                'Nama_Peserta',
                'Paket_Ujian',
                'Mode',
                'TWK',
                'TIU',
                'TKP',
                'Total_Skor',
                'Status_NAB',
              ],
            ],
          },
          {
            range: "'Peserta_Akses'!A1:D2",
            values: [
              ['Email_Google', 'Nama_Lengkap', 'Peran', 'Status_Akses'],
              [user.email, user.displayName, 'OWNER', 'AKTIF'],
            ],
          },
        ],
      }),
    }
  );

  if (!seedValuesRes.ok) {
    const errText = await seedValuesRes.text();
    throw new Error(`Spreadsheet terbuat, tetapi gagal mengisi header (${seedValuesRes.status}): ${errText}`);
  }

  // Apply Dark Sage & Burnished Gold header styling to both main sheets
  await fetch(`${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      requests: [leaderboardTabId, riwayatTabId].map((sheetId) => ({
        repeatCell: {
          range: { sheetId, startRowIndex: 0, endRowIndex: 1 },
          cell: {
            userEnteredFormat: {
              backgroundColor: { red: 0.086, green: 0.125, blue: 0.11 },
              textFormat: {
                foregroundColor: { red: 0.902, green: 0.796, blue: 0.478 },
                bold: true,
              },
            },
          },
          fields: 'userEnteredFormat(backgroundColor,textFormat)',
        },
      })),
    }),
  });

  return {
    spreadsheetId,
    spreadsheetUrl,
    judul: created.properties.title,
    sheetLeaderboard: 'Leaderboard',
    sheetRiwayat: 'Riwayat_Skor',
  };
}

export async function appendScoreToSheet(
  accessToken: string,
  connection: SpreadsheetConnection,
  user: AuthUserProfile,
  hasilList: HasilTryOut[]
): Promise<LeaderboardEntry[]> {
  if (hasilList.length === 0) {
    return fetchLeaderboardFromSheet(accessToken, connection);
  }

  // Inspect spreadsheet metadata first per Sheets best practice
  const meta = await getSpreadsheetMetadata(accessToken, connection.spreadsheetId);
  const riwayatSheet = meta.sheetTitles.includes(connection.sheetRiwayat)
    ? connection.sheetRiwayat
    : meta.sheetTitles[1] ?? meta.sheetTitles[0];

  const rows = hasilList.map((h) => [
    h.tanggalIso,
    user.email,
    user.displayName,
    h.judulPaket,
    h.mode.toUpperCase(),
    String(h.perSubtes.TWK.skor),
    String(h.perSubtes.TIU.skor),
    String(h.perSubtes.TKP.skor),
    String(h.totalSkor),
    h.lulusNab ? 'LULUS NAB' : 'BELUM NAB',
  ]);

  const appendRes = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(connection.spreadsheetId)}/values/${encodeURIComponent(`'${riwayatSheet}'!A:J`)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: rows }),
    }
  );

  if (!appendRes.ok) {
    const errText = await appendRes.text();
    throw new Error(`Gagal mengirim skor ke Google Sheets (${appendRes.status}): ${errText}`);
  }

  return fetchLeaderboardFromSheet(accessToken, connection);
}

export async function fetchLeaderboardFromSheet(
  accessToken: string,
  connection: SpreadsheetConnection
): Promise<LeaderboardEntry[]> {
  const meta = await getSpreadsheetMetadata(accessToken, connection.spreadsheetId);
  const riwayatSheet = meta.sheetTitles.includes(connection.sheetRiwayat)
    ? connection.sheetRiwayat
    : meta.sheetTitles[1] ?? meta.sheetTitles[0];

  const res = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(connection.spreadsheetId)}/values/${encodeURIComponent(`'${riwayatSheet}'!A1:J1000`)}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gagal membaca Leaderboard dari Google Sheets (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as { values?: string[][] };
  return rankLeaderboardFromRows(data.values ?? []);
}

export async function fetchLeaderboardFromAppsScript(
  appsScriptUrl: string,
  accessToken: string
): Promise<LeaderboardEntry[]> {
  const safeUrl = validateAppsScriptUrl(appsScriptUrl);
  if (!safeUrl) {
    throw new Error('URL Google Apps Script tidak valid. Harus berawal https://script.google.com/macros/s/...');
  }

  const target = new URL(safeUrl);
  target.searchParams.set('action', 'leaderboard');
  target.searchParams.set('access_token', accessToken);

  const res = await fetch(target.toString(), {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (!res.ok) {
    throw new Error(`Apps Script merespons HTTP ${res.status}`);
  }

  const json = (await res.json()) as {
    ok?: boolean;
    error?: string;
    leaderboard?: LeaderboardEntry[];
  };
  if (!json.ok) {
    throw new Error(json.error || 'Akses leaderboard ditolak oleh Google Apps Script.');
  }
  return json.leaderboard ?? [];
}
