'use client';

import { useState } from 'react';

type Hospital = {
  id: number;
  ar: string;
  en: string;
  areaAr: string;
  areaEn: string;
  beds: number;
  occupied: number;
  er: number;
  icu: number;
};

type Ambulance = {
  id: string;
  destinationAr: string;
  destinationEn: string;
  eta: number;
  caseId: string;
  statusAr: string;
  statusEn: string;
};

type EventItem = {
  id: number;
  type: string;
  enType: string;
  text: string;
  enText: string;
  time: string;
};

type Page =
  | 'dashboard'
  | 'hospitals'
  | 'forecast'
  | 'ambulances'
  | 'decision'
  | 'simulation'
  | 'activity';

const initialHospitals: Hospital[] = [
  {
    id: 1,
    ar: 'مستشفى النور التخصصي',
    en: 'Al Noor Specialist Hospital',
    areaAr: 'شمال الرياض',
    areaEn: 'North Riyadh',
    beds: 250,
    occupied: 210,
    er: 82,
    icu: 88,
  },
  {
    id: 2,
    ar: 'مستشفى السلام العام',
    en: 'Al Salam General Hospital',
    areaAr: 'وسط الرياض',
    areaEn: 'Central Riyadh',
    beds: 180,
    occupied: 108,
    er: 55,
    icu: 62,
  },
  {
    id: 3,
    ar: 'مستشفى الأمل الطبي',
    en: 'Al Amal Medical Hospital',
    areaAr: 'جنوب الرياض',
    areaEn: 'South Riyadh',
    beds: 220,
    occupied: 176,
    er: 79,
    icu: 75,
  },
];

const ambulances: Ambulance[] = [
  {
    id: 'AMB-101',
    destinationAr: 'مستشفى النور التخصصي',
    destinationEn: 'Al Noor Specialist Hospital',
    eta: 8,
    caseId: 'CASE-2041',
    statusAr: 'في الطريق',
    statusEn: 'En route',
  },
  {
    id: 'AMB-204',
    destinationAr: 'مستشفى السلام العام',
    destinationEn: 'Al Salam General Hospital',
    eta: 5,
    caseId: 'CASE-2042',
    statusAr: 'متجهة للمستشفى',
    statusEn: 'Heading to hospital',
  },
  {
    id: 'AMB-307',
    destinationAr: 'مستشفى الأمل الطبي',
    destinationEn: 'Al Amal Medical Hospital',
    eta: 12,
    caseId: 'CASE-2043',
    statusAr: 'في الطريق',
    statusEn: 'En route',
  },
];

const initialEvents: EventItem[] = [
  {
    id: 1,
    type: 'تحديث',
    enType: 'Update',
    text: 'تم تحديث حالة الطاقة الاستيعابية للمستشفيات.',
    enText: 'Hospital capacity status has been updated.',
    time: '09:42',
  },
  {
    id: 2,
    type: 'إسعاف',
    enType: 'Ambulance',
    text: 'تم تسجيل وصول إسعاف افتراضي إلى شبكة المستشفيات.',
    enText: 'A simulated ambulance arrival was registered.',
    time: '09:38',
  },
];

