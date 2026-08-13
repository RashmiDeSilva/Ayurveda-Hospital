const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');

dotenv.config();

const seedUsers = async () => {
  try {
    await connectDB();

    // Drop legacy username index if it exists on MongoDB collection
    await User.collection.dropIndex('username_1').catch(() => {});

    console.log('Seeding initial system users...');

    // Seed Admin
    const adminExists = await User.findOne({ email: 'admin@muthumuni.com' });
    if (!adminExists) {
      await User.create({
        name: 'System Administrator',
        email: 'admin@muthumuni.com',
        password: 'admin123', // Will be hashed by User pre-save hook
        role: 'admin',
        phone: '0771234567',
        registrationData: { source: 'internal' }
      });
      console.log('Admin user created: admin@muthumuni.com / admin123');
    } else {
      console.log('Admin user already exists.');
    }

    const doctorProfiles = [
      {
        name: 'Dr. Kamal Silva',
        email: 'doctor@muthumuni.com',
        password: 'doctor123',
        role: 'doctor',
        phone: '0719876543',
        specializationSlug: 'panchakarma',
        specialization: 'Panchakarma Specialist',
        clinic: 'Panchakarma Unit',
        bio: 'Focuses on detoxification, rejuvenation, and balancing therapies for chronic fatigue, digestive issues, and stress-related concerns.',
        experienceYears: 18,
        education: ['BAMS - University of Colombo', 'Postgraduate Diploma in Panchakarma Therapy'],
        languages: ['Sinhala', 'English', 'Tamil'],
        consultationHours: 'Mon - Fri | 8:00 AM - 2:00 PM',
        patientsPerDayLimit: 18,
        displayOrder: 1
      },
      {
        name: 'Dr. Nimal Perera',
        email: 'doctor-sandhi@muthumuni.com',
        password: 'doctor123',
        role: 'doctor',
        phone: '0712223344',
        specializationSlug: 'sandhi-roga',
        specialization: 'Joint Disease Specialist',
        clinic: 'Sandhi Roga Clinic',
        bio: 'Treats arthritis, osteoarthritis, and joint stiffness using a combination of herbal remedies and structured lifestyle guidance.',
        experienceYears: 15,
        education: ['BAMS - University of Colombo', 'MSc in Musculoskeletal Ayurveda'],
        languages: ['Sinhala', 'English'],
        consultationHours: 'Mon - Sat | 9:00 AM - 4:00 PM',
        patientsPerDayLimit: 16,
        displayOrder: 2
      },
      {
        name: 'Dr. Malani Silva',
        email: 'doctor-twak@muthumuni.com',
        password: 'doctor123',
        role: 'doctor',
        phone: '0713334455',
        specializationSlug: 'twak-roga',
        specialization: 'Skin Disease Specialist',
        clinic: 'Twak Roga Clinic',
        bio: 'Supports people with eczema, acne, allergies, and other chronic skin concerns through gentle Ayurvedic care.',
        experienceYears: 14,
        education: ['BAMS - Eastern University', 'Dermatology in Ayurveda Certificate'],
        languages: ['Sinhala', 'English', 'Tamil'],
        consultationHours: 'Tue - Sat | 10:00 AM - 3:00 PM',
        patientsPerDayLimit: 15,
        displayOrder: 3
      },
      {
        name: 'Dr. Chaminda Rajapakse',
        email: 'doctor-prameha@muthumuni.com',
        password: 'doctor123',
        role: 'doctor',
        phone: '0714445566',
        specializationSlug: 'prameha',
        specialization: 'Prameha Specialist',
        clinic: 'Prameha Clinic',
        bio: 'Guides patients with diabetes, urinary concerns, and metabolic imbalance with practical treatment plans and diet support.',
        experienceYears: 17,
        education: ['BAMS - University of Peradeniya', 'Diploma in Prameha Management'],
        languages: ['Sinhala', 'English'],
        consultationHours: 'Mon - Thu | 8:30 AM - 1:30 PM',
        patientsPerDayLimit: 14,
        displayOrder: 4
      },
      {
        name: 'Dr. Tharindu Jayawardhane',
        email: 'doctor-vatha@muthumuni.com',
        password: 'doctor123',
        role: 'doctor',
        phone: '0715556677',
        specializationSlug: 'vatha-roga',
        specialization: 'Vatha Roga Specialist',
        clinic: 'Vatha Roga Clinic',
        bio: 'Focuses on paralysis recovery, sciatica, back pain, and nerve-related support with patient-friendly rehabilitation advice.',
        experienceYears: 13,
        education: ['BAMS - University of Colombo', 'Ayurvedic Neuromuscular Care Training'],
        languages: ['Sinhala', 'English'],
        consultationHours: 'Wed - Sun | 9:00 AM - 2:00 PM',
        patientsPerDayLimit: 12,
        displayOrder: 5
      },
      {
        name: 'Dr. Saman Perera',
        email: 'doctor-pain@muthumuni.com',
        password: 'doctor123',
        role: 'doctor',
        phone: '0716667788',
        specializationSlug: 'pain-management',
        specialization: 'Pain Management Specialist',
        clinic: 'Pain Management Clinic',
        bio: 'Provides relief-oriented care for sports injuries, chronic pain, and body stiffness with a holistic recovery plan.',
        experienceYears: 12,
        education: ['BAMS - Rajarata University', 'Pain Management Certification'],
        languages: ['Sinhala', 'English'],
        consultationHours: 'Mon - Fri | 1:00 PM - 5:00 PM',
        patientsPerDayLimit: 18,
        displayOrder: 6
      },
      {
        name: 'Dr. Chandrika Rajapakse',
        email: 'doctor-sthree@muthumuni.com',
        password: 'doctor123',
        role: 'doctor',
        phone: '0717778899',
        specializationSlug: 'sthree-roga',
        specialization: 'Ayurvedic Gynecologist',
        clinic: 'Sthree Roga Clinic',
        bio: 'Supports women with hormonal imbalance, menstrual concerns, and long-term wellness guidance in a calm setting.',
        experienceYears: 16,
        education: ['BAMS - University of Kelaniya', 'Women\'s Health in Ayurveda Diploma'],
        languages: ['Sinhala', 'English', 'Tamil'],
        consultationHours: 'Tue - Sat | 8:00 AM - 1:00 PM',
        patientsPerDayLimit: 13,
        displayOrder: 7
      },
      {
        name: 'Dr. Thelani Jayawickrama',
        email: 'doctor-prasuti@muthumuni.com',
        password: 'doctor123',
        role: 'doctor',
        phone: '0718889900',
        specializationSlug: 'prasuti-tantra',
        specialization: 'Ayurvedic Obstetric Specialist',
        clinic: 'Prasuti Tantra',
        bio: 'Helps mothers with prenatal, postnatal, and fertility-related care using evidence-informed Ayurvedic methods.',
        experienceYears: 11,
        education: ['BAMS - University of Colombo', 'Ayurvedic Maternity Care Training'],
        languages: ['Sinhala', 'English'],
        consultationHours: 'Mon - Fri | 9:00 AM - 1:00 PM',
        patientsPerDayLimit: 10,
        displayOrder: 8
      },
      {
        name: 'Dr. Ruwan Pathirana',
        email: 'doctor-wellness@muthumuni.com',
        password: 'doctor123',
        role: 'doctor',
        phone: '0719990011',
        specializationSlug: 'wellness',
        specialization: 'Wellness Physician',
        clinic: 'Wellness Clinic',
        bio: 'Guides lifestyle, diet, and preventive care plans for patients who want long-term balance and sustainable health.',
        experienceYears: 10,
        education: ['BAMS - University of Jaffna', 'Preventive Wellness Certification'],
        languages: ['Sinhala', 'English'],
        consultationHours: 'Mon - Sat | 10:00 AM - 4:00 PM',
        patientsPerDayLimit: 20,
        displayOrder: 9
      }
    ];

    for (const profile of doctorProfiles) {
      const doctor = await User.findOne({ email: profile.email });
      if (!doctor) {
        await User.create(profile);
        console.log(`Doctor user created: ${profile.email} / ${profile.password}`);
      } else {
        doctor.name = profile.name;
        doctor.role = profile.role;
        doctor.phone = profile.phone;
        doctor.specializationSlug = profile.specializationSlug;
        doctor.specialization = profile.specialization;
        doctor.clinic = profile.clinic;
        doctor.bio = profile.bio;
        doctor.experienceYears = profile.experienceYears;
        doctor.education = profile.education;
        doctor.languages = profile.languages;
        doctor.consultationHours = profile.consultationHours;
        doctor.patientsPerDayLimit = profile.patientsPerDayLimit;
        doctor.displayOrder = profile.displayOrder;
        await doctor.save();
        console.log(`Doctor user updated: ${profile.email}`);
      }
    }

    // Seed Sample Receptionist
    const receptionistExists = await User.findOne({ email: 'reception@muthumuni.com' });
    if (!receptionistExists) {
      await User.create({
        name: 'Samanthi Perera',
        email: 'reception@muthumuni.com',
        password: 'reception123',
        role: 'receptionist',
        phone: '0755554444'
      });
      console.log('Receptionist user created: reception@muthumuni.com / reception123');
    }

    // Seed Sample Therapist
    const therapistExists = await User.findOne({ email: 'therapist@muthumuni.com' });
    if (!therapistExists) {
      await User.create({
        name: 'Nisha Gunasekara (Ayurvedic Therapist)',
        email: 'therapist@muthumuni.com',
        password: 'therapist123',
        role: 'therapist',
        phone: '0761112222'
      });
      console.log('Therapist user created: therapist@muthumuni.com / therapist123');
    }

    // Seed Sample Intern
    const internExists = await User.findOne({ email: 'intern@muthumuni.com' });
    if (!internExists) {
      await User.create({
        name: 'Kasun Alwis (Ayurvedic Intern)',
        email: 'intern@muthumuni.com',
        password: 'intern123',
        role: 'intern',
        phone: '0783334444'
      });
      console.log('Intern user created: intern@muthumuni.com / intern123');
    }

    console.log('Seeding completed successfully!');
    process.exit();
  } catch (error) {
    console.error('Seeding Error:', error);
    process.exit(1);
  }
};

seedUsers();
