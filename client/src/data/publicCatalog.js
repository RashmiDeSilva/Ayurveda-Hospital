import { Activity, Flower2, Heart, Leaf, ShieldCheck, Sparkles, Sun, User, UserCheck } from 'lucide-react';

export const CLINICS = [
  {
    id: 'panchakarma',
    name: 'Panchakarma Unit',
    tagline: 'Detoxification and rejuvenation',
    description:
      'A calming detox wing focused on cleansing therapies, rejuvenation routines, and restoring the body after long periods of stress or fatigue.',
    treatments: ['Vamana', 'Virechana', 'Basti', 'Nasya', 'Rasayana'],
    conditions: ['Toxin buildup', 'Digestive imbalance', 'Chronic fatigue', 'Stress recovery'],
    gradient: 'from-[#f6f2e6] via-[#eef5df] to-[#dde7c4]',
    icon: Flower2,
    heroTitle: 'Rebalance with classical Ayurvedic cleansing therapies',
    heroImage: '/clinics/panchakarma.png',
    whoIsThisFor: 'Ideal for individuals experiencing chronic fatigue, metabolic sluggishness, digestive toxin buildup, skin dullness, or recovering from high physical and mental stress.',
    whatToExpect: '1. Detailed Nadi Pariksha (Pulse Diagnosis) & Dosha evaluation\n2. Customized Poorva Karma (preparatory oil & steam treatment)\n3. Classical Pradhana Karma (core cleansing therapy)\n4. Paschat Karma (restorative diet & rejuvenating herb regimen)',
    facilityHighlights: [
      'Carved Neem Wooden Droni Tables',
      'Custom Shirodhara Oil Pouring Apparatus',
      'Private Herbal Steam & Bath Suites',
      'In-house Kashayam Decoction Preparation'
    ],
    preparationTips: 'Eat light meals 2 hours prior to therapies, stay well hydrated with warm water, and wear comfortable, easy-to-change clothing.'
  },
  {
    id: 'sandhi',
    name: 'Sandhi Roga Clinic',
    tagline: 'Joint pain and arthritis care',
    description:
      'Specialized care for joint stiffness, osteoarthritis, and inflammation-focused conditions with movement-friendly treatment plans.',
    treatments: ['Abhyanga', 'Kati Vasti', 'Janu Vasti', 'Herbal Poultice', 'Physio guidance'],
    conditions: ['Arthritis', 'Osteoarthritis', 'Joint stiffness', 'Back pain'],
    gradient: 'from-[#f5efe0] via-[#e9f1dc] to-[#dfe9d3]',
    icon: Activity,
    heroTitle: 'Support joints, mobility, and daily comfort',
    heroImage: '/clinics/sandhi.png',
    whoIsThisFor: 'Designed for patients suffering from joint stiffness, knee osteoarthritis, chronic lower back pain, neck strain, or age-related cartilage degeneration.',
    whatToExpect: '1. Joint flexibility & range-of-motion assessment\n2. Warm medicinal oil pooling (Kati/Janu Vasti)\n3. Warm herbal poultice massage (Elakizhi / Podikizhi)\n4. Joint-strengthening herbal tonics and mobility guidance',
    facilityHighlights: [
      'Targeted Joint Vasti Therapy Stations',
      'Warm Herbal Compress & Steam Room',
      'Therapeutic Stretching & Mobility Area',
      'Custom Anti-inflammatory Herbal Balms'
    ],
    preparationTips: 'Bring any recent X-rays or MRI reports, wear loose clothing for easy joint access, and keep joints protected from cold drafts post-session.'
  },
  {
    id: 'twak',
    name: 'Twak Roga Clinic',
    tagline: 'Skin health and allergies',
    description:
      'Gentle skin-focused treatment plans for patients dealing with acne, eczema, allergy flare-ups, and recurring irritation.',
    treatments: ['Herbal packs', 'Diet support', 'Internal cleansing', 'Cooling therapies'],
    conditions: ['Eczema', 'Acne', 'Skin allergies', 'Irritation'],
    gradient: 'from-[#f7f2e8] via-[#f1f7e4] to-[#e0edd0]',
    icon: Sparkles,
    heroTitle: 'Treat skin concerns from the root, not just the surface',
    heroImage: '/clinics/twak.png',
    whoIsThisFor: 'Patients dealing with chronic skin allergies, eczema flare-ups, psoriasis, acne, hyperpigmentation, or persistent skin itching.',
    whatToExpect: '1. Root-cause Pitta and Blood (Rakta) imbalance analysis\n2. Application of cooling medicinal herbal pastes (Lepa)\n3. Internal blood-purifying herbal decoctions\n4. Tailored dietary and skin hygiene plan',
    facilityHighlights: [
      'Organic Herbal Paste Preparation Lab',
      'Cooling Herbal Bath Unit',
      'Purifying Herbal Oil Dispensary',
      'Hygienic Eco-Sanctuary Setting'
    ],
    preparationTips: 'Avoid applying heavy synthetic cosmetics or creams before your visit and inform your doctor of any specific skin sensitivities.'
  },
  {
    id: 'prameha',
    name: 'Prameha Clinic',
    tagline: 'Metabolic care',
    description:
      'Lifestyle-aware care for patients managing diabetes, urinary concerns, and metabolic imbalance with practical follow-up support.',
    treatments: ['Herbal regulation', 'Diet planning', 'Monitoring support', 'Detox programs'],
    conditions: ['Diabetes', 'Urinary imbalance', 'Metabolic concerns', 'Weight management'],
    gradient: 'from-[#f4efe5] via-[#edf4e1] to-[#dce9cf]',
    icon: ShieldCheck,
    heroTitle: 'Build daily routines that support balanced sugar control',
    heroImage: '/clinics/prameha.png',
    whoIsThisFor: 'Individuals managing Type 2 diabetes, insulin resistance, metabolic syndrome, pre-diabetes, weight management, or recurring urinary concerns.',
    whatToExpect: '1. Comprehensive metabolic rate and glycemic review\n2. Prescription of natural blood sugar regulating herbs\n3. Personalized Ayurvedic meal plan (Pathya Ahara)\n4. Routine progress tracking and lifestyle adjustments',
    facilityHighlights: [
      'Metabolic Screening & Consultation Desk',
      'Fresh Kashayam & Herb Bar',
      'Ayurvedic Nutrition Guidance Unit',
      'Glycemic Progress Tracking'
    ],
    preparationTips: 'Bring your recent blood glucose reports (FBS, PPBS, HbA1c) and a complete list of your current prescriptions.'
  },
  {
    id: 'vatha',
    name: 'Vatha Roga Clinic',
    tagline: 'Nerve and back pain care',
    description:
      'Focused treatment for paralysis recovery, nerve pain, sciatica, and musculoskeletal support with a calm rehabilitation-first approach.',
    treatments: ['Oil therapy', 'Heat therapy', 'Movement support', 'Nerve balancing'],
    conditions: ['Sciatica', 'Paralysis', 'Back pain', 'Nerve pain'],
    gradient: 'from-[#f4efe3] via-[#eef3de] to-[#dde8cf]',
    icon: User,
    heroTitle: 'Soothing support for nerve-related conditions',
    heroImage: '/clinics/vatha.png',
    whoIsThisFor: 'Patients recovering from stroke/paralysis, nerve compression, severe sciatica, muscular dystrophy, or chronic nerve numbness.',
    whatToExpect: '1. Neuromuscular sensitivity and motor test\n2. Medicated warm oil shower bath (Pizhichil)\n3. Localized herbal steam therapy (Nadi Sweda)\n4. Guided physical movement and nerve nourishment herbs',
    facilityHighlights: [
      'Continuous Pizhichil Oil Therapy Suite',
      'Nadi Sweda Herbal Steam System',
      'Neuromuscular Rehabilitation Support',
      'Specialized Vatha-pacifying Formulations'
    ],
    preparationTips: 'Ensure a family member or caregiver accompanies patients with reduced mobility for ease and comfort.'
  },
  {
    id: 'pain',
    name: 'Pain Management Clinic',
    tagline: 'Long-term pain relief',
    description:
      'A care space for chronic pain, sports injuries, and stiffness that combines hands-on therapies with sensible recovery plans.',
    treatments: ['Warm compress', 'Massage therapy', 'Herbal balms', 'Rehabilitation guidance'],
    conditions: ['Chronic pain', 'Sports injury', 'Muscle tension', 'Inflammation'],
    gradient: 'from-[#f5efe2] via-[#f1f5de] to-[#dfe5cd]',
    icon: Heart,
    heroTitle: 'Relief-focused care for everyday movement',
    heroImage: '/clinics/pain.png',
    whoIsThisFor: 'People suffering from chronic muscle soreness, frozen shoulder, sports injuries, postural tension, or post-injury joint stiffness.',
    whatToExpect: '1. Ergonomic pain and posture evaluation\n2. Warm herbal compress massage (Patra Pinda Sweda)\n3. Deep tissue herbal balm application\n4. Gentle mobility and home recovery guidance',
    facilityHighlights: [
      'Ergonomic Pain Mapping Room',
      'Warm Herbal Compress Station',
      'Postural Realignment Zone',
      'Targeted Pain Relief Balms & Oils'
    ],
    preparationTips: 'Drink plenty of water before treatment and allow 30 minutes of restful recovery after your therapy.'
  },
  {
    id: 'sthree',
    name: 'Sthree Roga Clinic',
    tagline: "Women's health support",
    description:
      'A private, patient-centered clinic for menstrual concerns, hormone balance, and wellness support for women at every stage.',
    treatments: ['Hormone balancing', 'Lifestyle support', 'Cycle regulation', 'Fertility guidance'],
    conditions: ['Hormonal imbalance', 'Menstrual issues', 'Wellness support', 'Fatigue'],
    gradient: 'from-[#f6f0e7] via-[#f0f6e1] to-[#e1e9cf]',
    icon: Sun,
    heroTitle: "Warm and discreet care for women's health",
    heroImage: '/clinics/sthree.png',
    whoIsThisFor: 'Women of all ages seeking private care for menstrual pain, irregular cycles, PCOS/PCOD, hormonal fatigue, or menopausal balance.',
    whatToExpect: '1. Confidential consultation with specialized female Ayurvedic doctors\n2. Hormonal and reproductive system assessment\n3. Uterine tonics and herbal formulations (Asava & Arishta)\n4. Lifestyle, stress, and hormonal nutrition counseling',
    facilityHighlights: [
      'Private & Confidential Female Consultation Suite',
      'Gentle Wellness Therapy Suite',
      'Hormonal Herbal Dispensary',
      'Discreet Patient-Centered Atmosphere'
    ],
    preparationTips: 'Keep note of your recent menstrual dates, symptoms, and any recent hormonal lab reports.'
  },
  {
    id: 'prasuti',
    name: 'Prasuti Tantra',
    tagline: 'Maternity and fertility care',
    description:
      'Supports mothers and families with prenatal, postnatal, and fertility related care delivered in a reassuring, guided setting.',
    treatments: ['Prenatal care', 'Postnatal recovery', 'Fertility support', 'Maternal guidance'],
    conditions: ['Pregnancy wellness', 'Postpartum recovery', 'Conception support', 'Strength building'],
    gradient: 'from-[#f6f1e8] via-[#edf4de] to-[#dce8d1]',
    icon: UserCheck,
    heroTitle: 'Care that supports both mother and baby',
    heroImage: '/clinics/prasuti.png',
    whoIsThisFor: 'Couples planning for conception, expectant mothers seeking healthy prenatal care, or new mothers needing post-delivery recovery care.',
    whatToExpect: '1. Prenatal month-by-month regimen (Garbhini Paricharya)\n2. Post-delivery body rejuvenation massage and belly binding (Sutika Paricharya)\n3. Gentle herbal tonics for maternal strength & lactation\n4. Holistic fertility enhancement guidance',
    facilityHighlights: [
      'Maternal Comfort Suite',
      'Postnatal Recovery & Massage Unit',
      'Mother & Baby Wellness Zone',
      'Gentle Ayurvedic Nursing Support'
    ],
    preparationTips: 'Bring your antenatal healthcare records, blood test results, and obstetrician recommendations.'
  },
  {
    id: 'wellness',
    name: 'Wellness Clinic',
    tagline: 'Preventive care and lifestyle balance',
    description:
      'A broad wellness service for patients who want better sleep, energy, immunity, and sustainable lifestyle guidance.',
    treatments: ['Lifestyle coaching', 'Diet planning', 'Stress support', 'Preventive care'],
    conditions: ['Low energy', 'Sleep imbalance', 'Stress', 'General wellness'],
    gradient: 'from-[#f5efe4] via-[#eff4df] to-[#dfe7cf]',
    icon: Leaf,
    heroTitle: 'Everyday wellness built around your habits',
    heroImage: '/clinics/wellness.png',
    whoIsThisFor: 'Anyone wanting to boost immunity, restore natural sleep patterns, manage daily work stress, or establish healthy long-term habits.',
    whatToExpect: '1. Body constitution analysis (Prakriti Pariksha)\n2. Sleep quality and daily routine review (Dinacharya)\n3. Rejuvenative herbal adaptogens (Rasayana)\n4. Tailored wellness roadmap for work-life balance',
    facilityHighlights: [
      'Prakriti Assessment Area',
      'Rasayana Herb Bar',
      'Relaxation & Stress Relief Room',
      'Personalized Diet & Lifestyle Guidance'
    ],
    preparationTips: 'Make a note of your average daily sleep duration, diet habits, and any recurring energy drops.'
  }
];

export const getClinicById = (clinicId) => CLINICS.find((clinic) => clinic.id === clinicId);

export const getClinicSpecialists = (specialists, clinicName) =>
  specialists.filter((specialist) => specialist.clinic === clinicName);
