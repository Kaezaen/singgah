// Where the 77 places stand on Adit's two painted maps, in map units. Drawn for looks, never coordinates.
import { readFileSync, writeFileSync } from 'node:fs';
const M = JSON.parse(readFileSync('marks.json')), S = JSON.parse(readFileSync('shore.json'));
// The beach on the phone map stands a little lower than in the proposal, so it covers the painted palm behind it.
M['pantai-air-manis'].at.tall[0] += 8; M['pantai-air-manis'].at.tall[1] += 22;
// The lake clears the filter row on small laptops.
M['danau-maninjau'].at.wide[1] += 16;
const P = {
  // Pasaman and Pasaman Barat
  'pulau-panjang': [[112, 292], [82, 596]], 'pohon-seribu-sasak': [[250, 296], [92, 520]], 'rimbo-panti': [[272, 280], [418, 352]], 'museum-tuanku-imam-bonjol': [[652, 280], [455, 372]],
  // Agam
  'museum-buya-hamka': [[414, 436], [214, 566]], 'kelok-44': [[640, 366], [404, 440]], 'puncak-lawang': [[672, 322], [398, 492]], 'cagar-alam-batang-palupuh': [[918, 280], [650, 440]], 'danau-tarusan-kamang': [[946, 326], [668, 540]],
  // Bukittinggi
  'ngarai-sianok': [[668, 398], [392, 552]], 'janjang-koto-gadang': [[652, 440], [384, 600]], 'lobang-jepang': [[696, 466], [392, 650]], 'benteng-fort-de-kock': [[914, 388], [664, 596]],
  // Lima Puluh Kota and Payakumbuh
  'menhir-maek': [[1002, 280], [606, 372]], 'lembah-harau': [[1180, 290], [700, 442]], 'kelok-sembilan': [[1262, 280], [702, 396]], 'kapalo-banda-taram': [[1236, 334], [706, 500]], 'ngalau-indah': [[1104, 372], [712, 566]], 'padang-mangateh': [[1190, 414], [668, 650]],
  // Tanah Datar
  'panorama-tabek-patah': [[1016, 418], [640, 706]], 'puncak-pato': [[1268, 490], [700, 740]], 'batu-angkek-angkek': [[1214, 516], [560, 744]], 'batu-batikam': [[1222, 598], [676, 818]], 'nagari-tuo-pariangan': [[892, 540], [470, 744]], 'nagari-sumpu': [[896, 626], [436, 1070]],
  // Padang Panjang and the road to it
  'air-terjun-proklamator': [[688, 512], [306, 686]], 'air-terjun-lembah-anai': [[676, 560], [290, 732]], 'lubuk-mata-kucing': [[790, 538], [348, 706]], 'kubu-gadang': [[838, 556], [352, 752]], 'pdikm-padang-panjang': [[796, 588], [320, 778]],
  // Pariaman and Padang Pariaman
  'konservasi-penyu-pariaman': [[496, 526], [282, 884]], 'pantai-gandoriah': [[548, 566], [298, 926]], 'pantai-kata': [[604, 604], [316, 968]], 'pulau-angso-duo': [[436, 560], [230, 892]],
  'green-talao-park': [[672, 646], [338, 1008]], 'makam-syekh-burhanuddin': [[694, 622], [360, 972]], 'pantai-tiram': [[706, 680], [354, 1052]], 'air-terjun-nyarai': [[738, 642], [412, 1048]],
  // Padang
  'pantai-padang': [[772, 712], [404, 1146]], 'masjid-raya-sumatera-barat': [[778, 676], [440, 1120]], 'museum-adityawarman': [[800, 692], [462, 1148]], 'kota-tua-padang': [[816, 680], [498, 1126]], 'jembatan-siti-nurbaya': [[830, 696], [490, 1182]], 'gunung-padang': [[812, 712], [522, 1166]],
  'air-terjun-lubuk-hitam': [[1116, 862], [664, 1366]], 'pulau-sirandah': [[770, 884], [430, 1322]], 'pulau-pasumpahan': [[826, 918], [454, 1352]],
  // Solok
  'danau-singkarak': [[1104, 778], [566, 1080]], 'agrowisata-payo': [[1186, 760], [632, 1092]], 'pulau-belibis': [[1236, 744], [668, 1070]], 'kebun-teh-alahan-panjang': [[1240, 806], [700, 1140]], 'danau-talang': [[1218, 852], [682, 1180]], 'danau-kembar-alahan-panjang': [[1294, 842], [712, 1190]],
  // Sawahlunto, Sijunjung, Dharmasraya
  'museum-kereta-api-sawahlunto': [[1346, 622], [666, 900]], 'lubang-mbah-soero': [[1398, 634], [690, 930]], 'museum-goedang-ransoem': [[1366, 672], [668, 956]], 'silungkang': [[1412, 694], [694, 982]],
  'perkampungan-adat-nagari-sijunjung': [[1450, 580], [700, 852]], 'geopark-silokek': [[1436, 526], [708, 806]], 'candi-padang-roco': [[1548, 772], [712, 1044]],
  // Solok Selatan
  'saribu-rumah-gadang': [[1396, 920], [712, 1420]], 'geyser-sapan-maluluang': [[1412, 962], [706, 1384]], 'air-terjun-tangsi-ampek': [[1536, 930], [704, 1346]], 'goa-batu-kapal': [[1552, 872], [706, 1296]],
  // Pesisir Selatan
  'kawasan-mandeh': [[1124, 934], [622, 1400]], 'bukit-langkisau': [[1218, 936], [700, 1476]], 'pantai-carocok-painan': [[1186, 966], [664, 1444]], 'pulau-cubadak': [[960, 968], [488, 1398]],
  // Mentawai: Siberut is the northern island, Sipora the next one
  'taman-nasional-siberut': [[92, 556], [78, 884]], 'air-terjun-kulukubuk': [[182, 612], [110, 908]], 'pantai-mapaddegat': [[74, 694], [72, 994]], 'pulau-awera': [[104, 712], [96, 1012]],
};
// The phone map has 140 units of extra sky on top.
const SKY = 140; for (const d of Object.values(M)) d.at.tall[1] += SKY;
const at = Object.fromEntries(Object.entries(P).map(([k, [w, [x, y]]]) => ['sumbar-' + k, [w, [x, y + SKY]]]));
const marks = Object.fromEntries(Object.entries(M).map(([k, d]) => {
  const side = ['wide', 'tall'].map((s) => {
    const [x, y, w, h] = d.at[s], b = d.bands, l = Math.min(...b.map((r) => r[0])), r = Math.max(...b.map((q) => q[2])), t = b[0][1], u = b[b.length - 1][3];
    const px = x + w * ((l + r) / 2), py = y + h * u, off = (a, c, e, f) => [x + w * a - px, y + h * c - py, w * (e - a), h * (f - c)].map((n) => Math.round(n * 10) / 10);
    return { at: [Math.round(px * 10) / 10, Math.round(py * 10) / 10], pic: [x - px, y - py, w, h].map((n) => Math.round(n * 10) / 10), box: off(l, t, r, u), rows: b.map((q) => off(...q)) };
  });
  return ['sumbar-' + k, { at: side.map((s) => s.at), pic: side.map((s) => s.pic), box: side.map((s) => s.box), rows: side.map((s) => s.rows) }];
}));
const coast = ['wide', 'tall'].map((s, n) => S[s].coast.filter((c, i) => i % 2 === 0).map(([y, x]) => [y + n * SKY, x]));
if (Object.keys(at).length !== 72) throw new Error('places ' + Object.keys(at).length);
writeFileSync('page/at.json', JSON.stringify({ at, marks, coast })); console.log(Object.keys(at).length, JSON.stringify(marks['sumbar-jam-gadang']));
