export interface SeedResource {
  title: string;
  description: string;
  category: "Therapist" | "Counselor" | "Support Group" | "Hotline" | "Online Platform" | "Other";
  contactPhone?: string;
  contactEmail?: string;
  contactWebsite?: string;
  contactAddress?: string;
  isVerified: boolean;
}

export interface SeedExercise {
  title: string;
  description: string;
  category: "Meditation" | "Breathing" | "Physical" | "Cognitive" | "Mindfulness" | "Other";
  duration: number;
  steps: string[];
  benefits: string[];
}

export const defaultResources: SeedResource[] = [
  {
    title: "988 Suicide & Crisis Lifeline",
    description:
      "Free, confidential 24/7 emotional support by phone or text (call or text 988 in the US and Canada) for anyone experiencing suicidal crisis, mental health distress, or substance use concerns.",
    category: "Hotline",
    contactPhone: "988 (or 1-800-273-8255)",
    contactWebsite: "https://988lifeline.org/",
    isVerified: true,
  },
  {
    title: "Crisis Text Line",
    description:
      "Global not-for-profit organization providing free 24/7 confidential crisis intervention via SMS text message with trained volunteer crisis counselors.",
    category: "Hotline",
    contactPhone: "Text HOME to 741741",
    contactWebsite: "https://www.crisistextline.org/",
    isVerified: true,
  },
  {
    title: "BetterHelp Online Therapy",
    description:
      "Online counseling platform that matches individuals with licensed, accredited therapists for support with anxiety, depression, stress, and relationships.",
    category: "Online Platform",
    contactWebsite: "https://www.betterhelp.com/",
    isVerified: true,
  },
  {
    title: "Talkspace Online Therapy",
    description:
      "Online therapy and psychiatry platform connecting users with licensed clinicians through secure messaging, audio, and video sessions.",
    category: "Online Platform",
    contactWebsite: "https://www.talkspace.com/",
    isVerified: true,
  },
  {
    title: "Psychology Today Therapist Directory",
    description:
      "Comprehensive directory for locating licensed psychologists, psychiatrists, therapists, counselors, and support groups filtered by specialty and location.",
    category: "Therapist",
    contactWebsite: "https://www.psychologytoday.com/us/therapists",
    isVerified: true,
  },
  {
    title: "National Alliance on Mental Illness (NAMI)",
    description:
      "Grassroots mental health organization offering peer-led support groups, education programs, and helpline navigation for individuals and families.",
    category: "Support Group",
    contactPhone: "1-800-950-6264",
    contactWebsite: "https://www.nami.org/",
    isVerified: true,
  },
  {
    title: "Mental Health America (MHA)",
    description:
      "Community-based nonprofit providing free mental health screening tools, peer support communities, and evidence-based educational resources.",
    category: "Support Group",
    contactWebsite: "https://www.mhanational.org/",
    isVerified: true,
  },
  {
    title: "Anxiety & Depression Association of America (ADAA)",
    description:
      "International nonprofit dedicated to education, peer support communities, and evidence-based care resources for anxiety, depression, OCD, and PTSD.",
    category: "Counselor",
    contactWebsite: "https://adaa.org/",
    isVerified: true,
  },
];

