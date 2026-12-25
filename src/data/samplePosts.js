// Made-up posts, only to show how matching works. Replace with API data later.
export const samplePosts = [
  { name: 'Multi-tasking staff', level: 1, minAge: 18, maxAge: 25 },
  { name: 'Lower division clerk', level: 2, minAge: 18, maxAge: 27 },
  { name: 'Assistant section officer', level: 3, minAge: 20, maxAge: 30 },
  { name: 'Probationary officer', level: 3, minAge: 21, maxAge: 30 },
]

export const isEligible = (post, level, age) => level >= post.level && age >= post.minAge && age <= post.maxAge
