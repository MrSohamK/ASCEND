import type { DB } from '../lib/db'
const spaces = [
  [
    'Mind & Wellbeing',
    'Stress,Self-worth,Anxiety education,Setbacks,Loneliness',
    'How do you switch off after work?',
    'A quieter weekend',
    'Moving past a tough exam',
    'I leave my phone in my bag on the walk home. It gives me a clean break before dinner.',
    'Inviting a friend for tea without an agenda helped me.',
  ],
  [
    'Fitness & Nutrition',
    'Gym,Nutrition,Sports,Mobility,Healthy routines',
    'Getting back to the gym after a break',
    'Your favourite quick lunch?',
    'Making time for mobility',
    'I pack my shoes the night before. On busy days a short walk counts for me.',
    'A smaller routine I enjoy has been easier to keep.',
  ],
  [
    'Career & Upskilling',
    'Product management,AI,Coding,Data science,Resume,Interviews,Consulting',
    'What goes into a first PM portfolio?',
    'Learning alongside a full-time job',
    'Lessons from my first mock interview',
    'I documented a project that failed. Explaining the trade-offs made for a much better conversation.',
    'A peer review revealed where I was assuming too much context.',
  ],
  [
    'Communication',
    'Public speaking,Confidence,Leadership,Social skills',
    'How do you open a presentation?',
    'Getting a word in during meetings',
    'Asking for feedback without overthinking',
    'I record a one-minute explanation and listen for the bit where I lose my point.',
    'Starting with a question helps me slow down.',
  ],
  [
    'Relationships & Family',
    'Dating,Marriage,Breakups,Family expectations,Respect',
    'Boundaries while living at home',
    'What makes an apology meaningful?',
    'Keeping in touch with siblings',
    'I try to ask if someone wants ideas or just a listening ear before jumping in.',
    'A Sunday call with family has worked well for us.',
  ],
  [
    'Fashion & Grooming',
    'Styling,Skincare,Haircare,Wardrobe',
    'Building a wardrobe on a student budget',
    'One shirt, three ways to wear it',
    'How do you find a good fit?',
    'I took photos of outfits I liked before buying anything new.',
    'Getting the length right made a bigger difference than the label.',
  ],
  [
    'Recovery & Habits',
    'Accountability,Healthy routines,Reflection',
    'What is your smallest morning habit?',
    'A week without late-night scrolling',
    'Starting over without guilt',
    'I put a book by the kettle, so I read a page while the tea brews.',
    'I track what makes things easier instead of counting missed days.',
  ],
  [
    'Philosophy & Identity',
    'Books,Meaning,Stoicism,Existentialism,Absurdism',
    'Where to start with existentialism?',
    'What did you change your mind about?',
    'A reading circle for slow readers',
    'I keep a page for questions while reading.',
    'Discussing one passage with a friend helps me see my assumptions.',
  ],
  [
    'Finance & Business',
    'Financial literacy,Budgeting,Entrepreneurship',
    'Separating expenses on a freelance income',
    'How did you test your first business idea?',
    'A simple system for receipts',
    'I made a spreadsheet with a column for unexpected costs. Seeing the pattern was useful.',
    'A weekly check-in is easier than a long monthly review.',
  ],
  [
    'Brotherhood',
    'Friendship,Networking,Hobbies,Milestones',
    'Finding friends after moving cities',
    'What small win are you proud of?',
    'Starting a neighbourhood football group',
    'I showed up to the same park on Saturday for a month and started recognising faces.',
    'An invitation for a walk is a nice low-pressure start.',
  ],
]
const people: [string, number, string, string, string, string][] = [
  [
    'Arjun Rao',
    3,
    'Product mentor',
    'Product strategy, Interviews',
    'Product Management Fundamentals',
    'Product career consultation',
  ],
  [
    'Vikram Das',
    2,
    'Strength coach',
    'Fitness, Mobility',
    'Build a Healthy Fitness Routine',
    'Fitness coaching consultation',
  ],
  [
    'Kabir Shah',
    4,
    'Communication coach',
    'Confidence, Speaking',
    'Communication and Social Confidence',
    'Communication coaching',
  ],
  [
    'Rohan Sen',
    3,
    'AI educator',
    'AI, Machine learning',
    'Practical AI for Professionals',
    'AI project review',
  ],
  [
    'Dev Iyer',
    5,
    'Relationship educator',
    'Boundaries, Family',
    'Building Healthy Relationships',
    'Listening skills workshop',
  ],
  [
    'Ishan Roy',
    6,
    'Menswear stylist',
    'Style, Grooming',
    'Men’s Personal Style Essentials',
    'Personal style consultation',
  ],
  [
    'Samar Lal',
    8,
    'Reading facilitator',
    'Meaning, Books',
    'Introduction to Existentialism',
    'Philosophy reading circle',
  ],
  ['Amit Rao', 3, 'Career mentor', 'Interviews, Resume', 'Interview Preparation Bootcamp', 'Mock interview'],
  [
    'Neel Jain',
    9,
    'Founder coach',
    'Entrepreneurship, Budgeting',
    'Starting a Small Business',
    'Business idea review',
  ],
  ['Kiran Paul', 7, 'Habit coach', 'Routines, Accountability', 'Design a Calmer Morning', 'Habit planning'],
  [
    'Ayaan Bhat',
    10,
    'Community builder',
    'Friendship, Networking',
    'Making Friends in a New City',
    'Community introduction',
  ],
  ['Sahil Mehta', 3, 'Software educator', 'Coding, Data', 'Data Skills for Beginners', 'Resume review'],
  [
    'Prem Nair',
    4,
    'Speaking mentor',
    'Leadership, Public speaking',
    'Tell Better Stories',
    'Presentation rehearsal',
  ],
  ['Yash Dev', 2, 'Sports coach', 'Training, Rest', 'Planning an Active Week', 'Sports routine review'],
  ['Neil Khan', 9, 'Finance educator', 'Literacy, Business', 'Budgeting Basics', 'Budgeting workshop'],
  ['Naveen Gill', 6, 'Grooming creator', 'Haircare, Style', '', 'Wardrobe consultation'],
  ['Om Bedi', 3, 'Design mentor', 'Portfolio, UX', '', 'Portfolio review'],
  ['Harsh Dutt', 10, 'Workshop host', 'Collaboration, Hobbies', '', 'Building a local community'],
  ['Raj Malhi', 1, 'Wellbeing educator', 'Stress education, Care navigation', '', ''],
  ['Ashwin Kale', 1, 'Support educator', 'Support literacy, Professional resources', '', ''],
]
const lessons = [
  'Interview a user about the last time they tried a task. Write down the obstacle in their words before proposing a feature.',
  'Choose an activity you enjoy. Give it a comfortable time window and leave room for rest.',
  'Record a short introduction. Start with your name, a shared interest and one open question.',
  'Compare two summaries of a public article against the original. Mark any unsupported statements.',
  'Practise reflecting what someone said. Ask if you understood before offering an idea.',
  'Build two outfits around a neutral shirt. Compare how the proportions change with each pair of trousers.',
  'Describe one decision you made without a clear rule. What responsibility came with that freedom?',
  'Prepare one example with a situation, your actions and the outcome. Say it aloud in under two minutes.',
  'Write one assumption about a potential customer. Test it with a question about past behaviour.',
  'Place one small activity after a reliable cue like brushing your teeth.',
  'Choose a recurring public event. Plan one easy question for someone attending for the first time.',
  'Take ten rows of fictional sales data. Check missing values before calculating an average.',
  'Pick one turning point in a familiar story. Explain what changed and why it mattered.',
  'Mark busy days on your calendar. Find space for gentle movement and recovery without crowding out sleep.',
  'List recurring and occasional expenses separately. Convert a yearly subscription into a monthly estimate.',
]
export function seed(db: DB, time: number) {
  const { run } = db
  spaces.forEach(([name, tags], i) => {
    run('INSERT INTO categories(name) VALUES(?)', name)
    run('INSERT INTO communities VALUES(?,?)', i + 1, tags.replaceAll(',', ' · '))
    tags.split(',').forEach((t) => run('INSERT INTO subcategories VALUES(?,?)', i + 1, t))
  })
  ;[
    ['member', 'Aditya Joshi'],
    ['moderator', 'Ravi Sen'],
    ['admin', 'Milan Kumar'],
  ].forEach(([role, name]) => {
    const id = run('INSERT INTO users(handle,role,adult,ready) VALUES(?,?,1,1)', role, role)
    run('INSERT INTO profiles(id,name) VALUES(?,?)', id, name)
  })
  run('INSERT INTO interests VALUES(1,2),(1,3)')
  run(
    "INSERT INTO goals(user,title) VALUES(1,'Prepare for my first product interview'),(1,'Make time for two walks a week')",
  )
  run('INSERT INTO memberships VALUES(1,3)')
  const item = (
    owner: number,
    category: number,
    kind: string,
    title: string,
    body: string,
    price = 0,
    duration = 1,
    link = '',
  ) =>
    run(
      "INSERT INTO items(owner,category,kind,title,body,price,duration,link,status) VALUES(?,?,?,?,?,?,?,?,'Approved')",
      owner,
      category,
      kind,
      title,
      body,
      price,
      duration,
      link,
    )
  people.forEach(([name, cat, title, tags, course, session], i) => {
    const id = run(
      'INSERT INTO users(handle,role,adult,ready) VALUES(?,?,1,1)',
      i === 0 ? 'creator' : i === 18 ? 'professional' : 'expert' + i,
      i >= 18 ? 'professional' : 'creator',
    )
    run('INSERT INTO profiles(id,name,face) VALUES(?,?,?)', id, name, i + 1)
    run(
      'INSERT INTO experts VALUES(?,?,?,?,?)',
      id,
      cat,
      title,
      tags,
      i >= 18
        ? 'Fictional directory profile. No real qualifications or services.'
        : (i % 8) +
            3 +
            ' years leading practical sessions on ' +
            tags.toLowerCase() +
            '. Bring an example you’re working on and we’ll find a useful next step.',
    )
    if (i >= 18) {
      run("INSERT INTO credentials VALUES(?,'Demo reviewed',3)", id)
      return
    }
    const price = i % 4 === 3 ? 0 : 499 + i * 50
    const lid = item(
      id,
      cat,
      [4, 14, 17].includes(i) ? 'Workshop' : 'Session',
      session,
      'Bring questions about ' + tags.toLowerCase() + '. Leave with notes from a worked example.',
      price,
      45,
    )
    const day = 86400000,
      midnight = Math.floor(time / day) * day
    for (const d of [1, 2, 3, 4, 5, 8, 15, 30, 60]) {
      const slot = run(
        'INSERT INTO slots(item,starts) VALUES(?,?)',
        lid,
        midnight + d * day + (10 + (i % 6)) * 3600000,
      )
      if (i < 2 && d === 5)
        run('INSERT INTO bookings(user,slot,amount,fee) VALUES(1,?,?,?)', slot, price, Math.round(price / 10))
    }
    if (i === 0) {
      const past = run('INSERT INTO slots(item,starts) VALUES(?,?)', lid, time - day)
      run("INSERT INTO bookings(user,slot,status,amount,fee) VALUES(1,?,'Completed',499,50)", past)
      const intro = item(
        id,
        cat,
        'Session',
        'Free introductory call',
        'A short conversation about your goals and how mentorship works.',
        0,
        15,
      )
      run('INSERT INTO slots(item,starts) VALUES(?,?)', intro, midnight + 3 * day + 8 * 3600000)
    }
    if (!course) return
    const cid = item(id, cat, 'Course', course, lessons[i], i % 3 === 2 ? 399 : 0)
    const m = run("INSERT INTO modules(item,title) VALUES(?,'Foundations')", cid)
    const first = run(
      "INSERT INTO steps(module,title,body,sample) VALUES(?,'Start with a question',?,1)",
      m,
      'What would you like to understand about ' +
        tags.split(',')[0].toLowerCase() +
        '? Write an example from this week. Separate what you observed from your interpretation.',
    )
    run("INSERT INTO steps(module,title,body) VALUES(?,'Guided practice',?)", m, lessons[i])
    const next = run("INSERT INTO modules(item,title) VALUES(?,'In practice')", cid)
    run(
      "INSERT INTO steps(module,title,body) VALUES(?,'Review and repeat',?)",
      next,
      'What surprised you? Pick one detail to change and try it again. Compare your attempts with a peer interested in ' +
        tags.toLowerCase() +
        '.',
    )
    if (i < 2) {
      run('INSERT INTO enrolments VALUES(1,?,0,0)', cid)
      run('INSERT INTO progress VALUES(1,?)', first)
    }
  })
  spaces.forEach((row, i) => {
    for (let j = 0; j < 3; j++) {
      const date = time - (i + 10 * j) * 3600000 - 60000
      const p = run(
        'INSERT INTO posts(category,title,body,created) VALUES(?,?,?,?)',
        i + 1,
        row[j + 2],
        row[5 + (j % 2)] +
          ' ' +
          ['What works for you?', 'I’d love to hear another approach.', 'What would you try next?'][j],
        date,
      )
      run('INSERT INTO authors VALUES(?,?,0,NULL)', p, 4 + ((i + j) % 17))
      for (let k = 0; k < (j === 2 ? 1 : 2); k++) {
        const c = run(
          'INSERT INTO comments(post,body,created) VALUES(?,?,?)',
          p,
          k === 0
            ? row[6 - (j % 2)]
            : [
                'I’m going to try this with my flatmate this weekend.',
                'Which part took the longest to figure out?',
                'I’d like to hear how this goes after a few weeks.',
                'This helps me put my own experience into words.',
              ][i % 4],
          date + 10000 + k,
        )
        run('INSERT INTO comment_authors VALUES(?,?,0)', c, 4 + ((i + j + k + 3) % 17))
      }
      run("INSERT INTO reactions VALUES(?,?,'Helpful')", 4 + ((i + j + 7) % 17), p)
    }
  })
  const programmes: [number, number, string][] = [
    [1, 30, 'Fitness Consistency'],
    [2, 21, 'Communication Practice'],
    [3, 30, 'AI Learning'],
    [9, 14, 'Healthy Routine Reset'],
    [6, 30, 'Reading Challenge'],
    [0, 7, 'Product Discovery'],
  ]
  programmes.forEach(([i, n, title], index) => {
    const id = item(i + 4, people[i][1], 'Challenge', n + '-Day ' + title, lessons[i], 0, n)
    const m = run("INSERT INTO modules(item,title) VALUES(?,'Daily practice')", id)
    for (let d = 1; d <= n; d++) {
      const step = run(
        'INSERT INTO steps(module,title,body) VALUES(?,?,?)',
        m,
        'Day ' + d,
        d % 3 === 1
          ? lessons[i]
          : d % 3 === 2
            ? 'Repeat at your own pace or rest. Note one obstacle from yesterday.'
            : 'Reflect on your last two days. What would make the next attempt easier?',
      )
      if (index === 0 && d <= 2) run('INSERT INTO progress VALUES(1,?)', step)
    }
    if (!index) run('INSERT INTO enrolments VALUES(1,?,0,0)', id)
  })
  ;[
    'Associate product manager · Job',
    'Design research · Internship',
    'Junior developer · Referral',
    'AI study partner · Mentorship',
    'Copywriting · Freelance',
    'Storytelling · Workshop',
    'Community builders · Event',
    'Data analyst · Job',
    'Sports writer · Freelance',
    'Operations · Internship',
  ].forEach((title, i) => {
    const person = [0, 16, 11, 3, 2, 12, 10, 11, 13, 8][i]
    item(
      person + 4,
      people[person][1],
      'Opportunity',
      title,
      'Fictional listing · ' +
        ['Remote', 'Pune', 'Bengaluru'][i % 3] +
        ' · Practise describing your work in ' +
        people[person][3].toLowerCase() +
        '. No applications accepted.',
      0,
      1,
      'https://example.org/',
    )
  })
}
