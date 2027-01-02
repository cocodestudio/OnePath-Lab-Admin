export interface AgeRangeBand {
  id: string;
  stageName: string;
  minAge: number;
  maxAge: number;
  ageUnit: 'days' | 'months' | 'years';
  gender: 'BOTH' | 'MALE' | 'FEMALE';
  rangeType: 'numeric' | 'text';
  refMin?: number | string;
  refMax?: number | string;
  textRange?: string;
}

export interface SubTestState {
  id?: string;
  name: string;
  testCode?: string;
  method?: string;
  unit: string;
  genderRefType: string;
  rangeType: 'numeric' | 'text';
  textRefRange: string;
  refRangeMin: string;
  refRangeMax: string;
  refRangeMinMale: string;
  refRangeMaxMale: string;
  refRangeMinFemale: string;
  refRangeMaxFemale: string;
  refRangeMinChild: string;
  refRangeMaxChild: string;
  refRangeMinNewborn: string;
  refRangeMaxNewborn: string;
  ageRanges?: AgeRangeBand[];
  fieldType: string;
  valueType: string;
  customOptions: string[];
  subTests?: SubTestState[];
}

export interface MasterTestItem {
  id: string;
  name: string;
  testCode?: string;
  test_code?: string;
  category: string;
  fieldType?: string;
  field_type?: string;
  type: string;
  price: number;
  interpretation?: string;
  comment?: string;
  notes?: string;
  method?: string;
  unit?: string | null;
  genderRefType?: string;
  gender_ref_type?: string;
  rangeType?: string;
  range_type?: string;
  textRefRange?: string;
  text_ref_range?: string;
  refRangeMin?: number | null;
  ref_range_min?: number | null;
  refRangeMax?: number | null;
  ref_range_max?: number | null;
  refRangeMinMale?: number | null;
  ref_range_min_male?: number | null;
  refRangeMaxMale?: number | null;
  ref_range_max_male?: number | null;
  refRangeMinFemale?: number | null;
  ref_range_min_female?: number | null;
  refRangeMaxFemale?: number | null;
  ref_range_max_female?: number | null;
  refRangeMinChild?: number | null;
  ref_range_min_child?: number | null;
  refRangeMaxChild?: number | null;
  ref_range_max_child?: number | null;
  refRangeMinNewborn?: number | null;
  ref_range_min_newborn?: number | null;
  refRangeMaxNewborn?: number | null;
  ref_range_max_newborn?: number | null;
  ageRanges?: AgeRangeBand[];
  age_ranges?: AgeRangeBand[];
  valueType?: string;
  value_type?: string;
  customOptions?: string[] | string | null;
  custom_options?: string[] | string | null;
  customLayout?: string | null;
  custom_layout?: string | null;
  subTests?: MasterTestItem[];
  sub_tests?: MasterTestItem[];
}

export interface ExistingParameterItem {
  key: string;
  name: string;
  sourceTestName: string;
  category: string;
  unit: string;
  method: string;
  rangeSummary: string;
  subTestState: SubTestState;
}

export const CATEGORIZED_UNITS: Record<string, string[]> = {
  Hematology: ['g/dL', 'cells/cumm', '/cumm', '10^3/µL', '10^6/µL', 'mill/µL', 'fl', 'pg', '%', 'mm/hr', 'Seconds', 'Ratio', 'INR'],
  Biochemistry: ['mg/dL', 'g/dL', 'U/L', 'IU/L', 'mmol/L', 'µmol/L', 'mEq/L', 'ng/mL', 'µg/dL', 'mg/24h', 'mL/min', 'g/24h'],
  'Immunology & Hormones': ['µIU/mL', 'mIU/mL', 'pmol/L', 'nmol/L', 'ng/dL', 'pg/mL', 'copies/mL', 'Index', 'S/CO', 'AU/mL', 'BAU/mL'],
  'Urine & Microscopy': ['/HPF', '/LPF', 'Epithelial Cells/HPF', 'Pus Cells/HPF', 'RBCs/HPF', 'Casts/LPF', 'Crystals/HPF'],
  'General / Others': ['%', 'Ratio', 'Index', 'Sec', 'Min', 'Hours', 'mg/L', 'µg/mL', 'Negative/Positive'],
};