export const defaultExercises: SeedExercise[] = [
  {
    title: "Mindful Breathing",
    description:
      "A simple paced breathing exercise to calm your mind and reduce acute stress anywhere you are.",
    category: "Breathing",
    duration: 5,
    steps: [
      "Find a comfortable seated position with your back supported.",
      "Close your eyes or rest a soft gaze slightly downward.",
      "Breathe in slowly through your nose for a count of 4.",
      "Hold gently at the top for a count of 2.",
      "Exhale slowly through your mouth for a count of 6.",
      "Repeat this calm rhythm for 5 minutes.",
    ],
    benefits: [
      "Reduces stress and acute anxiety",
      "Improves focus and concentration",
      "Supports emotional regulation",
      "Activates parasympathetic recovery",
    ],
  },
  {
    title: "Body Scan Meditation",
    description:
      "Systematically move attention from toes to crown, noticing physical sensations without judgment.",
    category: "Meditation",
    duration: 15,
    steps: [
      "Lie down or sit comfortably with feet resting flat.",
      "Take three slow settling breaths.",
      "Notice sensations in your toes and feet without trying to force relaxation.",
      "Gradually move attention upward through ankles, calves, knees, and hips.",
      "Continue through torso, shoulders, arms, jaw, and forehead.",
      "Notice when attention wanders and gently guide it back to the body.",
    ],
    benefits: [
      "Increases body awareness",
      "Releases stored muscular tension",
      "Improves pre-sleep relaxation",
    ],
  },
  {
    title: "5-4-3-2-1 Grounding Technique",
    description:
      "A sensory grounding exercise that interrupts racing thoughts and anchors you in the present moment.",
    category: "Mindfulness",
    duration: 5,
    steps: [
      "Name 5 things you can see around you.",
      "Notice 4 physical textures you can touch right now.",
      "Listen carefully for 3 distinct sounds.",
      "Identify 2 subtle scents in the air.",
      "Notice 1 taste or take one slow sip of water.",
      "Finish with one unhurried exhale.",
    ],
    benefits: [
      "Interrupts panic spirals quickly",
      "Anchors attention in the present",
      "Requires no equipment",
    ],
  },
  {
    title: "Progressive Muscle Relaxation",
    description:
      "Gently tense and release major muscle groups in sequence to melt away physical tension.",
    category: "Physical",
    duration: 15,
    steps: [
      "Settle into a quiet seated or lying position.",
      "Starting with your feet, curl toes tightly for 5 seconds.",
      "Release completely and notice warmth or heaviness for 12 seconds.",
      "Repeat upward through calves, thighs, hands, shoulders, and face.",
      "Finish with a slow full-body exhale.",
    ],
    benefits: [
      "Relieves physical stress holding",
      "Lowers nervous system arousal",
      "Improves sleep onset",
    ],
  },
  {
    title: "Loving-Kindness Meditation",
    description:
      "Cultivate emotional warmth and self-compassion through simple repeated phrases of goodwill.",
    category: "Meditation",
    duration: 10,
    steps: [
      "Sit upright and breathe steadily for a few cycles.",
      "Bring to mind someone you care for easily.",
      "Silently offer: 'May you feel safe, steady, and at ease.'",
      "Direct those exact same wishes toward yourself.",
      "Extend goodwill outward to people in your wider community.",
    ],
    benefits: [
      "Reduces harsh self-criticism",
      "Builds emotional resilience",
      "Increases social warmth",
    ],
  },
  {
    title: "CBT Thought Record Exercise",
    description:
      "Identify automatic negative thoughts, weigh evidence fairly, and craft a grounded alternative perspective.",
    category: "Cognitive",
    duration: 15,
    steps: [
      "Describe the triggering situation objectively.",
      "Write down the automatic thought and rate belief (0–100%).",
      "Name the emotion and its intensity.",
      "List factual evidence supporting and contradicting the thought.",
      "Write a balanced, realistic alternative thought and re-rate your emotion.",
    ],
    benefits: [
      "Interrupts cognitive distortions",
      "Reduces rumination",
      "Builds objective self-talk",
    ],
  },
  {
    title: "Gratitude Anchor Practice",
    description:
      "Shift attentional bias toward concrete positive moments by recording 3 specific appreciations.",
    category: "Mindfulness",
    duration: 5,
    steps: [
      "Pause and take three steady breaths.",
      "Identify 3 specific small moments from the past 24 hours.",
      "Note why each moment mattered or felt supportive.",
      "Rest with that feeling for 30 seconds before closing.",
    ],
    benefits: [
      "Balances negativity bias",
      "Supports mood stability",
      "Takes under 5 minutes daily",
    ],
  },
  {
    title: "Box Breathing (4-4-4-4)",
    description:
      "Equal-ratio rhythmic breathing to steady heart rate and sharpen focus during high pressure.",
    category: "Breathing",
    duration: 5,
    steps: [
      "Inhale smoothly through your nose for 4 seconds.",
      "Hold lightly for 4 seconds.",
      "Exhale evenly for 4 seconds.",
      "Rest empty for 4 seconds before the next inhale.",
      "Continue for 6–10 rounds.",
    ],
    benefits: [
      "Quickly calms acute stress",
      "Improves mental clarity",
      "Easy to do discreetly anywhere",
    ],
  },
  {
    title: "4-7-8 Nervous System Reset",
    description:
      "Extended-exhale breathing rhythm designed to soothe nervous tension and prepare the body for rest.",
    category: "Breathing",
    duration: 4,
    steps: [
      "Exhale completely through your mouth.",
      "Inhale quietly through your nose for 4 seconds.",
      "Hold the breath comfortably for 7 seconds.",
      "Exhale smoothly through your mouth for 8 seconds.",
      "Repeat for up to 4 calm cycles.",
    ],
    benefits: [
      "Encourages rapid relaxation",
      "Supports falling asleep",
      "Lowers racing thoughts",
    ],
  },
];
