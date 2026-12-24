// Shared numbers for physics.html: twelve woods, the formulas that more than one section uses, and the sources.
// Woods: Wood Handbook FPL-GTR-282 (2021), means of small clear straight pieces at 12% moisture (Tables 5-3a, 13-5).
// G: specific gravity at 12%, Gb: on green volume. E: stiffness, GPa. Strengths in MPa: mor bending, fc push along the grain,
// fcp push across (where denting starts), fv slide along the grain, ftp pull across. H: side hardness, N. drop: height of a 22.7 kg hammer that
// breaks the test stick, mm. wml: work to maximum load, kJ/m3. cr, ct: movement per 1% moisture, across and around the rings.
// c: colour of early and late wood. est: ftp is not in the table; it is estimated from weight (Table 5-11a, 10.1 G^1.3).
const PHYS = {
  woods: [
    { id: 'white-oak', n: 'White oak', G: .68, Gb: .60, E: 12.3, mor: 105, fc: 51.3, fcp: 7.4, fv: 13.8, ftp: 5.5, H: 6000, drop: 940, wml: 102, cr: .00194, ct: .00376, c: ['#d3b588', '#a98558'] },
    { id: 'red-oak', n: 'Red oak', G: .63, Gb: .56, E: 12.5, mor: 99, fc: 46.6, fcp: 7.0, fv: 12.3, ftp: 5.5, H: 5700, drop: 1090, wml: 100, cr: .00137, ct: .00304, c: ['#dcab83', '#b07a55'] },
    { id: 'ash', n: 'White ash', G: .60, Gb: .55, E: 12.0, mor: 106, fc: 51.1, fcp: 8.0, fv: 13.2, ftp: 6.5, H: 5900, drop: 1090, wml: 115, cr: .00169, ct: .00274, c: ['#e8d2ab', '#bd9a66'] },
    { id: 'hickory', n: 'Shagbark hickory', G: .72, Gb: .64, E: 14.9, mor: 139, fc: 63.5, fcp: 12.1, fv: 16.8, ftp: 6.6, est: 1, H: 8400, drop: 1700, wml: 178, cr: .00259, ct: .00411, c: ['#dcbd93', '#b08b5e'] },
    { id: 'maple', n: 'Sugar maple', G: .63, Gb: .56, E: 12.6, mor: 109, fc: 54.0, fcp: 10.1, fv: 16.1, ftp: 5.5, est: 1, H: 6400, drop: 990, wml: 114, cr: .00165, ct: .00353, c: ['#f0dcbd', '#d3ae80'] },
    { id: 'walnut', n: 'Black walnut', G: .55, Gb: .51, E: 11.6, mor: 101, fc: 52.3, fcp: 7.0, fv: 9.4, ftp: 4.8, H: 4500, drop: 860, wml: 74, cr: .00190, ct: .00274, c: ['#86624a', '#533829'] },
    { id: 'cherry', n: 'Black cherry', G: .50, Gb: .47, E: 10.3, mor: 85, fc: 49.0, fcp: 4.8, fv: 11.7, ftp: 3.9, H: 4200, drop: 740, wml: 79, cr: .00126, ct: .00248, c: ['#cf9268', '#a9653f'] },
    { id: 'poplar', n: 'Yellow-poplar', G: .42, Gb: .40, E: 10.9, mor: 70, fc: 38.2, fcp: 3.4, fv: 8.2, ftp: 3.7, H: 2400, drop: 610, wml: 61, cr: .00158, ct: .00289, c: ['#ded3a4', '#b3a875'] },
    { id: 'fir', n: 'Douglas-fir', soft: 1, G: .48, Gb: .45, E: 13.4, mor: 85, fc: 49.9, fcp: 5.5, fv: 7.8, ftp: 2.3, H: 3200, drop: 790, wml: 68, cr: .00165, ct: .00267, c: ['#eabb86', '#a9603a'] },
    { id: 'spruce', n: 'Sitka spruce', soft: 1, G: .40, Gb: .37, E: 10.8, mor: 70, fc: 38.7, fcp: 4.0, fv: 7.9, ftp: 2.6, H: 2300, drop: 640, wml: 65, cr: .00148, ct: .00263, c: ['#ecd8b4', '#c99f6b'] },
    { id: 'pine', n: 'Eastern white pine', soft: 1, G: .35, Gb: .34, E: 8.5, mor: 59, fc: 33.1, fcp: 3.0, fv: 6.2, ftp: 2.1, H: 1700, drop: 460, wml: 47, cr: .00071, ct: .00212, c: ['#f2dbae', '#cd9c63'] },
    { id: 'cedar', n: 'Western redcedar', soft: 1, G: .32, Gb: .31, E: 7.7, mor: 51.7, fc: 31.4, fcp: 3.2, fv: 6.8, ftp: 1.5, H: 1600, drop: 430, wml: 40, cr: .00111, ct: .00234, c: ['#d49a70', '#8d533a'] },
  ],
  beech: { n: 'Beech', G: .60, E: 11.2, mor: 115.9, fc: 60.7, fv: 10.31, c: ['#e2bd96', '#c39a70'] }, // Turkish beech of the joint tests, sources kasal and kusk
  scots: { n: 'Scots pine', G: .45, fv: 6.21, c: ['#f0d3a4', '#c98f58'] }, // Scots pine of the joint tests, sources kasal and kilic
  g: 9.81,

  // Formulas. Millimetres, newtons and MPa, unless a line says something else. Angles in degrees.
  f: {
    rho: G => 1120 * G, // weight of a board at 12% moisture, kg/m3
    air: G => 1 - G * (1 / 1.5 + .12), // share of a board that is air, at 12% moisture
    dry: Gb => Gb / (1 - .265 * Gb), // specific gravity on ovendry weight and volume, from green volume
    // moisture content (%) that wood settles at. rh: 0 to 1, t: degrees C
    emc(rh, t = 21) { const W = 349 + 1.29 * t + .0135 * t * t, k = .805 + .000736 * t - .00000273 * t * t, a = 6.27 - .00938 * t - .000303 * t * t, b = 1.91 + .0407 * t - .000293 * t * t, h = k * rh; return 1800 / W * (h / (1 - h) + (a * h + 2 * a * b * h * h) / (1 + a * h + a * b * h * h)) },
    // strength at an angle to the grain (Hankinson). P: along, Q: across
    angle(P, Q, n, deg) { const s = Math.sin(deg * Math.PI / 180), c = Math.cos(deg * Math.PI / 180); return P * Q / (P * Math.pow(s, n) + Q * Math.pow(Math.max(0, c), n)) },
    // first sag of a shelf that lies loose on two supports. w: N/mm, L: span, E: GPa, b: depth, h: thickness
    sag: (w, L, E, b, h) => 5 * w * L ** 4 / (384 * E * 1000 * b * h ** 3 / 12),
    shelfStress: (w, L, b, h) => .75 * w * L * L / (b * h * h),
    creep: years => .41 * Math.pow(years, .23), // extra sag divided by first sag, solid wood indoors
    // stick in bending whose pressed side can crush. s: stress at the stretched face, fc: crushing stress.
    // Returns shares of the depth from the stretched face: c stretched part, y pressed but elastic, p crushed; and m = moment / (b h^2 / 6)
    bend(s, fc) { if (s <= fc) return { c: .5, y: .5, p: 0, m: s }; const c = fc / (s / 2 + fc + fc * fc / (2 * s)), y = c * fc / s, p = 1 - c - y; return { c, y, p, m: 6 * (s * c * c / 3 + fc * y * y / 3 + fc * p * (y + p / 2)) } },
    // split held open. E: GPa, G: J/m2, b: width, t: thickness of one arm, y: opening of one arm. Returns split length a, force F, stress at the root of the arm
    split(E, G, b, t, y) { const e = E * 1000, g = G / 1000, a = Math.pow(3 * e * t ** 3 * y * y / (4 * g), .25); return { a, F: e * b * t ** 3 * y / (4 * a ** 3), s: Math.sqrt(3 * e * g / t) } },
    // share of the shear strength that is left at a notch (Eurocode 5). al: depth left / full depth, h: depth, x: support to corner, i: taper, run over rise
    notch(al, h, x, i = 0, kn = 5) { return al >= 1 ? 1 : Math.min(1, kn * (1 + 1.1 * i ** 1.5 / Math.sqrt(h)) / (Math.sqrt(h) * (Math.sqrt(al * (1 - al)) + .8 * x / h * Math.sqrt(1 / al - al * al)))) },
    // dovetail without glue. slope: 1/8 for 1:8. squeeze: sideways squeeze for each newton of pull. crush: pull at which one tail starts to crush. L: tail length, t: board thickness
    squeeze: (slope, mu) => 1 / (2 * Math.tan(Math.atan(slope) + Math.atan(mu))),
    crush: (fcp, L, t, slope, mu) => 2 * fcp * L * t * Math.tan(Math.atan(slope) + Math.atan(mu)),
    // glued scarf 1 in n: pull and slide on the glue line, as shares of the stress in the board
    scarf: n => ({ pull: 1 / (n * n + 1), slide: n / (n * n + 1), area: Math.sqrt(1 + n * n) }),
    // bending moment that breaks a glued T joint, N m. R: rail width, W: tenon width, L: tenon length, S: shear strength. Tests: R 60, W 30 to 60, L 20 to 45, tenon 7 thick
    tenon: (R, W, L, S) => .118 * (.25 * (R - W) + .78 * W) * L ** .8 * S ** .55,
    arm: (R, W) => W / 3 + (R - W) / 2, // distance between pull and push inside a tenon joint (a model, not measured)
    // nail through a side board into a main board, pushed sideways (TR 12). D: diameter, Ls, Lm: length in side and main board, qs, qm: bearing strength of the wood in MPa, fy: yield stress of the steel (TR 12, Table A2: common nails 2.5 to 3.6 mm).
    // Returns the yield load, the mode, the number of bends, and x: depth of the lower bend below the joint
    nail(D, Ls, Lm, qs, qm, fy = 690, g = 0) {
      qs *= D; qm *= D; const M = fy * D ** 3 / 6, q = (A, B, C) => (-B + Math.sqrt(B * B - 4 * A * C)) / (2 * A), i = 1 / qs, j = 1 / qm;
      const m = { Im: qm * Lm, Is: qs * Ls, II: q((i + j) / 4, Ls / 2 + g + Lm / 2, -(qs * Ls * Ls + qm * Lm * Lm) / 4), IIIm: q(i / 2 + j / 4, g + Lm / 2, -M - qm * Lm * Lm / 4), IIIs: q(i / 4 + j / 2, Ls / 2 + g, -qs * Ls * Ls / 4 - M), IV: q((i + j) / 2, g, -2 * M) };
      const mode = Object.keys(m).reduce((a, b) => m[b] < m[a] ? b : a), P = m[mode]; return { P, mode, bends: { IIIm: 1, IIIs: 1, IV: 2 }[mode] || 0, x: mode === 'IIIs' || mode === 'IV' ? P / qm : 0 };
    },
    bearing: Gb => 114.5 * PHYS.f.dry(Gb) ** 1.84, // bearing strength under a nail or screw, MPa
    nailOut: (G, D, L) => 54.12 * G ** 2.5 * D * L, // pull-out of a smooth nail, N
    screwOut: (G, D, L) => 108.25 * G * G * D * L, // pull-out of a wood screw, N
  },

  // Tests that more than one section reads. Moments in N m, stiffness in N m per radian, loads in N. Keys: tenon width, then length, mm.
  t: {
    beech: { 30: { 20: 148, 30: 219, 40: 214, 45: 316 }, 40: { 20: 178, 30: 297, 40: 321, 45: 367 }, 50: { 20: 202, 30: 279, 40: 471, 45: 357 }, 60: { 20: 209, 30: 250, 40: 461, 45: 406 } }, // kasal
    scots: { 30: { 20: 88, 30: 122, 40: 171, 45: 162 }, 40: { 20: 116, 30: 160, 40: 176, 45: 216 }, 50: { 20: 146, 30: 183, 40: 194, 45: 264 }, 60: { 20: 191, 30: 243, 40: 328, 45: 350 } }, // kasal
    stiffBeech: { 30: { 20: 2581, 30: 2626, 40: 2823, 45: 3126 }, 40: { 20: 3394, 30: 4249, 40: 3895, 45: 3821 }, 50: { 20: 4639, 30: 4632, 40: 5932, 45: 4710 }, 60: { 20: 4527, 30: 5569, 40: 6908, 45: 5255 } }, // kasal
    chairBeech: { 30: { 30: [2292, 1312], 40: [2564, 1423], 50: [2386, 1557] }, 40: { 30: [2502, 1379], 40: [2835, 1379], 50: [2505, 1446] }, 50: { 30: [2751, 1423], 40: [3133, 1468], 50: [3545, 2180] } }, // kusk: one push, many pushes
    chairPine: { 30: { 30: 1409, 40: 1829, 50: 1934 }, 40: { 30: 1530, 40: 2097, 50: 2496 }, 50: { 30: 1503, 40: 1764, 50: 3127 } }, // kilic: one push
  },

  // Sources: key: [name, what it gave, address]. Write [[key]] in a fragment.
  src: {
  wh: ["Wood Handbook, FPL-GTR-282 (2021)", "strength, stiffness, movement, sag, glue and nails", "https://research.fs.usda.gov/treesearch/62200"],
  yosh: ["Yoshihara and Ohta, 2000", "spruce pulled at eleven angles", "https://doi.org/10.1007/BF00777364"],
  sag: ["The Sagulator", "book loads and the sag that people notice", "https://woodbin.com/calcs/sagulator/"],
  jlc: ["Hyman, 1995", "books weighed, a shelf measured", "https://www.jlconline.com/wp-content/uploads/sites/4/1995/practical-engineering-down-with-sagging-shelves-tcm96-1152873.pdf"],
  vtt: ["Gowda and others, 1996", "sag of beams in a heated room", "https://sarjaweb.vtt.fi/pdf/publications/1996/P278.pdf"],
  ec5: ["Eurocode 5 design guide (2022)", "final sag of panels, notches", "https://www.universityofgalway.ie/media/timberengineeringresearchgroup/Design-of-timber-structures_Volume2_Rules-and-formulas-according-to-Eurocode-5.pdf"],
  gerh: ["Gerhards, 2000", "2 by 4s loaded for up to 12 years", "https://research.fs.usda.gov/download/treesearch/5740.pdf"],
  moya: ["Moya and others, 2017", "stretch measured through the depth of a bent stick", "https://bioresources.cnr.ncsu.edu/wp-content/uploads/2017/07/BioRes_12_3_5896_Moya_Bano_Elastic_Behav_Fast_Growth_Pine_Compress_Bending_Tests_11911.pdf"],
  davis: ["Davis and others, 2012", "the same, in five woods", "https://doi.org/10.1515/hf.2011.180"],
  falk: ["Falk and others, 2003", "joists with drilled holes", "https://research.fs.usda.gov/download/treesearch/8562.pdf"],
  enn: ["Ennos and Ventura Oliveira, 2017", "force and energy to split wood", "https://exarc.net/ark:/88735/10312"],
  vas: ["Vasic and Stanzl-Tschegg, 2007", "splitting energy of dry and green oak", "https://giref.ulaval.ca/~deteix/bois/documents_references/article14.pdf"],
  jer: ["Jeronimidis, 1976", "energy to break wood across the fibres", "https://repository.naturalis.nl/document/551094"],
  joc: ["Jockwer and others, 2015", "notched beams", "https://doi.org/10.14288/1.0076176"],
  meck: ["Mecklenburg, Smithsonian", "wood held still while the air dries", "https://www.wbdg.org/FFC/SI/Mecklenburg-Part1-RH.pdf"],
  tsuk: ["Tsukuda and others, 2015", "grip of round tenons after one damp cycle", "https://hdl.handle.net/2115/58296"],
  fprl: ["Woodworker, January 1958", "dovetail slopes tested by the Forest Products Research Laboratory", "https://cdn.hackaday.io/files/1815197766108896/DovetailAngle.pdf"],
  atar: ["Atar and others, 2010", "glued dovetails, five slopes", "https://bioresources.cnr.ncsu.edu/BioRes_05/BioRes_05_1_0343_Atar_KUTC_Effects_Angle_Joint_Withdrawal_Str_Furniture_Const_772.pdf"],
  wang: ["Wang and others, 2020", "one dovetailed box pulled two ways", "https://bioresources.cnr.ncsu.edu/wp-content/uploads/2020/10/BioRes_15_4_9291_18073_Wang_CXGYW_Compar_Tensile_Perform_Box_Frame_Keyed_Dovetail_Joint.pdf"],
  aira: ["Aira and others, 2014", "friction of pine on pine, and of dovetail flanks", "https://materconstrucc.revistas.csic.es/index.php/materconstrucc/article/download/1482/1747/2671"],
  selbo: ["Selbo, 1975, USDA Bulletin 1512", "scarf joints in tension", "https://www.intrans.iastate.edu/wp-content/uploads/2018/08/tb1512.pdf"],
  soup: ["Souppez, 2021", "oak scarfs in bending", "https://publications.aston.ac.uk/id/eprint/43299/2/Souppez_2021_IJME_author_s_copy.pdf"],
  tr12: ["American Wood Council, TR 12", "how a pin yields", "https://awc.org/wp-content/uploads/2021/12/AWC-TR12-1510.pdf"],
  kasal: ["Kasal and others, 2013", "strength and stiffness of 32 tenon joints", "https://wfs.swst.org/index.php/wfs/article/download/655/655"],
  eck16: ["Eckelman and others, 2016", "hundreds of equal oak joints", "https://bioresources.cnr.ncsu.edu/wp-content/uploads/2016/08/BioRes_11_3_7162_Eckelman_UH_Statistical_Tolerance-Limits_Rectangular_Mortise_Tenan_Joints_9771.pdf"],
  eck17: ["Eckelman and others, 2017", "the tenon formula", "https://wfs.swst.org/index.php/wfs/article/download/2459/2336"],
  uysal: ["Uysal and Haviarova, 2018", "two dowels in place of a tenon", "https://bioresources.cnr.ncsu.edu/wp-content/uploads/2018/05/BioRes_13_3_5241_Uysal_H_Design_Val_TwoPin_Moment_Resisting_Dowel_Joints_LTL_13625.pdf"],
  likos: ["Likos and others, 2012", "shoulders tight and loose", "https://wfs.swst.org/index.php/wfs/article/download/1484/1484"],
  kusk: ["Kuskun and others, 2018", "90 beech chairs, one push and many pushes", "https://wfs.swst.org/index.php/wfs/article/download/2722/2519/7394"],
  kilic: ["Kilic and others, 2018", "45 pine chairs, and how the joints share the load", "https://bioresources.cnr.ncsu.edu/wp-content/uploads/2017/11/BioRes_13_1_0256_Kilic_KKAE_Tenon_Size_Static_Front_Loading_Perform_Wood_Chairs_Design_12049.pdf"],
  },
};