export const INBUILT_METHODS = [
  'Automated Cell Counter (Impedance & Flow Cytometry)',
  'Cyanmethemoglobin Photometric Method',
  'Enzymatic Colorimetric (GOD-POD)',
  'Hexokinase Enzymatic Method',
  'Chemiluminescence Immunoassay (CLIA)',
  'Enzyme-Linked Immunosorbent Assay (ELISA)',
  'High Performance Liquid Chromatography (HPLC)',
  'Ion Selective Electrode (ISE)',
  'Real-Time Reverse Transcription PCR (RT-PCR)',
  "Jaffe's Kinetic Method (Without Deproteinization)",
  'IFCC with Pyridoxal-5-Phosphate',
  'Westergren Modified Method (ESR)',
  'Latex Enhanced Immunoturbidimetry',
  'Reflectance Photometry / Dry Chemistry Strip',
  'Brightfield Optical Microscopy (40x/100x)',
  'Immunochromatographic Rapid Card Assay',
  'Turbidimetric Immunoassay',
  'Atomic Absorption Spectrophotometry',
  'Capillary Zone Electrophoresis',
  'Fluorescence Polarization Immunoassay (FPIA)',
];

export const QUICK_OPTION_PRESETS: { title: string; desc: string; options: string[] }[] = [
  {
    title: 'Positive / Negative',
    desc: 'Standard screening tests (VDRL, Dengue NS1, Malaria, Widal)',
    options: ['Negative', 'Positive', 'Equivocal / Borderline'],
  },
  {
    title: 'Reactive / Non-Reactive',
    desc: 'Viral serology & immunology (HIV, HBsAg, HCV, Syphilis)',
    options: ['Non-Reactive', 'Reactive', 'Weakly Reactive'],
  },
  {
    title: 'Present / Absent',
    desc: 'Microscopic findings, urine crystals, casts & parasites',
    options: ['Absent', 'Present', 'Few', 'Moderate', 'Plenty'],
  },
  {
    title: 'Normal / Abnormal',
    desc: 'Clinical cytology, histology & functional examinations',
    options: ['Normal', 'Abnormal', 'Indeterminate'],
  },
  {
    title: 'Urine Transparency / Clarity',
    desc: 'Physical examination of fluid samples',
    options: ['Clear', 'Slightly Hazy', 'Hazy', 'Turbid', 'Flocculent'],
  },
  {
    title: 'Semi-Quantitative (Trace to 4+)',
    desc: 'Urine protein, sugar, acetone & ketones',
    options: ['Negative', 'Trace', '1+ (30 mg/dL)', '2+ (100 mg/dL)', '3+ (300 mg/dL)', '4+ (1000 mg/dL)'],
  },
  {
    title: 'Urine / Fluid Appearance',
    desc: 'Colorimetric physical observations',
    options: ['Pale Yellow', 'Straw / Normal', 'Dark Yellow', 'Amber', 'Reddish / Bloody', 'Cloudy White'],
  },
  {
    title: 'Sample Adequacy',
    desc: 'Biopsy, pap smear & specimen triage',
    options: ['Satisfactory for evaluation', 'Unsatisfactory / Inadequate cellularity', 'Limited by drying artifact'],
  },
];

export const PATHOLOGY_DEPARTMENTS = [
  'Hematology',
  'Biochemistry',
  'Clinical Pathology',
  'Serology & Immunology',
  'Microbiology',
  'Histopathology',
  'Cytology',
  'Histopathology & Cytology',
  'Endocrinology',
  'Endocrinology & Hormones',
  'Molecular Biology',
  'Laboratory / Pathology',
  'Oncology Investigation',
  'Radiology / Imaging',
  'Endoscopy / Gastroenterology',
  'ENT Investigation',
  'Ophthalmology Investigation',
  'Neurology Investigation',
  'Pulmonology Investigation',
  'Pulmonology / Bronchoscopy',
  'Diagnostics - Other',
  'Investigation - Other',
];

