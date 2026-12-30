// Temporary owner-review data; remove this demonstration commit before merging.
const env=process.env;
const active=env.CONTEXT==='deploy-preview' &&
  (env.BRANCH==='frontend-multi-author'||env.HEAD==='frontend-multi-author') &&
  (!env.REVIEW_ID||env.REVIEW_ID==='29');
const profiles=active?[
  {
    "slug": "demo-writer-a",
    "name": "Demo writer A",
    "role": "Fictional demo writer",
    "home": "Pune (sample)",
    "motorcycle": "Adventure motorcycle (sample)",
    "ridingSince": "2018 (sample)",
    "favouriteRoad": "Western Ghats (sample)",
    "bio": "This fictional profile exists only to demonstrate the multi-author experience. All profile details and sample journeys are illustrative, not real travel claims.",
    "shortBio": "Fictional contributor for the multi-author preview.",
    "avatar": "/author-demo-assets/writer-a.svg"
  },
  {
    "slug": "demo-writer-b",
    "name": "Demo writer B",
    "role": "Fictional demo writer",
    "home": "Nashik (sample)",
    "motorcycle": "Touring motorcycle (sample)",
    "ridingSince": "2021 (sample)",
    "favouriteRoad": "Konkan coast (sample)",
    "bio": "This fictional profile demonstrates how a second contributor, including a co-author, will appear on Travelling Trails. All details are illustrative.",
    "shortBio": "Fictional contributor for the multi-author preview.",
    "avatar": "/author-demo-assets/writer-b.svg"
  }
]:[];
module.exports={active,profiles};