export default function Home() {
  const [lang, setLang] = useState<'ar' | 'en'>('ar');
  const [page, setPage] = useState<Page>('dashboard');
  const [selected, setSelected] = useState(1);
  const [hospitals, setHospitals] = useState<Hospital[]>(initialHospitals);
  const [simulation, setSimulation] = useState(false);
  const [events, setEvents] = useState<EventItem[]>(initialEvents);

  const isAr = lang === 'ar';

  const t = (ar: string, en: string) => (isAr ? ar : en);

  const totalBeds = hospitals.reduce((sum, h) => sum + h.beds, 0);
  const totalOccupied = hospitals.reduce((sum, h) => sum + h.occupied, 0);
  const availableBeds = totalBeds - totalOccupied;

  const averageER = Math.round(
    hospitals.reduce((sum, h) => sum + h.er, 0) / hospitals.length
  );

  const averageICU = Math.round(
    hospitals.reduce((sum, h) => sum + h.icu, 0) / hospitals.length
  );

  const operationalPressure = Math.round(
    averageER * 0.4 + averageICU * 0.4 + (totalOccupied / totalBeds) * 100 * 0.2
  );

  const selectedHospital =
    hospitals.find((hospital) => hospital.id === selected) || hospitals[0];

  const getReadiness = (hospital: Hospital) => {
    const occupancy = (hospital.occupied / hospital.beds) * 100;

    if (occupancy >= 90 || hospital.er >= 85 || hospital.icu >= 90) {
      return t('ضغط مرتفع', 'High pressure');
    }

    if (occupancy >= 75 || hospital.er >= 70 || hospital.icu >= 75) {
      return t('ضغط متوسط', 'Moderate pressure');
    }

    return t('طاقة متاحة', 'Available capacity');
  };

  const getPressureLabel = (value: number) => {
    if (value >= 80) {
      return {
        text: t('مرتفع', 'High'),
        className: 'bg-red-50 text-red-600 border-red-100',
      };
    }

    if (value >= 65) {
      return {
        text: t('متوسط', 'Moderate'),
        className: 'bg-amber-50 text-amber-600 border-amber-100',
      };
    }

    return {
      text: t('منخفض', 'Low'),
      className: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    };
  };

  const addEvent = (
    typeAr: string,
    typeEn: string,
    textAr: string,
    textEn: string
  ) => {
    const newEvent: EventItem = {
      id: Date.now(),
      type: typeAr,
      enType: typeEn,
      text: textAr,
      enText: textEn,
      time: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setEvents((current) => [newEvent, ...current]);
  };

  const runSimulation = () => {
    if (simulation) return;

    setSimulation(true);

    setHospitals((current) =>
      current.map((hospital) => {
        if (hospital.id === 1) {
          return {
            ...hospital,
            occupied: Math.max(0, hospital.occupied - 15),
          };
        }

        if (hospital.id === 2) {
          return {
            ...hospital,
            occupied: Math.min(hospital.beds, hospital.occupied + 15),
          };
        }

        return hospital;
      })
    );

    addEvent(
      'محاكاة',
      'Simulation',
      'تم نقل 15 حالة افتراضية من مستشفى النور إلى مستشفى السلام.',
      '15 simulated cases were moved from Al Noor to Al Salam.'
    );
  };

  const resetSimulation = () => {
    setHospitals(initialHospitals);
    setSimulation(false);

    addEvent(
      'إعادة ضبط',
      'Reset',
      'تمت إعادة بيانات المحاكاة إلى الحالة الأساسية.',
      'Simulation data has been restored to the initial state.'
    );
  };

  const navItems: { id: Page; ar: string; en: string }[] = [
    {
      id: 'dashboard',
      ar: 'الرئيسية',
      en: 'Dashboard',
    },
    {
      id: 'hospitals',
      ar: 'المستشفيات',
      en: 'Hospitals',
    },
    {
      id: 'forecast',
      ar: 'التوقعات',
      en: 'Forecast',
    },
    {
      id: 'ambulances',
      ar: 'الإسعاف',
      en: 'Ambulances',
    },
    {
      id: 'decision',
      ar: 'دعم القرار',
      en: 'Decision Support',
    },
    {
      id: 'simulation',
      ar: 'المحاكاة',
      en: 'Simulation',
    },
    {
      id: 'activity',
      ar: 'سجل النشاط',
      en: 'Activity Log',
    },
  ];

  const pageTitle = navItems.find((item) => item.id === page);

  return (
    <main
      dir={isAr ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#f5f9fc] text-slate-900"
    >
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#06283d] text-xl font-black text-cyan-300 shadow-sm">
              +
            </div>

            <div>
              <h1 className="text-xl font-black tracking-tight text-[#06283d]">
                SMARTCARE
              </h1>

              <p className="text-xs font-medium text-slate-500">
                {t(
                  'منصة ذكية لإدارة وتنسيق شبكة المستشفيات',
                  'Smart hospital network coordination platform'
                )}
              </p>
            </div>
          </div>

          <button
            onClick={() => setLang(isAr ? 'en' : 'ar')}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-[#06283d] transition hover:border-cyan-300 hover:bg-cyan-50"
          >
            {isAr ? 'English' : 'العربية'}
          </button>
        </div>
      </header>

      {/* Main */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Welcome */}
        <section className="mb-6 overflow-hidden rounded-3xl bg-[#06283d] p-6 text-white shadow-xl sm:p-8">
          <div className="max-w-3xl">
            <div className="mb-3 inline-flex rounded-full border border-cyan-300/30 bg-cyan-300/10 px-3 py-1 text-xs font-bold text-cyan-200">
              {t('SMART HEALTH NETWORK', 'SMART HEALTH NETWORK')}
            </div>

            <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
              {t('مرحبًا بك في SMARTCARE', 'Welcome to SMARTCARE')}
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-200 sm:text-base">
              {t(
                'رؤية موحدة لدعم تنسيق المستشفيات ومتابعة الطاقة الاستيعابية والضغط التشغيلي.',
                'A unified view supporting hospital coordination, capacity monitoring and operational awareness.'
              )}
            </p>

            <p className="mt-2 text-sm leading-7 text-cyan-100 sm:text-base">
              {t(
                'يساعد على تحسين توزيع الحالات وتنسيق استقبال الإسعاف بين المستشفيات وفقًا للطاقة الاستيعابية المتاحة.',
                'Helps improve case distribution and coordinate ambulance arrivals between hospitals according to available capacity.'
              )}
            </p>
          </div>
        </section>

        {/* Prototype Notice */}
        <div className="mb-6 rounded-2xl border border-cyan-100 bg-cyan-50 px-4 py-3 text-sm leading-6 text-cyan-900">
          <span className="font-black">
            {t('تنبيه النموذج الأولي:', 'Prototype notice:')}
          </span>{' '}
          {t(
            'البيانات والمواقع وحالات الإسعاف والتوقعات المعروضة في هذه المنصة محاكاة لأغراض العرض والتجربة وليست بيانات تشغيلية حقيقية.',
            'All displayed data, locations, ambulance cases and forecasts are simulated for demonstration and are not real operational data.'
          )}
        </div>

        {/* Navigation */}
        <nav className="mb-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
          <div className="flex min-w-max gap-2">
            {navItems.map((item) => {
              const active = page === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => setPage(item.id)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                    active
                      ? 'bg-[#06283d] text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {t(item.ar, item.en)}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Page Heading */}
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-cyan-600">
              SMARTCARE
            </p>

            <h2 className="mt-1 text-2xl font-black text-[#06283d]">
              {t(pageTitle?.ar || 'الرئيسية', pageTitle?.en || 'Dashboard')}
            </h2>
          </div>

          <div className="hidden rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-500 sm:block">
            {t('بيانات محاكاة', 'Simulated data')}
          </div>
        </div>

        {/* Global Stats */}
        <section className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            title={t('إجمالي الأسرة', 'Total beds')}
            value={totalBeds}
            suffix=""
          />

          <StatCard
            title={t('الأسرة المشغولة', 'Occupied beds')}
            value={totalOccupied}
            suffix=""
          />

          <StatCard
            title={t('الأسرة المتاحة', 'Available beds')}
            value={availableBeds}
            suffix=""
          />

          <StatCard
            title={t('ضغط الطوارئ', 'Average ER pressure')}
            value={averageER}
            suffix="%"
          />

          <StatCard
            title={t('الضغط التشغيلي', 'Operational pressure')}
            value={operationalPressure}
            suffix="%"
          />
        </section>

        {/* Dashboard */}
        {page === 'dashboard' && (
          <div className="space-y-6">
            <section className="grid gap-6 lg:grid-cols-3">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-black text-[#06283d]">
                      {t('نظرة عامة على الشبكة', 'Network overview')}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      {t(
                        'مؤشرات مختصرة عن حالة المستشفيات الثلاثة.',
                        'A quick view of the three hospitals.'
                      )}
                    </p>
                  </div>

                  <div className="rounded-xl bg-cyan-50 px-3 py-2 text-xs font-bold text-cyan-700">
                    {t('3 مستشفيات', '3 hospitals')}
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  {hospitals.map((hospital) => {
                    const occupancy = Math.round(
                      (hospital.occupied / hospital.beds) * 100
                    );

                    const pressure = getPressureLabel(
                      Math.round((hospital.er + hospital.icu) / 2)
                    );

                    return (
                      <button
                        key={hospital.id}
                        onClick={() => {
                          setSelected(hospital.id);
                          setPage('hospitals');
                        }}
                        className="rounded-2xl border border-slate-200 p-4 text-start transition hover:-translate-y-0.5 hover:border-cyan-300 hover:shadow-md"
                      >
                        <div className="mb-4 flex items-start justify-between gap-2">
                          <div className="h-10 w-10 rounded-xl bg-cyan-50 text-center text-xl leading-10 text-cyan-600">
                            +
                          </div>

                          <span
                            className={`rounded-full border px-2 py-1 text-[10px] font-bold ${pressure.className}`}
                          >
                            {pressure.text}
                          </span>
                        </div>

                        <h4 className="font-black text-slate-800">
                          {t(hospital.ar, hospital.en)}
                        </h4>

                        <p className="mt-1 text-xs text-slate-500">
                          {t(hospital.areaAr, hospital.areaEn)}
                        </p>

                        <div className="mt-4">
                          <div className="mb-2 flex justify-between text-xs font-bold">
                            <span>{t('إشغال الأسرة', 'Bed occupancy')}</span>

                            <span>{occupancy}%</span>
                          </div>

                          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-cyan-500"
                              style={{ width: `${occupancy}%` }}
                            />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-black text-[#06283d]">
                  {t('مؤشر الضغط التشغيلي', 'Operational pressure')}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {t(
                    'مؤشر توضيحي مبني على بيانات المحاكاة.',
                    'Illustrative index based on simulated data.'
                  )}
                </p>

                <div className="mt-7 flex items-center justify-center">
                  <div className="relative flex h-44 w-44 items-center justify-center rounded-full border-[18px] border-slate-100">
                    <div
                      className="absolute inset-[-18px] rounded-full border-[18px] border-transparent border-t-cyan-500 border-r-cyan-500"
                      style={{
                        transform: `rotate(${
                          operationalPressure * 1.8 - 45
                        }deg)`,
                      }}
                    />

                    <div className="text-center">
                      <div className="text-4xl font-black text-[#06283d]">
                        {operationalPressure}%
                      </div>

                      <div className="mt-1 text-xs font-bold text-slate-500">
                        {t('الضغط', 'Pressure')}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                  {t(
                    'يساعد المؤشر على إعطاء صورة سريعة عن مستوى الضغط التشغيلي داخل الشبكة.',
                    'The index provides a quick overview of operational pressure across the network.'
                  )}
                </div>
              </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-black text-[#06283d]">
                  {t('شبكة المستشفيات', 'Hospital network')}
                </h3>

                <div className="mt-6 flex flex-col items-center gap-4">
                  <div className="grid w-full max-w-xl gap-3 sm:grid-cols-3">
                    {hospitals.map((hospital) => (
                      <div
                        key={hospital.id}
                        className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center"
                      >
                        <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-cyan-100 font-black text-cyan-700">
                          {hospital.id}
                        </div>

                        <p className="text-xs font-black text-slate-700">
                          {t(hospital.ar, hospital.en)}
                        </p>

                        <p className="mt-1 text-[11px] text-slate-500">
                          {t(hospital.areaAr, hospital.areaEn)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="h-10 w-px bg-cyan-300" />

                  <div className="rounded-2xl bg-[#06283d] px-6 py-4 text-center text-white">
                    <div className="text-sm font-black">SMARTCARE</div>

                    <div className="mt-1 text-xs text-cyan-200">
                      {t(
                        'تنسيق مركزي للمعلومات',
                        'Central information coordination'
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-black text-[#06283d]">
                  {t('الحالة الحالية', 'Current status')}
                </h3>

                <div className="mt-5 space-y-3">
                  <StatusRow
                    label={t('متوسط ضغط الطوارئ', 'Average ER pressure')}
                    value={`${averageER}%`}
                  />

                  <StatusRow
                    label={t('متوسط ضغط العناية', 'Average ICU pressure')}
                    value={`${averageICU}%`}
                  />

                  <StatusRow
                    label={t('إشغال الأسرة', 'Bed occupancy')}
                    value={`${Math.round((totalOccupied / totalBeds) * 100)}%`}
                  />

                  <StatusRow
                    label={t('الحالات المحاكاة', 'Simulated cases')}
                    value={simulation ? '15' : '0'}
                  />
                </div>

                <button
                  onClick={() => setPage('decision')}
                  className="mt-5 w-full rounded-2xl bg-[#06283d] px-4 py-3 text-sm font-black text-white transition hover:bg-[#0a3b58]"
                >
                  {t('فتح دعم القرار', 'Open decision support')}
                </button>
              </div>
            </section>
          </div>
        )}

        {/* Hospitals */}
        {page === 'hospitals' && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              {hospitals.map((hospital) => {
                const occupancy = Math.round(
                  (hospital.occupied / hospital.beds) * 100
                );

                const pressure = getPressureLabel(
                  Math.round((hospital.er + hospital.icu) / 2)
                );

                const isSelected = hospital.id === selected;

                return (
                  <button
                    key={hospital.id}
                    onClick={() => setSelected(hospital.id)}
                    className={`w-full rounded-3xl border bg-white p-5 text-start shadow-sm transition ${
                      isSelected
                        ? 'border-cyan-400 ring-2 ring-cyan-100'
                        : 'border-slate-200 hover:border-cyan-200'
                    }`}
                  >
                    <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                      <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-cyan-50 text-xl font-black text-cyan-600">
                          +
                        </div>

                        <div>
                          <h3 className="font-black text-slate-800">
                            {t(hospital.ar, hospital.en)}
                          </h3>

                          <p className="mt-1 text-xs text-slate-500">
                            {t(hospital.areaAr, hospital.areaEn)}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`w-fit rounded-full border px-3 py-1.5 text-xs font-bold ${pressure.className}`}
                      >
                        {pressure.text}
                      </span>
                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-4">
                      <MiniMetric
                        label={t('الأسرة', 'Beds')}
                        value={hospital.beds}
                      />

                      <MiniMetric
                        label={t('المشغولة', 'Occupied')}
                        value={hospital.occupied}
                      />

                      <MiniMetric
                        label={t('الطوارئ', 'ER')}
                        value={`${hospital.er}%`}
                      />

                      <MiniMetric
                        label={t('العناية', 'ICU')}
                        value={`${hospital.icu}%`}
                      />
                    </div>

                    <div className="mt-5">
                      <div className="mb-2 flex justify-between text-xs font-bold text-slate-500">
                        <span>{t('إشغال الأسرة', 'Bed occupancy')}</span>

                        <span>{occupancy}%</span>
                      </div>

                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-cyan-500 transition-all"
                          style={{ width: `${occupancy}%` }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#06283d] text-xl text-cyan-300">
                  +
                </div>

                <h3 className="text-xl font-black text-[#06283d]">
                  {t(selectedHospital.ar, selectedHospital.en)}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {t(selectedHospital.areaAr, selectedHospital.areaEn)}
                </p>
              </div>

              <div className="space-y-3">
                <DetailRow
                  label={t('إجمالي الأسرة', 'Total beds')}
                  value={selectedHospital.beds}
                />

                <DetailRow
                  label={t('الأسرة المشغولة', 'Occupied beds')}
                  value={selectedHospital.occupied}
                />

                <DetailRow
                  label={t('الأسرة المتاحة', 'Available beds')}
                  value={selectedHospital.beds - selectedHospital.occupied}
                />

                <DetailRow
                  label={t('ضغط الطوارئ', 'ER pressure')}
                  value={`${selectedHospital.er}%`}
                />

                <DetailRow
                  label={t('ضغط العناية', 'ICU pressure')}
                  value={`${selectedHospital.icu}%`}
                />

                <DetailRow
                  label={t('الجاهزية', 'Readiness')}
                  value={getReadiness(selectedHospital)}
                />
              </div>
            </aside>
          </div>
        )}

        {/* Forecast */}
        {page === 'forecast' && (
          <div className="space-y-6">
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-6">
                <h3 className="text-xl font-black text-[#06283d]">
                  {t('توقع الضغط التشغيلي', 'Operational pressure forecast')}
                </h3>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                  {t(
                    'مخطط توضيحي لسيناريو افتراضي يساعد على تصور تغير الضغط التشغيلي عبر الفترات القادمة.',
                    'An illustrative scenario showing how operational pressure could change across upcoming periods.'
                  )}
                </p>
              </div>

              <div className="rounded-3xl border border-slate-100 bg-slate-50 p-4 sm:p-6">
                <div className="h-[320px] w-full">
                  <svg
                    viewBox="0 0 800 320"
                    className="h-full w-full"
                    preserveAspectRatio="none"
                  >
                    <line
                      x1="55"
                      y1="20"
                      x2="55"
                      y2="270"
                      stroke="#cbd5e1"
                      strokeWidth="2"
                    />

                    <line
                      x1="55"
                      y1="270"
                      x2="770"
                      y2="270"
                      stroke="#cbd5e1"
                      strokeWidth="2"
                    />

                    {[0, 1, 2, 3, 4].map((i) => {
                      const y = 270 - i * 62;

                      return (
                        <line
                          key={i}
                          x1="55"
                          y1={y}
                          x2="770"
                          y2={y}
                          stroke="#e2e8f0"
                          strokeWidth="1"
                        />
                      );
                    })}

                    <polyline
                      fill="none"
                      stroke="#06b6d4"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points="70,170 200,145 330,155 460,110 590,125 740,80"
                    />

                    {[
                      [70, 170],
                      [200, 145],
                      [330, 155],
                      [460, 110],
                      [590, 125],
                      [740, 80],
                    ].map(([x, y], index) => (
                      <circle
                        key={index}
                        cx={x}
                        cy={y}
                        r="7"
                        fill="#ffffff"
                        stroke="#06b6d4"
                        strokeWidth="4"
                      />
                    ))}

                    {[
                      ['1', 70],
                      ['2', 200],
                      ['3', 330],
                      ['4', 460],
                      ['5', 590],
                      ['6', 740],
                    ].map(([label, x]) => (
                      <text
                        key={label}
                        x={Number(x)}
                        y="300"
                        textAnchor="middle"
                        fontSize="13"
                        fill="#64748b"
                      >
                        {label}
                      </text>
                    ))}

                    {[0, 25, 50, 75, 100].map((value, index) => {
                      const y = 270 - index * 62;

                      return (
                        <text
                          key={value}
                          x="40"
                          y={y + 5}
                          textAnchor="end"
                          fontSize="12"
                          fill="#64748b"
                        >
                          {value}
                        </text>
                      );
                    })}
                  </svg>
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <InfoCard
                  title={t('الفترة الحالية', 'Current period')}
                  value={`${operationalPressure}%`}
                  description={t(
                    'مؤشر الضغط الحالي في النموذج.',
                    'Current pressure index in the prototype.'
                  )}
                />

                <InfoCard
                  title={t('أعلى سيناريو', 'Highest scenario')}
                  value="76%"
                  description={t(
                    'قيمة افتراضية لأغراض العرض.',
                    'Hypothetical value for demonstration.'
                  )}
                />

                <InfoCard
                  title={t('نوع البيانات', 'Data type')}
                  value={t('محاكاة', 'Simulated')}
                  description={t(
                    'ليست توقعات سريرية فعلية.',
                    'Not a validated clinical forecast.'
                  )}
                />
              </div>
            </section>

            <section className="rounded-3xl border border-amber-100 bg-amber-50 p-5 text-sm leading-7 text-amber-900">
              <span className="font-black">{t('مهم:', 'Important:')}</span>{' '}
              {t(
                'التوقعات المعروضة هنا افتراضية لتوضيح فكرة المنصة ولا تمثل نموذجًا تنبؤيًا طبيًا معتمدًا.',
                'The forecast shown here is hypothetical and is used only to demonstrate the platform concept. It is not a validated medical prediction model.'
              )}
            </section>
          </div>
        )}

        {/* Ambulances */}
        {page === 'ambulances' && (
          <div className="space-y-6">
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5">
                <h3 className="text-xl font-black text-[#06283d]">
                  {t('تنسيق استقبال الإسعاف', 'Ambulance arrival coordination')}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {t(
                    'عرض تشغيلي مبسط للحالات المتجهة للمستشفيات لمساعدتها على الاستعداد المسبق.',
                    'A simplified operational view of incoming cases to help hospitals prepare in advance.'
                  )}
                </p>
              </div>

              <div className="grid gap-4 lg:grid-cols-3">
                {ambulances.map((ambulance) => (
                  <div
                    key={ambulance.id}
                    className="rounded-2xl border border-slate-200 p-5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50 font-black text-cyan-600">
                        +
                      </div>

                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-600">
                        {t(ambulance.statusAr, ambulance.statusEn)}
                      </span>
                    </div>

                    <h4 className="mt-4 text-lg font-black text-slate-800">
                      {ambulance.id}
                    </h4>

                    <div className="mt-4 space-y-3 text-sm">
                      <DetailRow
                        label={t('الحالة', 'Case')}
                        value={ambulance.caseId}
                      />

                      <DetailRow
                        label={t('الوجهة', 'Destination')}
                        value={t(
                          ambulance.destinationAr,
                          ambulance.destinationEn
                        )}
                      />

                      <DetailRow
                        label={t('الوصول المتوقع', 'ETA')}
                        value={`${ambulance.eta} ${t('دقائق', 'min')}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-black text-[#06283d]">
                {t('خريطة تشغيلية مبسطة', 'Simplified operational map')}
              </h3>

              <div className="relative mt-5 h-[320px] overflow-hidden rounded-3xl bg-slate-50">
                <div className="absolute left-[18%] top-[20%] h-3/4 w-px bg-cyan-200" />
                <div className="absolute left-[48%] top-[8%] h-5/6 w-px rotate-12 bg-cyan-200" />
                <div className="absolute left-[8%] top-[48%] h-px w-5/6 bg-cyan-200" />
                <div className="absolute left-[25%] top-[70%] h-px w-2/4 rotate-12 bg-cyan-200" />

                <MapPoint left="18%" top="32%" label={t('النور', 'Al Noor')} />

                <MapPoint
                  left="52%"
                  top="26%"
                  label={t('السلام', 'Al Salam')}
                />

                <MapPoint left="70%" top="68%" label={t('الأمل', 'Al Amal')} />

                <MapAmbulance left="35%" top="48%" label="AMB-101" />

                <MapAmbulance left="60%" top="45%" label="AMB-204" />

                <MapAmbulance left="45%" top="72%" label="AMB-307" />
              </div>

              <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                {t(
                  'المواقع والمسارات في هذا العرض تمثيلية وليست تتبع GPS فعلي.',
                  'Locations and routes in this view are illustrative and do not represent live GPS tracking.'
                )}
              </div>
            </section>
          </div>
        )}

        {/* Decision Support */}
        {page === 'decision' && (
          <div className="space-y-6">
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-6">
                <h3 className="text-xl font-black text-[#06283d]">
                  {t('دعم القرار التشغيلي', 'Operational decision support')}
                </h3>

                <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
                  {t(
                    'ترتيب توضيحي للمستشفيات بناءً على الطاقة المتاحة والضغط التشغيلي لمساعدة المنسق على رؤية الخيارات بسرعة.',
                    'An illustrative hospital ranking based on available capacity and operational pressure to help coordinators compare options quickly.'
                  )}
                </p>
              </div>

              <div className="space-y-3">
                {[...hospitals]
                  .sort((a, b) => {
                    const scoreA =
                      (1 - a.occupied / a.beds) * 50 +
                      (100 - a.er) * 0.25 +
                      (100 - a.icu) * 0.25;

                    const scoreB =
                      (1 - b.occupied / b.beds) * 50 +
                      (100 - b.er) * 0.25 +
                      (100 - b.icu) * 0.25;

                    return scoreB - scoreA;
                  })
                  .map((hospital, index) => {
                    const score = Math.round(
                      (1 - hospital.occupied / hospital.beds) * 50 +
                        (100 - hospital.er) * 0.25 +
                        (100 - hospital.icu) * 0.25
                    );

                    return (
                      <div
                        key={hospital.id}
                        className="flex flex-col gap-4 rounded-2xl border border-slate-200 p-5 md:flex-row md:items-center"
                      >
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#06283d] font-black text-white">
                          {index + 1}
                        </div>

                        <div className="flex-1">
                          <h4 className="font-black text-slate-800">
                            {t(hospital.ar, hospital.en)}
                          </h4>

                          <p className="mt-1 text-xs text-slate-500">
                            {t(hospital.areaAr, hospital.areaEn)}
                          </p>
                        </div>

                        <div className="grid grid-cols-3 gap-3 text-center">
                          <div>
                            <div className="text-lg font-black text-[#06283d]">
                              {score}
                            </div>
                            <div className="text-[10px] font-bold text-slate-400">
                              {t('النتيجة', 'Score')}
                            </div>
                          </div>

                          <div>
                            <div className="text-lg font-black text-[#06283d]">
                              {hospital.beds - hospital.occupied}
                            </div>
                            <div className="text-[10px] font-bold text-slate-400">
                              {t('متاح', 'Available')}
                            </div>
                          </div>

                          <div>
                            <div className="text-lg font-black text-[#06283d]">
                              {hospital.er}%
                            </div>
                            <div className="text-[10px] font-bold text-slate-400">
                              {t('طوارئ', 'ER')}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </section>

            <section className="rounded-3xl border border-amber-100 bg-amber-50 p-5 text-sm leading-7 text-amber-900">
              <span className="font-black">{t('تنبيه:', 'Note:')}</span>{' '}
              {t(
                'النتيجة الحسابية هنا نموذج توضيحي مبسط وليست قرارًا طبيًا أو نظام فرز سريري معتمد.',
                'The score is a simplified illustrative heuristic and is not a clinical decision or validated triage system.'
              )}
            </section>
          </div>
        )}

        {/* Simulation */}
        {page === 'simulation' && (
          <div className="space-y-6">
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-6">
                <h3 className="text-xl font-black text-[#06283d]">
                  {t('محاكاة توزيع الحالات', 'Case distribution simulation')}
                </h3>

                <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
                  {t(
                    'جرّبي سيناريو افتراضي لنقل 15 حالة من مستشفى النور إلى مستشفى السلام ومشاهدة أثر ذلك على الطاقة الاستيعابية.',
                    'Run a hypothetical scenario moving 15 cases from Al Noor to Al Salam and observe the effect on capacity.'
                  )}
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <SimulationCard
                  title={t('المستشفى المرسل', 'Sending hospital')}
                  hospital={hospitals.find((h) => h.id === 1)!}
                />

                <SimulationCard
                  title={t('المستشفى المستقبل', 'Receiving hospital')}
                  hospital={hospitals.find((h) => h.id === 2)!}
                />
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={runSimulation}
                  disabled={simulation}
                  className={`rounded-2xl px-5 py-3 text-sm font-black text-white transition ${
                    simulation
                      ? 'cursor-not-allowed bg-slate-400'
                      : 'bg-[#06283d] hover:bg-[#0a3b58]'
                  }`}
                >
                  {simulation
                    ? t('تم تشغيل المحاكاة', 'Simulation completed')
                    : t('تشغيل المحاكاة', 'Run simulation')}
                </button>

                <button
                  onClick={resetSimulation}
                  className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-black text-slate-700 transition hover:bg-slate-50"
                >
                  {t('إعادة الضبط', 'Reset')}
                </button>
              </div>

              {simulation && (
                <div className="mt-5 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-sm font-bold leading-6 text-emerald-800">
                  {t(
                    'تم تنفيذ السيناريو الافتراضي بنجاح. انخفض إشغال النور بمقدار 15 حالة وارتفع إشغال السلام بالمقدار نفسه.',
                    'The hypothetical scenario was completed. Al Noor occupancy decreased by 15 cases while Al Salam increased by the same amount.'
                  )}
                </div>
              )}
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-black text-[#06283d]">
                {t('ما الذي توضحه المحاكاة؟', 'What does the simulation show?')}
              </h3>

              <div className="mt-5 grid gap-4 md:grid-cols-3">
                <InfoCard
                  title={t('1. الرؤية', '1. Visibility')}
                  value={t('أوضح', 'Clearer')}
                  description={t(
                    'عرض أثر توزيع الحالات بشكل مباشر.',
                    'Shows the effect of redistribution directly.'
                  )}
                />

                <InfoCard
                  title={t('2. التنسيق', '2. Coordination')}
                  value={t('أسرع', 'Faster')}
                  description={t(
                    'يساعد على تصور خيارات التوزيع.',
                    'Helps visualize redistribution options.'
                  )}
                />

                <InfoCard
                  title={t('3. الاستعداد', '3. Readiness')}
                  value={t('أفضل', 'Better')}
                  description={t(
                    'يدعم الاستعداد التشغيلي المسبق.',
                    'Supports proactive operational readiness.'
                  )}
                />
              </div>
            </section>
          </div>
        )}

        {/* Activity */}
        {page === 'activity' && (
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-xl font-black text-[#06283d]">
                  {t('سجل النشاط', 'Activity log')}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {t(
                    'آخر التحديثات والإجراءات داخل النموذج.',
                    'Recent updates and actions inside the prototype.'
                  )}
                </p>
              </div>

              <button
                onClick={() => setEvents([])}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
              >
                {t('مسح السجل', 'Clear log')}
              </button>
            </div>

            {events.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 p-8 text-center text-sm font-bold text-slate-500">
                {t(
                  'لا توجد أحداث مسجلة حاليًا.',
                  'No events are currently recorded.'
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {events.map((event) => (
                  <div
                    key={event.id}
                    className="flex gap-4 rounded-2xl border border-slate-200 p-4"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">
                      +
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-black text-slate-800">
                          {t(event.type, event.enType)}
                        </span>

                        <span className="text-xs font-bold text-slate-400">
                          {event.time}
                        </span>
                      </div>

                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        {t(event.text, event.enText)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Footer */}
        <footer className="mt-10 border-t border-slate-200 py-6 text-center">
          <p className="text-sm font-black text-[#06283d]">SMARTCARE</p>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            {t(
              'نموذج أولي تعليمي وتجريبي — جميع البيانات المعروضة محاكاة.',
              'Educational and demonstration prototype — all displayed data is simulated.'
            )}
          </p>
        </footer>
      </div>
    </main>
  );
}

/* Components */

function StatCard({
  title,
  value,
  suffix,
}: {
  title: string;
  value: number;
  suffix: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-xs font-bold text-slate-500">{title}</p>

      <div className="mt-2 flex items-end gap-1">
        <span className="text-3xl font-black text-[#06283d]">{value}</span>

        {suffix && (
          <span className="mb-1 text-sm font-black text-cyan-600">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

function StatusRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
      <span className="text-sm font-bold text-slate-600">{label}</span>

      <span className="text-sm font-black text-[#06283d]">{value}</span>
    </div>
  );
}

function MiniMetric({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <p className="text-[10px] font-bold text-slate-400">{label}</p>

      <p className="mt-1 text-base font-black text-[#06283d]">{value}</p>
    </div>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl bg-slate-50 px-4 py-3">
      <span className="text-xs font-bold text-slate-500">{label}</span>

      <span className="text-right text-xs font-black text-[#06283d]">
        {value}
      </span>
    </div>
  );
}

function InfoCard({
  title,
  value,
  description,
}: {
  title: string;
  value: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <p className="text-xs font-bold text-slate-500">{title}</p>

      <p className="mt-2 text-2xl font-black text-[#06283d]">{value}</p>

      <p className="mt-2 text-xs leading-5 text-slate-500">{description}</p>
    </div>
  );
}

function SimulationCard({
  title,
  hospital,
}: {
  title: string;
  hospital: Hospital;
}) {
  const available = hospital.beds - hospital.occupied;
  const occupancy = Math.round((hospital.occupied / hospital.beds) * 100);

  return (
    <div className="rounded-2xl border border-slate-200 p-5">
      <p className="text-xs font-bold text-cyan-600">{title}</p>

      <h4 className="mt-2 font-black text-slate-800">{hospital.ar}</h4>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <MiniMetric label="Occupied" value={hospital.occupied} />

        <MiniMetric label="Available" value={available} />

        <MiniMetric label="Occupancy" value={`${occupancy}%`} />
      </div>
    </div>
  );
}

function MapPoint({
  left,
  top,
  label,
}: {
  left: string;
  top: string;
  label: string;
}) {
  return (
    <div
      className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
      style={{ left, top }}
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-full border-4 border-white bg-[#06283d] font-black text-cyan-300 shadow-lg">
        +
      </div>

      <span className="mt-1 rounded-lg bg-white px-2 py-1 text-[10px] font-black text-slate-700 shadow-sm">
        {label}
      </span>
    </div>
  );
}

function MapAmbulance({
  left,
  top,
  label,
}: {
  left: string;
  top: string;
  label: string;
}) {
  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left, top }}
    >
      <div className="flex items-center gap-1 rounded-full border border-cyan-200 bg-white px-2 py-1 shadow-md">
        <span className="h-2.5 w-2.5 rounded-full bg-cyan-500" />

        <span className="text-[9px] font-black text-slate-700">{label}</span>
      </div>
    </div>
  );
}