export const DEFAULT_STANDARD_AGE_STAGES: AgeRangeBand[] = [
  { id: '1', stageName: 'Newborn (0-28 days)', minAge: 0, maxAge: 28, ageUnit: 'days', gender: 'BOTH', rangeType: 'numeric', refMin: '', refMax: '' },
  { id: '2', stageName: 'Infant (1-11 mos)', minAge: 1, maxAge: 11, ageUnit: 'months', gender: 'BOTH', rangeType: 'numeric', refMin: '', refMax: '' },
  { id: '3', stageName: 'Child (1-12 yrs)', minAge: 1, maxAge: 12, ageUnit: 'years', gender: 'BOTH', rangeType: 'numeric', refMin: '', refMax: '' },
  { id: '4', stageName: 'Adult Male (13-59)', minAge: 13, maxAge: 59, ageUnit: 'years', gender: 'MALE', rangeType: 'numeric', refMin: '', refMax: '' },
  { id: '5', stageName: 'Adult Female (13-59)', minAge: 13, maxAge: 59, ageUnit: 'years', gender: 'FEMALE', rangeType: 'numeric', refMin: '', refMax: '' },
  { id: '6', stageName: 'Senior Citizen (60+)', minAge: 60, maxAge: 120, ageUnit: 'years', gender: 'BOTH', rangeType: 'numeric', refMin: '', refMax: '' },
];

export const DEFAULT_CULTURE_TEMPLATE = `<p>Sterile after 48 Hours. Incubation at 37°C.</p><p><strong>Date of Sample Collection:</strong><br><strong>Date of Reporting:</strong></p><p><strong>Sample Type:</strong><br><strong>Organism Isolated:</strong><br><strong>Colony Count:</strong> &lt;count&gt; Cfu/ml.</p><table style="width: 100%; border-collapse: collapse; margin-top: 8px; margin-bottom: 8px;"><thead><tr><th style="width: 60px; text-align: left; border: 1px solid #cbd5e1; padding: 6px 10px; background-color: #f1f5f9;"><strong>S. No.</strong></th><th style="text-align: left; border: 1px solid #cbd5e1; padding: 6px 10px; background-color: #f1f5f9;"><strong>Antibiotic Name</strong></th><th style="width: 160px; text-align: center; border: 1px solid #cbd5e1; padding: 6px 10px; background-color: #f1f5f9;"><strong>Sensitivity (S / I / R)</strong></th></tr></thead><tbody><tr><td style="border: 1px solid #e2e8f0; padding: 6px 10px;">1</td><td style="border: 1px solid #e2e8f0; padding: 6px 10px;">AMOXYCLAV (AMC)</td><td style="border: 1px solid #e2e8f0; padding: 6px 10px; text-align: center;"></td></tr><tr><td style="border: 1px solid #e2e8f0; padding: 6px 10px;">2</td><td style="border: 1px solid #e2e8f0; padding: 6px 10px;">AMIKACIN (AK)</td><td style="border: 1px solid #e2e8f0; padding: 6px 10px; text-align: center;"></td></tr><tr><td style="border: 1px solid #e2e8f0; padding: 6px 10px;">3</td><td style="border: 1px solid #e2e8f0; padding: 6px 10px;">CEFTRIAXONE (CTR)</td><td style="border: 1px solid #e2e8f0; padding: 6px 10px; text-align: center;"></td></tr><tr><td style="border: 1px solid #e2e8f0; padding: 6px 10px;">4</td><td style="border: 1px solid #e2e8f0; padding: 6px 10px;">CIPROFLOXACIN (CIP)</td><td style="border: 1px solid #e2e8f0; padding: 6px 10px; text-align: center;"></td></tr><tr><td style="border: 1px solid #e2e8f0; padding: 6px 10px;">5</td><td style="border: 1px solid #e2e8f0; padding: 6px 10px;">MEROPENEM (MRP)</td><td style="border: 1px solid #e2e8f0; padding: 6px 10px; text-align: center;"></td></tr></tbody></table>`;

export const DEFAULT_WIDAL_TEMPLATE = `<table style="width:100%; border-collapse:collapse; margin-top:8px; margin-bottom:8px;"><thead><tr style="background-color:#f4f4f5; text-align:left;"><th style="border:1px solid #d4d4d8; padding:6px 10px; width:28%;">Antigen</th><th style="border:1px solid #d4d4d8; padding:6px 10px; text-align:center;">1/20</th><th style="border:1px solid #d4d4d8; padding:6px 10px; text-align:center;">1/40</th><th style="border:1px solid #d4d4d8; padding:6px 10px; text-align:center;">1/80</th><th style="border:1px solid #d4d4d8; padding:6px 10px; text-align:center;">1/160</th><th style="border:1px solid #d4d4d8; padding:6px 10px; text-align:center;">1/320</th></tr></thead><tbody><tr><td style="border:1px solid #d4d4d8; padding:6px 10px; font-weight:bold;">S. TYPHI "O"</td><td style="border:1px solid #d4d4d8; padding:6px 10px; text-align:center;">-</td><td style="border:1px solid #d4d4d8; padding:6px 10px; text-align:center;">-</td><td style="border:1px solid #d4d4d8; padding:6px 10px; text-align:center;">-</td><td style="border:1px solid #d4d4d8; padding:6px 10px; text-align:center;">-</td><td style="border:1px solid #d4d4d8; padding:6px 10px; text-align:center;">-</td></tr><tr><td style="border:1px solid #d4d4d8; padding:6px 10px; font-weight:bold;">S. TYPHI "H"</td><td style="border:1px solid #d4d4d8; padding:6px 10px; text-align:center;">-</td><td style="border:1px solid #d4d4d8; padding:6px 10px; text-align:center;">-</td><td style="border:1px solid #d4d4d8; padding:6px 10px; text-align:center;">-</td><td style="border:1px solid #d4d4d8; padding:6px 10px; text-align:center;">-</td><td style="border:1px solid #d4d4d8; padding:6px 10px; text-align:center;">-</td></tr><tr><td style="border:1px solid #d4d4d8; padding:6px 10px; font-weight:bold;">S. PARATYPHI "AH"</td><td style="border:1px solid #d4d4d8; padding:6px 10px; text-align:center;">-</td><td style="border:1px solid #d4d4d8; padding:6px 10px; text-align:center;">-</td><td style="border:1px solid #d4d4d8; padding:6px 10px; text-align:center;">-</td><td style="border:1px solid #d4d4d8; padding:6px 10px; text-align:center;">-</td><td style="border:1px solid #d4d4d8; padding:6px 10px; text-align:center;">-</td></tr><tr><td style="border:1px solid #d4d4d8; padding:6px 10px; font-weight:bold;">S. PARATYPHI "BH"</td><td style="border:1px solid #d4d4d8; padding:6px 10px; text-align:center;">-</td><td style="border:1px solid #d4d4d8; padding:6px 10px; text-align:center;">-</td><td style="border:1px solid #d4d4d8; padding:6px 10px; text-align:center;">-</td><td style="border:1px solid #d4d4d8; padding:6px 10px; text-align:center;">-</td><td style="border:1px solid #d4d4d8; padding:6px 10px; text-align:center;">-</td></tr></tbody></table><p>Result: <strong>Negative</strong></p>`;

export const DEFAULT_BIOPSY_TEMPLATE = `<p><strong>SPECIMEN:</strong> Tissue Biopsy in 10% Neutral Buffered Formalin</p><p><strong>CLINICAL HISTORY / DIAGNOSIS:</strong> &lt;Clinical indication &amp; anatomical biopsy site&gt;</p><p><strong>GROSS EXAMINATION:</strong><br>Received single formalin-fixed tissue specimen measuring &lt;dimensions&gt; cm.</p><p><strong>MICROSCOPIC EXAMINATION:</strong><br>Sections studied show mild chronic inflammatory infiltrate with no evidence of dysplasia or malignancy.</p><p><strong>IMPRESSION / DIAGNOSIS:</strong><br><strong>BIOPSY EXAMINATION CONSISTENT WITH: &lt;SPECIFY DIAGNOSIS&gt;</strong></p>`;

export function sanitizeCatalogHtml(dirty?: string | null): string {
  return String(dirty || '')
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^>]*>(?:[\s\S]*?<\/iframe>)?/gi, '')
    .replace(/<(?:object|embed|svg|math|form|meta)\b[^>]*>(?:[\s\S]*?<\/(?:object|embed|svg|math|form)>)?/gi, '')
    .replace(/[\s/\\"'`]+on[a-zA-Z0-9_]+\s*=\s*(?:'[^']*'|"[^"]*"|`[^`]*`|[^\s>]+)/gi, '')
    .replace(/(href|src|xlink:href|action)\s*=\s*(['"]?)\s*(?:&#?\w+;|\s)*(?:javascript|vbscript):/gi, '$1=$2about:blank#blocked:');
}

export function isMeaningfulContent(html?: string | null): boolean {
  if (!html || typeof html !== 'string') return false;
  const stripped = html.replace(/<[^>]*>/g, '').trim();
  if (stripped.length > 0) return true;
  return html.includes('<table') || html.includes('<img') || html.includes('<tr') || html.includes('<td') || html.includes('<th');
}

export function isGenuineCustomEditorTest(test: any): boolean {
  if (!test) return false;
  const name = String(test.name || '').trim().toLowerCase();
  const category = String(test.category || '').trim().toLowerCase();
  const fieldType = test.fieldType || test.field_type;
  const customLayout = test.customLayout || test.custom_layout;
  const subs = Array.isArray(test.subTests) ? test.subTests : Array.isArray(test.sub_tests) ? test.sub_tests : [];
  const isStructuredMulti = fieldType === 'Multiple Field' || subs.length > 0;
  if (fieldType === 'Custom Editor' && customLayout && String(customLayout).trim().length > 0 && customLayout !== '<p></p>') {
    return true;
  }
  if (name.includes('culture')) return !isStructuredMulti;
  if (name.includes('widal') && (name.includes('slide') || fieldType === 'Custom Editor')) return true;
  if (category.includes('histopath') || category.includes('cytopath') || name.includes('biopsy') || name.includes('fnac')) return true;
  return fieldType === 'Custom Editor';
}

export function getCustomEditorInitialTemplate(test: { name?: string; category?: string; customLayout?: string | null; custom_layout?: string | null }): string {
  const existing = test.customLayout || test.custom_layout;
  if (existing && existing.trim() && existing !== '<p></p>') return existing;
  const name = String(test.name || '').toLowerCase();
  const cat = String(test.category || '').toLowerCase();
  if (name.includes('culture')) return DEFAULT_CULTURE_TEMPLATE;
  if (name.includes('widal')) return DEFAULT_WIDAL_TEMPLATE;
  if (name.includes('biopsy') || cat.includes('histopath') || cat.includes('cytopath') || name.includes('fnac')) {
    return DEFAULT_BIOPSY_TEMPLATE;
  }
  return '<p>Clinical and microscopic evaluation within normal reference limits.</p>';
}

export function getPaginationRange(current: number, total: number): (number | string)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, '...', total];
  if (current >= total - 3) return [1, '...', total - 4, total - 3, total - 2, total - 1, total];
  return [1, '...', current - 1, current, current + 1, '...', total];
}

export function mapRawTestToSubTestState(raw: any): SubTestState {
  const safeVal = (v: any) => (v !== null && v !== undefined ? String(v) : '');
  const nestedRaw = Array.isArray(raw.subTests) ? raw.subTests : Array.isArray(raw.sub_tests) ? raw.sub_tests : [];
  const rawAge = raw.ageRanges ?? raw.age_ranges;
  const ageRanges: AgeRangeBand[] = Array.isArray(rawAge) ? JSON.parse(JSON.stringify(rawAge)) : [];
  const rawOpts = raw.customOptions ?? raw.custom_options;
  let customOptions: string[] = [];
  if (Array.isArray(rawOpts)) customOptions = [...rawOpts];
  else if (typeof rawOpts === 'string' && rawOpts.trim().startsWith('[')) {
    try { customOptions = JSON.parse(rawOpts); } catch {}
  }

  return {
    id: raw.id,
    name: String(raw.name || '').trim(),
    testCode: raw.testCode || raw.test_code || undefined,
    method: String(raw.method || '').trim(),
    unit: String(raw.unit || '').trim(),
    genderRefType: raw.genderRefType || raw.gender_ref_type || 'BOTH',
    rangeType: String(raw.rangeType || raw.range_type || 'numeric').toLowerCase() === 'text' ? 'text' : 'numeric',
    textRefRange: String(raw.textRefRange || raw.text_ref_range || ''),
    refRangeMin: safeVal(raw.refRangeMin ?? raw.ref_range_min),
    refRangeMax: safeVal(raw.refRangeMax ?? raw.ref_range_max),
    refRangeMinMale: safeVal(raw.refRangeMinMale ?? raw.ref_range_min_male),
    refRangeMaxMale: safeVal(raw.refRangeMaxMale ?? raw.ref_range_max_male),
    refRangeMinFemale: safeVal(raw.refRangeMinFemale ?? raw.ref_range_min_female),
    refRangeMaxFemale: safeVal(raw.refRangeMaxFemale ?? raw.ref_range_max_female),
    refRangeMinChild: safeVal(raw.refRangeMinChild ?? raw.ref_range_min_child),
    refRangeMaxChild: safeVal(raw.refRangeMaxChild ?? raw.ref_range_max_child),
    refRangeMinNewborn: safeVal(raw.refRangeMinNewborn ?? raw.ref_range_min_newborn),
    refRangeMaxNewborn: safeVal(raw.refRangeMaxNewborn ?? raw.ref_range_max_newborn),
    ageRanges,
    fieldType: nestedRaw.length > 0 ? 'Multiple Field' : (raw.fieldType || raw.field_type || 'Single Field'),
    valueType: raw.valueType || raw.value_type || 'Numeric',
    customOptions,
    subTests: nestedRaw.map((c: any) => mapRawTestToSubTestState(c)),
  };
}

function summarizeRange(raw: any): string {
  const rt = String(raw.rangeType || raw.range_type || '').toLowerCase();
  if (rt === 'text' && (raw.textRefRange || raw.text_ref_range)) {
    return String(raw.textRefRange || raw.text_ref_range).slice(0, 40);
  }
  const ageRanges = raw.ageRanges ?? raw.age_ranges;
  if (Array.isArray(ageRanges) && ageRanges.length > 0) return `${ageRanges.length} Age Intervals`;
  const gType = String(raw.genderRefType || raw.gender_ref_type || '').toUpperCase();
  if (gType === 'GENDER_SPECIFIC') {
    const mMin = raw.refRangeMinMale ?? raw.ref_range_min_male ?? '';
    const mMax = raw.refRangeMaxMale ?? raw.ref_range_max_male ?? '';
    const fMin = raw.refRangeMinFemale ?? raw.ref_range_min_female ?? '';
    const fMax = raw.refRangeMaxFemale ?? raw.ref_range_max_female ?? '';
    return `M: ${mMin}-${mMax} | F: ${fMin}-${fMax}`;
  }
  const min = raw.refRangeMin ?? raw.ref_range_min;
  const max = raw.refRangeMax ?? raw.ref_range_max;
  if (min !== null && min !== undefined && max !== null && max !== undefined) return `${min} - ${max}`;
  return 'Default / Custom';
}

export function buildExistingParametersCatalog(tests: MasterTestItem[]): ExistingParameterItem[] {
  if (!Array.isArray(tests)) return [];
  const items: ExistingParameterItem[] = [];
  const seen = new Set<string>();

  const pushCandidate = (raw: any, sourceTestName: string, category: string) => {
    const n = String(raw?.name || '').trim();
    if (!n) return;
    const unit = String(raw?.unit || '').trim();
    const rangeSummary = summarizeRange(raw);
    const dedupKey = `${n.toLowerCase()}||${unit.toLowerCase()}||${rangeSummary.toLowerCase()}`;
    if (seen.has(dedupKey)) return;
    seen.add(dedupKey);
    items.push({
      key: `${dedupKey}||${items.length}`,
      name: n,
      sourceTestName,
      category: category || 'General',
      unit,
      method: String(raw?.method || '').trim(),
      rangeSummary,
      subTestState: mapRawTestToSubTestState(raw),
    });
  };

  tests.forEach((t) => {
    if (!t || !t.name) return;
    const cat = t.category || 'General';
    const subs = Array.isArray(t.subTests) ? t.subTests : Array.isArray(t.sub_tests) ? t.sub_tests : [];
    if (subs.length === 0) {
      if ((t.fieldType || t.field_type) !== 'Custom Editor') pushCandidate(t, t.name, cat);
      return;
    }
    subs.forEach((sub) => {
      pushCandidate(sub, t.name, cat);
      const nested = Array.isArray(sub.subTests) ? sub.subTests : Array.isArray(sub.sub_tests) ? sub.sub_tests : [];
      nested.forEach((ss) => pushCandidate(ss, `${t.name} -> ${sub.name}`, cat));
    });
  });

  return items;
}
